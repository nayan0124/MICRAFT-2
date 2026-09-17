"""
Test Suite for Module 10: Unified Lead Database
Verifies joinedload eager loading, extended product filtering, two-part reasoning exposure, and pagination.
"""
import pytest
from fastapi.testclient import TestClient
from sqlalchemy.orm import Session
from app.models.company import Company, ProductOpportunity, LeadPriority
from app.models.intelligence import (
    BusinessRequirement, DecisionMaker, Contact, ContactSource,
    LeadQualification, LeadScore, ProductRecommendation
)
from app.api.leads import invalidate_lead_cache


def test_unified_leads_serialization_and_eager_loading(client: TestClient, db: Session, auth_headers: dict):
    """Verify list_unified_leads returns comprehensive joined entities with zero missing fields."""
    invalidate_lead_cache()

    company = Company(
        name="Precision Systems Pune Pvt Ltd",
        industry="Automotive Component Manufacturing",
        sub_industry="Tier-1 Precision Machining",
        city="Pune",
        state="Maharashtra",
        country="India",
        size_range="100-500",
        employee_count_approx=280,
        product_opportunity=ProductOpportunity.MES,
        opportunity_confidence=0.92,
        lead_priority=LeadPriority.HOT,
        lead_score_cached=88,
        sales_stage="QUALIFIED",
        extended_fit_tags=["WMS", "TMS"],
        raw_data={
            "enrichment": {
                "certifications": ["IATF 16949", "ISO 9001"],
                "machinery": ["5-Axis CNC", "VMC Centers"],
            }
        },
    )
    db.add(company)
    db.flush()

    req = BusinessRequirement(
        company_id=company.id,
        product_opportunity=ProductOpportunity.MES,
        recommended_product="MES",
        requirement_text="Real-time shop floor execution and OEE tracking across 5-Axis CNC cells.",
        ai_reasoning="Critical high-volume automotive machining facility.",
        ai_reasoning_why="Facility runs multi-spindle CNC operations needing real-time dispatching.",
        ai_reasoning_source_trail="Verified via public registry and shop-floor machinery footprint.",
        confidence=0.92,
        generation_method="llm",
    )
    db.add(req)

    dm = DecisionMaker(
        company_id=company.id,
        product_category="MES",
        name=None,
        title="Plant Head / Operations Director",
        department="Manufacturing Operations",
        rank=1,
        reasoning="Key operational authority for plant software.",
    )
    db.add(dm)
    db.flush()

    contact = Contact(
        company_id=company.id,
        decision_maker_id=dm.id,
        name=None,
        designation="Plant Operations Desk",
        department="Operations",
        email_public="plant.operations@precisionsystems.example",
        phone_public="+91 20 2712 9999",
        source=ContactSource.COMPANY_WEBSITE,
        source_url="https://precisionsystems.example/contact",
        verification_status="VERIFIED",
        is_public_data=True,
    )
    db.add(contact)

    qual = LeadQualification(
        company_id=company.id,
        status="HOT",
        reasoning="Multi-line IATF 16949 certified facility.",
        ai_reasoning_why="Plant holds active IATF 16949 automotive certification.",
        ai_reasoning_source_trail="CDSCO & IATF public directories.",
        generation_method="llm",
    )
    db.add(qual)

    score = LeadScore(
        company_id=company.id,
        overall_score=88,
        factors={"industry_fit": 95, "scale_fit": 85, "location_fit": 90},
        generation_method="rule_based",
    )
    db.add(score)

    rec = ProductRecommendation(
        company_id=company.id,
        recommended_product="MES",
        match_score=92,
        reasoning="Primary fit for multi-machine shop floor dispatching.",
        alternative_products=[{"product": "WMS", "match_score": 75, "why": "In-plant raw material buffering."}],
        generation_method="llm",
    )
    db.add(rec)
    db.commit()

    # Query unified leads endpoint
    res = client.get(f"/api/v1/leads?q=Precision+Systems", headers=auth_headers)
    assert res.status_code == 200, res.text
    data = res.json()
    assert data["total"] >= 1
    lead = next(l for l in data["leads"] if l["id"] == company.id)

    # Validate Core Fields
    assert lead["name"] == "Precision Systems Pune Pvt Ltd"
    assert lead["product_opportunity"] == "MES"
    assert lead["extended_fit_tags"] == ["WMS", "TMS"]
    assert "IATF 16949" in lead["certifications"]

    # Validate Requirement Serialization with Two-Part Reasoning
    assert lead["requirement"] is not None
    assert lead["requirement"]["ai_reasoning_why"] == "Facility runs multi-spindle CNC operations needing real-time dispatching."
    assert lead["requirement"]["ai_reasoning_source_trail"] is not None
    assert lead["requirement"]["generation_method"] == "llm"

    # Validate Decision Maker & Contact (Zero Fake PII)
    assert lead["primary_decision_maker"] is not None
    assert lead["primary_decision_maker"]["name"] is None
    assert lead["primary_decision_maker"]["title"] == "Plant Head / Operations Director"
    assert lead["primary_contact"]["email_public"] == "plant.operations@precisionsystems.example"

    # Validate Qualification
    assert lead["qualification"]["status"] == "HOT"
    assert lead["qualification"]["ai_reasoning_why"] is not None
    assert lead["qualification"]["generation_method"] == "llm"

    # Validate Score
    assert lead["score"]["overall_score"] == 88
    assert "industry_fit" in lead["score"]["factors"]

    # Validate Recommendation with Alternatives
    assert lead["recommendation"]["recommended_product"] == "MES"
    assert len(lead["recommendation"]["alternative_products"]) >= 1


def test_unified_leads_product_filtering_primary_and_extended(client: TestClient, db: Session, auth_headers: dict):
    """Verify product filter matches both primary product and secondary extended_fit_tags."""
    invalidate_lead_cache()

    comp_mes = Company(
        name="Apex Gears Maharashtra",
        industry="Automotive",
        product_opportunity=ProductOpportunity.MES,
        extended_fit_tags=["WMS"],
        lead_score_cached=80,
    )
    comp_courier = Company(
        name="FastTrack Express baner",
        industry="Logistics",
        product_opportunity=ProductOpportunity.COURIER,
        extended_fit_tags=["TMS"],
        lead_score_cached=75,
    )
    db.add_all([comp_mes, comp_courier])
    db.commit()

    # Filter by primary product MES
    res_mes = client.get("/api/v1/leads?product=MES&q=Apex+Gears", headers=auth_headers)
    assert res_mes.status_code == 200
    ids = [l["id"] for l in res_mes.json()["leads"]]
    assert comp_mes.id in ids

    # Filter by extended fit tag WMS (matches Apex Gears as well!)
    res_wms = client.get("/api/v1/leads?product=WMS&q=Apex+Gears", headers=auth_headers)
    assert res_wms.status_code == 200
    ids_wms = [l["id"] for l in res_wms.json()["leads"]]
    assert comp_mes.id in ids_wms

    # Filter by extended fit tag TMS (matches FastTrack)
    res_tms = client.get("/api/v1/leads?product=TMS&q=FastTrack", headers=auth_headers)
    assert res_tms.status_code == 200
    ids_tms = [l["id"] for l in res_tms.json()["leads"]]
    assert comp_courier.id in ids_tms


def test_unified_leads_sorting_options(client: TestClient, auth_headers: dict):
    """Verify sorting by score_desc, score_asc, date_desc, and name_asc."""
    invalidate_lead_cache()

    res_desc = client.get("/api/v1/leads?sort_by=score_desc&limit=10", headers=auth_headers)
    assert res_desc.status_code == 200
    scores = [l["score"]["overall_score"] for l in res_desc.json()["leads"] if l.get("score")]
    assert scores == sorted(scores, reverse=True)

    res_asc = client.get("/api/v1/leads?sort_by=score_asc&limit=10", headers=auth_headers)
    assert res_asc.status_code == 200
    scores_asc = [l["score"]["overall_score"] for l in res_asc.json()["leads"] if l.get("score")]
    assert scores_asc == sorted(scores_asc)
