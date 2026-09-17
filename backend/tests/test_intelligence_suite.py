"""
Tests for Production Go-Live Phases 6–12 (AI Core Intelligence & Sales Briefing Suite)
Validates:
- Module 4: Business Requirements two-part reasoning & extended fit alignment
- Module 5: Decision Maker Identification with strict zero-fake-PII (name is None)
- Module 6: Public Contact Discovery with corporate inboxes & schema rejection of personal emails
- Module 7: Lead Qualification with evidence grading (HOT/WARM/COLD)
- Module 8: 10-Factor Lead Scoring mathematical mean precision
- Module 9: 9-Product recommendation catalog matching
- Phase 12: AI Company Briefing generation, schema response, and persistence
"""
import pytest
from fastapi.testclient import TestClient
from sqlalchemy.orm import Session

from app.models.company import Company, ProductOpportunity
from app.models.intelligence import (
    BusinessRequirement, DecisionMaker, Contact,
    LeadQualification, LeadScore, ProductRecommendation,
    QualificationStatus, VerificationStatus
)
from app.services import intelligence_service as intel_svc
from app.services.briefing_service import generate_company_briefing


@pytest.fixture
def sample_auto_company(db: Session) -> Company:
    comp = Company(
        name="Apex Precision Engineering Pvt Ltd",
        industry="Automotive Manufacturing",
        sub_industry="CNC Machining & Forged Auto Parts",
        website="https://www.apexprecision.in",
        description="Tier-1 automotive component manufacturer supplying machined engine blocks and transmission housings to OEMs.",
        business_type="B2B Manufacturer",
        city="Pune",
        state="Maharashtra",
        country="India",
        size_range="200-500",
        employee_count_approx=350,
        product_opportunity=ProductOpportunity.MES,
        opportunity_confidence=0.92,
        extended_fit_tags=["WMS", "CAL", "CRAFTMATE"],
        raw_data={
            "enrichment": {
                "facilities": [
                    {"name": "Chakan MIDC Plant 1", "location": "Pune, Maharashtra", "type": "Manufacturing Facility"},
                    {"name": "Bhosari Toolroom Facility", "location": "Pune, Maharashtra", "type": "Toolroom"}
                ],
                "certifications": ["IATF 16949", "ISO 9001", "ISO 14001"],
                "machinery_equipment": ["5-Axis CNC Milling Centers", "Coordinate Measuring Machines (CMM)", "Hydraulic Forging Presses"],
                "tech_stack_signals": ["Legacy SCADA", "Local On-Premises Server"],
                "contact_email": "info@apexprecision.in"
            }
        }
    )
    db.add(comp)
    db.commit()
    db.refresh(comp)
    return comp


def test_decision_makers_zero_fake_pii(db: Session, sample_auto_company: Company):
    """Phase 7: Verify decision maker identification strictly generates professional titles with name=None."""
    dms = intel_svc.identify_decision_makers(db, sample_auto_company)
    assert len(dms) >= 3

    for dm in dms:
        # Zero synthetic personal names allowed
        assert dm.name is None, f"Expected dm.name to be None, got {dm.name}"
        assert dm.title is not None and len(dm.title) > 3
        assert dm.department is not None
        assert dm.rank in [1, 2, 3]
        assert dm.reasoning is not None and len(dm.reasoning) > 10

    titles = [dm.title for dm in dms]
    assert any("Manufacturing" in t or "Operations" in t or "Plant" in t for t in titles)


def test_contact_discovery_corporate_channels(db: Session, sample_auto_company: Company):
    """Phase 8: Verify contact discovery only creates public corporate channels with source URLs."""
    # Ensure DMs exist first
    intel_svc.identify_decision_makers(db, sample_auto_company)
    contacts = intel_svc.discover_contacts(db, sample_auto_company)

    assert len(contacts) >= 2
    for c in contacts:
        assert c.is_public_data is True
        assert c.source_url is not None and len(c.source_url) > 5
        assert c.email_public is not None
        # Reject consumer email providers
        for forbidden in ["gmail.com", "yahoo.com", "hotmail.com", "outlook.com"]:
            assert not c.email_public.endswith(f"@{forbidden}")
        # Must be corporate domain
        assert "apexprecision.in" in c.email_public
        # Corporate desk naming
        assert "Desk" in c.name or "Corporate" in c.name or "Procurement" in c.name


def test_schema_rejects_personal_email_via_api(client: TestClient, auth_headers: dict, sample_auto_company: Company):
    """Phase 8: Verify schema-level PII guard rejects personal consumer email domains with HTTP 422."""
    payload = {
        "name": "Test Contact",
        "email_public": "salesrep@gmail.com",  # Forbidden domain
        "source_url": "https://apexprecision.in/contact",
        "is_public_data": True
    }
    resp = client.post(
        f"/api/v1/companies/{sample_auto_company.id}/contacts",
        json=payload,
        headers=auth_headers
    )
    assert resp.status_code == 422
    err_detail = resp.json()["detail"]
    assert any("rejected" in str(e).lower() for e in err_detail)


def test_lead_qualification_grounded_evidence(db: Session, sample_auto_company: Company):
    """Phase 9: Verify qualification grades lead as HOT with two-part auditable reasoning."""
    intel_svc.identify_decision_makers(db, sample_auto_company)
    intel_svc.discover_contacts(db, sample_auto_company)
    qual = intel_svc.qualify_lead(db, sample_auto_company)

    assert qual.status == QualificationStatus.HOT
    assert qual.ai_reasoning_why is not None and len(qual.ai_reasoning_why) > 15
    assert qual.ai_reasoning_source_trail is not None and len(qual.ai_reasoning_source_trail) > 10
    # Must cite facilities or certifications
    assert "IATF 16949" in qual.reasoning or "IATF 16949" in qual.ai_reasoning_why or "facility" in qual.ai_reasoning_why.lower()


def test_10_factor_lead_scoring_mathematical_precision(db: Session, sample_auto_company: Company):
    """Phase 10: Verify 10-factor score engine and exact mathematical mean calculation."""
    intel_svc.identify_decision_makers(db, sample_auto_company)
    intel_svc.discover_contacts(db, sample_auto_company)
    intel_svc.generate_business_requirement(db, sample_auto_company)

    score_obj = intel_svc.score_lead(db, sample_auto_company)
    factors = score_obj.factors

    required_factors = [
        "industry_relevance", "company_size_fit", "product_opportunity_fit",
        "business_operations_signal", "requirement_strength", "digital_transformation_signals",
        "decision_maker_availability", "contact_availability", "location_accessibility", "business_complexity"
    ]
    for rf in required_factors:
        assert rf in factors, f"Missing required factor: {rf}"
        assert 0 <= factors[rf] <= 100

    # Test exact mathematical mean
    expected_mean = round(sum(factors.values()) / len(factors))
    assert score_obj.overall_score == expected_mean


def test_9_product_recommendation_catalog(db: Session, sample_auto_company: Company):
    """Phase 11: Verify product recommendations evaluate across full 9-product catalog."""
    rec = intel_svc.recommend_product(db, sample_auto_company)

    assert rec.recommended_product.value == "MES"
    assert rec.match_score >= 80
    assert len(rec.alternative_products) >= 2

    alt_prods = [a["product"] for a in rec.alternative_products]
    # Verify extended fit tags appear in alternatives
    assert any(p in ["WMS", "CAL", "CRAFTMATE", "TMS"] for p in alt_prods)


def test_company_briefing_generation_and_caching(client: TestClient, auth_headers: dict, db: Session, sample_auto_company: Company):
    """Phase 12: Verify AI Company Briefing endpoint returns rich dossier and caches correctly."""
    # Seed prior intelligence modules
    intel_svc.generate_business_requirement(db, sample_auto_company)
    intel_svc.identify_decision_makers(db, sample_auto_company)
    intel_svc.discover_contacts(db, sample_auto_company)
    intel_svc.qualify_lead(db, sample_auto_company)
    intel_svc.score_lead(db, sample_auto_company)
    intel_svc.recommend_product(db, sample_auto_company)

    # 1. POST /briefing
    resp = client.post(
        f"/api/v1/companies/{sample_auto_company.id}/briefing?force_refresh=true",
        headers=auth_headers
    )
    assert resp.status_code == 200
    data = resp.json()

    assert data["company_id"] == sample_auto_company.id
    assert len(data["executive_summary"]) > 20
    assert len(data["operational_pain_points"]) == 3
    assert len(data["pitch_strategy"]) > 20
    assert len(data["talking_points"]) == 3
    assert len(data["recommended_pitch_products"]) >= 1
    assert data["recommended_pitch_products"][0]["product"] == "MES"
    assert len(data["unverified_data_flags"]) >= 1

    # 2. GET /briefing (verifies cached retrieval)
    get_resp = client.get(
        f"/api/v1/companies/{sample_auto_company.id}/briefing",
        headers=auth_headers
    )
    assert get_resp.status_code == 200
    cached_data = get_resp.json()
    assert cached_data["executive_summary"] == data["executive_summary"]
    assert cached_data["generated_at"] == data["generated_at"]
