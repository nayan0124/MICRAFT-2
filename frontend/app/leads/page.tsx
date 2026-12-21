"use client";

import React, { useState } from "react";
import Link from "next/link";
import {useSearchParams} from "next/navigation";
import { Search, Building2, MapPin, ArrowRight, SlidersHorizontal, RefreshCw, AlertCircle } from "lucide-react";
import { motion } from "framer-motion";
import { GlassCard } from "@/components/ui/GlassCard";
import { OpportunityBadge } from "@/components/ui/OpportunityBadge";
import { PillButton } from "@/components/ui/PillButton";
import { EmptyState } from "@/components/ui/EmptyState";
import { useUnifiedLeads } from "@/hooks/useUnifiedLeads";
import { useDebounce } from "@/hooks/useDebounce";
import { useAuth } from "@/lib/AuthContext";
import { api } from "@/lib/api";

export default function LeadsPage() {
  const { user, isAdmin, isSalesOwner } = useAuth();
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedFilter, setSelectedFilter] = useState("all");
  const params=useSearchParams();
  const [selectedStatus, setSelectedStatus] = useState(params.get("priority")==="HOT"?"HOT":"ALL");
  const [verified,setVerified] = useState(params.get("verified")==="true");
  const [selectedLocation, setSelectedLocation] = useState("ALL");
  const [ownerScope, setOwnerScope] = useState<string>("my"); // "my", "unassigned", "all"

  const debouncedQuery = useDebounce(searchQuery, 500);

  // Fetch unified leads via TanStack Query hook with 500ms debounce and role scoping
  const effectiveScope = isSalesOwner ? ownerScope : (ownerScope === "my" ? "all" : ownerScope);
  const { data, isLoading, isError, refetch } = useUnifiedLeads({
    q: debouncedQuery.trim() || undefined,
    product: selectedFilter !== "all" ? selectedFilter.toUpperCase() : undefined,
    status: selectedStatus !== "ALL" ? selectedStatus : undefined,
    location: selectedLocation !== "ALL" ? selectedLocation : undefined,
    owner_scope: effectiveScope !== "all" ? effectiveScope : undefined,
    has_verified_contact: verified || undefined,
    limit: 24,
  });

  const leads = (data?.leads as any[]) || [];
  const filteredLeads = leads;

  return (
    <div className="space-y-6 font-sans">
      {verified&&<button className="mc-secondary" onClick={()=>setVerified(false)}>Verified contacts only · Clear filter</button>}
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
        <div className="flex items-center gap-2 overflow-x-auto pb-1 relative no-scrollbar">
          {[
            { id: "all", label: "All Opportunities" },
            { id: "mes", label: "MES" },
            { id: "dms", label: "DMS" },
            { id: "courier", label: "Courier" },
            { id: "tms", label: "TMS" },
            { id: "wms", label: "WMS" },
            { id: "cal", label: "PrecisionCAL" },
            { id: "craftmate", label: "CraftMate" },
            { id: "crm", label: "CRM" },
            { id: "ai_bot", label: "AI Bot" },
            { id: "multiple", label: "Multiple Need" },
          ].map((chip) => {
            const isActive = selectedFilter === chip.id;
            return (
              <button
                key={chip.id}
                onClick={() => setSelectedFilter(chip.id)}
                className="relative px-3.5 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer z-10 shrink-0"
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

        {/* Secondary Filter Controls: Priority & Strategic Hub */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-[var(--border-subtle)] text-xs">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-[11px] font-semibold text-[var(--foreground-secondary)]">Priority:</span>
            <div className="inline-flex p-0.5 rounded-lg bg-[var(--surface-elevated)] border border-[var(--border-subtle)]">
              {[
                { id: "ALL", label: "All" },
                { id: "HOT", label: "HOT" },
                { id: "WARM", label: "WARM" },
                { id: "COLD", label: "COLD" },
              ].map((p) => {
                const isActive = selectedStatus === p.id;
                return (
                  <button
                    key={p.id}
                    onClick={() => setSelectedStatus(p.id)}
                    className={`px-2.5 py-1 rounded-md font-semibold transition-all cursor-pointer ${
                      isActive
                        ? "bg-cyan-500 text-slate-950 font-bold shadow-sm"
                        : "text-[var(--foreground-secondary)] hover:text-[var(--foreground)]"
                    }`}
                  >
                    {p.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-[11px] font-semibold text-[var(--foreground-secondary)]">Strategic Hub:</span>
            <select
              value={selectedLocation}
              onChange={(e) => setSelectedLocation(e.target.value)}
              className="bg-[var(--surface-elevated)] border border-[var(--border-subtle)] text-[var(--foreground)] rounded-lg px-2.5 py-1 text-xs focus:outline-none focus:border-cyan-500 cursor-pointer"
            >
              <option value="ALL">All Hubs</option>
              <option value="Pune">Pune &amp; Chakan</option>
              <option value="Mumbai">Mumbai &amp; MMR</option>
              <option value="Gujarat">Gujarat (Ahmedabad/Surat)</option>
              <option value="Bangalore">Bangalore</option>
              <option value="Chennai">Chennai</option>
              <option value="Delhi">Delhi NCR</option>
              <option value="Hyderabad">Hyderabad</option>
            </select>
          </div>
        </div>
      </GlassCard>

      {/* Company Lead Grid */}
      {isLoading ? (
        <GlassCard className="p-12 text-center text-[var(--foreground-secondary)] flex flex-col items-center justify-center gap-3">
          <RefreshCw className="w-6 h-6 text-cyan-500 animate-spin" />
          <span className="text-sm font-semibold">Loading discovery leads from AI Intelligence Engine...</span>
        </GlassCard>
      ) : filteredLeads.length === 0 ? (
        <EmptyState
          title="No matching B2B lead opportunities found"
          description={
            selectedFilter !== "all"
              ? `No companies matched the '${selectedFilter.toUpperCase()}' software filter with query '${searchQuery}'.`
              : `No leads matched search query '${searchQuery}'.`
          }
          icon={<AlertCircle className="w-8 h-8 text-amber-500" />}
          onResetFilters={() => {
            setSelectedFilter("all");
            setSearchQuery("");
            setSelectedStatus("ALL");
            setVerified(false);
            setSelectedLocation("ALL");
          }}
          resetLabel="Reset All Filters"
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredLeads.map((lead: any, idx: number) => (
            <GlassCard
              key={lead.id}
              className="p-5 flex flex-col justify-between space-y-4 hover:border-cyan-500/40 transition-all group animate-fade-in-up"
              style={{ animationDelay: `${idx * 40}ms` }}
            >
              <div className="space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0 flex-1">
                    <h3 className="text-base font-bold text-[var(--foreground)] hover:text-cyan-600 dark:hover:text-cyan-300 transition-colors truncate">
                      {lead.name}
                    </h3>
                    <div className="flex items-center gap-2 text-xs text-[var(--foreground-secondary)] mt-0.5 truncate">
                      <span>{lead.industry}</span>
                      {lead.city && (
                        <>
                          <span>•</span>
                          <span className="flex items-center gap-1">
                            <MapPin className="w-3 h-3 text-cyan-500 shrink-0" />
                            <span className="truncate">{lead.city}{lead.state ? `, ${lead.state}` : ""}</span>
                          </span>
                        </>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0">
                    {lead.qualification?.status && (
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-extrabold uppercase border ${
                        lead.qualification.status === "HOT"
                          ? "bg-rose-500/15 text-rose-700 dark:text-rose-400 border-rose-500/30"
                          : lead.qualification.status === "WARM"
                          ? "bg-amber-500/15 text-amber-700 dark:text-amber-400 border-amber-500/30"
                          : "bg-slate-500/15 text-slate-700 dark:text-slate-400 border-slate-500/30"
                      }`}>
                        {lead.qualification.status}
                      </span>
                    )}
                    <span className="px-2.5 py-1 rounded-full text-xs font-mono font-extrabold bg-emerald-500/15 text-emerald-800 dark:text-emerald-300 border border-emerald-500/30">
                      {lead.score?.overall_score ?? lead.lead_score_cached ?? "—"} Fit
                    </span>
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <OpportunityBadge
                      opportunity={lead.product_opportunity}
                      confidence={(lead.opportunity_confidence ?? 85) / (lead.opportunity_confidence > 1 ? 100 : 1)}
                      size="sm"
                    />
                    {Array.isArray(lead.extended_fit_tags) && lead.extended_fit_tags.map((tag: string) => (
                      <span
                        key={tag}
                        className="px-1.5 py-0.5 rounded text-[10px] font-bold bg-cyan-500/10 text-cyan-700 dark:text-cyan-400 border border-cyan-500/20"
                        title={`Secondary product fit: ${tag}`}
                      >
                        +{tag}
                      </span>
                    ))}
                  </div>
                  <span className={`px-2 py-0.5 rounded-md text-[10px] font-medium border ${
                    lead.sales_owner
                      ? "bg-[var(--surface-elevated)] text-[var(--foreground)] border-[var(--border-subtle)]"
                      : "bg-amber-500/10 text-amber-700 dark:text-amber-400 border-amber-500/30"
                  }`}>
                    {lead.sales_owner ? `👤 ${lead.sales_owner}` : "Unassigned"}
                  </span>
                </div>

                {lead.certifications && lead.certifications.length > 0 && (
                  <div className="flex flex-wrap items-center gap-1 pt-0.5 text-[10px]">
                    {lead.certifications.slice(0, 2).map((cert: string, cIdx: number) => (
                      <span key={cIdx} className="px-1.5 py-0.5 rounded bg-teal-500/10 text-teal-800 dark:text-teal-300 border border-teal-500/20 font-semibold">
                        {cert}
                      </span>
                    ))}
                    {lead.certifications.length > 2 && (
                      <span className="text-[10px] text-[var(--foreground-muted)] font-semibold">
                        +{lead.certifications.length - 2} more
                      </span>
                    )}
                  </div>
                )}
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
