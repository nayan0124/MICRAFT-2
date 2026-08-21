/**
 * Micraft Lead Intelligence Platform — TypeScript API Types
 *
 * These interfaces match the FastAPI/Pydantic schemas exactly.
 * Keep in sync with backend/app/schemas/ whenever backend models change.
 * Field names follow the requirement document's Module 10-15 specification.
 */

// ─── Enums ───────────────────────────────────────────────────────────────────

export type ProductOpportunity = "MES" | "DMS" | "COURIER" | "MULTIPLE" | "NOT_RELEVANT" | "PENDING";
export type LeadPriority = "HOT" | "WARM" | "COLD" | "NOT_RELEVANT";
export type PipelineStage =
  | "NEW_LEAD"
  | "CONTACTED"
  | "CONNECTED"
  | "REQUIREMENT_IDENTIFIED"
  | "DEMO_SCHEDULED"
  | "DEMO_COMPLETED"
  | "PROPOSAL_SHARED"
  | "NEGOTIATION"
  | "WON"
  | "LOST";
export type VerificationStatus = "VERIFIED" | "UNVERIFIED" | "INVALID";
export type ContactSource = "COMPANY_WEBSITE" | "LINKEDIN" | "CRUNCHBASE" | "BUSINESS_DIRECTORY" | "MANUAL";
export type TaskStatus = "PENDING" | "IN_PROGRESS" | "COMPLETED" | "OVERDUE";
export type TaskPriority = "HIGH" | "MEDIUM" | "LOW";

// ─── Module 10: Company (Lead) Fields ────────────────────────────────────────

export interface CompanyRead {
  id: number;
  lead_id: string | null;            // Display ID e.g. "MC-0042"
  name: string;
  industry: string;
  sub_industry: string | null;
  website: string | null;
  description: string | null;
  business_type: string | null;
  country: string | null;
  state: string | null;
  city: string | null;
  size_range: string | null;
  employee_count_approx: number | null;
  source: string | null;
  source_url: string | null;
  date_collected: string | null;     // ISO datetime string
  product_opportunity: ProductOpportunity;
  opportunity_confidence: number;    // 0-100 float
  sales_stage: PipelineStage;
  sales_owner: string | null;
  lead_score_cached: number;         // 0-100
  lead_priority: LeadPriority;
  created_at: string | null;
  updated_at: string | null;
}

// ─── Module 5: Decision Maker ─────────────────────────────────────────────────

export interface DecisionMakerRead {
  id: number;
  company_id: number;
  product_category: ProductOpportunity;
  name: string | null;
  title: string;                    // Maps to "Designation" in the requirement doc
  department: string | null;
  rank: number;                     // 1 = most influential
  reasoning: string | null;
  contacts: ContactRead[];
  created_at: string | null;
}

// ─── Module 6: Contact ────────────────────────────────────────────────────────

export interface ContactRead {
  id: number;
  company_id: number;
  decision_maker_id: number | null;
  name: string;
  designation: string | null;
  department: string | null;
  email_public: string | null;      // Business email only — personal domains rejected
  phone_public: string | null;
  linkedin_url: string | null;
  source: ContactSource;
  source_url: string;               // Mandatory — where was this contact found publicly?
  verification_status: VerificationStatus;
  is_public_data: boolean;
  date_discovered: string;          // Mandatory ISO datetime
  created_at: string | null;
}

// ─── Module 7: Lead Qualification ────────────────────────────────────────────

export interface LeadQualificationRead {
  id: number;
  company_id: number;
  status: LeadPriority;             // HOT / WARM / COLD / NOT_RELEVANT
  reasoning: string | null;
  created_at: string | null;
  updated_at: string | null;
}

// ─── Module 8: Lead Score ─────────────────────────────────────────────────────

export interface LeadScoreRead {
  id: number;
  company_id: number;
  overall_score: number;            // 0-100
  factors: Record<string, number>;  // e.g. { "digital_footprint": 82, "employee_count": 70 }
  created_at: string | null;
  updated_at: string | null;
}

// ─── Module 9: Product Recommendation ────────────────────────────────────────

export interface ProductRecommendationRead {
  id: number;
  company_id: number;
  recommended_product: ProductOpportunity;
  match_score: number;              // 0-100
  reasoning: string | null;
  alternative_products: Array<{
    product: ProductOpportunity;
    match_score: number;
    why: string;
  }> | null;
  created_at: string | null;
  updated_at: string | null;
}

// ─── Module 4: Business Requirement ──────────────────────────────────────────

export interface BusinessRequirementRead {
  id: number;
  company_id: number;
  product_opportunity: ProductOpportunity;
  requirement_text: string;
  recommended_product: ProductOpportunity;
  ai_reasoning: string | null;
  confidence: number;               // 0-100
  created_at: string | null;
  updated_at: string | null;
}

// ─── Module 10: Unified Lead (all fields joined) ─────────────────────────────

export interface UnifiedLeadRead {
  // Company fields
  id: number;
  lead_id: string | null;
  name: string;
  industry: string;
  sub_industry: string | null;
  website: string | null;
  description: string | null;
  city: string | null;
  state: string | null;
  country: string | null;
  size_range: string | null;
  employee_count_approx: number | null;
  product_opportunity: ProductOpportunity;
  opportunity_confidence: number;
  sales_stage: PipelineStage;
  sales_owner: string | null;
  created_at: string | null;

  // Nested related records
  requirement: {
    recommended_product: ProductOpportunity | null;
    requirement_text: string | null;
    ai_reasoning: string | null;
    confidence: number;
  } | null;

  primary_decision_maker: {
    name: string | null;
    title: string | null;
    department: string | null;
    rank: number;
    reasoning: string | null;
  } | null;

  primary_contact: {
    name: string | null;
    designation: string | null;
    email_public: string | null;
    phone_public: string | null;
    linkedin_url: string | null;
    source: ContactSource | null;
    source_url: string | null;
    verification_status: VerificationStatus | null;
  } | null;

  qualification: {
    status: LeadPriority;
    reasoning: string | null;
  } | null;

  score: {
    overall_score: number;
    factors: Record<string, number>;
  } | null;

  recommendation: {
    recommended_product: ProductOpportunity | null;
    match_score: number;
    reasoning: string | null;
  } | null;
}

// ─── Module 10: Paginated Leads Response ─────────────────────────────────────

export interface PaginatedLeadsResponse {
  leads: UnifiedLeadRead[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

// ─── Module 11: Sales Pipeline ────────────────────────────────────────────────

export interface SalesRead {
  company_id: number;
  sales_owner: string | null;
  sales_stage: PipelineStage;
  last_contact_date: string | null;
  next_follow_up_date: string | null;
  follow_up_status: TaskStatus | null;
  remarks: string | null;
  demo_status: string | null;
  proposal_status: string | null;
}

// ─── Module 15: Follow-up Task ────────────────────────────────────────────────

export interface FollowUpRead {
  id: number;
  company_id: number;
  company_name: string | null;
  assigned_to: string | null;
  task_type: string | null;
  notes: string | null;
  due_date: string | null;
  status: TaskStatus;
  priority: TaskPriority;
  completed_at: string | null;
  created_at: string | null;
}

// ─── Module 12: Smart Search ──────────────────────────────────────────────────

export interface SmartSearchResult {
  query: string;
  parsed_filters: {
    industries?: string[];
    products?: ProductOpportunity[];
    locations?: string[];
    company_sizes?: string[];
    seniority?: string[];
    keywords?: string[];
  };
  result_count: number;
  parameter_chips: Array<{ label: string; value: string; color: string }>;
  companies: CompanyRead[];
}

// ─── Auth ─────────────────────────────────────────────────────────────────────

export interface UserRead {
  id: number;
  email: string;
  full_name: string;
  role: "admin" | "sales_owner" | "Admin" | "Sales Owner";
  is_active: boolean;
  created_at: string | null;
}

export interface AuthResponse {
  access_token: string;
  token_type: "bearer";
  user: UserRead;
}

// ─── API Error ───────────────────────────────────────────────────────────────

export interface ApiError {
  detail: string;
  status: number;
}
