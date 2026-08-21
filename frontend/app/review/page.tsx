"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ProtectedRoute } from "@/components/shell/ProtectedRoute";
import { GlassCard } from "@/components/ui/GlassCard";
import { ClayButton } from "@/components/ui/ClayButton";
import { AnimatedSearchBar } from "@/components/ui/AnimatedSearchBar";
import { MOCK_REVIEW_ITEMS } from "@/lib/mockData";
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
} from "lucide-react";

export default function ReviewQueuePage() {
  const [items, setItems] = useState(MOCK_REVIEW_ITEMS);
  const [activeTab, setActiveTab] = useState<"Duplicates" | "Needs Review" | "Unverified Contacts">("Duplicates");
  const [searchQuery, setSearchQuery] = useState("");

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
      <div className="max-w-5xl mx-auto space-y-8 px-6 py-8">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-sans text-[#8B949E] bg-[#161A22] border border-white/10">
              <FileCheck2 className="w-3.5 h-3.5 text-[#FF7B72]" />
              <span>Data Governance & Evidence Audit</span>
            </div>
            <h1 className="font-serif text-4xl sm:text-5xl font-normal tracking-tight text-white">
              Data Review Queue
            </h1>
            <p className="font-sans text-sm text-[#8B949E]">
              Verify incoming B2B lead records, resolve duplicate entries, and validate public source evidence.
            </p>
          </div>

          <div className="px-4 py-2 rounded-full text-xs font-sans bg-[#161A22] text-white border border-white/12 shrink-0">
            Pending Action: <strong>{items.length} items</strong>
          </div>
        </div>

        {/* Animated Search Bar & Tabs */}
        <GlassCard variant="neutral" interactive={false} className="p-6 space-y-4">
          <AnimatedSearchBar
            value={searchQuery}
            onChange={setSearchQuery}
            placeholder="Search review queue records or sources..."
            resultCount={filteredItems.length}
          />

          <div className="flex items-center gap-2 overflow-x-auto pb-1 pt-2 border-t border-white/12">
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
                  className={`px-3.5 py-1.5 rounded-full text-xs font-sans flex items-center gap-1.5 cursor-pointer transition-colors ${
                    isActive
                      ? "bg-[#FF7B72] text-white font-bold"
                      : "bg-[#161A22] text-[#8B949E] border border-white/10 hover:text-white hover:bg-[#1E232B]"
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span>{tab.label}</span>
                  <span className="px-2 py-0.5 rounded-full text-[10px] bg-[#1E232B] text-white">
                    {count}
                  </span>
                </button>
              );
            })}
          </div>
        </GlassCard>

        {/* Queue Items */}
        {filteredItems.length === 0 ? (
          <GlassCard variant="neutral" interactive={false} className="p-12 text-center space-y-3">
            <CheckCircle2 className="w-12 h-12 mx-auto text-[#56D364]" />
            <h3 className="font-serif text-lg font-normal text-white">
              Review Queue Clean!
            </h3>
            <p className="font-sans text-xs text-[#8B949E]">
              No pending records requiring review in this category. All incoming B2B data is verified.
            </p>
          </GlassCard>
        ) : (
          <div className="space-y-4">
            {filteredItems.map((item) => (
              <GlassCard
                key={item.id}
                variant="neutral"
                interactive
                className="p-6 space-y-4"
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-white/12 font-sans">
                  <div className="flex items-center gap-2">
                    <span className="px-2.5 py-0.5 rounded-full text-[10px] uppercase font-medium bg-[#1E232B] text-white border border-white/10">
                      {item.type}
                    </span>
                    <span className="text-xs font-medium text-white">{item.confidence}</span>
                  </div>
                  <div className="text-[11px] text-[#8B949E]">Collected on {item.collectedDate}</div>
                </div>

                {/* Side by Side Record Comparison */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs font-sans">
                  {/* Incoming Record */}
                  <div className="p-4 rounded-[16px] space-y-2 bg-[#161A22] border border-white/12">
                    <div className="text-[10px] text-[#8B949E] uppercase tracking-wider">
                      Incoming New Lead Record:
                    </div>
                    <div className="font-medium text-sm text-white">{item.companyName}</div>
                    <p className="text-[11px] text-[#8B949E]">
                      Imported via public Web/Registry discovery scanner.
                    </p>
                  </div>

                  {/* Existing Database Record */}
                  <div className="p-4 rounded-[16px] space-y-2 bg-[#1E232B] border border-white/12">
                    <div className="text-[10px] text-[#8B949E] uppercase tracking-wider">
                      Existing Database Match:
                    </div>
                    <div className="font-medium text-sm text-white">{item.existingRecordName}</div>
                    <Link href={`/lead/${item.existingLeadId}`} className="text-[11px] hover:underline inline-flex items-center gap-1 text-[#FF7B72] font-medium">
                      <span>Inspect Existing Record</span>
                      <ArrowRight className="w-3 h-3" />
                    </Link>
                  </div>
                </div>

                {/* Source Evidence Card */}
                <div className="p-3.5 rounded-[16px] flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs font-sans bg-[#161A22] border border-white/12">
                  <div className="flex items-center gap-2 text-white">
                    <ShieldCheck className="w-4 h-4 shrink-0 text-[#56D364]" />
                    <span className="font-medium">{item.sourceName}</span>
                    <a
                      href={item.sourceUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="hover:underline flex items-center gap-1 text-[#777b86]"
                    >
                      <span className="line-clamp-1">{item.sourceUrl}</span>
                      <ExternalLink className="w-3 h-3 shrink-0" />
                    </a>
                  </div>

                  {/* Actions */}
                  <div className="flex items-center gap-2 shrink-0">
                    <ClayButton variant="ghost" size="sm" onClick={() => handleResolve(item.id)}>
                      <X className="w-3.5 h-3.5" />
                      <span>Reject</span>
                    </ClayButton>

                    <ClayButton variant="primary" size="sm" onClick={() => handleResolve(item.id)}>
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
