"""
Tests for Company Information Enrichment Service & API Endpoints (Module 2)
"""
import pytest
from fastapi.testclient import TestClient
from sqlalchemy.orm import Session

from app.models.company import Company, ProductOpportunity
from app.services.enrichment_service import enrichment_service, EnrichmentService


def test_clean_html_content():
    """Verify HTML cleaner strips scripts, styles, tags, and unescapes entities."""
    raw = """
    <html>
      <head>
        <script>console.log('tracker');</script>
        <style>body { color: red; }</style>
      </head>
      <body>
        <h1>Precision &amp; Automotive Engineering</h1>
        <p>Operating 4 manufacturing facilities in Chakan MIDC, Pune.</p>
        <!-- hidden comment -->
        <div>ISO 9001:2015 &amp; IATF 16949 certified machine shop.</div>
      </body>
    </html>
    """
    clean = EnrichmentService.clean_html_content(raw)
    assert "Precision & Automotive Engineering" in clean
    assert "Chakan MIDC, Pune" in clean
    assert "IATF 16949" in clean
    assert "<script>" not in clean
    assert "console.log" not in clean
    assert "body { color: red; }" not in clean
    assert "<!--" not in clean


def test_enrich_company_direct(db: Session):
    """Verify enrichment service properly extracts and persists operational signals."""
    comp = Company(
        lead_id="MC-TEST-01",
        name="Apex Gears & Transmission Ltd",
        industry="Automotive Components",
        sub_industry=None,
        city="Pune",
        state="Maharashtra",
        country="India",
        size_range="250-500",
        employee_count_approx=350,
        website="https://apexgears.example.com",
        description="Precision machining and gear forging manufacturer.",
        raw_data={
            "facilities": "Plot 42, Bhosari Industrial Area, Pune 411026",
            "certifications": ["IATF 16949:2016", "ISO 9001:2015"],
            "machinery": ["5-Axis CNC Machining Centers", "Gear Hobbing Lines"]
        },
        product_opportunity=ProductOpportunity.MES,
        opportunity_confidence=0.88,
        sales_stage="NEW_LEAD"
    )
    db.add(comp)
    db.commit()
    db.refresh(comp)

    enrichment = enrichment_service.enrich_company(db, comp, run_live_fetch=False)

    assert enrichment is not None
    assert "enriched_at" in enrichment
    assert len(enrichment["certifications"]) >= 2
    assert any("IATF 16949" in c for c in enrichment["certifications"])
    assert len(enrichment["equipment"]) >= 2
    assert len(enrichment["facilities"]) >= 1
    assert enrichment["confidence"] >= 0.8
    assert enrichment["generation_method"] in ["llm", "rule_based_fallback"]
    assert "unverified_fields" in enrichment

    # Verify DB persistence
    db.refresh(comp)
    assert comp.raw_data is not None
    assert "enrichment" in comp.raw_data
    assert comp.raw_data["enrichment"]["confidence"] == enrichment["confidence"]


def test_enrich_company_api_endpoint(client: TestClient, admin_token: str, db: Session):
    """Verify POST /api/v1/companies/{id}/enrich endpoint."""
    comp = Company(
        lead_id="MC-TEST-02",
        name="BioShield Formulations Pvt Ltd",
        industry="Pharmaceuticals",
        city="Hinjewadi",
        state="Maharashtra",
        country="India",
        size_range="100-250",
        employee_count_approx=180,
        website="https://bioshield.example.com",
        description="Sterile injectable and oral solid dosage manufacturer in Hinjewadi Phase II.",
        raw_data={
            "facilities": "Plot 19, Phase II Hinjewadi IT Park, Pune 411057",
            "certifications": ["WHO-GMP", "ISO 13485"],
            "machinery": ["Automated Vial Filling Line", "Lyophilizer"]
        },
        product_opportunity=ProductOpportunity.DMS,
        opportunity_confidence=0.91,
        sales_stage="NEW_LEAD"
    )
    db.add(comp)
    db.commit()
    db.refresh(comp)

    res = client.post(
        f"/api/v1/companies/{comp.id}/enrich?run_live_fetch=false",
        headers={"Authorization": f"Bearer {admin_token}"}
    )
    assert res.status_code == 200, res.text
    data = res.json()
    assert data["company_id"] == comp.id
    assert data["company_name"] == comp.name
    assert "enrichment" in data
    enr = data["enrichment"]
    assert len(enr["certifications"]) >= 1
    assert any("WHO-GMP" in c for c in enr["certifications"])
    assert len(enr["facilities"]) >= 1
    assert enr["generation_method"] in ["llm", "rule_based_fallback"]


def test_enrich_batch_api_endpoint(client: TestClient, admin_token: str, db: Session):
    """Verify POST /api/v1/companies/enrich-batch endpoint."""
    comp1 = Company(
        lead_id="MC-TEST-03",
        name="Western Express Logistics Pvt Ltd",
        industry="Logistics & Supply Chain",
        city="Pune",
        state="Maharashtra",
        country="India",
        size_range="100-250",
        raw_data={"certifications": ["ISO 9001:2015"], "machinery": ["GPS-Tracked Fleet"]},
        product_opportunity=ProductOpportunity.COURIER,
        opportunity_confidence=0.85,
        sales_stage="NEW_LEAD"
    )
    db.add(comp1)
    db.commit()

    res = client.post(
        "/api/v1/companies/enrich-batch?limit=5&unenriched_only=false",
        headers={"Authorization": f"Bearer {admin_token}"}
    )
    assert res.status_code == 200, res.text
    data = res.json()
    assert "total_processed" in data
    assert data["total_processed"] >= 1
    assert "results" in data
