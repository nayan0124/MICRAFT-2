import enum
from datetime import datetime
from sqlalchemy import (
    Column, Integer, String, Text, Float, DateTime,
    Enum, JSON, Boolean, ForeignKey, Index, event
)
from sqlalchemy.orm import relationship, validates
from app.core.database import Base


# ─── Enums ───────────────────────────────────────────────────────────────────

class ProductOpportunityEnum(str, enum.Enum):
    # ── Primary products (original spec — required classification) ─────────────
    MES = "MES"                # Micraft MES — Manufacturing Execution System
    DMS = "DMS"                # DoxCraft DMS — Document Management System
    COURIER = "COURIER"        # CMS / Courier Aggregator — Courier Management
    MULTIPLE = "MULTIPLE"      # Company fits multiple primary products
    NOT_RELEVANT = "NOT_RELEVANT"
    # ── Extended fit products (real Micraft catalog — secondary/additional fit) ─
    TMS = "TMS"                # Mate TMS — Transport & Fleet Management
    WMS = "WMS"                # Micraft WMS — Warehouse Management
    CAL = "CAL"                # PrecisionCAL — Calibration Management
    CRAFTMATE = "CRAFTMATE"    # CraftMate — Visitor & Gate Pass Management
    CRM = "CRM"                # Micraft CRM — Customer Relationship Management
    AI_BOT = "AI_BOT"          # Reptile AI Bot — AI Chatbot / Automation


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
    # ── Two-Part Auditable AI Reasoning (Section 3 of Go-Live spec) ────────────
    # NEVER collapse these two fields into one paragraph.
    # Sales reps need "why" at a glance; "how" is for verification before a call.
    ai_reasoning_why = Column(Text, nullable=True)
    # "Why this lead matters" — grounded in specific operational signals
    # e.g. "40,000 sq ft multi-line plant, Bajaj Auto customer, shop-floor tracking likely manual"
    ai_reasoning_source_trail = Column(Text, nullable=True)
    # "How we found it" — auditable provenance: source, URL, collection date
    # e.g. "Sourced via company About Us page, cross-referenced Chakan MIDC directory"
    confidence = Column(Integer, default=75, nullable=False)  # 0-100
    # Tracks whether this record was produced by the real LLM path or rule-based fallback.
    # "llm" = actual LLM API response. "rule_based" = deterministic template fallback.
    generation_method = Column(String, default="rule_based", nullable=False)
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)


# ─── Module 5: Decision Maker ─────────────────────────────────────────────────

class DecisionMaker(Base):
    __tablename__ = "decision_makers"

    id = Column(Integer, primary_key=True, index=True)
    company_id = Column(Integer, ForeignKey("companies.id", ondelete="CASCADE"), nullable=False, index=True)
    product_category = Column(Enum(ProductOpportunityEnum), nullable=False)
    name = Column(String, nullable=True)  # LLM-generated or discovered
    title = Column(String, nullable=False)  # Maps to decision_maker_designation in Module 5
    department = Column(String, nullable=True)
    rank = Column(Integer, default=3, nullable=False)  # 1 = most influential
    reasoning = Column(Text, nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)

    # Linked contacts
    contacts = relationship("Contact", back_populates="decision_maker", cascade="all, delete-orphan")

    # Module 5 query support: "Show Plant Heads of automotive companies in Maharashtra"
    __table_args__ = (
        Index("ix_decision_maker_title", "title"),
    )


# ─── Module 6: Contact ────────────────────────────────────────────────────────

class Contact(Base):
    """
    Module 6: Public contact data only.
    source_url and date_discovered are MANDATORY fields per Module 6 data compliance.
    Personal email domains are rejected at the ORM validation layer.
    """
    __tablename__ = "contacts"

    id = Column(Integer, primary_key=True, index=True)
    company_id = Column(Integer, ForeignKey("companies.id", ondelete="CASCADE"), nullable=False, index=True)
    decision_maker_id = Column(Integer, ForeignKey("decision_makers.id", ondelete="SET NULL"), nullable=True, index=True)
    name = Column(String, nullable=True)
    designation = Column(String, nullable=True)
    department = Column(String, nullable=True)
    email_public = Column(String, nullable=True)
    phone_public = Column(String, nullable=True)
    linkedin_url = Column(String, nullable=True)
    source = Column(Enum(ContactSource), default=ContactSource.MANUAL, nullable=False)
    # Module 6: source_url is MANDATORY — where was this contact data found publicly?
    source_url = Column(String, nullable=False)
    verification_status = Column(
        Enum(VerificationStatus), default=VerificationStatus.UNVERIFIED, nullable=False
    )
    is_public_data = Column(Boolean, default=True, nullable=False)
    # Module 6: date_discovered is MANDATORY — when was this data collected?
    date_discovered = Column(DateTime, default=datetime.utcnow, nullable=False)
    created_at = Column(DateTime, default=datetime.utcnow)

    decision_maker = relationship("DecisionMaker", back_populates="contacts")

    @validates("is_public_data")
    def validate_public_data(self, key, value):
        """Contact must be public data — private/scraped-without-consent data is rejected."""
        if not value:
            raise ValueError(
                "Contact must be public data only (is_public_data=True is mandatory per Module 6)."
            )
        return value

    @validates("email_public")
    def validate_email(self, key, email):
        """Reject personal consumer email domains — only business/professional emails allowed."""
        if email:
            private_domains = {
                "gmail.com", "yahoo.com", "hotmail.com", "outlook.com",
                "icloud.com", "protonmail.com", "rediffmail.com", "live.com",
                "aol.com", "mail.com", "zohomail.com", "yandex.com",
            }
            domain = email.split("@")[-1].lower() if "@" in email else ""
            if domain in private_domains:
                raise ValueError(
                    f"Personal email domain '{domain}' rejected. "
                    f"Only publicly listed business emails are permitted (Module 6 compliance)."
                )
        return email

    @validates("source_url")
    def validate_source_url(self, key, url):
        """source_url is mandatory — must record where the public data was sourced from."""
        if not url or not url.strip():
            raise ValueError(
                "source_url is required for every Contact record (Module 6 compliance). "
                "Provide the public URL where this contact information was found."
            )
        return url.strip()


# ─── Module 7: Lead Qualification ────────────────────────────────────────────

class LeadQualification(Base):
    __tablename__ = "lead_qualifications"

    id = Column(Integer, primary_key=True, index=True)
    company_id = Column(Integer, ForeignKey("companies.id", ondelete="CASCADE"), nullable=False, unique=True, index=True)
    status = Column(Enum(QualificationStatus), nullable=False)
    reasoning = Column(Text, nullable=True)
    # ── Two-Part Auditable AI Reasoning (Section 3 of Go-Live spec) ────────────
    # NEVER collapse these into one block. Split display in frontend always.
    ai_reasoning_why = Column(Text, nullable=True)
    # "Why this lead matters" — specific signals mapped to real Micraft product capabilities
    ai_reasoning_source_trail = Column(Text, nullable=True)
    # "How we found it" — literal, auditable source trail with URL + collection date
    # "llm" = actual LLM API response. "rule_based" = deterministic fallback.
    generation_method = Column(String, default="rule_based", nullable=False)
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
    # "llm" = actual LLM API response. "rule_based" = deterministic fallback.
    generation_method = Column(String, default="rule_based", nullable=False)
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
    # "llm" = actual LLM API response. "rule_based" = deterministic fallback.
    generation_method = Column(String, default="rule_based", nullable=False)
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
