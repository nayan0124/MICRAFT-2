from sqlalchemy.orm import Session
from app.models.user import User, UserRole
from app.models.company import Company, ProductOpportunity
from app.core.security import get_password_hash
from app.services.opportunity_classifier import classifier_service

SAMPLE_COMPANIES = [
    {
        "name": "Apex Precision Dynamics",
        "industry": "Industrial Manufacturing",
        "sub_industry": "Automotive Components",
        "website": "https://apexprecision.example.com",
        "description": "Tier-1 automotive component manufacturer operating 4 smart factory plants, CNC machining, automated assembly lines, and shop floor quality control.",
        "business_type": "Manufacturer",
        "country": "United States",
        "state": "Michigan",
        "city": "Detroit",
        "size_range": "500-1000",
        "employee_count_approx": 750,
        "source": "Public Industrial Registry",
        "source_url": "https://registry.example.com/co/apex-precision",
        "raw_data": {"plant_count": 4, "certifications": ["ISO 9001", "IATF 16949"], "machinery": "CNC, Robotic Arms"}
    },
    {
        "name": "Vanguard Legal & Compliance",
        "industry": "Legal Services",
        "sub_industry": "Corporate Litigation & Compliance",
        "website": "https://vanguardlegal.example.com",
        "description": "Full-service corporate law firm specializing in merger contracts, tax compliance, regulatory audit filings, and high-volume legal document archiving.",
        "business_type": "Law Firm",
        "country": "United States",
        "state": "New York",
        "city": "New York",
        "size_range": "200-500",
        "employee_count_approx": 340,
        "source": "Legal Bar Directory",
        "source_url": "https://registry.example.com/co/vanguard-legal",
        "raw_data": {"practice_areas": ["M&A", "Tax", "Regulatory Compliance"], "annual_filings": 45000}
    },
    {
        "name": "Velocity Express Logistics",
        "industry": "Transportation & Logistics",
        "sub_industry": "Last-Mile Courier & Parcel Delivery",
        "website": "https://velocityexpress.example.com",
        "description": "Fast-growing regional courier operator managing a fleet of 250 delivery vans, automated dispatch centers, last-mile parcel tracking, and freight routing.",
        "business_type": "Logistics Operator",
        "country": "United States",
        "state": "Illinois",
        "city": "Chicago",
        "size_range": "200-500",
        "employee_count_approx": 420,
        "source": "Logistics Public Portal",
        "source_url": "https://registry.example.com/co/velocity-express",
        "raw_data": {"fleet_size": 250, "hubs": ["Chicago", "Peoria", "Rockford"], "daily_deliveries": 35000}
    },
    {
        "name": "OmniCorp Industrial & Freight",
        "industry": "Conglomerate Manufacturing",
        "sub_industry": "Heavy Machinery & Fleet Services",
        "website": "https://omnicorp.example.com",
        "description": "Industrial conglomerate operating heavy machinery assembly plants while running an internal logistics delivery fleet and compliance document archive.",
        "business_type": "Enterprise Conglomerate",
        "country": "United States",
        "state": "Ohio",
        "city": "Cleveland",
        "size_range": "1000-5000",
        "employee_count_approx": 2400,
        "source": "SEC Public Filings",
        "source_url": "https://registry.example.com/co/omnicorp",
        "raw_data": {"divisions": ["Machinery Assembly", "Fleet Logistics", "Corporate Compliance"]}
    },
    {
        "name": "Aura Textile Mills",
        "industry": "Textile Manufacturing",
        "sub_industry": "Garment Fabrication",
        "website": "https://auratextiles.example.com",
        "description": "High-volume fabric and garment production plant with spinning mills, dyeing operations, and shop floor batch tracking requirements.",
        "business_type": "Manufacturer",
        "country": "India",
        "state": "Gujarat",
        "city": "Ahmedabad",
        "size_range": "500-1000",
        "employee_count_approx": 850,
        "source": "Export Promotion Council",
        "source_url": "https://registry.example.com/co/aura-textiles",
        "raw_data": {"looms": 120, "export_markets": ["EU", "USA"]}
    },
    {
        "name": "Sterling Financial Audit Corp",
        "industry": "Financial Services",
        "sub_industry": "Accounting & Tax Advisory",
        "website": "https://sterlingaudit.example.com",
        "description": "Premier financial auditing consultancy managing confidential client records, tax returns, compliance files, and audit working papers.",
        "business_type": "Accounting Firm",
        "country": "United Kingdom",
        "state": "Greater London",
        "city": "London",
        "size_range": "100-200",
        "employee_count_approx": 160,
        "source": "UK Companies House",
        "source_url": "https://registry.example.com/co/sterling-audit",
        "raw_data": {"audit_clients": 600, "compliance_standard": "ISO 27001"}
    },
    {
        "name": "SwiftParcel Transporters",
        "industry": "Courier & Dispatch",
        "sub_industry": "Same-Day City Delivery",
        "website": "https://swiftparcel.example.com",
        "description": "Intra-city express courier service providing real-time driver dispatch, route optimization, and electronic proof of delivery for e-commerce.",
        "business_type": "Courier Operator",
        "country": "United States",
        "state": "Texas",
        "city": "Austin",
        "size_range": "50-200",
        "employee_count_approx": 120,
        "source": "State Business Registry",
        "source_url": "https://registry.example.com/co/swiftparcel",
        "raw_data": {"vehicles": 65, "active_routes": 45}
    },
    {
        "name": "Titanium Chemical Processing",
        "industry": "Chemical Manufacturing",
        "sub_industry": "Specialty Polymers",
        "website": "https://titaniumchem.example.com",
        "description": "Process manufacturing plant producing specialty polymers with SCADA sensor integrations, reactor temperature controls, and quality assurance.",
        "business_type": "Chemical Manufacturer",
        "country": "Germany",
        "state": "Bavaria",
        "city": "Munich",
        "size_range": "200-500",
        "employee_count_approx": 310,
        "source": "EU Chemical Directory",
        "source_url": "https://registry.example.com/co/titanium-chem",
        "raw_data": {"reactors": 12, "batch_tracking": "Mandatory"}
    },
    {
        "name": "Nexus Healthcare Records",
        "industry": "Healthcare Advisory",
        "sub_industry": "Medical Records Compliance",
        "website": "https://nexushealthrec.example.com",
        "description": "Healthcare administrative advisory assisting hospitals with HIPAA compliance, patient record archiving, and document workflow automation.",
        "business_type": "Healthcare Consultant",
        "country": "United States",
        "state": "California",
        "city": "San Francisco",
        "size_range": "50-200",
        "employee_count_approx": 95,
        "source": "Healthcare Provider Index",
        "source_url": "https://registry.example.com/co/nexus-health",
        "raw_data": {"hipaa_certified": True, "hospital_networks": 18}
    },
    {
        "name": "Global Cargo & Dispatch Lines",
        "industry": "Transportation",
        "sub_industry": "Freight Forwarding & Fleet",
        "website": "https://globalcargolines.example.com",
        "description": "International cargo carrier managing cross-border truck fleets, customs clearance documentation, and multi-modal shipment dispatch.",
        "business_type": "Freight Operator",
        "country": "Netherlands",
        "state": "South Holland",
        "city": "Rotterdam",
        "size_range": "500-1000",
        "employee_count_approx": 680,
        "source": "Port Registry Rotterdam",
        "source_url": "https://registry.example.com/co/global-cargo",
        "raw_data": {"truck_fleet": 300, "containers_monthly": 12000}
    },
    {
        "name": "Artisan Bakery Boutique",
        "industry": "Food & Beverage",
        "sub_industry": "Retail Bakery",
        "website": "https://artisanbakery.example.com",
        "description": "Family-owned local sourdough bakery and cafe serving fresh pastries and artisanal coffee in downtown district.",
        "business_type": "Local Retail",
        "country": "United States",
        "state": "Oregon",
        "city": "Portland",
        "size_range": "1-10",
        "employee_count_approx": 8,
        "source": "City Business Licenses",
        "source_url": "https://registry.example.com/co/artisan-bakery",
        "raw_data": {"locations": 1, "seating_capacity": 24}
    }
]

def seed_db(db: Session):
    # Seed default users if not present
    admin_user = db.query(User).filter(User.email == "admin@micraft.sol").first()
    if not admin_user:
        admin = User(
            email="admin@micraft.sol",
            hashed_password=get_password_hash("Micraft2026!Admin"),
            full_name="Platform Admin",
            role=UserRole.ADMIN
        )
        db.add(admin)

    sales_user = db.query(User).filter(User.email == "sales@micraft.sol").first()
    if not sales_user:
        sales = User(
            email="sales@micraft.sol",
            hashed_password=get_password_hash("Micraft2026!Sales"),
            full_name="Alex Vance (Sales Owner)",
            role=UserRole.SALES_OWNER
        )
        db.add(sales)

    db.commit()

    # Seed sample companies if empty or updating
    existing_count = db.query(Company).count()
    if existing_count == 0:
        for comp_data in SAMPLE_COMPANIES:
            company = Company(**comp_data)
            # Run classifier on creation to set initial product opportunity & confidence
            opp, conf, _, _ = classifier_service.classify_company(company)
            company.product_opportunity = opp
            company.opportunity_confidence = conf
            db.add(company)
        db.commit()
