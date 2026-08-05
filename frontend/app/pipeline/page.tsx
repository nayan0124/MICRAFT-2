"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ProtectedRoute } from "@/components/shell/ProtectedRoute";
import { LeadScoreRing } from "@/components/ui/LeadScoreRing";
import { OpportunityBadge } from "@/components/ui/OpportunityBadge";
import { INITIAL_COMPANIES, CompanyLead, PipelineStage } from "@/lib/mockData";
import { motion, AnimatePresence } from "framer-motion";
import {
  Kanban,
  Calendar,
  ChevronRight,
  ChevronLeft,
  Sparkles
} from "lucide-react";

const PIPELINE_STAGES: PipelineStage[] = [
  "New Lead",
  "Contacted",
  "Connected",
  "Requirement Identified",
  "Demo Scheduled",
  "Proposal Shared",
  "Negotiation",
  "Won",
];

export default function PipelinePage() {
  const [companies, setCompanies] = useState<CompanyLead[]>(INITIAL_COMPANIES);

  const handleMoveStage = (companyId: string, direction: "next" | "prev") => {
    setCompanies((prev) =>
      prev.map((comp) => {
        if (comp.id !== companyId) return comp;
        const currentIndex = PIPELINE_STAGES.indexOf(comp.salesStage);
        if (direction === "next" && currentIndex < PIPELINE_STAGES.length - 1) {
          return { ...comp, salesStage: PIPELINE_STAGES[currentIndex + 1] };
        } else if (direction === "prev" && currentIndex > 0) {
          return { ...comp, salesStage: PIPELINE_STAGES[currentIndex - 1] };
        }
        return comp;
      })
    );
  };

  return (
    <ProtectedRoute>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 py-2">
          <div>
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-black bg-[#88D20C]/15 text-[#88D20C] border border-[#88D20C]/30 mb-2">
              <Kanban className="w-3.5 h-3.5" />
              <span>Sales Pipeline Kanban Board</span>
            </div>
            <h1 className="text-3xl font-extrabold tracking-tight text-foreground">
              Sales Pipeline Kanban
            </h1>
            <p className="text-xs text-muted-foreground mt-1 font-semibold">
              Visualize lead progression across pipeline stages from discovery to closed deal.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <span className="text-xs text-muted-foreground font-bold px-3.5 py-2 bg-white/5 border border-white/10 rounded-xl">
              Active Deals: <span className="text-[#88D20C] font-black">{companies.length}</span>
            </span>
          </div>
        </div>

        {/* Horizontal Scrollable Kanban Columns Board */}
        <div className="flex gap-4 overflow-x-auto pb-6 pt-2 items-start min-h-[calc(100vh-14rem)]">
          {PIPELINE_STAGES.map((stage) => {
            const stageCompanies = companies.filter((c) => c.salesStage === stage);

            return (
              <div
                key={stage}
                className="w-72 shrink-0 glass-card p-3.5 space-y-3 bg-[#141824]/90 border border-white/10 flex flex-col max-h-[calc(100vh-16rem)]"
              >
                {/* Column Header */}
                <div className="flex items-center justify-between px-1 border-b border-white/10 pb-2.5">
                  <span className="text-xs font-extrabold text-foreground truncate max-w-[170px]">{stage}</span>
                  <span className="w-5 h-5 rounded-full bg-[#88D20C] text-[#030202] text-[10px] font-black flex items-center justify-center shadow-sm">
                    {stageCompanies.length}
                  </span>
                </div>

                {/* Cards Container */}
                <div className="flex-1 overflow-y-auto space-y-3 pr-1">
                  <AnimatePresence>
                    {stageCompanies.map((comp) => (
                      <motion.div
                        key={comp.id}
                        layout
                        initial={{ opacity: 0, scale: 0.95 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.95 }}
                        transition={{ duration: 0.2 }}
                      >
                        <div className="glass-card card-hover p-4 space-y-3 border border-white/10">
                          {/* Top row with company name & score ring */}
                          <div className="flex items-start justify-between gap-2">
                            <Link href={`/lead/${comp.id}`} className="hover:text-[#88D20C] transition-colors">
                              <h4 className="text-xs font-extrabold text-foreground line-clamp-1">{comp.name}</h4>
                              <p className="text-[10px] text-muted-foreground font-semibold">{comp.industry}</p>
                            </Link>
                            <LeadScoreRing score={comp.leadScore} size={34} strokeWidth={3} />
                          </div>

                          {/* Product Badge */}
                          <OpportunityBadge opportunity={comp.productFit} confidence={comp.productConfidence} size="sm" />

                          {/* Follow up & Owner */}
                          <div className="flex items-center justify-between text-[10px] text-muted-foreground pt-2 border-t border-white/10 font-bold">
                            <div className="flex items-center gap-1">
                              <Calendar className="w-3 h-3 text-[#88D20C]" />
                              <span>{comp.nextFollowUp}</span>
                            </div>
                            <span className="px-2 py-0.5 rounded bg-white/5 border border-white/10 font-bold text-foreground">
                              {comp.priority}
                            </span>
                          </div>

                          {/* Move Stage Controls */}
                          <div className="flex items-center justify-between pt-1">
                            <button
                              onClick={() => handleMoveStage(comp.id, "prev")}
                              disabled={PIPELINE_STAGES.indexOf(comp.salesStage) === 0}
                              className="p-1.5 rounded-lg bg-white/5 hover:bg-white/10 disabled:opacity-30 text-foreground text-[10px] font-bold transition-colors cursor-pointer"
                              title="Move Previous Stage"
                            >
                              <ChevronLeft className="w-3.5 h-3.5" />
                            </button>

                            <button
                              onClick={() => handleMoveStage(comp.id, "next")}
                              disabled={PIPELINE_STAGES.indexOf(comp.salesStage) === PIPELINE_STAGES.length - 1}
                              className="p-1 rounded-lg bg-[#88D20C] hover:bg-[#7abe08] disabled:opacity-30 text-[#030202] text-[10px] font-black transition-colors flex items-center gap-0.5 px-2.5 shadow-sm cursor-pointer"
                              title="Move Next Stage"
                            >
                              <span>Advance</span>
                              <ChevronRight className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      </motion.div>
                    ))}
                  </AnimatePresence>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </ProtectedRoute>
  );
}
