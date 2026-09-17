"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { Building2, ChevronDown, ChevronUp, ExternalLink, Download, Search, ShieldCheck, RefreshCw } from "lucide-react";
import { GlassCard } from "@/components/ui/GlassCard";
import { OpportunityBadge } from "@/components/ui/OpportunityBadge";
import { PillButton } from "@/components/ui/PillButton";
import { EmptyState } from "@/components/ui/EmptyState";
import { api } from "@/lib/api";

export default function CompaniesPage() {
  const [expandedId, setExpandedId] = useState<number | null>(null);
  const [search, setSearch] = useState("");
  const [companies, setCompanies] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let active = true;
    async function load() {
      setIsLoading(true);
      try {
        const params: Record<string, string> = { limit: "100" };
        if (search.trim()) params.q = search.trim();
        const res = await api.getCompanies(params);
        if (active) {
          const list = Array.isArray(res) ? res : (res as any)?.companies || [];
          setCompanies(list);
        }
      } catch (err) {
        console.error("Failed to load companies:", err);
        if (active) setCompanies([]);
      } finally {
        if (active) setIsLoading(false);
      }
    }
    const timer = setTimeout(load, 250);
    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [search]);

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 animate-fade-in-up">
        <div>
          <h1 className="text-3xl font-extrabold text-[var(--foreground)] tracking-tight flex items-center gap-2">
            <Building2 className="w-7 h-7 text-cyan-500" />
            <span>Lead Database &amp; Companies</span>
          </h1>
          <p className="text-xs sm:text-sm text-[var(--foreground-secondary)] mt-1">
            Unified B2B prospect database with public decision-maker records and source URLs.
          </p>
        </div>

        <Link href="/reports">
          <PillButton variant="cyan" size="sm">
            <Download className="w-4 h-4" />
            <span>Export CSV Report</span>
          </PillButton>
        </Link>
      </div>

      {/* Filter Bar */}
      <GlassCard className="p-4 flex items-center gap-3 animate-fade-in-up delay-100">
        <Search className="w-4 h-4 text-cyan-500 shrink-0" />
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Filter database rows by company, city, or software fit..."
          className="w-full bg-transparent text-sm text-[var(--foreground)] placeholder-[var(--foreground-secondary)] focus:outline-none"
        />
        {isLoading && <RefreshCw className="w-4 h-4 text-cyan-500 animate-spin shrink-0" />}
      </GlassCard>

      {/* Dense B2B Table */}
      {isLoading ? (
        <div className="p-12 text-center text-[var(--foreground-secondary)] flex flex-col items-center gap-3 glass-panel">
          <RefreshCw className="w-6 h-6 text-cyan-500 animate-spin" />
          <span>Loading verified companies from database...</span>
        </div>
      ) : companies.length === 0 ? (
        <EmptyState
          title="No Companies Found"
          description={search ? `No records matched your search query "${search}".` : "No companies currently exist in the database. Run the AI Discovery Agent to discover verified B2B leads."}
          action={
            <Link href="/discovery">
              <PillButton variant="cyan" size="sm">
                <span>Go to Lead Discovery</span>
              </PillButton>
            </Link>
          }
        />
      ) : (
        <div className="rounded-2xl glass-panel overflow-hidden animate-fade-in-up delay-200">
          <div className="overflow-x-auto">
            <table className="data-table font-mono">
              <thead>
                <tr>
                  <th className="text-left">Company Name</th>
                  <th className="text-left">Industry</th>
                  <th className="text-left">City</th>
                  <th className="text-left">Software Need</th>
                  <th className="text-center">Fit Score</th>
                  <th className="text-right">Details</th>
                </tr>
              </thead>
              <tbody>
                {companies.map((c) => {
                  const isExpanded = expandedId === c.id;

                  return (
                    <React.Fragment key={c.id}>
                      <tr
                        onClick={() => setExpandedId(isExpanded ? null : c.id)}
                        className="cursor-pointer"
                      >
                        <td className="font-bold text-[var(--foreground)] font-sans">
                          <Link href={`/company/${c.id}`} className="hover:text-cyan-500 transition-colors">
                            {c.name}
                          </Link>
                        </td>
                        <td className="text-[var(--foreground-secondary)] font-medium font-sans">{c.industry}</td>
                        <td className="text-[var(--foreground-secondary)] font-sans">{c.city || c.state || "India"}</td>
                        <td>
                          <div className="flex flex-wrap items-center gap-1">
                            <OpportunityBadge opportunity={c.product_opportunity} size="sm" />
                            {Array.isArray(c.extended_fit_tags) && c.extended_fit_tags.map((tag: string) => (
                              <span
                                key={tag}
                                className="px-1.5 py-0.5 rounded text-[10px] font-bold bg-cyan-500/10 text-cyan-700 dark:text-cyan-400 border border-cyan-500/20"
                                title={`Extended product fit: ${tag}`}
                              >
                                +{tag}
                              </span>
                            ))}
                          </div>
                        </td>
                        <td className="text-center font-extrabold text-emerald-600 dark:text-emerald-400 font-mono">
                          {c.lead_score_cached ?? Math.round((c.opportunity_confidence || 0.8) * 100)}%
                        </td>
                        <td className="text-right">
                          <button className="p-1 rounded-lg text-[var(--foreground-secondary)] hover:text-[var(--foreground)] transition-colors">
                            {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                          </button>
                        </td>
                      </tr>

                      {/* Expandable Accordion Row */}
                      {isExpanded && (
                        <tr style={{ borderBottom: '1px solid var(--card-border)' }}>
                          <td colSpan={6} style={{ background: 'var(--surface-elevated)', padding: '16px' }} className="font-sans">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 animate-fade-in">
                              {/* Overview Card */}
                              <div className="p-3.5 rounded-xl border space-y-1" style={{ background: 'var(--card)', borderColor: 'var(--card-border)' }}>
                                <span className="text-[10px] font-bold text-cyan-600 dark:text-cyan-400 uppercase tracking-wider">
                                  Business Profile
                                </span>
                                <div className="font-bold text-sm text-[var(--foreground)]">{c.business_type || "Commercial Enterprise"}</div>
                                <div className="text-xs text-[var(--foreground-secondary)] line-clamp-2">{c.description || "Public corporate profile."}</div>
                              </div>

                              {/* Public Evidence Source Card */}
                              <div className="p-3.5 rounded-xl border space-y-1" style={{ background: 'var(--card)', borderColor: 'var(--card-border)' }}>
                                <span className="text-[10px] font-bold text-emerald-600 dark:text-emerald-400 uppercase tracking-wider flex items-center gap-1">
                                  <ShieldCheck className="w-3.5 h-3.5" />
                                  Public Evidence Source
                                </span>
                                {c.source_url ? (
                                  <a
                                    href={c.source_url}
                                    target="_blank"
                                    rel="noreferrer"
                                    onClick={(e) => e.stopPropagation()}
                                    className="text-xs text-cyan-600 dark:text-cyan-400 hover:underline flex items-center gap-1 truncate"
                                  >
                                    <span>{c.source_url}</span>
                                    <ExternalLink className="w-3 h-3 shrink-0" />
                                  </a>
                                ) : (
                                  <span className="text-xs text-[var(--foreground-secondary)]">{c.source || "Registry record"}</span>
                                )}
                              </div>
                            </div>
                          </td>
                        </tr>
                      )}
                    </React.Fragment>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
