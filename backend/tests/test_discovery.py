"""
Micraft Lead Intelligence Platform — Discovery Agent Tests (Phase 3)
====================================================================
Tests:
  - Cluster listing endpoint
  - Quick-scan discovery execution
  - Strict PII compliance (decision-maker names must be None)
  - Provenance tracking (source_url, source, date_collected)
  - Deduplication engine
  - Asynchronous discovery job lifecycle (init and status polling)
"""
import pytest
from fastapi.testclient import TestClient
from sqlalchemy.orm import Session

from app.models.company import Company
from app.models.intelligence import DecisionMaker, BusinessRequirement, Contact, LeadScore


def test_get_discovery_clusters(client: TestClient, admin_token: str):
    """Verify that supported industrial clusters can be retrieved."""
    response = client.get(
        "/api/v1/discovery/clusters",
        headers={"Authorization": f"Bearer {admin_token}"}
    )
    assert response.status_code == 200
    clusters = response.json()
    assert isinstance(clusters, list)
    assert len(clusters) >= 3
    cluster_ids = [c["id"] for c in clusters]
    assert "pune_auto_chakan" in cluster_ids
    assert "pune_pharma_hinjewadi" in cluster_ids


def test_quick_scan_discovery(client: TestClient, admin_token: str, db: Session):
    """Verify synchronous discovery scans, saves real companies, and runs full pipeline."""
    payload = {
        "cluster": "pune_auto_chakan",
        "industry": "Automotive",
        "product_focus": "MES",
        "limit": 2
    }
    response = client.post(
        "/api/v1/discovery/quick-scan",
        json=payload,
        headers={"Authorization": f"Bearer {admin_token}"}
    )
    assert response.status_code == 200
    companies = response.json()
    assert len(companies) >= 1
    first = companies[0]
    assert "id" in first
    assert len(first["name"]) > 0
    assert first["product_opportunity"] in ("MES", "MULTIPLE")
    assert first["lead_score_cached"] > 0
    assert first["source_url"] is not None
    assert first["source_url"].startswith("http")

    # Verify company is in database
    comp_db = db.query(Company).filter_by(id=first["id"]).first()
    assert comp_db is not None
    assert comp_db.country == "India"
    assert comp_db.city == "Pune"
    assert comp_db.source is not None


def test_pii_compliance_in_discovered_leads(client: TestClient, admin_token: str, db: Session):
    """Verify that discovered leads strictly comply with Module 6 PII rules (name=None)."""
    payload = {
        "cluster": "pune_pharma_hinjewadi",
        "limit": 1
    }
    response = client.post(
        "/api/v1/discovery/quick-scan",
        json=payload,
        headers={"Authorization": f"Bearer {admin_token}"}
    )
    assert response.status_code == 200
    comp_id = response.json()[0]["id"]

    # Verify Decision Makers in DB have name = None
    dms = db.query(DecisionMaker).filter_by(company_id=comp_id).all()
    assert len(dms) >= 1
    for dm in dms:
        assert dm.name is None, f"Violation of PII rule: decision maker name '{dm.name}' must be None"
        assert dm.title is not None and len(dm.title) > 0

    # Verify Contacts have legitimate business labels
    contacts = db.query(Contact).filter_by(company_id=comp_id).all()
    for c in contacts:
        if c.email_public:
            assert not c.email_public.endswith("@gmail.com")
            assert not c.email_public.endswith("@yahoo.com")


def test_discovery_deduplication(client: TestClient, admin_token: str, db: Session):
    """Verify that re-running discovery on an existing company does not create duplicates."""
    payload = {
        "cluster": "pune_auto_chakan",
        "limit": 1
    }
    # Run 1
    res1 = client.post(
        "/api/v1/discovery/quick-scan",
        json=payload,
        headers={"Authorization": f"Bearer {admin_token}"}
    )
    assert res1.status_code == 200
    id1 = res1.json()[0]["id"]
    count_before = db.query(Company).count()

    # Run 2 with same criteria
    res2 = client.post(
        "/api/v1/discovery/quick-scan",
        json=payload,
        headers={"Authorization": f"Bearer {admin_token}"}
    )
    assert res2.status_code == 200
    id2 = res2.json()[0]["id"]
    count_after = db.query(Company).count()

    assert id1 == id2
    assert count_before == count_after


def test_discovery_job_lifecycle(client: TestClient, admin_token: str):
    """Verify launching a background discovery job and polling status."""
    payload = {
        "cluster": "west_india_logistics",
        "limit": 2
    }
    response = client.post(
        "/api/v1/discovery/jobs",
        json=payload,
        headers={"Authorization": f"Bearer {admin_token}"}
    )
    assert response.status_code == 202
    data = response.json()
    assert "job_id" in data
    job_id = data["job_id"]

    # Poll status
    status_res = client.get(
        f"/api/v1/discovery/jobs/{job_id}",
        headers={"Authorization": f"Bearer {admin_token}"}
    )
    assert status_res.status_code == 200
    status_data = status_res.json()
    assert status_data["job_id"] == job_id
    assert status_data["status"] in ("queued", "running", "completed")
    assert isinstance(status_data["logs"], list)
