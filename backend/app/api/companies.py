import logging
from datetime import datetime
from typing import List, Optional, Union
from fastapi import APIRouter, Depends, HTTPException, Query, Response, status
from sqlalchemy.orm import Session
from sqlalchemy import or_, func
from app.core.database import get_db
from app.models.company import Company, ProductOpportunity
from app.models.user import User, UserRole
from app.schemas.company import (
    CompanyResponse, CompanyListResponse, CompanyCreate, CompanyUpdate,
    CompanyEnrichResponse, BatchEnrichResponse, CompanyBriefingResponse,
    BulkImportRequest, BulkImportResponse
)
from app.api.auth import get_current_user, require_admin, check_lead_access, apply_lead_scope
from app.services.audit_service import log_audit_event
from app.services.enrichment_service import enrichment_service
from app.services.briefing_service import generate_company_briefing

logger = logging.getLogger("micraft.companies")

router = APIRouter()

@router.get("", response_model=CompanyListResponse)
def list_companies(
    response: Response,
    q: Optional[str] = Query(None, description="Search query string (q)"),
    query: Optional[str] = Query(None, description="Search query string (query alias)"),
    product: Optional[str] = Query("All", description="Filter by product opportunity: All, MES, DMS, COURIER, MULTIPLE"),
    product_opportunity: Optional[str] = Query(None, description="Alias for product filter"),
    industry: Optional[str] = Query(None, description="Filter by industry"),
    location: Optional[str] = Query(None, description="Filter by city, state, or country"),
    size_range: Optional[str] = Query(None, description="Filter by employee size range"),
    business_type: Optional[str] = Query(None, description="Filter by business category"),
    owner_scope: Optional[str] = Query(None, description="Owner scope: 'my', 'unassigned', or specific owner ID"),
    page: int = Query(1, ge=1, description="Page number"),
    limit: int = Query(12, ge=1, le=100, description="Items per page"),
    skip: Optional[int] = Query(None, ge=0),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    response.headers["Cache-Control"] = "public, max-age=300"

    base_query = db.query(Company)

    # Apply role scoping
    base_query = apply_lead_scope(base_query, current_user, owner_scope)

    # 1. Search Query Filter (q or query)
    search_term = (q or query or "").strip()
    if search_term:
        search_pattern = f"%{search_term}%"
        base_query = base_query.filter(
            or_(
                Company.name.ilike(search_pattern),
                Company.industry.ilike(search_pattern),
                Company.sub_industry.ilike(search_pattern),
                Company.description.ilike(search_pattern),
                Company.business_type.ilike(search_pattern),
                Company.city.ilike(search_pattern),
                Company.state.ilike(search_pattern),
                Company.country.ilike(search_pattern),
            )
        )

    # 2. Product Opportunity Filter
    product_filter = product_opportunity or product
    if product_filter and product_filter.upper() != "ALL":
        try:
            prod_enum = ProductOpportunity[product_filter.upper()]
            base_query = base_query.filter(Company.product_opportunity == prod_enum)
        except KeyError:
            # Fallback string comparison if not exact enum name
            base_query = base_query.filter(Company.product_opportunity.astype(str).ilike(f"%{product_filter}%"))

    # 3. Industry Filter
    if industry and industry.strip():
        base_query = base_query.filter(Company.industry.ilike(f"%{industry.strip()}%"))

    # 4. Location Filter
    if location and location.strip():
        loc_pattern = f"%{location.strip()}%"
        base_query = base_query.filter(
            or_(
                Company.city.ilike(loc_pattern),
                Company.state.ilike(loc_pattern),
                Company.country.ilike(loc_pattern)
            )
        )

    # 5. Size Range Filter
    if size_range and size_range.strip():
        base_query = base_query.filter(Company.size_range == size_range.strip())

    # 6. Business Type Filter
    if business_type and business_type.strip():
        base_query = base_query.filter(Company.business_type.ilike(f"%{business_type.strip()}%"))

    # Total Count BEFORE Pagination
    total_count = base_query.count()

    # Pagination Offset Calculation
    if skip is not None:
        offset_val = skip
    else:
        offset_val = (page - 1) * limit

    companies = base_query.offset(offset_val).limit(limit).all()
    total_pages = (total_count + limit - 1) // limit if total_count > 0 else 1

    return {
        "companies": companies,
        "total": total_count,
        "page": page,
        "limit": limit,
        "totalPages": total_pages
    }


@router.post("", response_model=CompanyResponse, status_code=status.HTTP_201_CREATED)
def create_company(
    payload: CompanyCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Create a new company lead and initialize sales pipeline status."""
    existing = db.query(Company).filter(Company.name.ilike(payload.name.strip())).first()
    if existing:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail=f"Company with name '{payload.name}' already exists (ID: {existing.id})."
        )

    company = Company(
        name=payload.name.strip(),
        industry=payload.industry.strip(),
        sub_industry=payload.sub_industry,
        website=payload.website,
        description=payload.description,
        business_type=payload.business_type,
        country=payload.country or "India",
        state=payload.state,
        city=payload.city,
        size_range=payload.size_range,
        employee_count_approx=payload.employee_count_approx,
        product_opportunity=payload.product_opportunity or ProductOpportunity.MES,
        opportunity_confidence=payload.opportunity_confidence or 0.85,
        source=payload.source or "Manual Entry",
        source_url=payload.source_url or (payload.website if payload.website else "https://micraft.solutions"),
        sales_owner=current_user.email if current_user else None,
        sales_owner_id=current_user.id if current_user else None,
        sales_stage="NEW_LEAD",
        raw_data=payload.raw_data or {},
    )
    db.add(company)
    db.commit()
    db.refresh(company)

    from app.api.leads import invalidate_lead_cache
    invalidate_lead_cache(company.id)

    log_audit_event(
        db=db,
        action="COMPANY_CREATED",
        user=current_user,
        resource_type="company",
        resource_id=str(company.id),
        details={"name": company.name, "product": getattr(company.product_opportunity, "value", str(company.product_opportunity))}
    )

    return company


@router.post("/bulk-import", response_model=BulkImportResponse, status_code=status.HTTP_200_OK)
def bulk_import_companies(
    payload: BulkImportRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Bulk import company leads with deduplication, corporate contact desk initialization, and audit logging."""
    from app.services.discovery_agent import discovery_agent
    from app.models.intelligence import Contact, ContactSource, VerificationStatus
    from app.api.leads import invalidate_lead_cache

    imported_ids: List[int] = []
    skipped_count = 0
    failed_count = 0

    all_existing_names = {c.name.strip().lower() for c in db.query(Company.name).all() if c.name}
    all_existing_domains = {
        discovery_agent.normalize_domain(c.website)
        for c in db.query(Company.website).filter(Company.website.isnot(None)).all()
        if c.website
    }

    owner_email = payload.default_owner or (current_user.email if current_user else None)
    owner_id = current_user.id if current_user else None

    for item in payload.companies:
        clean_name = (item.name or "").strip()
        if not clean_name:
            failed_count += 1
            continue

        norm_name = clean_name.lower()
        norm_dom = discovery_agent.normalize_domain(item.website)

        # Deduplication check
        if norm_name in all_existing_names or (norm_dom and norm_dom in all_existing_domains):
            skipped_count += 1
            continue

        try:
            # Determine product opportunity
            prod_opp = ProductOpportunity.MES
            if item.product_opportunity:
                po_str = item.product_opportunity.strip().upper()
                for valid_po in ProductOpportunity:
                    if po_str in (valid_po.value.upper(), valid_po.name.upper()):
                        prod_opp = valid_po
                        break

            max_id = db.query(func.max(Company.id)).scalar() or 0
            next_lead_id = f"MC-{(max_id + 1):04d}"

            comp = Company(
                lead_id=next_lead_id,
                name=clean_name,
                industry=item.industry or "Manufacturing",
                sub_industry=item.sub_industry,
                city=item.city,
                state=item.state,
                country=item.country or "India",
                website=item.website,
                description=item.description or f"Operating entity in {item.city or 'India'}.",
                business_type="B2B",
                size_range=item.size_range or "50-200",
                employee_count_approx=item.employee_count or 100,
                product_opportunity=prod_opp,
                opportunity_confidence=0.85,
                source="CSV/Excel Import",
                source_url=item.source_url or (item.website if item.website else "https://micraft.solutions"),
                sales_owner=owner_email,
                sales_owner_id=owner_id,
                sales_stage="NEW_LEAD",
                raw_data={"import_source": "bulk_csv_import", "imported_by": current_user.email if current_user else "admin"}
            )
            db.add(comp)
            db.commit()
            db.refresh(comp)

            # If contact info provided, add public corporate contact desk
            if item.contact_email or item.contact_phone:
                desk_title = item.contact_role or "Corporate Public Desk"
                contact = Contact(
                    company_id=comp.id,
                    name=desk_title,
                    designation=desk_title,
                    department="General Management",
                    email_public=item.contact_email,
                    phone_public=item.contact_phone,
                    source=ContactSource.COMPANY_WEBSITE,
                    source_url=comp.source_url or comp.website or "https://micraft.solutions",
                    is_public_data=True,
                    date_discovered=datetime.utcnow(),
                    verification_status=VerificationStatus.VERIFIED if item.contact_email else VerificationStatus.UNVERIFIED
                )
                db.add(contact)
                db.commit()

            all_existing_names.add(norm_name)
            if norm_dom:
                all_existing_domains.add(norm_dom)

            imported_ids.append(comp.id)

        except Exception as err:
            logger.error(f"Failed to import company '{clean_name}': {err}")
            db.rollback()
            failed_count += 1

    if imported_ids:
        invalidate_lead_cache()
        log_audit_event(
            db=db,
            action="BULK_LEADS_IMPORTED",
            user=current_user,
            resource_type="company",
            details={
                "received": len(payload.companies),
                "imported": len(imported_ids),
                "skipped": skipped_count,
                "failed": failed_count
            }
        )

    return BulkImportResponse(
        total_received=len(payload.companies),
        imported_count=len(imported_ids),
        duplicates_skipped=skipped_count,
        failed_count=failed_count,
        imported_company_ids=imported_ids,
        message=f"Successfully imported {len(imported_ids)} leads ({skipped_count} duplicates skipped)."
    )



@router.post("/enrich-batch", response_model=BatchEnrichResponse)
def enrich_companies_batch(
    limit: int = Query(10, ge=1, le=50),
    unenriched_only: bool = Query(True),
    db: Session = Depends(get_db),
    admin_user: User = Depends(require_admin)
):
    """Batch-enriches companies with public operational data, facilities, and certifications (Admin-only)."""
    return enrichment_service.enrich_batch(
        db=db,
        limit=limit,
        unenriched_only=unenriched_only,
        user=admin_user
    )


@router.get("/{company_id}", response_model=CompanyResponse)
def get_company_detail(
    company_id: int,
    response: Response,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    if company_id <= 0:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Invalid company ID specified.")

    response.headers["Cache-Control"] = "public, max-age=300"
    company = db.query(Company).filter(Company.id == company_id).first()
    if not company:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail=f"Company with ID {company_id} not found.")

    # Enforce role-based ownership access control (raises 403 if assigned to another owner)
    check_lead_access(company, current_user, allow_unassigned=True)

    return company


@router.post("/{company_id}/enrich", response_model=CompanyEnrichResponse)
def enrich_company_detail(
    company_id: int,
    run_live_fetch: bool = Query(True, description="Attempt live website fetch and scrape"),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Enriches a company record with verified facilities, certifications, equipment,
    and sub-industry specialization using public web scraping and LLM extraction (Module 2).
    """
    if company_id <= 0:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Invalid company ID specified.")

    company = db.query(Company).filter(Company.id == company_id).first()
    if not company:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail=f"Company with ID {company_id} not found.")

    # Enforce role scoping
    check_lead_access(company, current_user, allow_unassigned=True)

    enrichment_data = enrichment_service.enrich_company(
        db=db,
        company=company,
        run_live_fetch=run_live_fetch,
        user=current_user
    )

    return {
        "company_id": company.id,
        "company_name": company.name,
        "enrichment": enrichment_data,
        "message": f"Successfully enriched operational profile for {company.name}"
    }


@router.post("/{company_id}/briefing", response_model=CompanyBriefingResponse)
def create_or_refresh_company_briefing(
    company_id: int,
    force_refresh: bool = Query(False, description="Force re-generation with LLM/grounded synthesis"),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Generate or refresh pre-call sales guidance dossier for a company (Phase 12)."""
    if company_id <= 0:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Invalid company ID specified.")

    company = db.query(Company).filter(Company.id == company_id).first()
    if not company:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail=f"Company with ID {company_id} not found.")

    check_lead_access(company, current_user, allow_unassigned=True)

    briefing = generate_company_briefing(db=db, company=company, force_refresh=force_refresh)
    return briefing


@router.get("/{company_id}/briefing", response_model=CompanyBriefingResponse)
def get_company_briefing(
    company_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Retrieve pre-call sales guidance dossier for a company (Phase 12)."""
    if company_id <= 0:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Invalid company ID specified.")

    company = db.query(Company).filter(Company.id == company_id).first()
    if not company:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail=f"Company with ID {company_id} not found.")

    check_lead_access(company, current_user, allow_unassigned=True)

    briefing = generate_company_briefing(db=db, company=company, force_refresh=False)
    return briefing



@router.delete("/{company_id}")
def delete_company(
    company_id: int,
    db: Session = Depends(get_db),
    admin_user: User = Depends(require_admin)
):
    """Delete a company lead (Admin-only)."""
    company = db.query(Company).filter(Company.id == company_id).first()
    if not company:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail=f"Company with ID {company_id} not found.")

    db.delete(company)
    db.commit()

    log_audit_event(
        db=db,
        action="COMPANY_DELETED",
        user=admin_user,
        resource_type="company",
        resource_id=str(company_id),
        details={"name": company.name}
    )
    return {"message": f"Company {company.name} successfully deleted", "id": company_id}
