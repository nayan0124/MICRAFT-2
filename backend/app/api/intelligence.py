"""
Intelligence API — Phase 4 & 5
All endpoints for Modules 4-9: Requirements, Decision-Makers, Contacts,
Qualification, Scoring, Product Recommendation.
"""
from typing import Optional, List
from fastapi import APIRouter, Depends, HTTPException, Query, status as http_status
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.api.auth import get_current_user, require_admin, check_lead_access
from app.models.user import User, UserRole
from app.models.company import Company
from app.models.intelligence import (
    BusinessRequirement, DecisionMaker, Contact,
    LeadQualification, LeadScore, ProductRecommendation,
    ProductOpportunityEnum, QualificationStatus, VerificationStatus,
)
from datetime import datetime
from app.schemas.intelligence import (
    BusinessRequirementOut, DecisionMakerOut, ContactOut, ContactCreateManual,
    LeadQualificationOut, LeadQualificationOverride,
    LeadScoreOut, ScoreStatsOut,
    ProductRecommendationOut, ProductRecommendationOverride,
    ContactVerifyUpdate, BatchResult, CompanyFullIntelligence,
)
from app.services import intelligence_service as svc

router = APIRouter()


def _get_company_or_404(company_id: int, db: Session, current_user: Optional[User] = None) -> Company:
    company = db.query(Company).filter(Company.id == company_id).first()
    if not company:
        raise HTTPException(status_code=404, detail=f"Company {company_id} not found.")
    if current_user:
        check_lead_access(company, current_user, allow_unassigned=True)
    return company


# ═══════════════════════════════════════════════════════════════
# MODULE 4 — Business Requirements
# ═══════════════════════════════════════════════════════════════

@router.post("/{company_id}/generate-requirement", response_model=BusinessRequirementOut, tags=["Module 4 - Requirements"])
def generate_requirement(
    company_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    company = _get_company_or_404(company_id, db, current_user)
    req = svc.generate_business_requirement(db, company)
    return req


@router.post("/generate-requirements-batch", response_model=BatchResult, tags=["Module 4 - Requirements"])
def batch_generate_requirements(
    db: Session = Depends(get_db),
    admin_user: User = Depends(require_admin),
):
    result = svc.batch_generate_requirements(db)
    return result


@router.get("/{company_id}/requirement", response_model=Optional[BusinessRequirementOut], tags=["Module 4 - Requirements"])
def get_requirement(
    company_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    _get_company_or_404(company_id, db)
    req = db.query(BusinessRequirement).filter_by(company_id=company_id).first()
    return req


# ═══════════════════════════════════════════════════════════════
# ═══════════════════════════════════════════════════════════════
# MODULE 5 — Decision Makers
# ═══════════════════════════════════════════════════════════════

@router.post("/{company_id}/identify-decision-makers", response_model=List[DecisionMakerOut], tags=["Module 5 - Decision Makers"])
def identify_decision_makers(
    company_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    company = _get_company_or_404(company_id, db, current_user)
    dms = svc.identify_decision_makers(db, company)
    return dms


@router.post("/identify-decision-makers-batch", response_model=BatchResult, tags=["Module 5 - Decision Makers"])
def batch_identify_decision_makers(
    db: Session = Depends(get_db),
    admin_user: User = Depends(require_admin),
):
    result = svc.batch_identify_decision_makers(db)
    return result


@router.get("/{company_id}/decision-makers", response_model=List[DecisionMakerOut], tags=["Module 5 - Decision Makers"])
def get_decision_makers(
    company_id: int,
    product: Optional[str] = Query(None, description="Filter by product category: MES, DMS, COURIER"),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    _get_company_or_404(company_id, db, current_user)
    query = db.query(DecisionMaker).filter_by(company_id=company_id)
    if product:
        try:
            product_enum = ProductOpportunityEnum(product.upper())
            query = query.filter(DecisionMaker.product_category == product_enum)
        except ValueError:
            raise HTTPException(status_code=400, detail=f"Invalid product: {product}")
    return query.order_by(DecisionMaker.rank).all()


# ═══════════════════════════════════════════════════════════════
# MODULE 6 — Contacts
# ═══════════════════════════════════════════════════════════════

@router.post("/{company_id}/discover-contacts", response_model=List[ContactOut], tags=["Module 6 - Contacts"])
def discover_contacts(
    company_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    company = _get_company_or_404(company_id, db, current_user)
    contacts = svc.discover_contacts(db, company)
    return contacts


@router.post("/discover-contacts-batch", response_model=BatchResult, tags=["Module 6 - Contacts"])
def batch_discover_contacts(
    db: Session = Depends(get_db),
    admin_user: User = Depends(require_admin),
):
    result = svc.batch_discover_contacts(db)
    return result


@router.get("/{company_id}/contacts", response_model=List[ContactOut], tags=["Module 6 - Contacts"])
def get_contacts(
    company_id: int,
    dm_id: Optional[int] = Query(None),
    verification: Optional[str] = Query(None),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    _get_company_or_404(company_id, db, current_user)
    query = db.query(Contact).filter_by(company_id=company_id)
    if dm_id:
        query = query.filter(Contact.decision_maker_id == dm_id)
    if verification:
        try:
            v = VerificationStatus(verification.upper())
            query = query.filter(Contact.verification_status == v)
        except ValueError:
            raise HTTPException(status_code=400, detail=f"Invalid verification status: {verification}")
    return query.all()


@router.post("/{company_id}/contacts", response_model=ContactOut, status_code=http_status.HTTP_201_CREATED, tags=["Module 6 - Contacts"])
def create_contact(
    company_id: int,
    payload: ContactCreateManual,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Manually register a verified public corporate contact for a company (Module 6)."""
    company = _get_company_or_404(company_id, db, current_user)
    contact = Contact(
        company_id=company.id,
        decision_maker_id=payload.decision_maker_id,
        name=payload.name or "Corporate Desk",
        designation=payload.designation,
        department=payload.department,
        email_public=payload.email_public,
        phone_public=payload.phone_public,
        linkedin_url=payload.linkedin_url,
        source=payload.source,
        source_url=payload.source_url,
        verification_status=payload.verification_status,
        is_public_data=payload.is_public_data,
        date_discovered=datetime.utcnow(),
    )
    db.add(contact)
    db.commit()
    db.refresh(contact)
    return contact


@router.put("/contacts/{contact_id}/verify", response_model=ContactOut, tags=["Module 6 - Contacts"])
def verify_contact(
    contact_id: int,
    payload: ContactVerifyUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    contact = db.query(Contact).filter(Contact.id == contact_id).first()
    if not contact:
        raise HTTPException(status_code=404, detail="Contact not found.")
    _get_company_or_404(contact.company_id, db, current_user)
    contact.verification_status = payload.verification_status
    db.commit()
    db.refresh(contact)
    return contact


@router.delete("/contacts/{contact_id}", status_code=204, tags=["Module 6 - Contacts"])
def delete_contact(
    contact_id: int,
    db: Session = Depends(get_db),
    admin_user: User = Depends(require_admin),
):
    contact = db.query(Contact).filter(Contact.id == contact_id).first()
    if not contact:
        raise HTTPException(status_code=404, detail="Contact not found.")
    db.delete(contact)
    db.commit()


# ═══════════════════════════════════════════════════════════════
# MODULE 7 — Lead Qualification
# ═══════════════════════════════════════════════════════════════

@router.post("/{company_id}/qualify", response_model=LeadQualificationOut, tags=["Module 7 - Qualification"])
def qualify_lead(
    company_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    company = _get_company_or_404(company_id, db, current_user)
    qual = svc.qualify_lead(db, company)
    return qual


@router.post("/qualify-batch", response_model=BatchResult, tags=["Module 7 - Qualification"])
def batch_qualify_leads(
    db: Session = Depends(get_db),
    admin_user: User = Depends(require_admin),
):
    result = svc.batch_qualify_leads(db)
    return result


@router.get("/{company_id}/qualification", response_model=Optional[LeadQualificationOut], tags=["Module 7 - Qualification"])
def get_qualification(
    company_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    _get_company_or_404(company_id, db, current_user)
    return db.query(LeadQualification).filter_by(company_id=company_id).first()


@router.put("/{company_id}/qualification", response_model=LeadQualificationOut, tags=["Module 7 - Qualification"])
def override_qualification(
    company_id: int,
    payload: LeadQualificationOverride,
    db: Session = Depends(get_db),
    admin_user: User = Depends(require_admin),
):
    _get_company_or_404(company_id, db, admin_user)
    qual = db.query(LeadQualification).filter_by(company_id=company_id).first()
    if not qual:
        raise HTTPException(status_code=404, detail="No qualification found. Run /qualify first.")
    qual.status = payload.status
    if payload.reasoning:
        qual.reasoning = payload.reasoning
    db.commit()
    db.refresh(qual)
    return qual


# ═══════════════════════════════════════════════════════════════
# MODULE 8 — Lead Scoring
# ═══════════════════════════════════════════════════════════════

@router.post("/{company_id}/score", response_model=LeadScoreOut, tags=["Module 8 - Scoring"])
def score_lead(
    company_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    company = _get_company_or_404(company_id, db, current_user)
    ls = svc.score_lead(db, company)
    return ls


@router.post("/score-batch", response_model=BatchResult, tags=["Module 8 - Scoring"])
def batch_score_leads(
    db: Session = Depends(get_db),
    admin_user: User = Depends(require_admin),
):
    result = svc.batch_score_leads(db)
    return result


@router.get("/{company_id}/score", response_model=Optional[LeadScoreOut], tags=["Module 8 - Scoring"])
def get_score(
    company_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    _get_company_or_404(company_id, db, current_user)
    return db.query(LeadScore).filter_by(company_id=company_id).first()


@router.get("/score-stats", response_model=ScoreStatsOut, tags=["Module 8 - Scoring"])
def score_stats(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    return svc.get_score_stats(db)


# ═══════════════════════════════════════════════════════════════
# MODULE 9 — Product Recommendation
# ═══════════════════════════════════════════════════════════════

@router.post("/{company_id}/recommend-product", response_model=ProductRecommendationOut, tags=["Module 9 - Recommendation"])
def recommend_product(
    company_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    company = _get_company_or_404(company_id, db, current_user)
    rec = svc.recommend_product(db, company)
    return rec


@router.post("/recommend-product-batch", response_model=BatchResult, tags=["Module 9 - Recommendation"])
def batch_recommend_products(
    db: Session = Depends(get_db),
    admin_user: User = Depends(require_admin),
):
    result = svc.batch_recommend_products(db)
    return result


@router.get("/{company_id}/recommendation", response_model=Optional[ProductRecommendationOut], tags=["Module 9 - Recommendation"])
def get_recommendation(
    company_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    _get_company_or_404(company_id, db, current_user)
    return db.query(ProductRecommendation).filter_by(company_id=company_id).first()


@router.put("/{company_id}/recommendation", response_model=ProductRecommendationOut, tags=["Module 9 - Recommendation"])
def override_recommendation(
    company_id: int,
    payload: ProductRecommendationOverride,
    db: Session = Depends(get_db),
    admin_user: User = Depends(require_admin),
):
    _get_company_or_404(company_id, db, admin_user)
    rec = db.query(ProductRecommendation).filter_by(company_id=company_id).first()
    if not rec:
        raise HTTPException(status_code=404, detail="No recommendation found. Run /recommend-product first.")
    rec.recommended_product = payload.recommended_product
    rec.match_score = payload.match_score
    if payload.reasoning:
        rec.reasoning = payload.reasoning
    db.commit()
    db.refresh(rec)
    return rec


# ═══════════════════════════════════════════════════════════════
# AGGREGATED — Full Intelligence (all Modules 4-9 in one call)
# ═══════════════════════════════════════════════════════════════

@router.get("/{company_id}/intelligence", response_model=CompanyFullIntelligence, tags=["Full Intelligence"])
def get_full_intelligence(
    company_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    _get_company_or_404(company_id, db, current_user)
    return CompanyFullIntelligence(
        company_id=company_id,
        requirement=db.query(BusinessRequirement).filter_by(company_id=company_id).first(),
        decision_makers=db.query(DecisionMaker).filter_by(company_id=company_id).order_by(DecisionMaker.rank).all(),
        contacts=db.query(Contact).filter_by(company_id=company_id).all(),
        qualification=db.query(LeadQualification).filter_by(company_id=company_id).first(),
        score=db.query(LeadScore).filter_by(company_id=company_id).first(),
        recommendation=db.query(ProductRecommendation).filter_by(company_id=company_id).first(),
    )


# ═══════════════════════════════════════════════════════════════
# FULL PIPELINE — Run all modules for one company in sequence
# ═══════════════════════════════════════════════════════════════

@router.post("/{company_id}/run-full-pipeline", response_model=CompanyFullIntelligence, tags=["Full Intelligence"])
def run_full_pipeline(
    company_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Run all Phase 4 & 5 modules in order for a single company."""
    company = _get_company_or_404(company_id, db, current_user)
    svc.generate_business_requirement(db, company)
    svc.identify_decision_makers(db, company)
    svc.discover_contacts(db, company)
    svc.qualify_lead(db, company)
    svc.score_lead(db, company)
    svc.recommend_product(db, company)

    return CompanyFullIntelligence(
        company_id=company_id,
        requirement=db.query(BusinessRequirement).filter_by(company_id=company_id).first(),
        decision_makers=db.query(DecisionMaker).filter_by(company_id=company_id).order_by(DecisionMaker.rank).all(),
        contacts=db.query(Contact).filter_by(company_id=company_id).all(),
        qualification=db.query(LeadQualification).filter_by(company_id=company_id).first(),
        score=db.query(LeadScore).filter_by(company_id=company_id).first(),
        recommendation=db.query(ProductRecommendation).filter_by(company_id=company_id).first(),
    )
