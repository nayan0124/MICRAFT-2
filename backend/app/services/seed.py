from typing import List, Dict, Any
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

def generate_expanded_companies() -> List[Dict[str, Any]]:
    companies = list(SAMPLE_COMPANIES)
    
    # Target 350+ companies total
    locations = [
        ("Detroit", "Michigan", "United States"),
        ("Pune", "Maharashtra", "India"),
        ("Chicago", "Illinois", "United States"),
        ("Stuttgart", "Baden-Württemberg", "Germany"),
        ("Munich", "Bavaria", "Germany"),
        ("Ahmedabad", "Gujarat", "India"),
        ("Cleveland", "Ohio", "United States"),
        ("Bangalore", "Karnataka", "India"),
        ("Houston", "Texas", "United States"),
        ("Tokyo", "Kanto", "Japan"),
        ("London", "Greater London", "United Kingdom"),
        ("Austin", "Texas", "United States"),
        ("Singapore", "Central", "Singapore"),
        ("Toronto", "Ontario", "Canada"),
        ("Seattle", "Washington", "United States"),
    ]

    # MES Templates (Manufacturing Execution Systems)
    mes_prefixes = ["Apex", "Titan", "Vanguard", "Precision", "Nexus", "Matrix", "Krypton", "Sterling", "Quantum", "Hyperion", "Ironclad", "Omni"]
    mes_suffixes = ["Dynamics", "Manufacturing", "Industries", "Technologies", "Precision Works", "Fabrication", "Foundry", "Robotics", "Systems"]
    mes_sub = ["Automotive Components", "CNC Machining", "Heavy Industrial Equipment", "Aerospace Parts", "Semiconductor Wafer Fab", "Specialty Polymers", "Textile Weaving"]

    for i in range(120):
        p = mes_prefixes[i % len(mes_prefixes)]
        s = mes_suffixes[(i // len(mes_prefixes)) % len(mes_suffixes)]
        loc = locations[i % len(locations)]
        sub = mes_sub[i % len(mes_sub)]
        name = f"{p} {s} {i+101}"
        companies.append({
            "name": name,
            "industry": "Industrial Manufacturing",
            "sub_industry": sub,
            "website": f"https://{p.lower()}{s.lower()}{i+101}.example.com",
            "description": f"Tier-1 manufacturing facility operating active plant shop-floor production lines, CNC machining, automated SCADA sensors, and quality dispatch in {loc[0]}.",
            "business_type": "Manufacturer",
            "country": loc[2],
            "state": loc[1],
            "city": loc[0],
            "size_range": "200-500" if i % 2 == 0 else "500-1000",
            "employee_count_approx": 150 + (i * 7),
            "source": "Public Industrial Registry",
            "source_url": f"https://registry.example.com/co/{p.lower()}-{i+101}",
            "raw_data": {"plant_count": (i % 4) + 1, "scada_ready": True}
        })

    # DMS Templates (Document Management Systems)
    dms_prefixes = ["Lexington", "Vanguard", "Summit", "Apex", "Beacon", "Pinnacle", "Veritas", "Horizon", "Clarity", "Benchmark", "Prudential"]
    dms_suffixes = ["Legal", "Compliance & Audit", "Tax Advisory", "Governance Group", "Corporate Law", "Financial Vault", "DocuConsult"]
    dms_sub = ["Corporate Litigation", "M&A Regulatory Filings", "Tax Compliance", "Healthcare HIPAA Records", "Audit Advisory"]

    for i in range(120):
        p = dms_prefixes[i % len(dms_prefixes)]
        s = dms_suffixes[(i // len(dms_prefixes)) % len(dms_suffixes)]
        loc = locations[(i + 3) % len(locations)]
        sub = dms_sub[i % len(dms_sub)]
        name = f"{p} {s} {i+201}"
        companies.append({
            "name": name,
            "industry": "Legal & Financial Services",
            "sub_industry": sub,
            "website": f"https://{p.lower()}{s.lower()}{i+201}.example.com",
            "description": f"Corporate advisory firm processing high volumes of confidential client contracts, audit working papers, and regulatory compliance filings in {loc[0]}.",
            "business_type": "Professional Services",
            "country": loc[2],
            "state": loc[1],
            "city": loc[0],
            "size_range": "100-200" if i % 2 == 0 else "200-500",
            "employee_count_approx": 80 + (i * 5),
            "source": "Legal Bar Directory",
            "source_url": f"https://registry.example.com/co/{p.lower()}-{i+201}",
            "raw_data": {"annual_contracts": 25000 + (i * 500)}
        })

    # Courier Templates (Courier Management Software)
    courier_prefixes = ["Velocity", "Swift", "FleetNet", "Metro", "Express", "RoutePro", "CarrierX", "LogiFleet", "RapidParcel", "UrbanDispatch"]
    courier_suffixes = ["Express", "Logistics", "Courier Services", "Parcel Transport", "Fleet Operators", "Cargo Lines", "Delivery Express"]
    courier_sub = ["Last-Mile Parcel Delivery", "Same-Day Courier Dispatch", "Intercity Freight Fleet", "Cold Chain Logistics"]

    for i in range(120):
        p = courier_prefixes[i % len(courier_prefixes)]
        s = courier_suffixes[(i // len(courier_prefixes)) % len(courier_suffixes)]
        loc = locations[(i + 6) % len(locations)]
        sub = courier_sub[i % len(courier_sub)]
        name = f"{p} {s} {i+301}"
        companies.append({
            "name": name,
            "industry": "Courier & Logistics",
            "sub_industry": sub,
            "website": f"https://{p.lower()}{s.lower()}{i+301}.example.com",
            "description": f"Logistics courier operator managing a fleet of delivery vans, automated driver dispatching, GPS route tracking, and parcel ETAs in {loc[0]}.",
            "business_type": "Logistics Operator",
            "country": loc[2],
            "state": loc[1],
            "city": loc[0],
            "size_range": "50-200" if i % 2 == 0 else "200-500",
            "employee_count_approx": 60 + (i * 6),
            "source": "Logistics Public Portal",
            "source_url": f"https://registry.example.com/co/{p.lower()}-{i+301}",
            "raw_data": {"fleet_vans": 40 + (i * 2)}
        })

    return companies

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

    admin_solutions = db.query(User).filter(User.email == "admin@micraft.solutions").first()
    if not admin_solutions:
        admin_sol = User(
            email="admin@micraft.solutions",
            hashed_password=get_password_hash("Micraft2026!Admin"),
            full_name="Platform Admin",
            role=UserRole.ADMIN
        )
        db.add(admin_sol)

    sales_solutions = db.query(User).filter(User.email == "sales@micraft.solutions").first()
    if not sales_solutions:
        sales_sol = User(
            email="sales@micraft.solutions",
            hashed_password=get_password_hash("Micraft2026!Sales"),
            full_name="Alex Vance",
            role=UserRole.SALES_OWNER
        )
        db.add(sales_sol)

    sarah_sales = db.query(User).filter(User.email == "sarah.sales@micraft.solutions").first()
    if not sarah_sales:
        sarah = User(
            email="sarah.sales@micraft.solutions",
            hashed_password=get_password_hash("Micraft2026!Sales"),
            full_name="Sarah Chen",
            role=UserRole.SALES_OWNER
        )
        db.add(sarah)

    db.commit()

    # Re-fetch users for assignment
    alex = db.query(User).filter(User.email == "sales@micraft.solutions").first() or db.query(User).filter(User.email == "sales@micraft.sol").first()
    sarah = db.query(User).filter(User.email == "sarah.sales@micraft.solutions").first()

    # Seed sample companies if count is less than 300
    existing_count = db.query(Company).count()
    if existing_count < 300:
        all_companies = generate_expanded_companies()
        inserted_names = set(c.name.lower().strip() for c in db.query(Company.name).all())

        for idx, comp_data in enumerate(all_companies):
            clean_name = comp_data["name"].lower().strip()
            # De-duplication check before insert
            if clean_name in inserted_names:
                continue
            inserted_names.add(clean_name)

            company = Company(**comp_data)
            opp, conf, _, _ = classifier_service.classify_company(company)
            company.product_opportunity = opp
            company.opportunity_confidence = conf

            # Distribute ownership: 45% Alex, 40% Sarah, 15% Unassigned
            if idx % 10 in [0, 1, 2, 3] and alex:
                company.sales_owner_id = alex.id
                company.sales_owner = alex.full_name
            elif idx % 10 in [4, 5, 6, 7] and sarah:
                company.sales_owner_id = sarah.id
                company.sales_owner = sarah.full_name
            else:
                company.sales_owner_id = None
                company.sales_owner = None

            db.add(company)
        db.commit()
    else:
        # If companies already exist, ensure unassigned ones have consistent owner IDs
        unassigned_companies = db.query(Company).filter(Company.sales_owner_id == None).all()
        for idx, comp in enumerate(unassigned_companies):
            if idx % 10 in [0, 1, 2, 3] and alex:
                comp.sales_owner_id = alex.id
                comp.sales_owner = alex.full_name
            elif idx % 10 in [4, 5, 6, 7] and sarah:
                comp.sales_owner_id = sarah.id
                comp.sales_owner = sarah.full_name
        db.commit()
