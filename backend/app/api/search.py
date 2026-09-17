"""
Smart Search API — Module 12+13
Natural Language NLP Query Parsing into Structured Filters
"""
from typing import Optional, Dict, Any, List
from fastapi import APIRouter, Depends, HTTPException, Request
from pydantic import BaseModel, ConfigDict
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.pii_compliance import sanitize_search_input
from app.core.rate_limiter import rate_limit_request
from app.api.auth import get_current_user
from app.services.llm_service import llm_service
from app.services.audit_service import log_audit_event

router = APIRouter()

class SmartSearchRequest(BaseModel):
    model_config = ConfigDict(extra="forbid")
    query: str

@router.post("/smart", tags=["Module 12+13 - Smart Search"])
def parse_smart_search_query(
    payload: SmartSearchRequest,
    request: Request,
    db: Session = Depends(get_db),
    current_user = Depends(get_current_user)
):
    # 1. Rate Limiting (10 requests per minute per IP)
    rate_limit_request(request, max_requests=10, window_seconds=60, endpoint_name="/api/v1/search/smart")

    # 2. Input Sanitization & Length Limiting (max 100 chars, strip injection tags)
    query_text = sanitize_search_input(payload.query, max_length=100)
    if not query_text:
        return {
            "filters": {},
            "chips": [],
            "raw_query": ""
        }

    # 3. Log Audit Event
    log_audit_event(
        db=db,
        action="SEARCH_SMART",
        user=current_user,
        ip_address=request.client.host if request.client else "127.0.0.1",
        details={"sanitized_query": query_text}
    )

    prompt = f"""
Parse this natural language B2B sales search query into structured filter parameters for Micraft Solutions products.
Query: "{query_text}"

Micraft Product Catalog:
- MES: Manufacturing Execution Systems (plant, factory, shop floor, CNC, production)
- DMS: Document Management Systems (legal, compliance, corporate records, ISO docs)
- COURIER: Courier & Parcel Management Systems
- TMS: Transport & Fleet Management (trucking, freight, vehicle dispatch)
- WMS: Warehouse Management (storage, inventory, warehousing)
- CAL: Precision Calibration & Gauge Management
- CRAFTMATE: Visitor & Gate Pass Security Management
- CRM: Customer Relationship Management & Sales Lead Tracking
- AI_BOT: Conversational AI & Automation Chatbot

Return ONLY JSON:
{{
  "product": "MES" | "DMS" | "COURIER" | "TMS" | "WMS" | "CAL" | "CRAFTMATE" | "CRM" | "AI_BOT" | "MULTIPLE" | null,
  "min_score": number 0-100 or null,
  "status": "HOT" | "WARM" | "COLD" | null,
  "location": "city/state string" or null,
  "industry": "industry string" or null,
  "search_keyword": "remaining keyword text" or null
}}
"""

    gen_method = {"method": "llm"}

    def fallback():
        gen_method["method"] = "rule_based_fallback"
        text = query_text.lower()
        product = None

        if any(w in text for w in ["mes", "shop floor", "machin", "plant", "oee", "manufacturing"]):
            product = "MES"
        elif any(w in text for w in ["dms", "document", "legal", "doxcraft", "audit file"]):
            product = "DMS"
        elif any(w in text for w in ["courier", "parcel", "last mile", "cms"]):
            product = "COURIER"
        elif any(w in text for w in ["tms", "transport", "fleet", "truck", "freight"]):
            product = "TMS"
        elif any(w in text for w in ["wms", "warehouse", "inventory", "pallet"]):
            product = "WMS"
        elif any(w in text for w in ["cal", "calibration", "gauge", "metrology"]):
            product = "CAL"
        elif any(w in text for w in ["visitor", "gate pass", "craftmate"]):
            product = "CRAFTMATE"
        elif any(w in text for w in ["crm", "customer relationship", "sales pipeline"]):
            product = "CRM"
        elif any(w in text for w in ["chatbot", "automation bot", "ai bot"]):
            product = "AI_BOT"

        min_score = 70 if any(w in text for w in ["high", "top", "best", "hot", "scored"]) else None
        status = "HOT" if "hot" in text else ("WARM" if "warm" in text else None)

        locations = ["pune", "mumbai", "delhi", "bangalore", "chennai", "hyderabad", "gujarat", "ahmedabad", "sanand", "chakan", "bhosari"]
        detected_loc = next((loc.capitalize() for loc in locations if loc in text), None)

        industries = ["automotive", "pharma", "pharmaceutical", "logistics", "chemical", "engineering", "electronics"]
        detected_ind = next((ind.capitalize() for ind in industries if ind in text), None)

        return {
            "product": product,
            "min_score": min_score,
            "status": status,
            "location": detected_loc,
            "industry": detected_ind,
            "search_keyword": text
        }

    res = llm_service._execute_prompt_with_retries("smart_search_parse", prompt, fallback)
    method_used = gen_method["method"] if not llm_service.has_llm_key() else "llm"

    chips = []
    if res.get("product"):
        chips.append(f"Product: {res['product']}")
    if res.get("min_score"):
        chips.append(f"Score ≥ {res['min_score']}")
    if res.get("status"):
        chips.append(f"Status: {res['status']}")
    if res.get("location"):
        chips.append(f"Location: {res['location']}")
    if res.get("industry"):
        chips.append(f"Industry: {res['industry']}")

    return {
        "filters": res,
        "chips": chips,
        "raw_query": query_text,
        "generation_method": method_used
    }

