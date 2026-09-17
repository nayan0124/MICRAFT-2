/**
 * Micraft Lead Intelligence Platform — TanStack React Query Client
 *
 * Configured with:
 * - 2-minute stale time (aligns with API Cache-Control: max-age=120)
 * - 3 retries with exponential backoff (skip retry on 4xx auth errors)
 * - Dev tools enabled in development
 */
import { QueryClient } from "@tanstack/react-query";

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      // Data is considered fresh for 2 minutes — matches backend Cache-Control
      staleTime: 2 * 60 * 1000,
      // Retry 3 times, but not on client errors (401, 403, 404)
      retry: (failureCount, error) => {
        if (error instanceof Error) {
          const msg = error.message.toLowerCase();
          if (msg.includes("session expired") || msg.includes("401") || msg.includes("403") || msg.includes("404")) {
            return false;
          }
        }
        return failureCount < 3;
      },
      retryDelay: (attemptIndex) => Math.min(1000 * 2 ** attemptIndex, 30000),
      // Keep previous data while fetching new page (UX: no loading flash on pagination)
      placeholderData: (previousData: unknown) => previousData,
    },
    mutations: {
      retry: false,
    },
  },
});

// ─── Query Keys (type-safe centralized key factory) ──────────────────────────

export const queryKeys = {
  // Module 10: Leads
  leads: {
    all: ["leads"] as const,
    list: (filters: Record<string, unknown>) => ["leads", "list", filters] as const,
    detail: (id: number) => ["leads", "detail", id] as const,
  },
  // Companies
  companies: {
    all: ["companies"] as const,
    list: (filters: Record<string, unknown>) => ["companies", "list", filters] as const,
    detail: (id: number) => ["companies", "detail", id] as const,
    intelligence: (id: number) => ["companies", "intelligence", id] as const,
  },
  // Module 11: Pipeline
  pipeline: {
    all: ["pipeline"] as const,
    board: () => ["pipeline", "board"] as const,
  },
  // Module 15: Follow-ups
  followUps: {
    all: ["follow-ups"] as const,
    list: (filters?: Record<string, string>) => ["follow-ups", "list", filters ?? {}] as const,
  },
  // Module 12: Smart Search
  search: {
    smart: (query: string) => ["search", "smart", query] as const,
  },
  // Dashboard Overview Aggregation
  dashboard: {
    all: ["dashboard"] as const,
    summary: () => ["dashboard", "summary"] as const,
  },
  // Auth
  auth: {
    me: ["auth", "me"] as const,
  },
} as const;
