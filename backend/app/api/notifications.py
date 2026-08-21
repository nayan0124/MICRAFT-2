"""
Notifications API — Real-time event notifications for Topbar Bell
Aggregates real system events across modules:
  - Hot Lead Qualification / High Score (Modules 7/8)
  - Overdue Follow-up Tasks (Module 11)
  - Batch Company Discoveries (Module 1)
  - Decision-Maker & Contact Verifications (Modules 5/6)
"""
from typing import List, Optional
from datetime import datetime, timedelta
from fastapi import APIRouter, Depends
from pydantic import BaseModel
from sqlalchemy.orm import Session
from sqlalchemy import desc

from app.core.database import get_db
from app.api.auth import get_current_user, apply_lead_scope
from app.models.user import User, UserRole
from app.models.company import Company
from app.models.followup import FollowUpTask, TaskStatus
from app.models.intelligence import LeadQualification, QualificationStatus, LeadScore, DecisionMaker

router = APIRouter()

class NotificationItem(BaseModel):
    id: str
    title: str
    message: str
    type: str  # "lead_hot", "task_overdue", "batch_discovery", "contact_verified"
    link: str
    timestamp: datetime
    lead_id: Optional[int] = None
    priority: str = "medium"  # "high", "medium", "low"

class NotificationResponse(BaseModel):
    total_unread: int
    notifications: List[NotificationItem]

@router.get("", response_model=NotificationResponse, tags=["Notifications"])
def get_notifications(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    now = datetime.utcnow()
    items: List[NotificationItem] = []

    # 1. Hot Leads (Qualified as HOT or Score >= 85)
    query_companies = db.query(Company)
    query_companies = apply_lead_scope(query_companies, current_user)
    hot_companies = query_companies.filter(Company.lead_score_cached >= 85).order_by(desc(Company.updated_at)).limit(5).all()

    for c in hot_companies:
        items.append(NotificationItem(
            id=f"hot_lead_{c.id}",
            title="High-Intent Hot Lead Detected",
            message=f"{c.name} achieved {c.lead_score_cached}% fit for {c.product_opportunity.value if c.product_opportunity else 'MES'}.",
            type="lead_hot",
            link=f"/company/{c.id}",
            timestamp=c.updated_at or c.created_at or now,
            lead_id=c.id,
            priority="high"
        ))

    # 2. Overdue Follow-up Tasks
    task_query = db.query(FollowUpTask, Company).join(Company, FollowUpTask.company_id == Company.id)
    if current_user.role == UserRole.SALES_OWNER:
        task_query = task_query.filter(
            (FollowUpTask.assigned_to_user_id == current_user.id) |
            (FollowUpTask.assigned_to == current_user.email) |
            (Company.sales_owner_id == current_user.id)
        )
    overdue_tasks = task_query.filter(
        FollowUpTask.status.in_([TaskStatus.OVERDUE, TaskStatus.OPEN]),
        FollowUpTask.due_date < now
    ).order_by(desc(FollowUpTask.due_date)).limit(5).all()

    for t, comp in overdue_tasks:
        comp_name = comp.name if comp else f"Lead #{t.company_id}"
        items.append(NotificationItem(
            id=f"overdue_task_{t.id}",
            title="Follow-Up Task Overdue",
            message=f"'{t.description}' for {comp_name} is past due.",
            type="task_overdue",
            link=f"/company/{t.company_id}" if t.company_id else "/pipeline",
            timestamp=t.due_date,
            lead_id=t.company_id,
            priority="high"
        ))

    # 3. Decision Maker & Contact Verifications
    dm_query = db.query(DecisionMaker, Company).join(Company, DecisionMaker.company_id == Company.id)
    if current_user.role == UserRole.SALES_OWNER:
        dm_query = dm_query.filter(Company.sales_owner_id == current_user.id)
    recent_dms = dm_query.order_by(desc(DecisionMaker.created_at)).limit(3).all()

    for dm, comp in recent_dms:
        c_name = comp.name if comp else "Prospect"
        items.append(NotificationItem(
            id=f"dm_verified_{dm.id}",
            title="New Decision-Maker Identified",
            message=f"{dm.name} ({dm.title or 'Executive'}) verified at {c_name}.",
            type="contact_verified",
            link=f"/company/{dm.company_id}",
            timestamp=dm.created_at or now,
            lead_id=dm.company_id,
            priority="medium"
        ))

    # 4. Batch Discovery Runs
    recent_batch_count = db.query(Company).filter(Company.created_at >= now - timedelta(days=7)).count()
    if recent_batch_count > 0:
        items.append(NotificationItem(
            id="batch_discovery_summary",
            title="Autonomous Discovery Complete",
            message=f"AI engine discovered and enriched {recent_batch_count} new B2B manufacturing prospects.",
            type="batch_discovery",
            link="/leads",
            timestamp=now - timedelta(hours=1),
            priority="low"
        ))

    # Sort descending by timestamp
    items.sort(key=lambda x: x.timestamp, reverse=True)

    return NotificationResponse(
        total_unread=len(items),
        notifications=items
    )


# ─── Module 1.4: Weekly Digest ───────────────────────────────────────────────

class DigestLeadItem(BaseModel):
    id: int
    name: str
    score: int
    product_opportunity: str
    location: str
    sales_stage: str


class DigestTaskItem(BaseModel):
    id: int
    lead_id: Optional[int] = None
    company_name: str
    description: str
    due_date: datetime


class DigestStageChangeItem(BaseModel):
    lead_id: int
    company_name: str
    from_stage: str
    to_stage: str
    changed_at: datetime


class WeeklyDigestResponse(BaseModel):
    generated_at: datetime
    user_name: str
    user_role: str
    is_org_wide: bool
    summary: str
    stats: dict
    hot_leads: List[DigestLeadItem]
    overdue_tasks: List[DigestTaskItem]
    recent_stage_changes: List[DigestStageChangeItem]


@router.get("/digest", response_model=WeeklyDigestResponse, tags=["Notifications", "Weekly Digest"])
def get_weekly_digest(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """
    Generates a role-scoped 7-day executive digest:
    - Admin: Org-wide pipeline dynamics, new Hot opportunities, team bottlenecks.
    - Sales Owner: Scoped personal portfolio tasks, hot assignments, and deal velocity.
    """
    from app.models.pipeline import PipelineHistory
    from app.models.outreach import OutreachDraft

    now = datetime.utcnow()
    seven_days_ago = now - timedelta(days=7)
    is_admin = current_user.role == UserRole.ADMIN

    # 1. Hot Leads in last 7 days
    hot_q = db.query(Company)
    hot_q = apply_lead_scope(hot_q, current_user)
    hot_companies = hot_q.filter(
        Company.lead_score_cached >= 85,
        Company.updated_at >= seven_days_ago
    ).order_by(desc(Company.lead_score_cached)).limit(6).all()

    # Fallback to top scored companies if recent count is low
    if len(hot_companies) < 3:
        hot_companies = hot_q.filter(Company.lead_score_cached >= 80).order_by(desc(Company.lead_score_cached)).limit(5).all()

    hot_leads_list = [
        DigestLeadItem(
            id=c.id,
            name=c.name,
            score=c.lead_score_cached or 85,
            product_opportunity=c.product_opportunity.value if hasattr(c.product_opportunity, 'value') else str(c.product_opportunity or "MES"),
            location=", ".join(filter(None, [c.city, c.state, c.country])) or "Global",
            sales_stage=c.sales_stage or "NEW_LEAD"
        )
        for c in hot_companies
    ]

    # 2. Overdue Follow-ups
    task_q = db.query(FollowUpTask, Company).join(Company, FollowUpTask.company_id == Company.id)
    if not is_admin:
        task_q = task_q.filter(
            (FollowUpTask.assigned_to_user_id == current_user.id) |
            (FollowUpTask.assigned_to == current_user.email) |
            (Company.sales_owner_id == current_user.id)
        )
    overdue_tasks_raw = task_q.filter(
        FollowUpTask.status.in_([TaskStatus.OVERDUE, TaskStatus.OPEN]),
        FollowUpTask.due_date < now
    ).order_by(desc(FollowUpTask.due_date)).limit(5).all()

    overdue_tasks_list = [
        DigestTaskItem(
            id=t.id,
            lead_id=t.company_id,
            company_name=comp.name if comp else f"Lead #{t.company_id}",
            description=t.description,
            due_date=t.due_date
        )
        for t, comp in overdue_tasks_raw
    ]

    # 3. Recent Stage Advancements
    hist_q = db.query(PipelineHistory, Company).join(Company, PipelineHistory.company_id == Company.id)
    if not is_admin:
        hist_q = hist_q.filter(Company.sales_owner_id == current_user.id)
    recent_transitions = hist_q.filter(
        PipelineHistory.changed_at >= seven_days_ago
    ).order_by(desc(PipelineHistory.changed_at)).limit(6).all()

    stage_changes_list = [
        DigestStageChangeItem(
            lead_id=h.company_id,
            company_name=comp.name if comp else f"Lead #{h.company_id}",
            from_stage=h.from_stage.value if hasattr(h.from_stage, 'value') else str(h.from_stage),
            to_stage=h.to_stage.value if hasattr(h.to_stage, 'value') else str(h.to_stage),
            changed_at=h.changed_at
        )
        for h, comp in recent_transitions
    ]

    # 4. Global Stats
    total_active = hot_q.filter(Company.sales_stage.notin_(["WON", "LOST"])).count()
    outreach_count = db.query(OutreachDraft).filter(OutreachDraft.created_at >= seven_days_ago).count()

    stats = {
        "new_hot_leads_count": len(hot_leads_list),
        "overdue_tasks_count": len(overdue_tasks_list),
        "stage_advancements_count": len(stage_changes_list),
        "total_active_pipeline_count": total_active,
        "total_outreach_drafted": outreach_count
    }

    scope_title = "Organization-Wide" if is_admin else "Your Portfolio"
    summary_text = (
        f"Weekly summary for {scope_title}: {len(hot_leads_list)} high-intent opportunities identified, "
        f"{len(stage_changes_list)} pipeline stage movements, and {len(overdue_tasks_list)} pending follow-ups requiring immediate attention."
    )

    return WeeklyDigestResponse(
        generated_at=now,
        user_name=current_user.full_name or current_user.email,
        user_role="Admin" if is_admin else "Sales Owner",
        is_org_wide=is_admin,
        summary=summary_text,
        stats=stats,
        hot_leads=hot_leads_list,
        overdue_tasks=overdue_tasks_list,
        recent_stage_changes=stage_changes_list
    )
