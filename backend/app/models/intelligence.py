import enum
from datetime import datetime
from sqlalchemy import (
    Column, Integer, String, Text, Float, DateTime,
    Enum, JSON, Boolean, ForeignKey, event
)
from sqlalchemy.orm import relationship, validates
from app.core.database import Base


# ─── Enums ───────────────────────────────────────────────────────────────────

class ProductOpportunityEnum(str, enum.Enum):
    MES = "MES"
    DMS = "DMS"
    COURIER = "COURIER"
    MULTIPLE = "MULTIPLE"
    NOT_RELEVANT = "NOT_RELEVANT"


class QualificationStatus(str, enum.Enum):
    HOT = "HOT"
    WARM = "WARM"
    COLD = "COLD"
    NOT_RELEVANT = "NOT_RELEVANT"


class ContactSource(str, enum.Enum):
    COMPANY_WEBSITE = "COMPANY_WEBSITE"
    LINKEDIN = "LINKEDIN"
    CRUNCHBASE = "CRUNCHBASE"
    BUSINESS_DIRECTORY = "BUSINESS_DIRECTORY"
    MANUAL = "MANUAL"


class VerificationStatus(str, enum.Enum):
    VERIFIED = "VERIFIED"
    UNVERIFIED = "UNVERIFIED"
    INVALID = "INVALID"


# ─── Module 4: Business Requirement ──────────────────────────────────────────

class BusinessRequirement(Base):
    __tablename__ = "business_requirements"

    id = Column(Integer, primary_key=True, index=True)
    company_id = Column(Integer, ForeignKey("companies.id", ondelete="CASCADE"), nullable=False, index=True)
    product_opportunity = Column(Enum(ProductOpportunityEnum), nullable=False)
    requirement_text = Column(Text, nullable=False)
    recommended_product = Column(Enum(ProductOpportunityEnum), nullable=False)
    ai_reasoning = Column(Text, nullable=True)
    confidence = Column(Integer, default=75, nullable=False)  # 0-100
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)


# ─── Module 5: Decision Maker ─────────────────────────────────────────────────

class DecisionMaker(Base):
    __tablename__ = "decision_makers"

    id = Column(Integer, primary_key=True, index=True)
    company_id = Column(Integer, ForeignKey("companies.id", ondelete="CASCADE"), nullable=False, index=True)
    product_category = Column(Enum(ProductOpportunityEnum), nullable=False)
    name = Column(String, nullable=True)  # LLM-generated or discovered
    title = Column(String, nullable=False)
    department = Column(String, nullable=True)
    rank = Column(Integer, default=3, nullable=False)  # 1 = most influential
    reasoning = Column(Text, nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)

    # Linked contacts
    contacts = relationship("Contact", back_populates="decision_maker", cascade="all, delete-orphan")


# ─── Module 6: Contact ────────────────────────────────────────────────────────

class Contact(Base):
    __tablename__ = "contacts"

    id = Column(Integer, primary_key=True, index=True)
    company_id = Column(Integer, ForeignKey("companies.id", ondelete="CASCADE"), nullable=False, index=True)
    decision_maker_id = Column(Integer, ForeignKey("decision_makers.id", ondelete="SET NULL"), nullable=True, index=True)
    name = Column(String, nullable=False)
    designation = Column(String, nullable=True)
    department = Column(String, nullable=True)
    email_public = Column(String, nullable=True)
    phone_public = Column(String, nullable=True)
    linkedin_url = Column(String, nullable=True)
    source = Column(Enum(ContactSource), default=ContactSource.MANUAL, nullable=False)
    source_url = Column(String, nullable=True)
    verification_status = Column(
        Enum(VerificationStatus), default=VerificationStatus.UNVERIFIED, nullable=False
    )
    is_public_data = Column(Boolean, default=True, nullable=False)
    date_discovered = Column(DateTime, default=datetime.utcnow)
    created_at = Column(DateTime, default=datetime.utcnow)

    decision_maker = relationship("DecisionMaker", back_populates="contacts")

    @validates("is_public_data")
    def validate_public_data(self, key, value):
        if not value:
            raise ValueError("Contact must be public data only (is_public_data=True is mandatory).")
        return value

    @validates("email_public")
    def validate_email(self, key, email):
        if email:
            private_domains = ["gmail.com", "yahoo.com", "hotmail.com", "outlook.com",
                               "icloud.com", "protonmail.com", "rediffmail.com", "live.com"]
            domain = email.split("@")[-1].lower() if "@" in email else ""
            if domain in private_domains:
                raise ValueError(f"Private personal email '{email}' rejected. Only public business emails allowed.")
        return email


# ─── Module 7: Lead Qualification ────────────────────────────────────────────

class LeadQualification(Base):
    __tablename__ = "lead_qualifications"

    id = Column(Integer, primary_key=True, index=True)
    company_id = Column(Integer, ForeignKey("companies.id", ondelete="CASCADE"), nullable=False, unique=True, index=True)
    status = Column(Enum(QualificationStatus), nullable=False)
    reasoning = Column(Text, nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)


# ─── Module 8: Lead Score ─────────────────────────────────────────────────────

class LeadScore(Base):
    __tablename__ = "lead_scores"

    id = Column(Integer, primary_key=True, index=True)
    company_id = Column(Integer, ForeignKey("companies.id", ondelete="CASCADE"), nullable=False, unique=True, index=True)
    overall_score = Column(Integer, nullable=False)  # 0-100
    # JSON with 10 factors, each 0-100
    factors = Column(JSON, nullable=False, default=dict)
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)


# ─── Module 9: Product Recommendation ────────────────────────────────────────

class ProductRecommendation(Base):
    __tablename__ = "product_recommendations"

    id = Column(Integer, primary_key=True, index=True)
    company_id = Column(Integer, ForeignKey("companies.id", ondelete="CASCADE"), nullable=False, unique=True, index=True)
    recommended_product = Column(Enum(ProductOpportunityEnum), nullable=False)
    match_score = Column(Integer, nullable=False)  # 0-100
    reasoning = Column(Text, nullable=True)
    # JSON array: [{"product": "DMS", "match_score": 42, "why": "..."}]
    alternative_products = Column(JSON, nullable=True, default=list)
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
