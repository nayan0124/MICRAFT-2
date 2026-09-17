from typing import Optional, List
from pydantic import BaseModel, Field, field_validator
from datetime import datetime
from app.models.intelligence import (
    ProductOpportunityEnum, QualificationStatus,
    ContactSource, VerificationStatus
)


# ─── Module 4: Business Requirement ──────────────────────────────────────────

class BusinessRequirementOut(BaseModel):
    id: int
    company_id: int
    product_opportunity: ProductOpportunityEnum
    requirement_text: str
    recommended_product: ProductOpportunityEnum
    ai_reasoning: Optional[str] = None
    # Two-part auditable reasoning — never merged into one field
    ai_reasoning_why: Optional[str] = None
    ai_reasoning_source_trail: Optional[str] = None
    confidence: int
    generation_method: str = "rule_based"
    created_at: datetime

    model_config = {"from_attributes": True}


# ─── Module 5: Decision Maker ─────────────────────────────────────────────────

class DecisionMakerOut(BaseModel):
    id: int
    company_id: int
    product_category: ProductOpportunityEnum
    name: Optional[str] = None
    title: str
    department: Optional[str] = None
    rank: int
    reasoning: Optional[str] = None
    created_at: datetime

    model_config = {"from_attributes": True}


class DecisionMakerManualCreate(BaseModel):
    product_category: ProductOpportunityEnum
    name: Optional[str] = None
    title: str
    department: Optional[str] = None
    rank: int = Field(default=3, ge=1, le=3)
    reasoning: Optional[str] = None


# ─── Module 6: Contact ────────────────────────────────────────────────────────

class ContactOut(BaseModel):
    id: int
    company_id: int
    decision_maker_id: Optional[int] = None
    name: str
    designation: Optional[str] = None
    department: Optional[str] = None
    email_public: Optional[str] = None
    phone_public: Optional[str] = None
    linkedin_url: Optional[str] = None
    source: ContactSource
    source_url: Optional[str] = None
    verification_status: VerificationStatus
    is_public_data: bool
    date_discovered: datetime

    model_config = {"from_attributes": True}


class ContactCreateManual(BaseModel):
    decision_maker_id: Optional[int] = None
    name: Optional[str] = "Corporate Desk"
    designation: Optional[str] = None
    department: Optional[str] = None
    email_public: Optional[str] = None
    phone_public: Optional[str] = None
    linkedin_url: Optional[str] = None
    source: ContactSource = ContactSource.COMPANY_WEBSITE
    source_url: str = Field(..., description="Mandatory public URL where contact was sourced")
    is_public_data: bool = True

    @field_validator("email_public")
    @classmethod
    def validate_corporate_email(cls, v: Optional[str]) -> Optional[str]:
        if not v:
            return v
        v = v.strip().lower()
        forbidden_domains = {
            "gmail.com", "yahoo.com", "hotmail.com", "outlook.com",
            "icloud.com", "protonmail.com", "rediffmail.com", "live.com",
            "aol.com", "mail.com", "zohomail.com", "yandex.com",
        }
        domain = v.split("@")[-1] if "@" in v else ""
        if domain in forbidden_domains:
            raise ValueError(
                f"Personal consumer email domain '{domain}' is rejected. "
                "Only publicly listed business/corporate emails are permitted (Module 6 compliance)."
            )
        return v


class ContactVerifyUpdate(BaseModel):
    verification_status: VerificationStatus


# ─── Module 7: Lead Qualification ────────────────────────────────────────────

class LeadQualificationOut(BaseModel):
    id: int
    company_id: int
    status: QualificationStatus
    reasoning: Optional[str] = None
    # Two-part auditable reasoning — never merged into one field
    ai_reasoning_why: Optional[str] = None
    ai_reasoning_source_trail: Optional[str] = None
    generation_method: str = "rule_based"
    created_at: datetime
    updated_at: datetime

    model_config = {"from_attributes": True}


class LeadQualificationOverride(BaseModel):
    status: QualificationStatus
    reasoning: Optional[str] = None


# ─── Module 8: Lead Score ─────────────────────────────────────────────────────

class LeadScoreFactors(BaseModel):
    industry_relevance: int = Field(ge=0, le=100)
    company_size_fit: int = Field(ge=0, le=100)
    product_opportunity_fit: int = Field(ge=0, le=100)
    business_operations_signal: int = Field(ge=0, le=100)
    requirement_strength: int = Field(ge=0, le=100)
    digital_transformation_signals: int = Field(ge=0, le=100)
    decision_maker_availability: int = Field(ge=0, le=100)
    contact_availability: int = Field(ge=0, le=100)
    location_accessibility: int = Field(ge=0, le=100)
    business_complexity: int = Field(ge=0, le=100)


class LeadScoreOut(BaseModel):
    id: int
    company_id: int
    overall_score: int
    factors: dict
    generation_method: str = "rule_based"
    created_at: datetime
    updated_at: datetime

    model_config = {"from_attributes": True}


class ScoreStatsOut(BaseModel):
    bucket_0_25: int
    bucket_26_50: int
    bucket_51_75: int
    bucket_76_100: int
    average_score: float
    total_scored: int


# ─── Module 9: Product Recommendation ────────────────────────────────────────

class AlternativeProduct(BaseModel):
    product: ProductOpportunityEnum
    match_score: int
    why: str


class ProductRecommendationOut(BaseModel):
    id: int
    company_id: int
    recommended_product: ProductOpportunityEnum
    match_score: int
    reasoning: Optional[str] = None
    alternative_products: Optional[List[dict]] = None
    generation_method: str = "rule_based"
    created_at: datetime
    updated_at: datetime

    model_config = {"from_attributes": True}


class ProductRecommendationOverride(BaseModel):
    recommended_product: ProductOpportunityEnum
    match_score: int = Field(ge=0, le=100)
    reasoning: Optional[str] = None


# ─── Company Full Intelligence (aggregated for detail page) ───────────────────

class CompanyFullIntelligence(BaseModel):
    company_id: int
    requirement: Optional[BusinessRequirementOut] = None
    decision_makers: List[DecisionMakerOut] = []
    contacts: List[ContactOut] = []
    qualification: Optional[LeadQualificationOut] = None
    score: Optional[LeadScoreOut] = None
    recommendation: Optional[ProductRecommendationOut] = None


# ─── Batch Operation Responses ────────────────────────────────────────────────

class BatchResult(BaseModel):
    processed: int
    succeeded: int
    failed: int
    errors: List[str] = []
