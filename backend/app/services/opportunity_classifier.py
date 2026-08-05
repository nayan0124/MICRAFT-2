from abc import ABC, abstractmethod
from typing import Dict, Any, List, Tuple
from app.models.company import Company, ProductOpportunity

class BaseOpportunityClassifier(ABC):
    """Abstract base class for product opportunity detection engine.
    Allows easy plug-and-play swapping with LLM-based classifiers (e.g., Gemini API).
    """
    @abstractmethod
    def classify_company(self, company: Company) -> Tuple[ProductOpportunity, float, List[str], str]:
        """Classifies a company and returns (opportunity, confidence, signals, explanation)"""
        pass

class RuleBasedOpportunityClassifier(BaseOpportunityClassifier):
    """Rule-based classifier evaluating B2B business signals, industry taxonomy,
    and description keywords to detect MES, DMS, and Courier Management opportunities.
    """
    
    MES_KEYWORDS = {
        "manufacturing", "factory", "assembly", "plant", "machinery", "industrial",
        "cnc", "textile mill", "chemical processing", "automotive parts", "shop floor",
        "quality control", "oee", "scada", "production line", "fabrication", "plastics"
    }

    DMS_KEYWORDS = {
        "legal", "law firm", "financial services", "accounting", "compliance", "audit",
        "document", "archiving", "records management", "contract", "tax", "insurance",
        "regulatory", "policy", "corporate law", "paralegal", "healthcare records"
    }

    COURIER_KEYWORDS = {
        "logistics", "courier", "fleet", "delivery", "dispatch", "last-mile", "freight",
        "express", "cargo", "transportation", "parcel", "shipment", "warehouse fulfillment",
        "route optimization", "third-party logistics", "3pl"
    }

    def classify_company(self, company: Company) -> Tuple[ProductOpportunity, float, List[str], str]:
        text_corpus = f"{company.name} {company.industry or ''} {company.sub_industry or ''} {company.business_type or ''} {company.description or ''}".lower()
        if company.raw_data:
            text_corpus += f" {str(company.raw_data)}".lower()

        mes_signals = [kw for kw in self.MES_KEYWORDS if kw in text_corpus]
        dms_signals = [kw for kw in self.DMS_KEYWORDS if kw in text_corpus]
        courier_signals = [kw for kw in self.COURIER_KEYWORDS if kw in text_corpus]

        scores = {
            ProductOpportunity.MES: len(mes_signals) * 0.25,
            ProductOpportunity.DMS: len(dms_signals) * 0.25,
            ProductOpportunity.COURIER: len(courier_signals) * 0.25
        }

        # Industry level boost
        industry = (company.industry or "").lower()
        b_type = (company.business_type or "").lower()

        if any(w in industry or w in b_type for w in ["manufactur", "industrial", "automotive", "textile"]):
            scores[ProductOpportunity.MES] += 0.4
        if any(w in industry or w in b_type for w in ["legal", "finance", "accounting", "insurance", "consulting"]):
            scores[ProductOpportunity.DMS] += 0.4
        if any(w in industry or w in b_type for w in ["logistics", "courier", "transport", "delivery", "freight"]):
            scores[ProductOpportunity.COURIER] += 0.4

        # Calculate top score
        sorted_scores = sorted(scores.items(), key=lambda x: x[1], reverse=True)
        top_opp, top_score = sorted_scores[0]
        second_opp, second_score = sorted_scores[1]

        signals_found = []
        if top_opp == ProductOpportunity.MES:
            signals_found = mes_signals
        elif top_opp == ProductOpportunity.DMS:
            signals_found = dms_signals
        elif top_opp == ProductOpportunity.COURIER:
            signals_found = courier_signals

        # Determine output & confidence
        if top_score >= 0.35 and second_score >= 0.35:
            confidence = min(0.95, round((top_score + second_score) / 2, 2))
            all_signals = mes_signals + dms_signals + courier_signals
            explanation = f"Company displays dual signals for both {top_opp.value} and {second_opp.value} systems."
            return ProductOpportunity.MULTIPLE, confidence, all_signals, explanation

        elif top_score >= 0.25:
            confidence = min(0.98, round(0.50 + top_score * 0.45, 2))
            explanation = f"Strong business indicators found for {top_opp.value} software: {', '.join(signals_found[:4])}."
            return top_opp, confidence, signals_found, explanation

        else:
            confidence = 0.85
            explanation = "No primary operational signals for MES, DMS, or Courier software detected."
            return ProductOpportunity.NOT_RELEVANT, confidence, [], explanation

# Default Singleton
classifier_service = RuleBasedOpportunityClassifier()
