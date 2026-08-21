import enum
from datetime import datetime
from sqlalchemy import Column, Integer, String, Text, DateTime, Enum, ForeignKey
from app.core.database import Base

class PipelineStage(str, enum.Enum):
    NEW_LEAD = "NEW_LEAD"
    CONTACTED = "CONTACTED"
    CONNECTED = "CONNECTED"
    REQUIREMENT_IDENTIFIED = "REQUIREMENT_IDENTIFIED"
    DEMO_SCHEDULED = "DEMO_SCHEDULED"
    DEMO_COMPLETED = "DEMO_COMPLETED"
    PROPOSAL_SHARED = "PROPOSAL_SHARED"
    NEGOTIATION = "NEGOTIATION"
    WON = "WON"
    LOST = "LOST"

class PipelineHistory(Base):
    __tablename__ = "pipeline_history"

    id = Column(Integer, primary_key=True, index=True)
    company_id = Column(Integer, ForeignKey("companies.id", ondelete="CASCADE"), nullable=False, index=True)
    from_stage = Column(Enum(PipelineStage), nullable=True)
    to_stage = Column(Enum(PipelineStage), nullable=False)
    changed_by = Column(String, nullable=True)
    notes = Column(Text, nullable=True)
    changed_at = Column(DateTime, default=datetime.utcnow)
