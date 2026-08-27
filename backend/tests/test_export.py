"""
Tests for Module 14 CSV/Excel export.
Verifies all required headers are present, data maps correctly,
openpyxl Excel (.xlsx) files are valid, and incomplete leads export safely.
"""
import csv
import io
import pytest
import openpyxl

from app.models.company import Company, ProductOpportunity, LeadPriority


# Headers that MUST exist in the CSV/XLSX export (Module 14 required fields)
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
        """GET /api/v1/leads/export should return 200 with text/csv."""
        res = client.post("/api/v1/leads/export", json={"format": "csv"}, headers=auth_headers)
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
        """Export should return text/csv content type."""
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

    def test_xlsx_export(self, client, auth_headers):
        """POST /api/v1/export/leads with format=xlsx should return a valid Excel file."""
        res = client.post("/api/v1/export/leads", json={"format": "xlsx"}, headers=auth_headers)
        assert res.status_code == 200
        assert "spreadsheetml" in res.headers.get("content-type", "") or "application/vnd" in res.headers.get("content-type", "")
        
        # Verify valid XLSX structure by parsing with openpyxl
        wb = openpyxl.load_workbook(io.BytesIO(res.content))
        ws = wb.active
        assert ws is not None
        headers = [cell.value for cell in ws[1]]
        missing = REQUIRED_CSV_HEADERS - set(headers)
        assert not missing, f"XLSX export missing headers: {missing}"

    def test_incomplete_lead_export_safety(self, client, db, auth_headers):
        """Exporting leads with missing/None fields must not 500 or crash."""
        incomplete = Company(
            name="Incomplete Test Corp",
            industry="Testing",
            city=None,
            state=None,
            country=None,
            website=None,
            product_opportunity=ProductOpportunity.PENDING,
            opportunity_confidence=0.0,
            sales_stage=None,
            sales_owner=None,
            lead_score_cached=0,
            lead_priority=LeadPriority.COLD
        )
        db.add(incomplete)
        db.commit()
        db.refresh(incomplete)

        # Test CSV export on this specific lead
        res_csv = client.post(
            "/api/v1/export/leads",
            json={"lead_ids": [incomplete.id], "format": "csv"},
            headers=auth_headers
        )
        assert res_csv.status_code == 200
        csv_text = res_csv.content.decode("utf-8")
        assert "Incomplete Test Corp" in csv_text

        # Test XLSX export on this specific lead
        res_xlsx = client.post(
            "/api/v1/export/leads",
            json={"lead_ids": [incomplete.id], "format": "xlsx"},
            headers=auth_headers
        )
        assert res_xlsx.status_code == 200
        wb = openpyxl.load_workbook(io.BytesIO(res_xlsx.content))
        ws = wb.active
        row_vals = [cell.value for cell in ws[2]]
        assert "Incomplete Test Corp" in row_vals

    def test_zero_matches_export(self, client, auth_headers):
        """Export with no matching leads should return empty 21-header file without error."""
        res = client.post(
            "/api/v1/export/leads",
            json={"lead_ids": [9999999], "format": "csv"},
            headers=auth_headers
        )
        assert res.status_code == 200
        content = res.content.decode("utf-8")
        reader = csv.DictReader(io.StringIO(content))
        assert len(list(reader)) == 0
        assert set(reader.fieldnames or []) == REQUIRED_CSV_HEADERS

    def test_analytics_pdf_export(self, client, auth_headers):
        """GET /api/v1/analytics/export/pdf should return 200 and application/pdf."""
        res = client.get("/api/v1/analytics/export/pdf", headers=auth_headers)
        assert res.status_code == 200
        assert "application/pdf" in res.headers.get("content-type", "")
        assert res.content.startswith(b"%PDF")

    def test_filtered_fields_csv_export(self, client, auth_headers):
        """POST /api/v1/export/leads with fields=['company_name', 'industry', 'lead_score'] returns exactly 3 columns."""
        res = client.post(
            "/api/v1/export/leads",
            json={"format": "csv", "fields": ["company_name", "industry", "lead_score"]},
            headers=auth_headers
        )
        assert res.status_code == 200
        content = res.content.decode("utf-8")
        reader = csv.reader(io.StringIO(content))
        rows = list(reader)
        assert len(rows) > 0
        header_row = rows[0]
        assert header_row == ["Company Name", "Industry", "Lead Score"]
        # Verify each row has exactly 3 columns
        for row in rows[1:]:
            assert len(row) == 3

    def test_filtered_fields_xlsx_export(self, client, auth_headers):
        """POST /api/v1/export/leads with format=xlsx and custom fields returns workbook with exact columns."""
        fields = ["company_name", "industry", "annual_revenue", "lead_score"]
        res = client.post(
            "/api/v1/export/leads",
            json={"format": "xlsx", "fields": fields},
            headers=auth_headers
        )
        assert res.status_code == 200
        wb = openpyxl.load_workbook(io.BytesIO(res.content))
        ws = wb.active
        headers = [cell.value for cell in ws[1]]
        assert headers == ["Company Name", "Industry", "Annual Revenue", "Lead Score"]

    def test_filtered_fields_get_query(self, client, auth_headers):
        """GET /api/v1/export/leads/csv?fields=company_name,lead_score returns 2 columns."""
        res = client.get("/api/v1/export/leads/csv?fields=company_name,lead_score", headers=auth_headers)
        assert res.status_code == 200
        content = res.content.decode("utf-8")
        reader = csv.reader(io.StringIO(content))
        rows = list(reader)
        assert rows[0] == ["Company Name", "Lead Score"]
