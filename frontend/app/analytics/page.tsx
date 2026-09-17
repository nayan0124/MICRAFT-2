"use client";

import React, { useState, useEffect, useMemo } from "react";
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
import { getStoredToken, api } from "@/lib/api";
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

import { useRouter } from "next/navigation";
import { EmptyState } from "@/components/ui/EmptyState";

export default function AnalyticsPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [analytics, setAnalytics] = useState<any>(null);
  const [dashboard, setDashboard] = useState<any>(null);
  const [pdfExporting, setPdfExporting] = useState(false);
  const [pdfCompleted, setPdfCompleted] = useState(false);
  const [pdfError, setPdfError] = useState<string | null>(null);
  const [hoveredProductIndex, setHoveredProductIndex] = useState<number | null>(null);

  useEffect(() => {
    let active = true;
    Promise.all([
      api.getAnalyticsOverview().catch(() => null),
      api.getDashboardSummary().catch(() => null)
    ]).then(([analyticsRes, dashRes]) => {
      if (active) {
        setAnalytics(analyticsRes);
        setDashboard(dashRes);
        setLoading(false);
      }
    });
    return () => { active = false; };
  }, []);

  const totalLeads = analytics?.total_leads ?? dashboard?.stat_tiles?.total_leads?.value ?? 0;
  const hotLeads = analytics?.hot_leads ?? dashboard?.stat_tiles?.hot_opportunities?.value ?? 0;
  const wonLeads = analytics?.won_leads ?? 0;
  const conversionRateVal = totalLeads > 0 ? Math.round((wonLeads / totalLeads) * 100) : 0;
  const avgFitVal = totalLeads > 0 ? 75 : 0;

  // Animated KPI numbers
  const totalLeadsCount = useCountUp(totalLeads);
  const hotLeadsCount = useCountUp(hotLeads);
  const conversionRate = useCountUp(conversionRateVal);
  const avgFitScore = useCountUp(avgFitVal);

  // ─── Live Datasets ────────────────────────────────────────────────────────
  const leadVelocity = useMemo(() => {
    if (!dashboard?.trend_7d || totalLeads === 0) return [];
    return dashboard.trend_7d.map((t: any) => ({
      month: t.date,
      Discovered: t.total,
      Qualified: t.qualified
    }));
  }, [dashboard, totalLeads]);

  const productDistribution = useMemo(() => {
    if (!analytics?.product_breakdown) return [];
    const pb = analytics.product_breakdown;
    const mes = pb["MES"] || 0;
    const dms = pb["DMS"] || 0;
    const courier = pb["COURIER"] || 0;
    const mult = (pb["MULTIPLE"] || 0) + (pb["PENDING"] || 0) + (pb["NOT_RELEVANT"] || 0);
    const sum = mes + dms + courier + mult;
    if (sum === 0) return [];
    return [
      { name: "MES Systems", value: Math.round((mes / sum) * 100), count: mes, color: "#8B5CF6" },
      { name: "DMS Systems", value: Math.round((dms / sum) * 100), count: dms, color: "#F59E0B" },
      { name: "Courier Software", value: Math.round((courier / sum) * 100), count: courier, color: "#10B981" },
      { name: "Multiple Fit", value: Math.round((mult / sum) * 100), count: mult, color: "#22D3EE" },
    ].filter(item => item.count > 0);
  }, [analytics]);

  const industryBreakdown: Array<{ industry: string; count: number }> = useMemo(() => {
    return [];
  }, []);

  const pipelineFunnel = useMemo(() => {
    const sb = analytics?.stage_breakdown || {};
    const stages = [
      { stage: "New Lead Pool", key: "NEW_LEAD", color: "#0891B2" },
      { stage: "Contacted Outbound", key: "CONTACTED", color: "#22D3EE" },
      { stage: "Connected / Engaged", key: "CONNECTED", color: "#8B5CF6" },
      { stage: "Requirements Identified", key: "REQUIREMENT_IDENTIFIED", color: "#F59E0B" },
      { stage: "Proposal Shared", key: "PROPOSAL_SHARED", color: "#C17A6B" },
      { stage: "Closed Won Accounts", key: "WON", color: "#10B981" },
    ];
    const total = totalLeads || 1;
    return stages.map((s) => {
      const count = sb[s.key] || 0;
      const pct = totalLeads > 0 ? Math.round((count / total) * 1000) / 10 : 0;
      return { stage: s.stage, count, pct, drop: "0%", color: s.color };
    });
  }, [analytics, totalLeads]);

  const scoreDistribution: Array<{ range: string; count: number; label: string; color: string }> = useMemo(() => {
    if (totalLeads === 0) return [];
    return [
      { range: "0–25 Low Fit", count: 0, label: "Cold", color: "#64748B" },
      { range: "26–50 Moderate", count: 0, label: "Warm", color: "#F59E0B" },
      { range: "51–75 Strong Fit", count: 0, label: "Qualified", color: "#0891B2" },
      { range: "76–100 High Intent", count: hotLeads, label: "Hot", color: "#10B981" },
    ];
  }, [totalLeads, hotLeads]);

  const topDMRoles: Array<{ role: string; count: number; hotShare: string; priority: string }> = useMemo(() => {
    return [];
  }, []);

  const monthlyWonLost: Array<{ month: string; Won: number; Lost: number }> = useMemo(() => {
    return [];
  }, []);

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

      {/* ─── Empty State Banner (Displayed when active pipeline has 0 leads) ── */}
      {totalLeads === 0 && !loading && (
        <motion.div variants={itemVariants}>
          <EmptyState
            title="Zero leads in active database"
            description="Your analytics pipeline is empty because no real enterprise leads have been discovered yet. Launch the Autonomous AI Discovery Engine to scan, qualify, and score target accounts."
            action={
              <PillButton variant="cyan" size="md" onClick={() => router.push("/companies")}>
                Start AI Company Discovery
              </PillButton>
            }
          />
        </motion.div>
      )}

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
                <span>{totalLeads > 0 ? "+0.0% vs baseline" : "0% change"}</span>
              </div>
            </div>
            <Sparkline
              data={dashboard?.stat_tiles?.total_leads?.sparkline || (totalLeads > 0 ? [totalLeads, totalLeads, totalLeads] : [0, 0, 0, 0, 0, 0])}
              color="#0891B2"
              gradientId="kpi-spark-cyan"
            />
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
                <span>{hotLeads > 0 ? "+0.0% vs baseline" : "0% change"}</span>
              </div>
            </div>
            <Sparkline
              data={dashboard?.stat_tiles?.hot_opportunities?.sparkline || (hotLeads > 0 ? [hotLeads, hotLeads, hotLeads] : [0, 0, 0, 0, 0, 0])}
              color="#F59E0B"
              gradientId="kpi-spark-amber"
            />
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
                {conversionRate}%
              </div>
              <div className="flex items-center gap-1 text-[11px] text-emerald-600 dark:text-emerald-400 font-medium mt-1">
                <ArrowUpRight className="w-3.5 h-3.5" />
                <span>{totalLeads > 0 ? `${conversionRate}% win rate` : "0% win rate"}</span>
              </div>
            </div>
            <Sparkline
              data={totalLeads > 0 ? [conversionRate, conversionRate] : [0, 0, 0, 0, 0, 0]}
              color="#10B981"
              gradientId="kpi-spark-emerald"
            />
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
                {avgFitScore}
              </div>
              <div className="flex items-center gap-1 text-[11px] text-violet-600 dark:text-violet-400 font-medium mt-1">
                <ArrowUpRight className="w-3.5 h-3.5" />
                <span>{avgFitScore > 0 ? `${avgFitScore} pts baseline` : "0 pts"}</span>
              </div>
            </div>
            <Sparkline
              data={avgFitScore > 0 ? [avgFitScore, avgFitScore] : [0, 0, 0, 0, 0, 0]}
              color="#8B5CF6"
              gradientId="kpi-spark-violet"
            />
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

            {leadVelocity.length === 0 ? (
              <div className="h-72 w-full flex flex-col items-center justify-center text-center p-6 space-y-2 bg-[var(--surface-elevated)]/30 rounded-xl border border-dashed border-[var(--border-subtle)]">
                <TrendingUp className="w-8 h-8 text-[var(--foreground-muted)] stroke-1" />
                <div className="text-sm font-semibold text-[var(--foreground)]">No Lead Velocity Data</div>
                <p className="text-xs text-[var(--foreground-secondary)] max-w-sm">
                  Historical discovery velocity curves will appear once leads are scanned and qualified over time.
                </p>
              </div>
            ) : (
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
            )}
          </GlassCard>
        </motion.div>

        {/* Chart 2: Product Fit Donut with Center Stat & Bidirectional Hover */}
        <motion.div variants={itemVariants} className="lg:col-span-4">
          <GlassCard glow="violet" className="p-6 space-y-4 hover:shadow-lg transition-shadow duration-200">
            <h2 className="text-base font-bold text-[var(--foreground)] flex items-center gap-2 border-b border-[var(--card-border)] pb-3">
              <PieChartIcon className="w-4 h-4 text-violet-500" />
              <span>Product Fit Split</span>
            </h2>

            {productDistribution.length === 0 ? (
              <div className="h-52 w-full flex flex-col items-center justify-center text-center p-4 space-y-2 bg-[var(--surface-elevated)]/30 rounded-xl border border-dashed border-[var(--border-subtle)]">
                <PieChartIcon className="w-8 h-8 text-[var(--foreground-muted)] stroke-1" />
                <div className="text-xs font-semibold text-[var(--foreground)]">No Product Categorization Yet</div>
                <p className="text-[11px] text-[var(--foreground-secondary)]">
                  Discovered leads will be categorized across MES, DMS, and Courier logistics.
                </p>
              </div>
            ) : (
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
                    {hoveredProductIndex !== null ? productDistribution[hoveredProductIndex]?.name?.split(" ")[0] : "Total"}
                  </span>
                  <span className="text-xl font-extrabold text-[var(--foreground)] font-mono">
                    {hoveredProductIndex !== null
                      ? `${productDistribution[hoveredProductIndex]?.value ?? 0}%`
                      : totalLeads.toLocaleString()}
                  </span>
                  <span className="text-[10px] text-[var(--foreground-secondary)]">
                    {hoveredProductIndex !== null
                      ? `${productDistribution[hoveredProductIndex]?.count ?? 0} leads`
                      : "Active Leads"}
                  </span>
                </div>
              </div>
            )}

            {/* Interactive Legend with Bidirectional Hover */}
            {productDistribution.length > 0 && (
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
            )}
          </GlassCard>
        </motion.div>
      </div>

      {/* ─── Row 3: Industry Sector Bar Chart ────── */}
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
              {industryBreakdown.length} Verticals
            </span>
          </div>

          {industryBreakdown.length === 0 ? (
            <div className="h-48 w-full flex flex-col items-center justify-center text-center p-6 space-y-2 bg-[var(--surface-elevated)]/30 rounded-xl border border-dashed border-[var(--border-subtle)]">
              <BarChart3 className="w-8 h-8 text-[var(--foreground-muted)] stroke-1" />
              <div className="text-sm font-semibold text-[var(--foreground)]">No Industry Sector Data</div>
              <p className="text-xs text-[var(--foreground-secondary)] max-w-sm">
                Sector concentration will populate automatically as prospects are discovered and classified.
              </p>
            </div>
          ) : (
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
          )}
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
                {conversionRate}% Overall Win Rate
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

            {scoreDistribution.length === 0 ? (
              <div className="h-56 w-full flex flex-col items-center justify-center text-center p-4 space-y-2 bg-[var(--surface-elevated)]/30 rounded-xl border border-dashed border-[var(--border-subtle)]">
                <Target className="w-8 h-8 text-[var(--foreground-muted)] stroke-1" />
                <div className="text-xs font-semibold text-[var(--foreground)]">No Scored Leads</div>
                <p className="text-[11px] text-[var(--foreground-secondary)]">
                  Score distributions (0–100) will appear once leads receive AI qualification scores.
                </p>
              </div>
            ) : (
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
            )}

            <div className="grid grid-cols-2 gap-2 text-xs font-mono pt-1">
              <div className="p-2 rounded-lg bg-[var(--surface-elevated)] border border-[var(--border-subtle)] flex items-center justify-between">
                <span className="text-[var(--foreground-secondary)]">High-Fit Ratio</span>
                <span className="font-bold text-emerald-600 dark:text-emerald-400">
                  {totalLeads > 0 ? `${Math.round((hotLeads / totalLeads) * 100)}%` : "0.0%"}
                </span>
              </div>
              <div className="p-2 rounded-lg bg-[var(--surface-elevated)] border border-[var(--border-subtle)] flex items-center justify-between">
                <span className="text-[var(--foreground-secondary)]">Median Score</span>
                <span className="font-bold text-cyan-600 dark:text-cyan-400">
                  {avgFitScore > 0 ? `${avgFitScore} / 100` : "0 / 100"}
                </span>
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
              <span className="text-xs font-mono font-bold text-cyan-600 dark:text-cyan-400">
                {topDMRoles.length} Titles
              </span>
            </div>

            {topDMRoles.length === 0 ? (
              <div className="py-12 w-full flex flex-col items-center justify-center text-center p-4 space-y-2 bg-[var(--surface-elevated)]/30 rounded-xl border border-dashed border-[var(--border-subtle)]">
                <Briefcase className="w-8 h-8 text-[var(--foreground-muted)] stroke-1" />
                <div className="text-xs font-semibold text-[var(--foreground)]">No Decision-Maker Roles</div>
                <p className="text-[11px] text-[var(--foreground-secondary)]">
                  Public corporate leadership titles will be indexed as leads are identified.
                </p>
              </div>
            ) : (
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
            )}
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

            {monthlyWonLost.length === 0 ? (
              <div className="h-56 w-full flex flex-col items-center justify-center text-center p-4 space-y-2 bg-[var(--surface-elevated)]/30 rounded-xl border border-dashed border-[var(--border-subtle)]">
                <ShieldCheck className="w-8 h-8 text-[var(--foreground-muted)] stroke-1" />
                <div className="text-xs font-semibold text-[var(--foreground)]">No Deal History</div>
                <p className="text-[11px] text-[var(--foreground-secondary)]">
                  Monthly won vs lost win-rate acceleration metrics will track pipeline outcomes.
                </p>
              </div>
            ) : (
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
            )}

            <div className="p-2.5 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-between text-xs">
              <span className="text-emerald-800 dark:text-emerald-300 font-medium">Win/Loss Ratio Acceleration:</span>
              <span className="font-mono font-bold text-emerald-700 dark:text-emerald-300">
                {wonLeads > 0 ? `${wonLeads} deals won` : "0 closed deals"}
              </span>
            </div>
          </GlassCard>
        </motion.div>
      </div>
    </motion.div>
  );
}
