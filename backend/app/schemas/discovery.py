"""
Pydantic Schemas for AI Discovery Agent (Module 1)
"""
from typing import List, Optional, Dict, Any
from pydantic import BaseModel, Field


class DiscoveryCriteriaSchema(BaseModel):
    cluster: Optional[str] = Field("all", description="Target industrial cluster identifier")
    industry: Optional[str] = Field(None, description="Industry sector filter")
    size_range: Optional[str] = Field(None, description="Employee size range filter (e.g. 200-500)")
    product_focus: Optional[str] = Field("ALL", description="Target Micraft product: ALL, MES, DMS, COURIER, WMS, TMS")
    limit: int = Field(3, ge=1, le=20, description="Max companies to discover in this run")
    free_text_brief: Optional[str] = Field(
        None,
        max_length=500,
        description=(
            "Natural-language ICP brief. Examples: 'automotive stamping plants in Gujarat', "
            "'cold-chain logistics operators in South India', "
            "'WHO-GMP pharma companies near Pune'. "
            "When provided, the discovery agent extracts industry, geography, and product signals "
            "from this text and uses them as additional filters over the verified knowledge base."
        )
    )



class ClusterInfoSchema(BaseModel):
    id: str
    name: str
    region: str
    primary_industries: List[str]
    key_products: List[str]
    description: str


class DiscoveryJobInitResponse(BaseModel):
    job_id: str
    status: str
    message: str
    criteria: Dict[str, Any]


class DiscoveredCompanySummary(BaseModel):
    id: int
    name: str
    industry: str
    city: Optional[str] = None
    product_opportunity: str
    extended_fit_tags: Optional[List[str]] = None
    lead_score_cached: int
    lead_priority: str
    source_url: Optional[str] = None


class DiscoveryJobStatusResponse(BaseModel):
    job_id: str
    status: str
    progress: int
    step: str
    criteria: Dict[str, Any]
    discovered_count: int
    company_ids: List[int]
    companies: List[DiscoveredCompanySummary]
    logs: List[str]
    created_at: Optional[str] = None
    completed_at: Optional[str] = None
    error: Optional[str] = None
