/**
 * Micraft Lead Intelligence Platform — API Client
 *
 * All requests attach Authorization: Bearer <token> from localStorage.
 * Endpoint paths are aligned to the actual FastAPI router registrations.
 */
import type {
  AuthResponse,
  PaginatedLeadsResponse,
  UnifiedLeadRead,
  SmartSearchResult,
  FollowUpRead,
  DashboardSummaryResponse,
  CompanyEnrichResponse,
  BatchEnrichResponse,
  BusinessRequirementRead,
  CompanyBriefing,
} from "@/types/api";

function resolveApiBase(): string {
  const envUrl = process.env.NEXT_PUBLIC_API_URL;
  if (!envUrl || envUrl.trim() === "") {
    return "/api/v1";
  }
  const clean = envUrl.trim().replace(/\/+$/, "");
  if (clean.endsWith("/api/v1")) {
    return clean;
  }
  return `${clean}/api/v1`;
}

const API_BASE = resolveApiBase();
const TOKEN_KEY = "micraft_access_token";
const CSRF_KEY = "micraft_csrf_token";

// ─── Auth token helpers ───────────────────────────────────────────────────────

export function getStoredToken(): string | null {
  if (typeof window === "undefined") return null;
  return localStorage.getItem(TOKEN_KEY) || localStorage.getItem("micraft_token");
}

export function storeToken(token: string): void {
  if (typeof window !== "undefined") {
    localStorage.setItem(TOKEN_KEY, token);
    localStorage.setItem("micraft_token", token);
  }
}

export function clearToken(): void {
  if (typeof window !== "undefined") {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem("micraft_token");
    localStorage.removeItem("micraft_user");
    localStorage.removeItem(CSRF_KEY);
  }
}

// ─── CSRF token helpers ───────────────────────────────────────────────────────

export function getStoredCsrfToken(): string | null {
  if (typeof window === "undefined") return null;
  return localStorage.getItem(CSRF_KEY);
}

export function storeCsrfToken(token: string): void {
  if (typeof window !== "undefined") {
    localStorage.setItem(CSRF_KEY, token);
  }
}

// ─── Request helpers ──────────────────────────────────────────────────────────

function getAuthHeaders(): HeadersInit {
  const token = getStoredToken();
  return {
    "Content-Type": "application/json",
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };
}

/** Returns auth headers PLUS the X-CSRF-Token for mutating requests. */
function getMutationHeaders(): HeadersInit {
  const csrfToken = getStoredCsrfToken();
  return {
    ...getAuthHeaders(),
    ...(csrfToken ? { "X-CSRF-Token": csrfToken } : {}),
  };
}

async function handleResponse<T>(res: Response, url: string): Promise<T> {
  if (res.status === 401 && !url.includes("/auth/login")) {
    // Token expired or invalid — clear it so AuthContext redirects to login
    clearToken();
    if(typeof window!=="undefined")window.dispatchEvent(new Event("micraft:expired"));
    throw new Error("Session expired. Please log in again.");
  }
  if (!res.ok) {
    let message = `API error ${res.status}`;
    try {
      const body = await res.json();
      if (typeof body?.detail === "string") {
        message = body.detail;
      } else if (Array.isArray(body?.detail)) {
        message = body.detail.map((d: any) => d?.msg || JSON.stringify(d)).join("; ");
      } else if (body?.detail && typeof body.detail === "object") {
        message = body.detail.msg || body.detail.message || JSON.stringify(body.detail);
      } else if (typeof body?.message === "string") {
        message = body.message;
      }
    } catch {}
    throw new Error(message);
  }
  // Handle 204 No Content
  if (res.status === 204) return undefined as T;
  return res.json() as Promise<T>;
}


// ─── In-Memory Client Cache (60s TTL) ─────────────────────────────────────────

const apiCache = new Map<string, { timestamp: number; data: any }>();
const CACHE_TTL_MS = 60 * 1000; // 60s

export function clearApiCache(prefix?: string): void {
  if (!prefix) {
    apiCache.clear();
    return;
  }
  for (const key of apiCache.keys()) {
    if (key.startsWith(prefix)) {
      apiCache.delete(key);
    }
  }
}

// ─── Core HTTP methods ────────────────────────────────────────────────────────

async function get<T>(url: string, signal?: AbortSignal, skipCache = false): Promise<T> {
  const cacheKey = `${url}:${getStoredToken() || "anon"}`;
  const cached = apiCache.get(cacheKey);
  const now = Date.now();

  if (!skipCache && cached && now - cached.timestamp < CACHE_TTL_MS) {
    return cached.data as T;
  }

  const res = await fetch(`${API_BASE}${url}`, {
    headers: getAuthHeaders(),
    signal,
  });
  const data = await handleResponse<T>(res, url);
  if (!skipCache && data !== undefined) {
    apiCache.set(cacheKey, { timestamp: now, data });
  }
  return data;
}

async function post<T>(url: string, data?: unknown): Promise<T> {
  clearApiCache();
  const res = await fetch(`${API_BASE}${url}`, {
    method: "POST",
    headers: getMutationHeaders(),
    body: data !== undefined ? JSON.stringify(data) : undefined,
  });
  return handleResponse<T>(res, url);
}

async function put<T>(url: string, data?: unknown): Promise<T> {
  clearApiCache();
  const res = await fetch(`${API_BASE}${url}`, {
    method: "PUT",
    headers: getMutationHeaders(),
    body: data !== undefined ? JSON.stringify(data) : undefined,
  });
  return handleResponse<T>(res, url);
}

async function patch<T>(url: string, data?: unknown): Promise<T> {
  clearApiCache();
  const res = await fetch(`${API_BASE}${url}`, {
    method: "PATCH",
    headers: getMutationHeaders(),
    body: data !== undefined ? JSON.stringify(data) : undefined,
  });
  return handleResponse<T>(res, url);
}

async function del<T>(url: string): Promise<T> {
  clearApiCache();
  const res = await fetch(`${API_BASE}${url}`, {
    method: "DELETE",
    headers: getMutationHeaders(),
  });
  return handleResponse<T>(res, url);
}

// ─── Auth ─────────────────────────────────────────────────────────────────────

async function login(email: string, password: string): Promise<AuthResponse> {
  const res = await fetch(`${API_BASE}/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email: email.trim().toLowerCase(), password }),
  });
  const data = await handleResponse<AuthResponse>(res, "/auth/login");
  if (data?.access_token) {
    storeToken(data.access_token);
  }
  // Store CSRF token from login response so all subsequent mutations include it
  if ((data as any)?.csrf_token) {
    storeCsrfToken((data as any).csrf_token);
  }
  return data;
}

async function getMe() {
  return get("/auth/me");
}

// ─── Module 10: Unified Lead Database ────────────────────────────────────────

export interface LeadListParams {
  q?: string;
  search?: string;
  product?: string;
  industry?: string;
  location?: string;
  size_range?: string;
  status?: string;
  sales_stage?: string;
  owner_scope?: string;
  min_score?: number;
  max_score?: number;
  has_verified_contact?: boolean;
  sort_by?: "score_desc" | "score_asc" | "date_desc" | "name_asc";
  page?: number;
  limit?: number;
}

async function getUnifiedLeads(params?: LeadListParams): Promise<PaginatedLeadsResponse> {
  const queryObj: Record<string, any> = { ...params };
  if (queryObj.search && !queryObj.q) {
    queryObj.q = queryObj.search;
    delete queryObj.search;
  }
  const q = params ? "?" + new URLSearchParams(
    Object.fromEntries(
      Object.entries(queryObj).filter(([, v]) => v !== undefined && v !== null && v !== "")
        .map(([k, v]) => [k, String(v)])
    )
  ).toString() : "";
  return get<PaginatedLeadsResponse>(`/leads${q}`);
}

async function getLeadDetail(id: number): Promise<UnifiedLeadRead> {
  return get<UnifiedLeadRead>(`/leads/${id}`);
}

async function assignLead(leadId: number, salesOwnerId?: number | null) {
  return post(`/leads/${leadId}/assign`, { sales_owner_id: salesOwnerId });
}

async function bulkReassignLeads(leadIds: number[], salesOwnerId?: number | null) {
  return post(`/leads/bulk-reassign`, { lead_ids: leadIds, sales_owner_id: salesOwnerId });
}

async function bulkDeleteLeads(leadIds: number[]) {
  return post(`/leads/bulk-delete`, { lead_ids: leadIds });
}

async function getUsers() {
  return get<Array<{ id: number; email: string; full_name: string; role: string }>>(`/auth/users`);
}

export interface NotificationItem {
  id: string;
  title: string;
  message: string;
  type: string;
  link: string;
  timestamp: string;
  lead_id?: number | null;
  priority?: "high" | "medium" | "low";
}

export interface NotificationResponse {
  total_unread: number;
  notifications: NotificationItem[];
}

async function getNotifications(): Promise<NotificationResponse> {
  return get<NotificationResponse>(`/notifications`);
}

// ─── Module 1-3: Companies & Classification ───────────────────────────────────

async function getCompanies(params?: Record<string, string | number>) {
  const q = params ? "?" + new URLSearchParams(
    Object.fromEntries(Object.entries(params).map(([k, v]) => [k, String(v)]))
  ).toString() : "";
  return get(`/companies${q}`);
}

async function createCompany(data: {
  name: string;
  industry: string;
  sub_industry?: string;
  city?: string;
  state?: string;
  country?: string;
  website?: string;
  product_opportunity?: string;
  opportunity_confidence?: number;
  size_range?: string;
}) {
  return post<any>("/companies", data);
}

async function getCompanyDetail(id: number) {
  return get(`/companies/${id}`);
}

async function getFullIntelligence(id: number) {
  return get(`/companies/${id}/intelligence`);
}

async function classifyCompany(id: number) {
  return post(`/companies/${id}/classify`);
}

async function runFullPipeline(id: number) {
  return post(`/companies/${id}/run-full-pipeline`);
}

// ─── Module 4: Business Requirement Generation ───────────────────────────────

async function generateBusinessRequirement(companyId: number): Promise<BusinessRequirementRead> {
  return post<BusinessRequirementRead>(`/companies/${companyId}/generate-requirement`);
}

async function getBusinessRequirement(companyId: number): Promise<BusinessRequirementRead | null> {
  return get<BusinessRequirementRead | null>(`/companies/${companyId}/requirement`);
}

// ─── Module 2: Company Operational Enrichment ────────────────────────────────

async function enrichCompany(id: number, runLiveFetch: boolean = true): Promise<CompanyEnrichResponse> {
  return post<CompanyEnrichResponse>(`/companies/${id}/enrich?run_live_fetch=${runLiveFetch}`);
}

async function enrichCompaniesBatch(limit: number = 10, unenrichedOnly: boolean = true): Promise<BatchEnrichResponse> {
  return post<BatchEnrichResponse>(`/companies/enrich-batch?limit=${limit}&unenriched_only=${unenrichedOnly}`);
}

// ─── Phase 12: AI Company Briefing (Pre-Call Guidance Summary) ───────────────

async function getCompanyBriefing(companyId: number): Promise<CompanyBriefing> {
  return get<CompanyBriefing>(`/companies/${companyId}/briefing`);
}

async function generateCompanyBriefing(companyId: number, forceRefresh: boolean = false): Promise<CompanyBriefing> {
  return post<CompanyBriefing>(`/companies/${companyId}/briefing?force_refresh=${forceRefresh}`);
}

export interface BulkImportResponse {
  total_received: number;
  imported_count: number;
  duplicates_skipped: number;
  failed_count: number;
  imported_company_ids: number[];
  message: string;
}

async function bulkImportCompanies(companies: any[], default_owner?: string): Promise<BulkImportResponse> {
  return post<BulkImportResponse>("/companies/bulk-import", {
    companies,
    default_owner,
  });
}

// ─── Module 1: AI Discovery Agent ─────────────────────────────────────────────

async function getDiscoveryClusters() {
  return get<any[]>("/discovery/clusters");
}

async function startDiscoveryJob(criteria: any) {
  return post<any>("/discovery/jobs", criteria);
}

async function getDiscoveryJob(jobId: string) {
  return get<any>(`/discovery/jobs/${jobId}`, undefined, true);
}

async function quickScanDiscovery(criteria: any) {
  return post<any[]>("/discovery/quick-scan", criteria);
}

// ─── Ongoing Autonomous Discovery Scheduler (Phase 20) ─────────────────────────

export interface DiscoverySchedulerStatus {
  is_enabled: boolean;
  interval_hours: number;
  status: "idle" | "running" | "paused";
  last_run_at: string | null;
  next_run_at: string | null;
  total_cycles_completed: number;
  last_cycle_discovered_count: number;
  active_corridor: string;
  last_error: string | null;
}

async function getDiscoverySchedulerStatus(): Promise<DiscoverySchedulerStatus> {
  return get<DiscoverySchedulerStatus>("/discovery/scheduler/status");
}

async function toggleDiscoveryScheduler(enabled: boolean): Promise<DiscoverySchedulerStatus> {
  return post<DiscoverySchedulerStatus>(`/discovery/scheduler/toggle?enabled=${enabled}`);
}

async function triggerDiscoveryRunNow(): Promise<any> {
  return post<any>("/discovery/scheduler/run-now");
}


// ─── Module 11: Sales Pipeline ────────────────────────────────────────────────

async function getPipelineBoard(params?: { owner_scope?: string }) {
  const q = params?.owner_scope ? `?owner_scope=${encodeURIComponent(params.owner_scope)}` : "";
  return get(`/pipeline${q}`);
}

/**
 * Module 11: Move a lead to a new stage in the 9-stage sales pipeline.
 * Stages: NEW_LEAD → CONTACTED → CONNECTED → REQUIREMENT_IDENTIFIED →
 *         DEMO_SCHEDULED → DEMO_COMPLETED → PROPOSAL_SHARED → NEGOTIATION → WON/LOST
 */
async function updateLeadStage(leadId: number, stage: string) {
  return put(`/pipeline/leads/${leadId}/stage`, { to_stage: stage, stage });
}

// ─── Module 15: Follow-ups ────────────────────────────────────────────────────

async function getFollowUpTasks(params?: string | Record<string, string>): Promise<FollowUpRead[]> {
  const queryObj = typeof params === "string" ? { status: params } : params;
  const q = queryObj ? "?" + new URLSearchParams(queryObj).toString() : "";
  return get<FollowUpRead[]>(`/follow-ups${q}`);
}

async function createFollowUpTask(data: Partial<FollowUpRead>) {
  return post(`/follow-ups`, data);
}

async function completeFollowUpTask(id: number) {
  return put(`/follow-ups/${id}/complete`);
}

// ─── Module 14: CSV/Excel Export ──────────────────────────────────────────────

function exportLeadsCSV(params?: LeadListParams & { fields?: string[] }): void {
  const token = getStoredToken();
  const fieldQuery = params?.fields && params.fields.length > 0 ? `&fields=${encodeURIComponent(params.fields.join(","))}` : "";
  const filteredParams = params ? Object.fromEntries(
    Object.entries(params)
      .filter(([k, v]) => v !== undefined && k !== "fields")
      .map(([k, v]) => [k, String(v)])
  ) : {};
  const q = new URLSearchParams(filteredParams).toString();
  const queryStr = q ? `&${q}` : "";
  // Open in new tab — browser will trigger download
  window.open(`${API_BASE}/export/leads/csv?format=csv${fieldQuery}${queryStr}&token=${token ?? ""}`, "_blank");
}

function exportLeadsExcel(params?: LeadListParams & { fields?: string[] }): void {
  const token = getStoredToken();
  const fieldQuery = params?.fields && params.fields.length > 0 ? `&fields=${encodeURIComponent(params.fields.join(","))}` : "";
  const filteredParams = params ? Object.fromEntries(
    Object.entries(params)
      .filter(([k, v]) => v !== undefined && k !== "fields")
      .map(([k, v]) => [k, String(v)])
  ) : {};
  const q = new URLSearchParams(filteredParams).toString();
  const queryStr = q ? `&${q}` : "";
  window.open(`${API_BASE}/export/leads/csv?format=xlsx${fieldQuery}${queryStr}&token=${token ?? ""}`, "_blank");
}

function exportLeads(params?: { lead_ids?: number[]; format?: string; product?: string; industry?: string; fields?: string[] }) {
  return post(`/export/leads`, params || { format: "csv" });
}

// ─── Module 12: Smart Search ──────────────────────────────────────────────────

async function smartSearch(query: string): Promise<SmartSearchResult> {
  return post<SmartSearchResult>(`/search/smart`, { query });
}

// ─── Decision Makers ─────────────────────────────────────────────────────────

async function getDecisionMakers(companyId: number) {
  return get(`/companies/${companyId}/decision-makers`);
}

async function getContacts(companyId: number) {
  return get(`/companies/${companyId}/contacts`);
}

// ─── Health ──────────────────────────────────────────────────────────────────

async function healthCheck() {
  return get(`/health`);
}

// ─── Module Outreach: Email Drafts & Outreach ─────────────────────────────────

export interface OutreachDraftItem {
  id: number;
  lead_id: number;
  decision_maker_id?: number | null;
  subject: string;
  body: string;
  status: string;
  generated_at?: string;
  sent_at?: string;
  created_at?: string;
  updated_at?: string;
  key_points?: string[];
  company_name?: string;
  decision_maker_name?: string;
  product_opportunity?: string;
}

async function generateOutreachEmail(leadId: number, decisionMakerId?: number): Promise<OutreachDraftItem> {
  return post<OutreachDraftItem>(`/leads/${leadId}/outreach/generate`, { decision_maker_id: decisionMakerId });
}

async function listAllOutreachDrafts(statusFilter?: string): Promise<OutreachDraftItem[]> {
  const q = statusFilter && statusFilter !== "all" ? `?status_filter=${encodeURIComponent(statusFilter)}` : "";
  return get<OutreachDraftItem[]>(`/outreach${q}`);
}

async function getOutreachDrafts(leadId: number): Promise<OutreachDraftItem[]> {
  return get<OutreachDraftItem[]>(`/leads/${leadId}/outreach`);
}

async function updateOutreachDraft(draftId: number, data: { subject?: string; body?: string; status?: string }): Promise<OutreachDraftItem> {
  return put<OutreachDraftItem>(`/outreach/${draftId}`, data);
}

// ─── Dashboard Overview (Redesign) ──────────────────────────────────────────

async function getDashboardSummary(): Promise<DashboardSummaryResponse> {
  return get<DashboardSummaryResponse>("/dashboard/summary");
}

// ─── Module 15: Analytics ─────────────────────────────────────────────────────

export interface AnalyticsOverviewResponse {
  role: "ADMIN" | "SALES_OWNER";
  user_id: number;
  user_name: string;
  total_leads: number;
  unassigned_leads?: number;
  hot_leads: number;
  active_pipeline: number;
  won_leads: number;
  pending_tasks: number;
  product_breakdown: Record<string, number>;
  stage_breakdown: Record<string, number>;
  team_breakdown?: Array<{
    user_id: number | null;
    name: string;
    email: string;
    assigned_leads: number;
    hot_leads: number;
    won_leads: number;
    overdue_tasks: number;
  }> | null;
}

async function getAnalyticsOverview(): Promise<AnalyticsOverviewResponse> {
  return get<AnalyticsOverviewResponse>("/analytics/overview");
}

// ─── Named export ─────────────────────────────────────────────────────────────

export const api = {
  // Auth
  login,
  getMe,
  getStoredToken,
  storeToken,
  clearToken,

  // Dashboard Overview
  getDashboardSummary,

  // Leads (Module 10)
  getUnifiedLeads,
  getLeadDetail,
  assignLead,
  bulkReassignLeads,
  bulkDeleteLeads,
  getUsers,

  // Analytics (Module 15)
  getAnalyticsOverview,

  // Notifications
  getNotifications,

  // Outreach Drafts
  generateOutreachEmail,
  listAllOutreachDrafts,
  getOutreachDrafts,
  updateOutreachDraft,

  // Discovery (Module 1)
  getDiscoveryClusters,
  startDiscoveryJob,
  getDiscoveryJob,
  quickScanDiscovery,
  getDiscoverySchedulerStatus,
  toggleDiscoveryScheduler,
  triggerDiscoveryRunNow,

  // Module 4: Requirements
  generateBusinessRequirement,
  getBusinessRequirement,

  // Companies
  getCompanies,
  createCompany,
  getCompanyDetail,
  getFullIntelligence,
  classifyCompany,
  runFullPipeline,
  enrichCompany,
  enrichCompaniesBatch,
  getCompanyBriefing,
  generateCompanyBriefing,
  bulkImportCompanies,

  // Pipeline (Module 11)
  getPipelineBoard,
  updateLeadStage,

  // Follow-ups (Module 15)
  getFollowUpTasks,
  createFollowUpTask,
  completeFollowUpTask,

  // Export (Module 14)
  exportLeads,
  exportLeadsCSV,
  exportLeadsExcel,

  // Smart Search (Module 12)
  smartSearch,

  // Decision Makers (Module 5)
  getDecisionMakers,
  getContacts,

  // Health
  healthCheck,

  // Raw HTTP methods (for custom use)
  get,
  post,
  put,
  patch,
  delete: del,
};
