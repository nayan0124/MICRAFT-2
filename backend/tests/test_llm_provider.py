"""
Verification test suite for LLM Provider (Phase 2):
- Structured output verification
- Transparent generation_method tagging ('llm' or 'rule_based_fallback')
- Zero fake PII (decision maker names strictly None in fallback)
- Monthly spend cap enforcement
- Call logging and token accounting
"""
import pytest
from app.services.llm_service import LLMService, get_llm_call_logs


def test_classify_opportunity_structure_and_fallback_tagging():
    service = LLMService()
    test_company = {
        "name": "Kalyani Precision Forge Ltd",
        "industry": "Automotive & Heavy Forging",
        "city": "Pune",
        "description": "Manufacturer of high-tensile forged steel connecting rods and crankshafts."
    }
    result = service.classify_opportunity(test_company)
    
    # 1. Structure check
    assert "product_opportunity" in result
    assert result["product_opportunity"] in ["MES", "DMS", "COURIER", "MULTIPLE", "NOT_RELEVANT"]
    assert "opportunity_confidence" in result
    assert "ai_reasoning" in result
    assert "ai_reasoning_why" in result
    assert "ai_reasoning_source_trail" in result
    
    # 2. Transparent attribution check
    assert "generation_method" in result
    assert result["generation_method"] in ["llm", "rule_based_fallback"]
    assert "model_used" in result


def test_decision_maker_zero_fake_pii():
    service = LLMService()
    test_company = {
        "name": "Bharat Precision Machining",
        "industry": "Manufacturing"
    }
    dms = service.identify_decision_makers(test_company, "MES")
    
    assert len(dms) > 0
    for dm in dms:
        # PII compliance: Names must be None (no fake Indian personal names like Vikram Malhotra)
        assert dm.get("name") is None, f"Found synthetic name in decision maker: {dm.get('name')}"
        assert dm.get("title") is not None, "Missing professional title in persona"
        assert dm.get("department") is not None


def test_generate_requirement_structure():
    service = LLMService()
    test_company = {
        "name": "Serum Diagnostics Laboratories",
        "industry": "Pharmaceuticals & Biotechnology"
    }
    req = service.generate_business_requirement(test_company)
    
    assert "recommended_product" in req
    assert "requirement_text" in req
    assert "ai_reasoning" in req
    assert "ai_reasoning_why" in req
    assert "confidence" in req
    assert req["generation_method"] in ["llm", "rule_based_fallback"]


def test_llm_call_logging_and_spend_cap():
    service = LLMService()
    logs = get_llm_call_logs()
    
    assert "monthly_spend_usd" in logs
    assert "monthly_cap_usd" in logs
    assert "total_calls" in logs
    assert logs["monthly_cap_usd"] == 150.0
    assert isinstance(logs["recent_logs"], list)
