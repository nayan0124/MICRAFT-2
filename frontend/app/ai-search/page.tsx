"use client";

import React, { useState, useEffect, useMemo } from "react";
import { ProtectedRoute } from "@/components/shell/ProtectedRoute";
import { GlassCard } from "@/components/ui/GlassCard";
import { ClayButton } from "@/components/ui/ClayButton";
import { AnimatedSearchBar } from "@/components/ui/AnimatedSearchBar";
import { CompanyCard } from "@/components/ui/CompanyCard";
import { SkeletonLoader } from "@/components/ui/SkeletonLoader";
import { UnifiedLeadRead } from "@/types/api";
import { api } from "@/lib/api";
import { motion, AnimatePresence } from "framer-motion";
import { cardStaggerContainer } from "@/lib/motion";
import {
  Bot,
  Compass,
  Search,
  X,
  SlidersHorizontal,
  ArrowUpDown,
  Factory,
  FileText,
  Truck,
  MapPin,
  Sparkles,
  CheckCircle2,
  Building2,
  FilterX
} from "lucide-react";

const SUGGESTED_PROMPTS = [
  "Show high-potential MES leads in Pune",
  "Find corporate law firms requiring DMS in Mumbai",
  "Find courier dispatch operators with 100+ delivery vans",
  "Show Plant Heads at automotive manufacturers in Maharashtra",
];

interface InterpretedFilterChip {
  id: string;
  type: "product" | "location" | "score" | "industry" | "status" | "keyword";
  label: string;
  value: string;
}

export default function AISearchPage() {
  const [promptInput, setPromptInput] = useState("");
  const [isSearching, setIsSearching] = useState(false);
  const [activeChips, setActiveChips] = useState<InterpretedFilterChip[]>([]);
  const [results, setResults] = useState<UnifiedLeadRead[]>([]);
  const [hasSearched, setHasSearched] = useState(false);
  const [searchMethod, setSearchMethod] = useState<string | null>(null);
  const [sortBy, setSortBy] = useState<"relevance" | "score_desc" | "score_asc" | "name_asc" | "date_desc">("relevance");

  // Execute NLP Query & Fetch Leads
  const executeSearch = async (queryText: string, customChips?: InterpretedFilterChip[]) => {
    if (!queryText.trim() && (!customChips || customChips.length === 0)) return;

    setIsSearching(true);
    setHasSearched(true);

    try {
      let currentChips = customChips;

      // 1. If no custom chips provided, parse NLP query through Smart Search endpoint
      if (!currentChips) {
        const smartRes = await api.smartSearch(queryText);
        setSearchMethod((smartRes as any)?.generation_method || null);
        const parsed = smartRes.filters || {};
        const newChips: InterpretedFilterChip[] = [];

        if (parsed.product) {
          newChips.push({ id: `p-${Date.now()}`, type: "product", label: "Product", value: parsed.product });
        }
        if (parsed.location) {
          newChips.push({ id: `l-${Date.now()}`, type: "location", label: "Location", value: parsed.location });
        }
        if (parsed.min_score) {
          newChips.push({ id: `s-${Date.now()}`, type: "score", label: "Score", value: `≥ ${parsed.min_score}` });
        }
        if (parsed.status) {
          newChips.push({ id: `st-${Date.now()}`, type: "status", label: "Status", value: parsed.status });
        }
        if (parsed.industry) {
          newChips.push({ id: `ind-${Date.now()}`, type: "industry", label: "Industry", value: parsed.industry });
        }

        currentChips = newChips;
        setActiveChips(newChips);
      }

      // 2. Build Query Parameters for /leads endpoint from active chips
      const params: Record<string, any> = { limit: 30 };

      currentChips.forEach((chip) => {
        if (chip.type === "product") params.product = chip.value;
        if (chip.type === "location") params.location = chip.value;
        if (chip.type === "score") {
          const scoreNum = chip.value.replace(/[^0-9]/g, "");
          if (scoreNum) params.min_score = Number(scoreNum);
        }
        if (chip.type === "status") params.status = chip.value;
        if (chip.type === "industry") params.industry = chip.value;
      });

      // If no structural chips, pass raw search query
      if (currentChips.length === 0 && queryText.trim()) {
        params.q = queryText.trim();
      }

      const leadsRes = await api.getUnifiedLeads(params);
      const leadsList = (leadsRes.leads || []) as UnifiedLeadRead[];
      setResults(leadsList);
    } catch (err) {
      console.error("AI Search execution failed:", err);
      // Fallback: try direct text query
      try {
        const fallbackRes = await api.getUnifiedLeads({ q: queryText.trim(), limit: 30 });
        setResults((fallbackRes.leads || []) as UnifiedLeadRead[]);
      } catch {
        setResults([]);
      }
    } finally {
      setIsSearching(false);
    }
  };

  // Run initial search on mount
  useEffect(() => {
    executeSearch(promptInput, activeChips);
  }, []);

  // Handle Suggested Prompt Click
  const handleSelectSuggested = (prompt: string) => {
    setPromptInput(prompt);
    executeSearch(prompt);
  };

  // Remove individual interpreted chip and re-run search immediately
  const handleRemoveChip = (chipId: string) => {
    const updated = activeChips.filter((c) => c.id !== chipId);
    setActiveChips(updated);
    executeSearch(promptInput, updated);
  };

  // Clear all chips
  const handleClearAllChips = () => {
    setActiveChips([]);
    executeSearch(promptInput, []);
  };

  // Sort results
  const sortedResults = useMemo(() => {
    const list = [...results];
    const getScore = (item: UnifiedLeadRead) =>
      item.score?.overall_score ?? (item as any).lead_score_cached ?? (item as any).lead_score ?? 0;

    switch (sortBy) {
      case "score_desc":
        return list.sort((a, b) => getScore(b) - getScore(a));
      case "score_asc":
        return list.sort((a, b) => getScore(a) - getScore(b));
      case "name_asc":
        return list.sort((a, b) => (a.name || "").localeCompare(b.name || ""));
      case "date_desc":
        return list.sort((a, b) => new Date(b.created_at || 0).getTime() - new Date(a.created_at || 0).getTime());
      case "relevance":
      default:
        return list;
    }
  }, [results, sortBy]);

  return (
    <ProtectedRoute>
      <div className="max-w-5xl mx-auto space-y-8 px-4 sm:px-6 py-8">
        {/* ── HEADER ── */}
        <div className="space-y-2">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-sans text-cyan-400 bg-cyan-500/10 border border-cyan-500/20">
            <Bot className="w-3.5 h-3.5" />
            <span>Natural Language Intent Parsing</span>
          </div>
          <h1 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-normal tracking-tight text-[var(--foreground)]">
            Natural Language Lead Search
          </h1>
          <p className="font-sans text-sm text-[var(--foreground-muted)] max-w-xl">
            Query B2B sales intelligence and software requirements using plain conversational English.
          </p>
        </div>

        {/* ── SEARCH HERO PANEL ── */}
        <GlassCard variant="neutral" interactive={false} className="p-6 sm:p-8 space-y-6">
          <AnimatedSearchBar
            value={promptInput}
            onChange={setPromptInput}
            onSearch={() => executeSearch(promptInput)}
            placeholder="Ask Micraft AI: e.g. 'Show high-potential MES leads in Pune'..."
            isLoading={isSearching}
            resultCount={results.length}
          />

          {/* Clickable Suggested Prompts */}
          <div className="space-y-3 pt-4 border-t border-[var(--border-subtle)]">
            <span className="text-xs font-sans text-[var(--foreground-muted)] uppercase tracking-wider flex items-center gap-1.5 font-medium">
              <Compass className="w-3.5 h-3.5 text-cyan-400" />
              Suggested AI Prompts:
            </span>
            <div className="flex flex-wrap gap-2">
              {SUGGESTED_PROMPTS.map((p, idx) => (
                <button
                  key={idx}
                  onClick={() => handleSelectSuggested(p)}
                  className="px-3.5 py-1.5 rounded-full text-xs font-sans bg-white/[0.04] dark:bg-white/[0.03] text-[var(--foreground)] border border-white/10 hover:border-cyan-500/40 hover:bg-cyan-500/10 hover:text-cyan-400 cursor-pointer transition-all duration-200"
                >
                  "{p}"
                </button>
              ))}
            </div>
          </div>
        </GlassCard>

        {/* ── REMOVABLE AI INTERPRETED CHIPS BAR ── */}
        <AnimatePresence>
          {activeChips.length > 0 && (
            <motion.div
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              className="p-4 rounded-2xl bg-white/[0.03] dark:bg-[#161B22]/80 backdrop-blur-xl border border-white/10 flex flex-wrap items-center justify-between gap-3 shadow-sm"
            >
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-xs font-sans text-[var(--foreground-muted)] uppercase tracking-wider font-semibold mr-1 flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-cyan-400" />
                  Interpreted Scope:
                </span>
                {activeChips.map((chip) => (
                  <span
                    key={chip.id}
                    className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-sans font-medium bg-gradient-to-r from-cyan-500/15 to-teal-500/15 text-cyan-300 border border-cyan-500/30 shadow-sm"
                  >
                    <span>{chip.label}:</span>
                    <strong className="text-white font-bold">{chip.value}</strong>
                    <button
                      onClick={() => handleRemoveChip(chip.id)}
                      title={`Remove ${chip.label} filter`}
                      className="ml-1 p-0.5 rounded-full hover:bg-white/20 text-cyan-300 hover:text-white cursor-pointer transition-colors"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </span>
                ))}
              </div>

              <button
                onClick={handleClearAllChips}
                className="text-xs font-sans text-[var(--foreground-muted)] hover:text-rose-400 transition-colors flex items-center gap-1 cursor-pointer"
              >
                <FilterX className="w-3.5 h-3.5" />
                <span>Clear Filters</span>
              </button>
            </motion.div>
          )}
        </AnimatePresence>

        {/* ── RESULTS SECTION ── */}
        <div className="space-y-4">
          {/* Header Row: Result Count & Sort Dropdown */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs font-sans text-[var(--foreground-muted)]">
            <span className="font-medium text-sm text-[var(--foreground)]">
              Matching Corporate Leads ({isSearching ? "..." : sortedResults.length})
            </span>

            <div className="flex items-center gap-2">
              <span className="flex items-center gap-1">
                <ArrowUpDown className="w-3.5 h-3.5 text-cyan-400" />
                Sort:
              </span>
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as any)}
                className="px-2.5 py-1 rounded-lg bg-white/[0.04] dark:bg-[#161B22] border border-white/10 text-[var(--foreground)] text-xs focus:outline-none focus:border-cyan-500 cursor-pointer transition-colors"
              >
                <option value="relevance" className="bg-[#161B22] text-white">AI Relevance Score</option>
                <option value="score_desc" className="bg-[#161B22] text-white">Highest Lead Score (0-100)</option>
                <option value="score_asc" className="bg-[#161B22] text-white">Lowest Lead Score</option>
                <option value="name_asc" className="bg-[#161B22] text-white">Company Name (A-Z)</option>
                <option value="date_desc" className="bg-[#161B22] text-white">Recently Added</option>
              </select>
            </div>
          </div>

          {/* Loading Shimmer */}
          {isSearching ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              <SkeletonLoader type="card" count={6} />
            </div>
          ) : sortedResults.length === 0 ? (
            /* Tailored No Match State */
            <GlassCard variant="neutral" interactive={false} className="p-12 text-center space-y-4">
              <Search className="w-12 h-12 mx-auto text-[var(--foreground-muted)] opacity-60" />
              <div className="space-y-1">
                <h3 className="font-serif text-lg font-normal text-[var(--foreground)]">
                  No matching corporate leads found
                </h3>
                <p className="font-sans text-xs text-[var(--foreground-muted)] max-w-md mx-auto leading-relaxed">
                  No companies currently match the interpreted scope. Try removing specific filter chips above, widening your location, or picking one of the suggested prompts.
                </p>
              </div>

              {activeChips.length > 0 && (
                <ClayButton variant="secondary" size="sm" onClick={handleClearAllChips}>
                  <FilterX className="w-3.5 h-3.5" />
                  <span>Clear Interpreted Filters</span>
                </ClayButton>
              )}
            </GlassCard>
          ) : (
            /* Staggered Results Grid */
            <motion.div
              variants={cardStaggerContainer}
              initial="hidden"
              animate="show"
              className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
            >
              {sortedResults.map((company, i) => (
                <CompanyCard key={company.id} company={company} index={i} />
              ))}
            </motion.div>
          )}
        </div>
      </div>
    </ProtectedRoute>
  );
}
