"""
Micraft Lead Intelligence Platform — Audit Logs API Endpoints (Admin-Only)
"""

from typing import Optional
from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session
from app.core.database import get_db
from app.models.user import User
from app.models.audit import AuditLog
from app.schemas.audit import AuditLogListResponse
from app.api.auth import require_admin

router = APIRouter()


@router.get("", response_model=AuditLogListResponse)
def list_audit_logs(
    action: Optional[str] = Query(None, description="Filter by audit action"),
    user_id: Optional[int] = Query(None, description="Filter by user ID"),
    page: int = Query(1, ge=1),
    limit: int = Query(20, ge=1, le=100),
    db: Session = Depends(get_db),
    admin_user: User = Depends(require_admin)
):
    """
    List audit logs for compliance, security, and administrative monitoring (Admin-only).
    """
    query = db.query(AuditLog)

    if action:
        query = query.filter(AuditLog.action.ilike(f"%{action.strip()}%"))
    if user_id:
        query = query.filter(AuditLog.user_id == user_id)

    total_count = query.count()
    offset_val = (page - 1) * limit
    logs = query.order_by(AuditLog.timestamp.desc()).offset(offset_val).limit(limit).all()

    total_pages = (total_count + limit - 1) // limit if total_count > 0 else 1

    return {
        "logs": logs,
        "total": total_count,
        "page": page,
        "limit": limit,
        "totalPages": total_pages
    }
