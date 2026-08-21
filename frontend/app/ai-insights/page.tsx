"use client";

import React, { useState } from "react";
import { Brain, UserCheck, ShieldCheck, CheckCircle2, Mail, ExternalLink, ArrowRight } from "lucide-react";
import { GlassCard } from "@/components/ui/GlassCard";
import { PillButton } from "@/components/ui/PillButton";

export default function AIInsightsPage() {
  const [activeContactIndex, setActiveContactIndex] = useState(0);

  const contacts = [
    {
      id: 1,
      name: "Rajesh Sharma",
      title: "VP Manufacturing & Automation",
      company: "Apex Precision Dynamics",
      department: "Plant Operations",
      verificationStatus: "Verified Public Record",
      sourceUrl: "https://apexprecision.co.in/management",
      relevanceScore: 96,
      insights: "Key decision maker overseeing $12M plant automation modernization. Directly evaluates MES software vendors.",
    },
    {
      id: 2,
      name: "Aniket Patil",
      title: "Quality Assurance & IT Lead",
      company: "Bharat Auto Component Group",
      department: "Quality Control",
      verificationStatus: "Verified Registry Record",
      sourceUrl: "https://bharatauto.com/quality-team",
      relevanceScore: 91,
      insights: "Responsible for ISO audit compliance and document workflow digitalization. High interest in DMS software.",
    },
    {
      id: 3,
      name: "Vikram Kulkarni",
      title: "Operations & Logistics Director",
      company: "Swift Courier Logistics",
      department: "Fleet Management",
      verificationStatus: "Verified Public Record",
      sourceUrl: "https://swiftcourier.in/operations",
      relevanceScore: 94,
      insights: "Managing 450+ fleet vehicles and regional delivery hubs across Western India.",
    },
  ];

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
          Public contact discovery and 3D stakeholder org-chart hierarchy mapping.
        </p>
      </div>

      {/* 3D Stacked Decision Maker Card Presentation */}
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
                  {current.name.split(" ").map((n) => n[0]).join("")}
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
              <a
                href={current.sourceUrl}
                target="_blank"
                rel="noreferrer"
                className="text-cyan-600 dark:text-cyan-400 hover:underline flex items-center gap-1 font-semibold"
              >
                <span>View Source</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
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
    </div>
  );
}
