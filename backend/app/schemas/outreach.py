from datetime import datetime
from typing import Optional, List
from pydantic import BaseModel, Field, ConfigDict


class OutreachGenerateRequest(BaseModel):
    decision_maker_id: Optional[int] = None


class OutreachUpdateRequest(BaseModel):
    subject: Optional[str] = None
    body: Optional[str] = None
    status: Optional[str] = Field(None, description="'draft', 'edited', or 'sent'")


class OutreachDraftRead(BaseModel):
    id: int
    lead_id: int
    decision_maker_id: Optional[int] = None
    subject: str
    body: str
    status: str
    generated_at: Optional[datetime] = None
    sent_at: Optional[datetime] = None
    created_at: Optional[datetime] = None
    updated_at: Optional[datetime] = None
    key_points: Optional[List[str]] = None
    company_name: Optional[str] = None
    decision_maker_name: Optional[str] = None
    product_opportunity: Optional[str] = None

    model_config = ConfigDict(from_attributes=True)
