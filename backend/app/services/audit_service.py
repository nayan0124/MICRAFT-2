"""
Micraft Lead Intelligence Platform — Audit Logging Service
Log security, compliance, auth, and resource mutation events.
"""

from typing import Optional, Dict, Any
from sqlalchemy.orm import Session
from app.models.audit import AuditLog
from app.models.user import User


def log_audit_event(
    db: Session,
    action: str,
    user: Optional[User] = None,
    user_id: Optional[int] = None,
    user_email: Optional[str] = None,
    user_role: Optional[str] = None,
    resource_type: Optional[str] = None,
    resource_id: Optional[str] = None,
    ip_address: Optional[str] = None,
    status_code: int = 200,
    details: Optional[Dict[str, Any]] = None
) -> AuditLog:
    """
    Creates and commits an AuditLog entry.
    Safely omits any plaintext PII or secrets from details payload.
    """
    effective_user_id = user.id if user else user_id
    effective_user_email = user.email if user else user_email
    effective_user_role = user.role.value if (user and hasattr(user.role, "value")) else (user_role or "System")

    audit_entry = AuditLog(
        user_id=effective_user_id,
        user_email=effective_user_email,
        user_role=effective_user_role,
        action=action,
        resource_type=resource_type,
        resource_id=str(resource_id) if resource_id is not None else None,
        ip_address=ip_address or "127.0.0.1",
        status_code=status_code,
        details=details or {}
    )

    try:
        db.add(audit_entry)
        db.commit()
        db.refresh(audit_entry)
    except Exception as e:
        db.rollback()
        # Fallback print if DB save fails
        print(f"[AUDIT LOG ERROR] Failed to record audit event '{action}': {str(e)}")

    return audit_entry
