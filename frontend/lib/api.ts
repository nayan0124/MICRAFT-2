const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

export async function fetchWithAuth(endpoint: string, options: RequestInit = {}) {
  const token = typeof window !== "undefined" ? localStorage.getItem("micraft_token") : null;

  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    ...(options.headers as Record<string, string>),
  };

  if (token) {
    headers["Authorization"] = `Bearer ${token}`;
  }

  let response: Response;
  try {
    response = await fetch(`${API_BASE}${endpoint}`, {
      ...options,
      headers,
    });
  } catch (err: any) {
    throw new Error(
      "Backend server is offline or unreachable at http://localhost:8000. Please start the FastAPI backend service."
    );
  }

  if (!response.ok) {
    if (response.status === 401 && typeof window !== "undefined") {
      // Token expired or invalid
      localStorage.removeItem("micraft_token");
      localStorage.removeItem("micraft_user");
    }
    const errorData = await response.json().catch(() => ({ detail: "API Error" }));
    throw new Error(errorData.detail || `HTTP Error ${response.status}`);
  }

  return response.json();
}

export const api = {
  login: async (email: string, password: string) => {
    return fetchWithAuth("/api/v1/auth/login", {
      method: "POST",
      body: JSON.stringify({ email, password }),
    });
  },

  getCurrentUser: async () => {
    return fetchWithAuth("/api/v1/auth/me");
  },

  getCompanies: async (params?: Record<string, string>) => {
    const searchParams = new URLSearchParams(params || {});
    return fetchWithAuth(`/api/v1/companies?${searchParams.toString()}`);
  },

  getCompanyDetail: async (id: number) => {
    return fetchWithAuth(`/api/v1/companies/${id}`);
  },

  classifyCompany: async (id: number) => {
    return fetchWithAuth(`/api/v1/companies/${id}/classify`, {
      method: "POST",
    });
  },

  classifyBatch: async () => {
    return fetchWithAuth("/api/v1/companies/classify-batch", {
      method: "POST",
    });
  },

  getHealth: async () => {
    return fetchWithAuth("/api/v1/health");
  },

  // Phase 4 & 5 Intelligence Endpoints
  getFullIntelligence: async (companyId: number) => {
    return fetchWithAuth(`/api/v1/companies/${companyId}/intelligence`);
  },

  runFullPipeline: async (companyId: number) => {
    return fetchWithAuth(`/api/v1/companies/${companyId}/run-full-pipeline`, {
      method: "POST",
    });
  },

  generateRequirement: async (companyId: number) => {
    return fetchWithAuth(`/api/v1/companies/${companyId}/generate-requirement`, {
      method: "POST",
    });
  },

  identifyDecisionMakers: async (companyId: number) => {
    return fetchWithAuth(`/api/v1/companies/${companyId}/identify-decision-makers`, {
      method: "POST",
    });
  },

  discoverContacts: async (companyId: number) => {
    return fetchWithAuth(`/api/v1/companies/${companyId}/discover-contacts`, {
      method: "POST",
    });
  },

  qualifyLead: async (companyId: number) => {
    return fetchWithAuth(`/api/v1/companies/${companyId}/qualify`, {
      method: "POST",
    });
  },

  scoreLead: async (companyId: number) => {
    return fetchWithAuth(`/api/v1/companies/${companyId}/score`, {
      method: "POST",
    });
  },

  recommendProduct: async (companyId: number) => {
    return fetchWithAuth(`/api/v1/companies/${companyId}/recommend-product`, {
      method: "POST",
    });
  },

  overrideQualification: async (companyId: number, status: string, reasoning?: string) => {
    return fetchWithAuth(`/api/v1/companies/${companyId}/qualification`, {
      method: "PUT",
      body: JSON.stringify({ status, reasoning }),
    });
  },

  verifyContact: async (contactId: number, verificationStatus: string) => {
    return fetchWithAuth(`/api/v1/companies/contacts/${contactId}/verify`, {
      method: "PUT",
      body: JSON.stringify({ verification_status: verificationStatus }),
    });
  },

  getScoreStats: async () => {
    return fetchWithAuth("/api/v1/companies/score-stats");
  },
};
