from pydantic import BaseModel, ConfigDict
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
    sales_owner: Optional[str] = None
    sales_owner_id: Optional[int] = None
    raw_data: Optional[Dict[str, Any]] = None

class CompanyCreate(CompanyBase):
    product_opportunity: Optional[ProductOpportunity] = None
    opportunity_confidence: Optional[float] = None

class CompanyUpdate(BaseModel):
    name: Optional[str] = None
    industry: Optional[str] = None
    product_opportunity: Optional[ProductOpportunity] = None
    opportunity_confidence: Optional[float] = None
    sales_stage: Optional[str] = None
    sales_owner: Optional[str] = None
    sales_owner_id: Optional[int] = None

class CompanyResponse(CompanyBase):
    id: int
    product_opportunity: ProductOpportunity
    opportunity_confidence: float
    sales_stage: Optional[str] = "NEW_LEAD"
    sales_owner: Optional[str] = None
    sales_owner_id: Optional[int] = None
    extended_fit_tags: Optional[List[str]] = None  # Secondary Micraft product fits
    created_at: datetime
    updated_at: datetime

    model_config = ConfigDict(from_attributes=True)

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
    extended_fit_tags: Optional[List[str]] = []
    ai_reasoning_why: Optional[str] = None
    ai_reasoning_source_trail: Optional[str] = None
    generation_method: Optional[str] = "rule_based_fallback"

class BatchClassificationResponse(BaseModel):
    total_processed: int
    results: List[ClassificationResponse]

class FacilityInfo(BaseModel):
    name: str
    location: Optional[str] = None
    type: Optional[str] = "Operational Facility"

class EnrichmentData(BaseModel):
    enriched_at: str
    sub_industry: Optional[str] = None
    detailed_description: Optional[str] = None
    facilities: List[FacilityInfo] = []
    certifications: List[str] = []
    equipment: List[str] = []
    tech_stack_signals: List[str] = []
    employee_headcount_bracket: Optional[str] = None
    unverified_fields: List[str] = []
    confidence: float = 0.90
    provenance_sources: List[str] = []
    generation_method: str = "rule_based_fallback"
    model_used: Optional[str] = None

class CompanyEnrichResponse(BaseModel):
    company_id: int
    company_name: str
    enrichment: EnrichmentData
    message: str = "Company information enriched successfully"

class BatchEnrichResponse(BaseModel):
    total_processed: int
    results: List[Dict[str, Any]]

class RecommendedProductPitch(BaseModel):
    product: str
    match_score: int
    tagline: str

class CompanyBriefingResponse(BaseModel):
    company_id: int
    company_name: str
    executive_summary: str
    operational_pain_points: List[str]
    pitch_strategy: str
    talking_points: List[str]
    recommended_pitch_products: List[RecommendedProductPitch]
    unverified_data_flags: List[str]
    generation_method: str = "rule_based_fallback"
    generated_at: str

class BulkImportItem(BaseModel):
    name: str
    industry: Optional[str] = "Manufacturing"
    sub_industry: Optional[str] = None
    city: Optional[str] = None
    state: Optional[str] = None
    country: Optional[str] = "India"
    website: Optional[str] = None
    description: Optional[str] = None
    product_opportunity: Optional[str] = None
    contact_email: Optional[str] = None
    contact_phone: Optional[str] = None
    contact_role: Optional[str] = None
    size_range: Optional[str] = None
    employee_count: Optional[int] = None
    source_url: Optional[str] = None

class BulkImportRequest(BaseModel):
    companies: List[BulkImportItem]
    default_owner: Optional[str] = None

class BulkImportResponse(BaseModel):
    total_received: int
    imported_count: int
    duplicates_skipped: int
    failed_count: int
    imported_company_ids: List[int]
    message: str
