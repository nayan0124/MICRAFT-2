"""
Follow-up Tasks API — Block 10
Task management, due-date tracking, completion triggers
"""
from typing import Optional, List
from datetime import datetime
from fastapi import APIRouter, Depends, HTTPException, Query, status as http_status
from pydantic import BaseModel
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.api.auth import get_current_user, check_lead_access
from app.models.user import User, UserRole
from app.models.company import Company
from app.models.followup import FollowUpTask, TaskStatus, TaskPriority

router = APIRouter()

class TaskCreatePayload(BaseModel):
    company_id: int
    description: str
    due_date: datetime
    priority: Optional[str] = "MEDIUM"
    assigned_to: Optional[str] = None
    assigned_to_user_id: Optional[int] = None

class TaskStatusUpdatePayload(BaseModel):
    status: str

@router.get("", tags=["Block 10 - Follow-ups"])
def list_follow_up_tasks(
    status: Optional[str] = Query("ALL", description="Filter tasks: ALL, OPEN, OVERDUE, COMPLETED, SKIPPED"),
    user_id: Optional[int] = Query(None, description="Filter by assigned user ID (Admin only)"),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    now = datetime.utcnow()

    # First auto-update tasks past due date from OPEN -> OVERDUE
    overdue_open_tasks = db.query(FollowUpTask).filter(
        FollowUpTask.status == TaskStatus.OPEN,
        FollowUpTask.due_date < now
    ).all()
    if overdue_open_tasks:
        for t in overdue_open_tasks:
            t.status = TaskStatus.OVERDUE
        db.commit()

    query = db.query(FollowUpTask)

    # Role-based scoping
    if current_user.role == UserRole.SALES_OWNER:
        user_company_ids = db.query(Company.id).filter(Company.sales_owner_id == current_user.id)
        query = query.filter(
            (FollowUpTask.assigned_to_user_id == current_user.id) |
            (FollowUpTask.assigned_to == current_user.email) |
            (FollowUpTask.company_id.in_(user_company_ids))
        )
    else:
        # Admin can optionally filter by specific user
        if user_id is not None:
            query = query.filter(FollowUpTask.assigned_to_user_id == user_id)

    if status and status.upper() != "ALL":
        try:
            st_enum = TaskStatus[status.upper()]
            query = query.filter(FollowUpTask.status == st_enum)
        except KeyError:
            pass

    tasks = query.order_by(FollowUpTask.due_date.asc()).all()

    result = []
    for t in tasks:
        comp = db.query(Company).filter(Company.id == t.company_id).first()
        result.append({
            "id": t.id,
            "company_id": t.company_id,
            "company_name": comp.name if comp else "Unknown Company",
            "industry": comp.industry if comp else "",
            "assigned_to": t.assigned_to,
            "assigned_to_user_id": t.assigned_to_user_id,
            "description": t.description,
            "due_date": t.due_date.isoformat() if t.due_date else None,
            "status": t.status,
            "priority": t.priority,
            "created_at": t.created_at.isoformat() if t.created_at else None,
            "completed_at": t.completed_at.isoformat() if t.completed_at else None,
        })

    return {"tasks": result, "total": len(result)}


@router.post("", tags=["Block 10 - Follow-ups"])
def create_follow_up_task(
    payload: TaskCreatePayload,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    comp = db.query(Company).filter(Company.id == payload.company_id).first()
    if not comp:
        raise HTTPException(status_code=404, detail="Company not found.")

    # Enforce lead access permission
    check_lead_access(comp, current_user, allow_unassigned=True)

    try:
        prio = TaskPriority[payload.priority.upper()]
    except KeyError:
        prio = TaskPriority.MEDIUM

    assigned_name = payload.assigned_to or current_user.full_name or current_user.email
    assigned_uid = payload.assigned_to_user_id or (current_user.id if current_user.role == UserRole.SALES_OWNER else comp.sales_owner_id or current_user.id)

    task = FollowUpTask(
        company_id=payload.company_id,
        assigned_to=assigned_name,
        assigned_to_user_id=assigned_uid,
        description=payload.description,
        due_date=payload.due_date,
        status=TaskStatus.OPEN,
        priority=prio
    )
    db.add(task)
    db.commit()
    db.refresh(task)
    return task


@router.put("/{task_id}/complete", tags=["Block 10 - Follow-ups"])
def complete_follow_up_task(
    task_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    task = db.query(FollowUpTask).filter(FollowUpTask.id == task_id).first()
    if not task:
        raise HTTPException(status_code=404, detail="Task not found.")

    if current_user.role == UserRole.SALES_OWNER:
        if task.assigned_to_user_id and task.assigned_to_user_id != current_user.id and task.assigned_to != current_user.email:
            comp = db.query(Company).filter(Company.id == task.company_id).first()
            if comp and comp.sales_owner_id != current_user.id:
                raise HTTPException(status_code=403, detail="Access denied: Cannot complete tasks assigned to another sales owner.")

    task.status = TaskStatus.COMPLETED
    task.completed_at = datetime.utcnow()
    db.commit()
    db.refresh(task)
    return task
