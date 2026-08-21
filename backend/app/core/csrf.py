"""
CSRF Protection for Micraft Lead Intelligence Platform

Strategy: Double-submit CSRF token via HMAC.
- On login, server generates a CSRF token: HMAC-SHA256(user_id + timestamp, SECRET_KEY).
- Token is returned in the login response body (NOT in a cookie — avoids cross-domain issues).
- Frontend stores it in localStorage alongside the JWT and sends it as X-CSRF-Token header.
- Server validates it against a recomputed HMAC on every non-GET mutating request.

CSRF_ENABLED env var:
- Default: True in production (ENVIRONMENT=production), False otherwise.
- Override: set CSRF_ENABLED=1 or CSRF_ENABLED=0 explicitly in .env.
  This lets probe scripts and curl commands skip CSRF validation in dev
  without any code changes.

NOTE: CSRF validation is mandatory when the frontend and backend are on
different domains/subdomains (the common case in any real production deployment).
Do not disable CSRF_ENABLED in a production environment — it is not a
performance optimization, it is a security control.
"""
import hashlib
import hmac
import time
import os
from typing import Optional
from starlette.middleware.base import BaseHTTPMiddleware
from starlette.requests import Request
from starlette.responses import JSONResponse

from app.core.config import settings


# ── CSRF configuration ────────────────────────────────────────────────────────
# Exempt routes: login and refresh establish the session and can't carry a CSRF
# token yet. WebSocket upgrades use token query-param auth instead.
_EXEMPT_PATHS = {
    "/api/v1/auth/login",
    "/api/v1/auth/refresh",
    "/api/v1/health",
    "/",
    "/docs",
    "/openapi.json",
    f"/api/v1/openapi.json",
}
_EXEMPT_PREFIXES = ("/ws/",)
_SAFE_METHODS = {"GET", "HEAD", "OPTIONS"}

def _csrf_enabled() -> bool:
    """Return True if CSRF validation is active.

    Reads CSRF_ENABLED env var / settings explicitly.
    If not set, defaults to True only in production ENVIRONMENT.
    """
    explicit = os.getenv("CSRF_ENABLED", "").strip().lower()
    if explicit in ("1", "true", "yes"):
        return True
    if explicit in ("0", "false", "no"):
        return False
    if settings.CSRF_ENABLED:
        return True
    # Default: enabled only in production
    return settings.ENVIRONMENT == "production"


def generate_csrf_token(user_id: int) -> str:
    """Generate a CSRF token for a given user.

    Token = HMAC-SHA256(f"{user_id}:{timestamp_hour}", SECRET_KEY)
    The timestamp_hour component rotates the token every hour automatically,
    invalidating old tokens after they expire — no server-side state needed.
    """
    # Round to current hour so tokens are valid for the current clock hour.
    hour_slot = int(time.time()) // 3600
    message = f"{user_id}:{hour_slot}".encode()
    return hmac.new(
        settings.SECRET_KEY.encode(),
        message,
        hashlib.sha256
    ).hexdigest()


def validate_csrf_token(token: str, user_id: int) -> bool:
    """Validate a CSRF token against the expected value for this user.

    Checks both the current hour slot and the previous hour slot to allow
    tokens generated near the top of the hour to remain valid for a full hour
    after rotation.
    """
    if not token:
        return False
    hour_slot = int(time.time()) // 3600
    for slot in (hour_slot, hour_slot - 1):
        message = f"{user_id}:{slot}".encode()
        expected = hmac.new(
            settings.SECRET_KEY.encode(),
            message,
            hashlib.sha256
        ).hexdigest()
        if hmac.compare_digest(expected, token):
            return True
    return False


class CSRFMiddleware(BaseHTTPMiddleware):
    """Starlette middleware that enforces CSRF token validation.

    Skips:
    - Safe HTTP methods (GET, HEAD, OPTIONS)
    - Exempt paths (login, refresh, health, docs)
    - WebSocket connections
    - When CSRF_ENABLED is False (dev mode)

    On failure: returns HTTP 403 with a clear error message.
    """

    async def dispatch(self, request: Request, call_next):
        # Skip if CSRF is disabled (dev mode)
        if not _csrf_enabled():
            return await call_next(request)

        # Skip safe methods
        if request.method in _SAFE_METHODS:
            return await call_next(request)

        # Skip WebSocket upgrade requests
        if request.headers.get("upgrade", "").lower() == "websocket":
            return await call_next(request)

        # Skip exempt paths
        path = request.url.path
        if path in _EXEMPT_PATHS or any(path.startswith(p) for p in _EXEMPT_PREFIXES):
            return await call_next(request)

        # Validate CSRF token
        csrf_token = request.headers.get("X-CSRF-Token", "")
        if not csrf_token:
            return JSONResponse(
                status_code=403,
                content={
                    "detail": "CSRF token missing. Include X-CSRF-Token header on all mutating requests. "
                              "Obtain your CSRF token from the login response."
                }
            )

        # Extract user_id from Authorization header for HMAC validation
        auth_header = request.headers.get("Authorization", "")
        user_id = _extract_user_id_from_token(auth_header)
        if user_id is None:
            # No valid JWT — let the route handler deal with the auth failure
            return await call_next(request)

        if not validate_csrf_token(csrf_token, user_id):
            return JSONResponse(
                status_code=403,
                content={
                    "detail": "Invalid or expired CSRF token. Re-authenticate to get a fresh token."
                }
            )

        return await call_next(request)


def _extract_user_id_from_token(auth_header: str) -> Optional[int]:
    """Extract user_id from a Bearer JWT without full validation.

    We only need the sub claim for CSRF HMAC comparison.
    Full JWT validation still happens in get_current_user().
    """
    if not auth_header.startswith("Bearer "):
        return None
    try:
        from jose import jwt as jose_jwt
        token = auth_header[7:]
        # Decode without verifying so we can read the sub claim even if expired
        # (the route handler will reject expired tokens via get_current_user)
        payload = jose_jwt.decode(
            token, settings.SECRET_KEY, algorithms=[settings.ALGORITHM]
        )
        sub = payload.get("sub")
        return int(sub) if sub and str(sub).isdigit() else None
    except Exception:
        return None
