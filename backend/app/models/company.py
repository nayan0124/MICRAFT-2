"""
Micraft Lead Intelligence Platform — Company SQLAlchemy Model

Composite indexes are aligned to the platform's primary query patterns
(Module 12 Smart Search, Module 13 Filters):
  - (product_opportunity, sales_stage, industry) — pipeline + product queries
  - (country, state, city) — location-based discovery
  - (lead_score_cached, lead_priority) — score/priority filtering
"""
import enum
from datetime import datetime
from sqlalchemy import (
    Column, Integer, String, Text, Float, DateTime,
    Enum, JSON, Index, ForeignKey
)
from sqlalchemy.orm import relationship
from app.core.database import Base


class ProductOpportunity(str, enum.Enum):
    # ── Primary products (original spec — required classification) ─────────────
    MES = "MES"                # Micraft MES — Manufacturing Execution System
    DMS = "DMS"                # DoxCraft DMS — Document Management System
    COURIER = "COURIER"        # CMS / Courier Aggregator — Courier Management
    MULTIPLE = "MULTIPLE"      # Company fits multiple primary products
    NOT_RELEVANT = "NOT_RELEVANT"
    PENDING = "PENDING"
    # ── Extended fit products (real Micraft catalog — secondary/additional fit) ─
    TMS = "TMS"                # Mate TMS — Transport & Fleet Management
    WMS = "WMS"                # Micraft WMS — Warehouse Management
    CAL = "CAL"                # PrecisionCAL — Calibration Management
    CRAFTMATE = "CRAFTMATE"    # CraftMate — Visitor & Gate Pass Management
    CRM = "CRM"                # Micraft CRM — Customer Relationship Management
    AI_BOT = "AI_BOT"          # Reptile AI Bot — AI Chatbot / Automation


class LeadPriority(str, enum.Enum):
    HOT = "HOT"
    WARM = "WARM"
    COLD = "COLD"
    NOT_RELEVANT = "NOT_RELEVANT"


class Company(Base):
    __tablename__ = "companies"

    # ── Primary Key ─────────────────────────────────────────────────────────
    id = Column(Integer, primary_key=True, index=True)

    # ── Module 10: Core Company Fields ───────────────────────────────────────
    lead_id = Column(String, nullable=True, index=True)          # Display ID (e.g. MC-0042)
    name = Column(String, index=True, nullable=False)
    industry = Column(String, index=True, nullable=False)
    sub_industry = Column(String, nullable=True)
    website = Column(String, nullable=True)
    description = Column(Text, nullable=True)
    business_type = Column(String, index=True, nullable=True)

    # ── Location Fields ──────────────────────────────────────────────────────
    country = Column(String, index=True, nullable=True)
    state = Column(String, nullable=True)
    city = Column(String, index=True, nullable=True)

    # ── Company Size ─────────────────────────────────────────────────────────
    size_range = Column(String, nullable=True)
    employee_count_approx = Column(Integer, nullable=True)

    # ── Data Provenance (Module 6 — mandatory for compliance) ─────────────
    source = Column(String, nullable=True)
    source_url = Column(String, nullable=True)
    date_collected = Column(DateTime, nullable=True)  # When company data was first collected

    # ── Raw / Extra Data ────────────────────────────────────────────────────
    raw_data = Column(JSON, nullable=True)

    # ── Extended Fit Tags (secondary Micraft products beyond primary classification) ─
    # JSON list of ProductOpportunity values, e.g. ["WMS", "TMS"]
    # Always separate from primary product_opportunity — never replaces it.
    extended_fit_tags = Column(JSON, nullable=True, default=list)

    # ── AI Classification (Module 3) ─────────────────────────────────────────
    product_opportunity = Column(
        Enum(ProductOpportunity),
        default=ProductOpportunity.PENDING,
        index=True,
        nullable=False
    )
    opportunity_confidence = Column(Float, default=0.0, nullable=False)

    # ── Sales Pipeline (Module 11) & Role Scoping ────────────────────────────
    sales_stage = Column(String, default="NEW_LEAD", index=True, nullable=False)
    sales_owner = Column(String, nullable=True)
    sales_owner_id = Column(Integer, ForeignKey("users.id", ondelete="SET NULL"), nullable=True, index=True)

    # ── Denormalized Score/Priority for fast index-based filtering ───────────
    # Kept in sync by the lead scoring engine whenever LeadScore/LeadQualification update.
    lead_score_cached = Column(Integer, default=0, nullable=False)
    lead_priority = Column(
        Enum(LeadPriority),
        default=LeadPriority.COLD,
        nullable=False
    )

    # ── Timestamps ──────────────────────────────────────────────────────────
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    # ── Relationships (for joinedload — eliminates N+1 in list_unified_leads) ─
    sales_owner_user = relationship(
        "User",
        foreign_keys=[sales_owner_id],
        lazy="select"
    )
    business_requirements = relationship(
        "BusinessRequirement",
        foreign_keys="BusinessRequirement.company_id",
        lazy="select",
        cascade="all, delete-orphan"
    )
    decision_makers = relationship(
        "DecisionMaker",
        foreign_keys="DecisionMaker.company_id",
        lazy="select",
        cascade="all, delete-orphan",
        order_by="DecisionMaker.rank"
    )
    contacts = relationship(
        "Contact",
        foreign_keys="Contact.company_id",
        lazy="select",
        cascade="all, delete-orphan"
    )
    lead_qualification = relationship(
        "LeadQualification",
        foreign_keys="LeadQualification.company_id",
        uselist=False,
        lazy="select",
        cascade="all, delete-orphan"
    )
    lead_score = relationship(
        "LeadScore",
        foreign_keys="LeadScore.company_id",
        uselist=False,
        lazy="select",
        cascade="all, delete-orphan"
    )
    product_recommendation = relationship(
        "ProductRecommendation",
        foreign_keys="ProductRecommendation.company_id",
        uselist=False,
        lazy="select",
        cascade="all, delete-orphan"
    )

    # ── Composite Indexes ────────────────────────────────────────────────────
    __table_args__ = (
        # Module 12/13: "Find high-priority Courier Management leads in India" + pipeline stage filtering
        Index("ix_company_opportunity_stage_industry",
              "product_opportunity", "sales_stage", "industry"),
        # Module 12/13: "Find automotive manufacturing companies in Pune"
        Index("ix_company_location",
              "country", "state", "city"),
        # Module 13: "Show all MES leads with a score above 80" + Hot/Warm/Cold filtering
        Index("ix_company_score_priority",
              "lead_score_cached", "lead_priority"),
    )
