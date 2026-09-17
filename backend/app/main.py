import os
import logging
import warnings
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.core.config import settings
from app.core.database import engine, Base, SessionLocal
from app.api import health, auth, companies, classification, intelligence, leads, pipeline, followup, export, search, audit, analytics, notifications, outreach, dashboard, discovery, signal_log
from app.api import ws as ws_router
from app.services.seed import seed_db

logger = logging.getLogger("micraft.startup")

# ── LLM Key Startup Warning ───────────────────────────────────────────────────
_llm_keys_configured = any([
    os.getenv("GEMINI_API_KEY", "").strip(),
    os.getenv("ANTHROPIC_API_KEY", "").strip(),
    os.getenv("OPENAI_API_KEY", "").strip(),
])
if not _llm_keys_configured:
    warnings.warn(
        "WARNING: No LLM API key configured (GEMINI_API_KEY / ANTHROPIC_API_KEY / OPENAI_API_KEY). "
        "The intelligence module will run in rule-based fallback mode. "
        "All AI-generated records will be marked generation_method='rule_based'.",
        stacklevel=1
    )

# ── Database Startup Warning (SQLite in non-test environments) ────────────────
_is_sqlite = settings.DATABASE_URL.startswith("sqlite")
_is_test = os.getenv("PYTEST_CURRENT_TEST") is not None or os.getenv("TESTING") == "1"
if _is_sqlite and not _is_test:
    warnings.warn(
        "WARNING: Running against SQLite (DATABASE_URL starts with 'sqlite'). "
        "SQLite does not support concurrent writes and is only recommended for local development. "
        "Set DATABASE_URL=postgresql://... for production or Docker deployments.",
        stacklevel=1
    )

# ── Schema Migration: Alembic upgrade head ────────────────────────────────────
# Runs automatically on every startup so container deployments are always
# on the correct schema version. For SQLite dev this is near-instant (<100ms).
# For PostgreSQL this applies any pending migrations before accepting traffic.
try:
    from alembic.config import Config as AlembicConfig
    from alembic import command as alembic_command

    backend_dir = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
    alembic_ini_path = os.path.join(backend_dir, "alembic.ini")
    alembic_dir_path = os.path.join(backend_dir, "alembic")

    alembic_cfg = AlembicConfig(alembic_ini_path)
    alembic_cfg.set_main_option("sqlalchemy.url", settings.DATABASE_URL)
    alembic_cfg.set_main_option("script_location", alembic_dir_path)
    alembic_command.upgrade(alembic_cfg, "head")
    logger.info("Alembic: schema is up to date.")
except Exception as exc:
    # Gracefully fall back to create_all if Alembic fails (e.g. test isolation).
    # This should not happen in normal operation — log prominently.
    logger.warning(
        f"Alembic upgrade head failed ({exc}). "
        "Falling back to Base.metadata.create_all(). "
        "Check alembic/ configuration if this persists."
    )
    Base.metadata.create_all(bind=engine)

# Seed default data on startup (idempotent — safe to call every restart)
with SessionLocal() as db:
    seed_db(db)

app = FastAPI(
    title=settings.PROJECT_NAME,
    openapi_url=f"{settings.API_V1_STR}/openapi.json"
)

# ── CORS — origins are sourced exclusively from settings (env / .env file) ────
# Set CORS_ORIGINS in your .env file. Never hardcode origins here.
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.CORS_ORIGINS,
    allow_credentials=True,
    allow_methods=["GET", "POST", "PUT", "DELETE", "OPTIONS", "PATCH"],
    allow_headers=["Authorization", "Content-Type", "Accept", "Origin", "User-Agent", "X-CSRF-Token"],
)

# ── Security Headers ──────────────────────────────────────────────────────────
@app.middleware("http")
async def add_security_headers(request, call_next):
    response = await call_next(request)
    response.headers["X-Content-Type-Options"] = "nosniff"
    response.headers["X-Frame-Options"] = "DENY"
    response.headers["X-XSS-Protection"] = "1; mode=block"
    response.headers["Referrer-Policy"] = "strict-origin-when-cross-origin"
    return response

# ── CSRF Middleware ───────────────────────────────────────────────────────────
# Import the CSRF dependency — individual routes use it via Depends()
# rather than middleware so WebSocket and login routes are naturally exempt.
from app.core.csrf import CSRFMiddleware  # noqa: E402
app.add_middleware(CSRFMiddleware)

# ── Register Routers ──────────────────────────────────────────────────────────
app.include_router(health.router, prefix=settings.API_V1_STR, tags=["Health"])
app.include_router(auth.router, prefix=f"{settings.API_V1_STR}/auth", tags=["Authentication"])
app.include_router(companies.router, prefix=f"{settings.API_V1_STR}/companies", tags=["Companies"])
app.include_router(classification.router, prefix=f"{settings.API_V1_STR}/companies", tags=["AI Classification"])
app.include_router(intelligence.router, prefix=f"{settings.API_V1_STR}/companies", tags=["Intelligence"])
app.include_router(leads.router, prefix=f"{settings.API_V1_STR}/leads", tags=["Leads Database"])
app.include_router(pipeline.router, prefix=f"{settings.API_V1_STR}/pipeline", tags=["Pipeline"])
app.include_router(followup.router, prefix=f"{settings.API_V1_STR}/follow-ups", tags=["Follow-ups"])
app.include_router(export.router, prefix=f"{settings.API_V1_STR}/leads", tags=["Export"])
app.include_router(export.router, prefix=f"{settings.API_V1_STR}/export", tags=["Export"])
app.include_router(search.router, prefix=f"{settings.API_V1_STR}/search", tags=["Smart Search"])
app.include_router(audit.router, prefix=f"{settings.API_V1_STR}/audit-logs", tags=["Audit Logs"])
app.include_router(analytics.router, prefix=f"{settings.API_V1_STR}/analytics", tags=["Analytics"])
app.include_router(dashboard.router, prefix=f"{settings.API_V1_STR}/dashboard", tags=["Dashboard"])
app.include_router(notifications.router, prefix=f"{settings.API_V1_STR}/notifications", tags=["Notifications"])
app.include_router(outreach.router, prefix=settings.API_V1_STR, tags=["Outreach Drafts"])
app.include_router(discovery.router, prefix=f"{settings.API_V1_STR}/discovery", tags=["AI Company Discovery"])
app.include_router(signal_log.router, prefix=f"{settings.API_V1_STR}/signal-log", tags=["Signal Feedback Log"])
app.include_router(ws_router.router, prefix="/ws", tags=["WebSocket"])

@app.get("/")
def root():
    return {
        "message": "Welcome to Micraft Lead Intelligence Platform API",
        "docs": "/docs",
        "health": f"{settings.API_V1_STR}/health"
    }
