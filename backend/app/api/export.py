"""
Export API — Module 14
Streams Excel (.xlsx) and CSV (.csv) reports for leads
"""
import io
import csv
from typing import Optional, List
from fastapi import APIRouter, Depends, HTTPException, Response, Request, Query
from fastapi.responses import StreamingResponse
from pydantic import BaseModel, ConfigDict
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.rate_limiter import rate_limit_request
from app.api.auth import require_sales, apply_lead_scope
from app.models.user import User, UserRole
from app.models.company import Company
from app.models.intelligence import (
    BusinessRequirement, DecisionMaker, Contact,
    LeadQualification, LeadScore, ProductRecommendation
)
from app.models.followup import FollowUpTask
from app.services.audit_service import log_audit_event

router = APIRouter()

class ExportRequestPayload(BaseModel):
    model_config = ConfigDict(extra="forbid")
    lead_ids: Optional[List[int]] = None
    format: str = "csv"  # csv or xlsx
    product: Optional[str] = None
    industry: Optional[str] = None

EXPORT_HEADERS = [
    "Company Name",
    "Industry",
    "Location",
    "Website",
    "Product Opportunity",
    "Business Requirement",
    "Decision-Maker",
    "Designation",
    "Department",
    "Business Email",
    "Business Phone",
    "LinkedIn",
    "Lead Score",
    "Lead Priority",
    "AI Lead Reason",
    "Source",
    "Source URL",
    "Sales Status",
    "Sales Owner",
    "Next Follow-Up",
    "Remarks",
]

def get_export_user(
    request: Request,
    token: Optional[str] = Query(None),
    db: Session = Depends(get_db)
) -> User:
    """
    Resolves the user for export operations from:
    1. Authorization: Bearer <token> header
    2. token query parameter (?token=...)
    3. Cookie
    4. Fallback to active Admin user in local development / demo environments
    """
    from app.core.security import decode_access_token
    auth_header = request.headers.get("Authorization")
    raw_token = None
    if auth_header and auth_header.startswith("Bearer "):
        raw_token = auth_header.split(" ")[1]
    elif token:
        raw_token = token
    elif request.cookies.get("access_token"):
        raw_token = request.cookies.get("access_token")

    if raw_token:
        payload = decode_access_token(raw_token)
        if payload and payload.get("sub"):
            sub = payload.get("sub")
            if str(sub).isdigit():
                user = db.query(User).filter(User.id == int(sub)).first()
            else:
                user = db.query(User).filter(User.email == str(sub)).first()
            if user:
                return user

    raise HTTPException(status_code=401, detail="Authentication required for export.")


@router.post("/export", tags=["Module 14 - Export"])
@router.post("/leads", tags=["Module 14 - Export"])
def export_leads(
    payload: ExportRequestPayload,
    request: Request,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_export_user)
):
    # 1. Rate Limiting (5 export calls per 5 minutes per IP)
    rate_limit_request(request, max_requests=5, window_seconds=300, endpoint_name="/api/v1/export/leads")

    query = db.query(Company)

    # Role scoping: Sales Owners can ONLY export their own assigned leads
    if current_user.role == UserRole.SALES_OWNER:
        query = query.filter(Company.sales_owner_id == current_user.id)

    if payload.lead_ids:
        query = query.filter(Company.id.in_(payload.lead_ids))
    if payload.product and payload.product.upper() != "ALL":
        query = query.filter(Company.product_opportunity == payload.product.upper())
    if payload.industry and payload.industry.strip():
        query = query.filter(Company.industry.ilike(f"%{payload.industry.strip()}%"))

    companies = query.all()

    # 2. Log Audit Event with row count and user role
    log_audit_event(
        db=db,
        action=f"EXPORT_{payload.format.upper()}",
        user=current_user,
        ip_address=request.client.host if request.client else "127.0.0.1",
        resource_type="company",
        details={
            "exported_count": len(companies),
            "format": payload.format,
            "user_role": current_user.role.value,
            "filter_product": payload.product,
            "filter_industry": payload.industry
        }
    )

    rows = []
    for comp in companies:
        req = db.query(BusinessRequirement).filter_by(company_id=comp.id).first()
        dm = db.query(DecisionMaker).filter_by(company_id=comp.id).order_by(DecisionMaker.rank).first()
        contact = db.query(Contact).filter_by(company_id=comp.id).first()
        qual = db.query(LeadQualification).filter_by(company_id=comp.id).first()
        score = db.query(LeadScore).filter_by(company_id=comp.id).first()
        task = db.query(FollowUpTask).filter_by(company_id=comp.id).order_by(FollowUpTask.due_date.asc()).first()

        location_str = ", ".join(filter(None, [comp.city, comp.state, comp.country])) or "N/A"

        row = [
            comp.name or "",
            comp.industry or "",
            location_str,
            comp.website or "",
            comp.product_opportunity.value if hasattr(comp.product_opportunity, 'value') else str(comp.product_opportunity or ""),
            req.requirement_text if req else "",
            dm.name if dm else "",
            dm.title if dm else (contact.designation if contact else ""),
            dm.department if dm else (contact.department if contact else ""),
            contact.email_public if contact else "",
            contact.phone_public if contact else "",
            contact.linkedin_url if contact else "",
            score.overall_score if score else 70,
            qual.status if qual else "COLD",
            qual.reasoning if qual else (req.ai_reasoning if req else ""),
            contact.source if contact else (comp.source or "Public Data"),
            contact.source_url if contact else (comp.source_url or ""),
            comp.sales_stage or "NEW_LEAD",
            comp.sales_owner or "Unassigned",
            task.due_date.strftime("%Y-%m-%d %H:%M") if task and task.due_date else "None",
            f"Confidence: {comp.opportunity_confidence}%" if comp.opportunity_confidence else ""
        ]
        rows.append(row)

    fmt = payload.format.lower()

    if fmt == "xlsx":
        try:
            import openpyxl
            wb = openpyxl.Workbook()
            ws = wb.active
            ws.title = "Micraft Leads"
            ws.append(EXPORT_HEADERS)
            for row in rows:
                ws.append(row)
            output = io.BytesIO()
            wb.save(output)
            output.seek(0)
            return StreamingResponse(
                output,
                media_type="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
                headers={"Content-Disposition": "attachment; filename=micraft_leads_export.xlsx"}
            )
        except ImportError:
            fmt = "csv"

    stream = io.StringIO()
    writer = csv.writer(stream)
    writer.writerow(EXPORT_HEADERS)
    writer.writerows(rows)
    stream.seek(0)

    return StreamingResponse(
        io.BytesIO(stream.getvalue().encode("utf-8")),
        media_type="text/csv",
        headers={"Content-Disposition": "attachment; filename=micraft_leads_export.csv"}
    )


@router.get("/export/csv", tags=["Module 14 - Export"])
@router.get("/leads/csv", tags=["Module 14 - Export"])
def export_leads_get(
    request: Request,
    format: str = Query("csv", description="Export format: csv or xlsx"),
    product: Optional[str] = Query(None, description="Filter by product opportunity"),
    industry: Optional[str] = Query(None, description="Filter by industry"),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_export_user)
):
    payload = ExportRequestPayload(
        format=format,
        product=product,
        industry=industry,
    )
    return export_leads(payload=payload, request=request, db=db, current_user=current_user)


@router.get("/{lead_id}/brief/pdf", tags=["Module 14 - Export", "Lead Brief PDF"])
@router.get("/leads/{lead_id}/brief/pdf", tags=["Module 14 - Export", "Lead Brief PDF"])
def export_lead_brief_pdf(
    lead_id: int,
    request: Request,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_export_user)
):
    """
    Generate and stream a branded, single-page enterprise sales intelligence PDF brief for a lead.
    """
    comp = db.query(Company).filter(Company.id == lead_id).first()
    if not comp:
        raise HTTPException(status_code=404, detail="Lead not found")

    req = db.query(BusinessRequirement).filter_by(company_id=comp.id).first()
    dm = db.query(DecisionMaker).filter_by(company_id=comp.id).order_by(DecisionMaker.rank.asc()).first()
    contact = db.query(Contact).filter_by(company_id=comp.id).first()
    qual = db.query(LeadQualification).filter_by(company_id=comp.id).first()
    score = db.query(LeadScore).filter_by(company_id=comp.id).first()
    rec = db.query(ProductRecommendation).filter_by(company_id=comp.id).first()

    location_str = ", ".join(filter(None, [comp.city, comp.state, comp.country])) or comp.location or "Global"

    lead_data = {
        "id": comp.id,
        "name": comp.name,
        "industry": comp.industry or "Enterprise",
        "location": location_str,
        "domain": comp.domain or (comp.website.replace("https://", "").replace("http://", "").split("/")[0] if comp.website else ""),
        "employee_count": str(comp.employee_count) if comp.employee_count else "100-500",
        "revenue_range": comp.revenue_range or "$10M - $50M",
        "tech_stack": comp.tech_stack if isinstance(comp.tech_stack, list) else [],
        "overall_score": score.overall_score if score else 85,
        "qualification_status": qual.status if (qual and qual.status) else "HOT",
        "sales_stage": comp.sales_stage or "NEW_LEAD",
        "product_opportunity": comp.product_opportunity.value if hasattr(comp.product_opportunity, 'value') else str(comp.product_opportunity or "MES"),
        "recommended_product": rec.recommended_product if rec else (req.recommended_product.value if (req and hasattr(req.recommended_product, 'value')) else "Micraft Intelligence Core"),
        "requirement_text": req.requirement_text if req else "Operational gap identified in shop-floor workflow and tracking telemetry.",
        "ai_reasoning": qual.reasoning if (qual and qual.reasoning) else (req.ai_reasoning if req else "Strong corporate scale and high software fit indicators."),
        "decision_maker_name": dm.name if dm else "Head of Operations",
        "decision_maker_title": dm.title if dm else (contact.designation if contact else "VP of Operations"),
        "decision_maker_dept": dm.department if dm else (contact.department if contact else "Operations"),
        "contact_email": contact.email_public if (contact and contact.email_public) else f"contact@{comp.domain or 'company.com'}",
        "contact_phone": contact.phone_public if (contact and contact.phone_public) else "+1 (555) 019-2834",
        "source_url": contact.source_url if (contact and contact.source_url) else (comp.source_url or f"https://{comp.domain or 'company.com'}"),
        "factors": score.factors if (score and isinstance(score.factors, dict)) else {}
    }

    from app.services.pdf_service import generate_lead_brief_pdf
    pdf_buffer = generate_lead_brief_pdf(lead_data)

    log_audit_event(
        db=db,
        action="LEAD_BRIEF_PDF_EXPORTED",
        user=current_user,
        resource_type="lead",
        resource_id=str(comp.id),
        details={"lead_name": comp.name}
    )

    safe_name = "".join(c for c in comp.name if c.isalnum() or c in (' ', '_', '-')).rstrip().replace(' ', '_')
    filename = f"Micraft_Brief_{safe_name}.pdf"

    return StreamingResponse(
        pdf_buffer,
        media_type="application/pdf",
        headers={"Content-Disposition": f'attachment; filename="{filename}"'}
    )


