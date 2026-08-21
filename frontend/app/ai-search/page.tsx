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
  UserCheck,
  CheckCircle2,
  ChevronRight,
  Compass,
  Search,
} from "lucide-react";

import { AnimatedSearchBar } from "@/components/ui/AnimatedSearchBar";
import { SkeletonLoader } from "@/components/ui/SkeletonLoader";
import { api } from "@/lib/api";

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

  const [results, setResults] = useState<CompanyLead[]>(INITIAL_COMPANIES);


  const handleRunAISearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!promptInput.trim()) return;

    setIsSearching(true);
    try {
      // 1. NLP Query Parsing via backend Smart Search endpoint
      const smartRes = await api.smartSearch(promptInput);
      // Map parameter_chips (array of {label, value, color}) to display strings
      const chipLabels = (smartRes.parameter_chips || []).map(
        (c: { label: string; value: string }) => `${c.label}: ${c.value}`
      );
      setExtractedTags(chipLabels);

      // 2. Query matching leads with extracted parameters
      const params: Record<string, string> = { q: promptInput };
      const pf = smartRes.parsed_filters || {};
      if (pf.products?.[0]) params.product = pf.products[0];
      if (pf.locations?.[0]) params.location = pf.locations[0];

      const leadsRes = await api.getUnifiedLeads(params);
      // Cast to CompanyLead[] for now — full migration to UnifiedLeadRead planned in Phase 2
      setResults((leadsRes.leads || []) as unknown as CompanyLead[]);
    } catch (err) {
      console.error(err);
    } finally {
      setIsSearching(false);
    }
  };

  const selectSuggested = (txt: string) => {
    setPromptInput(txt);
  };

  return (
    <ProtectedRoute>
      <div className="max-w-5xl mx-auto space-y-8 px-6 py-8">
        {/* ── HEADER ── */}
        <div className="space-y-2">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-sans text-cyan-700 dark:text-[#8B949E] bg-[var(--surface-elevated)] border border-[var(--border-subtle)]">
            <Bot className="w-3.5 h-3.5 text-cyan-500" />
            <span>Natural Language Intent Parsing</span>
          </div>
          <h1 className="font-serif text-4xl sm:text-5xl font-normal tracking-tight text-[var(--foreground)]">
            Natural Language Lead Search
          </h1>
          <p className="font-sans text-sm text-[var(--foreground-secondary)] max-w-xl">
            Query B2B sales intelligence and software requirements using plain conversational English.
          </p>
        </div>

        {/* ── STEEP AI COMPOSER HERO SEARCH PANEL ── */}
        <GlassCard variant="neutral" interactive={false} className="p-8 space-y-6">
          <AnimatedSearchBar
            value={promptInput}
            onChange={setPromptInput}
            onSearch={() => handleRunAISearch(new Event('submit') as any)}
            placeholder="Ask Micraft AI: e.g. 'Show high-potential MES leads in Pune'..."
            isLoading={isSearching}
            resultCount={results.length}
          />

          {/* Suggested Prompts */}
          <div className="space-y-3 pt-3 border-t border-[#ececec] dark:border-[#2d3036]">
            <span className="text-xs font-sans text-[#979799] uppercase tracking-wider flex items-center gap-1.5">
              <Compass className="w-3.5 h-3.5 text-[#17191c] dark:text-white" />
              Suggested Prompts:
            </span>
            <div className="flex flex-wrap gap-2">
              {SUGGESTED_PROMPTS.map((p, idx) => (
                <button
                  key={idx}
                  onClick={() => selectSuggested(p)}
                  className="px-3.5 py-1.5 rounded-full text-xs font-sans bg-white/8 text-white border-none hover:bg-white/18 cursor-pointer transition-colors"
                >
                  "{p}"
                </button>
              ))}
            </div>
          </div>
        </GlassCard>

        {/* ── AI INTERPRETED FILTERS BAR ── */}
        <AnimatePresence>
          {extractedTags.length > 0 && (
            <motion.div
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              className="p-4 rounded-2xl bg-[#131722]/85 backdrop-blur-xl border-none flex flex-wrap items-center gap-2.5"
            >
              <span className="text-xs font-sans text-[#8B949E] uppercase tracking-wider mr-1">
                AI Interpreted Scope:
              </span>
              <div className="flex flex-wrap gap-2">
                {extractedTags.map((tag, idx) => (
                  <span
                    key={idx}
                    className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full text-xs font-sans font-bold bg-gradient-to-r from-[#FF7B72] to-[#E55B4C] text-white shadow-md shadow-[#FF7B72]/20 border-none"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    {tag}
                  </span>
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* ── RESULTS SECTION ── */}
        <div className="space-y-4">
          <div className="flex items-center justify-between text-xs font-sans text-[#8B949E]">
            <span>Matching Corporate Leads ({isSearching ? "..." : results.length})</span>
            <span>Sorted by AI Relevance Score</span>
          </div>

          {isSearching ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <SkeletonLoader type="card" count={4} />
            </div>
          ) : results.length === 0 ? (
            <GlassCard variant="neutral" interactive={false} className="p-12 text-center space-y-3">
              <Search className="w-10 h-10 mx-auto text-[#8B949E]" />
              <h3 className="font-serif text-lg font-normal text-white">
                No matching leads found
              </h3>
              <p className="font-sans text-xs text-[#8B949E]">
                Try relaxing your search terms or pick one of the suggested AI prompts above.
              </p>
            </GlassCard>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {results.map((comp) => (
                <GlassCard
                  key={comp.id}
                  variant="neutral"
                  interactive
                  className="p-6 space-y-4 flex flex-col justify-between"
                >
                  <div className="space-y-3">
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-gradient-to-r from-[#FF7B72] to-[#E55B4C] text-white font-serif text-base font-bold flex items-center justify-center shrink-0 shadow-md">
                          {comp.name.charAt(0)}
                        </div>
                        <div>
                          <h3 className="font-sans text-base font-bold text-white leading-tight">
                            {comp.name}
                          </h3>
                          <p className="font-sans text-xs text-[#8B949E] mt-0.5">
                            {comp.industry}
                          </p>
                        </div>
                      </div>
                      <span className="text-xs font-sans font-bold px-3 py-1 rounded-full bg-white/10 text-white border-none">
                        {comp.leadScore}pt
                      </span>
                    </div>

                    <p className="font-sans text-xs text-[#C9D1D9] line-clamp-2 leading-relaxed">
                      {comp.description || comp.aiQualification.potentialRequirement}
                    </p>

                    <div className="p-3 rounded-2xl bg-white/6 border-none space-y-1 text-xs font-sans">
                      <div className="text-[10px] text-[#8B949E] uppercase tracking-wider">
                        Target Contact Persona:
                      </div>
                      {comp.decisionMakers.slice(0, 1).map((dm) => (
                        <div key={dm.id} className="font-medium text-white flex items-center gap-1.5">
                          <UserCheck className="w-3.5 h-3.5 text-[#FF7B72]" />
                          <span>{dm.name} — <span className="text-[#8B949E]">{dm.role}</span></span>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="pt-3 border-t border-[#ececec] dark:border-[#2d3036] flex items-center justify-between">
                    <OpportunityBadge opportunity={comp.productFit} confidence={comp.productConfidence} size="sm" />
                    <Link href={`/lead/${comp.id}`}>
                      <ClayButton variant="ghost" size="sm">
                        <span>View Profile →</span>
                      </ClayButton>
                    </Link>
                  </div>
                </GlassCard>
              ))}
            </div>
          )}
        </div>
      </div>
    </ProtectedRoute>
  );
}
