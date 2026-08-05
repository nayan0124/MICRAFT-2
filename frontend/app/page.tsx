"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ProtectedRoute } from "@/components/shell/ProtectedRoute";
import { KPICard, KPICardData } from "@/components/ui/KPICard";
import { AIRecommendationCard, AIRecommendation } from "@/components/ui/AIRecommendationCard";
import { LeadScoreRing } from "@/components/ui/LeadScoreRing";
import { OpportunityBadge } from "@/components/ui/OpportunityBadge";
import { INITIAL_COMPANIES, CompanyLead } from "@/lib/mockData";
import {
  TrendingUp,
  Sparkles,
  ArrowRight,
  ChevronRight,
  Zap,
  Building2,
  Compass
} from "lucide-react";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip as RechartsTooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell
} from "recharts";

const KPI_CARDS: KPICardData[] = [
  { id: "1", label: "Total Leads Discovered", value: 1480, change: 14, trend: "up", icon: "building" },
  { id: "2", label: "Hot Opportunity Leads", value: 462, change: 22, trend: "up", icon: "flame" },
  { id: "3", label: "Qualified This Week", value: 84, change: 8, trend: "up", icon: "check-circle" },
  { id: "4", label: "Decision-Makers Verified", value: 2840, change: 19, trend: "up", icon: "users" },
];

const LEAD_TREND_DATA = [
  { month: "Jan", Discovered: 120, Qualified: 35 },
  { month: "Feb", Discovered: 190, Qualified: 55 },
  { month: "Mar", Discovered: 280, Qualified: 88 },
  { month: "Apr", Discovered: 410, Qualified: 140 },
  { month: "May", Discovered: 620, Qualified: 210 },
  { month: "Jun", Discovered: 890, Qualified: 310 },
  { month: "Jul", Discovered: 1480, Qualified: 462 },
];

const PRODUCT_CHART_DATA = [
  { name: "MES Software", value: 42, color: "#88D20C" },
  { name: "DMS Software", value: 35, color: "#00D9FF" },
  { name: "Courier Mgmt", value: 23, color: "#8B5CF6" },
];

const SAMPLE_AI_RECOMMENDATION: AIRecommendation = {
  product: "Manufacturing Execution System (MES)",
  score: 94,
  confidence: 98,
  requirement: "Automated CNC line monitoring & IATF 16949 quality tracking",
  explanation: "Apex Precision Dynamics recently commissioned a 50,000 sq ft automotive facility in Chakan Pune. High operational signals suggest immediate MES software replacement.",
  signals: [
    "50,000 sq ft plant expansion",
    "ISO/IATF 16949 compliance requirement",
    "4 CNC machining lines installed",
    "120+ Shop floor staff hiring"
  ],
  targetCompany: "Apex Precision Dynamics",
  targetId: "lead-1"
};

export default function OverviewDashboardPage() {
  const [companies] = useState<CompanyLead[]>(INITIAL_COMPANIES);

  return (
    <ProtectedRoute>
      <div className="space-y-6">
        {/* Hero Banner Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 py-2">
          <div>
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-black bg-[#88D20C]/15 text-[#88D20C] border border-[#88D20C]/30 mb-2">
              <Zap className="w-3.5 h-3.5" />
              <span>Real-Time Sales Intelligence</span>
            </div>
            <h1 className="text-3xl lg:text-4xl font-extrabold text-foreground tracking-tight">
              Executive Lead Overview
            </h1>
            <p className="text-xs text-muted-foreground mt-1 font-semibold">
              B2B software opportunity detection, contact verification, and pipeline acceleration.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <Link href="/discovery">
              <button className="px-4 py-2 bg-[#88D20C] hover:bg-[#7abe08] text-[#030202] font-black rounded-xl text-xs transition-all flex items-center gap-2 shadow-md shadow-[#88D20C]/20 cursor-pointer">
                <Sparkles className="w-4 h-4" />
                <span>AI Lead Discovery</span>
              </button>
            </Link>

            <Link href="/pipeline">
              <button className="px-4 py-2 bg-white/5 hover:bg-white/10 text-foreground border border-white/10 font-bold rounded-xl text-xs transition-all cursor-pointer">
                <span>View Kanban Pipeline</span>
              </button>
            </Link>
          </div>
        </div>

        {/* 4 KPI Trend Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {KPI_CARDS.map((card, i) => (
            <KPICard key={card.id} card={card} index={i} />
          ))}
        </div>

        {/* Lead Pipeline Trend Line Chart & AI Qualified Sidebar */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 glass-card p-6 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-lg font-extrabold text-foreground">Lead Generation & Opportunity Trend</h3>
                <p className="text-xs text-muted-foreground font-semibold">Monthly breakdown of discovered vs. AI-qualified leads</p>
              </div>
              <span className="text-xs font-black text-[#88D20C] bg-[#88D20C]/15 border border-[#88D20C]/30 px-3 py-1 rounded-full">
                2026 YTD
              </span>
            </div>

            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={LEAD_TREND_DATA} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255, 255, 255, 0.08)" />
                  <XAxis dataKey="month" stroke="#64748B" fontSize={11} tickLine={false} />
                  <YAxis stroke="#64748B" fontSize={11} tickLine={false} />
                  <RechartsTooltip
                    contentStyle={{
                      backgroundColor: "rgba(11, 14, 23, 0.95)",
                      border: "1px solid rgba(136, 210, 12, 0.4)",
                      borderRadius: "12px",
                      color: "#F3F3F3",
                      fontSize: "12px",
                      fontWeight: 700
                    }}
                  />
                  <Line type="monotone" dataKey="Discovered" stroke="#00D9FF" strokeWidth={3} dot={{ fill: "#00D9FF", r: 4 }} />
                  <Line type="monotone" dataKey="Qualified" stroke="#88D20C" strokeWidth={3} dot={{ fill: "#88D20C", r: 4 }} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Recent AI-Qualified Lead Score Rings */}
          <div className="glass-card p-6 flex flex-col justify-between">
            <div>
              <h3 className="text-lg font-extrabold text-foreground mb-1">Top AI-Qualified</h3>
              <p className="text-xs text-muted-foreground font-semibold mb-4">Highest confidence software opportunities</p>
            </div>

            <div className="space-y-3.5">
              {companies.slice(0, 3).map((comp, idx) => (
                <div key={comp.id} className="flex items-center justify-between p-3 rounded-xl bg-white/5 border border-white/10 hover:border-[#88D20C]/30 transition-all">
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-xl bg-[#88D20C]/15 border border-[#88D20C]/30 text-[#88D20C] font-black text-sm flex items-center justify-center">
                      {comp.name.charAt(0)}
                    </div>
                    <div>
                      <p className="text-xs font-extrabold text-foreground leading-tight">{comp.name}</p>
                      <p className="text-[10px] text-muted-foreground font-semibold">{comp.industry}</p>
                    </div>
                  </div>
                  <LeadScoreRing score={comp.productConfidence} size={42} strokeWidth={3.5} />
                </div>
              ))}
            </div>

            <Link href="/database" className="mt-4">
              <button className="w-full py-2 bg-white/5 hover:bg-white/10 border border-white/10 text-foreground font-bold text-xs rounded-xl flex items-center justify-center gap-1.5 transition-colors cursor-pointer">
                <span>View All 1,480 Leads</span>
                <ChevronRight className="w-4 h-4 text-[#88D20C]" />
              </button>
            </Link>
          </div>
        </div>

        {/* Product Breakdown Pie Chart & Prescriptive AI Recommendation Card */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="glass-card p-6 flex flex-col justify-between">
            <div>
              <h3 className="text-lg font-extrabold text-foreground">Leads by Software Need</h3>
              <p className="text-xs text-muted-foreground font-semibold">Distribution of detected B2B product opportunities</p>
            </div>

            <div className="h-48 w-full relative flex items-center justify-center my-2">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={PRODUCT_CHART_DATA}
                    cx="50%"
                    cy="50%"
                    innerRadius={55}
                    outerRadius={80}
                    paddingAngle={4}
                    dataKey="value"
                  >
                    {PRODUCT_CHART_DATA.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} stroke="none" />
                    ))}
                  </Pie>
                </PieChart>
              </ResponsiveContainer>
              <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none text-center">
                <span className="text-2xl font-black text-foreground">100%</span>
                <span className="text-[10px] text-[#88D20C] uppercase font-extrabold">Verified</span>
              </div>
            </div>

            <div className="space-y-2 pt-2 border-t border-white/10 text-xs">
              {PRODUCT_CHART_DATA.map((item) => (
                <div key={item.name} className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="w-3 h-3 rounded-full" style={{ backgroundColor: item.color }} />
                    <span className="text-foreground font-bold">{item.name}</span>
                  </div>
                  <span className="font-black text-foreground">{item.value}%</span>
                </div>
              ))}
            </div>
          </div>

          <div className="lg:col-span-2">
            <AIRecommendationCard recommendation={SAMPLE_AI_RECOMMENDATION} />
          </div>
        </div>

        {/* High-Priority Qualified Leads Data Table */}
        <div className="glass-card p-6 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-lg font-extrabold text-foreground">High-Priority Qualified Leads</h3>
              <p className="text-xs text-muted-foreground font-semibold">Verified B2B companies with confirmed operational signals</p>
            </div>
            <Link href="/database">
              <button className="px-3.5 py-1.5 bg-white/5 hover:bg-white/10 text-foreground border border-white/10 rounded-xl text-xs font-bold flex items-center gap-1 transition-colors cursor-pointer">
                <span>Database</span>
                <ChevronRight className="w-4 h-4 text-[#88D20C]" />
              </button>
            </Link>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-white/10 text-muted-foreground font-extrabold uppercase tracking-wider">
                  <th className="pb-3 px-3">Company</th>
                  <th className="pb-3 px-3">Industry</th>
                  <th className="pb-3 px-3">Location</th>
                  <th className="pb-3 px-3">Software Fit</th>
                  <th className="pb-3 px-3 text-center">Score Ring</th>
                  <th className="pb-3 px-3">Sales Stage</th>
                  <th className="pb-3 px-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {companies.slice(0, 5).map((comp) => (
                  <tr key={comp.id} className="hover:bg-white/5 transition-colors group">
                    <td className="py-3 px-3 font-bold text-foreground flex items-center gap-2.5">
                      <div className="w-8 h-8 rounded-lg bg-[#88D20C]/15 border border-[#88D20C]/30 text-[#88D20C] flex items-center justify-center font-black">
                        {comp.name.charAt(0)}
                      </div>
                      <div>
                        <div className="font-extrabold text-foreground group-hover:text-[#88D20C] transition-colors">
                          {comp.name}
                        </div>
                        <div className="text-[10px] text-muted-foreground font-semibold">{comp.businessType}</div>
                      </div>
                    </td>
                    <td className="py-3 px-3 text-foreground font-bold">{comp.industry}</td>
                    <td className="py-3 px-3 text-muted-foreground font-semibold">{comp.city}, {comp.state}</td>
                    <td className="py-3 px-3">
                      <OpportunityBadge opportunity={comp.productFit} confidence={comp.productConfidence} size="sm" />
                    </td>
                    <td className="py-3 px-3 text-center">
                      <LeadScoreRing score={comp.leadScore} size={36} strokeWidth={3} />
                    </td>
                    <td className="py-3 px-3">
                      <span className="px-2.5 py-1 rounded-full bg-[#88D20C]/15 text-[#88D20C] text-[10px] font-extrabold border border-[#88D20C]/30">
                        {comp.salesStage}
                      </span>
                    </td>
                    <td className="py-3 px-3 text-right">
                      <Link href={`/lead/${comp.id}`}>
                        <button className="px-3 py-1.5 bg-white/5 hover:bg-white/10 text-foreground border border-white/10 rounded-xl text-xs font-bold transition-all cursor-pointer">
                          View Profile
                        </button>
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </ProtectedRoute>
  );
}
