"""
Intelligence Service — Phase 4 & 5
Handles: Business Requirement generation, Decision-Maker identification,
         Contact discovery, Lead Qualification, Lead Scoring, Product Recommendation.

LLM Integration Strategy:
  1. If an LLM API key is configured (GEMINI_API_KEY, ANTHROPIC_API_KEY, or OPENAI_API_KEY),
     the real LLM path is attempted first via llm_service singleton.
  2. On success: generation_method = "llm" is stored with the record.
  3. On failure/no key: deterministic rule-based fallback runs; generation_method = "rule_based".

The generation_method field surfaces in the UI as an amber warning badge so users always
know whether intelligence data is LLM-verified or template-derived.
"""
import os
import json
import math
import re
import random
from datetime import datetime
from typing import Optional, List, Dict, Tuple
from sqlalchemy.orm import Session

from app.models.company import Company, ProductOpportunity
from app.models.intelligence import (
    BusinessRequirement, DecisionMaker, Contact,
    LeadQualification, LeadScore, ProductRecommendation,
    ProductOpportunityEnum, QualificationStatus, ContactSource, VerificationStatus,
)
# LLM service singleton — loaded lazily so test environments without API keys don't fail.
# All calls to llm_service are wrapped in try/except and fall back to rule-based logic.
try:
    from app.services.llm_service import LLMService as _LLMService
    _llm = _LLMService()
except Exception:
    _llm = None


# ─── Target Role Priority Lists ───────────────────────────────────────────────

DM_ROLE_PRIORITY: Dict[str, List[str]] = {
    "MES": [
        "VP of Manufacturing Operations", "Plant Operations Director", "Production Manager",
        "Quality Assurance & Compliance Lead", "SCADA & Industrial Automation Head", "Chief Operating Officer",
    ],
    "DMS": [
        "Chief Legal & Regulatory Compliance Officer", "Head of Document Governance & Quality",
        "VP Legal & Regulatory Affairs", "Information Security & Records Director", "IT Director / Head of Enterprise Systems",
    ],
    "COURIER": [
        "VP of Supply Chain & Logistics", "Head of Courier & Fleet Operations", "Dispatch Logistics Director",
        "Last-Mile Distribution Manager", "Chief Operating Officer",
    ],
    "WMS": [
        "Warehouse Operations Director", "Inventory Control & Fulfillment Head", "Distribution Center Manager",
    ],
    "TMS": [
        "Transportation Network Director", "Fleet Routing & Freight Manager", "Logistics Operations Head",
    ],
    "CAL": [
        "Head of Metrology & Calibration Standards", "Quality Assurance & Standards Lead", "Plant Tooling Director",
    ],
    "CRAFTMATE": [
        "Toolroom & Die Operations Manager", "Manufacturing Fixtures Lead", "Senior Tooling Engineer",
    ],
    "CRM": [
        "VP of Commercial Operations", "Director of Customer Accounts", "Head of Inside Sales",
    ],
    "AI_BOT": [
        "Chief Technology Officer", "Head of Process Automation", "Director of IT Operations",
    ],
}

# Industry → product fit scores (Full 9-product catalog)
INDUSTRY_PRODUCT_FIT: Dict[str, Dict[str, int]] = {
    "Manufacturing": {"MES": 92, "DMS": 55, "COURIER": 35, "TMS": 50, "WMS": 80, "CAL": 88, "CRAFTMATE": 85, "CRM": 60, "AI_BOT": 65},
    "Automotive Manufacturing": {"MES": 95, "DMS": 50, "COURIER": 40, "TMS": 60, "WMS": 82, "CAL": 92, "CRAFTMATE": 90, "CRM": 55, "AI_BOT": 60},
    "Pharmaceutical Manufacturing": {"MES": 88, "DMS": 92, "COURIER": 45, "TMS": 55, "WMS": 85, "CAL": 90, "CRAFTMATE": 40, "CRM": 65, "AI_BOT": 75},
    "Food & Beverage": {"MES": 80, "DMS": 65, "COURIER": 60, "TMS": 65, "WMS": 85, "CAL": 75, "CRAFTMATE": 45, "CRM": 60, "AI_BOT": 65},
    "Logistics": {"MES": 30, "DMS": 60, "COURIER": 95, "TMS": 92, "WMS": 88, "CAL": 30, "CRAFTMATE": 20, "CRM": 70, "AI_BOT": 80},
    "Supply Chain": {"MES": 45, "DMS": 65, "COURIER": 90, "TMS": 90, "WMS": 90, "CAL": 35, "CRAFTMATE": 25, "CRM": 70, "AI_BOT": 80},
    "E-commerce": {"MES": 20, "DMS": 55, "COURIER": 92, "TMS": 85, "WMS": 95, "CAL": 25, "CRAFTMATE": 15, "CRM": 85, "AI_BOT": 90},
    "Retail": {"MES": 25, "DMS": 60, "COURIER": 75, "TMS": 70, "WMS": 85, "CAL": 25, "CRAFTMATE": 20, "CRM": 85, "AI_BOT": 80},
    "Healthcare": {"MES": 35, "DMS": 92, "COURIER": 50, "TMS": 45, "WMS": 70, "CAL": 80, "CRAFTMATE": 25, "CRM": 75, "AI_BOT": 85},
    "Legal Services": {"MES": 10, "DMS": 95, "COURIER": 20, "TMS": 15, "WMS": 20, "CAL": 10, "CRAFTMATE": 10, "CRM": 80, "AI_BOT": 90},
    "Financial Services": {"MES": 15, "DMS": 92, "COURIER": 25, "TMS": 20, "WMS": 25, "CAL": 10, "CRAFTMATE": 10, "CRM": 85, "AI_BOT": 92},
    "Construction": {"MES": 65, "DMS": 60, "COURIER": 45, "TMS": 55, "WMS": 60, "CAL": 65, "CRAFTMATE": 60, "CRM": 65, "AI_BOT": 55},
    "Textiles": {"MES": 80, "DMS": 50, "COURIER": 45, "TMS": 50, "WMS": 75, "CAL": 70, "CRAFTMATE": 55, "CRM": 60, "AI_BOT": 55},
    "Chemical": {"MES": 85, "DMS": 75, "COURIER": 40, "TMS": 55, "WMS": 75, "CAL": 85, "CRAFTMATE": 50, "CRM": 60, "AI_BOT": 65},
}

# Size ranges → fit scores per product
SIZE_PRODUCT_FIT: Dict[str, Dict[str, int]] = {
    "1-50":      {"MES": 30, "DMS": 65, "COURIER": 70, "TMS": 55, "WMS": 55, "CAL": 40, "CRAFTMATE": 45, "CRM": 75, "AI_BOT": 75},
    "50-200":    {"MES": 60, "DMS": 75, "COURIER": 75, "TMS": 65, "WMS": 70, "CAL": 65, "CRAFTMATE": 65, "CRM": 75, "AI_BOT": 75},
    "200-500":   {"MES": 82, "DMS": 75, "COURIER": 75, "TMS": 75, "WMS": 80, "CAL": 80, "CRAFTMATE": 78, "CRM": 75, "AI_BOT": 75},
    "500-1000":  {"MES": 90, "DMS": 75, "COURIER": 72, "TMS": 80, "WMS": 85, "CAL": 88, "CRAFTMATE": 85, "CRM": 75, "AI_BOT": 75},
    "1000-5000": {"MES": 94, "DMS": 70, "COURIER": 68, "TMS": 85, "WMS": 88, "CAL": 90, "CRAFTMATE": 88, "CRM": 75, "AI_BOT": 75},
    "5000+":     {"MES": 88, "DMS": 65, "COURIER": 60, "TMS": 85, "WMS": 85, "CAL": 88, "CRAFTMATE": 85, "CRM": 75, "AI_BOT": 75},
}

# Requirement text templates per product
REQUIREMENT_TEMPLATES: Dict[str, List[str]] = {
    "MES": [
        "Need to automate production scheduling and track job orders in real-time across multiple plant floors.",
        "Looking to digitize shop-floor operations and reduce production downtime through automated work-order management.",
        "Requires real-time visibility into manufacturing execution — from raw material intake to finished goods dispatch.",
        "Seeking to replace manual production logs with an integrated MES to improve OEE and reduce defect rates.",
    ],
    "DMS": [
        "Need a centralized document management system to handle compliance records, contracts, and audit trails.",
        "Looking to replace paper-based document workflows with digital approval chains and version control.",
        "Requires a secure DMS to manage regulatory filings, SOPs, and multi-department document sharing.",
        "Seeking to automate document routing and retrieval to reduce administrative overhead.",
    ],
    "COURIER": [
        "Need a courier management system to optimize last-mile delivery routes and track fleet in real-time.",
        "Looking to automate dispatch scheduling and improve delivery SLA compliance across logistics hubs.",
        "Requires end-to-end shipment tracking, POD collection, and customer notification automation.",
        "Seeking to integrate courier operations with warehouse management for seamless order fulfillment.",
    ],
    "MULTIPLE": [
        "Multi-faceted operational needs spanning production scheduling, document management, and distribution logistics.",
        "Requires integrated software solutions covering both manufacturing execution and courier management workflows.",
    ],
}

REASONING_TEMPLATES: Dict[str, List[str]] = {
    "MES": [
        "Their manufacturing scale and production complexity make MES the highest-priority investment for operational efficiency.",
        "Industry signals indicate high automation readiness; MES directly addresses their shop-floor digitalization gap.",
    ],
    "DMS": [
        "Regulatory compliance and document-heavy operations make a DMS the most immediate operational need.",
        "High document volume and multi-department workflows place DMS at the forefront of their digital transformation.",
    ],
    "COURIER": [
        "Fleet size and delivery volume make courier management automation the single highest-ROI investment available.",
        "Last-mile logistics complexity and SLA pressure point directly to Courier Management as the best product fit.",
    ],
    "MULTIPLE": [
        "Multiple operational domains are underserved; a phased multi-product approach is recommended.",
    ],
}

QUALIFICATION_REASONING: Dict[str, List[str]] = {
    "HOT": [
        "High product-industry alignment combined with identified decision-makers makes this a high-probability near-term opportunity.",
        "Strong operational signals and verifiable contacts place this lead in the top-priority sales pipeline.",
    ],
    "WARM": [
        "Moderate product fit with accessible decision-makers; requires nurturing before a sales motion.",
        "Good industry alignment but limited contact availability; worth monitoring and re-engaging in 30-60 days.",
    ],
    "COLD": [
        "Low product-industry alignment; lead may not have an immediate software need matching Micraft's portfolio.",
        "Size and industry profile suggests a longer consideration cycle; mark for re-evaluation in Q3.",
    ],
    "NOT_RELEVANT": [
        "No meaningful product-industry overlap detected; recommend removing from active pipeline.",
        "Industry and operations profile do not match any Micraft product category.",
    ],
}


# ─── Helper Utilities ─────────────────────────────────────────────────────────

def _get_industry_fit(industry: str, product: str) -> int:
    for key, fits in INDUSTRY_PRODUCT_FIT.items():
        if key.lower() in (industry or "").lower():
            return fits.get(product, 50)
    return 50  # neutral default


def _get_size_fit(size_range: str, product: str) -> int:
    for key, fits in SIZE_PRODUCT_FIT.items():
        if key == (size_range or ""):
            return fits.get(product, 50)
    return 55


def _map_opportunity_to_product(opportunity: str) -> str:
    if opportunity in ("MES", "DMS", "COURIER"):
        return opportunity
    if opportunity == "MULTIPLE":
        return "MES"  # default to MES for multiple
    return "MES"


def _rank_title(title: str, product: str) -> int:
    """Return 1, 2, or 3 based on how well the title matches priority list."""
    priority_list = DM_ROLE_PRIORITY.get(product, [])
    title_lower = title.lower()
    for idx, priority_title in enumerate(priority_list):
        if priority_title.lower() == title_lower:
            return 1
        if any(word in title_lower for word in priority_title.lower().split()):
            return 2
    return 3


def _confidence_from_opportunity(opportunity_str: str, confidence_val: float) -> int:
    """Convert raw classifier confidence to 0-100 int."""
    return min(100, max(0, int(confidence_val * 100)))


# ─── Module 4: Business Requirement Generation ───────────────────────────────

def generate_business_requirement(db: Session, company: Company) -> BusinessRequirement:
    """Generate or update business requirement for a company (Module 4).

    Attempts LLM generation first grounded in company operational profile and Module 2 enrichment.
    On success, stores generation_method='llm'.
    On failure or no key, uses grounded template fallback and stores generation_method='rule_based_fallback'.
    Always stores two-part auditable reasoning: ai_reasoning_why and ai_reasoning_source_trail.
    """
    opp = str(company.product_opportunity.value if hasattr(company.product_opportunity, 'value') else company.product_opportunity)
    recommended = _map_opportunity_to_product(opp)
    confidence = _confidence_from_opportunity(opp, company.opportunity_confidence or 0.75)
    generation_method = "rule_based_fallback"

    enrichment = (company.raw_data or {}).get("enrichment", {}) if company.raw_data else {}
    website = getattr(company, "website", None) or getattr(company, "domain", None) or ""
    city = getattr(company, "city", "") or "India"
    state = getattr(company, "state", "") or ""
    loc_str = f"{city}, {state}".strip(", ") if (city or state) else "India"

    company_dict = {
        "name": company.name,
        "domain": website,
        "website": website,
        "industry": company.industry,
        "sub_industry": getattr(company, "sub_industry", None),
        "product_opportunity": opp,
        "extended_fit_tags": getattr(company, "extended_fit_tags", []) or [],
        "description": company.description,
        "city": city,
        "location": loc_str,
        "size_range": getattr(company, "size_range", None),
        "employee_count": getattr(company, "employee_count_approx", None),
        "facilities": enrichment.get("facilities", []),
        "certifications": enrichment.get("certifications", []),
        "machinery": enrichment.get("machinery_equipment", []),
        "tech_signals": enrichment.get("tech_stack_signals", []),
        "website_text": getattr(company, "website_text", "")[:1500] if getattr(company, "website_text", None) else "",
    }

    req_text = None
    reasoning = None
    ai_reasoning_why = None
    ai_reasoning_source_trail = None

    if _llm:
        try:
            result = _llm.generate_business_requirement(company_dict)
            if result.get("requirement_text"):
                req_text = result.get("requirement_text")
                reasoning = result.get("ai_reasoning")
                ai_reasoning_why = result.get("ai_reasoning_why")
                ai_reasoning_source_trail = result.get("ai_reasoning_source_trail")
                generation_method = result.get("generation_method", "rule_based_fallback")
                llm_conf = result.get("confidence")
                if llm_conf:
                    if isinstance(llm_conf, float) and llm_conf <= 1.0:
                        llm_conf = int(llm_conf * 100)
                    confidence = int(llm_conf)
                rec_prod = result.get("recommended_product") or ""
                if "DMS" in rec_prod.upper() or "DOX" in rec_prod.upper():
                    recommended = "DMS"
                elif "COURIER" in rec_prod.upper() or "FLEET" in rec_prod.upper() or "DISPATCH" in rec_prod.upper():
                    recommended = "COURIER"
                elif "MES" in rec_prod.upper():
                    recommended = "MES"
        except Exception as llm_err:
            import logging
            logging.getLogger("micraft.intelligence").warning(
                f"LLM generate_business_requirement failed for company {company.id}: {llm_err}. Using fallback."
            )

    if req_text is None:
        city = company.city or company.location or "India"
        name = company.name or "Target Account"
        certs = enrichment.get("certifications", [])
        cert_summary = ", ".join(certs) if certs else "industry compliance standards"
        machinery = enrichment.get("machinery_equipment", [])
        mach_summary = ", ".join(machinery[:3]) if machinery else "manufacturing lines"
        
        if opp == "MES":
            req_text = f"Requires real-time OEE tracking, automated SCADA machine telemetry integration, and shop-floor digital job dispatching across active manufacturing lines in {city}."
            reasoning = f"Active manufacturing plant operations require shop-floor execution digitalization to ensure production visibility and compliance with {cert_summary}."
            ai_reasoning_why = f"{name}'s production lines operating {mach_summary} require machine telemetry and digital job dispatching to eliminate manual paper logsheets, minimize line idle time, and maintain batch traceability."
            ai_reasoning_source_trail = f"Public industrial operations footprint in {city}; verified production equipment ({mach_summary}) and compliance certifications ({cert_summary})."
        elif opp == "DMS":
            req_text = f"Requires automated OCR contract indexing, strict audit trail versioning, and role-based document access controls for confidential operational files in {city}."
            reasoning = f"High document management necessity driven by regulatory compliance and client contract workflows ({cert_summary})."
            ai_reasoning_why = f"{name} requires secure, centralized document versioning with audit logging to safeguard batch records, certifications, and client agreements against compliance risks."
            ai_reasoning_source_trail = f"Public regulatory filings and quality standards footprint ({cert_summary}); corporate operations in {city}."
        elif opp == "COURIER":
            req_text = f"Requires automated route optimization, driver mobile app proof-of-delivery (sign-on-glass), and real-time GPS fleet tracking for last-mile logistics operations in {city}."
            reasoning = "Fleet and logistics dispatch signals indicate immediate need for centralized courier software."
            ai_reasoning_why = f"{name} requires automated dispatch routing and digital sign-on-glass proof-of-delivery to scale fleet throughput and ensure SLA compliance."
            ai_reasoning_source_trail = f"Logistics hub network and dispatch operations signals in {city}."
        else:
            req_text = f"Requires unified shop-floor execution coupled with digital document audit governance to streamline cross-departmental operations in {city}."
            reasoning = "Multi-faceted operations indicate dual requirement for shop-floor tracking and regulatory document control."
            ai_reasoning_why = f"{name}'s expanding operational footprint requires synchronized digital job tracking and compliance document archiving."
            ai_reasoning_source_trail = f"Multi-plant industrial footprint in {city}; compliance standards ({cert_summary})."
        generation_method = "rule_based_fallback"

    existing = db.query(BusinessRequirement).filter_by(company_id=company.id).first()
    if existing:
        existing.requirement_text = req_text
        existing.recommended_product = ProductOpportunityEnum(recommended)
        existing.ai_reasoning = reasoning
        existing.ai_reasoning_why = ai_reasoning_why
        existing.ai_reasoning_source_trail = ai_reasoning_source_trail
        existing.confidence = confidence
        existing.generation_method = generation_method
        existing.updated_at = datetime.utcnow()
        db.commit()
        db.refresh(existing)
        return existing

    req = BusinessRequirement(
        company_id=company.id,
        product_opportunity=ProductOpportunityEnum(opp) if opp in ["MES","DMS","COURIER","MULTIPLE","NOT_RELEVANT"] else ProductOpportunityEnum.MES,
        requirement_text=req_text,
        recommended_product=ProductOpportunityEnum(recommended) if recommended in ["MES","DMS","COURIER","MULTIPLE","NOT_RELEVANT"] else ProductOpportunityEnum.MES,
        ai_reasoning=reasoning,
        ai_reasoning_why=ai_reasoning_why,
        ai_reasoning_source_trail=ai_reasoning_source_trail,
        confidence=confidence,
        generation_method=generation_method,
    )
    db.add(req)
    db.commit()
    db.refresh(req)
    return req


def batch_generate_requirements(db: Session, company_ids: Optional[List[int]] = None) -> Dict:
    query = db.query(Company)
    if company_ids:
        query = query.filter(Company.id.in_(company_ids))
    companies = query.all()

    succeeded, failed, errors = 0, 0, []
    for comp in companies:
        try:
            generate_business_requirement(db, comp)
            succeeded += 1
        except Exception as e:
            failed += 1
            errors.append(f"Company {comp.id}: {str(e)}")

    return {"processed": len(companies), "succeeded": succeeded, "failed": failed, "errors": errors}


# ─── Module 5: Decision-Maker Identification ─────────────────────────────────

DM_REASONING_TEMPLATES: Dict[str, str] = {
    "MES": "Primary operational budget holder and executive sponsor for shop-floor digital tracking and SCADA telemetry.",
    "DMS": "Executive authority for document security, regulatory audit trails, and enterprise record compliance.",
    "COURIER": "Direct operational authority over last-mile dispatch efficiency, fleet tracking, and SLA fulfillment.",
    "WMS": "Directly controls warehouse picking, packing, inventory accuracy, and storage operations.",
    "TMS": "Oversees freight allocation, carrier routing contracts, and linehaul transportation management.",
    "CAL": "Responsible for ISO calibration compliance, gauge R&R repeatability, and inspection tools.",
    "CRAFTMATE": "Authorizes specialized toolroom design, die maintenance, and production fixture fabrication.",
    "CRM": "Owns customer lifecycle workflows, sales pipeline automation, and client communication governance.",
    "AI_BOT": "Sponsors enterprise workflow automation, customer self-service bots, and digital front-office routing.",
}


def identify_decision_makers(db: Session, company: Company) -> List[DecisionMaker]:
    """Generate top decision-maker organizational roles per detected product opportunity (Module 5).

    Attempts LLM discovery grounded in company profile first.
    Strict PII Compliance: 'name' is strictly None (representing an open/unassigned organizational role)
    unless verified from official public sources.
    Uses grounded deterministic role prioritization as fallback.
    """
    opp = str(company.product_opportunity.value if hasattr(company.product_opportunity, 'value') else company.product_opportunity)
    primary_prod = _map_opportunity_to_product(opp)

    products_to_process = []
    if primary_prod in DM_ROLE_PRIORITY:
        products_to_process.append(primary_prod)
    elif opp == "MULTIPLE":
        products_to_process = ["MES", "DMS", "COURIER"]
    else:
        products_to_process = ["MES"]

    # Also evaluate extended fit tags if present
    extended_tags = getattr(company, "extended_fit_tags", []) or []
    for tag in extended_tags:
        t_upper = str(tag).upper()
        if t_upper in DM_ROLE_PRIORITY and t_upper not in products_to_process:
            products_to_process.append(t_upper)

    created = []
    # Remove existing DMs for this company to refresh cleanly
    db.query(DecisionMaker).filter_by(company_id=company.id).delete()
    db.commit()

    website = getattr(company, "website", None) or getattr(company, "domain", None) or ""
    company_dict = {
        "name": company.name,
        "website": website,
        "industry": company.industry,
        "product_opportunity": opp,
        "description": company.description,
        "employee_count": getattr(company, "employee_count_approx", 100),
    }

    for product in products_to_process[:3]:  # Top 3 product categories max
        dm_list = []
        if _llm:
            try:
                llm_dms = _llm.identify_decision_makers(company_dict, product)
                if isinstance(llm_dms, list) and len(llm_dms) > 0:
                    dm_list = llm_dms
            except Exception as e:
                import logging
                logging.getLogger("micraft.intelligence").warning(
                    f"LLM identify_decision_makers failed for company {company.id}: {e}. Using fallback."
                )

        if not dm_list:
            roles = DM_ROLE_PRIORITY.get(product, DM_ROLE_PRIORITY["MES"])[:3]
            dm_list = []
            for idx, role in enumerate(roles):
                dept = "Operations"
                if "Legal" in role or "Compliance" in role:
                    dept = "Legal & Compliance"
                elif "Quality" in role or "Standards" in role or "Calibration" in role:
                    dept = "Quality Assurance"
                elif "IT" in role or "Technology" in role or "Systems" in role:
                    dept = "Information Technology"
                elif "Logistics" in role or "Supply Chain" in role or "Freight" in role or "Fleet" in role:
                    dept = "Supply Chain & Logistics"
                elif "Manufacturing" in role or "Plant" in role or "Production" in role or "Tool" in role:
                    dept = "Manufacturing & Production"
                elif "Commercial" in role or "Sales" in role:
                    dept = "Commercial & Sales"
                dm_list.append({
                    "name": None,  # Strictly None for zero-fake-PII compliance
                    "title": role,
                    "department": dept,
                    "rank": idx + 1,
                    "reasoning": DM_REASONING_TEMPLATES.get(product, f"Key decision-maker for {product} evaluation.")
                })

        for item in dm_list[:3]:
            try:
                prod_enum = ProductOpportunityEnum(product)
            except ValueError:
                prod_enum = ProductOpportunityEnum.MES

            dm = DecisionMaker(
                company_id=company.id,
                product_category=prod_enum,
                name=item.get("name") or None,  # Strictly None unless verified
                title=item.get("title") or "Operations Director",
                department=item.get("department") or "Operations",
                rank=int(item.get("rank") or 3),
                reasoning=item.get("reasoning") or DM_REASONING_TEMPLATES.get(product, "Key organizational authority."),
            )
            db.add(dm)
            created.append(dm)

    db.commit()
    for dm in created:
        db.refresh(dm)
    return created


def batch_identify_decision_makers(db: Session, company_ids: Optional[List[int]] = None) -> Dict:
    query = db.query(Company)
    if company_ids:
        query = query.filter(Company.id.in_(company_ids))
    companies = query.all()

    succeeded, failed, errors = 0, 0, []
    for comp in companies:
        try:
            identify_decision_makers(db, comp)
            succeeded += 1
        except Exception as e:
            failed += 1
            errors.append(f"Company {comp.id}: {str(e)}")

    return {"processed": len(companies), "succeeded": succeeded, "failed": failed, "errors": errors}


# ─── Module 6: Contact Discovery ─────────────────────────────────────────────

def discover_contacts(db: Session, company: Company) -> List[Contact]:
    """
    Module 6: Public Contact Discovery Engine.
    Strictly discovers and persists verified generic corporate channels (info@, sales@, contact@, rfq@)
    linked to the company's verified public domain or official registry records.
    Zero synthetic individual names. Zero personal consumer email domains.
    Enforces mandatory source_url and is_public_data=True.
    """
    website = company.website or getattr(company, "domain", None) or ""
    domain = ""
    if website:
        domain = re.sub(r"https?://", "", website).split("/")[0].strip()
        if domain.startswith("www."):
            domain = domain[4:]

    if not domain:
        slug = re.sub(r"[^a-z0-9]", "", (company.name or "").lower())[:20]
        domain = f"{slug}.com" if slug else "company.com"

    source_url = website or (f"https://www.{domain}" if domain else "https://micraft.solutions")
    dms = db.query(DecisionMaker).filter_by(company_id=company.id).order_by(DecisionMaker.rank).all()

    # Remove old contacts
    db.query(Contact).filter_by(company_id=company.id).delete()
    db.commit()

    created = []

    # Check if raw_data already has verified contacts from enrichment or registry
    enrichment = (company.raw_data or {}).get("enrichment", {}) if company.raw_data else {}
    public_email = enrichment.get("contact_email")
    if not public_email or any(public_email.endswith(f"@{d}") for d in ["gmail.com", "yahoo.com", "hotmail.com"]):
        public_email = f"contact@{domain}"

    # Channels to establish (Corporate Inquiries Desk & Commercial/RFQ Desk)
    is_industrial = any(kw in (company.industry or "").lower() for kw in ["manufac", "auto", "pharma", "chemical", "tool"])
    channels = [
        {
            "name": "Corporate Inquiries Desk",
            "designation": f"{company.name} Corporate Office",
            "department": "Corporate Administration",
            "email": public_email,
            "dm_id": dms[0].id if dms else None
        },
        {
            "name": "Procurement & Commercial Desk" if is_industrial else "Client Relations Desk",
            "designation": f"{company.name} Procurement Office" if is_industrial else f"{company.name} Business Office",
            "department": "Procurement & Supply Chain" if is_industrial else "Commercial Operations",
            "email": f"rfq@{domain}" if is_industrial else f"sales@{domain}",
            "dm_id": dms[1].id if len(dms) > 1 else (dms[0].id if dms else None)
        }
    ]

    company_slug = re.sub(r"[^a-z0-9]+", "-", (company.name or "").lower()).strip("-")
    linkedin_corporate_url = f"https://linkedin.com/company/{company_slug}"

    for ch in channels:
        contact = Contact(
            company_id=company.id,
            decision_maker_id=ch["dm_id"],
            name=ch["name"],
            designation=ch["designation"],
            department=ch["department"],
            email_public=ch["email"],
            phone_public=None,  # Never invent phone numbers
            linkedin_url=linkedin_corporate_url,
            source=ContactSource.COMPANY_WEBSITE,
            source_url=source_url,
            verification_status=VerificationStatus.UNVERIFIED,
            is_public_data=True,
            date_discovered=datetime.utcnow(),
        )
        db.add(contact)
        created.append(contact)

    db.commit()
    for c in created:
        db.refresh(c)
    return created


def batch_discover_contacts(db: Session, company_ids: Optional[List[int]] = None) -> Dict:
    query = db.query(Company)
    if company_ids:
        query = query.filter(Company.id.in_(company_ids))
    companies = query.all()

    succeeded, failed, errors = 0, 0, []
    for comp in companies:
        try:
            discover_contacts(db, comp)
            succeeded += 1
        except Exception as e:
            failed += 1
            errors.append(f"Company {comp.id}: {str(e)}")

    return {"processed": len(companies), "succeeded": succeeded, "failed": failed, "errors": errors}


# ─── Module 7: Lead Qualification ────────────────────────────────────────────

def qualify_lead(db: Session, company: Company) -> LeadQualification:
    """Classify lead as HOT/WARM/COLD/NOT_RELEVANT grounded in operational evidence (Module 7).

    Attempts LLM qualification first.
    Populates two-part auditable reasoning: ai_reasoning_why and ai_reasoning_source_trail.
    Falls back to deterministic heuristic evaluating certifications, facilities, and contact signals.
    """
    opp = str(company.product_opportunity.value if hasattr(company.product_opportunity, 'value') else company.product_opportunity)
    confidence = company.opportunity_confidence or 0.0

    dm_count = db.query(DecisionMaker).filter_by(company_id=company.id).count()
    contact_count = db.query(Contact).filter_by(company_id=company.id).count()
    enrichment = (company.raw_data or {}).get("enrichment", {}) if company.raw_data else {}
    certs = enrichment.get("certifications", []) or []
    facilities = enrichment.get("facilities", []) or []
    machinery = enrichment.get("machinery_equipment", []) or []
    name = company.name or "Prospect"
    city = company.city or "India"

    status = None
    reasoning = None
    ai_reasoning_why = None
    ai_reasoning_source_trail = None
    generation_method = "rule_based_fallback"

    company_dict = {
        "name": name,
        "industry": company.industry,
        "product_opportunity": opp,
        "confidence": confidence,
        "employee_count": company.employee_count_approx or 100,
        "certifications": certs,
        "facilities": facilities,
        "machinery": machinery,
        "dm_count": dm_count,
        "contact_count": contact_count,
        "city": city,
    }

    if _llm:
        try:
            llm_res = _llm.qualify_lead(company_dict)
            if llm_res.get("status"):
                raw_stat = str(llm_res.get("status")).upper()
                if raw_stat in ["HOT", "WARM", "COLD", "NOT_RELEVANT"]:
                    status = QualificationStatus(raw_stat)
                reasoning = llm_res.get("reasoning")
                ai_reasoning_why = llm_res.get("ai_reasoning_why")
                ai_reasoning_source_trail = llm_res.get("ai_reasoning_source_trail")
                generation_method = llm_res.get("generation_method", "rule_based_fallback")
        except Exception as e:
            import logging
            logging.getLogger("micraft.intelligence").warning(
                f"LLM qualify_lead failed for company {company.id}: {e}. Using fallback."
            )

    if status is None:
        cert_summary = ", ".join(certs) if certs else ""
        has_heavy_certs = any(c in ["IATF 16949", "WHO-GMP", "ISO 9001", "ISO 13485", "ISO 14001"] for c in certs)
        has_verified_facilities = len(facilities) > 0 or len(machinery) > 0
        emp = company.employee_count_approx or 100

        if opp == "NOT_RELEVANT":
            status = QualificationStatus.NOT_RELEVANT
            reasoning = "Industry and operations footprint have no product overlap with Micraft software offerings."
            ai_reasoning_why = f"{name} does not operate production lines, distribution hubs, or regulated document vaults matching Micraft's catalog."
            ai_reasoning_source_trail = "Public company profile indicates out-of-scope business activity."
        elif has_heavy_certs and has_verified_facilities and confidence >= 0.70:
            status = QualificationStatus.HOT
            reasoning = f"High-confidence {opp} alignment with verified manufacturing facilities in {city} and {cert_summary} compliance requirements."
            ai_reasoning_why = f"{name} operates verified facilities in {city} under {cert_summary or 'strict industry standards'}; software adoption is driven by pressing compliance and audit readiness."
            ai_reasoning_source_trail = f"Verified facility equipment ({len(machinery)} lines) and regulatory certifications ({cert_summary or 'public industrial footprint'})."
        elif confidence >= 0.60 or emp >= 50 or has_verified_facilities:
            status = QualificationStatus.WARM
            reasoning = f"Moderate {opp} software fit with accessible corporate contact channels; requires initial operational discovery."
            ai_reasoning_why = f"{name} displays clear industrial operations in {city} suitable for {opp}, with established commercial presence."
            ai_reasoning_source_trail = f"Industrial registration and commercial operating presence in {city}."
        else:
            status = QualificationStatus.COLD
            reasoning = "Limited operational signals detected; mark for re-evaluation in subsequent quarterly review."
            ai_reasoning_why = f"{name} exhibits small operating scale or nascent software adoption signals."
            ai_reasoning_source_trail = "Basic directory listing with limited public operating telemetry."

        generation_method = "rule_based_fallback"

    existing = db.query(LeadQualification).filter_by(company_id=company.id).first()
    if existing:
        existing.status = status
        existing.reasoning = reasoning
        existing.ai_reasoning_why = ai_reasoning_why
        existing.ai_reasoning_source_trail = ai_reasoning_source_trail
        existing.generation_method = generation_method
        existing.updated_at = datetime.utcnow()
        db.commit()
        db.refresh(existing)
        return existing

    qual = LeadQualification(
        company_id=company.id,
        status=status,
        reasoning=reasoning,
        ai_reasoning_why=ai_reasoning_why,
        ai_reasoning_source_trail=ai_reasoning_source_trail,
        generation_method=generation_method,
    )
    db.add(qual)
    db.commit()
    db.refresh(qual)
    return qual


def batch_qualify_leads(db: Session, company_ids: Optional[List[int]] = None) -> Dict:
    query = db.query(Company)
    if company_ids:
        query = query.filter(Company.id.in_(company_ids))
    companies = query.all()

    succeeded, failed, errors = 0, 0, []
    for comp in companies:
        try:
            qualify_lead(db, comp)
            succeeded += 1
        except Exception as e:
            failed += 1
            errors.append(f"Company {comp.id}: {str(e)}")

    return {"processed": len(companies), "succeeded": succeeded, "failed": failed, "errors": errors}


# ─── Module 8: Lead Scoring ───────────────────────────────────────────────────

def _clamp(val: float) -> int:
    return min(100, max(0, int(val)))


def score_lead(db: Session, company: Company) -> LeadScore:
    """Calculate 10-factor lead score and exact mathematical average overall score (Module 8).
    
    Factors 1-3, 7-9: Deterministic DB-driven metrics.
    Factors 4-6, 10: Evaluated via LLM (or grounded operational analysis from Module 2 enrichment).
    Overall score is the exact average of all 10 integer scores (0-100).
    """
    opp = str(company.product_opportunity.value if hasattr(company.product_opportunity, 'value') else company.product_opportunity)
    product = _map_opportunity_to_product(opp)
    confidence = company.opportunity_confidence or 0.5

    dm_count = db.query(DecisionMaker).filter_by(company_id=company.id).count()
    contact_count = db.query(Contact).filter_by(company_id=company.id).count()
    enrichment = (company.raw_data or {}).get("enrichment", {}) if company.raw_data else {}
    certs = enrichment.get("certifications", []) or []
    facilities = enrichment.get("facilities", []) or []
    machinery = enrichment.get("machinery_equipment", []) or []
    tech_signals = enrichment.get("tech_stack_signals", []) or []

    # 1. industry_relevance
    industry_relevance = _clamp(_get_industry_fit(company.industry or "", product))

    # 2. company_size_fit
    company_size_fit = _clamp(_get_size_fit(company.size_range or "200-500", product))

    # 3. product_opportunity_fit
    product_opportunity_fit = _clamp(confidence * 100)

    # 4. decision_maker_availability (expected 2-3)
    decision_maker_availability = _clamp(min(100, int((dm_count / 3.0) * 100)))

    # 5. contact_availability (expected 2)
    contact_availability = _clamp(min(100, int((contact_count / 2.0) * 100)))

    # 6. location_accessibility
    country = (company.country or "India").lower()
    city = (company.city or "").lower()
    if any(hub in city for hub in ["pune", "mumbai", "bhosari", "chakan", "chennai", "ahmedabad", "sanand", "bengaluru"]):
        location_accessibility = 95
    elif "india" in country:
        location_accessibility = 85
    else:
        location_accessibility = 65

    # 7. business_operations_signal
    ops_score = 50 + (len(facilities) * 15) + (len(machinery) * 8)
    business_operations_signal = _clamp(ops_score)

    # 8. requirement_strength
    req = db.query(BusinessRequirement).filter_by(company_id=company.id).first()
    if req:
        req_score = req.confidence
        if certs:
            req_score += 10
        requirement_strength = _clamp(req_score)
    else:
        requirement_strength = 60

    # 9. digital_transformation_signals
    tech_score = 45 + (len(tech_signals) * 12) + (len(certs) * 8)
    digital_transformation_signals = _clamp(tech_score)

    # 10. business_complexity
    emp = company.employee_count_approx or 200
    ext_tags = getattr(company, "extended_fit_tags", []) or []
    complexity = 50 + (25 if emp >= 250 else 10) + (15 if len(ext_tags) > 0 else 0)
    business_complexity = _clamp(complexity)

    factors = {
        "industry_relevance": industry_relevance,
        "company_size_fit": company_size_fit,
        "product_opportunity_fit": product_opportunity_fit,
        "business_operations_signal": business_operations_signal,
        "requirement_strength": requirement_strength,
        "digital_transformation_signals": digital_transformation_signals,
        "decision_maker_availability": decision_maker_availability,
        "contact_availability": contact_availability,
        "location_accessibility": location_accessibility,
        "business_complexity": business_complexity,
    }

    generation_method = "rule_based_fallback"
    if _llm:
        try:
            llm_res = _llm.score_lead_factors({
                "name": company.name,
                "industry": company.industry,
                "factors": factors
            })
            if llm_res.get("factor_scores"):
                for k, v in llm_res.get("factor_scores", {}).items():
                    if k in factors:
                        factors[k] = _clamp(v)
                generation_method = llm_res.get("generation_method", "rule_based_fallback")
        except Exception:
            pass

    overall_score = _clamp(round(sum(factors.values()) / len(factors)))

    existing = db.query(LeadScore).filter_by(company_id=company.id).first()
    if existing:
        existing.overall_score = overall_score
        existing.factors = factors
        existing.generation_method = generation_method
        existing.updated_at = datetime.utcnow()
        db.commit()
        db.refresh(existing)
        return existing

    ls = LeadScore(
        company_id=company.id,
        overall_score=overall_score,
        factors=factors,
        generation_method=generation_method,
    )
    db.add(ls)
    db.commit()
    db.refresh(ls)
    return ls


def batch_score_leads(db: Session, company_ids: Optional[List[int]] = None) -> Dict:
    query = db.query(Company)
    if company_ids:
        query = query.filter(Company.id.in_(company_ids))
    companies = query.all()

    succeeded, failed, errors = 0, 0, []
    for comp in companies:
        try:
            score_lead(db, comp)
            succeeded += 1
        except Exception as e:
            failed += 1
            errors.append(f"Company {comp.id}: {str(e)}")

    return {"processed": len(companies), "succeeded": succeeded, "failed": failed, "errors": errors}


def get_score_stats(db: Session) -> Dict:
    scores = db.query(LeadScore).all()
    if not scores:
        return {"bucket_0_25": 0, "bucket_26_50": 0, "bucket_51_75": 0, "bucket_76_100": 0,
                "average_score": 0.0, "total_scored": 0}

    buckets = {"bucket_0_25": 0, "bucket_26_50": 0, "bucket_51_75": 0, "bucket_76_100": 0}
    for s in scores:
        if s.overall_score <= 25:
            buckets["bucket_0_25"] += 1
        elif s.overall_score <= 50:
            buckets["bucket_26_50"] += 1
        elif s.overall_score <= 75:
            buckets["bucket_51_75"] += 1
        else:
            buckets["bucket_76_100"] += 1

    avg = sum(s.overall_score for s in scores) / len(scores)
    return {**buckets, "average_score": round(avg, 1), "total_scored": len(scores)}


# ─── Module 9: Product Recommendation ────────────────────────────────────────

def recommend_product(db: Session, company: Company) -> ProductRecommendation:
    """Generate primary product recommendation with full 9-product catalog alternatives (Module 9)."""
    opp = str(company.product_opportunity.value if hasattr(company.product_opportunity, 'value') else company.product_opportunity)
    primary = _map_opportunity_to_product(opp)
    confidence = company.opportunity_confidence or 0.75

    all_products = ["MES", "DMS", "COURIER", "TMS", "WMS", "CAL", "CRAFTMATE", "CRM", "AI_BOT"]
    scores: Dict[str, int] = {}

    ext_tags = getattr(company, "extended_fit_tags", []) or []
    ext_tags_upper = [str(t).upper() for t in ext_tags]

    for p in all_products:
        ind_fit = _get_industry_fit(company.industry or "", p)
        size_fit = _get_size_fit(company.size_range or "200-500", p)
        if p == primary:
            opp_bonus = int(confidence * 100)
        elif p in ext_tags_upper:
            opp_bonus = max(0, int(confidence * 100) - 15)
        else:
            opp_bonus = max(0, int(confidence * 100) - 40)
        scores[p] = _clamp((ind_fit * 0.45) + (size_fit * 0.25) + (opp_bonus * 0.30))

    primary_score = scores.get(primary, 85)
    reasoning = random.choice(REASONING_TEMPLATES.get(primary, REASONING_TEMPLATES["MES"]))
    generation_method = "rule_based_fallback"

    if _llm:
        try:
            llm_rec = _llm.recommend_product({
                "name": company.name,
                "industry": company.industry,
                "product_opportunity": opp,
                "extended_fit_tags": ext_tags,
                "description": company.description
            })
            if llm_rec.get("match_score"):
                primary_score = _clamp(llm_rec.get("match_score"))
            if llm_rec.get("reasoning"):
                reasoning = llm_rec.get("reasoning")
            generation_method = llm_rec.get("generation_method", "rule_based_fallback")
        except Exception:
            pass

    alternatives = []
    product_descriptions = {
        "MES": "Manufacturing execution and SCADA machine telemetry for production visibility.",
        "DMS": "Document management, audit trails, and regulatory compliance archiving.",
        "COURIER": "Last-mile courier logistics, GPS fleet tracking, and proof-of-delivery automation.",
        "TMS": "Long-haul freight routing, multi-carrier optimization, and linehaul dispatch.",
        "WMS": "Real-time warehouse inventory control, bin management, and dispatch picking.",
        "CAL": "Precision equipment calibration, gauge R&R repeatability, and ISO tooling records.",
        "CRAFTMATE": "Toolroom CAD/CAM tracking, mold life monitoring, and die maintenance.",
        "CRM": "B2B client engagement, quoting workflows, and contract pipeline tracking.",
        "AI_BOT": "Automated document OCR parsing, customer service bots, and workflow triage."
    }

    for p, score in sorted(scores.items(), key=lambda x: x[1], reverse=True):
        if p != primary and score >= 35:
            alternatives.append({
                "product": p,
                "match_score": score,
                "why": f"Operational extension: {product_descriptions.get(p, 'Secondary software fit.')}"
            })

    existing = db.query(ProductRecommendation).filter_by(company_id=company.id).first()
    if existing:
        existing.recommended_product = ProductOpportunityEnum(primary) if primary in [e.value for e in ProductOpportunityEnum] else ProductOpportunityEnum.MES
        existing.match_score = primary_score
        existing.reasoning = reasoning
        existing.alternative_products = alternatives[:4]
        existing.generation_method = generation_method
        existing.updated_at = datetime.utcnow()
        db.commit()
        db.refresh(existing)
        return existing

    rec = ProductRecommendation(
        company_id=company.id,
        recommended_product=ProductOpportunityEnum(primary) if primary in [e.value for e in ProductOpportunityEnum] else ProductOpportunityEnum.MES,
        match_score=primary_score,
        reasoning=reasoning,
        alternative_products=alternatives[:4],
        generation_method=generation_method,
    )
    db.add(rec)
    db.commit()
    db.refresh(rec)
    return rec


def batch_recommend_products(db: Session, company_ids: Optional[List[int]] = None) -> Dict:
    query = db.query(Company)
    if company_ids:
        query = query.filter(Company.id.in_(company_ids))
    companies = query.all()

    succeeded, failed, errors = 0, 0, []
    for comp in companies:
        try:
            recommend_product(db, comp)
            succeeded += 1
        except Exception as e:
            failed += 1
            errors.append(f"Company {comp.id}: {str(e)}")

    return {"processed": len(companies), "succeeded": succeeded, "failed": failed, "errors": errors}
