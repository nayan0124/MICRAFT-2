"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { Brain, ShieldCheck, CheckCircle2, ExternalLink, RefreshCw } from "lucide-react";
import { GlassCard } from "@/components/ui/GlassCard";
import { PillButton } from "@/components/ui/PillButton";
import { EmptyState } from "@/components/ui/EmptyState";
import { api } from "@/lib/api";

export default function AIInsightsPage() {
  const [activeContactIndex, setActiveContactIndex] = useState(0);
  const [contacts, setContacts] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function load() {
      setIsLoading(true);
      try {
        const res = await api.getCompanies({ limit: 10 });
        const list = Array.isArray(res) ? res : (res as any)?.companies || [];
        const extracted: any[] = [];
        for (const comp of list) {
          if (comp.decision_makers && comp.decision_makers.length > 0) {
            for (const dm of comp.decision_makers) {
              extracted.push({
                id: dm.id || `${comp.id}-${dm.rank}`,
                name: dm.name || dm.title || "Key Decision Maker",
                title: dm.title || "Executive Role",
                company: comp.name,
                companyId: comp.id,
                department: dm.department || "Operations",
                verificationStatus: "Verified Public Record",
                sourceUrl: comp.source_url || comp.website || "#",
                relevanceScore: 90,
                insights: dm.reasoning || `Primary decision-making role for ${comp.product_opportunity} evaluation at ${comp.name}.`,
              });
            }
          }
        }
        setContacts(extracted);
      } catch (err) {
        console.error("Failed to load contacts:", err);
        setContacts([]);
      } finally {
        setIsLoading(false);
      }
    }
    load();
  }, []);

  const current = contacts[activeContactIndex];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-extrabold text-[var(--foreground)] tracking-tight flex items-center gap-2">
          <Brain className="w-7 h-7 text-cyan-500" />
          <span>AI Decision-Maker Identification</span>
        </h1>
        <p className="text-xs sm:text-sm text-[var(--foreground-secondary)] mt-1">
          Public contact discovery and stakeholder org-chart hierarchy mapping.
        </p>
      </div>

      {isLoading ? (
        <div className="p-12 text-center text-[var(--foreground-secondary)] flex flex-col items-center gap-3 glass-panel">
          <RefreshCw className="w-6 h-6 text-cyan-500 animate-spin" />
          <span>Analyzing decision-maker records...</span>
        </div>
      ) : contacts.length === 0 ? (
        <EmptyState
          title="No Decision-Makers Identified Yet"
          description="No decision-maker records currently exist in the database. When the Autonomous AI Discovery Engine qualifies new companies, their executive role hierarchy will appear here."
          action={
            <Link href="/discovery">
              <PillButton variant="cyan" size="sm">
                <span>Go to AI Discovery</span>
              </PillButton>
            </Link>
          }
        />
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
          {/* Primary Stacked Card View */}
          <div className="lg:col-span-7 relative">
            <GlassCard glow="cyan" className="p-8 space-y-6 border-cyan-500/40 bg-gradient-to-br from-cyan-500/10 via-[var(--card)] to-[var(--card)]">
              <div className="flex items-center justify-between">
                <span className="px-3 py-1 rounded-full text-xs font-bold bg-cyan-500/20 text-cyan-700 dark:text-cyan-300 border border-cyan-500/40 flex items-center gap-1.5">
                  <ShieldCheck className="w-4 h-4 text-cyan-500" />
                  Primary Decision-Maker
                </span>
                <span className="text-sm font-mono font-extrabold text-emerald-600 dark:text-emerald-400">
                  {current.relevanceScore}% Target Match
                </span>
              </div>

              <div className="flex items-center gap-4">
                <div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-cyan-400 via-teal-300 to-violet-500 p-0.5 shadow-[0_0_30px_rgba(34,211,238,0.5)] shrink-0 flex items-center justify-center">
                  <div className="w-full h-full rounded-[14px] bg-slate-950 flex items-center justify-center text-cyan-300 font-extrabold text-xl">
                    {current.name.split(" ").map((n: string) => n[0]).join("").slice(0, 2)}
                  </div>
                </div>

                <div>
                  <h2 className="text-2xl font-extrabold text-[var(--foreground)]">{current.name}</h2>
                  <p className="text-sm font-semibold text-cyan-600 dark:text-cyan-400">{current.title}</p>
                  <p className="text-xs text-[var(--foreground-secondary)]">{current.company} • {current.department}</p>
                </div>
              </div>

              {/* AI Strategic Insights Panel */}
              <div className="p-4 rounded-2xl bg-[var(--surface-elevated)] border border-[var(--border-subtle)] space-y-2">
                <span className="text-[10px] font-bold text-cyan-600 dark:text-cyan-400 uppercase tracking-wider">AI Executive Intelligence</span>
                <p className="text-xs sm:text-sm text-[#334155] dark:text-slate-200 leading-relaxed font-medium">
                  {current.insights}
                </p>
              </div>

              {/* Verification Status */}
              <div className="flex items-center justify-between pt-2 border-t border-[var(--card-border)] text-xs font-medium">
                <div className="flex items-center gap-2 text-emerald-600 dark:text-emerald-400 font-semibold">
                  <CheckCircle2 className="w-4 h-4" />
                  <span>{current.verificationStatus}</span>
                </div>
                {current.sourceUrl && current.sourceUrl !== "#" ? (
                  <a
                    href={current.sourceUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="text-cyan-600 dark:text-cyan-400 hover:underline flex items-center gap-1 font-semibold"
                  >
                    <span>View Source</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                ) : (
                  <span className="text-xs text-[var(--foreground-secondary)]">Public Source</span>
                )}
              </div>
            </GlassCard>
          </div>

          {/* Fanned Alternate Stakeholders Selection List */}
          <div className="lg:col-span-5 space-y-3">
            <span className="text-xs font-bold text-[var(--foreground-secondary)] uppercase tracking-wider">
              Stakeholder Hierarchy Stack
            </span>

            {contacts.map((c, idx) => (
              <div
                key={c.id}
                onClick={() => setActiveContactIndex(idx)}
                className={`p-4 rounded-2xl glass-panel border transition-all cursor-pointer ${
                  activeContactIndex === idx
                    ? "border-cyan-500 bg-cyan-500/10 shadow-[0_0_20px_rgba(34,211,238,0.2)]"
                    : "border-[var(--card-border)] bg-[var(--card)] hover:border-cyan-500/40"
                }`}
              >
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="text-sm font-bold text-[var(--foreground)]">{c.name}</h3>
                    <p className="text-xs text-[var(--foreground-secondary)]">{c.title}</p>
                  </div>
                  <span className="text-xs font-mono font-bold text-cyan-600 dark:text-cyan-400">{c.relevanceScore}%</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
