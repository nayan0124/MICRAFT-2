import enum
from datetime import datetime
from sqlalchemy import Column, Integer, String, Text, Float, DateTime, Enum, JSON
from app.core.database import Base

class ProductOpportunity(str, enum.Enum):
    MES = "MES"
    DMS = "DMS"
    COURIER = "COURIER"
    MULTIPLE = "MULTIPLE"
    NOT_RELEVANT = "NOT_RELEVANT"
    PENDING = "PENDING"

class Company(Base):
    __tablename__ = "companies"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String, index=True, nullable=False)
    industry = Column(String, index=True, nullable=False)
    sub_industry = Column(String, nullable=True)
    website = Column(String, nullable=True)
    description = Column(Text, nullable=True)
    business_type = Column(String, index=True, nullable=True)
    country = Column(String, index=True, nullable=True)
    state = Column(String, nullable=True)
    city = Column(String, index=True, nullable=True)
    size_range = Column(String, nullable=True)
    employee_count_approx = Column(Integer, nullable=True)
    source = Column(String, nullable=True)
    source_url = Column(String, nullable=True)
    raw_data = Column(JSON, nullable=True)
    
    product_opportunity = Column(
        Enum(ProductOpportunity),
        default=ProductOpportunity.PENDING,
        index=True,
        nullable=False
    )
    opportunity_confidence = Column(Float, default=0.0, nullable=False)
    
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
