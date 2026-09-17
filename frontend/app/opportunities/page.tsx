"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Factory, FileText, Truck, Sparkles, CheckCircle, ShieldCheck, ArrowRight } from "lucide-react";
import { motion } from "framer-motion";
import { GlassCard } from "@/components/ui/GlassCard";
import { ResponsiveContainer, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar, Tooltip } from "recharts";

const TAB_CONFIG = {
  mes: {
    bg: "bg-violet-600 shadow-[0_0_20px_rgba(139,92,246,0.4)]",
    text: "text-white",
  },
  dms: {
    bg: "bg-amber-500 shadow-[0_0_20px_rgba(245,158,11,0.4)]",
    text: "text-slate-950 font-bold",
  },
  courier: {
    bg: "bg-emerald-500 shadow-[0_0_20px_rgba(34,197,94,0.4)]",
    text: "text-slate-950 font-bold",
  },
};

function RadarCustomTooltip({ active, payload }: any) {
  if (!active || !payload?.length) return null;
  const data = payload[0];
  return (
    <div className="bg-[var(--card)] border border-[var(--border-subtle)] rounded-xl px-3 py-2 shadow-xl text-xs space-y-1">
      <div className="font-bold text-[var(--foreground)]">{data.payload?.signal}</div>
      <div className="text-[var(--foreground-secondary)] flex items-center gap-2">
        <span>Signal Intensity:</span>
        <span className="font-mono font-bold text-cyan-500">{data.value}/100</span>
      </div>
    </div>
  );
}

export default function OpportunitiesPage() {
  const [activeTab, setActiveTab] = useState<"mes" | "dms" | "courier">("mes");

  const radarData = {
    mes: [
      { signal: "Multi-plant Mfg", score: 95 },
      { signal: "ERP Modernization", score: 88 },
      { signal: "ISO Compliance", score: 92 },
      { signal: "Legacy Shop Floor", score: 85 },
      { signal: "Scale > 500 Staff", score: 90 },
    ],
    dms: [
      { signal: "High Doc Volume", score: 94 },
      { signal: "Audit Trail Need", score: 90 },
      { signal: "Legacy Paper Ops", score: 86 },
      { signal: "Multi-branch Network", score: 88 },
      { signal: "Regulatory Rigor", score: 92 },
    ],
    courier: [
      { signal: "Fleet Operations", score: 96 },
      { signal: "Real-time Tracking", score: 92 },
      { signal: "Last-mile Bottleneck", score: 90 },
      { signal: "Hub Dispatches", score: 87 },
      { signal: "API Logistics Sync", score: 91 },
    ],
  };

  const explanations = {
    mes: "AI Radar detected multiple manufacturing facilities with un-integrated PLC controllers and manual paper job cards. High probability requirement for MES shop floor control.",
    dms: "Target exhibits heavy engineering document revisions with missing version control metadata. Critical requirement for automated workflow DMS.",
    courier: "Rapid expansion of regional distribution centers identified. Substantial demand for automated dispatch, manifest generation, and rider tracking software.",
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-extrabold text-[var(--foreground)] tracking-tight flex items-center gap-2">
          <Sparkles className="w-7 h-7 text-cyan-500" />
          <span>Opportunity Detection &amp; Signal Radar</span>
        </h1>
        <p className="text-xs sm:text-sm text-[var(--foreground-secondary)] mt-1">
          AI rule-based and LLM-driven signal analysis for MES, DMS, and Courier software needs.
        </p>
      </div>

      {/* 3 Accent Tabs with Framer Motion Sliding Pill */}
      <div className="flex items-center gap-3 p-1.5 rounded-full bg-[var(--surface-elevated)] border border-[var(--border-subtle)] max-w-md relative">
        {[
          { id: "mes", label: "MES System", icon: Factory },
          { id: "dms", label: "DMS System", icon: FileText },
          { id: "courier", label: "Courier Software", icon: Truck },
        ].map((tab) => {
          const isActive = activeTab === tab.id;
          const Icon = tab.icon;
          const config = TAB_CONFIG[tab.id as keyof typeof TAB_CONFIG];
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className="relative flex-1 py-2.5 rounded-full text-xs font-bold flex items-center justify-center gap-2 transition-colors cursor-pointer z-10"
            >
              {isActive && (
                <motion.div
                  layoutId="active-opportunity-pill"
                  className={`absolute inset-0 rounded-full ${config.bg} -z-10`}
                  transition={{ type: "spring", stiffness: 400, damping: 30 }}
                />
              )}
              <Icon className="w-4 h-4" />
              <span className={isActive ? config.text : "text-[var(--foreground-secondary)] hover:text-[var(--foreground)]"}>
                {tab.label}
              </span>
            </button>
          );
        })}
      </div>

      {/* Spider Radar & AI Rationale Card */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Radar Chart */}
        <div className="lg:col-span-7">
          <GlassCard glow={activeTab === "mes" ? "violet" : activeTab === "dms" ? "amber" : "emerald"} className="p-6 space-y-4">
            <h2 className="text-base font-bold text-[var(--foreground)] flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-cyan-500" />
              <span>Signal Match Radar Visualization</span>
            </h2>

            <div className="h-80 w-full relative">
              <ResponsiveContainer width="100%" height="100%">
                <RadarChart data={radarData[activeTab]}>
                  <PolarGrid stroke="var(--border-subtle)" />
                  <PolarAngleAxis dataKey="signal" stroke="var(--foreground-secondary)" tick={{ fill: "var(--foreground-secondary)" }} fontSize={11} />
                  <PolarRadiusAxis angle={30} domain={[0, 100]} stroke="var(--foreground-secondary)" tick={{ fill: "var(--foreground-secondary)" }} fontSize={10} />
                  <Radar
                    name="Signal Intensity"
                    dataKey="score"
                    stroke={activeTab === "mes" ? "#8B5CF6" : activeTab === "dms" ? "#F59E0B" : "#22C55E"}
                    fill={activeTab === "mes" ? "#8B5CF6" : activeTab === "dms" ? "#F59E0B" : "#22C55E"}
                    fillOpacity={0.4}
                  />
                  <Tooltip content={<RadarCustomTooltip />} />
                </RadarChart>
              </ResponsiveContainer>
            </div>
          </GlassCard>
        </div>

        {/* AI Rationale Panel */}
        <div className="lg:col-span-5">
          <GlassCard className="p-6 space-y-5 h-full flex flex-col justify-between">
            <div className="space-y-4">
              <div className="flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-cyan-500 animate-pulse" />
                <span className="text-xs font-bold text-cyan-600 dark:text-cyan-400 uppercase tracking-wider">AI Classification Rationale</span>
              </div>

              <div className="p-4 rounded-2xl bg-[var(--surface-elevated)] border border-[var(--border-subtle)] space-y-2">
                <p className="text-sm text-[var(--foreground)] leading-relaxed font-medium">
                  {explanations[activeTab]}
                </p>
              </div>

              <div className="space-y-2 text-xs font-medium text-[var(--foreground-secondary)]">
                <div className="flex items-center gap-2">
                  <CheckCircle className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                  <span>Public hiring signals verified</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                  <span>Legacy infrastructure detected</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                  <span>High buying intent score</span>
                </div>
              </div>

              <div className="pt-2">
                <Link href={`/leads?product=${activeTab.toUpperCase()}`}>
                  <button className="w-full py-2.5 px-4 rounded-xl text-xs font-bold bg-cyan-500 hover:bg-cyan-400 text-slate-950 flex items-center justify-center gap-2 shadow-[0_0_15px_rgba(34,211,238,0.3)] cursor-pointer transition-all">
                    <span>View {activeTab.toUpperCase()} Qualified Leads</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </Link>
              </div>
            </div>
          </GlassCard>
        </div>
      </div>
    </div>
  );
}
