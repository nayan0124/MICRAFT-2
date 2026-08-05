from pydantic import BaseModel
from typing import Optional, Dict, Any, List
from datetime import datetime
from app.models.company import ProductOpportunity

class CompanyBase(BaseModel):
    name: str
    industry: str
    sub_industry: Optional[str] = None
    website: Optional[str] = None
    description: Optional[str] = None
    business_type: Optional[str] = None
    country: Optional[str] = None
    state: Optional[str] = None
    city: Optional[str] = None
    size_range: Optional[str] = None
    employee_count_approx: Optional[int] = None
    source: Optional[str] = "Public Registry"
    source_url: Optional[str] = None
    raw_data: Optional[Dict[str, Any]] = None

class CompanyCreate(CompanyBase):
    pass

class CompanyUpdate(BaseModel):
    product_opportunity: Optional[ProductOpportunity] = None
    opportunity_confidence: Optional[float] = None

class CompanyResponse(CompanyBase):
    id: int
    product_opportunity: ProductOpportunity
    opportunity_confidence: float
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True

class CompanyListResponse(BaseModel):
    companies: List[CompanyResponse]
    total: int
    page: int
    limit: int
    totalPages: int

class ClassificationResponse(BaseModel):
    company_id: int
    company_name: str
    detected_opportunity: ProductOpportunity
    confidence: float
    signals_detected: List[str]
    explanation: str

class BatchClassificationResponse(BaseModel):
    total_processed: int
    results: List[ClassificationResponse]
