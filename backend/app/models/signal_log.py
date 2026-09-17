"""
Micraft Lead Intelligence Platform — Signal Feedback Log Model
==============================================================

Captures sales outcome data (Won / Lost) linked to the operational signals
that were present on the lead at time of outcome.

Purpose:
  - Self-improving signal reference: rows are fetched as few-shot context
    examples in LLM classification and requirement-generation prompts.
  - Pattern analysis: identify which signal combinations drive wins vs losses
    per product (MES, DMS, COURIER).
  - Zero PII: no personal names, no email addresses stored here.
"""

import enum
from datetime import datetime
from sqlalchemy import Column, Integer, String, DateTime, JSON, Text
from sqlalchemy import Enum as SAEnum

from app.core.database import Base


class SalesOutcome(str, enum.Enum):
    WON = "WON"
    LOST = "LOST"
    STALLED = "STALLED"


class SignalFeedbackLog(Base):
    __tablename__ = "signal_feedback_log"

    id = Column(Integer, primary_key=True, index=True)

    # Company reference (id only — no cascade delete dependency)
    company_id = Column(Integer, nullable=False, index=True)
    company_name = Column(String(255), nullable=False)

    # Outcome classification
    sales_outcome = Column(SAEnum(SalesOutcome), nullable=False)
    product_sold = Column(String(50), nullable=True)   # e.g. MES, DMS, COURIER

    # Signals present when outcome was recorded (JSON arrays of signal strings)
    winning_signals = Column(JSON, default=list)   # signals that correlated with win
    losing_signals = Column(JSON, default=list)    # signals that correlated with loss

    # Free-text notes (optional)
    notes = Column(Text, nullable=True)

    # Audit fields
    recorded_by = Column(String(128), nullable=True)   # user email or "system"
    recorded_at = Column(DateTime, default=datetime.utcnow, nullable=False)

    def __repr__(self):
        return (
            f"<SignalFeedbackLog id={self.id} company={self.company_name!r} "
            f"outcome={self.sales_outcome.value} product={self.product_sold!r}>"
        )
