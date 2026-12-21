/**
 * Micraft Lead Intelligence Platform — TypeScript API Types
 *
 * These interfaces match the FastAPI/Pydantic schemas exactly.
 * Keep in sync with backend/app/schemas/ whenever backend models change.
 * Field names follow the requirement document's Module 10-15 specification.
 */

// ─── Enums ───────────────────────────────────────────────────────────────────

export type ProductOpportunity =
  // Primary products (original spec — required classification)
  | "MES"          // Micraft MES — Manufacturing Execution System
  | "DMS"          // DoxCraft DMS — Document Management System
  | "COURIER"      // CMS / Courier Aggregator — Courier Management
  | "MULTIPLE"     // Company fits multiple primary products
  | "NOT_RELEVANT"
  | "PENDING"
  // Extended fit products (real Micraft catalog — secondary/additional fit)
  | "TMS"          // Mate TMS — Transport & Fleet Management
  | "WMS"          // Micraft WMS — Warehouse Management
  | "CAL"          // PrecisionCAL — Calibration Management
  | "CRAFTMATE"    // CraftMate — Visitor & Gate Pass Management
  | "CRM"          // Micraft CRM — Customer Relationship Management
  | "AI_BOT";      // Reptile AI Bot — AI Chatbot / Automation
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
  extended_fit_tags: string[] | null;  // Secondary Micraft product fits e.g. ["WMS", "TMS"]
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
  // Two-part auditable AI reasoning — never collapse into one block
  ai_reasoning_why: string | null;           // "Why this lead matters"
  ai_reasoning_source_trail: string | null;  // "How we found it" — auditable provenance
  generation_method: string | null;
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
  // Two-part auditable AI reasoning — never collapse into one block
  ai_reasoning_why: string | null;           // "Why this lead matters"
  ai_reasoning_source_trail: string | null;  // "How we found it" — auditable provenance
  confidence: number;               // 0-100
  generation_method: string | null;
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
  extended_fit_tags: string[] | null;  // Secondary product fits e.g. ["WMS"]
  opportunity_confidence: number;
  sales_stage: PipelineStage;
  sales_owner: string | null;
  created_at: string | null;

  // Nested related records
  requirement: {
    recommended_product: ProductOpportunity | null;
    requirement_text: string | null;
    ai_reasoning: string | null;
    // Two-part reasoning fields
    ai_reasoning_why: string | null;
    ai_reasoning_source_trail: string | null;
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
    // Two-part reasoning fields
    ai_reasoning_why: string | null;
    ai_reasoning_source_trail: string | null;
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
  industry?: string | null;
  assigned_to: string | null;
  assigned_to_user_id?: number | null;
  description: string;
  notes?: string | null;
  task_type?: string | null;
  due_date: string | null;
  status: "OPEN" | "OVERDUE" | "COMPLETED" | "SKIPPED" | string;
  priority: "HIGH" | "MEDIUM" | "LOW" | string;
  completed_at: string | null;
  created_at: string | null;
}

export interface FollowUpListResponse {
  tasks: FollowUpRead[];
  total: number;
}

// ─── Module 12: Smart Search ──────────────────────────────────────────────────

export interface SmartSearchResult {
  query?: string;
  raw_query?: string;
  filters?: {
    product?: string | null;
    min_score?: number | null;
    status?: string | null;
    location?: string | null;
    industry?: string | null;
    search_keyword?: string | null;
    [key: string]: any;
  };
  chips?: string[];
  parameter_chips?: Array<{ label: string; value: string; color?: string }>;
  parsed_filters?: {
    industries?: string[];
    products?: ProductOpportunity[];
    locations?: string[];
    company_sizes?: string[];
    seniority?: string[];
    keywords?: string[];
    [key: string]: any;
  };
  result_count?: number;
  companies?: CompanyRead[];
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

// ─── Dashboard Overview Aggregation ──────────────────────────────────────────

export interface DashboardGreeting {
  user_name: string;
  overdue_tasks_count: number;
  hot_uncontacted_count: number;
  today_discovered_count: number;
  dynamic_subline: string;
}

export interface DashboardStatTileItem {
  value: number;
  change_pct: number | null;
  sparkline: number[];
  link: string;
}

export interface DashboardStatTiles {
  total_leads: DashboardStatTileItem;
  hot_opportunities: DashboardStatTileItem;
  qualified_this_week: DashboardStatTileItem;
  verified_decision_makers: DashboardStatTileItem;
}

export interface DashboardOverdueTask {
  id: number;
  company_id: number;
  company_name: string;
  description: string;
  due_date: string | null;
  due_label: string;
  priority: string;
  assigned_to: string;
}

export interface DashboardUrgentHotLead {
  id: number;
  lead_id: string;
  name: string;
  industry: string;
  city: string;
  country: string;
  product_opportunity: string;
  lead_score_cached: number;
  sales_stage: string;
  reasoning: string;
}

export interface DashboardRecentAiJob {
  id: number;
  company_id: number;
  company_name: string;
  action: string;
  method: string;
  timestamp: string;
  time_ago: string;
  confidence: number;
}

export interface DashboardPriorities {
  overdue_followups_count: number;
  overdue_followups: DashboardOverdueTask[];
  urgent_hot_leads: DashboardUrgentHotLead[];
  recent_ai_jobs: DashboardRecentAiJob[];
}

export interface DashboardEditorialSpotlight {
  id: number;
  lead_id: string;
  name: string;
  industry: string;
  city: string;
  state: string | null;
  country: string;
  size_range: string;
  employee_count_approx: number;
  product_opportunity: string;
  lead_score_cached: number;
  sales_stage: string;
  reasoning: string;
  ai_reasoning: string | null;
  recommended_product: string;
  requirement_snippet: string;
  decision_maker: {
    name: string;
    title: string;
    department: string;
  } | null;
}

export interface DashboardHotLeadCarouselItem {
  id: number;
  lead_id: string;
  name: string;
  industry: string;
  city: string;
  country: string;
  product_opportunity: string;
  lead_score_cached: number;
  sales_stage: string;
  requirement_snippet: string;
}

export interface DashboardTrendPoint {
  date: string;
  total: number;
  qualified: number;
  hot: number;
}

export interface DashboardProductFitItem {
  name: string;
  value: number;
  count: number;
  color: string;
}

export interface DashboardCharts {
  trend_7d: DashboardTrendPoint[];
  product_fit_split: DashboardProductFitItem[];
}

export interface DashboardActivityFeedItem {
  id: number;
  title: string;
  actor: string;
  time_ago: string;
  timestamp: string;
  type: string;
  resource_id: string | null;
}

export interface DashboardTeamLeaderboardItem {
  rank: number;
  name: string;
  email: string;
  role: string;
  leads_progressed: number;
  deals_won: number;
  trend: "up" | "same" | "down";
}

export interface DashboardGoalProgress {
  monthly_target: number;
  current_qualified: number;
  progress_pct: number;
  pace_status: "ON_TRACK" | "BEHIND_PACE";
  pace_label: string;
}

export interface DashboardAiAction {
  company_name: string;
  action: string;
  time_ago: string;
}

export interface DashboardAiStatus {
  mode: "llm" | "rule_based";
  provider: string;
  has_api_key: boolean;
  total_analyzed: number;
  avg_confidence: number;
  recent_actions: DashboardAiAction[];
}

export interface DashboardSummaryResponse {
  greeting: DashboardGreeting;
  stat_tiles: DashboardStatTiles;
  priorities: DashboardPriorities;
  editorial_spotlight: DashboardEditorialSpotlight | null;
  hot_leads_carousel: DashboardHotLeadCarouselItem[];
  charts: DashboardCharts;
  activity_feed: DashboardActivityFeedItem[];
  team_leaderboard: DashboardTeamLeaderboardItem[];
  goal_progress: DashboardGoalProgress;
  ai_status: DashboardAiStatus;
}

// ─── Module 1: AI Company Discovery Types ─────────────────────────────────────

export interface DiscoveryCriteria {
  cluster?: string;
  industry?: string;
  size_range?: string;
  product_focus?: string;
  limit?: number;
}

export interface ClusterInfo {
  id: string;
  name: string;
  region: string;
  primary_industries: string[];
  key_products: string[];
  description: string;
}

export interface DiscoveredCompanySummary {
  id: number;
  name: string;
  industry: string;
  city: string | null;
  product_opportunity: ProductOpportunity;
  extended_fit_tags: string[] | null;
  lead_score_cached: number;
  lead_priority: LeadPriority;
  source_url: string | null;
}

export interface DiscoveryJobInitResponse {
  job_id: string;
  status: string;
  message: string;
  criteria: Record<string, any>;
}

export interface DiscoveryJobStatusResponse {
  job_id: string;
  status: "queued" | "running" | "completed" | "failed";
  progress: number;
  step: string;
  criteria: Record<string, any>;
  discovered_count: number;
  company_ids: number[];
  companies: DiscoveredCompanySummary[];
  logs: string[];
  created_at: string | null;
  completed_at: string | null;
  error: string | null;
}

// ─── Module 2: Company Operational Enrichment Types ─────────────────────────

export interface FacilityInfo {
  name: string;
  location?: string | null;
  type?: string | null;
}

export interface EnrichmentData {
  enriched_at: string;
  sub_industry?: string | null;
  detailed_description?: string | null;
  facilities: FacilityInfo[];
  certifications: string[];
  equipment: string[];
  tech_stack_signals: string[];
  employee_headcount_bracket?: string | null;
  unverified_fields: string[];
  confidence: number;
  provenance_sources: string[];
  generation_method: "llm" | "rule_based_fallback" | string;
  model_used?: string | null;
}

export interface CompanyEnrichResponse {
  company_id: number;
  company_name: string;
  enrichment: EnrichmentData;
  message: string;
}

export interface BatchEnrichResponse {
  total_processed: number;
  results: Array<{
    company_id: number;
    company_name: string;
    enrichment?: EnrichmentData;
    error?: string;
    success: boolean;
  }>;
}

// ─── Phase 12: AI Company Briefing (Pre-Call Guidance Summary) ───────────────

export interface RecommendedProductPitch {
  product: string;
  match_score: number;
  tagline: string;
}

export interface CompanyBriefing {
  company_id: number;
  company_name: string;
  executive_summary: string;
  operational_pain_points: string[];
  pitch_strategy: string;
  talking_points: string[];
  recommended_pitch_products: RecommendedProductPitch[];
  unverified_data_flags: string[];
  generation_method: "llm" | "rule_based_fallback" | string;
  generated_at: string;
}



