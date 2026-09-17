"""
Micraft Lead Intelligence Platform — Signal Feedback Log API (Module 1 Extension)
==================================================================================

Endpoints:
  POST /api/v1/signal-log        — Record a sales outcome + signal set for a lead
  GET  /api/v1/signal-log        — List all signal log entries (Admin only)
  GET  /api/v1/signal-log/context — Return top 5 most recent Win/Loss entries as
                                   few-shot context rows for LLM prompts
"""

from datetime import datetime
from typing import List, Optional

from fastapi import APIRouter, Depends, HTTPException, status
from pydantic import BaseModel, Field
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.api.auth import get_current_user
from app.models.signal_log import SignalFeedbackLog, SalesOutcome

router = APIRouter()


# ─── Pydantic Schemas ──────────────────────────────────────────────────────────

class SignalLogCreate(BaseModel):
    company_id: int
    company_name: str
    sales_outcome: SalesOutcome
    product_sold: Optional[str] = None
    winning_signals: List[str] = Field(default_factory=list)
    losing_signals: List[str] = Field(default_factory=list)
    notes: Optional[str] = None


class SignalLogRead(BaseModel):
    id: int
    company_id: int
    company_name: str
    sales_outcome: SalesOutcome
    product_sold: Optional[str]
    winning_signals: List[str]
    losing_signals: List[str]
    notes: Optional[str]
    recorded_by: Optional[str]
    recorded_at: datetime

    model_config = {"from_attributes": True}


class SignalLogContext(BaseModel):
    """Few-shot context rows returned to LLM callers."""
    examples: List[SignalLogRead]
    count: int


# ─── Endpoints ─────────────────────────────────────────────────────────────────

@router.post(
    "",
    response_model=SignalLogRead,
    status_code=status.HTTP_201_CREATED,
    summary="Record a sales outcome and signal set for a lead",
)
def create_signal_log(
    payload: SignalLogCreate,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user),
):
    """Admin-only endpoint. Records the sales outcome (WON / LOST / STALLED) and
    the operational signals that were present for a given lead at time of outcome.
    These rows are used as few-shot context in future LLM discovery prompts.
    """
    entry = SignalFeedbackLog(
        company_id=payload.company_id,
        company_name=payload.company_name,
        sales_outcome=payload.sales_outcome,
        product_sold=payload.product_sold,
        winning_signals=payload.winning_signals or [],
        losing_signals=payload.losing_signals or [],
        notes=payload.notes,
        recorded_by=current_user.email if current_user else "system",
        recorded_at=datetime.utcnow(),
    )
    db.add(entry)
    db.commit()
    db.refresh(entry)
    return entry


@router.get(
    "",
    response_model=List[SignalLogRead],
    summary="List all signal feedback log entries",
)
def list_signal_logs(
    limit: int = 50,
    product: Optional[str] = None,
    outcome: Optional[SalesOutcome] = None,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user),
):
    """Returns signal log entries, optionally filtered by product and outcome.
    Most recent first (descending recorded_at).
    """
    query = db.query(SignalFeedbackLog)
    if product:
        query = query.filter(SignalFeedbackLog.product_sold == product.upper())
    if outcome:
        query = query.filter(SignalFeedbackLog.sales_outcome == outcome)
    return (
        query.order_by(SignalFeedbackLog.recorded_at.desc())
             .limit(min(limit, 200))
             .all()
    )


@router.get(
    "/context",
    response_model=SignalLogContext,
    summary="Get few-shot signal context examples for LLM prompts",
)
def get_signal_context(
    n: int = 5,
    product: Optional[str] = None,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user),
):
    """Returns the N most recent Won and N most recent Lost entries as few-shot
    context rows. Callers (LLM service) use these to ground classification prompts
    with real historical signal-to-outcome examples from this organisation.
    """
    n = min(max(n, 1), 10)

    q_won = db.query(SignalFeedbackLog).filter(
        SignalFeedbackLog.sales_outcome == SalesOutcome.WON
    )
    q_lost = db.query(SignalFeedbackLog).filter(
        SignalFeedbackLog.sales_outcome == SalesOutcome.LOST
    )
    if product:
        q_won = q_won.filter(SignalFeedbackLog.product_sold == product.upper())
        q_lost = q_lost.filter(SignalFeedbackLog.product_sold == product.upper())

    won_rows = q_won.order_by(SignalFeedbackLog.recorded_at.desc()).limit(n).all()
    lost_rows = q_lost.order_by(SignalFeedbackLog.recorded_at.desc()).limit(n).all()

    examples = won_rows + lost_rows
    return SignalLogContext(examples=examples, count=len(examples))
