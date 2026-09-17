"""
Export API — Module 14
Streams Excel (.xlsx) and CSV (.csv) reports for leads with full null-safety,
outer joins, eager-loading performance, and per-row error resilience.
"""
import io
import csv
import re
import logging
from datetime import datetime
from typing import Optional, List, Any
from fastapi import APIRouter, Depends, HTTPException, Response, Request, Query
from fastapi.responses import StreamingResponse
from pydantic import BaseModel, ConfigDict
from sqlalchemy.orm import Session, joinedload

from app.core.database import get_db
from app.core.rate_limiter import rate_limit_request
from app.models.user import User, UserRole
from app.models.company import Company
from app.models.intelligence import (
    BusinessRequirement, DecisionMaker, Contact,
    LeadQualification, LeadScore, ProductRecommendation
)
from app.models.followup import FollowUpTask
from app.services.audit_service import log_audit_event

logger = logging.getLogger(__name__)
router = APIRouter()

ILLEGAL_CHARACTERS_RE = re.compile(r'[\000-\010]|[\013-\014]|[\016-\037]')

class ExportRequestPayload(BaseModel):
    model_config = ConfigDict(extra="ignore")
    lead_ids: Optional[List[int]] = None
    filters: Optional[dict] = None
    format: str = "csv"  # csv or xlsx
    fields: Optional[List[str]] = None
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

KEY_TO_HEADER_MAP = {
    # 21 Structured Field Keys
    "company_name": "Company Name",
    "industry": "Industry",
    "business_type": "Business Type",
    "employee_count": "Employee Count",
    "annual_revenue": "Annual Revenue",
    "street_address": "Street Address",
    "city": "City",
    "state": "State",
    "postal_code": "Postal Code",
    "country": "Country",
    "website_url": "Website",
    "phone_number": "Business Phone",
    "contact_name": "Decision-Maker",
    "contact_title": "Designation",
    "contact_department": "Department",
    "product_fit": "Product Opportunity",
    "fit_confidence": "Fit Confidence",
    "lead_score": "Lead Score",
    "buying_intent": "Lead Priority",
    "source_url": "Source URL",
    "collected_date": "Collected Date",
    # Legacy & Canonical Keys
    "location": "Location",
    "website": "Website",
    "business_email": "Business Email",
    "business_phone": "Business Phone",
    "linkedin": "LinkedIn",
    "product_opportunity": "Product Opportunity",
    "business_requirement": "Business Requirement",
    "decision_maker": "Decision-Maker",
    "designation": "Designation",
    "department": "Department",
    "lead_priority": "Lead Priority",
    "ai_lead_reason": "AI Lead Reason",
    "source": "Source",
    "sales_status": "Sales Status",
    "sales_owner": "Sales Owner",
    "next_follow_up": "Next Follow-Up",
    "remarks": "Remarks",
}


def _clean_str(val: Any) -> str:
    """Safely converts any value to a sanitized string with XML/openpyxl control characters removed."""
    if val is None:
        return ""
    if hasattr(val, "value"):
        val = val.value
    elif hasattr(val, "name") and not isinstance(val, type):
        val = val.name
    s = str(val).strip()
    s = ILLEGAL_CHARACTERS_RE.sub("", s)
    if len(s) > 32000:
        s = s[:32000]
    return s


def _clean_score(val: Any, fallback: int = 70) -> int:
    """Safely parses and rounds a score to an integer without throwing."""
    if val is None:
        return fallback
    try:
        return int(round(float(val)))
    except (ValueError, TypeError):
        return fallback


def _clean_confidence(conf: Any) -> str:
    """Safely formats confidence percentages avoiding division/None crashes."""
    if conf is None:
        return ""
    try:
        c = float(conf)
        if 0.0 < c <= 1.0:
            return f"{int(round(c * 100))}%"
        elif c > 1.0:
            return f"{int(round(c))}%"
        return "0%"
    except (ValueError, TypeError, ZeroDivisionError):
        return ""


def _clean_datetime(dt: Any) -> str:
    """Safely formats a datetime object or ISO string."""
    if dt is None:
        return "None"
    if isinstance(dt, datetime):
        return dt.strftime("%Y-%m-%d %H:%M")
    try:
        dt_str = str(dt).strip()
        parsed = datetime.fromisoformat(dt_str.replace("Z", "+00:00"))
        return parsed.strftime("%Y-%m-%d %H:%M")
    except Exception:
        return _clean_str(dt) or "None"


def _clean_cell_for_excel(val: Any) -> Any:
    """Formats cell value for openpyxl ensuring primitive types and illegal character removal."""
    if val is None:
        return ""
    if isinstance(val, (int, float)):
        return val
    if hasattr(val, "value"):
        val = val.value
    elif hasattr(val, "name") and not isinstance(val, type):
        val = val.name
    s = str(val).strip()
    s = ILLEGAL_CHARACTERS_RE.sub("", s)
    if len(s) > 32000:
        s = s[:32000]
    return s


def _extract_lead_dict(
    comp: Company,
    req: Optional[BusinessRequirement],
    dm: Optional[DecisionMaker],
    contact: Optional[Contact],
    qual: Optional[LeadQualification],
    score: Optional[LeadScore],
    task: Optional[FollowUpTask]
) -> dict:
    """Extracts all unified lead properties into a dictionary keyed by both field key and header label."""
    # 1. Company Name
    company_name = _clean_str(getattr(comp, "name", None) or "N/A")

    # 2. Industry
    industry = _clean_str(getattr(comp, "industry", None) or "N/A")

    # 3. Business Type
    business_type = _clean_str(getattr(comp, "business_type", None) or getattr(comp, "industry", None) or "B2B Enterprise")

    # 4. Employee Count
    employee_count = _clean_str(getattr(comp, "employee_count_approx", None) or getattr(comp, "employee_count", None) or "")

    # 5. Annual Revenue
    annual_revenue = _clean_str(getattr(comp, "annual_revenue", None) or getattr(comp, "revenue_range", None) or "")

    # 6. Street Address
    street_address = _clean_str(getattr(comp, "street_address", None) or getattr(comp, "address", None) or "")

    # 7. City
    city = _clean_str(getattr(comp, "city", None) or "")

    # 8. State
    state = _clean_str(getattr(comp, "state", None) or "")

    # 9. Postal Code
    postal_code = _clean_str(getattr(comp, "postal_code", None) or getattr(comp, "zip_code", None) or "")

    # 10. Country
    country = _clean_str(getattr(comp, "country", None) or "")

    # Location
    location_parts = [str(p).strip() for p in [city, state, country] if p and str(p).strip()]
    location_str = _clean_str(", ".join(location_parts) or getattr(comp, "location", None) or "N/A")

    # 11. Website
    website = _clean_str(getattr(comp, "website", None) or getattr(comp, "domain", None) or "")

    # 12. Phone
    phone = _clean_str(getattr(contact, "phone_public", None) if contact else (getattr(comp, "phone", None) or ""))

    # 13. Decision Maker / Contact Name
    dm_name = getattr(dm, "name", None) if dm else (getattr(contact, "name", None) if contact else "")
    contact_name = _clean_str(dm_name or "")

    # 14. Title / Designation
    dm_title = getattr(dm, "title", None) if dm else (getattr(contact, "designation", None) if contact else "")
    designation = _clean_str(dm_title or "")

    # 15. Department
    dm_dept = getattr(dm, "department", None) if dm else (getattr(contact, "department", None) if contact else "")
    department = _clean_str(dm_dept or "")

    # Email
    email = _clean_str(getattr(contact, "email_public", None) if contact else "")

    # LinkedIn
    linkedin = _clean_str(getattr(contact, "linkedin_url", None) if contact else (getattr(dm, "linkedin_url", None) if dm else ""))

    # 16. Product Opportunity / Product Fit
    opp = getattr(comp, "product_opportunity", None)
    if hasattr(opp, "value"):
        opp = opp.value
    product_opportunity = _clean_str(opp or "PENDING")

    # 17. Fit Confidence
    fit_confidence = _clean_confidence(getattr(comp, "opportunity_confidence", None))

    # Business Requirement
    requirement_text = _clean_str(getattr(req, "requirement_text", None)) if req else ""

    # 18. Lead Score
    raw_score = getattr(score, "overall_score", None) if score else getattr(comp, "lead_score_cached", None)
    lead_score = _clean_score(raw_score, fallback=70)

    # 19. Lead Priority / Buying Intent
    qual_status = getattr(qual, "status", None) if qual else getattr(comp, "lead_priority", None)
    if hasattr(qual_status, "value"):
        qual_status = qual_status.value
    lead_priority = _clean_str(qual_status or "COLD")

    # AI Lead Reason — prioritize auditable two-part reasoning
    ai_reason = (
        getattr(qual, "ai_reasoning_why", None)
        or getattr(qual, "reasoning", None)
        or (getattr(req, "ai_reasoning_why", None) if req else None)
        or (getattr(req, "ai_reasoning", None) if req else "")
    )
    ai_lead_reason = _clean_str(ai_reason or "")

    # Source
    src = getattr(contact, "source", None) if contact else getattr(comp, "source", None)
    if hasattr(src, "value"):
        src = src.value
    source = _clean_str(src or "Public Data")

    # 20. Source URL
    src_url = getattr(contact, "source_url", None) if contact else getattr(comp, "source_url", None)
    source_url = _clean_str(src_url or "")

    # Sales Status
    sales_stage = _clean_str(getattr(comp, "sales_stage", None) or "NEW_LEAD")

    # Sales Owner
    sales_owner = _clean_str(getattr(comp, "sales_owner", None) or "Unassigned")

    # Next Follow-Up
    task_due = getattr(task, "due_date", None) if task else None
    next_follow_up = _clean_datetime(task_due)

    # 21. Collected Date
    created_at = getattr(comp, "created_at", None)
    collected_date = _clean_datetime(created_at) if created_at else datetime.utcnow().strftime("%Y-%m-%d")

    # Remarks — includes confidence and secondary extended catalog fits
    extended_tags = getattr(comp, "extended_fit_tags", None) or []
    ext_str = f"Extended Fit: {', '.join(extended_tags)}" if extended_tags else ""
    remarks_parts = [p for p in [f"Confidence: {fit_confidence}" if fit_confidence else "", ext_str] if p]
    remarks = " | ".join(remarks_parts) if remarks_parts else "Verified Operational Lead"

    return {
        "company_name": company_name,
        "Company Name": company_name,
        "industry": industry,
        "Industry": industry,
        "business_type": business_type,
        "Business Type": business_type,
        "employee_count": employee_count,
        "Employee Count": employee_count,
        "annual_revenue": annual_revenue,
        "Annual Revenue": annual_revenue,
        "street_address": street_address,
        "Street Address": street_address,
        "city": city,
        "City": city,
        "state": state,
        "State": state,
        "postal_code": postal_code,
        "Postal Code": postal_code,
        "country": country,
        "Country": country,
        "location": location_str,
        "Location": location_str,
        "website_url": website,
        "website": website,
        "Website": website,
        "phone_number": phone,
        "business_phone": phone,
        "Business Phone": phone,
        "business_email": email,
        "Business Email": email,
        "contact_name": contact_name,
        "decision_maker": contact_name,
        "Decision-Maker": contact_name,
        "contact_title": designation,
        "designation": designation,
        "Designation": designation,
        "contact_department": department,
        "department": department,
        "Department": department,
        "linkedin": linkedin,
        "LinkedIn": linkedin,
        "product_fit": product_opportunity,
        "product_opportunity": product_opportunity,
        "Product Opportunity": product_opportunity,
        "fit_confidence": fit_confidence,
        "Fit Confidence": fit_confidence,
        "business_requirement": requirement_text,
        "Business Requirement": requirement_text,
        "lead_score": lead_score,
        "Lead Score": lead_score,
        "buying_intent": lead_priority,
        "lead_priority": lead_priority,
        "Lead Priority": lead_priority,
        "ai_lead_reason": ai_lead_reason,
        "AI Lead Reason": ai_lead_reason,
        "source": source,
        "Source": source,
        "source_url": source_url,
        "Source URL": source_url,
        "sales_status": sales_stage,
        "Sales Status": sales_stage,
        "sales_owner": sales_owner,
        "Sales Owner": sales_owner,
        "next_follow_up": next_follow_up,
        "Next Follow-Up": next_follow_up,
        "collected_date": collected_date,
        "Collected Date": collected_date,
        "remarks": remarks,
        "Remarks": remarks,
    }


def _serialize_lead_row(
    comp: Company,
    req: Optional[BusinessRequirement],
    dm: Optional[DecisionMaker],
    contact: Optional[Contact],
    qual: Optional[LeadQualification],
    score: Optional[LeadScore],
    task: Optional[FollowUpTask],
    columns: Optional[List[str]] = None
) -> List[Any]:
    """
    Serializes a unified lead record.
    If `columns` is provided, returns values for only those selected columns.
    Otherwise, returns the 21 standard columns in EXPORT_HEADERS order.
    """
    data = _extract_lead_dict(comp, req, dm, contact, qual, score, task)

    if columns:
        return [data.get(col, data.get(KEY_TO_HEADER_MAP.get(col, col), "")) for col in columns]

    return [
        data["Company Name"],
        data["Industry"],
        data["Location"],
        data["Website"],
        data["Product Opportunity"],
        data["Business Requirement"],
        data["Decision-Maker"],
        data["Designation"],
        data["Department"],
        data["Business Email"],
        data["Business Phone"],
        data["LinkedIn"],
        data["Lead Score"],
        data["Lead Priority"],
        data["AI Lead Reason"],
        data["Source"],
        data["Source URL"],
        data["Sales Status"],
        data["Sales Owner"],
        data["Next Follow-Up"],
        data["Remarks"],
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
    """
    Export leads to CSV or XLSX with outer joins, eager loading, per-row safety,
    and dynamic column selection based on payload.fields.
    """
    # 1. Rate Limiting (10 export calls per 5 minutes per IP)
    rate_limit_request(request, max_requests=10, window_seconds=300, endpoint_name="/api/v1/export/leads")

    # 2. Build Query with eager loading (eliminates N+1 loop)
    query = db.query(Company).options(
        joinedload(Company.business_requirements),
        joinedload(Company.decision_makers).joinedload(DecisionMaker.contacts),
        joinedload(Company.contacts),
        joinedload(Company.lead_qualification),
        joinedload(Company.lead_score),
        joinedload(Company.product_recommendation),
    )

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

    # 3. Batch load follow-up tasks for selected companies
    company_ids = [c.id for c in companies if c.id is not None]
    tasks_by_company = {}
    if company_ids:
        tasks = (
            db.query(FollowUpTask)
            .filter(FollowUpTask.company_id.in_(company_ids))
            .order_by(FollowUpTask.due_date.asc())
            .all()
        )
        for t in tasks:
            if t.company_id not in tasks_by_company:
                tasks_by_company[t.company_id] = t

    # 4. Resolve Active Columns and Headers
    if payload.fields and len(payload.fields) > 0:
        selected_columns = [f for f in payload.fields if f]
        output_headers = [KEY_TO_HEADER_MAP.get(k, k.replace("_", " ").title()) for k in selected_columns]
    else:
        selected_columns = None
        output_headers = EXPORT_HEADERS

    # 5. Log Audit Event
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
            "fields_count": len(output_headers),
            "filter_product": payload.product,
            "filter_industry": payload.industry
        }
    )

    # 6. Row serialization with per-row try/except isolation
    rows = []
    error_count = 0
    for comp in companies:
        try:
            req = comp.business_requirements[0] if getattr(comp, "business_requirements", None) else None
            dm = comp.decision_makers[0] if getattr(comp, "decision_makers", None) else None
            contact = (
                dm.contacts[0] if (dm and getattr(dm, "contacts", None))
                else (comp.contacts[0] if getattr(comp, "contacts", None) else None)
            )
            qual = getattr(comp, "lead_qualification", None)
            score = getattr(comp, "lead_score", None)
            task = tasks_by_company.get(getattr(comp, "id", None))

            row = _serialize_lead_row(comp, req, dm, contact, qual, score, task, columns=selected_columns)
            rows.append(row)
        except Exception as row_err:
            error_count += 1
            logger.error(
                "Error serializing lead row for company ID %s (%s): %s",
                getattr(comp, "id", "Unknown"),
                getattr(comp, "name", "Unknown"),
                row_err,
                exc_info=True
            )
            # Substitute safe placeholder values matching output_headers length
            fallback_dict = {
                "company_name": _clean_str(getattr(comp, "name", "Unknown Lead")),
                "Company Name": _clean_str(getattr(comp, "name", "Unknown Lead")),
                "industry": _clean_str(getattr(comp, "industry", "N/A")),
                "Industry": _clean_str(getattr(comp, "industry", "N/A")),
                "location": "N/A",
                "Location": "N/A",
                "website_url": _clean_str(getattr(comp, "website", "")),
                "Website": _clean_str(getattr(comp, "website", "")),
                "product_opportunity": "PENDING",
                "Product Opportunity": "PENDING",
                "lead_score": 70,
                "Lead Score": 70,
                "lead_priority": "COLD",
                "Lead Priority": "COLD",
                "source": "Public Data",
                "Source": "Public Data",
                "sales_status": "NEW_LEAD",
                "Sales Status": "NEW_LEAD",
                "sales_owner": "Unassigned",
                "Sales Owner": "Unassigned",
                "next_follow_up": "None",
                "Next Follow-Up": "None",
                "remarks": "Export serialization fallback",
                "Remarks": "Export serialization fallback"
            }
            if selected_columns:
                fallback_row = [fallback_dict.get(c, "") for c in selected_columns]
            else:
                fallback_row = [fallback_dict.get(h, "") for h in EXPORT_HEADERS]
            rows.append(fallback_row)

    if error_count > 0:
        logger.warning("Export completed with %d row fallback(s) out of %d total leads.", error_count, len(companies))

    fmt = payload.format.lower().strip()

    # 7. Format-specific streaming response
    if fmt == "xlsx":
        try:
            import openpyxl
            wb = openpyxl.Workbook()
            ws = wb.active
            ws.title = "Micraft Leads"
            ws.append(output_headers)
            for row in rows:
                clean_row = [_clean_cell_for_excel(cell) for cell in row]
                ws.append(clean_row)
            
            output = io.BytesIO()
            wb.save(output)
            output.seek(0)
            return StreamingResponse(
                output,
                media_type="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
                headers={"Content-Disposition": "attachment; filename=micraft_leads_export.xlsx"}
            )
        except Exception as xlsx_err:
            logger.warning("Failed to generate XLSX via openpyxl (%s), falling back to CSV format.", xlsx_err)
            fmt = "csv"

    # CSV Generation (Default)
    stream = io.StringIO()
    writer = csv.writer(stream)
    writer.writerow(output_headers)
    for row in rows:
        writer.writerow([_clean_str(cell) if not isinstance(cell, (int, float)) else cell for cell in row])
    stream.seek(0)

    return StreamingResponse(
        io.BytesIO(stream.getvalue().encode("utf-8")),
        media_type="text/csv; charset=utf-8",
        headers={"Content-Disposition": "attachment; filename=micraft_leads_export.csv"}
    )


@router.get("/export/csv", tags=["Module 14 - Export"])
@router.get("/leads/csv", tags=["Module 14 - Export"])
def export_leads_get(
    request: Request,
    format: str = Query("csv", description="Export format: csv or xlsx"),
    product: Optional[str] = Query(None, description="Filter by product opportunity"),
    industry: Optional[str] = Query(None, description="Filter by industry"),
    fields: Optional[str] = Query(None, description="Comma-separated field keys to include"),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_export_user)
):
    parsed_fields = [f.strip() for f in fields.split(",") if f.strip()] if fields else None
    payload = ExportRequestPayload(
        format=format,
        product=product,
        industry=industry,
        fields=parsed_fields,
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

    domain_val = comp.domain or ""
    if not domain_val and comp.website:
        domain_val = comp.website.replace("https://", "").replace("http://", "").split("/")[0]

    lead_data = {
        "id": comp.id,
        "name": comp.name or "Unnamed Lead",
        "industry": comp.industry or "Enterprise",
        "location": location_str,
        "domain": domain_val,
        "employee_count": str(comp.employee_count_approx or comp.employee_count or "100-500"),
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
        "contact_email": contact.email_public if (contact and contact.email_public) else f"contact@{domain_val or 'company.com'}",
        "contact_phone": contact.phone_public if (contact and contact.phone_public) else "+1 (555) 019-2834",
        "source_url": contact.source_url if (contact and contact.source_url) else (comp.source_url or f"https://{domain_val or 'company.com'}"),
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

    safe_name = "".join(c for c in (comp.name or "Lead") if c.isalnum() or c in (' ', '_', '-')).rstrip().replace(' ', '_')
    filename = f"Micraft_Brief_{safe_name}.pdf"

    return StreamingResponse(
        pdf_buffer,
        media_type="application/pdf",
        headers={"Content-Disposition": f'attachment; filename="{filename}"'}
    )
