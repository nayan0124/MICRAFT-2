"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ProtectedRoute } from "@/components/shell/ProtectedRoute";
import { GlassCard } from "@/components/ui/GlassCard";
import { ClayButton } from "@/components/ui/ClayButton";
import { MOCK_REVIEW_ITEMS } from "@/lib/mockData";
import {
  FileCheck2,
  Copy,
  AlertTriangle,
  UserX,
  X,
  ExternalLink,
  GitMerge,
  ShieldCheck,
  ArrowRight
} from "lucide-react";

export default function ReviewQueuePage() {
  const [items, setItems] = useState(MOCK_REVIEW_ITEMS);
  const [activeTab, setActiveTab] = useState<"Duplicates" | "Needs Review" | "Unverified Contacts">("Duplicates");

  const handleResolve = (id: string) => {
    setItems((prev) => prev.filter((i) => i.id !== id));
  };

  const filteredItems = items.filter((i) => {
    if (activeTab === "Duplicates") return i.type === "Duplicates";
    if (activeTab === "Needs Review") return i.type === "Needs Review";
    if (activeTab === "Unverified Contacts") return i.type === "Unverified Contacts";
    return true;
  });

  return (
    <ProtectedRoute>
      <div className="max-w-5xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-black text-[#04344C] dark:text-white tracking-tight flex items-center gap-2">
              <FileCheck2 className="w-7 h-7 text-[#04344C] dark:text-[#B0EDF9]" />
              Data Review Queue
            </h1>
            <p className="text-xs text-[#0D4E67] dark:text-[#B0EDF9] mt-1 font-medium">
              Verify incoming B2B lead records, resolve duplicate entries, and validate public source evidence.
            </p>
          </div>

          <span className="text-xs font-extrabold text-[#0D4E67] dark:text-[#6ECFE3]">
            Pending Action: <span className="text-[#04344C] dark:text-[#B0EDF9] font-black">{items.length} items</span>
          </span>
        </div>

        {/* Tabs Bar */}
        <div className="flex items-center gap-2 border-b border-[#04344C]/15 dark:border-white/10 pb-3">
          {[
            { id: "Duplicates", label: "Duplicate Records", icon: Copy },
            { id: "Needs Review", label: "Needs Manual Review", icon: AlertTriangle },
            { id: "Unverified Contacts", label: "Unverified Contacts", icon: UserX },
          ].map((tab) => {
            const Icon = tab.icon;
            const count = items.filter((i) => i.type === tab.id).length;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={`px-3.5 py-2 rounded-xl text-xs font-extrabold transition-all flex items-center gap-2 ${
                  isActive
                    ? "bg-[#04344C] text-[#B0EDF9] border border-[#B0EDF9]/40 shadow-md"
                    : "text-[#0D4E67] dark:text-slate-400 hover:text-[#04344C] dark:hover:text-slate-200"
                }`}
              >
                <Icon className="w-4 h-4" />
                <span>{tab.label}</span>
                <span className="px-1.5 py-0.2 rounded-md bg-[#B0EDF9]/30 dark:bg-slate-800 text-[#04344C] dark:text-white text-[10px] font-bold">
                  {count}
                </span>
              </button>
            );
          })}
        </div>

        {/* Queue Items */}
        {filteredItems.length === 0 ? (
          <GlassCard className="p-12 text-center space-y-3">
            <ShieldCheck className="w-12 h-12 text-[#04344C] dark:text-[#B0EDF9] mx-auto" />
            <h3 className="text-lg font-bold text-[#04344C] dark:text-white">Review Queue Clean!</h3>
            <p className="text-xs text-[#0D4E67] dark:text-slate-400 font-medium">
              No pending records requiring review in this category. All incoming B2B data is verified.
            </p>
          </GlassCard>
        ) : (
          <div className="space-y-4">
            {filteredItems.map((item) => (
              <GlassCard key={item.id} glow className="p-6 space-y-4 border-[#04344C]/25 dark:border-white/15">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#04344C]/15 dark:border-white/10 pb-3">
                  <div className="flex items-center gap-2">
                    <span className="px-2.5 py-0.5 rounded-full bg-[#04344C] text-[#B0EDF9] text-[10px] font-black uppercase">
                      {item.type}
                    </span>
                    <span className="text-xs font-black text-emerald-600 dark:text-emerald-400">{item.confidence}</span>
                  </div>
                  <div className="text-[11px] text-[#0D4E67] dark:text-slate-400 font-bold">Collected on {item.collectedDate}</div>
                </div>

                {/* Side by Side Record Comparison */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs font-bold">
                  {/* Incoming Record */}
                  <div className="p-4 rounded-xl bg-[#B0EDF9]/20 dark:bg-slate-900/80 border border-[#04344C]/20 dark:border-white/15 space-y-2">
                    <div className="text-[10px] font-black text-[#04344C] dark:text-[#B0EDF9] uppercase tracking-wider">
                      Incoming New Lead Record:
                    </div>
                    <div className="font-extrabold text-sm text-[#04344C] dark:text-white">{item.companyName}</div>
                    <p className="text-[11px] text-[#0D4E67] dark:text-slate-300 font-medium">
                      Imported via public Web/Registry discovery scanner.
                    </p>
                  </div>

                  {/* Existing Database Record */}
                  <div className="p-4 rounded-xl bg-[#B0EDF9]/20 dark:bg-slate-900/80 border border-[#04344C]/20 dark:border-white/15 space-y-2">
                    <div className="text-[10px] font-black text-emerald-600 dark:text-emerald-400 uppercase tracking-wider">
                      Existing Database Match:
                    </div>
                    <div className="font-extrabold text-sm text-[#04344C] dark:text-white">{item.existingRecordName}</div>
                    <Link href={`/lead/${item.existingLeadId}`} className="text-[11px] text-[#04344C] dark:text-[#B0EDF9] hover:underline inline-flex items-center gap-1">
                      <span>Inspect Existing Record</span>
                      <ArrowRight className="w-3 h-3" />
                    </Link>
                  </div>
                </div>

                {/* Source Evidence Card */}
                <div className="p-3 rounded-xl bg-[#04344C] text-[#B0EDF9] border border-[#B0EDF9]/30 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs shadow-sm">
                  <div className="flex items-center gap-2 text-[#B0EDF9]">
                    <ShieldCheck className="w-4 h-4 text-[#B0EDF9] shrink-0" />
                    <span className="font-extrabold text-white">{item.sourceName}</span>
                    <a
                      href={item.sourceUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="text-[#B0EDF9] hover:underline flex items-center gap-1 font-semibold"
                    >
                      <span className="line-clamp-1">{item.sourceUrl}</span>
                      <ExternalLink className="w-3 h-3 shrink-0" />
                    </a>
                  </div>

                  {/* Actions: Approve / Merge / Reject */}
                  <div className="flex items-center gap-2 shrink-0">
                    <ClayButton variant="danger" size="sm" onClick={() => handleResolve(item.id)}>
                      <X className="w-3.5 h-3.5" />
                      <span>Reject</span>
                    </ClayButton>

                    <ClayButton variant="secondary" size="sm" onClick={() => handleResolve(item.id)}>
                      <GitMerge className="w-3.5 h-3.5" />
                      <span>Merge Records</span>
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
