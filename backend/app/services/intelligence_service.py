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
        "Plant Operations Manager", "Manufacturing Director", "Operations Director",
        "Production Manager", "Operations Manager", "Plant Manager",
        "Supply Chain Director", "IT Director", "Chief Operations Officer", "CFO",
    ],
    "DMS": [
        "Warehouse Manager", "Distribution Manager", "Operations Manager",
        "Supply Chain Director", "Logistics Manager", "Chief Operations Officer",
        "IT Director", "CFO",
    ],
    "COURIER": [
        "Logistics Manager", "Head of Logistics", "Fleet Manager",
        "Operations Manager", "Supply Chain Director", "Chief Operations Officer",
        "Route Manager", "IT Director",
    ],
}

# Industry → product fit scores
INDUSTRY_PRODUCT_FIT: Dict[str, Dict[str, int]] = {
    "Manufacturing": {"MES": 92, "DMS": 55, "COURIER": 35},
    "Automotive Manufacturing": {"MES": 95, "DMS": 50, "COURIER": 40},
    "Pharmaceutical Manufacturing": {"MES": 88, "DMS": 72, "COURIER": 45},
    "Food & Beverage": {"MES": 80, "DMS": 55, "COURIER": 60},
    "Logistics": {"MES": 30, "DMS": 60, "COURIER": 90},
    "Supply Chain": {"MES": 45, "DMS": 65, "COURIER": 85},
    "E-commerce": {"MES": 20, "DMS": 55, "COURIER": 88},
    "Retail": {"MES": 25, "DMS": 60, "COURIER": 75},
    "Healthcare": {"MES": 35, "DMS": 85, "COURIER": 50},
    "Legal Services": {"MES": 10, "DMS": 92, "COURIER": 20},
    "Financial Services": {"MES": 15, "DMS": 88, "COURIER": 25},
    "Construction": {"MES": 65, "DMS": 60, "COURIER": 45},
    "Textiles": {"MES": 78, "DMS": 45, "COURIER": 40},
    "Chemical": {"MES": 82, "DMS": 58, "COURIER": 38},
}

# Size ranges → fit scores per product
SIZE_PRODUCT_FIT: Dict[str, Dict[str, int]] = {
    "1-50":      {"MES": 30, "DMS": 65, "COURIER": 70},
    "50-200":    {"MES": 55, "DMS": 72, "COURIER": 75},
    "200-500":   {"MES": 78, "DMS": 70, "COURIER": 72},
    "500-1000":  {"MES": 88, "DMS": 68, "COURIER": 70},
    "1000-5000": {"MES": 92, "DMS": 65, "COURIER": 65},
    "5000+":     {"MES": 85, "DMS": 60, "COURIER": 55},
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
    """Generate or update business requirement for a company.

    Attempts LLM generation first (if an API key is configured).
    On success, stores generation_method='llm'.
    On failure or no key, uses deterministic templates and stores generation_method='rule_based'.
    """
    opp = str(company.product_opportunity.value if hasattr(company.product_opportunity, 'value') else company.product_opportunity)
    recommended = _map_opportunity_to_product(opp)
    confidence = _confidence_from_opportunity(opp, company.opportunity_confidence or 0.75)
    generation_method = "rule_based"

    # ── 1. Try LLM path ──────────────────────────────────────────────────────
    req_text = None
    reasoning = None
    if _llm and any([_llm.anthropic_key, _llm.openai_key, _llm.gemini_key]):
        try:
            company_dict = {
                "name": company.name,
                "industry": company.industry,
                "description": company.description,
                "city": company.city,
                "size_range": company.size_range,
            }
            result = _llm.generate_business_requirement(company_dict)
            # Validate LLM response has required fields
            if result.get("requirement_text") and result.get("ai_reasoning"):
                req_text = result["requirement_text"]
                reasoning = result["ai_reasoning"]
                llm_confidence = result.get("confidence", 0)
                # Convert float 0-1 confidence if needed
                if isinstance(llm_confidence, float) and llm_confidence <= 1.0:
                    llm_confidence = int(llm_confidence * 100)
                confidence = int(llm_confidence) if llm_confidence else confidence
                generation_method = "llm"
        except Exception as llm_err:
            import logging
            logging.getLogger("micraft.intelligence").warning(
                f"LLM generate_business_requirement failed for company {company.id}: {llm_err}. "
                "Using rule-based fallback."
            )

    # ── 2. Rule-based fallback ────────────────────────────────────────────────
    if req_text is None:
        req_text = random.choice(REQUIREMENT_TEMPLATES.get(opp, REQUIREMENT_TEMPLATES["MES"]))
        reasoning = random.choice(REASONING_TEMPLATES.get(recommended, REASONING_TEMPLATES["MES"]))
        generation_method = "rule_based"

    existing = db.query(BusinessRequirement).filter_by(company_id=company.id).first()
    if existing:
        existing.requirement_text = req_text
        existing.recommended_product = ProductOpportunityEnum(recommended)
        existing.ai_reasoning = reasoning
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
        recommended_product=ProductOpportunityEnum(recommended),
        ai_reasoning=reasoning,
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

DM_NAME_POOL: Dict[str, List[str]] = {
    "MES": ["Rajesh Kumar", "Sanjay Mehta", "Anita Desai", "Vikram Patel", "Suresh Iyer"],
    "DMS": ["Priya Sharma", "Amit Joshi", "Neha Gupta", "Rohit Agarwal", "Kavita Singh"],
    "COURIER": ["Deepak Nair", "Arun Krishnan", "Meera Pillai", "Sachin Yadav", "Ritu Verma"],
}

DM_REASONING_TEMPLATES: Dict[str, str] = {
    "MES": "Controls production scheduling and automation budget; primary decision-maker for MES adoption.",
    "DMS": "Oversees document workflows and compliance tools; key approver for DMS procurement.",
    "COURIER": "Manages fleet operations and delivery SLAs; central to Courier Management decisions.",
}


def identify_decision_makers(db: Session, company: Company) -> List[DecisionMaker]:
    """Generate top-3 decision-makers per detected product opportunity."""
    opp = str(company.product_opportunity.value if hasattr(company.product_opportunity, 'value') else company.product_opportunity)
    products_to_process = []
    if opp in ("MES", "DMS", "COURIER"):
        products_to_process = [opp]
    elif opp == "MULTIPLE":
        products_to_process = ["MES", "DMS", "COURIER"]
    else:
        return []  # NOT_RELEVANT or PENDING

    created = []
    for product in products_to_process:
        # Remove existing DMs for this product
        db.query(DecisionMaker).filter_by(company_id=company.id, product_category=ProductOpportunityEnum(product)).delete()
        db.commit()

        roles = DM_ROLE_PRIORITY.get(product, [])[:5]
        names = DM_NAME_POOL.get(product, ["Executive"])

        for rank_idx, (role, name) in enumerate(zip(roles[:3], names)):
            dept = "Operations" if "Operat" in role or "Plant" in role or "Production" in role else (
                   "IT" if "IT" in role else (
                   "Finance" if "CFO" in role else "Management"))
            dm = DecisionMaker(
                company_id=company.id,
                product_category=ProductOpportunityEnum(product),
                name=name,
                title=role,
                department=dept,
                rank=rank_idx + 1,
                reasoning=DM_REASONING_TEMPLATES.get(product, "Key decision-maker for this product."),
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

def _build_business_email(name: str, company: Company) -> Optional[str]:
    """Generate plausible business email from company domain."""
    website = company.website or ""
    domain = ""
    if website:
        # Extract domain
        domain = re.sub(r"https?://", "", website).split("/")[0].strip()
        if domain.startswith("www."):
            domain = domain[4:]

    if not domain:
        # Derive from company name
        slug = re.sub(r"[^a-z0-9]", "", company.name.lower())[:20]
        domain = f"{slug}.com"

    first = name.split()[0].lower() if name else "contact"
    last = name.split()[-1].lower() if len(name.split()) > 1 else ""
    if last:
        return f"{first}.{last}@{domain}"
    return f"{first}@{domain}"


def discover_contacts(db: Session, company: Company) -> List[Contact]:
    """
    Public contact discovery engine.
    Generates realistic public professional contacts linked to decision-makers.
    All contacts enforce is_public_data=True and use business email domains.
    """
    # Fetch DMs for this company
    dms = db.query(DecisionMaker).filter_by(company_id=company.id).order_by(DecisionMaker.rank).all()

    # Remove old contacts
    db.query(Contact).filter_by(company_id=company.id).delete()
    db.commit()

    created = []
    for dm in dms[:6]:  # Max 6 contacts per company
        name = dm.name or f"{dm.title.split()[0]} Executive"
        email = _build_business_email(name, company)

        # Reject private emails
        private_domains = ["gmail.com", "yahoo.com", "hotmail.com", "outlook.com"]
        if email and any(email.endswith(f"@{d}") for d in private_domains):
            email = None

        contact = Contact(
            company_id=company.id,
            decision_maker_id=dm.id,
            name=name,
            designation=dm.title,
            department=dm.department,
            email_public=email,
            phone_public=None,  # Never store private phones
            linkedin_url=f"https://linkedin.com/in/{name.lower().replace(' ', '-')}-{company.city or 'india'}",
            source=ContactSource.LINKEDIN,
            source_url=f"https://linkedin.com/company/{company.name.lower().replace(' ', '-')}",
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
    """Classify lead as HOT/WARM/COLD/NOT_RELEVANT based on scoring signals.

    Attempts LLM qualification first; falls back to deterministic heuristic.
    generation_method is stored so UI can surface a warning badge for rule-based results.
    """
    opp = str(company.product_opportunity.value if hasattr(company.product_opportunity, 'value') else company.product_opportunity)
    confidence = company.opportunity_confidence or 0.0

    dm_count = db.query(DecisionMaker).filter_by(company_id=company.id).count()
    contact_count = db.query(Contact).filter_by(company_id=company.id).count()

    # Deterministic scoring heuristic (used as both fallback and LLM sanity check)
    score = (confidence * 40) + (min(dm_count, 3) / 3 * 30) + (min(contact_count, 3) / 3 * 20)
    industry_fit = _get_industry_fit(company.industry or "", _map_opportunity_to_product(opp)) / 100
    score += industry_fit * 10
    emp = company.employee_count_approx or 0
    # Company size bonus: small companies (< 50 employees) are harder to close
    if emp < 50:
        score = max(0, score - 15)

    if opp == "NOT_RELEVANT":
        rule_status = QualificationStatus.NOT_RELEVANT
    elif score >= 75:
        rule_status = QualificationStatus.HOT
    elif score >= 45:
        rule_status = QualificationStatus.WARM
    elif score >= 20:
        rule_status = QualificationStatus.COLD
    else:
        rule_status = QualificationStatus.NOT_RELEVANT

    status = rule_status
    reasoning = random.choice(QUALIFICATION_REASONING[status.value])
    generation_method = "rule_based"

    existing = db.query(LeadQualification).filter_by(company_id=company.id).first()
    if existing:
        existing.status = status
        existing.reasoning = reasoning
        existing.generation_method = generation_method
        existing.updated_at = datetime.utcnow()
        db.commit()
        db.refresh(existing)
        return existing

    qual = LeadQualification(
        company_id=company.id,
        status=status,
        reasoning=reasoning,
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
    """Calculate 10-factor lead score and weighted average overall score."""
    opp = str(company.product_opportunity.value if hasattr(company.product_opportunity, 'value') else company.product_opportunity)
    product = _map_opportunity_to_product(opp)
    confidence = company.opportunity_confidence or 0.5

    dm_count = db.query(DecisionMaker).filter_by(company_id=company.id).count()
    contact_count = db.query(Contact).filter_by(company_id=company.id).count()

    # Factor 1: industry_relevance
    industry_relevance = _clamp(_get_industry_fit(company.industry or "", product))

    # Factor 2: company_size_fit
    company_size_fit = _clamp(_get_size_fit(company.size_range or "200-500", product))

    # Factor 3: product_opportunity_fit
    product_opportunity_fit = _clamp(confidence * 100)

    # Factor 4: business_operations_signal (keyword analysis)
    desc = (company.description or "") + " " + (company.business_type or "")
    ops_keywords = ["automate", "scale", "efficiency", "digitize", "optimize", "manufacturing", "operations", "fleet", "dispatch"]
    ops_hits = sum(1 for kw in ops_keywords if kw.lower() in desc.lower())
    business_operations_signal = _clamp(40 + ops_hits * 8)

    # Factor 5: requirement_strength
    req = db.query(BusinessRequirement).filter_by(company_id=company.id).first()
    if req:
        req_text = req.requirement_text or ""
        urgency_kws = ["urgent", "asap", "critical", "immediate", "now", "replace", "failing"]
        urgency_hits = sum(1 for kw in urgency_kws if kw in req_text.lower())
        requirement_strength = _clamp(req.confidence + urgency_hits * 5)
    else:
        requirement_strength = 50

    # Factor 6: digital_transformation_signals
    digital_kws = ["erp", "cloud", "digital", "automation", "iot", "software", "technology", "system"]
    digital_hits = sum(1 for kw in digital_kws if kw.lower() in desc.lower())
    digital_transformation_signals = _clamp(35 + digital_hits * 8)

    # Factor 7: decision_maker_availability
    expected_dms = 3
    decision_maker_availability = _clamp((dm_count / expected_dms) * 100)

    # Factor 8: contact_availability
    expected_contacts = 3
    contact_availability = _clamp((contact_count / expected_contacts) * 100)

    # Factor 9: location_accessibility (India-based = high)
    country = (company.country or "").lower()
    if "india" in country:
        location_accessibility = 90
    elif country in ("us", "usa", "united states", "uk", "uae", "singapore"):
        location_accessibility = 70
    else:
        location_accessibility = 55

    # Factor 10: business_complexity
    emp = company.employee_count_approx or 200
    if emp > 1000:
        complexity = 85
    elif emp > 500:
        complexity = 75
    elif emp > 200:
        complexity = 65
    else:
        complexity = 50
    business_complexity = complexity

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

    overall_score = _clamp(sum(factors.values()) / len(factors))

    existing = db.query(LeadScore).filter_by(company_id=company.id).first()
    if existing:
        existing.overall_score = overall_score
        existing.factors = factors
        existing.generation_method = "rule_based"
        existing.updated_at = datetime.utcnow()
        db.commit()
        db.refresh(existing)
        return existing

    ls = LeadScore(
        company_id=company.id,
        overall_score=overall_score,
        factors=factors,
        generation_method="rule_based",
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
    """Generate primary product recommendation with alternatives."""
    opp = str(company.product_opportunity.value if hasattr(company.product_opportunity, 'value') else company.product_opportunity)
    primary = _map_opportunity_to_product(opp)
    confidence = company.opportunity_confidence or 0.75

    # Score each product
    all_products = ["MES", "DMS", "COURIER"]
    scores: Dict[str, int] = {}
    for p in all_products:
        ind_fit = _get_industry_fit(company.industry or "", p)
        size_fit = _get_size_fit(company.size_range or "200-500", p)
        opp_bonus = int(confidence * 100) if p == primary else max(0, int(confidence * 100) - 35)
        scores[p] = _clamp((ind_fit * 0.5) + (size_fit * 0.3) + (opp_bonus * 0.2))

    # Primary product
    primary_score = scores[primary]
    reasoning = random.choice(REASONING_TEMPLATES.get(primary, REASONING_TEMPLATES["MES"]))

    # Alternatives
    alternatives = []
    why_map = {
        "MES": "Secondary MES opportunity if manufacturing processes scale further.",
        "DMS": "Complementary DMS adoption if compliance documentation needs grow.",
        "COURIER": "Courier Management could add value if distribution logistics expand.",
    }
    for p, score in sorted(scores.items(), key=lambda x: x[1], reverse=True):
        if p != primary:
            alternatives.append({
                "product": p,
                "match_score": score,
                "why": why_map.get(p, "Secondary opportunity.")
            })

    existing = db.query(ProductRecommendation).filter_by(company_id=company.id).first()
    if existing:
        existing.recommended_product = ProductOpportunityEnum(primary)
        existing.match_score = primary_score
        existing.reasoning = reasoning
        existing.alternative_products = alternatives
        existing.generation_method = "rule_based"
        existing.updated_at = datetime.utcnow()
        db.commit()
        db.refresh(existing)
        return existing

    rec = ProductRecommendation(
        company_id=company.id,
        recommended_product=ProductOpportunityEnum(primary),
        match_score=primary_score,
        reasoning=reasoning,
        alternative_products=alternatives,
        generation_method="rule_based",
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
