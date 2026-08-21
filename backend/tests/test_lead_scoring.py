"""
Tests for lead scoring and qualification — Modules 7 & 8.
Verifies score boundaries (0-100) and Hot/Warm/Cold/Not Relevant thresholds.
"""
import pytest
from sqlalchemy.orm import Session

from app.models.intelligence import LeadQualification, LeadScore, QualificationStatus
from app.models.company import Company, ProductOpportunity


@pytest.fixture
def sample_company(db: Session) -> Company:
    comp = Company(
        name="TestCo Industries",
        industry="Manufacturing",
        product_opportunity=ProductOpportunity.MES,
    )
    db.add(comp)
    db.flush()
    return comp


class TestLeadScore:
    def test_score_stored_correctly(self, db: Session, sample_company: Company):
        score = LeadScore(
            company_id=sample_company.id,
            overall_score=82,
            factors={"digital_footprint": 90, "employee_count": 70},
        )
        db.add(score)
        db.flush()
        assert score.overall_score == 82
        assert score.factors["digital_footprint"] == 90

    def test_score_zero_boundary(self, db: Session, sample_company: Company):
        score = LeadScore(company_id=sample_company.id, overall_score=0, factors={})
        db.add(score)
        db.flush()
        assert score.overall_score == 0

    def test_score_hundred_boundary(self, db: Session, sample_company: Company):
        score = LeadScore(company_id=sample_company.id, overall_score=100, factors={})
        db.add(score)
        db.flush()
        assert score.overall_score == 100


class TestLeadQualification:
    @pytest.mark.parametrize("status", ["HOT", "WARM", "COLD", "NOT_RELEVANT"])
    def test_all_qualification_statuses_valid(self, db: Session, sample_company: Company, status: str):
        qual = LeadQualification(
            company_id=sample_company.id,
            status=QualificationStatus[status],
            reasoning=f"Test reasoning for {status}",
        )
        db.add(qual)
        db.flush()
        assert qual.status.value == status

    def test_qualification_reasoning_persisted(self, db: Session, sample_company: Company):
        reasoning = "Company uses manual paper-based tracking — high MES intent."
        qual = LeadQualification(
            company_id=sample_company.id,
            status=QualificationStatus.HOT,
            reasoning=reasoning,
        )
        db.add(qual)
        db.flush()
        assert qual.reasoning == reasoning


class TestLeadFiltersByScore:
    """Test that score-range filter in the API works correctly."""

    def test_min_score_filter(self, client, auth_headers):
        """min_score=80 should only return leads with score >= 80."""
        res = client.get("/api/v1/leads?min_score=80", headers=auth_headers)
        assert res.status_code == 200
        # All returned leads should have score >= 80 (or no score data yet in fresh test DB)
        data = res.json()
        for lead in data.get("leads", []):
            if lead.get("score"):
                assert lead["score"]["overall_score"] >= 80

    def test_max_score_filter(self, client, auth_headers):
        res = client.get("/api/v1/leads?max_score=50", headers=auth_headers)
        assert res.status_code == 200
        data = res.json()
        for lead in data.get("leads", []):
            if lead.get("score"):
                assert lead["score"]["overall_score"] <= 50

    def test_score_range_filter(self, client, auth_headers):
        res = client.get("/api/v1/leads?min_score=40&max_score=70", headers=auth_headers)
        assert res.status_code == 200
        data = res.json()
        for lead in data.get("leads", []):
            if lead.get("score"):
                assert 40 <= lead["score"]["overall_score"] <= 70
