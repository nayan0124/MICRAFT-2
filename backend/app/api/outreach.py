from datetime import datetime
from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.api.auth import get_current_user, check_lead_access
from app.models.user import User, UserRole
from app.models.company import Company
from app.models.intelligence import DecisionMaker, BusinessRequirement, ProductRecommendation
from app.models.outreach import OutreachDraft
from app.schemas.outreach import OutreachGenerateRequest, OutreachUpdateRequest, OutreachDraftRead
from app.services.llm_service import llm_service
from app.services.audit_service import log_audit_event

router = APIRouter()


def _enrich_draft_read(draft: OutreachDraft, db: Session) -> OutreachDraftRead:
    read_obj = OutreachDraftRead.model_validate(draft)
    company = db.query(Company).filter(Company.id == draft.lead_id).first()
    if company:
        read_obj.company_name = company.name
        read_obj.product_opportunity = str(company.product_opportunity.value if hasattr(company.product_opportunity, "value") else company.product_opportunity)
    if draft.decision_maker_id:
        dm = db.query(DecisionMaker).filter(DecisionMaker.id == draft.decision_maker_id).first()
        if dm:
            read_obj.decision_maker_name = dm.name
    return read_obj


@router.post("/leads/{lead_id}/outreach/generate", response_model=OutreachDraftRead)
def generate_lead_outreach_email(
    lead_id: int,
    payload: OutreachGenerateRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """
    Generate an AI-drafted hyper-personalized B2B cold outreach email
    tailored to the detected operational requirements and decision maker role.
    """
    company = db.query(Company).filter(Company.id == lead_id).first()
    if not company:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Company not found")

    check_lead_access(company, current_user)

    # 1. Fetch target decision maker
    dm = None
    if payload.decision_maker_id:
        dm = db.query(DecisionMaker).filter(
            DecisionMaker.id == payload.decision_maker_id,
            DecisionMaker.company_id == lead_id
        ).first()

    if not dm:
        # Fall back to highest rank decision maker
        dm = db.query(DecisionMaker).filter(
            DecisionMaker.company_id == lead_id
        ).order_by(DecisionMaker.rank.asc()).first()

    dm_dict = {
        "name": dm.name if dm and dm.name else "Decision Maker",
        "title": dm.title if dm and dm.title else "Head of Operations",
        "department": dm.department if dm else "Operations"
    }

    # 2. Fetch business requirement & product recommendation
    req = db.query(BusinessRequirement).filter(BusinessRequirement.company_id == lead_id).first()
    req_dict = {
        "requirement_text": req.requirement_text if req else "",
        "recommended_product": req.recommended_product.value if (req and hasattr(req.recommended_product, "value")) else "Micraft Intelligence Core",
        "ai_reasoning": req.ai_reasoning if req else ""
    } if req else None

    rec = db.query(ProductRecommendation).filter(ProductRecommendation.company_id == lead_id).first()
    rec_dict = {
        "recommended_product": rec.recommended_product if rec else (req_dict["recommended_product"] if req_dict else "Micraft Solutions Suite")
    } if rec else None

    location_str = ", ".join(filter(None, [company.city, company.state, company.country])) or "Global"
    company_dict = {
        "name": company.name,
        "industry": company.industry,
        "description": company.description or "",
        "location": location_str
    }

    # 3. Call LLM Service
    email_result = llm_service.generate_outreach_email(
        company=company_dict,
        decision_maker=dm_dict,
        business_requirement=req_dict,
        product_recommendation=rec_dict
    )

    subject = email_result.get("subject", f"Optimizing {company.name}'s operations")
    body = email_result.get("body", "")
    key_points = email_result.get("key_points", [])

    # 4. Save Draft to DB
    draft = OutreachDraft(
        lead_id=company.id,
        decision_maker_id=dm.id if dm else None,
        subject=subject,
        body=body,
        status="draft",
        generated_at=datetime.utcnow()
    )
    db.add(draft)
    db.commit()
    db.refresh(draft)

    # 5. Audit Log
    log_audit_event(
        db=db,
        action="OUTREACH_GENERATED",
        user=current_user,
        resource_type="lead",
        resource_id=str(company.id),
        details={
            "lead_name": company.name,
            "decision_maker": dm_dict.get("name"),
            "subject": subject
        }
    )

    draft_read = _enrich_draft_read(draft, db)
    draft_read.key_points = key_points
    return draft_read


@router.get("/outreach", response_model=List[OutreachDraftRead])
def list_all_outreach_drafts(
    status_filter: Optional[str] = None,
    limit: int = 50,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """List all outreach drafts across leads with role-based scoping."""
    query = db.query(OutreachDraft).join(Company, OutreachDraft.lead_id == Company.id)
    if current_user.role == UserRole.SALES_OWNER:
        query = query.filter(Company.sales_owner_id == current_user.id)
    if status_filter and status_filter.lower() != "all":
        query = query.filter(OutreachDraft.status == status_filter.lower())

    drafts = query.order_by(OutreachDraft.created_at.desc()).limit(limit).all()
    return [_enrich_draft_read(d, db) for d in drafts]


@router.get("/leads/{lead_id}/outreach", response_model=List[OutreachDraftRead])
def get_lead_outreach_history(
    lead_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Retrieve all outreach drafts and sent emails for a lead."""
    company = db.query(Company).filter(Company.id == lead_id).first()
    if not company:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Company not found")

    check_lead_access(company, current_user)

    drafts = db.query(OutreachDraft).filter(
        OutreachDraft.lead_id == lead_id
    ).order_by(OutreachDraft.created_at.desc()).all()

    return [_enrich_draft_read(d, db) for d in drafts]


@router.get("/outreach/{draft_id}", response_model=OutreachDraftRead)
def get_outreach_draft_detail(
    draft_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Get single outreach draft by ID."""
    draft = db.query(OutreachDraft).filter(OutreachDraft.id == draft_id).first()
    if not draft:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Outreach draft not found")

    company = db.query(Company).filter(Company.id == draft.lead_id).first()
    if company:
        check_lead_access(company, current_user)

    return _enrich_draft_read(draft, db)


@router.put("/outreach/{draft_id}", response_model=OutreachDraftRead)
def update_outreach_draft(
    draft_id: int,
    payload: OutreachUpdateRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Update outreach draft subject/body or mark as sent/edited."""
    draft = db.query(OutreachDraft).filter(OutreachDraft.id == draft_id).first()
    if not draft:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Outreach draft not found")

    company = db.query(Company).filter(Company.id == draft.lead_id).first()
    if company:
        check_lead_access(company, current_user)

    if payload.subject is not None:
        draft.subject = payload.subject
        if draft.status == "draft":
            draft.status = "edited"

    if payload.body is not None:
        draft.body = payload.body
        if draft.status == "draft":
            draft.status = "edited"

    if payload.status is not None:
        draft.status = payload.status
        if payload.status.lower() == "sent":
            draft.sent_at = datetime.utcnow()
            log_audit_event(
                db=db,
                action="OUTREACH_SENT",
                user=current_user,
                resource_type="lead",
                resource_id=str(draft.lead_id),
                details={
                    "draft_id": draft.id,
                    "subject": draft.subject
                }
            )

    draft.updated_at = datetime.utcnow()
    db.commit()
    db.refresh(draft)
    return _enrich_draft_read(draft, db)
