"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Search, Building2, MapPin, ArrowRight, SlidersHorizontal, RefreshCw, AlertCircle } from "lucide-react";
import { motion } from "framer-motion";
import { GlassCard } from "@/components/ui/GlassCard";
import { OpportunityBadge } from "@/components/ui/OpportunityBadge";
import { PillButton } from "@/components/ui/PillButton";
import { useUnifiedLeads } from "@/hooks/useUnifiedLeads";
import { useDebounce } from "@/hooks/useDebounce";
import { useAuth } from "@/lib/AuthContext";
import { api } from "@/lib/api";
import { INITIAL_COMPANIES } from "@/lib/mockData";

export default function LeadsPage() {
  const { user, isAdmin, isSalesOwner } = useAuth();
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedFilter, setSelectedFilter] = useState("all");
  const [ownerScope, setOwnerScope] = useState<string>("my"); // "my", "unassigned", "all"

  const debouncedQuery = useDebounce(searchQuery, 500);

  // Fetch unified leads via TanStack Query hook with 500ms debounce and role scoping
  const effectiveScope = isSalesOwner ? ownerScope : (ownerScope === "my" ? "all" : ownerScope);
  const { data, isLoading, isError, refetch } = useUnifiedLeads({
    q: debouncedQuery.trim() || undefined,
    product: selectedFilter !== "all" ? selectedFilter.toUpperCase() : undefined,
    owner_scope: effectiveScope !== "all" ? effectiveScope : undefined,
    limit: 24,
  });

  // Use API response leads or fallback to INITIAL_COMPANIES if unauthenticated/offline
  const rawLeads = data?.leads;
  const isUsingFallback = isError || (!isLoading && !rawLeads);

  const leads = rawLeads || (isUsingFallback ? INITIAL_COMPANIES.map((c) => ({
    id: c.id,
    name: c.name,
    industry: c.industry,
    city: c.city,
    state: c.state,
    size_range: c.employeeCount,
    product_opportunity: (c.productFit as string) === "MES Software" ? "MES" : (c.productFit as string) === "DMS Software" ? "DMS" : (c.productFit as string) === "Courier Management Software" ? "COURIER" : "MULTIPLE",
    opportunity_confidence: Math.round((c.productConfidence || 0.88) * 100),
    score: { overall_score: c.leadScore || 85 },
  })) : []);

  // Client-side filtering when using fallback data
  const filteredLeads = isUsingFallback
    ? leads.filter((c) => {
        const matchesQuery = !searchQuery.trim() ||
          c.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
          c.industry.toLowerCase().includes(searchQuery.toLowerCase()) ||
          (c.city && c.city.toLowerCase().includes(searchQuery.toLowerCase()));
        const matchesFilter = selectedFilter === "all" ||
          c.product_opportunity.toLowerCase() === selectedFilter.toLowerCase();
        return matchesQuery && matchesFilter;
      })
    : leads;

  return (
    <div className="space-y-6 font-sans">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 animate-fade-in-up">
        <div>
          <h1 className="text-3xl font-extrabold text-[var(--foreground)] tracking-tight flex items-center gap-2">
            <Building2 className="w-7 h-7 text-cyan-500" />
            <span>Company Discovery &amp; AI Leads</span>
          </h1>
          <p className="text-xs sm:text-sm text-[var(--foreground-secondary)] mt-1">
            Discover B2B prospect companies filtered by operational software needs and digital indicators.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <Link href="/companies">
            <PillButton variant="secondary" size="sm">
              <SlidersHorizontal className="w-4 h-4" />
              <span>Dense Table View</span>
            </PillButton>
          </Link>
        </div>
      </div>

      {/* Natural Language Smart Search Bar & Filters */}
      <GlassCard className="p-4 space-y-4 animate-fade-in-up delay-100">
        <div className="flex items-center gap-3 px-4 py-2.5 rounded-full bg-[var(--surface-elevated)] border border-[var(--border-subtle)]">
          <Search className="w-5 h-5 text-cyan-500 shrink-0" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by company name, location, or industry (e.g. Pune MES Manufacturing)..."
            className="w-full bg-transparent text-sm text-[var(--foreground)] placeholder-[var(--foreground-muted)] focus:outline-none"
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery("")}
              aria-label="Clear search query"
              className="text-xs text-[var(--foreground-secondary)] hover:text-[var(--foreground)] cursor-pointer"
            >
              Clear
            </button>
          )}
        </div>

        {/* Role Scoping Segmented Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-2 pb-1 border-b border-[var(--border-subtle)]">
          <div className="flex items-center gap-2">
            <span className="text-[11px] font-bold text-[var(--foreground-secondary)] uppercase tracking-wider">
              {isSalesOwner ? "Lead View:" : "Ownership Scope:"}
            </span>
            {isSalesOwner ? (
              <div className="inline-flex p-1 rounded-xl bg-[var(--surface-elevated)] border border-[var(--border-subtle)]">
                <button
                  onClick={() => setOwnerScope("my")}
                  className={`px-3 py-1 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                    ownerScope === "my"
                      ? "bg-cyan-500 text-slate-950 font-bold shadow-[0_0_10px_rgba(34,211,238,0.3)]"
                      : "text-[var(--foreground-secondary)] hover:text-[var(--foreground)]"
                  }`}
                >
                  My Assigned Leads
                </button>
                <button
                  onClick={() => setOwnerScope("unassigned")}
                  className={`px-3 py-1 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                    ownerScope === "unassigned"
                      ? "bg-cyan-500 text-slate-950 font-bold shadow-[0_0_10px_rgba(34,211,238,0.3)]"
                      : "text-[var(--foreground-secondary)] hover:text-[var(--foreground)]"
                  }`}
                >
                  Unassigned Leads Pool
                </button>
              </div>
            ) : (
              <div className="inline-flex p-1 rounded-xl bg-[var(--surface-elevated)] border border-[var(--border-subtle)]">
                <button
                  onClick={() => setOwnerScope("all")}
                  className={`px-3 py-1 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                    ownerScope === "all"
                      ? "bg-cyan-500 text-slate-950 font-bold shadow-[0_0_10px_rgba(34,211,238,0.3)]"
                      : "text-[var(--foreground-secondary)] hover:text-[var(--foreground)]"
                  }`}
                >
                  All Leads (Team-Wide)
                </button>
                <button
                  onClick={() => setOwnerScope("unassigned")}
                  className={`px-3 py-1 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                    ownerScope === "unassigned"
                      ? "bg-cyan-500 text-slate-950 font-bold shadow-[0_0_10px_rgba(34,211,238,0.3)]"
                      : "text-[var(--foreground-secondary)] hover:text-[var(--foreground)]"
                  }`}
                >
                  Unassigned Pool
                </button>
              </div>
            )}
          </div>

          <span className="text-xs font-mono text-[var(--foreground-secondary)]">
            Showing <strong className="text-cyan-600 dark:text-cyan-400">{filteredLeads.length}</strong> {ownerScope === "unassigned" ? "unassigned leads" : isSalesOwner ? "leads assigned to you" : "leads"}
          </span>
        </div>

        {/* Category Filter Chips — Always default to 'all' */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1 relative">
          {[
            { id: "all", label: "All Opportunities" },
            { id: "mes", label: "MES Software" },
            { id: "dms", label: "DMS Software" },
            { id: "courier", label: "Courier Software" },
            { id: "multiple", label: "Multiple Need" },
          ].map((chip) => {
            const isActive = selectedFilter === chip.id;
            return (
              <button
                key={chip.id}
                onClick={() => setSelectedFilter(chip.id)}
                className="relative px-4 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer z-10"
              >
                {isActive && (
                  <motion.div
                    layoutId="active-leads-filter-pill"
                    className="absolute inset-0 rounded-full bg-gradient-to-r from-cyan-500 to-teal-400 shadow-[0_0_15px_rgba(34,211,238,0.4)] -z-10"
                    transition={{ type: "spring", stiffness: 400, damping: 30 }}
                  />
                )}
                <span
                  className={
                    isActive
                      ? "text-slate-950 font-bold"
                      : "text-[var(--foreground-secondary)] hover:text-[var(--foreground)]"
                  }
                >
                  {chip.label}
                </span>
                {!isActive && (
                  <span className="absolute inset-0 rounded-full bg-[var(--surface-elevated)] border border-[var(--border-subtle)] -z-20 hover:bg-[var(--card-hover)]" />
                )}
              </button>
            );
          })}
        </div>
      </GlassCard>

      {/* Company Lead Grid */}
      {isLoading ? (
        <div className="p-12 text-center text-[var(--foreground-secondary)] flex flex-col items-center gap-3 glass-panel">
          <RefreshCw className="w-6 h-6 text-cyan-500 animate-spin" />
          <span>Loading discovery leads from AI Intelligence Engine...</span>
        </div>
      ) : filteredLeads.length === 0 ? (
        <div className="p-12 text-center glass-panel space-y-3">
          <AlertCircle className="w-8 h-8 text-amber-400 mx-auto" />
          <h3 className="text-base font-bold text-[var(--foreground)]">No matching B2B lead opportunities found</h3>
          <p className="text-xs text-[var(--foreground-secondary)] max-w-md mx-auto">
            {selectedFilter !== "all"
              ? `No companies matched the '${selectedFilter.toUpperCase()}' software filter with query '${searchQuery}'.`
              : `No leads matched search query '${searchQuery}'.`}
          </p>
          <div className="pt-2">
            <button
              onClick={() => {
                setSelectedFilter("all");
                setSearchQuery("");
              }}
              className="px-4 py-2 rounded-full text-xs font-semibold bg-cyan-500/20 text-cyan-400 border border-cyan-500/40 hover:bg-cyan-500/30 cursor-pointer"
            >
              Reset All Filters
            </button>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredLeads.map((lead: any, idx: number) => (
            <GlassCard
              key={lead.id}
              glow="cyan"
              className="p-5 flex flex-col justify-between space-y-4 animate-fade-in-up"
              style={{ animationDelay: `${idx * 40}ms` }}
            >
              <div className="space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h3 className="text-base font-bold text-[var(--foreground)] hover:text-cyan-600 dark:hover:text-cyan-300 transition-colors">
                      {lead.name}
                    </h3>
                    <div className="flex items-center gap-2 text-xs text-[var(--foreground-secondary)] mt-0.5">
                      <span>{lead.industry}</span>
                      {lead.city && (
                        <>
                          <span>•</span>
                          <span className="flex items-center gap-1">
                            <MapPin className="w-3 h-3 text-cyan-500" />
                            {lead.city}{lead.state ? `, ${lead.state}` : ""}
                          </span>
                        </>
                      )}
                    </div>
                  </div>

                  <span className="px-2.5 py-1 rounded-full text-xs font-mono font-extrabold bg-emerald-500/15 text-emerald-800 dark:text-emerald-300 border border-emerald-500/30 shrink-0">
                    {lead.score?.overall_score ?? 85} Fit
                  </span>
                </div>

                <div className="flex items-center justify-between gap-2 pt-1">
                  <OpportunityBadge
                    opportunity={lead.product_opportunity}
                    confidence={(lead.opportunity_confidence ?? 85) / (lead.opportunity_confidence > 1 ? 100 : 1)}
                  />
                  <span className={`px-2 py-0.5 rounded-md text-[10px] font-medium border ${
                    lead.sales_owner
                      ? "bg-slate-800/40 text-slate-300 border-slate-700/60 dark:bg-slate-900/60 dark:text-slate-300 dark:border-slate-800"
                      : "bg-amber-500/10 text-amber-400 border-amber-500/30"
                  }`}>
                    {lead.sales_owner ? `👤 ${lead.sales_owner}` : "Unassigned"}
                  </span>
                </div>
              </div>

              <div className="pt-3 border-t border-[var(--card-border)] flex items-center justify-between">
                <span className="text-[11px] text-[var(--foreground-secondary)] font-mono">
                  Scale: <strong className="text-[var(--foreground)]">{lead.size_range || "100-500"}</strong>
                </span>
                <div className="flex items-center gap-2">
                  {!lead.sales_owner_id && isSalesOwner && (
                    <button
                      onClick={async () => {
                        try {
                          await api.assignLead(lead.id, user?.id);
                          refetch();
                        } catch (e) {
                          console.error(e);
                        }
                      }}
                      className="text-[10px] font-bold px-2.5 py-1 rounded-lg bg-cyan-500 text-slate-950 hover:bg-cyan-400 transition-colors cursor-pointer"
                    >
                      Claim Lead
                    </button>
                  )}
                  <Link href={`/company/${lead.id}`} prefetch={true}>
                    <button className="text-xs font-bold text-cyan-600 dark:text-cyan-400 hover:underline flex items-center gap-1 cursor-pointer">
                      <span>Inspect</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </Link>
                </div>
              </div>
            </GlassCard>
          ))}
        </div>
      )}
    </div>
  );
}
