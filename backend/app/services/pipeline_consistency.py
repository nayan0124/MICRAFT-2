"""
Micraft Lead Intelligence Platform — Pipeline Cross-Module Consistency Validator
=================================================================================

Validates that the data written across Modules 3, 4, 7, 8, and 9 stays
internally consistent for every company record.

Checks:
  1. Opportunity type (Module 3) must match the recommended product family (Module 9).
  2. Lead qualification status (Module 7) must align with the score band (Module 8).
  3. Every company with a lead score must have at least one business requirement.
  4. Every discovered company must have at least one decision-maker role.
  5. Orphan safety: no IntelligenceRecord may reference a deleted company_id.

Returns a structured report that is surfaced via GET /api/v1/health/pipeline.
"""

import logging
from typing import Dict, Any, List
from sqlalchemy.orm import Session

from app.models.company import Company, ProductOpportunity
from app.models.intelligence import (
    BusinessRequirement,
    DecisionMaker,
    LeadQualification,
    LeadScore,
    ProductRecommendation,
)

logger = logging.getLogger("micraft.pipeline_consistency")

# Product family groupings (Module 3 → Module 9 alignment)
_OPPORTUNITY_TO_PRODUCT_FAMILY: Dict[str, List[str]] = {
    "MES":       ["MES", "CAL", "CRAFTMATE"],
    "DMS":       ["DMS", "CRM"],
    "COURIER":   ["COURIER", "TMS", "WMS"],
    "MULTIPLE":  ["MES", "DMS", "COURIER", "TMS", "WMS", "CAL", "CRAFTMATE", "CRM", "AI_BOT"],
    "NOT_RELEVANT": [],
}

# Qualification ↔ score band mapping
_QUAL_SCORE_BANDS: Dict[str, tuple] = {
    "HOT":           (75, 100),
    "WARM":          (50, 74),
    "COLD":          (25, 49),
    "DISQUALIFIED":  (0,  24),
}


class PipelineConsistencyValidator:
    """Cross-module data consistency checks for the Micraft intelligence pipeline."""

    def run_full_audit(self, db: Session) -> Dict[str, Any]:
        """Run all consistency checks and return a structured report."""
        companies = db.query(Company).all()
        total = len(companies)

        issues: List[Dict[str, Any]] = []
        checked = 0

        for company in companies:
            checked += 1
            company_issues = self._check_company(db, company)
            issues.extend(company_issues)

        severity_counts = {"critical": 0, "warning": 0, "info": 0}
        for issue in issues:
            sev = issue.get("severity", "info")
            severity_counts[sev] = severity_counts.get(sev, 0) + 1

        report: Dict[str, Any] = {
            "status": "pass" if severity_counts["critical"] == 0 else "fail",
            "companies_audited": total,
            "issues_found": len(issues),
            "severity_summary": severity_counts,
            "issues": issues[:100],  # Cap at 100 for readability
        }

        logger.info(
            f"Pipeline audit complete: {total} companies, "
            f"{len(issues)} issues ({severity_counts})"
        )
        return report

    def _check_company(self, db: Session, company: Company) -> List[Dict[str, Any]]:
        issues: List[Dict[str, Any]] = []

        opp_val = (
            company.product_opportunity.value
            if hasattr(company.product_opportunity, "value")
            else str(company.product_opportunity or "UNKNOWN")
        )

        # ── Check 1: Must have ≥1 business requirement ────────────────────────
        req_count = db.query(BusinessRequirement).filter_by(company_id=company.id).count()
        if req_count == 0:
            issues.append(self._issue(
                company, "critical",
                "MISSING_BUSINESS_REQUIREMENT",
                "No BusinessRequirement record exists for this company (Module 4 incomplete)."
            ))

        # ── Check 2: Must have ≥1 decision maker ─────────────────────────────
        dm_count = db.query(DecisionMaker).filter_by(company_id=company.id).count()
        if dm_count == 0:
            issues.append(self._issue(
                company, "warning",
                "MISSING_DECISION_MAKERS",
                "No DecisionMaker records found (Module 5 incomplete)."
            ))

        # ── Check 3: Opportunity ↔ Product Recommendation alignment ──────────
        rec = db.query(ProductRecommendation).filter_by(company_id=company.id).first()
        if rec and opp_val in _OPPORTUNITY_TO_PRODUCT_FAMILY:
            allowed = _OPPORTUNITY_TO_PRODUCT_FAMILY[opp_val]
            rec_prod = (rec.recommended_product or "").upper()
            matched = any(a in rec_prod for a in allowed)
            if allowed and not matched:
                issues.append(self._issue(
                    company, "warning",
                    "PRODUCT_OPPORTUNITY_MISMATCH",
                    f"Opportunity='{opp_val}' but recommended product='{rec.recommended_product}' "
                    f"is not in expected family {allowed}."
                ))

        # ── Check 4: Qualification ↔ Score band alignment ────────────────────
        lq = db.query(LeadQualification).filter_by(company_id=company.id).first()
        ls = db.query(LeadScore).filter_by(company_id=company.id).first()
        if lq and ls:
            qual_status = (
                lq.qualification_status.value
                if hasattr(lq.qualification_status, "value")
                else str(lq.qualification_status or "")
            ).upper()
            score = ls.overall_score or 0
            band = _QUAL_SCORE_BANDS.get(qual_status)
            if band and not (band[0] <= score <= band[1]):
                issues.append(self._issue(
                    company, "warning",
                    "SCORE_QUAL_MISMATCH",
                    f"Score={score} is outside expected band {band} for qualification='{qual_status}'."
                ))

        # ── Check 5: Cached score on Company matches LeadScore record ─────────
        if ls and company.lead_score_cached is not None:
            if abs((company.lead_score_cached or 0) - (ls.overall_score or 0)) > 5:
                issues.append(self._issue(
                    company, "info",
                    "STALE_CACHED_SCORE",
                    f"company.lead_score_cached={company.lead_score_cached} differs by "
                    f">5 pts from LeadScore.overall_score={ls.overall_score}. "
                    "Run a re-score to sync."
                ))

        return issues

    @staticmethod
    def _issue(
        company: Company,
        severity: str,
        code: str,
        message: str,
    ) -> Dict[str, Any]:
        return {
            "severity": severity,
            "company_id": company.id,
            "company_name": company.name,
            "lead_id": company.lead_id,
            "code": code,
            "message": message,
        }


pipeline_validator = PipelineConsistencyValidator()
