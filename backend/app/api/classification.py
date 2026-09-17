from typing import List
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from app.core.database import get_db
from app.models.company import Company
from app.schemas.company import ClassificationResponse, BatchClassificationResponse
from app.services.opportunity_classifier import classifier_service
from app.api.auth import get_current_user

router = APIRouter()

@router.post("/{company_id}/classify", response_model=ClassificationResponse)
def classify_single_company(company_id: int, db: Session = Depends(get_db), current_user = Depends(get_current_user)):
    company = db.query(Company).filter(Company.id == company_id).first()
    if not company:
        raise HTTPException(status_code=404, detail="Company not found")

    res = classifier_service.classify_company_deep(company)
    opp = res["product_opportunity"]
    confidence = res["opportunity_confidence"]
    signals = res["signals_detected"]
    explanation = res["explanation"]
    extended_tags = res["extended_fit_tags"]
    why = res["ai_reasoning_why"]
    source_trail = res["ai_reasoning_source_trail"]
    gen_method = res["generation_method"]
    
    # Update company record
    company.product_opportunity = opp
    company.opportunity_confidence = confidence
    company.extended_fit_tags = extended_tags
    db.commit()
    db.refresh(company)

    return {
        "company_id": company.id,
        "company_name": company.name,
        "detected_opportunity": opp,
        "confidence": confidence,
        "signals_detected": signals,
        "explanation": explanation,
        "extended_fit_tags": extended_tags,
        "ai_reasoning_why": why,
        "ai_reasoning_source_trail": source_trail,
        "generation_method": gen_method
    }

@router.post("/classify-batch", response_model=BatchClassificationResponse)
def classify_batch_companies(db: Session = Depends(get_db), current_user = Depends(get_current_user)):
    companies = db.query(Company).all()
    results = []

    for company in companies:
        res = classifier_service.classify_company_deep(company)
        company.product_opportunity = res["product_opportunity"]
        company.opportunity_confidence = res["opportunity_confidence"]
        company.extended_fit_tags = res["extended_fit_tags"]
        
        results.append({
            "company_id": company.id,
            "company_name": company.name,
            "detected_opportunity": res["product_opportunity"],
            "confidence": res["opportunity_confidence"],
            "signals_detected": res["signals_detected"],
            "explanation": res["explanation"],
            "extended_fit_tags": res["extended_fit_tags"],
            "ai_reasoning_why": res["ai_reasoning_why"],
            "ai_reasoning_source_trail": res["ai_reasoning_source_trail"],
            "generation_method": res["generation_method"]
        })

    db.commit()

    return {
        "total_processed": len(results),
        "results": results
    }

