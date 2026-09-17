"""
Role-Based Access Control (RBAC) & Scope Tests
Verifies server-side role enforcement (Admin vs Sales Owner) across all modules:
- 403 Forbidden on direct detail access to other owners' leads
- 403 Forbidden on stage advancement & task completion for unowned leads
- 403 Forbidden on Audit Logs for Sales Owners
- Lead database scoping (own assigned leads vs unassigned pool)
- Export scoping (own assigned leads only)
- Admin reassignment & team analytics
"""
import pytest
from fastapi.testclient import TestClient
from sqlalchemy.orm import Session

from app.main import app
from app.core.database import Base, engine, get_db
from app.core.security import create_access_token, get_password_hash
from app.models.user import User, UserRole
from app.models.company import Company, ProductOpportunity
from app.models.followup import FollowUpTask, TaskStatus, TaskPriority
from app.models.intelligence import (
    BusinessRequirement, ProductOpportunityEnum,
    LeadQualification, QualificationStatus,
    LeadScore, ProductRecommendation
)

client = TestClient(app)

@pytest.fixture(scope="module")
def setup_rbac_data():
    db = next(get_db())

    # Create users
    admin = db.query(User).filter_by(email="rbac_admin@micraft.solutions").first()
    if not admin:
        admin = User(
            email="rbac_admin@micraft.solutions",
            hashed_password=get_password_hash("TestPass123!"),
            full_name="RBAC Admin",
            role=UserRole.ADMIN
        )
        db.add(admin)

    sales_a = db.query(User).filter_by(email="rbac_sales_a@micraft.solutions").first()
    if not sales_a:
        sales_a = User(
            email="rbac_sales_a@micraft.solutions",
            hashed_password=get_password_hash("TestPass123!"),
            full_name="Sales Owner A",
            role=UserRole.SALES_OWNER
        )
        db.add(sales_a)

    sales_b = db.query(User).filter_by(email="rbac_sales_b@micraft.solutions").first()
    if not sales_b:
        sales_b = User(
            email="rbac_sales_b@micraft.solutions",
            hashed_password=get_password_hash("TestPass123!"),
            full_name="Sales Owner B",
            role=UserRole.SALES_OWNER
        )
        db.add(sales_b)

    db.commit()
    db.refresh(admin)
    db.refresh(sales_a)
    db.refresh(sales_b)

    # Create leads with distinct ownership
    lead_a = Company(
        name="Company Owned by A",
        industry="Automotive",
        sales_owner_id=sales_a.id,
        sales_owner=sales_a.full_name,
        sales_stage="NEW_LEAD",
        product_opportunity=ProductOpportunity.MES,
        opportunity_confidence=92.0
    )
    lead_b = Company(
        name="Company Owned by B",
        industry="Logistics",
        sales_owner_id=sales_b.id,
        sales_owner=sales_b.full_name,
        sales_stage="NEW_LEAD",
        product_opportunity=ProductOpportunity.COURIER,
        opportunity_confidence=88.0
    )
    lead_unassigned = Company(
        name="Company Unassigned",
        industry="Legal Services",
        sales_owner_id=None,
        sales_owner=None,
        sales_stage="NEW_LEAD",
        product_opportunity=ProductOpportunity.DMS,
        opportunity_confidence=85.0
    )
    db.add_all([lead_a, lead_b, lead_unassigned])
    db.commit()
    db.refresh(lead_a)
    db.refresh(lead_b)
    db.refresh(lead_unassigned)

    from datetime import datetime, timedelta
    task_b = FollowUpTask(
        company_id=lead_b.id,
        assigned_to="rbac_sales_b@micraft.solutions",
        assigned_to_user_id=sales_b.id,
        description="Follow up with procurement team B",
        due_date=datetime.utcnow() + timedelta(days=2),
        status=TaskStatus.OPEN
    )
    db.add(task_b)
    db.commit()
    db.refresh(task_b)

    token_admin = create_access_token(str(admin.id), admin.role.value)
    token_a = create_access_token(str(sales_a.id), sales_a.role.value)
    token_b = create_access_token(str(sales_b.id), sales_b.role.value)

    yield {
        "admin": admin, "sales_a": sales_a, "sales_b": sales_b,
        "lead_a": lead_a, "lead_b": lead_b, "lead_unassigned": lead_unassigned,
        "task_b": task_b,
        "token_admin": token_admin, "token_a": token_a, "token_b": token_b,
    }


def test_sales_owner_detail_access_forbidden(setup_rbac_data):
    """Sales Owner A accessing Sales Owner B's lead must receive HTTP 403 Forbidden."""
    d = setup_rbac_data
    headers_a = {"Authorization": f"Bearer {d['token_a']}"}

    # Accessing own lead succeeds
    res_own = client.get(f"/api/v1/companies/{d['lead_a'].id}", headers=headers_a)
    assert res_own.status_code == 200
    assert res_own.json()["id"] == d["lead_a"].id

    # Accessing unassigned lead succeeds
    res_unassigned = client.get(f"/api/v1/companies/{d['lead_unassigned'].id}", headers=headers_a)
    assert res_unassigned.status_code == 200

    # Accessing Lead B (owned by Sales Owner B) fails with 403
    res_forbidden = client.get(f"/api/v1/companies/{d['lead_b'].id}", headers=headers_a)
    assert res_forbidden.status_code == 403
    assert "Access denied" in res_forbidden.json()["detail"]


def test_admin_has_full_visibility(setup_rbac_data):
    """Admin has full access to view all leads."""
    d = setup_rbac_data
    headers_admin = {"Authorization": f"Bearer {d['token_admin']}"}

    res_a = client.get(f"/api/v1/companies/{d['lead_a'].id}", headers=headers_admin)
    assert res_a.status_code == 200

    res_b = client.get(f"/api/v1/companies/{d['lead_b'].id}", headers=headers_admin)
    assert res_b.status_code == 200


def test_sales_owner_pipeline_stage_change_forbidden(setup_rbac_data):
    """Sales Owner A cannot advance stage of Sales Owner B's lead."""
    d = setup_rbac_data
    headers_a = {"Authorization": f"Bearer {d['token_a']}"}

    res = client.put(
        f"/api/v1/pipeline/leads/{d['lead_b'].id}/stage",
        json={"to_stage": "CONTACTED"},
        headers=headers_a
    )
    assert res.status_code == 403


def test_sales_owner_complete_task_forbidden(setup_rbac_data):
    """Sales Owner A cannot complete tasks assigned to Sales Owner B."""
    d = setup_rbac_data
    headers_a = {"Authorization": f"Bearer {d['token_a']}"}

    res = client.put(
        f"/api/v1/follow-ups/{d['task_b'].id}/complete",
        headers=headers_a
    )
    assert res.status_code == 403


def test_sales_owner_audit_logs_forbidden(setup_rbac_data):
    """Sales Owner receives 403 Forbidden when requesting audit logs."""
    d = setup_rbac_data
    headers_a = {"Authorization": f"Bearer {d['token_a']}"}

    res = client.get("/api/v1/audit-logs", headers=headers_a)
    assert res.status_code == 403


def test_admin_audit_logs_allowed(setup_rbac_data):
    """Admin is permitted to view audit logs."""
    d = setup_rbac_data
    headers_admin = {"Authorization": f"Bearer {d['token_admin']}"}

    res = client.get("/api/v1/audit-logs", headers=headers_admin)
    assert res.status_code == 200
    assert "logs" in res.json()


def test_lead_scoping_in_list(setup_rbac_data):
    """Lead listing query scopes to user's assigned leads by default."""
    d = setup_rbac_data
    headers_a = {"Authorization": f"Bearer {d['token_a']}"}

    res = client.get("/api/v1/leads", headers=headers_a)
    assert res.status_code == 200
    leads = res.json()["leads"]
    for l in leads:
        assert l["sales_owner_id"] == d["sales_a"].id


def test_sales_owner_claim_unassigned_lead(setup_rbac_data):
    """Sales Owner A can claim an unassigned lead."""
    d = setup_rbac_data
    headers_a = {"Authorization": f"Bearer {d['token_a']}"}

    res = client.post(
        f"/api/v1/leads/{d['lead_unassigned'].id}/assign",
        json={"sales_owner_id": d["sales_a"].id},
        headers=headers_a
    )
    assert res.status_code == 200
    assert res.json()["sales_owner_id"] == d["sales_a"].id


def test_admin_reassignment(setup_rbac_data):
    """Admin can reassign any lead to any sales owner or unassign."""
    d = setup_rbac_data
    headers_admin = {"Authorization": f"Bearer {d['token_admin']}"}

    # Reassign lead A to sales B
    res = client.post(
        f"/api/v1/leads/{d['lead_a'].id}/assign",
        json={"sales_owner_id": d["sales_b"].id},
        headers=headers_admin
    )
    assert res.status_code == 200
    assert res.json()["sales_owner_id"] == d["sales_b"].id


def test_export_role_scoping(setup_rbac_data):
    """Sales Owner export only streams rows for assigned leads."""
    d = setup_rbac_data
    headers_b = {"Authorization": f"Bearer {d['token_b']}"}

    res = client.post(
        "/api/v1/leads/export",
        json={"format": "csv"},
        headers=headers_b
    )
    assert res.status_code == 200
    csv_content = res.text
    # Lead B should be present in CSV
    assert "Company Owned by B" in csv_content


def test_analytics_role_scoping(setup_rbac_data):
    """Sales Owner gets personal KPIs; Admin gets org-wide KPIs + team breakdown."""
    d = setup_rbac_data
    headers_a = {"Authorization": f"Bearer {d['token_a']}"}
    headers_admin = {"Authorization": f"Bearer {d['token_admin']}"}

    # Sales Owner Overview
    res_a = client.get("/api/v1/analytics/overview", headers=headers_a)
    assert res_a.status_code == 200
    data_a = res_a.json()
    assert data_a["role"] == "SALES_OWNER"
    assert data_a["team_breakdown"] is None

    # Admin Overview
    res_admin = client.get("/api/v1/analytics/overview", headers=headers_admin)
    assert res_admin.status_code == 200
    data_admin = res_admin.json()
    assert data_admin["role"] == "ADMIN"
    assert data_admin["team_breakdown"] is not None
    assert len(data_admin["team_breakdown"]) >= 2
