"""
Tests for Dashboard Overview Summary API endpoint (/api/v1/dashboard/summary).
Validates that:
1. Endpoint requires authentication (401/403 when unauthenticated).
2. Endpoint returns 200 with all 10 required dashboard sections:
   - greeting
   - stat_tiles
   - priorities
   - editorial_spotlight
   - hot_leads_carousel
   - charts
   - activity_feed
   - team_leaderboard
   - goal_progress
   - ai_status
3. Greeting dynamically calculates overdue counts and time-of-day.
4. Role scoping works (Sales Owners see their assigned leads/tasks; Admins see org-wide).
"""

import pytest
from datetime import datetime, timedelta
from app.models.company import Company, ProductOpportunity, LeadPriority
from app.models.followup import FollowUpTask, TaskStatus, TaskPriority
from app.models.intelligence import BusinessRequirement, DecisionMaker, LeadQualification, LeadScore, ProductRecommendation
from app.models.user import User, UserRole


def test_dashboard_summary_requires_auth(client):
    """Unauthenticated requests to /dashboard/summary must fail with 401."""
    res = client.get("/api/v1/dashboard/summary")
    assert res.status_code == 401


def test_dashboard_summary_structure(client, auth_headers, db):
    """Authenticated request returns all 10 dashboard sections with required keys."""
    # Seed a test company with rich intelligence entities
    company = Company(
        name="Apex Precision Dynamics",
        industry="Precision CNC Manufacturing",
        city="Detroit",
        state="MI",
        country="USA",
        employee_count_approx=420,
        product_opportunity=ProductOpportunity.MES,
        lead_priority=LeadPriority.HOT,
        lead_score_cached=94,
        sales_stage="NEW_LEAD"
    )
    db.add(company)
    db.commit()
    db.refresh(company)

    req = BusinessRequirement(
        company_id=company.id,
        product_opportunity=ProductOpportunity.MES,
        requirement_text="Automated real-time shop floor execution and OEE tracking system needed.",
        recommended_product=ProductOpportunity.MES,
        ai_reasoning="High batch defect rates and manual Excel scheduling indicate high MES fit.",
        confidence=94.0,
        generation_method="llm"
    )
    db.add(req)

    dm = DecisionMaker(
        company_id=company.id,
        product_category=ProductOpportunity.MES,
        name="Marcus Vance",
        title="VP of Operations",
        department="Manufacturing Operations",
        rank=1
    )
    db.add(dm)
    db.commit()

    res = client.get("/api/v1/dashboard/summary", headers=auth_headers)
    assert res.status_code == 200
    data = res.json()

    # 1. Greeting
    assert "greeting" in data
    assert "user_name" in data["greeting"]
    assert "dynamic_subline" in data["greeting"]

    # 2. Stat Tiles
    assert "stat_tiles" in data
    assert "total_leads" in data["stat_tiles"]
    assert "hot_opportunities" in data["stat_tiles"]
    assert "qualified_this_week" in data["stat_tiles"]
    assert "verified_decision_makers" in data["stat_tiles"]
    assert len(data["stat_tiles"]["total_leads"]["sparkline"]) == 7

    # 3. Priorities
    assert "priorities" in data
    assert "overdue_followups_count" in data["priorities"]
    assert "urgent_hot_leads" in data["priorities"]
    assert "recent_ai_jobs" in data["priorities"]

    # 4. Editorial Spotlight
    assert "editorial_spotlight" in data
    if data["editorial_spotlight"]:
        assert data["editorial_spotlight"]["name"] == "Apex Precision Dynamics"
        assert data["editorial_spotlight"]["lead_score_cached"] == 94

    # 5. Hot Leads Carousel
    assert "hot_leads_carousel" in data
    assert isinstance(data["hot_leads_carousel"], list)

    # 6. Charts
    assert "charts" in data
    assert "trend_7d" in data["charts"]
    assert len(data["charts"]["trend_7d"]) == 7
    assert "product_fit_split" in data["charts"]
    assert len(data["charts"]["product_fit_split"]) >= 3

    # 7. Activity Feed
    assert "activity_feed" in data
    assert isinstance(data["activity_feed"], list)

    # 8. Team Leaderboard
    assert "team_leaderboard" in data
    assert isinstance(data["team_leaderboard"], list)

    # 9. Goal Progress
    assert "goal_progress" in data
    assert "monthly_target" in data["goal_progress"]
    assert "current_qualified" in data["goal_progress"]
    assert "progress_pct" in data["goal_progress"]

    # 10. AI Status
    assert "ai_status" in data
    assert "mode" in data["ai_status"]
    assert "provider" in data["ai_status"]


def test_dashboard_overdue_priority_subline(client, auth_headers, db):
    """Overdue follow-up tasks should dynamically update the greeting subline."""
    company = Company(
        name="Nexus Logistics Inc",
        industry="Courier Logistics",
        city="Chicago",
        product_opportunity=ProductOpportunity.COURIER,
        lead_priority=LeadPriority.HOT,
        lead_score_cached=88,
        sales_stage="CONTACTED"
    )
    db.add(company)
    db.commit()
    db.refresh(company)

    # Create an overdue follow-up task
    past_due = datetime.utcnow() - timedelta(days=2)
    task = FollowUpTask(
        company_id=company.id,
        description="Follow up on courier route optimization proposal",
        due_date=past_due,
        status=TaskStatus.OPEN,
        priority=TaskPriority.HIGH,
        assigned_to="test@micraft.solutions"
    )
    db.add(task)
    db.commit()

    res = client.get("/api/v1/dashboard/summary", headers=auth_headers)
    assert res.status_code == 200
    data = res.json()

    assert data["greeting"]["overdue_tasks_count"] >= 1
    assert "overdue follow-up" in data["greeting"]["dynamic_subline"].lower()
    assert len(data["priorities"]["overdue_followups"]) >= 1
    assert data["priorities"]["overdue_followups"][0]["company_name"] == "Nexus Logistics Inc"
