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


def test_free_text_brief_discovery(client: TestClient, admin_token: str):
    """Verify natural-language brief parsing prioritizes matching companies."""
    payload = {
        "free_text_brief": "automotive stamping press plants in Pune",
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
    # Ojass or Kalyani are auto stamping/forging in Pune
    names = [c["name"].lower() for c in companies]
    assert any("auto" in n or "forge" in n or "ojass" in n for n in names)


def test_expanded_clusters_and_candidate_corridors(client: TestClient, admin_token: str):
    """Verify all 8 industrial corridors across 6 regions are available."""
    response = client.get(
        "/api/v1/discovery/clusters",
        headers={"Authorization": f"Bearer {admin_token}"}
    )
    assert response.status_code == 200
    clusters = response.json()
    cluster_ids = [c["id"] for c in clusters]
    assert "bangalore_aerospace_precision" in cluster_ids
    assert "delhincr_packaging_electronics" in cluster_ids
    assert "hyderabad_logistics_pharma" in cluster_ids
    assert len(clusters) == 8


def test_agent_foundational_tools(db: Session):
    """Verify DiscoveryAgent foundational tools (Phase A & Phase D)."""
    from app.services.discovery_agent import DiscoveryAgent

    # 1. tool_web_search
    results = DiscoveryAgent.tool_web_search("aerospace precision machining Bangalore", limit=2)
    assert len(results) >= 1
    assert any("dynamatic" in r["name"].lower() or "aequs" in r["name"].lower() for r in results)

    # 2. tool_fetch_page (SSRF safety blocked destination)
    unsafe_fetch = DiscoveryAgent.tool_fetch_page("http://169.254.169.254/latest/meta-data/")
    assert unsafe_fetch["success"] is False
    assert "SSRF Block" in unsafe_fetch["error"] or unsafe_fetch["status_code"] == 403

    # 3. tool_write_company_record
    candidate = {
        "name": "Test Aerospace Robotics Pvt Ltd",
        "industry": "Precision Engineering",
        "sub_industry": "Robotic Welding & Aerostructures",
        "website": "https://testaerorobotics.com",
        "city": "Bangalore",
        "state": "Karnataka",
        "country": "India",
        "size_range": "200-500",
        "description": "AS9100 precision tooling plant",
        "raw_signals": {"facilities": "Peenya, Bangalore"}
    }
    comp1, is_new1 = DiscoveryAgent.tool_write_company_record(db, candidate)
    assert is_new1 is True
    assert comp1.id is not None
    assert comp1.name == "Test Aerospace Robotics Pvt Ltd"

    # Deduplication check
    comp2, is_new2 = DiscoveryAgent.tool_write_company_record(db, candidate)
    assert is_new2 is False
    assert comp1.id == comp2.id


def test_sequential_enrichment_pass(db: Session):
    """Verify run_sequential_enrichment_pass executes Passes 1–9 with strict PII (Phase C)."""
    from app.services.discovery_agent import DiscoveryAgent

    candidate = {
        "name": "Zenith Formulations India Pvt Ltd",
        "industry": "Pharmaceuticals & Formulations",
        "sub_industry": "Sterile Injectables & Lyophilized Vials",
        "website": "https://zenithformulations.in",
        "city": "Hyderabad",
        "state": "Telangana",
        "country": "India",
        "size_range": "500-1000",
        "primary_fit": "DMS",
        "extended_fits": ["MES", "CAL"],
        "decision_maker_roles": [
            {"title": "Head of Regulatory Affairs", "department": "Regulatory", "seniority": "Director"},
            {"title": "Quality Assurance & Batch Release Manager", "department": "QA", "seniority": "Manager"}
        ],
        "public_contacts": [
            {"contact_type": "email", "contact_value": "info@zenithformulations.in", "label": "Corporate Desk"}
        ]
    }
    company, _ = DiscoveryAgent.tool_write_company_record(db, candidate)
    enriched = DiscoveryAgent.run_sequential_enrichment_pass(db, company, candidate)

    assert enriched.product_opportunity.value in ("DMS", "MES", "MULTIPLE")
    assert enriched.lead_score_cached > 0

    # Verify decision-maker names are strictly None
    dms = db.query(DecisionMaker).filter_by(company_id=enriched.id).all()
    assert len(dms) >= 1
    for dm in dms:
        assert dm.name is None

    # Verify contacts
    contacts = db.query(Contact).filter_by(company_id=enriched.id).all()
    assert len(contacts) >= 1
    assert contacts[0].email_public == "info@zenithformulations.in"


def test_agent_extraction_loop(db: Session):
    """Verify run_agent_extraction_loop end-to-end (Phase B)."""
    from app.services.discovery_agent import DiscoveryAgent

    results = DiscoveryAgent.run_agent_extraction_loop(
        db,
        criteria={"cluster": "bangalore_aerospace_precision", "limit": 2},
        live_fetch=False
    )
    assert len(results) >= 1
    for comp in results:
        assert comp.id is not None
        assert comp.state == "Karnataka" or "Bangalore" in (comp.city or "")


@pytest.mark.asyncio
async def test_async_discovery_concurrency():
    """Verify execute_discovery_async executes with bounded semaphore (Phase E)."""
    from app.services.discovery_agent import DiscoveryAgent

    results = await DiscoveryAgent.execute_discovery_async(
        criteria={"cluster": "delhincr_packaging_electronics", "limit": 2},
        concurrency_limit=4
    )
    assert isinstance(results, list)
    assert len(results) >= 1
    for r in results:
        assert "id" in r
        assert "name" in r
        assert "product_opportunity" in r


def test_win_loss_signal_feedback_calibration():
    """Verify that closed-won deals dynamically calibrate candidate ranking (Phase G)."""
    from app.services.discovery_agent import DiscoveryAgent
    from app.services.signal_feedback import signal_feedback_service

    # Record multiple wins for Aerospace precision engineering
    signal_feedback_service.record_win("Alpha Aerospace", "Precision Engineering", "MES", 2500000.0)
    signal_feedback_service.record_win("Beta Aeronautics", "Precision Engineering", "MES", 3200000.0)

    # Search candidates without brief to test pool sorting
    candidates = DiscoveryAgent.search_candidates({"limit": 5})
    assert len(candidates) >= 1
    # Top candidate should be Precision Engineering or Automotive due to boosted weight
    top_industry = candidates[0].get("industry")
    assert top_industry in ("Precision Engineering", "Automotive Manufacturing")


def test_scheduler_corridor_rotation(db: Session):
    """Verify AutonomousDiscoveryScheduler rotates through all 8 corridors (Phase F)."""
    from app.services.discovery_scheduler import AutonomousDiscoveryScheduler

    scheduler = AutonomousDiscoveryScheduler()
    res1 = scheduler.run_cycle_now(db=db)
    assert res1["success"] is True
    corridor1 = res1["cluster_targeted"]

    res2 = scheduler.run_cycle_now(db=db)
    assert res2["success"] is True
    corridor2 = res2["cluster_targeted"]

    # The targeted corridor must advance in round-robin fashion
    assert corridor1 != corridor2
