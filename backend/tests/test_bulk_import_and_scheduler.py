import uuid
import pytest
# pyrefly: ignore [missing-import]
from fastapi.testclient import TestClient
from sqlalchemy.orm import Session

from app.main import app
from app.core.database import Base, engine, SessionLocal
from app.models.company import Company, ProductOpportunity
from app.models.user import User, UserRole
from app.core.security import create_access_token


@pytest.fixture(scope="module")
def client():
    return TestClient(app)


@pytest.fixture(scope="module")
def db():
    connection = engine.connect()
    transaction = connection.begin()
    db_session = SessionLocal(bind=connection)

    yield db_session

    db_session.close()
    transaction.rollback()
    connection.close()


@pytest.fixture(scope="module")
def auth_headers(db: Session):
    admin = db.query(User).filter(User.role == UserRole.ADMIN).first()
    if not admin:
        admin = User(
            email="admin_bulk_test@micraft.solutions",
            full_name="Admin Bulk Test",
            role=UserRole.ADMIN,
            is_active=True
        )
        admin.set_password("AdminPass123!")
        db.add(admin)
        db.commit()
        db.refresh(admin)

    token = create_access_token(subject=str(admin.id), role=admin.role.value)
    return {"Authorization": f"Bearer {token}"}


def test_bulk_import_companies_success(client: TestClient, auth_headers: dict):
    uid = uuid.uuid4().hex[:8]
    comp_a = f"Zenith Auto Stampings {uid} Pvt Ltd"
    comp_b = f"Apex Cold Logistics {uid} LLP"

    payload = {
        "companies": [
            {
                "name": comp_a,
                "industry": "Automotive Manufacturing",
                "sub_industry": "Sheet Metal Stamping",
                "city": "Pune",
                "state": "Maharashtra",
                "country": "India",
                "website": f"https://zenith-{uid}.com",
                "description": "Tier-1 stamping and robotic welding supplier in Chakan.",
                "product_opportunity": "MES",
                "contact_email": f"procurement@zenith-{uid}.com",
                "contact_phone": "+91 20 6712 9000",
                "size_range": "200-500",
                "employee_count": 350
            },
            {
                "name": comp_b,
                "industry": "Supply Chain & Logistics",
                "city": "Ahmedabad",
                "state": "Gujarat",
                "country": "India",
                "website": f"https://apex-{uid}.in",
                "product_opportunity": "COURIER",
                "contact_email": f"info@apex-{uid}.in"
            }
        ]
    }

    res = client.post("/api/v1/companies/bulk-import", json=payload, headers=auth_headers)
    assert res.status_code == 200, res.text
    data = res.json()
    assert data["total_received"] == 2
    assert data["imported_count"] == 2
    assert data["duplicates_skipped"] == 0
    assert len(data["imported_company_ids"]) == 2


def test_bulk_import_deduplication(client: TestClient, auth_headers: dict):
    uid = uuid.uuid4().hex[:8]
    comp_name = f"Deduplication Target {uid} Pvt Ltd"

    # Initial import of comp_name
    first_res = client.post(
        "/api/v1/companies/bulk-import",
        json={"companies": [{"name": comp_name, "industry": "Automotive Manufacturing", "city": "Pune"}]},
        headers=auth_headers
    )
    assert first_res.status_code == 200
    assert first_res.json()["imported_count"] == 1

    # Re-sending the exact same company name should result in duplicate skip
    second_res = client.post(
        "/api/v1/companies/bulk-import",
        json={"companies": [{"name": comp_name, "industry": "Automotive Manufacturing", "city": "Pune"}]},
        headers=auth_headers
    )
    assert second_res.status_code == 200
    data = second_res.json()
    assert data["total_received"] == 1
    assert data["imported_count"] == 0
    assert data["duplicates_skipped"] == 1


def test_scheduler_status_and_toggle(client: TestClient, auth_headers: dict):
    # 1. Check status
    res = client.get("/api/v1/discovery/scheduler/status", headers=auth_headers)
    assert res.status_code == 200
    status_data = res.json()
    assert "is_enabled" in status_data
    assert "interval_hours" in status_data
    assert "status" in status_data

    # 2. Toggle pause
    toggle_res = client.post("/api/v1/discovery/scheduler/toggle?enabled=false", headers=auth_headers)
    assert toggle_res.status_code == 200
    assert toggle_res.json()["is_enabled"] is False
    assert toggle_res.json()["status"] == "paused"

    # 3. Toggle resume
    toggle_resume = client.post("/api/v1/discovery/scheduler/toggle?enabled=true", headers=auth_headers)
    assert toggle_resume.status_code == 200
    assert toggle_resume.json()["is_enabled"] is True
    assert toggle_resume.json()["status"] == "idle"


def test_scheduler_run_cycle_now(client: TestClient, auth_headers: dict):
    res = client.post("/api/v1/discovery/scheduler/run-now", headers=auth_headers)
    assert res.status_code == 200
    data = res.json()
    assert data["success"] is True
    assert "cluster_targeted" in data
    assert "leads_processed" in data
