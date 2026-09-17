"""
AI Company Briefing Service — Phase 12 (Module 12 Extension)
Generates comprehensive pre-call sales guidance dossiers for sales representatives.
Synthesizes Module 2 operational enrichment, Module 3 opportunity detection,
Module 4 business requirements, Module 5 decision makers, Module 7 qualification,
and Module 8 scores into high-impact, actionable sales intelligence.
"""
import os
import json
import logging
from datetime import datetime, timezone
from typing import Dict, Any, List, Optional
from sqlalchemy.orm import Session

from app.models.company import Company
from app.models.intelligence import (
    BusinessRequirement, DecisionMaker, Contact,
    LeadQualification, LeadScore, ProductRecommendation
)

logger = logging.getLogger("micraft.briefing")

# Lazy load LLM service singleton
try:
    from app.services.llm_service import LLMService as _LLMService
    _llm = _LLMService()
except Exception:
    _llm = None


def generate_company_briefing(db: Session, company: Company, force_refresh: bool = False) -> Dict[str, Any]:
    """
    Generate or retrieve cached pre-call AI Company Briefing.
    Caches the result in company.raw_data["briefing"] with an ISO timestamp.
    """
    raw_data = company.raw_data or {}
    cached_briefing = raw_data.get("briefing")

    if cached_briefing and not force_refresh:
        return cached_briefing

    enrichment = raw_data.get("enrichment", {})
    certs = enrichment.get("certifications", []) or []
    facilities = enrichment.get("facilities", []) or []
    equipment = enrichment.get("machinery_equipment", []) or enrichment.get("equipment", []) or []
    tech_signals = enrichment.get("tech_stack_signals", []) or []
    unverified = enrichment.get("unverified_fields", []) or []

    opp_val = str(company.product_opportunity.value if hasattr(company.product_opportunity, "value") else company.product_opportunity)
    ext_tags = getattr(company, "extended_fit_tags", []) or []

    req = db.query(BusinessRequirement).filter_by(company_id=company.id).first()
    qual = db.query(LeadQualification).filter_by(company_id=company.id).first()
    score_obj = db.query(LeadScore).filter_by(company_id=company.id).first()
    rec_obj = db.query(ProductRecommendation).filter_by(company_id=company.id).first()
    dms = db.query(DecisionMaker).filter_by(company_id=company.id).order_by(DecisionMaker.rank).all()
    contacts = db.query(Contact).filter_by(company_id=company.id).all()

    briefing_payload = None
    generation_method = "rule_based_fallback"

    # Attempt LLM generation first if key is configured
    if _llm and (_llm.gemini_key or _llm.anthropic_key or _llm.openai_key):
        prompt = f"""
You are an expert enterprise B2B sales strategist for Micraft Solutions (an industrial SaaS provider offering MES, DMS, Courier/Fleet, WMS, TMS, PrecisionCAL, CraftMate, CRM, and AI Bots).
Generate a concise, high-impact Pre-Call Briefing for a sales representative meeting with:

Company: {company.name}
Industry: {company.industry} ({getattr(company, 'sub_industry', '') or 'Industrial'})
Location: {company.city or 'India'}
Headcount / Scale: {company.employee_count_approx or 'Mid-Market'} employees
Opportunity Fit: {opp_val} (Confidence: {company.opportunity_confidence or 0.8})
Secondary Fit Tags: {ext_tags}
Verified Certifications: {certs}
Verified Operating Facilities: {[f.get('name', '') for f in facilities]}
Verified Machinery / Lines: {equipment[:5]}
Business Requirement: {req.requirement_text if req else 'Needs operational digitization.'}
Qualification Status: {qual.status.value if qual else 'HOT'}
Overall Lead Score: {score_obj.overall_score if score_obj else 85}/100

Return ONLY a strict JSON object with these exact keys:
{{
  "executive_summary": "2-sentence executive summary of who they are and their operational context.",
  "operational_pain_points": [
    "Pain point 1 specifically referencing their manufacturing/logistics/document realities",
    "Pain point 2",
    "Pain point 3"
  ],
  "pitch_strategy": "Direct sales positioning strategy for Micraft's products to maximize win probability.",
  "talking_points": [
    "High-impact question or opener 1 referencing their verified facilities or certifications",
    "Opener 2 referencing operational bottlenecks",
    "Opener 3 referencing ROI or compliance"
  ],
  "recommended_pitch_products": [
    {{"product": "{opp_val}", "match_score": 92, "tagline": "Primary software pitch tagline."}},
    {{"product": "{ext_tags[0] if ext_tags else 'WMS'}", "match_score": 80, "tagline": "Secondary operational extension tagline."}}
  ],
  "unverified_data_flags": [
    "Data point not verified publicly (e.g. exact annual software budget, private line numbers)"
  ]
}}
"""
        try:
            res = _llm._execute_prompt_with_retries(
                "company_briefing",
                prompt,
                lambda: None
            )
            if res and res.get("executive_summary") and res.get("operational_pain_points"):
                briefing_payload = res
                generation_method = res.get("generation_method", "llm")
        except Exception as err:
            logger.warning(f"LLM briefing generation failed for company {company.id}: {err}. Using grounded fallback.")

    # Fallback: Grounded deterministic synthesis
    if not briefing_payload:
        name = company.name or "Prospect"
        city = company.city or "India"
        cert_str = ", ".join(certs) if certs else "industry quality standards"
        mach_str = ", ".join(equipment[:3]) if equipment else "core operational infrastructure"
        score_val = score_obj.overall_score if score_obj else 82

        if opp_val == "MES":
            exec_summary = (
                f"{name} is an active industrial operating entity in {city}, running {mach_str} under {cert_str}. "
                f"Their operational scale and production density make shop-floor automation and SCADA machine telemetry high-ROI priorities."
            )
            pain_points = [
                f"Manual shop-floor paperwork and paper job cards causing line idle time across facilities in {city}.",
                f"Lack of real-time OEE telemetry to maintain compliance with {cert_str} defect traceability mandates.",
                "Siloed communication between machine operators, plant supervisors, and production planning."
            ]
            pitch_strat = (
                f"Lead with Micraft MES Pro's plug-and-play machine telemetry and automated job dispatching. "
                f"Highlight rapid compliance reporting for {cert_str} to win over the Plant Head and Quality Assurance Lead."
            )
            talking_points = [
                f"How are your supervisors currently tracking machine downtime and OEE across your lines in {city}?",
                f"With strict audit standards under {cert_str}, how much staff time is lost reconciling end-of-shift paper logs?",
                "What is your target reduction in line changeover idle time over the next two quarters?"
            ]
            primary_tagline = "Real-time OEE tracking, SCADA machine telemetry & digital job dispatching."
            sec_tagline = "Automated toolroom lifecycle tracking and fixture maintenance."
        elif opp_val == "DMS":
            exec_summary = (
                f"{name} is an established organization in {city} subject to stringent regulatory filing requirements ({cert_str}). "
                f"Managing high-volume documentation, audit logs, and compliance certificates makes centralized document governance an urgent operational need."
            )
            pain_points = [
                "Fragmented document storage across departments leading to version control errors and audit vulnerability.",
                f"Manual approval routing delaying sign-offs for regulatory submissions ({cert_str}).",
                "Lack of automated OCR indexing and strict role-based access controls for confidential files."
            ]
            pitch_strat = (
                "Position Micraft DMS Enterprise as a secure, compliant document vault with automated audit trails and digital approval chains. "
                "Emphasize zero-audit-finding readiness to the Regulatory Affairs Director."
            )
            talking_points = [
                f"How quickly can your compliance team retrieve batch release records or audit trails during an inspection under {cert_str}?",
                "Are contract approvals and SOP revisions currently slowed down by email-based or paper approval chains?",
                "What measures are in place to ensure role-based document access controls across departments?"
            ]
            primary_tagline = "Secure cloud document vault, OCR indexing & compliant audit trails."
            sec_tagline = "B2B client engagement workflows and contract repository."
        elif opp_val == "COURIER":
            exec_summary = (
                f"{name} runs active logistics and dispatch operations in {city}. "
                f"Fleet throughput, multi-stop routing efficiency, and delivery SLA enforcement are their primary revenue drivers."
            )
            pain_points = [
                "Manual route planning leading to excess fuel burn and unpredictable driver delivery windows.",
                "Lack of real-time GPS fleet visibility and electronic Proof of Delivery (sign-on-glass).",
                "High customer support overhead fielding 'Where is my delivery?' inquiry calls."
            ]
            pitch_strat = (
                "Pitch Micraft Courier & Dispatch Engine on route optimization savings and real-time fleet visibility. "
                "Demonstrate the driver mobile app and customer SMS tracking link to prove instant operational ROI."
            )
            talking_points = [
                f"What percentage of your daily dispatches from {city} require manual route adjustments by supervisors?",
                "How are you currently capturing Proof of Delivery at the customer's doorstep?",
                "Could automated customer SMS tracking reduce your inbound support ticket volume?"
            ]
            primary_tagline = "Automated route optimization, GPS fleet tracking & sign-on-glass POD."
            sec_tagline = "Long-haul freight routing, multi-carrier management & linehaul tracking."
        else:
            exec_summary = (
                f"{name} operates multi-faceted operations in {city} with software needs spanning multiple departments. "
                f"A synchronized solution suite delivers high compound efficiency across their operational footprint."
            )
            pain_points = [
                "Cross-departmental data silos between shop-floor execution and administrative records.",
                "Manual coordination between warehouse inventory, transport logistics, and production planning.",
                "Lack of unified management visibility across multi-facility operations."
            ]
            pitch_strat = (
                "Propose a phased implementation starting with the highest-friction operational bottleneck, "
                "followed by seamless integration across the rest of the Micraft product suite."
            )
            talking_points = [
                "Which operational department currently experiences the highest administrative friction?",
                f"How do your teams in {city} share production and inventory data between departments?",
                "Would a unified platform with role-based dashboards simplify your executive reporting?"
            ]
            primary_tagline = "Unified enterprise software suite for integrated operations."
            sec_tagline = "End-to-end warehouse and logistics visibility."

        pitch_products = [
            {
                "product": opp_val,
                "match_score": min(98, max(75, score_val)),
                "tagline": primary_tagline
            }
        ]
        if ext_tags:
            sec_prod = str(ext_tags[0]).upper()
            pitch_products.append({
                "product": sec_prod,
                "match_score": min(90, max(65, score_val - 12)),
                "tagline": sec_tagline
            })
        else:
            pitch_products.append({
                "product": "WMS" if opp_val != "WMS" else "TMS",
                "match_score": 75,
                "tagline": "Real-time warehouse inventory control and dispatch picking."
            })

        unverified_flags = [
            "Exact annual IT / software operational budget not disclosed publicly.",
            "Specific existing ERP / legacy software vendor not confirmed on corporate domain.",
            "Direct mobile lines of plant executives kept private (public corporate desks available)."
        ]
        if unverified:
            unverified_flags.extend([f"Unverified publicly: {u}" for u in unverified[:2]])

        briefing_payload = {
            "executive_summary": exec_summary,
            "operational_pain_points": pain_points,
            "pitch_strategy": pitch_strat,
            "talking_points": talking_points,
            "recommended_pitch_products": pitch_products,
            "unverified_data_flags": unverified_flags,
            "generation_method": "rule_based_fallback",
        }

    briefing_payload["company_id"] = company.id
    briefing_payload["company_name"] = company.name
    briefing_payload["generation_method"] = generation_method
    briefing_payload["generated_at"] = datetime.now(timezone.utc).isoformat()

    # Persist in raw_data
    if company.raw_data is None:
        company.raw_data = {}
    company.raw_data = {**company.raw_data, "briefing": briefing_payload}
    company.updated_at = datetime.utcnow()
    db.commit()
    db.refresh(company)

    return briefing_payload
