"""
Micraft Lead Intelligence Platform — Audit Log Database Model
Stores security, compliance, and user mutation audit events.
"""

from datetime import datetime
from sqlalchemy import Column, Integer, String, DateTime, Text, JSON
from app.core.database import Base


class AuditLog(Base):
    __tablename__ = "audit_logs"

    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    timestamp = Column(DateTime, default=datetime.utcnow, nullable=False, index=True)
    user_id = Column(Integer, nullable=True, index=True)
    user_email = Column(String, nullable=True, index=True)
    user_role = Column(String, nullable=True)
    action = Column(String, nullable=False, index=True)  # LOGIN_SUCCESS, EXPORT_CSV, STAGE_CHANGE, etc.
    resource_type = Column(String, nullable=True)        # company, lead, user, contact
    resource_id = Column(String, nullable=True)
    ip_address = Column(String, nullable=True)
    status_code = Column(Integer, default=200, nullable=False)
    details = Column(JSON, nullable=True, default=dict)  # Metadata object — NO PII payloads
