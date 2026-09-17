"""
Unified Lead Database API Endpoint — Module 10
Joins Company + Requirement + DecisionMaker + Contact + Qualification + Score + Recommendation

Performance fixes:
  - joinedload() eliminates the N+1 query loop (was 6 queries × N companies)
  - Redis query caching with filter-keyed cache invalidation
"""
import hashlib
import json
import logging
from typing import Optional, List
from pydantic import BaseModel

from fastapi import APIRouter, Depends, Query, Response, HTTPException
from sqlalchemy.orm import Session, joinedload
from sqlalchemy import or_, desc, asc, String, cast

from app.core.config import settings
from app.core.database import get_db
from app.api.auth import get_current_user, require_admin, apply_lead_scope, check_lead_access
from app.models.user import User, UserRole
from app.models.company import Company, ProductOpportunity
from app.models.intelligence import (
    BusinessRequirement, DecisionMaker, Contact,
    LeadQualification, LeadScore, ProductRecommendation
)
from app.services.audit_service import log_audit_event

logger = logging.getLogger(__name__)
router = APIRouter()

# ─── Optional Redis cache (graceful degradation if Redis unavailable) ─────────

try:
    import redis

    _redis_client = redis.from_url(settings.REDIS_URL, decode_responses=True, socket_connect_timeout=2)
    _redis_client.ping()
    REDIS_AVAILABLE = True
    logger.info("Redis cache connected at %s", settings.REDIS_URL)
except Exception as e:
    _redis_client = None  # type: ignore[assignment]
    REDIS_AVAILABLE = False
    logger.warning("Redis unavailable (%s) — leads endpoint will serve directly from DB.", e)


def _make_cache_key(filters: dict) -> str:
    """
    Deterministic cache key incorporating every active filter dimension.
    Cache key includes: product, industry, location, score range, sales stage, page, limit.
    This ensures different filter combinations never collide.
    """
    canonical = json.dumps(filters, sort_keys=True, default=str)
    digest = hashlib.sha256(canonical.encode()).hexdigest()[:24]
    return f"micraft:leads:{digest}"


def _cache_get(key: str) -> Optional[str]:
    if not REDIS_AVAILABLE or _redis_client is None:
        return None
    try:
        return _redis_client.get(key)
    except Exception:
        return None


def _cache_set(key: str, value: str, ttl: int = settings.CACHE_TTL_SECONDS) -> None:
    if not REDIS_AVAILABLE or _redis_client is None:
        return
    try:
        _redis_client.setex(key, ttl, value)
    except Exception:
        pass


def invalidate_lead_cache(company_id: Optional[int] = None) -> None:
    """
    Invalidate the leads list cache on any write to Company/LeadScore/LeadQualification.
    Call this from write endpoints (pipeline stage update, score update, etc.).
    """
    if not REDIS_AVAILABLE or _redis_client is None:
        return
    try:
        # Pattern-delete all lead list cache keys
        keys = _redis_client.keys("micraft:leads:*")
        if keys:
            _redis_client.delete(*keys)
    except Exception:
        pass


# ─── Endpoint ─────────────────────────────────────────────────────────────────

@router.get("", tags=["Module 10 - Lead Database"])
def list_unified_leads(
    response: Response,
    q: Optional[str] = Query(None, description="Search term for company name, industry, or description"),
    product: Optional[str] = Query(None, description="Product opportunity filter: MES, DMS, COURIER, TMS, WMS, CAL, CRAFTMATE, CRM, AI_BOT, MULTIPLE"),
    industry: Optional[str] = Query(None),
    location: Optional[str] = Query(None),
    size_range: Optional[str] = Query(None),
    status: Optional[str] = Query(None, description="Qualification status: HOT, WARM, COLD, NOT_RELEVANT"),
    sales_stage: Optional[str] = Query(None, description="Sales pipeline stage"),
    owner_scope: Optional[str] = Query(None, description="Scope: 'my', 'unassigned', or specific owner ID (Admin)"),
    min_score: Optional[int] = Query(None, ge=0, le=100),
    max_score: Optional[int] = Query(None, ge=0, le=100),
    has_verified_contact: Optional[bool] = Query(None),
    sort_by: str = Query("score_desc", description="sort option: score_desc, score_asc, date_desc, name_asc"),
    page: int = Query(1, ge=1),
    limit: int = Query(15, ge=1, le=100),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    # ── Build cache key from all active filter dimensions & user context ──────
    filter_key = {
        "user_id": current_user.id,
        "user_role": current_user.role.value,
        "owner_scope": owner_scope,
        "q": q, "product": product, "industry": industry, "location": location,
        "size_range": size_range, "status": status, "sales_stage": sales_stage,
        "min_score": min_score, "max_score": max_score,
        "has_verified_contact": has_verified_contact, "sort_by": sort_by,
        "page": page, "limit": limit,
    }
    cache_key = _make_cache_key(filter_key)

    # ── Try cache ─────────────────────────────────────────────────────────────
    cached = _cache_get(cache_key)
    if cached:
        response.headers["X-Cache"] = "HIT"
        response.headers["Cache-Control"] = "public, max-age=120"
        return json.loads(cached)

    response.headers["X-Cache"] = "MISS"
    response.headers["Cache-Control"] = "public, max-age=120"

    # ── Filtered Base Query (without joinedload for accurate, lightweight count) ──
    base_query = db.query(Company)

    # ── Role Scoping Enforcement (Admin vs Sales Owner) ───────────────────────
    base_query = apply_lead_scope(base_query, current_user, owner_scope)

    # ── Filters ───────────────────────────────────────────────────────────────

    # 1. Search
    if q and q.strip():
        term = f"%{q.strip()}%"
        base_query = base_query.filter(
            or_(
                Company.name.ilike(term),
                Company.industry.ilike(term),
                Company.sub_industry.ilike(term),
                Company.description.ilike(term),
                Company.city.ilike(term),
                Company.state.ilike(term),
            )
        )

    # 2. Product opportunity — matches primary product or secondary extended_fit_tags
    if product and product.upper() != "ALL":
        prod_val = product.upper()
        base_query = base_query.filter(
            or_(
                Company.product_opportunity == prod_val,
                cast(Company.extended_fit_tags, String).ilike(f"%{prod_val}%"),
            )
        )

    # 3. Industry
    if industry and industry.strip():
        base_query = base_query.filter(Company.industry.ilike(f"%{industry.strip()}%"))

    # 4. Location — uses ix_company_location composite index
    if location and location.strip():
        loc_term = f"%{location.strip()}%"
        base_query = base_query.filter(
            or_(
                Company.city.ilike(loc_term),
                Company.state.ilike(loc_term),
                Company.country.ilike(loc_term),
            )
        )

    # 5. Size range
    if size_range and size_range.strip():
        base_query = base_query.filter(Company.size_range == size_range.strip())

    # 6. Sales stage — uses ix_company_opportunity_stage_industry composite index
    if sales_stage and sales_stage.strip() and sales_stage.upper() != "ALL":
        base_query = base_query.filter(Company.sales_stage == sales_stage.strip().upper())

    # 7. Qualification status — uses denormalized lead_priority field + ix_company_score_priority
    if status and status.strip() and status.upper() != "ALL":
        base_query = base_query.filter(Company.lead_priority == status.strip().upper())

    # 8. Score range — uses ix_company_score_priority composite index
    if min_score is not None:
        base_query = base_query.filter(Company.lead_score_cached >= min_score)
    if max_score is not None:
        base_query = base_query.filter(Company.lead_score_cached <= max_score)

    # 9. Verified Contact presence
    if has_verified_contact is True:
        base_query = base_query.filter(
            Company.contacts.any(Contact.verification_status == "VERIFIED")
        )
    elif has_verified_contact is False:
        base_query = base_query.filter(
            ~Company.contacts.any(Contact.verification_status == "VERIFIED")
        )

    # ── Count (accurate single-table count before pagination) ──────────────────
    total_count = base_query.count()

    # ── Sort ──────────────────────────────────────────────────────────────────
    if sort_by == "date_desc":
        sort_query = base_query.order_by(desc(Company.created_at))
    elif sort_by == "name_asc":
        sort_query = base_query.order_by(asc(Company.name))
    elif sort_by == "score_asc":
        sort_query = base_query.order_by(asc(Company.lead_score_cached))
    else:
        # score_desc (default) — uses ix_company_score_priority
        sort_query = base_query.order_by(desc(Company.lead_score_cached))

    # ── Apply Eager Joins (single batch query eliminates N+1) ─────────────────
    eager_query = sort_query.options(
        joinedload(Company.business_requirements),
        joinedload(Company.decision_makers).joinedload(DecisionMaker.contacts),
        joinedload(Company.contacts),
        joinedload(Company.lead_qualification),
        joinedload(Company.lead_score),
        joinedload(Company.product_recommendation),
    )

    # ── Paginate ──────────────────────────────────────────────────────────────
    offset_val = max(0, (page - 1) * limit)
    companies = eager_query.offset(offset_val).limit(limit).all()

    # ── Assemble response (zero extra queries — all entities eager-loaded) ───
    leads_data = []
    for comp in companies:
        req = comp.business_requirements[0] if comp.business_requirements else None
        dm = comp.decision_makers[0] if comp.decision_makers else None
        contact = dm.contacts[0] if (dm and dm.contacts) else (
            comp.contacts[0] if comp.contacts else None
        )
        qual = comp.lead_qualification
        score = comp.lead_score
        rec = comp.product_recommendation

        enrichment_data = comp.raw_data.get("enrichment", {}) if isinstance(comp.raw_data, dict) else {}

        leads_data.append({
            "id": comp.id,
            "lead_id": comp.lead_id,
            "name": comp.name,
            "industry": comp.industry,
            "sub_industry": comp.sub_industry,
            "website": comp.website,
            "description": comp.description,
            "city": comp.city,
            "state": comp.state,
            "country": comp.country,
            "size_range": comp.size_range,
            "employee_count_approx": comp.employee_count_approx,
            "product_opportunity": comp.product_opportunity,
            "opportunity_confidence": comp.opportunity_confidence,
            "extended_fit_tags": comp.extended_fit_tags or [],
            "certifications": enrichment_data.get("certifications", []),
            "sales_stage": comp.sales_stage,
            "sales_owner": comp.sales_owner,
            "sales_owner_id": comp.sales_owner_id,
            "created_at": comp.created_at.isoformat() if comp.created_at else None,

            "requirement": {
                "recommended_product": req.recommended_product if req else None,
                "requirement_text": req.requirement_text if req else None,
                "ai_reasoning": req.ai_reasoning if req else None,
                "ai_reasoning_why": getattr(req, "ai_reasoning_why", None) if req else None,
                "ai_reasoning_source_trail": getattr(req, "ai_reasoning_source_trail", None) if req else None,
                "confidence": req.confidence if req else 0,
                "generation_method": getattr(req, "generation_method", None) if req else None,
            } if req else None,

            "primary_decision_maker": {
                "name": dm.name if dm else None,
                "title": dm.title if dm else None,
                "department": dm.department if dm else None,
                "rank": dm.rank if dm else 1,
                "reasoning": dm.reasoning if dm else None,
            } if dm else None,

            "primary_contact": {
                "name": contact.name if contact else None,
                "designation": contact.designation if contact else None,
                "email_public": contact.email_public if contact else None,
                "phone_public": contact.phone_public if contact else None,
                "linkedin_url": contact.linkedin_url if contact else None,
                "source": contact.source if contact else None,
                "source_url": contact.source_url if contact else None,
                "verification_status": contact.verification_status if contact else None,
            } if contact else None,

            "qualification": {
                "status": qual.status if qual else "COLD",
                "reasoning": qual.reasoning if qual else None,
                "ai_reasoning_why": getattr(qual, "ai_reasoning_why", None) if qual else None,
                "ai_reasoning_source_trail": getattr(qual, "ai_reasoning_source_trail", None) if qual else None,
                "generation_method": getattr(qual, "generation_method", None) if qual else None,
            } if qual else None,

            "score": {
                "overall_score": score.overall_score if score else comp.lead_score_cached,
                "factors": score.factors if score else {},
                "generation_method": getattr(score, "generation_method", None) if score else None,
            } if score else None,

            "recommendation": {
                "recommended_product": rec.recommended_product if rec else comp.product_opportunity,
                "match_score": rec.match_score if rec else 75,
                "reasoning": rec.reasoning if rec else None,
                "alternative_products": getattr(rec, "alternative_products", []) if rec else [],
                "generation_method": getattr(rec, "generation_method", None) if rec else None,
            } if rec else None,
        })

    total_pages = max(1, (total_count + limit - 1) // limit)
    result = {
        "leads": leads_data,
        "total": total_count,
        "page": page,
        "limit": limit,
        "totalPages": total_pages,
    }

    # ── Populate cache ────────────────────────────────────────────────────────
    _cache_set(cache_key, json.dumps(result, default=str))

    return result


# ─── Lead Assignment & Bulk Operations ───────────────────────────────────────

class AssignLeadRequest(BaseModel):
    sales_owner_id: Optional[int] = None


class BulkReassignRequest(BaseModel):
    lead_ids: List[int]
    sales_owner_id: Optional[int] = None


class BulkDeleteRequest(BaseModel):
    lead_ids: List[int]


@router.post("/{lead_id}/assign", tags=["Module 10 - Lead Database"])
def assign_lead(
    lead_id: int,
    payload: AssignLeadRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """
    Assign or reassign a lead to a sales owner.
    - Admin: can assign any lead to any user (or unassign).
    - Sales Owner: can self-assign currently unassigned leads only.
    """
    comp = db.query(Company).filter(Company.id == lead_id).first()
    if not comp:
        raise HTTPException(status_code=404, detail="Lead not found")

    if current_user.role == UserRole.SALES_OWNER:
        # Sales Owner can only claim unassigned leads for themselves
        if comp.sales_owner_id is not None and comp.sales_owner_id != current_user.id:
            raise HTTPException(
                status_code=403,
                detail="Access denied: Cannot reassign a lead currently assigned to another owner."
            )
        target_user = current_user
        comp.sales_owner_id = current_user.id
        comp.sales_owner = current_user.full_name
    else:
        # Admin can assign to any specified user ID or unassign (None)
        if payload.sales_owner_id is not None:
            target_user = db.query(User).filter(User.id == payload.sales_owner_id).first()
            if not target_user:
                raise HTTPException(status_code=404, detail="Target sales owner not found")
            comp.sales_owner_id = target_user.id
            comp.sales_owner = target_user.full_name
        else:
            comp.sales_owner_id = None
            comp.sales_owner = None

    db.commit()
    db.refresh(comp)
    invalidate_lead_cache(comp.id)

    log_audit_event(
        db=db,
        action="LEAD_ASSIGNED",
        user=current_user,
        resource_type="company",
        resource_id=str(comp.id),
        details={"company_name": comp.name, "sales_owner_id": comp.sales_owner_id, "sales_owner": comp.sales_owner}
    )

    return {
        "id": comp.id,
        "name": comp.name,
        "sales_owner_id": comp.sales_owner_id,
        "sales_owner": comp.sales_owner,
        "message": f"Lead successfully assigned to {comp.sales_owner or 'Unassigned'}"
    }


@router.post("/bulk-reassign", tags=["Module 10 - Lead Database"])
def bulk_reassign_leads(
    payload: BulkReassignRequest,
    db: Session = Depends(get_db),
    admin_user: User = Depends(require_admin),
):
    """Bulk reassign leads between sales owners (Admin-only)."""
    target_owner = None
    if payload.sales_owner_id is not None:
        target_owner = db.query(User).filter(User.id == payload.sales_owner_id).first()
        if not target_owner:
            raise HTTPException(status_code=404, detail="Target sales owner not found")

    updated_count = 0
    for lid in payload.lead_ids:
        comp = db.query(Company).filter(Company.id == lid).first()
        if comp:
            comp.sales_owner_id = target_owner.id if target_owner else None
            comp.sales_owner = target_owner.full_name if target_owner else None
            updated_count += 1

    db.commit()
    invalidate_lead_cache()

    log_audit_event(
        db=db,
        action="BULK_LEADS_REASSIGNED",
        user=admin_user,
        resource_type="company",
        details={"count": updated_count, "target_sales_owner_id": payload.sales_owner_id}
    )

    return {"message": f"Successfully reassigned {updated_count} leads", "count": updated_count}


@router.post("/bulk-delete", tags=["Module 10 - Lead Database"])
def bulk_delete_leads(
    payload: BulkDeleteRequest,
    db: Session = Depends(get_db),
    admin_user: User = Depends(require_admin),
):
    """Bulk delete leads (Admin-only)."""
    deleted_count = 0
    for lid in payload.lead_ids:
        comp = db.query(Company).filter(Company.id == lid).first()
        if comp:
            db.delete(comp)
            deleted_count += 1

    db.commit()
    invalidate_lead_cache()

    log_audit_event(
        db=db,
        action="BULK_LEADS_DELETED",
        user=admin_user,
        resource_type="company",
        details={"count": deleted_count, "lead_ids": payload.lead_ids}
    )

    return {"message": f"Successfully deleted {deleted_count} leads", "count": deleted_count}
