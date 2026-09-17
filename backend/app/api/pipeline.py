"""
Sales Pipeline API — Module 11
Kanban board management & stage transition logging
"""
import asyncio
from typing import Optional, List, Dict, Any
from datetime import datetime, timedelta
from fastapi import APIRouter, Depends, HTTPException, Query, Response, status
from pydantic import BaseModel
from sqlalchemy.orm import Session, joinedload

from app.core.database import get_db
from app.api.auth import get_current_user, check_lead_access, apply_lead_scope
from app.models.user import User, UserRole
from app.models.company import Company
from app.models.pipeline import PipelineStage, PipelineHistory
from app.models.followup import FollowUpTask, TaskStatus, TaskPriority
from app.models.intelligence import LeadQualification, LeadScore
from app.api.ws import manager as ws_manager

router = APIRouter()

class StageUpdatePayload(BaseModel):
    to_stage: Optional[str] = None
    stage: Optional[str] = None
    notes: Optional[str] = None

# Auto-suggest follow up task based on stage transition
STAGE_TASK_SUGGESTIONS: Dict[str, str] = {
    "CONTACTED": "Follow up via email/phone regarding introductory product overview",
    "CONNECTED": "Schedule discovery call and initial product demonstration",
    "REQUIREMENT_IDENTIFIED": "Prepare customized ROI presentation and feature alignment spec",
    "DEMO_SCHEDULED": "Send calendar invite & prep demo environment for decision makers",
    "DEMO_COMPLETED": "Send post-demo summary email and draft commercial proposal",
    "PROPOSAL_SHARED": "Schedule proposal review meeting with procurement & legal team",
    "NEGOTIATION": "Finalize SLA terms, pricing tier, and contract signature timeline",
    "WON": "Onboard client to Micraft platform and initiate setup phase",
}

@router.get("", tags=["Module 11 - Pipeline"])
def get_pipeline_board(
    owner_scope: Optional[str] = Query(None, description="Scope: 'my', 'unassigned', or specific owner ID (Admin)"),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Returns leads grouped by pipeline stage for the Kanban board with role scoping."""
    query = db.query(Company)
    query = apply_lead_scope(query, current_user, owner_scope)
    companies = query.options(
        joinedload(Company.lead_qualification),
        joinedload(Company.lead_score),
    ).all()
    
    stages = [s.value for s in PipelineStage]
    board: Dict[str, List[Dict[str, Any]]] = {stage: [] for stage in stages}

    for comp in companies:
        stage = comp.sales_stage if comp.sales_stage in board else "NEW_LEAD"
        qual = comp.lead_qualification
        score = comp.lead_score

        board[stage].append({
            "id": comp.id,
            "name": comp.name,
            "industry": comp.industry,
            "city": comp.city,
            "product_opportunity": comp.product_opportunity,
            "opportunity_confidence": comp.opportunity_confidence,
            "sales_stage": comp.sales_stage,
            "sales_owner": comp.sales_owner,
            "sales_owner_id": comp.sales_owner_id,
            "qualification_status": qual.status if qual else "COLD",
            "overall_score": score.overall_score if score else 75,
            "updated_at": comp.updated_at.isoformat() if comp.updated_at else None,
        })

    return {
        "board": board,
        "total_leads": len(companies),
        "stages": stages
    }


@router.put("/leads/{company_id}/stage", tags=["Module 11 - Pipeline"])
def update_lead_stage(
    company_id: int,
    payload: StageUpdatePayload,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Updates lead pipeline stage, logs history, and creates suggested follow-up task."""
    company = db.query(Company).filter(Company.id == company_id).first()
    if not company:
        raise HTTPException(status_code=404, detail=f"Company {company_id} not found.")

    # Enforce role-based ownership access
    check_lead_access(company, current_user, allow_unassigned=True)

    target_stage = payload.to_stage or payload.stage
    if not target_stage:
        raise HTTPException(status_code=400, detail="Either 'to_stage' or 'stage' must be provided.")
    new_stage = target_stage.upper().replace(" ", "_")
    try:
        stage_enum = PipelineStage[new_stage]
    except KeyError:
        raise HTTPException(status_code=400, detail=f"Invalid pipeline stage: {new_stage}")

    from_stage = company.sales_stage
    company.sales_stage = new_stage
    company.updated_at = datetime.utcnow()

    # Log history
    history = PipelineHistory(
        company_id=company_id,
        from_stage=from_stage,
        to_stage=new_stage,
        changed_by=getattr(current_user, "email", "system"),
        notes=payload.notes
    )
    db.add(history)

    # Auto-create follow-up task if suggestion exists
    task_desc = STAGE_TASK_SUGGESTIONS.get(new_stage)
    if task_desc:
        due_date = datetime.utcnow() + timedelta(days=2)
        task = FollowUpTask(
            company_id=company_id,
            assigned_to=getattr(current_user, "email", "Sales Owner"),
            assigned_to_user_id=current_user.id,
            description=f"[{new_stage}] {task_desc}",
            due_date=due_date,
            status=TaskStatus.OPEN,
            priority=TaskPriority.HIGH if new_stage in ["PROPOSAL_SHARED", "NEGOTIATION"] else TaskPriority.MEDIUM
        )
        db.add(task)

    db.commit()
    db.refresh(company)

    # Broadcast stage change to all connected WebSocket clients.
    # asyncio.create_task() schedules the broadcast without blocking the HTTP response.
    # Clients that receive this event should invalidate their pipeline query cache.
    try:
        asyncio.get_event_loop().create_task(ws_manager.broadcast({
            "type": "stage_change",
            "company_id": company.id,
            "company_name": company.name,
            "from_stage": from_stage,
            "to_stage": company.sales_stage,
            "changed_by": getattr(current_user, "email", "system"),
        }))
    except RuntimeError:
        # No running event loop (e.g. in sync test context) — skip broadcast
        pass

    return {
        "status": "success",
        "company_id": company.id,
        "from_stage": from_stage,
        "to_stage": company.sales_stage,
        "message": f"Lead moved to {new_stage} stage successfully."
    }
