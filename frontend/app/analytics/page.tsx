"use client";

import React, { useState, useEffect } from "react";
import { motion } from "framer-motion";
import {
  BarChart3,
  TrendingUp,
  Download,
  PieChart as PieChartIcon,
  RefreshCw,
  AlertCircle,
  CheckCircle2,
  Users,
  Flame,
  Target,
  Award,
  Layers,
  ArrowUpRight,
  ShieldCheck,
  ChevronRight,
  Briefcase
} from "lucide-react";
import { GlassCard } from "@/components/ui/GlassCard";
import { PillButton } from "@/components/ui/PillButton";
import { getStoredToken } from "@/lib/api";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  AreaChart,
  Area,
  PieChart,
  Pie,
  Cell,
  Legend
} from "recharts";

// ─── Reusable Sparkline Component for KPI Tiles ──────────────────────────────
interface SparklineProps {
  data: number[];
  color: string;
  gradientId: string;
}

function Sparkline({ data, color, gradientId }: SparklineProps) {
  const min = Math.min(...data);
  const max = Math.max(...data) || 1;
  const height = 36;
  const width = 110;
  const points = data
    .map((val, idx) => {
      const x = (idx / (data.length - 1)) * width;
      const y = height - ((val - min) / (max - min || 1)) * (height - 8) - 4;
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    })
    .join(" ");

  const areaPoints = `0,${height} ${points} ${width},${height}`;

  return (
    <svg width={width} height={height} className="overflow-visible">
      <defs>
        <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={color} stopOpacity={0.4} />
          <stop offset="100%" stopColor={color} stopOpacity={0.0} />
        </linearGradient>
      </defs>
      <polygon points={areaPoints} fill={`url(#${gradientId})`} />
      <polyline points={points} fill="none" stroke={color} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

// ─── Custom Rich Glass Tooltip Component ─────────────────────────────────────
interface CustomTooltipProps {
  active?: boolean;
  payload?: any[];
  label?: string;
  valueFormatter?: (val: any) => string;
  unit?: string;
}

function CustomBarTooltip({ active, payload, label, valueFormatter, unit = "leads" }: CustomTooltipProps) {
  if (!active || !payload || !payload.length) return null;

  return (
    <div className="bg-[var(--card)]/95 backdrop-blur-md border border-[var(--border-subtle)] rounded-xl px-3.5 py-2.5 shadow-xl text-xs space-y-1.5 min-w-[140px]">
      {label && (
        <div className="font-bold text-[var(--foreground)] pb-1 border-b border-[var(--border-subtle)]/70 flex items-center justify-between">
          <span>{label}</span>
        </div>
      )}
      <div className="space-y-1">
        {payload.map((entry: any, index: number) => {
          const val = valueFormatter ? valueFormatter(entry.value) : entry.value;
          return (
            <div key={`tt-item-${index}`} className="flex items-center justify-between gap-3 text-xs">
              <div className="flex items-center gap-1.5">
                <span
                  className="w-2 h-2 rounded-full shrink-0"
                  style={{ backgroundColor: entry.color || entry.fill || "var(--accent-cyan)" }}
                />
                <span className="text-[var(--foreground-secondary)]">{entry.name || "Volume"}:</span>
              </div>
              <span className="font-mono font-bold text-[var(--foreground)]">
                {val} <span className="text-[10px] font-normal text-[var(--foreground-muted)]">{unit}</span>
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

// ─── Animated Count-Up Hook ──────────────────────────────────────────────────
function useCountUp(target: number, durationMs: number = 800) {
  const [count, setCount] = useState(0);

  useEffect(() => {
    let start = 0;
    const steps = 30;
    const stepTime = durationMs / steps;
    const increment = target / steps;
    const timer = setInterval(() => {
      start += increment;
      if (start >= target) {
        setCount(target);
        clearInterval(timer);
      } else {
        setCount(Math.floor(start));
      }
    }, stepTime);

    return () => clearInterval(timer);
  }, [target, durationMs]);

  return count;
}

export default function AnalyticsPage() {
  const [pdfExporting, setPdfExporting] = useState(false);
  const [pdfCompleted, setPdfCompleted] = useState(false);
  const [pdfError, setPdfError] = useState<string | null>(null);
  const [hoveredProductIndex, setHoveredProductIndex] = useState<number | null>(null);

  // Animated KPI numbers
  const totalLeadsCount = useCountUp(1480);
  const hotLeadsCount = useCountUp(342);
  const conversionRate = useCountUp(25);
  const avgFitScore = useCountUp(78);

  // ─── Datasets ──────────────────────────────────────────────────────────────
  const leadVelocity = [
    { month: "Jan", Discovered: 420, Qualified: 180 },
    { month: "Feb", Discovered: 650, Qualified: 290 },
    { month: "Mar", Discovered: 890, Qualified: 410 },
    { month: "Apr", Discovered: 1120, Qualified: 580 },
    { month: "May", Discovered: 1340, Qualified: 720 },
    { month: "Jun", Discovered: 1480, Qualified: 840 },
  ];

  const productDistribution = [
    { name: "MES Systems", value: 42, count: 622, color: "#8B5CF6" },
    { name: "DMS Systems", value: 28, count: 414, color: "#F59E0B" },
    { name: "Courier Software", value: 18, count: 266, color: "#10B981" },
    { name: "Multiple Fit", value: 12, count: 178, color: "#22D3EE" },
  ];

  const industryBreakdown = [
    { industry: "Automotive", count: 420 },
    { industry: "Machinery", count: 350 },
    { industry: "Logistics", count: 280 },
    { industry: "Pharma", count: 240 },
    { industry: "Plastics", count: 190 },
    { industry: "Electronics", count: 140 },
  ];

  const pipelineFunnel = [
    { stage: "New Lead Pool", count: 1480, pct: 100, drop: "0%", color: "#0891B2" },
    { stage: "Contacted Outbound", count: 1020, pct: 68.9, drop: "-31.1%", color: "#22D3EE" },
    { stage: "Connected / Engaged", count: 640, pct: 43.2, drop: "-37.3%", color: "#8B5CF6" },
    { stage: "Requirements Identified", count: 380, pct: 25.7, drop: "-40.6%", color: "#F59E0B" },
    { stage: "Proposal Shared", count: 210, pct: 14.2, drop: "-44.7%", color: "#C17A6B" },
    { stage: "Closed Won Accounts", count: 142, pct: 9.6, drop: "-32.4%", color: "#10B981" },
  ];

  const scoreDistribution = [
    { range: "0–25 Low Fit", count: 120, label: "Cold", color: "#64748B" },
    { range: "26–50 Moderate", count: 380, label: "Warm", color: "#F59E0B" },
    { range: "51–75 Strong Fit", count: 640, label: "Qualified", color: "#0891B2" },
    { range: "76–100 High Intent", count: 340, label: "Hot", color: "#10B981" },
  ];

  const topDMRoles = [
    { role: "Plant Operations Director", count: 42, hotShare: "94%", priority: "HOT" },
    { role: "VP Supply Chain & Logistics", count: 38, hotShare: "89%", priority: "HOT" },
    { role: "Head of Document Control & Compliance", count: 29, hotShare: "86%", priority: "HOT" },
    { role: "Chief Information Officer (CIO)", count: 24, hotShare: "91%", priority: "HOT" },
    { role: "Manufacturing Engineering Lead", count: 19, hotShare: "82%", priority: "WARM" },
  ];

  const monthlyWonLost = [
    { month: "Jan", Won: 12, Lost: 8 },
    { month: "Feb", Won: 18, Lost: 11 },
    { month: "Mar", Won: 25, Lost: 14 },
    { month: "Apr", Won: 31, Lost: 15 },
    { month: "May", Won: 42, Lost: 18 },
    { month: "Jun", Won: 54, Lost: 20 },
  ];

  const handleExportPDF = async () => {
    setPdfExporting(true);
    setPdfCompleted(false);
    setPdfError(null);
    try {
      const token = getStoredToken();
      const endpoint = "/api/v1/analytics/export/pdf";
      const headers: HeadersInit = {};
      if (token) {
        headers["Authorization"] = `Bearer ${token}`;
      }

      const requestUrl = token ? `${endpoint}?token=${encodeURIComponent(token)}` : endpoint;
      const res = await fetch(requestUrl, {
        method: "GET",
        headers,
      });

      if (!res.ok) {
        let msg = `PDF export failed with status ${res.status}`;
        try {
          const json = await res.json();
          if (json.detail) msg = typeof json.detail === "string" ? json.detail : JSON.stringify(json.detail);
        } catch {
          const txt = await res.text().catch(() => "");
          if (txt) msg = txt;
        }
        throw new Error(msg);
      }

      const blob = await res.blob();
      const downloadUrl = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = downloadUrl;
      const now = new Date();
      const stamp = `${now.getFullYear()}${String(now.getMonth() + 1).padStart(2, "0")}${String(now.getDate()).padStart(2, "0")}`;
      a.download = `micraft_analytics_${stamp}.pdf`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      window.URL.revokeObjectURL(downloadUrl);
      setPdfCompleted(true);
    } catch (err: unknown) {
      setPdfError(
        err instanceof Error ? err.message : "PDF export failed. Please try again."
      );
    } finally {
      setPdfExporting(false);
    }
  };

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.07,
      },
    },
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 12 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.35 } },
  };

  return (
    <motion.div
      className="space-y-6 max-w-7xl mx-auto"
      variants={containerVariants}
      initial="hidden"
      animate="visible"
    >
      {/* Header */}
      <motion.div variants={itemVariants} className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold text-[var(--foreground)] tracking-tight flex items-center gap-2.5">
            <BarChart3 className="w-7 h-7 text-cyan-500" />
            <span>Executive Analytics &amp; Pipeline Intelligence</span>
          </h1>
          <p className="text-xs sm:text-sm text-[var(--foreground-secondary)] mt-1.5">
            Real-time pipeline generation velocity, product fit share, sector conversion, and decision-maker insights.
          </p>
        </div>

        <div className="flex flex-col sm:items-end gap-2">
          <PillButton variant="cyan" size="md" onClick={handleExportPDF} disabled={pdfExporting}>
            {pdfExporting ? (
              <>
                <RefreshCw className="w-4 h-4 animate-spin" />
                <span>Generating Charts PDF...</span>
              </>
            ) : (
              <>
                <Download className="w-4 h-4" />
                <span>Export Analytics PDF</span>
              </>
            )}
          </PillButton>
          {pdfCompleted && !pdfExporting && (
            <div className="flex items-center gap-1.5 text-xs text-emerald-600 dark:text-emerald-400 font-medium">
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>Full visual PDF downloaded!</span>
            </div>
          )}
          {pdfError && (
            <div className="flex items-center gap-1.5 text-xs text-red-600 dark:text-red-400 font-medium max-w-xs text-right">
              <AlertCircle className="w-3.5 h-3.5 shrink-0" />
              <span>{pdfError}</span>
            </div>
          )}
        </div>
      </motion.div>

      {/* ─── PART 1.1: KPI Tile Row with Sparklines & Glows ────────────────── */}
      <motion.div variants={itemVariants} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* KPI 1: Total Leads */}
        <GlassCard glow="cyan" className="p-5 flex flex-col justify-between hover:-translate-y-0.5 transition-transform duration-200">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-[var(--foreground-secondary)] uppercase tracking-wider">Total Leads</span>
            <div className="w-8 h-8 rounded-lg bg-cyan-500/15 text-cyan-600 dark:text-cyan-400 flex items-center justify-center">
              <Users className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline justify-between">
            <div>
              <div className="text-2xl sm:text-3xl font-extrabold text-[var(--foreground)] tracking-tight font-mono">
                {totalLeadsCount.toLocaleString()}
              </div>
              <div className="flex items-center gap-1 text-[11px] text-emerald-600 dark:text-emerald-400 font-medium mt-1">
                <ArrowUpRight className="w-3.5 h-3.5" />
                <span>+12.4% vs last month</span>
              </div>
            </div>
            <Sparkline data={[420, 650, 890, 1120, 1340, 1480]} color="#0891B2" gradientId="kpi-spark-cyan" />
          </div>
        </GlassCard>

        {/* KPI 2: Hot Leads */}
        <GlassCard glow="amber" className="p-5 flex flex-col justify-between hover:-translate-y-0.5 transition-transform duration-200">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-[var(--foreground-secondary)] uppercase tracking-wider">High Intent (HOT)</span>
            <div className="w-8 h-8 rounded-lg bg-amber-500/15 text-amber-600 dark:text-amber-400 flex items-center justify-center">
              <Flame className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline justify-between">
            <div>
              <div className="text-2xl sm:text-3xl font-extrabold text-[var(--foreground)] tracking-tight font-mono">
                {hotLeadsCount.toLocaleString()}
              </div>
              <div className="flex items-center gap-1 text-[11px] text-amber-600 dark:text-amber-400 font-medium mt-1">
                <ArrowUpRight className="w-3.5 h-3.5" />
                <span>+18.2% vs last month</span>
              </div>
            </div>
            <Sparkline data={[110, 160, 220, 270, 310, 342]} color="#F59E0B" gradientId="kpi-spark-amber" />
          </div>
        </GlassCard>

        {/* KPI 3: Pipeline Conversion */}
        <GlassCard glow="emerald" className="p-5 flex flex-col justify-between hover:-translate-y-0.5 transition-transform duration-200">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-[var(--foreground-secondary)] uppercase tracking-wider">Conversion Rate</span>
            <div className="w-8 h-8 rounded-lg bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
              <Target className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline justify-between">
            <div>
              <div className="text-2xl sm:text-3xl font-extrabold text-[var(--foreground)] tracking-tight font-mono">
                {conversionRate}.8%
              </div>
              <div className="flex items-center gap-1 text-[11px] text-emerald-600 dark:text-emerald-400 font-medium mt-1">
                <ArrowUpRight className="w-3.5 h-3.5" />
                <span>+4.6% vs last month</span>
              </div>
            </div>
            <Sparkline data={[14, 16, 19, 21, 23, 25]} color="#10B981" gradientId="kpi-spark-emerald" />
          </div>
        </GlassCard>

        {/* KPI 4: Average Fit Score */}
        <GlassCard glow="violet" className="p-5 flex flex-col justify-between hover:-translate-y-0.5 transition-transform duration-200">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-[var(--foreground-secondary)] uppercase tracking-wider">Avg Fit Score</span>
            <div className="w-8 h-8 rounded-lg bg-violet-500/15 text-violet-600 dark:text-violet-400 flex items-center justify-center">
              <Award className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline justify-between">
            <div>
              <div className="text-2xl sm:text-3xl font-extrabold text-[var(--foreground)] tracking-tight font-mono">
                {avgFitScore}.4
              </div>
              <div className="flex items-center gap-1 text-[11px] text-violet-600 dark:text-violet-400 font-medium mt-1">
                <ArrowUpRight className="w-3.5 h-3.5" />
                <span>+3.1 pts vs baseline</span>
              </div>
            </div>
            <Sparkline data={[68, 71, 73, 75, 77, 78]} color="#8B5CF6" gradientId="kpi-spark-violet" />
          </div>
        </GlassCard>
      </motion.div>

      {/* ─── Row 2: Lead Generation Velocity & Product Fit Split ─────────── */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Chart 1: Lead Generation Velocity AreaChart */}
        <motion.div variants={itemVariants} className="lg:col-span-8">
          <GlassCard glow="cyan" className="p-6 space-y-4 hover:shadow-lg transition-shadow duration-200">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-[var(--card-border)] pb-3">
              <h2 className="text-base font-bold text-[var(--foreground)] flex items-center gap-2">
                <TrendingUp className="w-4 h-4 text-cyan-500" />
                <span>Lead Generation Velocity &amp; AI Qualification</span>
              </h2>
              <div className="flex items-center gap-4 text-xs font-medium">
                <div className="flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-cyan-400" />
                  <span className="text-[var(--foreground-secondary)]">Discovered Leads</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
                  <span className="text-[var(--foreground-secondary)]">AI Qualified</span>
                </div>
              </div>
            </div>

            <div className="h-72 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={leadVelocity} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <defs>
                    <linearGradient id="discoveredGradient" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#22D3EE" stopOpacity={0.35} />
                      <stop offset="100%" stopColor="#22D3EE" stopOpacity={0.0} />
                    </linearGradient>
                    <linearGradient id="qualifiedGradient" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#10B981" stopOpacity={0.35} />
                      <stop offset="100%" stopColor="#10B981" stopOpacity={0.0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--chart-grid)" vertical={false} opacity={0.6} />
                  <XAxis dataKey="month" stroke="var(--chart-text)" tick={{ fill: "var(--chart-text)" }} fontSize={11} />
                  <YAxis stroke="var(--chart-text)" tick={{ fill: "var(--chart-text)" }} fontSize={11} />
                  <Tooltip content={<CustomBarTooltip unit="leads" />} />
                  <Area
                    type="monotone"
                    dataKey="Discovered"
                    stroke="#22D3EE"
                    strokeWidth={2.5}
                    fill="url(#discoveredGradient)"
                    dot={{ fill: "#22D3EE", r: 4, strokeWidth: 2, stroke: "#0891B2" }}
                    activeDot={{ r: 6, fill: "#22D3EE", stroke: "#FFFFFF", strokeWidth: 2 }}
                    isAnimationActive={true}
                    animationDuration={1000}
                  />
                  <Area
                    type="monotone"
                    dataKey="Qualified"
                    stroke="#10B981"
                    strokeWidth={2.5}
                    fill="url(#qualifiedGradient)"
                    dot={{ fill: "#10B981", r: 4, strokeWidth: 2, stroke: "#047857" }}
                    activeDot={{ r: 6, fill: "#10B981", stroke: "#FFFFFF", strokeWidth: 2 }}
                    isAnimationActive={true}
                    animationDuration={1200}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </GlassCard>
        </motion.div>

        {/* Chart 2: Product Fit Donut with Center Stat & Bidirectional Hover */}
        <motion.div variants={itemVariants} className="lg:col-span-4">
          <GlassCard glow="violet" className="p-6 space-y-4 hover:shadow-lg transition-shadow duration-200">
            <h2 className="text-base font-bold text-[var(--foreground)] flex items-center gap-2 border-b border-[var(--card-border)] pb-3">
              <PieChartIcon className="w-4 h-4 text-violet-500" />
              <span>Product Fit Split</span>
            </h2>

            <div className="h-52 relative flex items-center justify-center">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={productDistribution}
                    cx="50%"
                    cy="50%"
                    innerRadius={54}
                    outerRadius={76}
                    paddingAngle={3}
                    dataKey="value"
                    stroke="var(--pie-stroke)"
                    strokeWidth={1.5}
                    isAnimationActive={true}
                    animationDuration={900}
                    onMouseEnter={(_, index) => setHoveredProductIndex(index)}
                    onMouseLeave={() => setHoveredProductIndex(null)}
                  >
                    {productDistribution.map((entry, index) => {
                      const isHovered = hoveredProductIndex === index;
                      return (
                        <Cell
                          key={`cell-${index}`}
                          fill={entry.color}
                          opacity={hoveredProductIndex === null || isHovered ? 1 : 0.45}
                          style={{
                            transition: "opacity 0.2s, transform 0.2s",
                            cursor: "pointer",
                          }}
                        />
                      );
                    })}
                  </Pie>
                  <Tooltip
                    content={
                      <CustomBarTooltip
                        valueFormatter={(val) => `${val}%`}
                        unit="share"
                      />
                    }
                  />
                </PieChart>
              </ResponsiveContainer>

              {/* Center Stat in Donut */}
              <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none select-none">
                <span className="text-xs font-medium text-[var(--foreground-muted)] uppercase tracking-wider">
                  {hoveredProductIndex !== null ? productDistribution[hoveredProductIndex].name.split(" ")[0] : "Total"}
                </span>
                <span className="text-xl font-extrabold text-[var(--foreground)] font-mono">
                  {hoveredProductIndex !== null
                    ? `${productDistribution[hoveredProductIndex].value}%`
                    : "1,480"}
                </span>
                <span className="text-[10px] text-[var(--foreground-secondary)]">
                  {hoveredProductIndex !== null
                    ? `${productDistribution[hoveredProductIndex].count} leads`
                    : "Active Leads"}
                </span>
              </div>
            </div>

            {/* Interactive Legend with Bidirectional Hover */}
            <div className="space-y-1.5 text-xs pt-1">
              {productDistribution.map((item, idx) => {
                const isHovered = hoveredProductIndex === idx;
                return (
                  <div
                    key={item.name}
                    onMouseEnter={() => setHoveredProductIndex(idx)}
                    onMouseLeave={() => setHoveredProductIndex(null)}
                    className={`flex items-center justify-between p-1.5 rounded-lg cursor-pointer transition-all ${
                      isHovered
                        ? "bg-violet-500/15 font-semibold text-[var(--foreground)] scale-[1.02]"
                        : "hover:bg-[var(--surface-elevated)] text-[var(--foreground-secondary)]"
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      <span
                        className="w-2.5 h-2.5 rounded-full transition-transform"
                        style={{
                          backgroundColor: item.color,
                          transform: isHovered ? "scale(1.3)" : "scale(1)",
                        }}
                      />
                      <span>{item.name}</span>
                    </div>
                    <div className="flex items-center gap-2 font-mono">
                      <span className="text-[11px] text-[var(--foreground-muted)]">({item.count})</span>
                      <span className="font-bold text-[var(--foreground)]">{item.value}%</span>
                    </div>
                  </div>
                );
              })}
            </div>
          </GlassCard>
        </motion.div>
      </div>

      {/* ─── Row 3: Industry Sector Bar Chart (Fixed Cursor & Gradient) ────── */}
      <motion.div variants={itemVariants}>
        <GlassCard className="p-6 space-y-4 hover:shadow-lg transition-shadow duration-200">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-[var(--card-border)] pb-3">
            <div>
              <h2 className="text-base font-bold text-[var(--foreground)]">Lead Volume by Industry Sector</h2>
              <p className="text-xs text-[var(--foreground-secondary)]">
                B2B manufacturing and distribution density segmented across key verticals.
              </p>
            </div>
            <span className="text-xs font-mono font-bold text-cyan-600 dark:text-cyan-400 bg-cyan-500/10 px-2.5 py-1 rounded-full border border-cyan-500/20">
              6 Key Verticals
            </span>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={industryBreakdown} margin={{ top: 10, right: 10, left: -15, bottom: 0 }}>
                <defs>
                  <linearGradient id="barGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#22D3EE" stopOpacity={0.95} />
                    <stop offset="100%" stopColor="#0891B2" stopOpacity={0.8} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--chart-grid)" vertical={false} opacity={0.6} />
                <XAxis dataKey="industry" stroke="var(--chart-text)" tick={{ fill: "var(--chart-text)" }} fontSize={11} />
                <YAxis stroke="var(--chart-text)" tick={{ fill: "var(--chart-text)" }} fontSize={11} />
                {/* Fixed tooltip cursor: subtle warm tint instead of Recharts default solid gray overlay */}
                <Tooltip
                  cursor={{ fill: "rgba(34, 211, 238, 0.08)", radius: 8 }}
                  content={<CustomBarTooltip unit="leads" />}
                />
                <Bar
                  dataKey="count"
                  fill="url(#barGradient)"
                  radius={[8, 8, 0, 0]}
                  isAnimationActive={true}
                  animationDuration={1000}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </GlassCard>
      </motion.div>

      {/* ─── Row 4: Pipeline Conversion Funnel & Lead Score Histogram ─────── */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Pipeline Conversion Funnel */}
        <motion.div variants={itemVariants} className="lg:col-span-7">
          <GlassCard glow="cyan" className="p-6 space-y-4 hover:shadow-lg transition-shadow duration-200">
            <div className="flex items-center justify-between border-b border-[var(--card-border)] pb-3">
              <h2 className="text-base font-bold text-[var(--foreground)] flex items-center gap-2">
                <Layers className="w-4 h-4 text-cyan-500" />
                <span>Pipeline Conversion Funnel</span>
              </h2>
              <span className="text-xs font-mono font-bold text-emerald-600 dark:text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded-full border border-emerald-500/20">
                9.6% Overall Win Rate
              </span>
            </div>

            <div className="space-y-3 pt-1">
              {pipelineFunnel.map((step, idx) => (
                <div key={step.stage} className="space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-[var(--foreground)] flex items-center gap-1.5">
                      <span className="text-[10px] font-mono text-[var(--foreground-muted)]">{idx + 1}.</span>
                      {step.stage}
                    </span>
                    <div className="flex items-center gap-3 font-mono">
                      <span className="font-bold text-[var(--foreground)]">{step.count.toLocaleString()}</span>
                      <span className="text-[11px] font-medium text-cyan-600 dark:text-cyan-400 w-12 text-right">
                        {step.pct}%
                      </span>
                    </div>
                  </div>
                  <div className="h-3 w-full bg-[var(--surface-elevated)] rounded-full overflow-hidden border border-[var(--border-subtle)]/50">
                    <motion.div
                      className="h-full rounded-full"
                      style={{ backgroundColor: step.color }}
                      initial={{ width: 0 }}
                      animate={{ width: `${step.pct}%` }}
                      transition={{ duration: 0.8, delay: idx * 0.1 }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </GlassCard>
        </motion.div>

        {/* Lead Score Distribution Histogram */}
        <motion.div variants={itemVariants} className="lg:col-span-5">
          <GlassCard glow="amber" className="p-6 space-y-4 hover:shadow-lg transition-shadow duration-200">
            <div className="flex items-center justify-between border-b border-[var(--card-border)] pb-3">
              <h2 className="text-base font-bold text-[var(--foreground)] flex items-center gap-2">
                <Target className="w-4 h-4 text-amber-500" />
                <span>Lead Score Distribution</span>
              </h2>
              <span className="text-xs text-[var(--foreground-secondary)] font-mono">0–100 Scale</span>
            </div>

            <div className="h-56 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={scoreDistribution} margin={{ top: 10, right: 5, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--chart-grid)" vertical={false} opacity={0.6} />
                  <XAxis dataKey="range" stroke="var(--chart-text)" tick={{ fill: "var(--chart-text)" }} fontSize={10} />
                  <YAxis stroke="var(--chart-text)" tick={{ fill: "var(--chart-text)" }} fontSize={10} />
                  <Tooltip
                    cursor={{ fill: "rgba(245, 158, 11, 0.08)", radius: 6 }}
                    content={<CustomBarTooltip unit="leads" />}
                  />
                  <Bar
                    dataKey="count"
                    radius={[6, 6, 0, 0]}
                    isAnimationActive={true}
                    animationDuration={1000}
                  >
                    {scoreDistribution.map((entry, index) => (
                      <Cell key={`score-cell-${index}`} fill={entry.color} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>

            <div className="grid grid-cols-2 gap-2 text-xs font-mono pt-1">
              <div className="p-2 rounded-lg bg-[var(--surface-elevated)] border border-[var(--border-subtle)] flex items-center justify-between">
                <span className="text-[var(--foreground-secondary)]">High-Fit Ratio</span>
                <span className="font-bold text-emerald-600 dark:text-emerald-400">66.2%</span>
              </div>
              <div className="p-2 rounded-lg bg-[var(--surface-elevated)] border border-[var(--border-subtle)] flex items-center justify-between">
                <span className="text-[var(--foreground-secondary)]">Median Score</span>
                <span className="font-bold text-cyan-600 dark:text-cyan-400">74 / 100</span>
              </div>
            </div>
          </GlassCard>
        </motion.div>
      </div>

      {/* ─── Row 5: Top DM Roles & Monthly Won/Lost Trend ─────────────────── */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Top Performing Decision-Maker Roles */}
        <motion.div variants={itemVariants} className="lg:col-span-6">
          <GlassCard className="p-6 space-y-4 hover:shadow-lg transition-shadow duration-200">
            <div className="flex items-center justify-between border-b border-[var(--card-border)] pb-3">
              <h2 className="text-base font-bold text-[var(--foreground)] flex items-center gap-2">
                <Briefcase className="w-4 h-4 text-cyan-500" />
                <span>Top Decision-Maker Roles in HOT Leads</span>
              </h2>
              <span className="text-xs font-mono font-bold text-cyan-600 dark:text-cyan-400">Top 5 Titles</span>
            </div>

            <div className="space-y-2.5 pt-1">
              {topDMRoles.map((dm, idx) => (
                <div
                  key={dm.role}
                  className="flex items-center justify-between p-2.5 rounded-xl bg-[var(--surface-elevated)] border border-[var(--border-subtle)] hover:border-cyan-500/40 transition-colors"
                >
                  <div className="flex items-center gap-3">
                    <span className="w-5 h-5 rounded-md bg-cyan-500/15 text-cyan-600 dark:text-cyan-400 font-mono text-[11px] font-bold flex items-center justify-center shrink-0">
                      {idx + 1}
                    </span>
                    <div>
                      <div className="text-xs font-semibold text-[var(--foreground)] line-clamp-1">{dm.role}</div>
                      <div className="text-[11px] text-[var(--foreground-secondary)]">
                        {dm.count} verified contacts in active pipeline
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 font-mono">
                    <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-500/30">
                      {dm.hotShare} Match
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </GlassCard>
        </motion.div>

        {/* Monthly Won vs Lost Momentum */}
        <motion.div variants={itemVariants} className="lg:col-span-6">
          <GlassCard glow="emerald" className="p-6 space-y-4 hover:shadow-lg transition-shadow duration-200">
            <div className="flex items-center justify-between border-b border-[var(--card-border)] pb-3">
              <h2 className="text-base font-bold text-[var(--foreground)] flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-emerald-500" />
                <span>Monthly Closed Won vs Lost Trend</span>
              </h2>
              <div className="flex items-center gap-3 text-xs">
                <div className="flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
                  <span className="text-[var(--foreground-secondary)]">Closed Won</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-slate-400" />
                  <span className="text-[var(--foreground-secondary)]">Closed Lost</span>
                </div>
              </div>
            </div>

            <div className="h-56 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={monthlyWonLost} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--chart-grid)" vertical={false} opacity={0.6} />
                  <XAxis dataKey="month" stroke="var(--chart-text)" tick={{ fill: "var(--chart-text)" }} fontSize={11} />
                  <YAxis stroke="var(--chart-text)" tick={{ fill: "var(--chart-text)" }} fontSize={11} />
                  <Tooltip
                    cursor={{ fill: "rgba(16, 185, 129, 0.08)", radius: 6 }}
                    content={<CustomBarTooltip unit="deals" />}
                  />
                  <Bar dataKey="Won" fill="#10B981" radius={[6, 6, 0, 0]} isAnimationActive={true} animationDuration={1000} />
                  <Bar dataKey="Lost" fill="#94A3B8" radius={[6, 6, 0, 0]} isAnimationActive={true} animationDuration={1200} />
                </BarChart>
              </ResponsiveContainer>
            </div>

            <div className="p-2.5 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-between text-xs">
              <span className="text-emerald-800 dark:text-emerald-300 font-medium">Win/Loss Ratio Acceleration:</span>
              <span className="font-mono font-bold text-emerald-700 dark:text-emerald-300">2.7x (Jun) vs 1.5x (Jan)</span>
            </div>
          </GlassCard>
        </motion.div>
      </div>
    </motion.div>
  );
}
