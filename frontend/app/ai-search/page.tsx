"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ProtectedRoute } from "@/components/shell/ProtectedRoute";
import { GlassCard } from "@/components/ui/GlassCard";
import { ClayButton } from "@/components/ui/ClayButton";
import { OpportunityBadge } from "@/components/ui/OpportunityBadge";
import { INITIAL_COMPANIES, CompanyLead } from "@/lib/mockData";
import { motion, AnimatePresence } from "framer-motion";
import {
  Bot,
  Sparkles,
  ArrowRight,
  UserCheck,
  CheckCircle2,
  ChevronRight
} from "lucide-react";

const SUGGESTED_PROMPTS = [
  "Show high-potential MES leads in Pune",
  "Find corporate law firms requiring DMS in Mumbai",
  "Find courier dispatch operators with 100+ delivery vans",
  "Show Plant Heads at automotive manufacturers in Maharashtra",
];

export default function AISearchPage() {
  const [promptInput, setPromptInput] = useState("Show high-potential MES leads in Pune");
  const [isSearching, setIsSearching] = useState(false);
  const [extractedTags, setExtractedTags] = useState<string[]>([
    "Software Need: MES",
    "Location: Pune, MH",
    "Industry: Automotive & Industrial",
    "Score: >85",
  ]);

  const [results] = useState<CompanyLead[]>(INITIAL_COMPANIES);

  const handleRunAISearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (!promptInput.trim()) return;

    setIsSearching(true);
    setTimeout(() => {
      const lower = promptInput.toLowerCase();
      const tags = [];
      if (lower.includes("mes")) tags.push("Software Need: MES");
      if (lower.includes("dms")) tags.push("Software Need: DMS");
      if (lower.includes("courier")) tags.push("Software Need: Courier");
      if (lower.includes("pune")) tags.push("Location: Pune, MH");
      if (lower.includes("mumbai")) tags.push("Location: Mumbai, MH");
      if (lower.includes("high") || lower.includes("potential")) tags.push("Score: >85");

      setExtractedTags(tags.length > 0 ? tags : ["AI Natural Language Match", "Intelligent Scope"]);
      setIsSearching(false);
    }, 800);
  };

  const selectSuggested = (txt: string) => {
    setPromptInput(txt);
  };

  return (
    <ProtectedRoute>
      <div className="max-w-5xl mx-auto space-y-6">
        {/* Header */}
        <div>
          <h1 className="text-2xl font-black text-[#04344C] dark:text-white tracking-tight flex items-center gap-2">
            <Bot className="w-7 h-7 text-[#04344C] dark:text-[#B0EDF9]" />
            AI Natural Language Command Center
          </h1>
          <p className="text-xs text-[#0D4E67] dark:text-[#B0EDF9] mt-1">
            Query your B2B lead intelligence database using plain conversational English.
          </p>
        </div>

        {/* Hero AI Search Area */}
        <GlassCard glow className="p-8 space-y-5 bg-gradient-to-tr from-[#04344C] via-[#0A5B82] to-[#04344C] text-white border border-[#B0EDF9]/40 shadow-2xl">
          <form onSubmit={handleRunAISearch} className="space-y-4">
            <div className="relative">
              <Sparkles className="w-5 h-5 absolute left-4 top-4 text-[#B0EDF9]" />
              <input
                type="text"
                value={promptInput}
                onChange={(e) => setPromptInput(e.target.value)}
                placeholder="Ask Micraft AI: e.g. 'Show high-potential MES leads in Pune'..."
                className="glass-input w-full pl-12 pr-36 py-3.5 text-sm font-bold shadow-2xl text-[#04344C] bg-white dark:bg-[#062837] dark:text-white"
              />
              <div className="absolute right-2 top-2">
                <ClayButton type="submit" variant="secondary" size="md" disabled={isSearching}>
                  {isSearching ? (
                    <span className="flex items-center gap-1.5">
                      <span className="w-3.5 h-3.5 border-2 border-[#04344C]/40 border-t-[#04344C] rounded-full animate-spin" />
                      Interpreting...
                    </span>
                  ) : (
                    <span className="flex items-center gap-1.5">
                      <span>Query AI</span>
                      <ArrowRight className="w-4 h-4" />
                    </span>
                  )}
                </ClayButton>
              </div>
            </div>
          </form>

          {/* Suggested Prompt Chips */}
          <div className="space-y-2">
            <span className="text-[10px] font-extrabold text-[#B0EDF9] uppercase tracking-wider">
              Suggested AI Natural Language Prompts:
            </span>
            <div className="flex flex-wrap gap-2">
              {SUGGESTED_PROMPTS.map((p, idx) => (
                <button
                  key={idx}
                  onClick={() => selectSuggested(p)}
                  className="px-3.5 py-1.5 rounded-xl bg-[#B0EDF9]/20 hover:bg-[#B0EDF9]/35 text-white text-xs font-bold border border-[#B0EDF9]/40 transition-all text-left shadow-sm cursor-pointer"
                >
                  "{p}"
                </button>
              ))}
            </div>
          </div>
        </GlassCard>

        {/* Interpreted Filters pill bar */}
        <AnimatePresence>
          {extractedTags.length > 0 && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              className="flex items-center gap-2 p-3 rounded-xl glass-panel border border-[#04344C]/15 dark:border-white/10 text-xs"
            >
              <span className="font-extrabold text-[#0D4E67] dark:text-[#6ECFE3] uppercase text-[10px]">AI Interpreted Filters:</span>
              <div className="flex flex-wrap gap-2">
                {extractedTags.map((tag, idx) => (
                  <span
                    key={idx}
                    className="px-2.5 py-0.5 rounded-full bg-[#04344C] text-[#B0EDF9] font-bold text-xs shadow-sm flex items-center gap-1 border border-[#B0EDF9]/30"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5 text-[#B0EDF9]" />
                    {tag}
                  </span>
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Results Cards / Hybrid Table */}
        <div className="space-y-4">
          <div className="flex items-center justify-between text-xs text-[#0D4E67] dark:text-[#B0EDF9] font-bold">
            <span>Matching Corporate Leads ({results.length})</span>
            <span>Sorted by AI Relevance Score</span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {results.map((comp) => (
              <GlassCard key={comp.id} interactive className="p-6 space-y-4 flex flex-col justify-between border-[#04344C]/15 dark:border-white/10">
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-[#04344C] border border-[#B0EDF9]/30 flex items-center justify-center font-black text-[#B0EDF9]">
                        {comp.name.charAt(0)}
                      </div>
                      <div>
                        <h3 className="font-extrabold text-[#04344C] dark:text-white text-base">{comp.name}</h3>
                        <p className="text-xs text-[#0D4E67] dark:text-[#6ECFE3] font-bold">{comp.industry}</p>
                      </div>
                    </div>
                    <span className="text-sm font-black text-[#04344C] dark:text-[#B0EDF9]">{comp.leadScore}pt</span>
                  </div>

                  <p className="text-xs text-[#0D4E67] dark:text-slate-300 line-clamp-2 leading-relaxed font-medium">
                    {comp.description || comp.aiQualification.potentialRequirement}
                  </p>

                  <div className="p-3 rounded-xl bg-[#B0EDF9]/20 dark:bg-slate-900/60 border border-[#04344C]/15 dark:border-white/10 space-y-1 text-xs">
                    <div className="font-bold text-[#04344C] dark:text-slate-300">Target Contact Persona:</div>
                    {comp.decisionMakers.slice(0, 1).map((dm) => (
                      <div key={dm.id} className="text-[#04344C] dark:text-[#B0EDF9] font-extrabold flex items-center gap-1.5">
                        <UserCheck className="w-3.5 h-3.5 text-[#04344C] dark:text-[#B0EDF9]" />
                        <span>{dm.name} — {dm.role}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="pt-3 border-t border-[#04344C]/15 dark:border-white/10 flex items-center justify-between">
                  <OpportunityBadge opportunity={comp.productFit} confidence={comp.productConfidence} size="sm" />
                  <Link href={`/lead/${comp.id}`}>
                    <ClayButton variant="glass" size="sm">
                      <span>View Profile</span>
                      <ChevronRight className="w-3.5 h-3.5" />
                    </ClayButton>
                  </Link>
                </div>
              </GlassCard>
            ))}
          </div>
        </div>
      </div>
    </ProtectedRoute>
  );
}
