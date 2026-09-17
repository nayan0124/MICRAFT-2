"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ProtectedRoute } from "@/components/shell/ProtectedRoute";
import { LeadScoreRing } from "@/components/ui/LeadScoreRing";
import { OpportunityBadge } from "@/components/ui/OpportunityBadge";
import { api } from "@/lib/api";
import { usePipelineBoard, useUpdateLeadStage } from "@/hooks/useUnifiedLeads";
import { usePipelineWebSocket } from "@/hooks/usePipelineWebSocket";
import { useAuth } from "@/lib/AuthContext";
import { motion, AnimatePresence } from "framer-motion";
import {
  Kanban,
  Calendar,
  ChevronRight,
  ChevronLeft,
  Flame,
  TrendingUp,
  Plus,
  Radio,
  Users,
} from "lucide-react";

const PIPELINE_STAGES: { id: string; label: string }[] = [
  { id: "NEW_LEAD", label: "New Lead" },
  { id: "CONTACTED", label: "Contacted" },
  { id: "CONNECTED", label: "Connected" },
  { id: "REQUIREMENT_IDENTIFIED", label: "Requirement Identified" },
  { id: "DEMO_SCHEDULED", label: "Demo Scheduled" },
  { id: "DEMO_COMPLETED", label: "Demo Completed" },
  { id: "PROPOSAL_SHARED", label: "Proposal Shared" },
  { id: "NEGOTIATION", label: "Negotiation" },
  { id: "WON", label: "Won" },
  { id: "LOST", label: "Lost" },
];

export default function PipelinePage() {
  const { user, isAdmin, isSalesOwner } = useAuth();
  const [teamFilter, setTeamFilter] = useState<string>(isSalesOwner ? "my" : "all");

  const { data: pipelineData, isLoading } = usePipelineBoard({
    owner_scope: teamFilter !== "all" ? teamFilter : undefined,
  });
  const updateStageMutation = useUpdateLeadStage();
  const { isConnected } = usePipelineWebSocket();

  const board: Record<string, any[]> = (pipelineData as any)?.board || {};
  const totalLeads = (pipelineData as any)?.total_leads || 0;

  const handleMoveStage = async (companyId: number, currentStage: string, direction: "next" | "prev") => {
    const stageIds = PIPELINE_STAGES.map((s) => s.id);
    const ci = stageIds.indexOf(currentStage);
    let targetStage = currentStage;
    if (direction === "next" && ci < stageIds.length - 1) targetStage = stageIds[ci + 1];
    if (direction === "prev" && ci > 0) targetStage = stageIds[ci - 1];

    if (targetStage === currentStage) return;

    try {
      await updateStageMutation.mutateAsync({ leadId: companyId, stage: targetStage });
    } catch (err) {
      console.error("Failed to update stage:", err);
    }
  };

  return (
    <ProtectedRoute>
      <div className="space-y-8 px-6 py-8 max-w-7xl mx-auto">
        {/* ── HEADER ── */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-sans text-[#8B949E] bg-[#161A22] border border-white/10">
              <Kanban className="w-3.5 h-3.5 text-[#FF7B72]" />
              <span>Deal Progression</span>
            </div>
            <h1 className="font-serif text-4xl sm:text-5xl font-normal tracking-tight text-[#17191c] dark:text-white">
              {isSalesOwner ? "My Pipeline Kanban" : "Team Pipeline Kanban"}
            </h1>
            <p className="font-sans text-sm text-[#777b86] dark:text-[#a3a6af]">
              {isSalesOwner
                ? "Manage and advance your assigned deal progression in real-time."
                : "Visualize, filter, and oversee team-wide deal progression."}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 font-sans">
            {/* Team Filter Dropdown (Admin) or Toggle (Sales Owner) */}
            {isAdmin ? (
              <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[var(--surface-elevated)] backdrop-blur-md border border-[var(--border-subtle)] text-[var(--foreground)] text-xs">
                <Users className="w-3.5 h-3.5 text-cyan-400" />
                <select
                  value={teamFilter}
                  onChange={(e) => setTeamFilter(e.target.value)}
                  className="bg-transparent text-[var(--foreground)] text-xs font-bold focus:outline-none cursor-pointer"
                >
                  <option value="all" className="bg-[var(--card)] text-[var(--foreground)]">All Team Leads</option>
                  <option value="unassigned" className="bg-[var(--card)] text-[var(--foreground)]">Unassigned Leads Pool</option>
                  <option value="my" className="bg-[var(--card)] text-[var(--foreground)]">My Leads (Admin)</option>
                </select>
              </div>
            ) : (
              <div className="inline-flex p-0.5 rounded-full bg-[var(--surface-elevated)] border border-[var(--border-subtle)] text-xs">
                <button
                  onClick={() => setTeamFilter("my")}
                  className={`px-3 py-1 rounded-full text-xs font-bold transition-colors cursor-pointer ${
                    teamFilter === "my" ? "bg-cyan-500 text-slate-950" : "text-[var(--foreground-secondary)] hover:text-[var(--foreground)]"
                  }`}
                >
                  My Pipeline
                </button>
                <button
                  onClick={() => setTeamFilter("unassigned")}
                  className={`px-3 py-1 rounded-full text-xs font-bold transition-colors cursor-pointer ${
                    teamFilter === "unassigned" ? "bg-cyan-500 text-slate-950" : "text-[var(--foreground-secondary)] hover:text-[var(--foreground)]"
                  }`}
                >
                  Unassigned
                </button>
              </div>
            )}

            <div className="flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-semibold bg-[var(--surface-elevated)] backdrop-blur-md border border-[var(--border-subtle)] text-[var(--foreground)]">
              <span className={`w-2 h-2 rounded-full ${isConnected ? "bg-emerald-400 animate-pulse" : "bg-amber-400"}`} />
              <span className="text-[11px]">{isConnected ? "Real-time Live" : "Connecting..."}</span>
            </div>
            <div className="flex items-center gap-2 px-4 py-2 rounded-full text-xs font-semibold bg-[var(--surface-elevated)] backdrop-blur-md border border-[var(--border-subtle)] text-[var(--foreground)]">
              <TrendingUp className="w-3.5 h-3.5 text-[#FF7B72]" />
              <span>Active: {totalLeads}</span>
            </div>
          </div>
        </div>

        {/* ── KANBAN BOARD (Fixed 72-unit columns with horizontal scroll) ── */}
        <div className="relative">
          <div className="flex gap-4 overflow-x-auto pb-6 items-start min-h-[calc(100vh-18rem)] scrollbar-thin scrollbar-thumb-slate-300 dark:scrollbar-thumb-white/10 scrollbar-track-transparent">
            {PIPELINE_STAGES.map((stage) => {
              const stageCompanies = board[stage.id] || [];

              return (
                <div
                  key={stage.id}
                  className="w-72 shrink-0 rounded-[24px] p-4 bg-slate-100/90 dark:bg-[#131722]/85 backdrop-blur-xl border border-slate-200 dark:border-white/5 space-y-3 flex flex-col max-h-[calc(100vh-18rem)] shadow-lg"
                >
                  {/* Column Header */}
                  <div className="flex items-center justify-between pb-2 border-b border-slate-200 dark:border-white/10">
                    <span className="font-sans text-xs font-bold text-[var(--foreground)] truncate max-w-[160px]">
                      {stage.label}
                    </span>
                    <span className="w-5 h-5 rounded-full text-[10px] font-sans font-bold bg-slate-200 dark:bg-white/15 text-[var(--foreground)] flex items-center justify-center">
                      {stageCompanies.length}
                    </span>
                  </div>

                  {/* Cards with physical drag tilt & elevation */}
                  <div className="flex-1 overflow-y-auto space-y-3 pr-1">
                    <AnimatePresence>
                      {stageCompanies.map((comp) => {
                        const prod = comp.product_opportunity || "MES";
                        const conf = comp.opportunity_confidence || 0.9;
                        const scoreVal = comp.overall_score || 75;
                        const qualStatus = comp.qualification_status || "COLD";

                        return (
                          <motion.div
                            key={comp.id}
                            layout
                            initial={{ opacity: 0, y: 8 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, scale: 0.9 }}
                            whileHover={{ y: -2 }}
                            drag="y"
                            dragConstraints={{ top: 0, bottom: 0 }}
                            dragElastic={0.2}
                            whileDrag={{
                              scale: 1.03,
                              rotate: 2,
                              boxShadow: "0 20px 40px rgba(34, 211, 238, 0.25)",
                              zIndex: 50,
                            }}
                            transition={{ type: "spring", stiffness: 300, damping: 25 }}
                            className="p-4 rounded-[20px] bg-[var(--card)] backdrop-blur-md border border-slate-200 dark:border-white/5 space-y-3 shadow-md transition-shadow cursor-grab active:cursor-grabbing"
                          >
                            <div className="flex items-start justify-between gap-2">
                              <Link href={`/company/${comp.id}`} prefetch={true} className="flex-1 min-w-0">
                                <h4 className="font-sans text-xs font-bold text-[var(--foreground)] line-clamp-1 hover:underline">
                                  {comp.name}
                                </h4>
                                <p className="font-sans text-[10px] text-[var(--foreground-muted)] mt-0.5">
                                  {comp.industry}
                                </p>
                              </Link>
                              <LeadScoreRing score={scoreVal} size={32} strokeWidth={3} />
                            </div>

                            <OpportunityBadge opportunity={prod} confidence={conf} size="sm" />

                            <div className="flex items-center justify-between text-[10px] font-sans pt-2 border-t border-slate-200 dark:border-white/10 text-[var(--foreground-secondary)]">
                              <div className="flex items-center gap-1 truncate max-w-[120px]">
                                <span className="truncate">{comp.sales_owner ? `👤 ${comp.sales_owner}` : "Unassigned"}</span>
                              </div>
                              <span className={`px-2 py-0.5 rounded-full text-[9px] font-bold ${
                                qualStatus === "HOT"
                                  ? "bg-rose-500/15 text-rose-700 dark:text-[#FF7B72]"
                                  : "bg-slate-200 dark:bg-white/10 text-[var(--foreground-muted)]"
                              }`}>
                                {qualStatus}
                              </span>
                            </div>

                            <div className="flex items-center justify-between pt-1">
                              <button
                                onClick={() => handleMoveStage(comp.id, stage.id, "prev")}
                                disabled={
                                  PIPELINE_STAGES.findIndex(s => s.id === stage.id) === 0 ||
                                  (isSalesOwner && comp.sales_owner_id && comp.sales_owner_id !== user?.id)
                                }
                                aria-label={`Move ${comp.name} to previous stage`}
                                className="p-1 rounded-full text-[var(--foreground-muted)] hover:bg-slate-100 dark:hover:bg-white/10 disabled:opacity-30 cursor-pointer"
                                title="Move back"
                              >
                                <ChevronLeft className="w-3.5 h-3.5" />
                              </button>
                              <button
                                onClick={() => handleMoveStage(comp.id, stage.id, "next")}
                                disabled={
                                  PIPELINE_STAGES.findIndex(s => s.id === stage.id) === PIPELINE_STAGES.length - 1 ||
                                  (isSalesOwner && comp.sales_owner_id && comp.sales_owner_id !== user?.id)
                                }
                                aria-label={`Advance ${comp.name} to next stage`}
                                className="flex items-center gap-1 px-3 py-1 rounded-full text-[10px] font-sans font-bold bg-gradient-to-r from-[#FF7B72] to-[#E55B4C] text-white shadow-md shadow-[#FF7B72]/25 border-none disabled:opacity-30 cursor-pointer"
                                title="Advance stage"
                              >
                                <span>Advance</span>
                                <ChevronRight className="w-3 h-3" />
                              </button>
                            </div>
                          </motion.div>
                        );
                      })}
                    </AnimatePresence>
                  </div>

                  <button
                    aria-label={`Add lead to ${stage.label}`}
                    className="w-full py-2 rounded-full text-xs font-sans text-[var(--foreground-muted)] bg-slate-200/60 dark:bg-white/5 border-none flex items-center justify-center gap-1.5 hover:bg-slate-200 dark:hover:bg-white/10 transition-colors cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    Add Lead
                  </button>
                </div>
              );
            })}
          </div>
          {/* Subtle right-edge scroll fade indicator */}
          <div className="pointer-events-none absolute right-0 top-0 bottom-6 w-12 bg-gradient-to-l from-[#05070D]/80 to-transparent hidden md:block" />
        </div>
      </div>
    </ProtectedRoute>
  );
}
