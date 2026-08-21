"""
Micraft Lead Intelligence Platform — Audit Log Pydantic v2 Schemas
"""

from datetime import datetime
from typing import Optional, Dict, Any, List
from pydantic import BaseModel, ConfigDict


class AuditLogResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True, extra="forbid")

    id: int
    timestamp: datetime
    user_id: Optional[int] = None
    user_email: Optional[str] = None
    user_role: Optional[str] = None
    action: str
    resource_type: Optional[str] = None
    resource_id: Optional[str] = None
    ip_address: Optional[str] = None
    status_code: int
    details: Optional[Dict[str, Any]] = None


class AuditLogListResponse(BaseModel):
    model_config = ConfigDict(extra="forbid")

    logs: List[AuditLogResponse]
    total: int
    page: int
    limit: int
    totalPages: int
