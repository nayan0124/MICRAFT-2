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

    opp, confidence, signals, explanation = classifier_service.classify_company(company)
    
    # Update company record
    company.product_opportunity = opp
    company.opportunity_confidence = confidence
    db.commit()
    db.refresh(company)

    return {
        "company_id": company.id,
        "company_name": company.name,
        "detected_opportunity": opp,
        "confidence": confidence,
        "signals_detected": signals,
        "explanation": explanation
    }

@router.post("/classify-batch", response_model=BatchClassificationResponse)
def classify_batch_companies(db: Session = Depends(get_db), current_user = Depends(get_current_user)):
    companies = db.query(Company).all()
    results = []

    for company in companies:
        opp, confidence, signals, explanation = classifier_service.classify_company(company)
        company.product_opportunity = opp
        company.opportunity_confidence = confidence
        
        results.append({
            "company_id": company.id,
            "company_name": company.name,
            "detected_opportunity": opp,
            "confidence": confidence,
            "signals_detected": signals,
            "explanation": explanation
        })

    db.commit()

    return {
        "total_processed": len(results),
        "results": results
    }
