"""
Tests for Module 4: Business Requirement Identification.
Verifies:
- Strict domain alignment (MES vs DMS vs COURIER)
- Two-part auditable AI reasoning (ai_reasoning_why, ai_reasoning_source_trail)
- Operational data grounding (facilities, machinery, certifications)
- Transparent attribution (generation_method: llm vs rule_based_fallback)
- REST API endpoints (POST /generate-requirement and GET /requirement)
"""
import pytest
from app.models.company import Company
from app.models.intelligence import BusinessRequirement, ProductOpportunityEnum
from app.services import intelligence_service as intel_svc
from app.services.llm_service import LLMService


def test_requirement_generation_structure_and_two_part_reasoning(db):
    company = Company(
        name="Bharat Precision Machining Ltd",
        website="bharatprecision.in",
        industry="Automotive Component Manufacturing",
        city="Pune",
        state="Maharashtra",
        size_range="200-500",
        employee_count_approx=320,
        product_opportunity=ProductOpportunityEnum.MES,
        opportunity_confidence=0.92,
        raw_data={
            "enrichment": {
                "facilities": [
                    {"name": "Plant 1", "location": "Bhosari MIDC, Pune", "type": "Machining"}
                ],
                "certifications": ["IATF 16949", "ISO 9001:2015"],
                "machinery_equipment": ["CNC Lathes", "VMC Milling Centers"],
                "tech_stack_signals": ["Manual paper logsheets", "Legacy Tally ERP"]
            }
        }
    )
    db.add(company)
    db.commit()
    db.refresh(company)

    req = intel_svc.generate_business_requirement(db, company)

    assert req is not None
    assert req.company_id == company.id
    assert req.product_opportunity == ProductOpportunityEnum.MES
    assert req.recommended_product in [ProductOpportunityEnum.MES, ProductOpportunityEnum.MULTIPLE]
    assert len(req.requirement_text) > 20
    assert req.confidence >= 50
    assert req.generation_method in ["llm", "rule_based_fallback"]
    
    # Verify two-part auditable reasoning
    assert req.ai_reasoning_why is not None
    assert len(req.ai_reasoning_why) > 15
    assert "Bharat Precision Machining" in req.ai_reasoning_why or "machine" in req.ai_reasoning_why.lower() or "production" in req.ai_reasoning_why.lower()

    assert req.ai_reasoning_source_trail is not None
    assert len(req.ai_reasoning_source_trail) > 15
    assert "Pune" in req.ai_reasoning_source_trail or "operations" in req.ai_reasoning_source_trail.lower()


def test_strict_domain_alignment_mes_vs_dms_vs_courier(db):
    service = LLMService()

    # 1. Automotive MES Company
    auto_co = {
        "name": "Kalyani Gear Works",
        "industry": "Automotive Engineering",
        "product_opportunity": "MES",
        "city": "Pune",
        "certifications": ["IATF 16949"],
        "machinery": ["Gear Hobbing Machines", "CNC Grinders"],
    }
    auto_res = service.generate_business_requirement(auto_co)
    assert auto_res["product_opportunity"] == "MES"
    assert "MES" in auto_res["recommended_product"] or "Operations" in auto_res["recommended_product"]
    # Must NOT mention courier or parcel dispatch
    assert "parcel" not in auto_res["requirement_text"].lower()
    assert "courier" not in auto_res["requirement_text"].lower()
    # Must focus on shop-floor/machine/OEE
    assert any(term in auto_res["requirement_text"].lower() for term in ["oee", "telemetry", "machine", "shop-floor", "downtime", "dispatching"])

    # 2. Healthcare / Pharma DMS Company
    pharma_co = {
        "name": "Serum Formulations India",
        "industry": "Pharmaceuticals & Biotechnology",
        "product_opportunity": "DMS",
        "city": "Mumbai",
        "certifications": ["WHO-GMP", "US FDA 21 CFR Part 11"],
    }
    pharma_res = service.generate_business_requirement(pharma_co)
    assert pharma_res["product_opportunity"] == "DMS"
    assert "DMS" in pharma_res["recommended_product"] or "Vault" in pharma_res["recommended_product"]
    # Must NOT mention shop-floor machinery telemetry
    assert "scada" not in pharma_res["requirement_text"].lower()
    assert "cnc" not in pharma_res["requirement_text"].lower()
    # Must focus on document/vault/audit/compliance
    assert any(term in pharma_res["requirement_text"].lower() for term in ["document", "audit", "ocr", "contract", "version", "compliance"])

    # 3. Express Logistics Courier Company
    courier_co = {
        "name": "SpeedLink Express Cargo",
        "industry": "Logistics & Freight Transport",
        "product_opportunity": "COURIER",
        "city": "Bhiwandi",
    }
    courier_res = service.generate_business_requirement(courier_co)
    assert courier_res["product_opportunity"] == "COURIER"
    assert "Courier" in courier_res["recommended_product"] or "Dispatch" in courier_res["recommended_product"] or "Fleet" in courier_res["recommended_product"]
    # Must focus on dispatch/fleet/pod/route
    assert any(term in courier_res["requirement_text"].lower() for term in ["route", "fleet", "dispatch", "proof-of-delivery", "gps", "tracking"])


def test_api_generate_and_get_requirement(client, auth_headers, db):
    # Setup test company
    comp = Company(
        name="Apex Industrial Hydraulics",
        website="apex-hydraulics.in",
        industry="Industrial Machinery",
        city="Ahmedabad",
        product_opportunity=ProductOpportunityEnum.MES,
        opportunity_confidence=0.88,
    )
    db.add(comp)
    db.commit()
    db.refresh(comp)

    # 1. Trigger generation via API
    gen_res = client.post(f"/api/v1/companies/{comp.id}/generate-requirement", headers=auth_headers)
    assert gen_res.status_code == 200, f"Generate requirement failed: {gen_res.text}"
    data = gen_res.json()
    assert data["company_id"] == comp.id
    assert data["product_opportunity"] == "MES"
    assert data["requirement_text"] is not None
    assert data["ai_reasoning_why"] is not None
    assert data["ai_reasoning_source_trail"] is not None
    assert data["generation_method"] in ["llm", "rule_based_fallback"]

    # 2. Fetch via GET API
    get_res = client.get(f"/api/v1/companies/{comp.id}/requirement", headers=auth_headers)
    assert get_res.status_code == 200
    get_data = get_res.json()
    assert get_data["id"] == data["id"]
    assert get_data["requirement_text"] == data["requirement_text"]
    assert get_data["ai_reasoning_why"] == data["ai_reasoning_why"]
    assert get_data["ai_reasoning_source_trail"] == data["ai_reasoning_source_trail"]
