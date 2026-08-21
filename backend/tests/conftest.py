"""
pytest conftest — shared fixtures for Micraft backend test suite.
Uses an in-memory SQLite database so tests never touch the real database.
"""
import pytest
from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker

from app.core.database import Base, get_db
from app.main import app

# ─── In-memory SQLite test database ──────────────────────────────────────────

TEST_DATABASE_URL = "sqlite:///:memory:"

test_engine = create_engine(
    TEST_DATABASE_URL,
    connect_args={"check_same_thread": False},
)
TestSessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=test_engine)


def override_get_db():
    db = TestSessionLocal()
    try:
        yield db
    finally:
        db.close()


@pytest.fixture(scope="session", autouse=True)
def create_test_tables():
    """Create all tables once per test session in the in-memory DB."""
    Base.metadata.create_all(bind=test_engine)
    yield
    Base.metadata.drop_all(bind=test_engine)


@pytest.fixture
def db():
    """Provide a fresh DB session per test (rolled back after each test)."""
    connection = test_engine.connect()
    transaction = connection.begin()
    session = TestSessionLocal(bind=connection)
    try:
        yield session
    finally:
        session.close()
        transaction.rollback()
        connection.close()


@pytest.fixture
def client(db):
    """FastAPI test client with the test DB injected."""
    app.dependency_overrides[get_db] = lambda: db
    with TestClient(app) as c:
        yield c
    app.dependency_overrides.clear()


@pytest.fixture
def admin_token(client) -> str:
    """
    Create an admin user and return a valid JWT token.
    Seeds the test DB with one admin user.
    """
    from app.models.user import User
    from app.core.security import get_password_hash
    from sqlalchemy.orm import Session

    # Reach into the override to seed the user
    with TestSessionLocal() as seed_db:
        existing = seed_db.query(User).filter_by(email="test@micraft.solutions").first()
        if not existing:
            user = User(
                email="test@micraft.solutions",
                hashed_password=get_password_hash("TestPass123!"),
                full_name="Test Admin",
                role="Admin",
            )
            seed_db.add(user)
            seed_db.commit()

    res = client.post(
        "/api/v1/auth/login",
        json={"email": "test@micraft.solutions", "password": "TestPass123!"},
    )
    assert res.status_code == 200, f"Login failed: {res.text}"
    return res.json()["access_token"]


@pytest.fixture
def auth_headers(admin_token: str) -> dict:
    return {"Authorization": f"Bearer {admin_token}"}
