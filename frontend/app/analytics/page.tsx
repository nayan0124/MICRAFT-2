"use client";

import React, { useState } from "react";
import { ProtectedRoute } from "@/components/shell/ProtectedRoute";
import { GlassCard } from "@/components/ui/GlassCard";
import { ClayButton } from "@/components/ui/ClayButton";
import {
  BarChart3,
  TrendingUp,
  Download
} from "lucide-react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip as RechartsTooltip,
  ResponsiveContainer,
  Cell,
  LineChart,
  Line
} from "recharts";

const INDUSTRY_DATA = [
  { industry: "Automotive & Industrial", count: 480 },
  { industry: "Legal & Corporate", count: 350 },
  { industry: "Transportation & Freight", count: 290 },
  { industry: "Textiles & Apparel", count: 180 },
  { industry: "Chemical Processing", count: 140 },
  { industry: "Healthcare & Advisory", count: 95 },
];

const LOCATION_DATA = [
  { city: "Pune", leads: 420 },
  { city: "Mumbai", leads: 380 },
  { city: "Bengaluru", leads: 310 },
  { city: "Ahmedabad", leads: 240 },
  { city: "Surat", leads: 160 },
];

const SCORE_DISTRIBUTION_DATA = [
  { range: "90-100 (Hot)", count: 342, fill: "#04344C" },
  { range: "75-89 (Warm)", count: 520, fill: "#0D4E67" },
  { range: "50-74 (Cold)", count: 410, fill: "#2E7E99" },
  { range: "<50 (Not Relevant)", count: 208, fill: "#6ECFE3" },
];

const CONVERSION_RATE_DATA = [
  { month: "Jan", rate: 18.2 },
  { month: "Feb", rate: 19.5 },
  { month: "Mar", rate: 21.0 },
  { month: "Apr", rate: 22.4 },
  { month: "May", rate: 23.8 },
  { month: "Jun", rate: 24.8 },
];

export default function AnalyticsPage() {
  const [dateRange, setDateRange] = useState("YTD 2026");

  const handleExportPDF = () => {
    alert("Downloading Micraft Executive Analytics PDF Report...");
  };

  return (
    <ProtectedRoute>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-black text-[#04344C] dark:text-white tracking-tight flex items-center gap-2">
              <BarChart3 className="w-7 h-7 text-[#04344C] dark:text-[#B0EDF9]" />
              Executive Lead Analytics
            </h1>
            <p className="text-xs text-[#0D4E67] dark:text-[#B0EDF9] mt-1 font-medium">
              High-contrast performance metrics across software opportunity types, industries, and lead scores.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <select
              value={dateRange}
              onChange={(e) => setDateRange(e.target.value)}
              className="glass-input px-3 py-2 text-xs font-bold bg-[#F4FDFF] dark:bg-slate-900 text-[#04344C] dark:text-white"
            >
              <option value="Last 30 Days">Last 30 Days</option>
              <option value="Q2 2026">Q2 2026</option>
              <option value="YTD 2026">YTD 2026</option>
              <option value="All Time">All Time</option>
            </select>

            <ClayButton variant="primary" size="md" onClick={handleExportPDF}>
              <Download className="w-4 h-4" />
              <span>Export Executive Report</span>
            </ClayButton>
          </div>
        </div>

        {/* 4 Executive KPI Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          <GlassCard glow className="p-5 flex flex-col justify-between">
            <span className="text-xs font-extrabold text-[#0D4E67] dark:text-[#6ECFE3] uppercase tracking-wider">Conversion Velocity</span>
            <div className="mt-3 flex items-baseline justify-between">
              <span className="text-3xl font-black text-[#04344C] dark:text-white">24.8%</span>
              <span className="text-xs font-bold text-emerald-600 dark:text-emerald-400 flex items-center gap-0.5">
                <TrendingUp className="w-3.5 h-3.5" /> +2.4%
              </span>
            </div>
            <span className="text-[11px] text-[#0D4E67] dark:text-slate-400 font-semibold mt-1">Lead-to-demo conversion</span>
          </GlassCard>

          <GlassCard glow className="p-5 flex flex-col justify-between">
            <span className="text-xs font-extrabold text-[#0D4E67] dark:text-[#6ECFE3] uppercase tracking-wider">Avg Lead Score</span>
            <div className="mt-3 flex items-baseline justify-between">
              <span className="text-3xl font-black text-[#04344C] dark:text-[#B0EDF9]">87.4</span>
              <span className="text-xs font-bold text-[#04344C] dark:text-[#B0EDF9]">High Quality</span>
            </div>
            <span className="text-[11px] text-[#0D4E67] dark:text-slate-400 font-semibold mt-1">Across 1,480 total leads</span>
          </GlassCard>

          <GlassCard glow className="p-5 flex flex-col justify-between">
            <span className="text-xs font-extrabold text-[#0D4E67] dark:text-[#6ECFE3] uppercase tracking-wider">Pipeline Value</span>
            <div className="mt-3 flex items-baseline justify-between">
              <span className="text-3xl font-black text-[#04344C] dark:text-white">$4.2M</span>
              <span className="text-xs font-bold text-emerald-600 dark:text-emerald-400">+18%</span>
            </div>
            <span className="text-[11px] text-[#0D4E67] dark:text-slate-400 font-semibold mt-1">Total deal potential</span>
          </GlassCard>

          <GlassCard glow className="p-5 flex flex-col justify-between">
            <span className="text-xs font-extrabold text-[#0D4E67] dark:text-[#6ECFE3] uppercase tracking-wider">Decision-Maker Rate</span>
            <div className="mt-3 flex items-baseline justify-between">
              <span className="text-3xl font-black text-[#04344C] dark:text-[#B0EDF9]">92.1%</span>
              <span className="text-xs font-bold text-emerald-600 dark:text-emerald-400">Verified</span>
            </div>
            <span className="text-[11px] text-[#0D4E67] dark:text-slate-400 font-semibold mt-1">Direct contact availability</span>
          </GlassCard>
        </div>

        {/* Recharts Grid Row 1: Industry Breakdown + Location Distribution */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Industry Distribution Bar Chart */}
          <GlassCard className="p-6 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-base font-extrabold text-[#04344C] dark:text-white">Leads by Industry Sector</h3>
                <p className="text-xs text-[#0D4E67] dark:text-[#6ECFE3] font-medium">High potential target verticals</p>
              </div>
            </div>

            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={INDUSTRY_DATA} layout="vertical">
                  <XAxis type="number" stroke="#0D4E67" fontSize={11} tickLine={false} />
                  <YAxis dataKey="industry" type="category" stroke="#04344C" fontSize={11} width={130} tickLine={false} />
                  <RechartsTooltip
                    contentStyle={{ backgroundColor: "#04344C", borderColor: "#B0EDF9", borderRadius: "12px", color: "#FFF" }}
                  />
                  <Bar dataKey="count" fill="#04344C" radius={[0, 8, 8, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </GlassCard>

          {/* Location / City Lead Density */}
          <GlassCard className="p-6 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-base font-extrabold text-[#04344C] dark:text-white">Geographic Density by City</h3>
                <p className="text-xs text-[#0D4E67] dark:text-[#6ECFE3] font-medium">Primary manufacturing & logistics hubs</p>
              </div>
            </div>

            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={LOCATION_DATA}>
                  <XAxis dataKey="city" stroke="#0D4E67" fontSize={12} tickLine={false} />
                  <YAxis stroke="#0D4E67" fontSize={12} tickLine={false} />
                  <RechartsTooltip
                    contentStyle={{ backgroundColor: "#04344C", borderColor: "#B0EDF9", borderRadius: "12px", color: "#FFF" }}
                  />
                  <Bar dataKey="leads" fill="#2E7E99" radius={[8, 8, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </GlassCard>
        </div>

        {/* Recharts Grid Row 2: Score Distribution + Conversion Velocity */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Score Distribution */}
          <GlassCard className="p-6 space-y-4">
            <div>
              <h3 className="text-base font-extrabold text-[#04344C] dark:text-white">Lead Score Distribution</h3>
              <p className="text-xs text-[#0D4E67] dark:text-[#6ECFE3] font-medium">Prospect readiness tiers</p>
            </div>

            <div className="h-60 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={SCORE_DISTRIBUTION_DATA}>
                  <XAxis dataKey="range" stroke="#0D4E67" fontSize={11} tickLine={false} />
                  <YAxis stroke="#0D4E67" fontSize={11} tickLine={false} />
                  <RechartsTooltip
                    contentStyle={{ backgroundColor: "#04344C", borderColor: "#B0EDF9", borderRadius: "12px", color: "#FFF" }}
                  />
                  <Bar dataKey="count" radius={[8, 8, 0, 0]}>
                    {SCORE_DISTRIBUTION_DATA.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.fill} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </GlassCard>

          {/* Monthly Conversion Rate Line Chart */}
          <GlassCard className="p-6 space-y-4">
            <div>
              <h3 className="text-base font-extrabold text-[#04344C] dark:text-white">Monthly Lead-to-Demo Conversion Velocity (%)</h3>
              <p className="text-xs text-[#0D4E67] dark:text-[#6ECFE3] font-medium">Trajectory over 2026 YTD</p>
            </div>

            <div className="h-60 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={CONVERSION_RATE_DATA}>
                  <XAxis dataKey="month" stroke="#0D4E67" fontSize={12} tickLine={false} />
                  <YAxis stroke="#0D4E67" fontSize={12} tickLine={false} unit="%" />
                  <RechartsTooltip
                    contentStyle={{ backgroundColor: "#04344C", borderColor: "#B0EDF9", borderRadius: "12px", color: "#FFF" }}
                  />
                  <Line type="monotone" dataKey="rate" stroke="#04344C" strokeWidth={3} dot={{ r: 5, fill: "#B0EDF9" }} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </GlassCard>
        </div>
      </div>
    </ProtectedRoute>
  );
}
