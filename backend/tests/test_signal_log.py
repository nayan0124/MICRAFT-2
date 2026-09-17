"""
Micraft Lead Intelligence Platform — Signal Feedback Log API Tests
===================================================================
Tests:
  - Create signal log entry (WON outcome, winning signals)
  - Create signal log entry (LOST outcome, losing signals)
  - Validation & authentication guardrails (401 without Bearer token)
  - List signal logs with outcome and product filters
  - Context endpoint (/context) returns top few-shot examples for LLM prompting
"""
import pytest
from fastapi.testclient import TestClient
from sqlalchemy.orm import Session

from app.models.signal_log import SignalFeedbackLog, SalesOutcome


def test_create_signal_log_unauthorized(client: TestClient):
    """Ensure POST /api/v1/signal-log requires authentication."""
    res = client.post(
        "/api/v1/signal-log",
        json={
            "company_id": 1,
            "company_name": "Acme Motors",
            "sales_outcome": "WON",
            "product_sold": "MES",
            "winning_signals": ["paper_based_production", "plant_expansion"],
        },
    )
    assert res.status_code == 401


def test_create_signal_log_won(client: TestClient, auth_headers: dict, db: Session):
    """Create a WON signal log entry and verify persistence."""
    payload = {
        "company_id": 101,
        "company_name": "Bharat Precision Engineering",
        "sales_outcome": "WON",
        "product_sold": "MES",
        "winning_signals": ["manual_shopfloor_tracking", "iso_9001_audit_pressure"],
        "losing_signals": [],
        "notes": "Closed after 2 demos focusing on scrap reduction.",
    }
    res = client.post("/api/v1/signal-log", json=payload, headers=auth_headers)
    assert res.status_code == 201
    data = res.json()
    assert data["company_id"] == 101
    assert data["sales_outcome"] == "WON"
    assert data["product_sold"] == "MES"
    assert "manual_shopfloor_tracking" in data["winning_signals"]
    assert data["recorded_by"] is not None

    # Verify directly in test DB
    entry = db.query(SignalFeedbackLog).filter_by(company_id=101).first()
    assert entry is not None
    assert entry.sales_outcome == SalesOutcome.WON
    assert entry.winning_signals == ["manual_shopfloor_tracking", "iso_9001_audit_pressure"]


def test_create_signal_log_lost(client: TestClient, auth_headers: dict):
    """Create a LOST signal log entry."""
    payload = {
        "company_id": 102,
        "company_name": "Hind Logistics Express",
        "sales_outcome": "LOST",
        "product_sold": "COURIER",
        "winning_signals": [],
        "losing_signals": ["budget_freeze", "already_locked_in_competing_contract"],
        "notes": "Postponed indefinitely due to capex freeze.",
    }
    res = client.post("/api/v1/signal-log", json=payload, headers=auth_headers)
    assert res.status_code == 201
    data = res.json()
    assert data["sales_outcome"] == "LOST"
    assert "budget_freeze" in data["losing_signals"]


def test_list_signal_logs_and_filters(client: TestClient, auth_headers: dict):
    """Verify listing and filtering by outcome and product."""
    # Seed distinct entries
    entries = [
        {
            "company_id": 201,
            "company_name": "Alpha Manufacturing",
            "sales_outcome": "WON",
            "product_sold": "MES",
            "winning_signals": ["expanding_facility"],
        },
        {
            "company_id": 202,
            "company_name": "Beta Documents Ltd",
            "sales_outcome": "LOST",
            "product_sold": "DMS",
            "losing_signals": ["legacy_server_unsupported"],
        },
        {
            "company_id": 203,
            "company_name": "Gamma Courier Express",
            "sales_outcome": "WON",
            "product_sold": "COURIER",
            "winning_signals": ["route_delays"],
        },
    ]
    for e in entries:
        client.post("/api/v1/signal-log", json=e, headers=auth_headers)

    # 1. Fetch all
    res = client.get("/api/v1/signal-log", headers=auth_headers)
    assert res.status_code == 200
    all_logs = res.json()
    assert len(all_logs) >= 3

    # 2. Filter by outcome=WON
    res_won = client.get("/api/v1/signal-log?outcome=WON", headers=auth_headers)
    assert res_won.status_code == 200
    won_logs = res_won.json()
    assert all(item["sales_outcome"] == "WON" for item in won_logs)

    # 3. Filter by product=MES
    res_mes = client.get("/api/v1/signal-log?product=MES", headers=auth_headers)
    assert res_mes.status_code == 200
    mes_logs = res_mes.json()
    assert all(item["product_sold"] == "MES" for item in mes_logs)


def test_get_signal_context_for_llm(client: TestClient, auth_headers: dict):
    """Verify /context endpoint returns balanced won and lost examples."""
    # Seed at least 1 WON and 1 LOST
    client.post(
        "/api/v1/signal-log",
        json={
            "company_id": 301,
            "company_name": "Delta Auto",
            "sales_outcome": "WON",
            "product_sold": "MES",
            "winning_signals": ["iso_ts_compliance", "excel_bottleneck"],
        },
        headers=auth_headers,
    )
    client.post(
        "/api/v1/signal-log",
        json={
            "company_id": 302,
            "company_name": "Epsilon Tooling",
            "sales_outcome": "LOST",
            "product_sold": "MES",
            "losing_signals": ["plant_shutdown"],
        },
        headers=auth_headers,
    )

    res = client.get("/api/v1/signal-log/context?n=2&product=MES", headers=auth_headers)
    assert res.status_code == 200
    context = res.json()
    assert "examples" in context
    assert "count" in context
    assert context["count"] >= 2

    outcomes = [ex["sales_outcome"] for ex in context["examples"]]
    assert "WON" in outcomes
    assert "LOST" in outcomes
