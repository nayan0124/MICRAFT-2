from typing import List, Optional, Union
from fastapi import APIRouter, Depends, HTTPException, Query, Response, status
from sqlalchemy.orm import Session
from sqlalchemy import or_
from app.core.database import get_db
from app.models.company import Company, ProductOpportunity
from app.schemas.company import CompanyResponse, CompanyListResponse
from app.api.auth import get_current_user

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
    page: int = Query(1, ge=1, description="Page number"),
    limit: int = Query(12, ge=1, le=100, description="Items per page"),
    skip: Optional[int] = Query(None, ge=0),
    db: Session = Depends(get_db),
    current_user = Depends(get_current_user)
):
    response.headers["Cache-Control"] = "public, max-age=300"

    base_query = db.query(Company)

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


@router.get("/{company_id}", response_model=CompanyResponse)
def get_company_detail(
    company_id: int,
    response: Response,
    db: Session = Depends(get_db),
    current_user = Depends(get_current_user)
):
    if company_id <= 0:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Invalid company ID specified.")

    response.headers["Cache-Control"] = "public, max-age=300"
    company = db.query(Company).filter(Company.id == company_id).first()
    if not company:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail=f"Company with ID {company_id} not found.")
    return company
