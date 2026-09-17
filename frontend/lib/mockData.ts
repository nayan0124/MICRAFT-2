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
  location: string;
  city: string;
  state: string;
  country: string;
  companySize: string;
  employeeCount: number;
  businessType: string;
  productFit: ProductType;
  productConfidence: number;
  leadScore: number;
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
  
  aiQualification: {
    recommendedProduct: ProductType;
    matchPercentage: number;
    potentialRequirement: string;
    generatedReason: string;
    supportingSignals: string[];
    recommendedRoles: string[];
  };
}

// Zero-Mock Ground Rule: No synthetic companies or dummy items in the running application.
export const INITIAL_COMPANIES: CompanyLead[] = [];
export const MOCK_REVIEW_ITEMS: any[] = [];
