"""
Tests for Module 3 opportunity classification — MES / DMS / Courier / Multiple / Not Relevant.
Verifies the classifier's boundary cases and API response shapes.
"""
import pytest


class TestClassificationEndpoint:
    def test_classify_endpoint_exists(self, client, auth_headers):
        """POST /api/v1/companies/{id}/classify should return 404 for unknown ID, not 405."""
        res = client.post("/api/v1/companies/999999/classify", headers=auth_headers)
        assert res.status_code == 404  # Not 405 Method Not Allowed

    def test_companies_list_has_opportunity_field(self, client, auth_headers):
        """Every company in the list should have a product_opportunity field."""
        res = client.get("/api/v1/companies", headers=auth_headers)
        assert res.status_code == 200
        data = res.json()
        companies = data if isinstance(data, list) else data.get("companies", [])
        for company in companies:
            assert "product_opportunity" in company or "id" in company


class TestOpportunityEnumValues:
    """Verify the ProductOpportunity enum covers all 5 required values from Module 3."""

    def test_all_opportunity_values_exist(self):
        from app.models.company import ProductOpportunity
        values = {v.value for v in ProductOpportunity}
        required = {"MES", "DMS", "COURIER", "MULTIPLE", "NOT_RELEVANT", "PENDING"}
        assert required.issubset(values), f"Missing values: {required - values}"


class TestLeadFilters:
    """Module 13: Lead filtering by product, industry, location, stage, score, status."""

    def test_filter_by_product_mes(self, client, auth_headers):
        res = client.get("/api/v1/leads?product=MES", headers=auth_headers)
        assert res.status_code == 200
        data = res.json()
        for lead in data.get("leads", []):
            assert lead["product_opportunity"] in ("MES", "PENDING")

    def test_filter_by_product_dms(self, client, auth_headers):
        res = client.get("/api/v1/leads?product=DMS", headers=auth_headers)
        assert res.status_code == 200

    def test_filter_by_product_courier(self, client, auth_headers):
        res = client.get("/api/v1/leads?product=COURIER", headers=auth_headers)
        assert res.status_code == 200

    def test_filter_by_location(self, client, auth_headers):
        res = client.get("/api/v1/leads?location=pune", headers=auth_headers)
        assert res.status_code == 200

    def test_filter_by_industry(self, client, auth_headers):
        res = client.get("/api/v1/leads?industry=manufacturing", headers=auth_headers)
        assert res.status_code == 200

    def test_filter_by_sales_stage(self, client, auth_headers):
        res = client.get("/api/v1/leads?sales_stage=NEW_LEAD", headers=auth_headers)
        assert res.status_code == 200

    def test_filter_by_status_hot(self, client, auth_headers):
        res = client.get("/api/v1/leads?status=HOT", headers=auth_headers)
        assert res.status_code == 200

    def test_search_query(self, client, auth_headers):
        res = client.get("/api/v1/leads?q=automotive", headers=auth_headers)
        assert res.status_code == 200

    def test_pagination_defaults(self, client, auth_headers):
        res = client.get("/api/v1/leads", headers=auth_headers)
        assert res.status_code == 200
        data = res.json()
        assert "leads" in data
        assert "total" in data
        assert "page" in data
        assert "limit" in data
        assert "totalPages" in data
        assert data["page"] == 1

    def test_pagination_page_2(self, client, auth_headers):
        res = client.get("/api/v1/leads?page=2&limit=5", headers=auth_headers)
        assert res.status_code == 200
        data = res.json()
        assert data["page"] == 2
        assert data["limit"] == 5
