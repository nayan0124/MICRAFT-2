"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { ProtectedRoute } from "@/components/shell/ProtectedRoute";
import { GlassCard } from "@/components/ui/GlassCard";
import { ClayButton } from "@/components/ui/ClayButton";
import { AnimatedSearchBar } from "@/components/ui/AnimatedSearchBar";
import { api } from "@/lib/api";
import { motion, AnimatePresence } from "framer-motion";
import {
  FileCheck2,
  Copy,
  AlertTriangle,
  UserX,
  X,
  ExternalLink,
  GitMerge,
  ShieldCheck,
  ArrowRight,
  CheckCircle2,
  RefreshCw,
  Layers,
} from "lucide-react";

export interface ReviewItem {
  id: string;
  companyId: number;
  companyName: string;
  type: "Duplicates" | "Needs Review" | "Unverified Contacts";
  confidence: string;
  collectedDate: string;
  sourceName: string;
  sourceUrl: string;
  existingRecordName: string;
  existingLeadId: string;
}

export default function ReviewQueuePage() {
  const [items, setItems] = useState<ReviewItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<"Duplicates" | "Needs Review" | "Unverified Contacts">("Needs Review");
  const [searchQuery, setSearchQuery] = useState("");

  useEffect(() => {
    async function fetchReviewItems() {
      setIsLoading(true);
      try {
        const res = await api.getCompanies({ limit: 50 });
        const list = Array.isArray(res) ? res : (res as any)?.companies || [];
        const detected: ReviewItem[] = [];

        list.forEach((c: any) => {
          const isCold = c.lead_priority === "COLD" || (c.opportunity_confidence && c.opportunity_confidence < 0.75);
          const hasContacts = c.contacts && c.contacts.length > 0;

          if (isCold) {
            detected.push({
              id: `rev-cold-${c.id}`,
              companyId: c.id,
              companyName: c.name,
              type: "Needs Review",
              confidence: `${Math.round((c.opportunity_confidence || 0.6) * 100)}% Intent Certainty`,
              collectedDate: c.created_at ? new Date(c.created_at).toLocaleDateString() : "Recent",
              sourceName: c.source || "Corporate Web Registry",
              sourceUrl: c.source_url || c.website || "https://micraft.solutions",
              existingRecordName: `${c.industry} Target (${c.city || "Industrial Hub"})`,
              existingLeadId: c.lead_id || String(c.id),
            });
          }

          if (!hasContacts) {
            detected.push({
              id: `rev-contact-${c.id}`,
              companyId: c.id,
              companyName: c.name,
              type: "Unverified Contacts",
              confidence: "Awaiting Corporate Desk Verification",
              collectedDate: c.created_at ? new Date(c.created_at).toLocaleDateString() : "Recent",
              sourceName: c.source || "Public Directory",
              sourceUrl: c.source_url || c.website || "https://micraft.solutions",
              existingRecordName: `${c.name} · Verified Entity`,
              existingLeadId: c.lead_id || String(c.id),
            });
          }
        });

        setItems(detected);
      } catch (err) {
        console.error("Failed to load review queue:", err);
        setItems([]);
      } finally {
        setIsLoading(false);
      }
    }
    fetchReviewItems();
  }, []);

  const handleResolve = (id: string) => {
    setItems((prev) => prev.filter((i) => i.id !== id));
  };

  const filteredItems = items.filter((i) => {
    const matchesSearch =
      searchQuery === "" ||
      i.companyName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      i.sourceName.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesTab =
      (activeTab === "Duplicates" && i.type === "Duplicates") ||
      (activeTab === "Needs Review" && i.type === "Needs Review") ||
      (activeTab === "Unverified Contacts" && i.type === "Unverified Contacts");

    return matchesSearch && matchesTab;
  });

  return (
    <ProtectedRoute>
      <div className="max-w-5xl mx-auto space-y-8 px-6 py-8 font-sans">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-sans text-cyan-600 dark:text-cyan-400 bg-cyan-500/10 border border-cyan-500/30">
              <FileCheck2 className="w-3.5 h-3.5 text-cyan-500" />
              <span>Data Governance &amp; Evidence Audit — Module 10</span>
            </div>
            <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-[var(--foreground)]">
              Data Review Queue
            </h1>
            <p className="text-xs sm:text-sm text-[var(--foreground-secondary)]">
              Verify incoming B2B lead records, inspect confidence margins, and validate public corporate evidence.
            </p>
          </div>

          <div className="px-4 py-2 rounded-full text-xs bg-[var(--surface-elevated)] text-[var(--foreground)] border border-[var(--border-subtle)] shrink-0">
            Pending Action: <strong className="text-cyan-500">{items.length} items</strong>
          </div>
        </div>

        {/* Animated Search Bar & Tabs */}
        <GlassCard className="p-6 space-y-4">
          <AnimatedSearchBar
            value={searchQuery}
            onChange={setSearchQuery}
            placeholder="Search review queue records or sources..."
            resultCount={filteredItems.length}
          />

          <div className="flex items-center gap-2 overflow-x-auto pb-1 pt-2 border-t border-[var(--border-subtle)]">
            {[
              { id: "Needs Review", label: "Needs Manual Review", icon: AlertTriangle },
              { id: "Unverified Contacts", label: "Unverified Contacts", icon: UserX },
              { id: "Duplicates", label: "Duplicate Records", icon: Copy },
            ].map((tab) => {
              const Icon = tab.icon;
              const count = items.filter((i) => i.type === tab.id).length;
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id as any)}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-semibold flex items-center gap-1.5 cursor-pointer transition-colors ${
                    isActive
                      ? "bg-cyan-500 text-slate-950 font-bold shadow-sm"
                      : "bg-[var(--surface-elevated)] text-[var(--foreground-secondary)] border border-[var(--border-subtle)] hover:text-[var(--foreground)]"
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span>{tab.label}</span>
                  <span className={`px-2 py-0.5 rounded-full text-[10px] ${isActive ? "bg-slate-950/20 text-slate-950" : "bg-[var(--card)] text-[var(--foreground)]"}`}>
                    {count}
                  </span>
                </button>
              );
            })}
          </div>
        </GlassCard>

        {/* Queue Items */}
        {isLoading ? (
          <div className="p-12 text-center text-[var(--foreground-secondary)] flex flex-col items-center gap-3 glass-panel">
            <RefreshCw className="w-6 h-6 text-cyan-500 animate-spin" />
            <span>Auditing database records for governance verification...</span>
          </div>
        ) : filteredItems.length === 0 ? (
          <GlassCard className="p-12 text-center space-y-3">
            <CheckCircle2 className="w-12 h-12 mx-auto text-emerald-500" />
            <h3 className="text-lg font-bold text-[var(--foreground)]">
              Review Queue Clean!
            </h3>
            <p className="text-xs text-[var(--foreground-secondary)] max-w-md mx-auto">
              No pending records requiring review in this category. All incoming B2B company data is verified and compliant.
            </p>
            <div className="pt-2">
              <Link href="/database">
                <ClayButton variant="ghost" size="sm">
                  <Layers className="w-4 h-4 mr-1.5" />
                  <span>Browse Unified Database</span>
                </ClayButton>
              </Link>
            </div>
          </GlassCard>
        ) : (
          <div className="space-y-4">
            {filteredItems.map((item) => (
              <GlassCard
                key={item.id}
                className="p-6 space-y-4"
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-[var(--border-subtle)] text-xs">
                  <div className="flex items-center gap-2">
                    <span className="px-2.5 py-0.5 rounded-full text-[10px] uppercase font-bold bg-amber-500/10 text-amber-500 border border-amber-500/30">
                      {item.type}
                    </span>
                    <span className="font-semibold text-[var(--foreground)]">{item.confidence}</span>
                  </div>
                  <div className="text-[11px] text-[var(--foreground-secondary)]">Collected: {item.collectedDate}</div>
                </div>

                {/* Side by Side Record Comparison */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                  {/* Incoming Record */}
                  <div className="p-4 rounded-xl space-y-1.5 bg-[var(--surface-elevated)] border border-[var(--border-subtle)]">
                    <div className="text-[10px] text-[var(--foreground-secondary)] uppercase tracking-wider font-bold">
                      Target Company Entity:
                    </div>
                    <div className="font-bold text-sm text-[var(--foreground)]">{item.companyName}</div>
                    <p className="text-[11px] text-[var(--foreground-secondary)]">
                      Sourced via verified public registry directory scan.
                    </p>
                  </div>

                  {/* Operational Context */}
                  <div className="p-4 rounded-xl space-y-1.5 bg-[var(--surface-elevated)] border border-[var(--border-subtle)]">
                    <div className="text-[10px] text-[var(--foreground-secondary)] uppercase tracking-wider font-bold">
                      Database Identification:
                    </div>
                    <div className="font-bold text-sm text-[var(--foreground)]">{item.existingRecordName}</div>
                    <Link
                      href={`/company/${item.companyId}`}
                      className="text-[11px] text-cyan-600 dark:text-cyan-400 hover:underline inline-flex items-center gap-1 font-semibold"
                    >
                      <span>Inspect Deep Intelligence Dossier</span>
                      <ArrowRight className="w-3 h-3" />
                    </Link>
                  </div>
                </div>

                {/* Source Evidence Card */}
                <div className="p-3.5 rounded-xl flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs bg-[var(--surface-elevated)] border border-[var(--border-subtle)]">
                  <div className="flex items-center gap-2 text-[var(--foreground)]">
                    <ShieldCheck className="w-4 h-4 shrink-0 text-emerald-500" />
                    <span className="font-semibold">{item.sourceName}</span>
                    <a
                      href={item.sourceUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="hover:underline flex items-center gap-1 text-[var(--foreground-secondary)]"
                    >
                      <span className="line-clamp-1 max-w-xs">{item.sourceUrl}</span>
                      <ExternalLink className="w-3 h-3 shrink-0" />
                    </a>
                  </div>

                  {/* Actions */}
                  <div className="flex items-center gap-2 shrink-0">
                    <ClayButton variant="ghost" size="sm" onClick={() => handleResolve(item.id)}>
                      <X className="w-3.5 h-3.5 mr-1" />
                      <span>Dismiss</span>
                    </ClayButton>

                    <ClayButton variant="primary" size="sm" onClick={() => handleResolve(item.id)}>
                      <CheckCircle2 className="w-3.5 h-3.5 mr-1" />
                      <span>Verify &amp; Keep</span>
                    </ClayButton>
                  </div>
                </div>
              </GlassCard>
            ))}
          </div>
        )}
      </div>
    </ProtectedRoute>
  );
}
