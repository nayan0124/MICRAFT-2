"""
Tests for JWT authentication — login, token validation, protected routes.
"""
import pytest


class TestLogin:
    def test_login_returns_token(self, client, admin_token):
        """admin_token fixture already logged in — confirm token is a non-empty string."""
        assert admin_token
        assert isinstance(admin_token, str)
        assert len(admin_token) > 20

    def test_login_wrong_password(self, client):
        res = client.post(
            "/api/v1/auth/login",
            json={"email": "test@micraft.solutions", "password": "WrongPassword"},
        )
        assert res.status_code in (401, 400, 422)

    def test_login_unknown_user(self, client):
        res = client.post(
            "/api/v1/auth/login",
            json={"email": "nobody@micraft.solutions", "password": "anything"},
        )
        assert res.status_code in (401, 400, 422)


class TestProtectedRoutes:
    def test_health_is_public(self, client):
        """Health endpoint should be accessible without auth."""
        res = client.get("/api/v1/health")
        assert res.status_code == 200
        data = res.json()
        # Accept either 'ok' or 'healthy' depending on implementation
        assert data.get("status") in ("ok", "healthy")

    def test_leads_requires_auth(self, client):
        """GET /api/v1/leads without token should return 401/403."""
        res = client.get("/api/v1/leads")
        assert res.status_code in (401, 403)

    def test_companies_requires_auth(self, client):
        res = client.get("/api/v1/companies")
        assert res.status_code in (401, 403)

    def test_leads_with_valid_token(self, client, auth_headers):
        """GET /api/v1/leads with valid token should return 200."""
        res = client.get("/api/v1/leads", headers=auth_headers)
        assert res.status_code == 200
        data = res.json()
        assert "leads" in data
        assert "total" in data
        assert "page" in data

    def test_invalid_token_rejected(self, client):
        res = client.get(
            "/api/v1/leads",
            headers={"Authorization": "Bearer invalid.token.here"},
        )
        assert res.status_code in (401, 403)
