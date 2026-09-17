"use client";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api, LeadListParams } from "@/lib/api";
import { queryKeys } from "@/lib/query-client";
import type { UnifiedLeadRead, PaginatedLeadsResponse, SmartSearchResult, DashboardSummaryResponse } from "@/types/api";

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

// ─── Pipeline Stage Mutation Hook with Optimistic Updates ────────────────────

export function useUpdateLeadStage() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ leadId, stage }: { leadId: number; stage: string }) =>
      api.updateLeadStage(leadId, stage),
    onMutate: async ({ leadId, stage }) => {
      await queryClient.cancelQueries({ queryKey: queryKeys.pipeline.all });
      const previousData = queryClient.getQueriesData({ queryKey: queryKeys.pipeline.all });

      queryClient.setQueriesData({ queryKey: queryKeys.pipeline.all }, (old: any) => {
        if (!old || !old.board) return old;
        const newBoard: Record<string, any[]> = {};
        let movedLead: any = null;

        for (const [stg, leads] of Object.entries(old.board)) {
          newBoard[stg] = (leads as any[]).filter((l) => {
            if (l.id === leadId || l.company_id === leadId) {
              movedLead = { ...l, sales_stage: stage, stage: stage };
              return false;
            }
            return true;
          });
        }

        if (movedLead) {
          if (!newBoard[stage]) newBoard[stage] = [];
          newBoard[stage].push(movedLead);
        }

        return { ...old, board: newBoard };
      });

      return { previousData };
    },
    onError: (_err, _vars, context) => {
      if (context?.previousData) {
        for (const [queryKey, data] of context.previousData) {
          queryClient.setQueryData(queryKey, data);
        }
      }
    },
    onSettled: () => {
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
    staleTime: 60 * 1000,
  });
}

// ─── Follow-up Completion Mutation Hook with Optimistic Updates ──────────────

export function useCompleteFollowUp() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (taskId: number) => api.completeFollowUpTask(taskId),
    onMutate: async (taskId) => {
      await queryClient.cancelQueries({ queryKey: queryKeys.followUps.all });
      const previousData = queryClient.getQueriesData({ queryKey: queryKeys.followUps.all });

      queryClient.setQueriesData({ queryKey: queryKeys.followUps.all }, (old: any) => {
        if (!Array.isArray(old)) return old;
        return old.map((t: any) => (t.id === taskId ? { ...t, status: "COMPLETED", is_completed: true } : t));
      });

      return { previousData };
    },
    onError: (_err, _vars, context) => {
      if (context?.previousData) {
        for (const [queryKey, data] of context.previousData) {
          queryClient.setQueryData(queryKey, data);
        }
      }
    },
    onSettled: () => {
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

// ─── Dashboard Overview Summary Hook ──────────────────────────────────────────

export function useDashboardSummary() {
  return useQuery<DashboardSummaryResponse, Error>({
    queryKey: queryKeys.dashboard.summary(),
    queryFn: () => api.getDashboardSummary(),
    staleTime: 60 * 1000,
  });
}
