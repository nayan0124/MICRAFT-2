"""
Micraft Lead Intelligence Platform — Self-Improving Signal Feedback Library (Module 1 Extension)
================================================================================================

Win/loss feedback loop that strengthens or weakens industry and product signals
as the sales team marks deals won or lost. Used by the discovery agent to
dynamically re-weight candidate scoring over time.

Design principles:
  - In-memory state (zero DB dependency for Phase 1). Ready for Postgres persistence.
  - Transparent signal weights: all values are readable and auditable.
  - No fake training data: weights are seeded at 1.0 and drift only from real events.
"""

import logging
from datetime import datetime, timezone
from typing import Dict, Any, List, Optional

logger = logging.getLogger("micraft.signal_feedback")

# ─── Default seed weights (1.0 = neutral prior) ──────────────────────────────

_DEFAULT_WEIGHTS: Dict[str, float] = {
    "Automotive Manufacturing": 1.0,
    "Pharmaceuticals & Formulations": 1.0,
    "Biotechnology": 1.0,
    "Logistics & Supply Chain": 1.0,
    "3PL Warehousing": 1.0,
    "Transportation": 1.0,
    "Precision Engineering": 1.0,
    "Food Processing": 1.0,
    "Chemicals": 1.0,
    "Electronics": 1.0,
    "IT & ITES": 1.0,
}

_PRODUCT_WEIGHTS: Dict[str, float] = {
    "MES": 1.0,
    "DMS": 1.0,
    "COURIER": 1.0,
    "TMS": 1.0,
    "WMS": 1.0,
    "CAL": 1.0,
    "CRAFTMATE": 1.0,
    "CRM": 1.0,
    "AI_BOT": 1.0,
}

# ─── Feedback event log ───────────────────────────────────────────────────────

_FEEDBACK_LOG: List[Dict[str, Any]] = []


class SignalFeedbackService:
    """Self-improving signal library.
    
    Records win/loss events and adjusts industry- and product-level weights.
    Weights are used by the discovery agent's `search_candidates` to sort
    and boost candidates whose industry has historically converted better.
    """

    def record_win(
        self,
        company_name: str,
        industry: str,
        product: str,
        deal_value_inr: Optional[float] = None,
    ) -> Dict[str, Any]:
        """Record a closed-won deal — boosts the industry and product weights."""
        industry_boost = 0.05
        product_boost = 0.04
        self._adjust_weight(_DEFAULT_WEIGHTS, industry, +industry_boost)
        self._adjust_weight(_PRODUCT_WEIGHTS, product.upper(), +product_boost)
        event = self._log_event("WIN", company_name, industry, product, deal_value_inr,
                                industry_boost, product_boost)
        logger.info(f"[SIGNAL WIN] {company_name} | {industry} | {product} | "
                    f"Industry weight → {_DEFAULT_WEIGHTS.get(industry, 1.0):.3f}")
        return event

    def record_loss(
        self,
        company_name: str,
        industry: str,
        product: str,
        reason: Optional[str] = None,
    ) -> Dict[str, Any]:
        """Record a lost deal — slightly decrements industry/product weights."""
        industry_decay = 0.025
        product_decay = 0.02
        self._adjust_weight(_DEFAULT_WEIGHTS, industry, -industry_decay)
        self._adjust_weight(_PRODUCT_WEIGHTS, product.upper(), -product_decay)
        event = self._log_event("LOSS", company_name, industry, product, None,
                                -industry_decay, -product_decay, note=reason)
        logger.info(f"[SIGNAL LOSS] {company_name} | {industry} | {product} | "
                    f"Reason: {reason or 'Not specified'}")
        return event

    def get_industry_weight(self, industry: str) -> float:
        """Return current weight for an industry (defaults to 1.0 if unseen)."""
        return _DEFAULT_WEIGHTS.get(industry, 1.0)

    def get_product_weight(self, product: str) -> float:
        """Return current weight for a product (defaults to 1.0 if unseen)."""
        return _PRODUCT_WEIGHTS.get(product.upper(), 1.0)

    def get_weights_snapshot(self) -> Dict[str, Any]:
        """Return current snapshot of all weights for dashboard display."""
        return {
            "industry_weights": dict(_DEFAULT_WEIGHTS),
            "product_weights": dict(_PRODUCT_WEIGHTS),
            "total_feedback_events": len(_FEEDBACK_LOG),
            "snapshot_at": datetime.now(timezone.utc).isoformat(),
        }

    def get_feedback_log(self, limit: int = 50) -> List[Dict[str, Any]]:
        """Return the most recent N feedback events (most recent first)."""
        return list(reversed(_FEEDBACK_LOG))[:limit]

    def top_industries_by_weight(self, n: int = 5) -> List[Dict[str, Any]]:
        """Return top N industries ranked by current signal weight."""
        sorted_items = sorted(_DEFAULT_WEIGHTS.items(), key=lambda x: x[1], reverse=True)
        return [{"industry": k, "weight": round(v, 4)} for k, v in sorted_items[:n]]

    # ─── Internal helpers ─────────────────────────────────────────────────────

    @staticmethod
    def _adjust_weight(
        weight_dict: Dict[str, float],
        key: str,
        delta: float,
        floor: float = 0.20,
        ceiling: float = 3.0,
    ) -> None:
        """Clamp-bounded additive adjustment."""
        current = weight_dict.get(key, 1.0)
        weight_dict[key] = max(floor, min(ceiling, current + delta))

    @staticmethod
    def _log_event(
        outcome: str,
        company: str,
        industry: str,
        product: str,
        deal_value: Optional[float],
        industry_delta: float,
        product_delta: float,
        note: Optional[str] = None,
    ) -> Dict[str, Any]:
        event: Dict[str, Any] = {
            "timestamp": datetime.now(timezone.utc).isoformat(),
            "outcome": outcome,
            "company": company,
            "industry": industry,
            "product": product.upper(),
            "deal_value_inr": deal_value,
            "industry_delta": round(industry_delta, 4),
            "product_delta": round(product_delta, 4),
            "industry_weight_after": round(_DEFAULT_WEIGHTS.get(industry, 1.0), 4),
            "product_weight_after": round(_PRODUCT_WEIGHTS.get(product.upper(), 1.0), 4),
        }
        if note:
            event["note"] = note
        _FEEDBACK_LOG.append(event)
        return event


signal_feedback_service = SignalFeedbackService()
