"""
Micraft Lead Intelligence Platform — Extended Health Check API
==============================================================

Provides:
  GET /api/v1/health         — Basic liveness probe (original)
  GET /api/v1/health/details — Full component readiness breakdown
  GET /api/v1/health/pipeline — Pipeline cross-module consistency audit

All checks are non-blocking reads; no mutations are performed.
"""

import os
import logging
from datetime import datetime, timezone
from typing import Dict, Any

from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from sqlalchemy import text

from app.core.database import get_db
from app.services.pipeline_consistency import pipeline_validator

logger = logging.getLogger("micraft.health")

router = APIRouter()


@router.get("/health")
def health_check():
    """Basic liveness probe — required by Docker and load-balancer health checks."""
    return {
        "status": "healthy",
        "service": "Micraft Lead Intelligence Backend",
        "version": "2.1.0",
        "docker_mode": "compose-v2",
        "timestamp": datetime.now(timezone.utc).isoformat(),
    }


@router.get("/health/details")
def health_details(db: Session = Depends(get_db)):
    """Extended component readiness check.
    
    Verifies:
      - Database connectivity (raw SELECT 1)
      - LLM API key configuration (key presence, not validity)
      - SSRF protection status
      - Encryption key configuration
    """
    components: Dict[str, Any] = {}

    # ── 1. Database ────────────────────────────────────────────────────────────
    try:
        db.execute(text("SELECT 1"))
        components["database"] = {"status": "ok", "latency_ms": None}
    except Exception as exc:
        components["database"] = {"status": "error", "message": str(exc)}

    # ── 2. LLM Provider Keys ──────────────────────────────────────────────────
    llm_configured = []
    if os.getenv("GEMINI_API_KEY", "").strip():
        llm_configured.append("gemini-1.5-flash")
    if os.getenv("ANTHROPIC_API_KEY", "").strip():
        llm_configured.append("claude-3.5-sonnet")
    if os.getenv("OPENAI_API_KEY", "").strip():
        llm_configured.append("gpt-4o")

    components["llm_providers"] = {
        "status": "ok" if llm_configured else "degraded",
        "configured": llm_configured,
        "fallback_available": True,  # rule_based_fallback always active
        "message": (
            f"{len(llm_configured)} provider(s) configured"
            if llm_configured
            else "No LLM keys set — transparent rule_based_fallback active"
        ),
    }

    # ── 3. SSRF Protection ────────────────────────────────────────────────────
    try:
        from app.core.safe_fetch import BLOCKED_NETWORKS  # noqa: F401
        components["ssrf_protection"] = {
            "status": "ok",
            "blocked_networks": len(BLOCKED_NETWORKS),
            "message": f"{len(BLOCKED_NETWORKS)} private/link-local networks blocked",
        }
    except Exception:
        components["ssrf_protection"] = {"status": "unavailable"}

    # ── 4. Field-Level Encryption ─────────────────────────────────────────────
    enc_key = os.getenv("MICRAFT_FIELD_ENCRYPTION_KEY", "").strip()
    components["field_encryption"] = {
        "status": "ok" if enc_key else "degraded",
        "message": (
            "MICRAFT_FIELD_ENCRYPTION_KEY is set — field-level encryption active"
            if enc_key
            else "MICRAFT_FIELD_ENCRYPTION_KEY not set — fields stored as plaintext"
        ),
    }

    # ── 5. Redis Cache ────────────────────────────────────────────────────────
    try:
        from app.api.leads import REDIS_AVAILABLE
        components["redis_cache"] = {
            "status": "ok" if REDIS_AVAILABLE else "degraded",
            "connected": REDIS_AVAILABLE,
            "message": "Redis connected" if REDIS_AVAILABLE else "Redis unavailable — direct DB serving active",
        }
    except Exception:
        components["redis_cache"] = {
            "status": "degraded",
            "connected": False,
            "message": "Redis not configured — direct DB serving active",
        }

    # ── Overall ───────────────────────────────────────────────────────────────
    all_statuses = [v.get("status") for v in components.values()]
    overall = "healthy" if all(s == "ok" for s in all_statuses) else (
        "degraded" if "error" not in all_statuses else "unhealthy"
    )

    return {
        "status": overall,
        "service": "Micraft Lead Intelligence Backend",
        "version": "2.1.0",
        "timestamp": datetime.now(timezone.utc).isoformat(),
        "components": components,
    }


@router.get("/health/pipeline")
def health_pipeline(db: Session = Depends(get_db)):
    """Cross-module pipeline consistency audit.
    
    Checks all company records for:
      - Missing Business Requirements (Module 4)
      - Missing Decision Makers (Module 5)
      - Opportunity / Product family mismatches (Module 3 vs 9)
      - Score / Qualification band mismatches (Module 7 vs 8)
      - Stale cached scores
    
    Returns a structured report. Does NOT modify any data.
    """
    try:
        report = pipeline_validator.run_full_audit(db)
        return {
            "timestamp": datetime.now(timezone.utc).isoformat(),
            **report,
        }
    except Exception as exc:
        logger.error(f"Pipeline audit failed: {exc}", exc_info=True)
        return {
            "status": "error",
            "message": str(exc),
            "timestamp": datetime.now(timezone.utc).isoformat(),
        }
