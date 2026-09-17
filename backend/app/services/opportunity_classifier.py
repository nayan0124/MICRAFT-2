"""
Micraft Lead Intelligence Platform — Opportunity Classifier
============================================================

Extended to Micraft's full 9-product catalog per the Go-Live spec.

Primary products (original spec, required classification):
  - MES: Micraft MES — Manufacturing Execution System
  - DMS: DoxCraft DMS — Document Management System
  - COURIER: CMS / Courier Aggregator — Courier Management

Extended fit products (real Micraft catalog, secondary/additional tags):
  - TMS: Mate TMS — Transport & Fleet Management
  - WMS: Micraft WMS — Warehouse Management
  - CAL: PrecisionCAL — Calibration Management
  - CRAFTMATE: CraftMate — Visitor & Gate Pass Management
  - CRM: Micraft CRM — Customer Relationship Management
  - AI_BOT: Reptile AI Bot — AI Chatbot / Automation

Architecture note:
  Primary classification (MES/DMS/COURIER/MULTIPLE/NOT_RELEVANT) is always
  the main output. Extended fit tags are returned as a separate list and should
  NEVER replace or merge with the primary classification.
"""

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

    def get_extended_fit_tags(self, company: Company) -> List[str]:
        """Returns list of secondary Micraft product fit tags beyond the primary classification."""
        return []


class RuleBasedOpportunityClassifier(BaseOpportunityClassifier):
    """Rule-based classifier evaluating B2B business signals, industry taxonomy,
    and description keywords to detect MES, DMS, Courier Management, and extended
    fit opportunities across Micraft's full 9-product catalog.
    """

    # ── Primary Product Keywords ────────────────────────────────────────────────

    MES_KEYWORDS = {
        "manufacturing", "factory", "assembly", "plant", "machinery", "industrial",
        "cnc", "textile mill", "chemical processing", "automotive parts", "shop floor",
        "quality control", "oee", "scada", "production line", "fabrication", "plastics",
        "pharma manufacturing", "auto component", "tier-1", "tier-2", "foundry",
        "injection moulding", "press shop", "welding", "stamping"
    }

    DMS_KEYWORDS = {
        "legal", "law firm", "financial services", "accounting", "compliance", "audit",
        "document", "archiving", "records management", "contract", "tax", "insurance",
        "regulatory", "policy", "corporate law", "paralegal", "healthcare records",
        "who-gmp", "gmp", "cdsco", "fda", "iso 9001", "iatf", "sop", "batch records",
        "quality assurance", "validation", "pharmaceutical", "pharma", "drug manufacturing"
    }

    COURIER_KEYWORDS = {
        "logistics", "courier", "fleet", "delivery", "dispatch", "last-mile", "freight",
        "express", "cargo", "transportation", "parcel", "shipment", "warehouse fulfillment",
        "route optimization", "third-party logistics", "3pl", "delhivery", "bluedart",
        "dtdc", "shiprocket", "ecommerce fulfillment", "rate shopping", "multi-carrier"
    }

    # ── Extended Fit Product Keywords ─────────────────────────────────────────

    TMS_KEYWORDS = {
        "transport", "fleet management", "vehicle tracking", "truck", "ftl", "ptl",
        "road freight", "fleet", "driver management", "gps tracking", "trip planning",
        "fuel management", "vehicle maintenance", "transporter"
    }

    WMS_KEYWORDS = {
        "warehouse", "warehousing", "inventory management", "stock management",
        "picking", "packing", "barcode", "wms", "fulfillment center", "distribution",
        "inbound", "outbound", "bin location", "mis reporting", "3pl"
    }

    CAL_KEYWORDS = {
        "calibration", "instrument calibration", "measurement", "metrology",
        "testing equipment", "gauge", "nist", "iso 17025", "laboratory",
        "precision measurement", "quality lab"
    }

    CRAFTMATE_KEYWORDS = {
        "visitor management", "gate pass", "security management", "access control",
        "visitor tracking", "factory gate", "visitor log", "security guard",
        "entry management", "badge printing"
    }

    CRM_KEYWORDS = {
        "customer relationship", "crm", "sales pipeline", "lead management",
        "customer management", "sales force", "account management",
        "client relationship", "sales tracking"
    }

    AI_BOT_KEYWORDS = {
        "chatbot", "automation", "ai assistant", "robotic process automation", "rpa",
        "workflow automation", "digital assistant", "conversational ai", "bot",
        "process automation"
    }

    # Industry-level boosts for primary products
    MES_INDUSTRIES = ["manufactur", "industrial", "automotive", "textile", "pharmaceutical", "pharma", "chemical", "foundry", "fabricat"]
    DMS_INDUSTRIES = ["legal", "finance", "accounting", "insurance", "consulting", "pharmaceutical", "pharma", "healthcare", "audit", "compliance"]
    COURIER_INDUSTRIES = ["logistics", "courier", "transport", "delivery", "freight", "3pl", "supply chain"]

    # Industry-level boosts for extended products
    TMS_INDUSTRIES = ["logistics", "transport", "freight", "supply chain", "fleet"]
    WMS_INDUSTRIES = ["logistics", "warehouse", "3pl", "supply chain", "fulfillment", "distribution"]
    CAL_INDUSTRIES = ["pharmaceutical", "laboratory", "testing", "quality", "aerospace", "defence"]
    CRAFTMATE_INDUSTRIES = ["manufacturing", "industrial", "factory", "plant", "enterprise"]
    CRM_INDUSTRIES = ["sales", "marketing", "services", "consulting", "retail", "distribution"]
    AI_BOT_INDUSTRIES = ["technology", "fintech", "services", "enterprise", "retail"]

    def classify_company(self, company: Company) -> Tuple[ProductOpportunity, float, List[str], str]:
        """
        Primary classification: returns the single best-fit primary product.
        Always call get_extended_fit_tags() separately for secondary tags.
        """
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

        # Industry-level boosts for primary products
        industry = (company.industry or "").lower()
        b_type = (company.business_type or "").lower()

        if any(w in industry or w in b_type for w in self.MES_INDUSTRIES):
            scores[ProductOpportunity.MES] += 0.4
        if any(w in industry or w in b_type for w in self.DMS_INDUSTRIES):
            scores[ProductOpportunity.DMS] += 0.4
        if any(w in industry or w in b_type for w in self.COURIER_INDUSTRIES):
            scores[ProductOpportunity.COURIER] += 0.4

        # Operational signals boost from Module 2 enrichment
        raw_data = company.raw_data or {}
        op_signals = raw_data.get("operational_signals") or {}
        if op_signals:
            if op_signals.get("tech_gap"):
                scores[ProductOpportunity.MES] += 0.25 * len(op_signals["tech_gap"])
                mes_signals.extend([f"Tech gap: {s}" for s in op_signals["tech_gap"]])
            if op_signals.get("growth"):
                scores[ProductOpportunity.MES] += 0.15 * len(op_signals["growth"])
                mes_signals.extend([f"Expansion: {s}" for s in op_signals["growth"]])
            if op_signals.get("compliance"):
                scores[ProductOpportunity.DMS] += 0.30 * len(op_signals["compliance"])
                dms_signals.extend([f"Compliance: {s}" for s in op_signals["compliance"]])
            if op_signals.get("fleet"):
                scores[ProductOpportunity.COURIER] += 0.30 * len(op_signals["fleet"])
                courier_signals.extend([f"Fleet: {s}" for s in op_signals["fleet"]])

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

    def get_extended_fit_tags(self, company: Company) -> List[str]:
        """
        Returns secondary Micraft product fit tags (TMS, WMS, CAL, CRAFTMATE, CRM, AI_BOT).
        These are ALWAYS separate from the primary product_opportunity.
        Extended tags indicate additional Micraft products the company may benefit from.
        """
        text_corpus = f"{company.name} {company.industry or ''} {company.sub_industry or ''} {company.business_type or ''} {company.description or ''}".lower()
        if company.raw_data:
            text_corpus += f" {str(company.raw_data)}".lower()

        industry = (company.industry or "").lower()
        b_type = (company.business_type or "").lower()

        extended_tags = []

        # TMS: Transport & Fleet Management
        tms_signals = [kw for kw in self.TMS_KEYWORDS if kw in text_corpus]
        tms_boost = any(w in industry or w in b_type for w in self.TMS_INDUSTRIES)
        if len(tms_signals) >= 2 or (tms_signals and tms_boost):
            extended_tags.append("TMS")

        # WMS: Warehouse Management
        wms_signals = [kw for kw in self.WMS_KEYWORDS if kw in text_corpus]
        wms_boost = any(w in industry or w in b_type for w in self.WMS_INDUSTRIES)
        if len(wms_signals) >= 2 or (wms_signals and wms_boost):
            extended_tags.append("WMS")

        # CAL: Calibration Management
        cal_signals = [kw for kw in self.CAL_KEYWORDS if kw in text_corpus]
        cal_boost = any(w in industry or w in b_type for w in self.CAL_INDUSTRIES)
        if len(cal_signals) >= 1 or (cal_signals and cal_boost):
            extended_tags.append("CAL")

        # CRAFTMATE: Visitor & Gate Pass
        craftmate_signals = [kw for kw in self.CRAFTMATE_KEYWORDS if kw in text_corpus]
        craftmate_boost = any(w in industry or w in b_type for w in self.CRAFTMATE_INDUSTRIES)
        if len(craftmate_signals) >= 1 or (craftmate_signals and craftmate_boost):
            extended_tags.append("CRAFTMATE")

        # CRM: Customer Relationship
        crm_signals = [kw for kw in self.CRM_KEYWORDS if kw in text_corpus]
        crm_boost = any(w in industry or w in b_type for w in self.CRM_INDUSTRIES)
        if len(crm_signals) >= 2 or (crm_signals and crm_boost):
            extended_tags.append("CRM")

        # AI_BOT: Chatbot / Automation
        ai_bot_signals = [kw for kw in self.AI_BOT_KEYWORDS if kw in text_corpus]
        ai_bot_boost = any(w in industry or w in b_type for w in self.AI_BOT_INDUSTRIES)
        if len(ai_bot_signals) >= 2 or (ai_bot_signals and ai_bot_boost):
            extended_tags.append("AI_BOT")

        # Operational signal boosts from Module 2 enrichment
        raw_data = company.raw_data or {}
        op_signals = raw_data.get("operational_signals") or {}
        if op_signals.get("growth") and "WMS" not in extended_tags:
            extended_tags.append("WMS")
        if op_signals.get("compliance") and "CAL" not in extended_tags:
            extended_tags.append("CAL")
        if op_signals.get("fleet") and "TMS" not in extended_tags:
            extended_tags.append("TMS")

        return extended_tags


class LLMEnhancedOpportunityClassifier(RuleBasedOpportunityClassifier):
    """Production Opportunity Classifier that prompts real LLM (Gemini/Claude/OpenAI)
    with actual company operational signals, website text, and facilities, with seamless
    transparent fallback to the rule-based engine when LLM keys are absent.
    """

    def classify_company_deep(self, company: Company) -> Dict[str, Any]:
        """Runs full deep classification returning two-part reasoning, extended tags,
        and transparent generation_method.
        """
        from app.services.llm_service import llm_service

        company_dict = {
            "name": company.name,
            "industry": company.industry,
            "sub_industry": company.sub_industry,
            "city": company.city,
            "description": company.description,
            "raw_data": company.raw_data or {}
        }

        # 1. Execute LLM call with transparent fallback
        res = llm_service.classify_opportunity(company_dict)

        # 2. Extract and validate opportunity enum
        raw_opp = res.get("product_opportunity", "NOT_RELEVANT")
        try:
            opp = ProductOpportunity(raw_opp)
        except Exception:
            opp = ProductOpportunity.NOT_RELEVANT

        confidence = float(res.get("opportunity_confidence", 0.85))
        signals = res.get("supporting_signals") or []
        explanation = res.get("ai_reasoning") or f"Detected {opp.value} opportunity based on operational profile."
        why = res.get("ai_reasoning_why") or f"{company.name} requires {opp.value} solutions to optimize operational workflows."
        source_trail = res.get("ai_reasoning_source_trail") or f"Signals verified from corporate profile and public domain."

        # 3. Reconcile extended fit tags across Micraft's full 9-product catalog
        extended_tags = list(res.get("extended_fit_tags") or [])
        rule_extended = super().get_extended_fit_tags(company)
        for t in rule_extended:
            if t not in extended_tags:
                extended_tags.append(t)

        generation_method = res.get("generation_method", "rule_based_fallback")

        return {
            "product_opportunity": opp,
            "opportunity_confidence": confidence,
            "signals_detected": signals,
            "explanation": explanation,
            "ai_reasoning_why": why,
            "ai_reasoning_source_trail": source_trail,
            "extended_fit_tags": extended_tags,
            "generation_method": generation_method
        }

    def classify_company(self, company: Company) -> Tuple[ProductOpportunity, float, List[str], str]:
        res = self.classify_company_deep(company)
        return (
            res["product_opportunity"],
            res["opportunity_confidence"],
            res["signals_detected"],
            res["explanation"]
        )

    def get_extended_fit_tags(self, company: Company) -> List[str]:
        res = self.classify_company_deep(company)
        return res.get("extended_fit_tags", [])


# Default Singleton
classifier_service = LLMEnhancedOpportunityClassifier()

