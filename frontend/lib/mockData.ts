export type ProductType = "MES" | "DMS" | "COURIER" | "MULTIPLE" | "NOT_RELEVANT";
export type LeadPriority = "Hot" | "Warm" | "Cold" | "Not Relevant";
export type VerificationStatus = "Verified" | "Unverified" | "Needs Review";
export type PipelineStage =
  | "New Lead"
  | "Contacted"
  | "Connected"
  | "Requirement Identified"
  | "Demo Scheduled"
  | "Proposal Shared"
  | "Negotiation"
  | "Won"
  | "Lost";

export interface DecisionMaker {
  id: string;
  name: string;
  role: string;
  department: string;
  email: string;
  phone: string;
  linkedin: string;
  source: string;
  status: VerificationStatus;
}

export interface ActivityItem {
  id: string;
  type: "call" | "email" | "meeting" | "ai_insight" | "note";
  title: string;
  description: string;
  timestamp: string;
  author: string;
}

export interface CompanyLead {
  id: string;
  name: string;
  logoUrl?: string;
  industry: string;
  subIndustry?: string;
  description?: string;
  website: string;
  location: string; // e.g. "Pune, Maharashtra, India"
  city: string;
  state: string;
  country: string;
  companySize: string; // e.g. "500-1000"
  employeeCount: number;
  businessType: string; // e.g. "Automotive Manufacturer"
  productFit: ProductType;
  productConfidence: number; // 0.0 to 1.0
  leadScore: number; // 0 to 100
  priority: LeadPriority;
  salesStage: PipelineStage;
  salesOwner: {
    name: string;
    avatar: string;
    email: string;
  };
  decisionMakers: DecisionMaker[];
  activities: ActivityItem[];
  notes: string[];
  lastActivity: string;
  nextFollowUp: string;
  sourceQuality: "High" | "Medium" | "Verified Public";
  sourceUrl: string;
  sourceName: string;
  
  // AI Qualification details
  aiQualification: {
    recommendedProduct: ProductType;
    matchPercentage: number;
    potentialRequirement: string;
    generatedReason: string;
    supportingSignals: string[];
    recommendedRoles: string[];
  };
}

export const INITIAL_COMPANIES: CompanyLead[] = [
  {
    id: "lead-1",
    name: "Apex Precision Dynamics",
    logoUrl: "/logo.png",
    industry: "Automotive & Industrial",
    subIndustry: "Precision Machining",
    website: "https://apexprecision.example.com",
    location: "Pune, Maharashtra, India",
    city: "Pune",
    state: "Maharashtra",
    country: "India",
    companySize: "500-1000",
    employeeCount: 750,
    businessType: "Tier-1 Auto Parts Manufacturer",
    productFit: "MES",
    productConfidence: 0.98,
    leadScore: 94,
    priority: "Hot",
    salesStage: "Requirement Identified",
    salesOwner: {
      name: "Alex Vance",
      avatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80",
      email: "alex@micraft.sol",
    },
    decisionMakers: [
      {
        id: "dm-1",
        name: "Rajesh Kumar",
        role: "VP of Manufacturing & Plant Operations",
        department: "Operations",
        email: "rajesh.kumar@apexprecision.example.com",
        phone: "+91 98230 44112",
        linkedin: "https://linkedin.com/in/rajeshkumar-auto",
        source: "Public Corporate Portal",
        status: "Verified",
      },
      {
        id: "dm-2",
        name: "Priya Sharma",
        role: "Quality Assurance Lead",
        department: "Quality",
        email: "p.sharma@apexprecision.example.com",
        phone: "+91 98230 44119",
        linkedin: "https://linkedin.com/in/priya-sharma-qa",
        source: "Industrial Registry",
        status: "Verified",
      },
    ],
    activities: [
      {
        id: "act-1",
        type: "meeting",
        title: "Initial MES Requirement Discovery",
        description: "Met with Rajesh Kumar. Confirmed 4 shop-floor CNC lines need automated OEE tracking.",
        timestamp: "2 hours ago",
        author: "Alex Vance",
      },
      {
        id: "act-2",
        type: "ai_insight",
        title: "AI Opportunity Alert",
        description: "Detected expansion signals: New 50,000 sq ft manufacturing plant opened in Chakan Pune.",
        timestamp: "1 day ago",
        author: "Micraft AI Engine",
      },
    ],
    notes: [
      "Client is evaluating legacy MES vs modern cloud-hybrid solution. Budget approved for Q3.",
    ],
    lastActivity: "2 hours ago",
    nextFollowUp: "Tomorrow, 10:00 AM",
    sourceQuality: "High",
    sourceUrl: "https://registry.example.com/co/apex-precision",
    sourceName: "India Industrial Directory",
    aiQualification: {
      recommendedProduct: "MES",
      matchPercentage: 98,
      potentialRequirement: "Shop Floor Batch Tracking & Automated OEE Monitoring across 4 CNC Lines.",
      generatedReason: "Plant operates 4 multi-shift factories with high scrap rate signals and ISO 9001 compliance mandates.",
      supportingSignals: ["CNC Machining Lines", "ISO 9001 Quality Audit", "Chakan Industrial Zone Expansion"],
      recommendedRoles: ["Plant Head", "VP Manufacturing", "Director of Quality"],
    },
  },
  {
    id: "lead-2",
    name: "Vanguard Legal & Compliance",
    logoUrl: "/logo.png",
    industry: "Legal & Corporate Services",
    subIndustry: "Corporate Litigation",
    website: "https://vanguardlegal.example.com",
    location: "Mumbai, Maharashtra, India",
    city: "Mumbai",
    state: "Maharashtra",
    country: "India",
    companySize: "200-500",
    employeeCount: 340,
    businessType: "Enterprise Law Firm",
    productFit: "DMS",
    productConfidence: 0.96,
    leadScore: 88,
    priority: "Hot",
    salesStage: "Demo Scheduled",
    salesOwner: {
      name: "Sophia Chen",
      avatar: "https://images.unsplash.com/photo-1517841905240-472988babdf9?w=150&auto=format&fit=crop&q=80",
      email: "sophia@micraft.sol",
    },
    decisionMakers: [
      {
        id: "dm-3",
        name: "Vikram Mehta",
        role: "Chief Compliance Officer & Partner",
        department: "Legal Counsel",
        email: "v.mehta@vanguardlegal.example.com",
        phone: "+91 99201 88320",
        linkedin: "https://linkedin.com/in/vikram-mehta-law",
        source: "Bar Association Registry",
        status: "Verified",
      },
    ],
    activities: [
      {
        id: "act-3",
        type: "call",
        title: "Demo Confirmation Call",
        description: "Scheduled live DMS demonstration for 12 senior partners next Tuesday.",
        timestamp: "Yesterday",
        author: "Sophia Chen",
      },
    ],
    notes: ["Handling over 40,000 regulatory contracts per year. Needs strict OCR search and RBAC permissions."],
    lastActivity: "Yesterday",
    nextFollowUp: "Next Tuesday, 2:30 PM",
    sourceQuality: "High",
    sourceUrl: "https://registry.example.com/co/vanguard-legal",
    sourceName: "Legal Bar Registry",
    aiQualification: {
      recommendedProduct: "DMS",
      matchPercentage: 96,
      potentialRequirement: "Enterprise Contract Lifecycle & Automated OCR Document Archiving.",
      generatedReason: "High-volume litigation firm with over 45,000 annual regulatory filings requiring ISO 27001 audit trails.",
      supportingSignals: ["M&A Practice", "High Contract Volume", "ISO 27001 Security Standard"],
      recommendedRoles: ["Managing Partner", "Chief Compliance Officer", "Head of IT"],
    },
  },
  {
    id: "lead-3",
    name: "Velocity Express Logistics",
    logoUrl: "/logo.png",
    industry: "Transportation & Freight",
    subIndustry: "Last-Mile Delivery",
    website: "https://velocityexpress.example.com",
    location: "Bengaluru, Karnataka, India",
    city: "Bengaluru",
    state: "Karnataka",
    country: "India",
    companySize: "200-500",
    employeeCount: 420,
    businessType: "Courier & Fleet Operator",
    productFit: "COURIER",
    productConfidence: 0.97,
    leadScore: 91,
    priority: "Hot",
    salesStage: "Proposal Shared",
    salesOwner: {
      name: "Alex Vance",
      avatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80",
      email: "alex@micraft.sol",
    },
    decisionMakers: [
      {
        id: "dm-4",
        name: "Arun Nair",
        role: "Director of Dispatch & Fleet Logistics",
        department: "Logistics",
        email: "arun.nair@velocityexpress.example.com",
        phone: "+91 98450 11209",
        linkedin: "https://linkedin.com/in/arun-nair-fleet",
        source: "Logistics Public Portal",
        status: "Verified",
      },
    ],
    activities: [
      {
        id: "act-4",
        type: "email",
        title: "Proposal Sent",
        description: "Sent commercial proposal for 250-van fleet dispatch optimization license.",
        timestamp: "3 days ago",
        author: "Alex Vance",
      },
    ],
    notes: ["Operates 250 delivery vans across South India. Looking to reduce fuel costs by 15% with AI routing."],
    lastActivity: "3 days ago",
    nextFollowUp: "Friday, 11:00 AM",
    sourceQuality: "High",
    sourceUrl: "https://registry.example.com/co/velocity-express",
    sourceName: "Logistics Registry",
    aiQualification: {
      recommendedProduct: "COURIER",
      matchPercentage: 97,
      potentialRequirement: "Real-time Driver Dispatch, AI Route Optimization & Dynamic Delivery ETA.",
      generatedReason: "Manages 250 active delivery vehicles handling 35,000 daily intra-city parcels.",
      supportingSignals: ["250 Active Vans", "35k Daily Parcels", "Last-Mile E-Commerce Fulfillment"],
      recommendedRoles: ["Director of Logistics", "Fleet Manager", "VP Operations"],
    },
  },
  {
    id: "lead-4",
    name: "OmniCorp Industrial Conglomerate",
    logoUrl: "/logo.png",
    industry: "Industrial Conglomerate",
    subIndustry: "Heavy Machinery & Logistics",
    website: "https://omnicorp.example.com",
    location: "Ahmedabad, Gujarat, India",
    city: "Ahmedabad",
    state: "Gujarat",
    country: "India",
    companySize: "1000-5000",
    employeeCount: 2400,
    businessType: "Multi-Division Enterprise",
    productFit: "MULTIPLE",
    productConfidence: 0.95,
    leadScore: 96,
    priority: "Hot",
    salesStage: "Negotiation",
    salesOwner: {
      name: "Alex Vance",
      avatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80",
      email: "alex@micraft.sol",
    },
    decisionMakers: [
      {
        id: "dm-5",
        name: "Devendra Patel",
        role: "Group Chief Operating Officer",
        department: "Executive Leadership",
        email: "d.patel@omnicorp.example.com",
        phone: "+91 97240 55110",
        linkedin: "https://linkedin.com/in/devendra-patel-coo",
        source: "SEC Public Filings",
        status: "Verified",
      },
    ],
    activities: [
      {
        id: "act-5",
        type: "meeting",
        title: "Executive Contract Negotiation",
        description: "Discussed multi-suite enterprise agreement covering MES for 3 factories and Courier for 100 trucks.",
        timestamp: "4 hours ago",
        author: "Alex Vance",
      },
    ],
    notes: ["Dual MES and Courier software bundle requested. Legal team reviewing master services agreement."],
    lastActivity: "4 hours ago",
    nextFollowUp: "Tomorrow, 4:00 PM",
    sourceQuality: "High",
    sourceUrl: "https://registry.example.com/co/omnicorp",
    sourceName: "Corporate Public Filings",
    aiQualification: {
      recommendedProduct: "MULTIPLE",
      matchPercentage: 95,
      potentialRequirement: "Enterprise Bundle: MES for Heavy Machinery Assembly + Courier Mgmt for Logistics Fleet.",
      generatedReason: "Enterprise conglomerate operating both 3 heavy machinery assembly plants and a 120-truck logistics network.",
      supportingSignals: ["Assembly Plants", "Logistics Network", "ISO 14001 Certification"],
      recommendedRoles: ["Group COO", "Head of IT", "VP Supply Chain"],
    },
  },
  {
    id: "lead-5",
    name: "Aura Textile Mills",
    logoUrl: "/logo.png",
    industry: "Textiles & Apparel",
    subIndustry: "Fabric Manufacturing",
    website: "https://auratextiles.example.com",
    location: "Surat, Gujarat, India",
    city: "Surat",
    state: "Gujarat",
    country: "India",
    companySize: "500-1000",
    employeeCount: 850,
    businessType: "Garment Fabricator",
    productFit: "MES",
    productConfidence: 0.94,
    leadScore: 82,
    priority: "Warm",
    salesStage: "Connected",
    salesOwner: {
      name: "Sophia Chen",
      avatar: "https://images.unsplash.com/photo-1517841905240-472988babdf9?w=150&auto=format&fit=crop&q=80",
      email: "sophia@micraft.sol",
    },
    decisionMakers: [
      {
        id: "dm-6",
        name: "Manish Shah",
        role: "General Manager - Dyeing & Weaving Operations",
        department: "Production",
        email: "m.shah@auratextiles.example.com",
        phone: "+91 98251 33400",
        linkedin: "https://linkedin.com/in/manish-shah-textile",
        source: "Textile Export Directory",
        status: "Needs Review",
      },
    ],
    activities: [
      {
        id: "act-6",
        type: "call",
        title: "Introductory Discovery Call",
        description: "Discussed loom downtime tracking and fabric defect reduction goals.",
        timestamp: "2 days ago",
        author: "Sophia Chen",
      },
    ],
    notes: ["Needs batch dyeing traceability and real-time loom monitoring across 120 weaving looms."],
    lastActivity: "2 days ago",
    nextFollowUp: "Monday, 11:30 AM",
    sourceQuality: "Medium",
    sourceUrl: "https://registry.example.com/co/aura-textiles",
    sourceName: "Surat Textile Export Directory",
    aiQualification: {
      recommendedProduct: "MES",
      matchPercentage: 94,
      potentialRequirement: "Loom Batch Tracking & Automated Dyeing Quality Inspection.",
      generatedReason: "Operates 120 automated weaving looms producing 200,000 meters of fabric daily.",
      supportingSignals: ["120 Weaving Looms", "Export Markets (US/EU)", "Batch Dyeing"],
      recommendedRoles: ["General Manager Production", "Textile Mill Operations Manager"],
    },
  },
  {
    id: "lead-6",
    name: "Sterling Financial Audit Corp",
    logoUrl: "/logo.png",
    industry: "Financial & Tax Services",
    subIndustry: "Audit & Advisory",
    website: "https://sterlingaudit.example.com",
    location: "London, Greater London, UK",
    city: "London",
    state: "Greater London",
    country: "United Kingdom",
    companySize: "100-200",
    employeeCount: 160,
    businessType: "Accounting Consultancy",
    productFit: "DMS",
    productConfidence: 0.92,
    leadScore: 78,
    priority: "Warm",
    salesStage: "New Lead",
    salesOwner: {
      name: "Alex Vance",
      avatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80",
      email: "alex@micraft.sol",
    },
    decisionMakers: [
      {
        id: "dm-7",
        name: "David Sterling",
        role: "Managing Partner",
        department: "Executive",
        email: "david@sterlingaudit.example.com",
        phone: "+44 20 7946 0912",
        linkedin: "https://linkedin.com/in/david-sterling-audit",
        source: "UK Companies House",
        status: "Verified",
      },
    ],
    activities: [
      {
        id: "act-7",
        type: "ai_insight",
        title: "Discovered New Lead",
        description: "Public directory scan identified 600 audit client records needing secure document workflow.",
        timestamp: "3 days ago",
        author: "Micraft AI Engine",
      },
    ],
    notes: ["Manages confidential corporate tax records. Strict GDPR and ISO 27001 requirements."],
    lastActivity: "3 days ago",
    nextFollowUp: "Thursday, 3:00 PM",
    sourceQuality: "High",
    sourceUrl: "https://registry.example.com/co/sterling-audit",
    sourceName: "UK Companies House Registry",
    aiQualification: {
      recommendedProduct: "DMS",
      matchPercentage: 92,
      potentialRequirement: "GDPR-Compliant Audit Working Paper Repository & Client Document Portal.",
      generatedReason: "600 corporate audit clients requiring multi-factor encryption and immutable version control.",
      supportingSignals: ["GDPR Mandate", "ISO 27001 Certified", "Audit Working Papers"],
      recommendedRoles: ["Managing Partner", "Chief Risk Officer", "Head of IT Compliance"],
    },
  },
  {
    id: "lead-7",
    name: "SwiftParcel Express",
    logoUrl: "/logo.png",
    industry: "Logistics & Express Courier",
    subIndustry: "Same-Day City Dispatch",
    website: "https://swiftparcel.example.com",
    location: "Austin, Texas, USA",
    city: "Austin",
    state: "Texas",
    country: "United States",
    companySize: "50-200",
    employeeCount: 120,
    businessType: "Urban Courier Operator",
    productFit: "COURIER",
    productConfidence: 0.95,
    leadScore: 86,
    priority: "Hot",
    salesStage: "Contacted",
    salesOwner: {
      name: "Sophia Chen",
      avatar: "https://images.unsplash.com/photo-1517841905240-472988babdf9?w=150&auto=format&fit=crop&q=80",
      email: "sophia@micraft.sol",
    },
    decisionMakers: [
      {
        id: "dm-8",
        name: "Marcus Vance",
        role: "Head of Dispatch & Operations",
        department: "Dispatch Control",
        email: "m.vance@swiftparcel.example.com",
        phone: "+1 512 555 0192",
        linkedin: "https://linkedin.com/in/marcus-vance-courier",
        source: "Texas Secretary of State",
        status: "Verified",
      },
    ],
    activities: [
      {
        id: "act-8",
        type: "call",
        title: "Cold Call & Pitch",
        description: "Spoke with Marcus Vance. Showed interest in automated driver dispatch mobile app.",
        timestamp: "5 hours ago",
        author: "Sophia Chen",
      },
    ],
    notes: ["Operates 65 vans on 45 city routes in Austin/San Antonio. Wants e-signature proof of delivery."],
    lastActivity: "5 hours ago",
    nextFollowUp: "Tomorrow, 11:00 AM",
    sourceQuality: "High",
    sourceUrl: "https://registry.example.com/co/swiftparcel",
    sourceName: "Texas SOS Business Portal",
    aiQualification: {
      recommendedProduct: "COURIER",
      matchPercentage: 95,
      potentialRequirement: "Same-Day Driver Dispatch & Electronic Proof of Delivery (e-POD).",
      generatedReason: "65 delivery vans active across 45 urban dispatch routes.",
      supportingSignals: ["65 Vans", "Same-Day Delivery", "Mobile Dispatch Need"],
      recommendedRoles: ["Head of Dispatch", "Fleet Manager"],
    },
  },
  {
    id: "lead-8",
    name: "Titanium Chemical Processing",
    logoUrl: "/logo.png",
    industry: "Chemical Manufacturing",
    subIndustry: "Specialty Polymers",
    website: "https://titaniumchem.example.com",
    location: "Munich, Bavaria, Germany",
    city: "Munich",
    state: "Bavaria",
    country: "Germany",
    companySize: "200-500",
    employeeCount: 310,
    businessType: "Process Chemical Manufacturer",
    productFit: "MES",
    productConfidence: 0.97,
    leadScore: 90,
    priority: "Hot",
    salesStage: "Requirement Identified",
    salesOwner: {
      name: "Alex Vance",
      avatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80",
      email: "alex@micraft.sol",
    },
    decisionMakers: [
      {
        id: "dm-9",
        name: "Dr. Klaus Weber",
        role: "Director of Chemical Process Engineering",
        department: "Engineering",
        email: "k.weber@titaniumchem.example.com",
        phone: "+49 89 2018 4400",
        linkedin: "https://linkedin.com/in/klaus-weber-chem",
        source: "EU Chemical Industry Portal",
        status: "Verified",
      },
    ],
    activities: [
      {
        id: "act-9",
        type: "meeting",
        title: "SCADA & Batch Tracking Review",
        description: "Reviewed 12 chemical reactor SCADA sensor outputs for automated MES batch logging.",
        timestamp: "1 day ago",
        author: "Alex Vance",
      },
    ],
    notes: ["Mandatory batch traceability for EU chemical compliance (REACH)."],
    lastActivity: "1 day ago",
    nextFollowUp: "Friday, 2:00 PM",
    sourceQuality: "High",
    sourceUrl: "https://registry.example.com/co/titanium-chem",
    sourceName: "Bavarian Industrial Register",
    aiQualification: {
      recommendedProduct: "MES",
      matchPercentage: 97,
      potentialRequirement: "Process Manufacturing Batch Execution & SCADA Sensor Integration.",
      generatedReason: "12 chemical reactors operating with REACH regulatory compliance requirements.",
      supportingSignals: ["SCADA Systems", "REACH Compliance", "12 Reactors"],
      recommendedRoles: ["Director of Process Engineering", "Plant Manager"],
    },
  },
  {
    id: "lead-9",
    name: "Artisan Sourdough Bakery",
    logoUrl: "/logo.png",
    industry: "Retail & Dining",
    subIndustry: "Artisanal Bakery",
    website: "https://artisanbakery.example.com",
    location: "Portland, Oregon, USA",
    city: "Portland",
    state: "Oregon",
    country: "United States",
    companySize: "1-10",
    employeeCount: 8,
    businessType: "Local Cafe",
    productFit: "NOT_RELEVANT",
    productConfidence: 0.85,
    leadScore: 12,
    priority: "Not Relevant",
    salesStage: "Lost",
    salesOwner: {
      name: "Sophia Chen",
      avatar: "https://images.unsplash.com/photo-1517841905240-472988babdf9?w=150&auto=format&fit=crop&q=80",
      email: "sophia@micraft.sol",
    },
    decisionMakers: [
      {
        id: "dm-10",
        name: "Chloe Bennett",
        role: "Owner & Head Baker",
        department: "Management",
        email: "chloe@artisanbakery.example.com",
        phone: "+1 503 555 0144",
        linkedin: "https://linkedin.com/in/chloe-bennett-baker",
        source: "City Business Licensing",
        status: "Unverified",
      },
    ],
    activities: [
      {
        id: "act-10",
        type: "note",
        title: "Marked Not Relevant",
        description: "Small local bakery with 8 employees. No industrial manufacturing or fleet requirement.",
        timestamp: "1 week ago",
        author: "Sophia Chen",
      },
    ],
    notes: ["Not a target B2B buyer for MES, DMS, or Courier software."],
    lastActivity: "1 week ago",
    nextFollowUp: "N/A",
    sourceQuality: "Verified Public",
    sourceUrl: "https://registry.example.com/co/artisan-bakery",
    sourceName: "Portland City Licenses",
    aiQualification: {
      recommendedProduct: "NOT_RELEVANT",
      matchPercentage: 15,
      potentialRequirement: "None (Micro Retail Outlet)",
      generatedReason: "Single local retail store with 8 total employees and no complex B2B workflow.",
      supportingSignals: ["Local Retail", "1 Store Location"],
      recommendedRoles: [],
    },
  },
];

export const MOCK_FOLLOW_UPS = [
  {
    id: "fup-1",
    companyName: "Apex Precision Dynamics",
    leadId: "lead-1",
    task: "Send MES OEE Tracking Demo Deck to Rajesh Kumar",
    dueDate: "Today, 10:00 AM",
    status: "Overdue",
    priority: "Hot",
    product: "MES" as ProductType,
  },
  {
    id: "fup-2",
    companyName: "Vanguard Legal & Compliance",
    leadId: "lead-2",
    task: "Prepare custom OCR search demonstration for 12 partners",
    dueDate: "Today, 2:30 PM",
    status: "Upcoming",
    priority: "Hot",
    product: "DMS" as ProductType,
  },
  {
    id: "fup-3",
    companyName: "Velocity Express Logistics",
    leadId: "lead-3",
    task: "Follow up on commercial proposal with Arun Nair",
    dueDate: "Tomorrow, 11:00 AM",
    status: "Upcoming",
    priority: "Hot",
    product: "COURIER" as ProductType,
  },
  {
    id: "fup-4",
    companyName: "OmniCorp Industrial Conglomerate",
    leadId: "lead-4",
    task: "Review master services contract with legal team",
    dueDate: "Tomorrow, 4:00 PM",
    status: "Upcoming",
    priority: "Hot",
    product: "MULTIPLE" as ProductType,
  },
  {
    id: "fup-5",
    companyName: "Aura Textile Mills",
    leadId: "lead-5",
    task: "Send loom monitoring technical architecture document",
    dueDate: "Completed 2 days ago",
    status: "Completed",
    priority: "Warm",
    product: "MES" as ProductType,
  },
];

export const MOCK_REVIEW_ITEMS = [
  {
    id: "rev-1",
    type: "Duplicates",
    companyName: "Apex Precision Dynamics India Pvt Ltd",
    existingRecordName: "Apex Precision Dynamics",
    existingLeadId: "lead-1",
    confidence: "98% Match",
    sourceUrl: "https://registry.example.com/co/apex-precision-mh",
    sourceName: "Ministry of Corporate Affairs Portal",
    collectedDate: "31 Jul 2026",
    status: "Needs Review",
  },
  {
    id: "rev-2",
    type: "Needs Review",
    companyName: "Aura Textile Mills (Unit 2)",
    existingRecordName: "Aura Textile Mills",
    existingLeadId: "lead-5",
    confidence: "88% Match",
    sourceUrl: "https://registry.example.com/co/aura-unit-2",
    sourceName: "Gujarat Industrial Development Portal",
    collectedDate: "30 Jul 2026",
    status: "Needs Review",
  },
  {
    id: "rev-3",
    type: "Unverified Contacts",
    companyName: "SwiftParcel Express",
    existingRecordName: "SwiftParcel Express",
    existingLeadId: "lead-7",
    confidence: "Contact Verification",
    sourceUrl: "https://registry.example.com/co/swiftparcel",
    sourceName: "Public Logistics Directory",
    collectedDate: "29 Jul 2026",
    status: "Unverified",
  },
];
