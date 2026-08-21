"use client";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api, LeadListParams } from "@/lib/api";
import { queryKeys } from "@/lib/query-client";
import type { UnifiedLeadRead, PaginatedLeadsResponse, SmartSearchResult } from "@/types/api";

// ─── Module 10: Unified Leads Query Hook ──────────────────────────────────────

export function useUnifiedLeads(params?: LeadListParams) {
  return useQuery<PaginatedLeadsResponse, Error>({
    queryKey: queryKeys.leads.list((params as Record<string, unknown>) || {}),
    queryFn: () => api.getUnifiedLeads(params),
    staleTime: 2 * 60 * 1000, // 2 minutes
  });
}

// ─── Single Lead Detail Hook ──────────────────────────────────────────────────

export function useLeadDetail(id: number) {
  return useQuery<UnifiedLeadRead, Error>({
    queryKey: queryKeys.leads.detail(id),
    queryFn: () => api.getLeadDetail(id),
    enabled: !!id && !isNaN(id),
  });
}

// ─── Module 1-3: Companies List Hook ──────────────────────────────────────────

export function useCompanies(params?: Record<string, string | number>) {
  return useQuery({
    queryKey: queryKeys.companies.list(params || {}),
    queryFn: () => api.getCompanies(params),
  });
}

// ─── Module 11: Pipeline Board Hook ───────────────────────────────────────────

export function usePipelineBoard(params?: { owner_scope?: string }) {
  return useQuery({
    queryKey: [...queryKeys.pipeline.board(), params?.owner_scope || "all"],
    queryFn: () => api.getPipelineBoard(params),
  });
}

// ─── Pipeline Stage Mutation Hook ─────────────────────────────────────────────

export function useUpdateLeadStage() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ leadId, stage }: { leadId: number; stage: string }) =>
      api.updateLeadStage(leadId, stage),
    onSuccess: () => {
      // Invalidate pipeline board and leads list so UI instantly updates
      queryClient.invalidateQueries({ queryKey: queryKeys.pipeline.all });
      queryClient.invalidateQueries({ queryKey: queryKeys.leads.all });
    },
  });
}

// ─── Module 15: Follow-ups Hook ───────────────────────────────────────────────

export function useFollowUpTasks(params?: string | Record<string, string>) {
  const filterKey = typeof params === "string" ? { status: params } : params;
  return useQuery({
    queryKey: queryKeys.followUps.list(filterKey),
    queryFn: () => api.getFollowUpTasks(params),
  });
}

// ─── Follow-up Completion Mutation Hook ──────────────────────────────────────

export function useCompleteFollowUp() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (taskId: number) => api.completeFollowUpTask(taskId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.followUps.all });
    },
  });
}

// ─── Module 12: Smart Search Query Hook ───────────────────────────────────────

export function useSmartSearch(query: string, enabled = false) {
  return useQuery<SmartSearchResult, Error>({
    queryKey: queryKeys.search.smart(query),
    queryFn: () => api.smartSearch(query),
    enabled: enabled && query.trim().length > 0,
  });
}
