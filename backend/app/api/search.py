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
Parse this natural language B2B sales search query into structured filter parameters.
Query: "{query_text}"

Return ONLY JSON:
{{
  "product": "MES" | "DMS" | "COURIER" | "MULTIPLE" | null,
  "min_score": number 0-100 or null,
  "status": "HOT" | "WARM" | "COLD" | null,
  "location": "city/state string" or null,
  "industry": "industry string" or null,
  "search_keyword": "remaining keyword text" or null
}}
"""

    def fallback():
        text = query_text.lower()
        product = None
        if "mes" in text or "manufac" in text or "plant" in text:
            product = "MES"
        elif "dms" in text or "doc" in text or "legal" in text:
            product = "DMS"
        elif "courier" in text or "fleet" in text or "logistics" in text:
            product = "COURIER"

        min_score = 70 if any(w in text for w in ["high", "top", "best", "hot", "scored"]) else None
        status = "HOT" if "hot" in text else ("WARM" if "warm" in text else None)

        locations = ["pune", "mumbai", "delhi", "bangalore", "chennai", "hyderabad", "gujarat", "ahmedabad"]
        detected_loc = next((loc.capitalize() for loc in locations if loc in text), None)

        return {
            "product": product,
            "min_score": min_score,
            "status": status,
            "location": detected_loc,
            "industry": None,
            "search_keyword": text
        }

    res = llm_service._execute_prompt_with_retries("smart_search_parse", prompt, fallback)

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
        "raw_query": query_text
    }

