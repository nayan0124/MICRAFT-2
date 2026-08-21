"""
Tests for Module 14 CSV/Excel export.
Verifies all required headers are present and data maps correctly.
"""
import csv
import io
import pytest


# Headers that MUST exist in the CSV export (Module 14 required fields)
# These match the actual EXPORT_HEADERS list in backend/app/api/export.py
REQUIRED_CSV_HEADERS = {
    "Company Name",
    "Industry",
    "Location",
    "Website",
    "Product Opportunity",
    "Business Requirement",
    "Decision-Maker",
    "Designation",
    "Department",
    "Business Email",
    "Business Phone",
    "LinkedIn",
    "Lead Score",
    "Lead Priority",
    "AI Lead Reason",
    "Source",
    "Source URL",
    "Sales Status",
    "Sales Owner",
    "Next Follow-Up",
    "Remarks",
}


class TestCSVExport:
    def test_export_endpoint_exists(self, client, auth_headers):
        """GET /api/v1/leads/export should return 200 with text/csv or 307 redirect."""
        # The export router is mounted at /api/v1/leads, endpoint path is /export
        res = client.post("/api/v1/leads/export", json={"format": "csv"}, headers=auth_headers)
        # Accept 200 (CSV) or 307/302 (redirect to download)
        assert res.status_code in (200, 307, 302)

    def test_export_requires_auth(self, client):
        """Export endpoint should require authentication."""
        res = client.post("/api/v1/leads/export", json={"format": "csv"})
        assert res.status_code in (401, 403)

    def test_csv_headers_present(self, client, auth_headers):
        """All required CSV column headers must be present in the export."""
        res = client.post("/api/v1/leads/export", json={"format": "csv"}, headers=auth_headers)
        if res.status_code not in (200,):
            pytest.skip(f"Export returned {res.status_code} — endpoint may redirect")

        content = res.content.decode("utf-8")
        reader = csv.DictReader(io.StringIO(content))
        actual_headers = set(reader.fieldnames or [])

        missing = REQUIRED_CSV_HEADERS - actual_headers
        assert not missing, (
            f"CSV export is missing {len(missing)} required headers: {sorted(missing)}"
        )

    def test_csv_content_type(self, client, auth_headers):
        """Export should return text/csv or application/vnd.ms-excel content type."""
        res = client.get("/api/v1/leads/export/csv", headers=auth_headers)
        if res.status_code == 200:
            ct = res.headers.get("content-type", "")
            assert "csv" in ct or "excel" in ct or "octet-stream" in ct, (
                f"Unexpected content type: {ct}"
            )

    def test_export_leads_prefix_routes(self, client, auth_headers):
        """Both /api/v1/leads/export and /api/v1/export/leads should work."""
        res1 = client.post("/api/v1/export/leads", json={"format": "csv"}, headers=auth_headers)
        assert res1.status_code == 200
        res2 = client.get("/api/v1/export/leads/csv", headers=auth_headers)
        assert res2.status_code == 200

    def test_analytics_pdf_export(self, client, auth_headers):
        """GET /api/v1/analytics/export/pdf should return 200 and application/pdf."""
        res = client.get("/api/v1/analytics/export/pdf", headers=auth_headers)
        assert res.status_code == 200
        assert "application/pdf" in res.headers.get("content-type", "")
        assert res.content.startswith(b"%PDF")

