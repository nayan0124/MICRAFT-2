import pytest
from fastapi.testclient import TestClient
from app.main import app
from app.core.database import get_db
from app.core.security import create_access_token, get_password_hash
from app.models.user import User, UserRole

client = TestClient(app)

@pytest.fixture(scope="module")
def setup_notifications_data():
    db = next(get_db())

    # Create admin
    admin = db.query(User).filter_by(email="notif_admin@micraft.ai").first()
    if not admin:
        admin = User(
            email="notif_admin@micraft.ai",
            hashed_password=get_password_hash("TestPass123!"),
            full_name="Notification Admin",
            role=UserRole.ADMIN
        )
        db.add(admin)

    # Create sales owner
    sales = db.query(User).filter_by(email="notif_sales@micraft.ai").first()
    if not sales:
        sales = User(
            email="notif_sales@micraft.ai",
            hashed_password=get_password_hash("TestPass123!"),
            full_name="Notification Sales",
            role=UserRole.SALES_OWNER
        )
        db.add(sales)

    db.commit()
    db.refresh(admin)
    db.refresh(sales)

    admin_token = create_access_token(subject=admin.id, role=admin.role.value)
    sales_token = create_access_token(subject=sales.id, role=sales.role.value)

    return {
        "admin_headers": {"Authorization": f"Bearer {admin_token}"},
        "sales_headers": {"Authorization": f"Bearer {sales_token}"}
    }

def test_notifications_endpoint(setup_notifications_data):
    headers = setup_notifications_data["admin_headers"]
    res = client.get("/api/v1/notifications", headers=headers)
    assert res.status_code == 200
    data = res.json()
    assert "total_unread" in data
    assert "notifications" in data
    assert isinstance(data["notifications"], list)

    if len(data["notifications"]) > 0:
        item = data["notifications"][0]
        assert "id" in item
        assert "title" in item
        assert "message" in item
        assert "type" in item
        assert "link" in item
        assert "timestamp" in item

def test_notifications_sales_owner(setup_notifications_data):
    headers = setup_notifications_data["sales_headers"]
    res = client.get("/api/v1/notifications", headers=headers)
    assert res.status_code == 200
    data = res.json()
    assert "notifications" in data
    assert isinstance(data["notifications"], list)
