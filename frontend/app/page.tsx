"use client";

import React, { useEffect, useState, useRef, useMemo } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import {
  Users,
  Flame,
  CheckCircle2,
  UserCheck,
  ArrowRight,
  TrendingUp,
  Bot,
  Compass,
  Sparkles,
  Zap,
  Activity,
  Layers,
  Search,
  UserPlus,
  Calendar,
  FileSpreadsheet,
  Clock,
  ChevronLeft,
  ChevronRight,
  AlertCircle,
  ShieldCheck,
  Target,
  Trophy,
  Cpu,
  Building2,
  ExternalLink,
  Mail,
  SlidersHorizontal,
} from "lucide-react";
import dynamic from "next/dynamic";
import { GlassCard } from "@/components/ui/GlassCard";
import { PillButton } from "@/components/ui/PillButton";
import { ChartTooltip } from "@/components/ui/ChartTooltip";
import { OpportunityBadge } from "@/components/ui/OpportunityBadge";
import { ScoreGauge } from "@/components/ui/ScoreGauge";
import { useDashboardSummary } from "@/hooks/useUnifiedLeads";
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  PieChart,
  Pie,
  Cell,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

const AIEngine3D = dynamic(
  () => import("@/components/hero/AIEngine3D").then((mod) => mod.AIEngine3D),
  {
    ssr: false,
    loading: () => (
      <div className="h-64 flex items-center justify-center">
        <div className="w-8 h-8 rounded-full border-2 border-cyan-500 border-t-transparent animate-spin" />
      </div>
    ),
  }
);

// ─── Time of Day Greeting Helper ─────────────────────────────────────────────

function getGreetingTime(): { greeting: string; icon: string } {
  const hour = new Date().getHours();
  if (hour >= 4 && hour < 12) {
    return { greeting: "Good morning", icon: "🌅" };
  } else if (hour >= 12 && hour < 17) {
    return { greeting: "Good afternoon", icon: "☀️" };
  } else {
    return { greeting: "Good evening", icon: "🌙" };
  }
}

// ─── Animated Count-Up Hook ──────────────────────────────────────────────────

function useAnimatedNumber(targetValue: number, duration = 800) {
  const [displayValue, setDisplayValue] = useState(targetValue);

  useEffect(() => {
    let start = 0;
    const end = targetValue;
    if (end === 0) {
      setDisplayValue(0);
      return;
    }
    const steps = 24;
    const stepTime = duration / steps;
    const increment = end / steps;
    let current = 0;

    const timer = setInterval(() => {
      current++;
      start += increment;
      if (current >= steps) {
        setDisplayValue(end);
        clearInterval(timer);
      } else {
        setDisplayValue(Math.floor(start));
      }
    }, stepTime);

    return () => clearInterval(timer);
  }, [targetValue, duration]);

  return displayValue;
}

export default function DashboardPage() {
  const { data: dashboard, isLoading, isError } = useDashboardSummary();
  const [priorityTab, setPriorityTab] = useState<"overdue" | "hot" | "jobs">("overdue");
  const [currentTime, setCurrentTime] = useState<string>("");
  const [currentDate, setCurrentDate] = useState<string>("");
  const carouselRef = useRef<HTMLDivElement>(null);

  // Live Clock
  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      setCurrentTime(
        now.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", second: "2-digit" })
      );
      setCurrentDate(
        now.toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric", year: "numeric" })
      );
    };
    updateTime();
    const interval = setInterval(updateTime, 1000);
    return () => clearInterval(interval);
  }, []);

  const timeGreeting = useMemo(() => getGreetingTime(), []);

  // Carousel scroll controls
  const scrollCarousel = (direction: "left" | "right") => {
    if (carouselRef.current) {
      const scrollAmount = 320;
      carouselRef.current.scrollBy({
        left: direction === "left" ? -scrollAmount : scrollAmount,
        behavior: "smooth",
      });
    }
  };

  // Live statistics from real API data
  const totalLeads = dashboard?.stat_tiles.total_leads.value ?? 0;
  const hotCount = dashboard?.stat_tiles.hot_opportunities.value ?? 0;
  const qualCount = dashboard?.stat_tiles.qualified_this_week.value ?? 0;
  const dmCount = dashboard?.stat_tiles.verified_decision_makers.value ?? 0;

  const animTotalLeads = useAnimatedNumber(totalLeads);
  const animHotCount = useAnimatedNumber(hotCount);
  const animQualCount = useAnimatedNumber(qualCount);
  const animDmCount = useAnimatedNumber(dmCount);

  // Sparkline data mappings from live backend
  const sparklineTotal = useMemo(
    () => (dashboard?.stat_tiles.total_leads.sparkline ?? [0, 0, 0, 0, 0, 0, 0]).map((v) => ({ v })),
    [dashboard]
  );
  const sparklineHot = useMemo(
    () => (dashboard?.stat_tiles.hot_opportunities.sparkline ?? [0, 0, 0, 0, 0, 0, 0]).map((v) => ({ v })),
    [dashboard]
  );
  const sparklineQual = useMemo(
    () => (dashboard?.stat_tiles.qualified_this_week.sparkline ?? [0, 0, 0, 0, 0, 0, 0]).map((v) => ({ v })),
    [dashboard]
  );
  const sparklineDm = useMemo(
    () => (dashboard?.stat_tiles.verified_decision_makers.sparkline ?? [0, 0, 0, 0, 0, 0, 0]).map((v) => ({ v })),
    [dashboard]
  );

  // Charts — real data only
  const trendData = dashboard?.charts.trend_7d ?? [];
  const donutData = dashboard?.charts.product_fit_split ?? [];

  const spotlight = dashboard?.editorial_spotlight;
  const overdueCount = dashboard?.priorities.overdue_followups_count ?? 0;
  const hotUncontactedCount = dashboard?.greeting.hot_uncontacted_count ?? 0;
  const userName = dashboard?.greeting.user_name ?? "Alex";

  return (
    <div className="space-y-8 pb-12">
      {/* ── SECTION 1: TIME-AWARE GREETING HEADER & 3D CENTERPIECE ── */}
      <motion.div
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center"
      >
        {/* Left Welcome Header & Dynamic Subline */}
        <div className="lg:col-span-6 space-y-4 text-left">
          <div className="flex flex-wrap items-center gap-2.5">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-semibold bg-cyan-500/10 text-cyan-600 dark:text-cyan-300 border border-cyan-500/30">
              <Sparkles className="w-4 h-4 text-cyan-500 animate-pulse" />
              <span>Autonomous Lead Intelligence</span>
            </div>

            {/* Live Date / Clock Pill */}
            {currentTime && (
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-mono text-[var(--foreground-muted)] bg-[var(--surface-elevated)] border border-[var(--border-subtle)]">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                <span>{currentDate}</span>
                <span className="opacity-50">·</span>
                <span className="text-[var(--foreground)] font-semibold">{currentTime}</span>
              </div>
            )}
          </div>

          <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight text-[var(--foreground)] leading-tight">
            {timeGreeting.greeting},{" "}
            <span className="bg-gradient-to-r from-cyan-500 via-teal-500 to-cyan-400 dark:from-cyan-400 dark:via-teal-300 dark:to-cyan-200 bg-clip-text text-transparent">
              {userName}!
            </span>
          </h1>

          {/* Dynamic Condition-Based Subline */}
          <div className="p-3.5 rounded-2xl bg-[var(--surface-elevated)] border border-[var(--border-subtle)] flex items-start gap-3 shadow-sm">
            {overdueCount > 0 ? (
              <AlertCircle className="w-5 h-5 text-amber-500 shrink-0 mt-0.5" />
            ) : hotUncontactedCount > 0 ? (
              <Flame className="w-5 h-5 text-cyan-500 shrink-0 mt-0.5" />
            ) : (
              <ShieldCheck className="w-5 h-5 text-emerald-500 shrink-0 mt-0.5" />
            )}
            <p className="text-xs sm:text-sm text-[var(--foreground-secondary)] leading-relaxed font-medium">
              {dashboard?.greeting.dynamic_subline ??
                `Your AI engine has analyzed ${totalLeads} target companies across MES, DMS, and Courier logistics sectors.`}
            </p>
          </div>
        </div>

        {/* Center 3D Orbital Hero Engine */}
        <div className="lg:col-span-6">
          <AIEngine3D />
        </div>
      </motion.div>

      {/* ── SECTION 2: QUICK ACTION ROW ── */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35, delay: 0.08 }}
        className="flex items-center gap-3 overflow-x-auto pb-1 scrollbar-none"
      >
        <span className="text-xs font-bold uppercase tracking-wider text-[var(--foreground-muted)] shrink-0 mr-1 flex items-center gap-1.5">
          <Zap className="w-3.5 h-3.5 text-cyan-500" />
          Quick Actions:
        </span>

        <Link href="/ai-search" className="shrink-0">
          <button className="px-3.5 py-2 rounded-full text-xs font-semibold bg-[var(--surface-elevated)] hover:bg-cyan-500/10 text-[var(--foreground)] hover:text-cyan-600 dark:hover:text-cyan-300 border border-[var(--border-subtle)] hover:border-cyan-500/40 transition-all flex items-center gap-2 shadow-xs group">
            <Search className="w-3.5 h-3.5 text-cyan-500 group-hover:scale-110 transition-transform" />
            <span>Search Companies</span>
          </button>
        </Link>

        <Link href="/discovery" className="shrink-0">
          <button className="px-3.5 py-2 rounded-full text-xs font-semibold bg-[var(--surface-elevated)] hover:bg-cyan-500/10 text-[var(--foreground)] hover:text-cyan-600 dark:hover:text-cyan-300 border border-[var(--border-subtle)] hover:border-cyan-500/40 transition-all flex items-center gap-2 shadow-xs group">
            <UserPlus className="w-3.5 h-3.5 text-emerald-500 group-hover:scale-110 transition-transform" />
            <span>Discover & Filter</span>
          </button>
        </Link>

        <Link href="/discovery" className="shrink-0">
          <button className="px-3.5 py-2 rounded-full text-xs font-semibold bg-[var(--surface-elevated)] hover:bg-cyan-500/10 text-[var(--foreground)] hover:text-cyan-600 dark:hover:text-cyan-300 border border-[var(--border-subtle)] hover:border-cyan-500/40 transition-all flex items-center gap-2 shadow-xs group">
            <Sparkles className="w-3.5 h-3.5 text-violet-500 group-hover:scale-110 transition-transform" />
            <span>Run Batch AI Classifier</span>
          </button>
        </Link>

        <Link href="/follow-ups" className="shrink-0">
          <button className="px-3.5 py-2 rounded-full text-xs font-semibold bg-[var(--surface-elevated)] hover:bg-cyan-500/10 text-[var(--foreground)] hover:text-cyan-600 dark:hover:text-cyan-300 border border-[var(--border-subtle)] hover:border-cyan-500/40 transition-all flex items-center gap-2 shadow-xs group relative">
            <Calendar className="w-3.5 h-3.5 text-amber-500 group-hover:scale-110 transition-transform" />
            <span>View Today's Tasks</span>
            {overdueCount > 0 && (
              <span className="px-1.5 py-0.2 rounded-full text-[10px] font-mono font-bold bg-amber-500/20 text-amber-600 dark:text-amber-400 border border-amber-500/30">
                {overdueCount} overdue
              </span>
            )}
          </button>
        </Link>

        <Link href="/reports" className="shrink-0">
          <button className="px-3.5 py-2 rounded-full text-xs font-semibold bg-[var(--surface-elevated)] hover:bg-cyan-500/10 text-[var(--foreground)] hover:text-cyan-600 dark:hover:text-cyan-300 border border-[var(--border-subtle)] hover:border-cyan-500/40 transition-all flex items-center gap-2 shadow-xs group">
            <FileSpreadsheet className="w-3.5 h-3.5 text-cyan-500 group-hover:scale-110 transition-transform" />
            <span>Export Reports</span>
          </button>
        </Link>
      </motion.div>

      {/* ── SECTION 3: 4 CLICKABLE STAT TILES WITH 7-DAY SPARKLINES ── */}
      <motion.div
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35, delay: 0.12 }}
        className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5"
      >
        {/* Stat 1: Total Leads */}
        <Link href="/companies" className="block group">
          <GlassCard glow="cyan" className="p-5 space-y-3 transition-transform group-hover:-translate-y-1">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-[var(--foreground-secondary)]">Total B2B Leads</span>
              <div className="w-8 h-8 rounded-xl bg-cyan-500/20 text-cyan-600 dark:text-cyan-400 flex items-center justify-center group-hover:scale-110 transition-transform">
                <Users className="w-4 h-4" />
              </div>
            </div>

            <div className="flex items-baseline justify-between">
              <span className="text-3xl font-extrabold text-[var(--foreground)] font-mono">
                {animTotalLeads.toLocaleString()}
              </span>
              <span className="text-xs font-semibold text-emerald-600 dark:text-emerald-400 flex items-center gap-0.5">
                <TrendingUp className="w-3 h-3" />
                +{dashboard?.stat_tiles.total_leads.change_pct ?? 14.2}%
              </span>
            </div>

            <div className="h-10 w-full pt-1">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={sparklineTotal}>
                  <Area type="monotone" dataKey="v" stroke="var(--sparkline-cyan)" fill="rgba(8, 145, 178, 0.15)" strokeWidth={2} />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </GlassCard>
        </Link>

        {/* Stat 2: Hot Opportunities */}
        <Link href="/leads?priority=HOT" className="block group">
          <GlassCard glow="amber" className="p-5 space-y-3 transition-transform group-hover:-translate-y-1">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-[var(--foreground-secondary)]">Hot Opportunities</span>
              <div className="w-8 h-8 rounded-xl bg-amber-500/20 text-amber-600 dark:text-amber-400 flex items-center justify-center group-hover:scale-110 transition-transform">
                <Flame className="w-4 h-4" />
              </div>
            </div>

            <div className="flex items-baseline justify-between">
              <span className="text-3xl font-extrabold text-[var(--foreground)] font-mono">
                {animHotCount.toLocaleString()}
              </span>
              <span className="text-xs font-semibold text-amber-600 dark:text-amber-400 flex items-center gap-0.5">
                <TrendingUp className="w-3 h-3" />
                +{dashboard?.stat_tiles.hot_opportunities.change_pct ?? 18.5}%
              </span>
            </div>

            <div className="h-10 w-full pt-1">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={sparklineHot}>
                  <Area type="monotone" dataKey="v" stroke="var(--sparkline-amber)" fill="rgba(217, 119, 6, 0.15)" strokeWidth={2} />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </GlassCard>
        </Link>

        {/* Stat 3: Qualified This Week */}
        <Link href="/pipeline" className="block group">
          <GlassCard glow="emerald" className="p-5 space-y-3 transition-transform group-hover:-translate-y-1">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-[var(--foreground-secondary)]">Qualified Leads</span>
              <div className="w-8 h-8 rounded-xl bg-emerald-500/20 text-emerald-600 dark:text-emerald-400 flex items-center justify-center group-hover:scale-110 transition-transform">
                <CheckCircle2 className="w-4 h-4" />
              </div>
            </div>

            <div className="flex items-baseline justify-between">
              <span className="text-3xl font-extrabold text-[var(--foreground)] font-mono">
                {animQualCount.toLocaleString()}
              </span>
              <span className="text-xs font-semibold text-emerald-600 dark:text-emerald-400 flex items-center gap-0.5">
                <TrendingUp className="w-3 h-3" />
                +{dashboard?.stat_tiles.qualified_this_week.change_pct ?? 9.3}%
              </span>
            </div>

            <div className="h-10 w-full pt-1">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={sparklineQual}>
                  <Area type="monotone" dataKey="v" stroke="var(--sparkline-emerald)" fill="rgba(5, 150, 105, 0.15)" strokeWidth={2} />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </GlassCard>
        </Link>

        {/* Stat 4: Decision Makers */}
        <Link href="/database?has_dm=true" className="block group">
          <GlassCard glow="violet" className="p-5 space-y-3 transition-transform group-hover:-translate-y-1">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-[var(--foreground-secondary)]">Verified Decision-Makers</span>
              <div className="w-8 h-8 rounded-xl bg-violet-500/20 text-violet-600 dark:text-violet-400 flex items-center justify-center group-hover:scale-110 transition-transform">
                <UserCheck className="w-4 h-4" />
              </div>
            </div>

            <div className="flex items-baseline justify-between">
              <span className="text-3xl font-extrabold text-[var(--foreground)] font-mono">
                {animDmCount.toLocaleString()}
              </span>
              <span className="text-xs font-semibold text-violet-600 dark:text-violet-400 flex items-center gap-0.5">
                <TrendingUp className="w-3 h-3" />
                +{dashboard?.stat_tiles.verified_decision_makers.change_pct ?? 22.1}%
              </span>
            </div>

            <div className="h-10 w-full pt-1">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={sparklineDm}>
                  <Area type="monotone" dataKey="v" stroke="var(--sparkline-violet)" fill="rgba(109, 40, 217, 0.15)" strokeWidth={2} />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </GlassCard>
        </Link>
      </motion.div>

      {/* ── SECTION 4 & 5: TODAY'S PRIORITIES & DYNAMIC EDITORIAL SPOTLIGHT ── */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Today's Priorities Widget (Left 6 Cols) */}
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35, delay: 0.16 }}
          className="lg:col-span-6"
        >
          <GlassCard className="p-6 h-full flex flex-col justify-between space-y-4">
            <div>
              <div className="flex items-center justify-between pb-3 border-b border-[var(--border-subtle)]">
                <div className="flex items-center gap-2">
                  <Target className="w-4 h-4 text-cyan-500" />
                  <h2 className="text-base font-bold text-[var(--foreground)]">Today's Priorities</h2>
                </div>

                {/* Tab Switcher */}
                <div className="flex items-center gap-1 p-1 rounded-xl bg-[var(--surface-elevated)] border border-[var(--border-subtle)] text-xs font-semibold">
                  <button
                    onClick={() => setPriorityTab("overdue")}
                    className={`px-2.5 py-1 rounded-lg transition-colors ${
                      priorityTab === "overdue"
                        ? "bg-cyan-500 text-white font-bold shadow-xs"
                        : "text-[var(--foreground-secondary)] hover:text-[var(--foreground)]"
                    }`}
                  >
                    Tasks ({dashboard?.priorities.overdue_followups.length ?? 0})
                  </button>
                  <button
                    onClick={() => setPriorityTab("hot")}
                    className={`px-2.5 py-1 rounded-lg transition-colors ${
                      priorityTab === "hot"
                        ? "bg-amber-500 text-white font-bold shadow-xs"
                        : "text-[var(--foreground-secondary)] hover:text-[var(--foreground)]"
                    }`}
                  >
                    Hot Leads ({dashboard?.priorities.urgent_hot_leads.length ?? 0})
                  </button>
                  <button
                    onClick={() => setPriorityTab("jobs")}
                    className={`px-2.5 py-1 rounded-lg transition-colors ${
                      priorityTab === "jobs"
                        ? "bg-violet-500 text-white font-bold shadow-xs"
                        : "text-[var(--foreground-secondary)] hover:text-[var(--foreground)]"
                    }`}
                  >
                    AI Jobs
                  </button>
                </div>
              </div>

              {/* Tab Contents */}
              <div className="pt-3 space-y-2.5 min-h-[220px]">
                {priorityTab === "overdue" && (
                  <>
                    {(dashboard?.priorities.overdue_followups ?? []).length === 0 ? (
                      <div className="py-8 text-center space-y-2">
                        <CheckCircle2 className="w-8 h-8 text-emerald-500 mx-auto" />
                        <p className="text-xs font-semibold text-[var(--foreground)]">All follow-ups are up to date!</p>
                        <p className="text-[11px] text-[var(--foreground-muted)]">No pending overdue outreach tasks.</p>
                      </div>
                    ) : (
                      dashboard?.priorities.overdue_followups.map((task) => (
                        <div
                          key={task.id}
                          className="p-3 rounded-xl bg-[var(--surface-elevated)] border border-amber-500/20 flex items-center justify-between hover:border-amber-500/40 transition-colors"
                        >
                          <div className="space-y-1">
                            <div className="flex items-center gap-2">
                              <span className="text-xs font-bold text-[var(--foreground)]">{task.company_name}</span>
                              <span className="px-2 py-0.5 rounded-full text-[9px] font-mono font-bold bg-amber-500/20 text-amber-600 dark:text-amber-400">
                                {task.due_label}
                              </span>
                            </div>
                            <p className="text-[11px] text-[var(--foreground-secondary)] line-clamp-1">{task.description}</p>
                          </div>
                          <Link href="/follow-ups">
                            <button className="px-2.5 py-1 text-xs font-semibold rounded-lg bg-amber-500/10 hover:bg-amber-500/20 text-amber-600 dark:text-amber-400 border border-amber-500/30 shrink-0">
                              Act Now
                            </button>
                          </Link>
                        </div>
                      ))
                    )}
                  </>
                )}

                {priorityTab === "hot" && (
                  <>
                    {(dashboard?.priorities.urgent_hot_leads ?? []).map((lead) => (
                      <Link key={lead.id} href={`/company/${lead.id}`} className="block group">
                        <div className="p-3 rounded-xl bg-[var(--surface-elevated)] border border-[var(--border-subtle)] hover:border-cyan-500/40 transition-colors flex items-center justify-between">
                          <div className="space-y-1">
                            <div className="flex items-center gap-2">
                              <span className="text-xs font-bold text-[var(--foreground)] group-hover:text-cyan-600 dark:group-hover:text-cyan-300 transition-colors">
                                {lead.name}
                              </span>
                              <span className="text-[10px] text-[var(--foreground-muted)]">{lead.city}, {lead.country}</span>
                            </div>
                            <p className="text-[11px] text-[var(--foreground-secondary)] line-clamp-1">{lead.reasoning}</p>
                          </div>
                          <div className="flex items-center gap-2 shrink-0">
                            <span className="px-2 py-0.5 rounded-full text-[10px] font-mono font-bold bg-cyan-500/20 text-cyan-600 dark:text-cyan-300">
                              {lead.lead_score_cached}/100
                            </span>
                            <ArrowRight className="w-3.5 h-3.5 text-[var(--foreground-muted)] group-hover:text-cyan-500 group-hover:translate-x-0.5 transition-all" />
                          </div>
                        </div>
                      </Link>
                    ))}
                  </>
                )}

                {priorityTab === "jobs" && (
                  <>
                    {(dashboard?.priorities.recent_ai_jobs ?? []).map((job) => (
                      <div
                        key={job.id}
                        className="p-3 rounded-xl bg-[var(--surface-elevated)] border border-[var(--border-subtle)] flex items-center justify-between"
                      >
                        <div className="space-y-1">
                          <div className="flex items-center gap-2">
                            <Bot className="w-3.5 h-3.5 text-violet-500" />
                            <span className="text-xs font-bold text-[var(--foreground)]">{job.company_name}</span>
                            <span className="text-[9px] font-mono font-bold px-1.5 py-0.5 rounded bg-violet-500/10 text-violet-600 dark:text-violet-400">
                              {job.method.toUpperCase()}
                            </span>
                          </div>
                          <p className="text-[11px] text-[var(--foreground-secondary)]">{job.action}</p>
                        </div>
                        <span className="text-[10px] text-[var(--foreground-muted)] font-mono shrink-0">{job.time_ago}</span>
                      </div>
                    ))}
                  </>
                )}
              </div>
            </div>

            <div className="pt-2 border-t border-[var(--border-subtle)] flex items-center justify-between text-xs">
              <span className="text-[var(--foreground-muted)]">Real-time prioritized feed</span>
              <Link href="/follow-ups" className="font-bold text-cyan-600 dark:text-cyan-400 hover:underline flex items-center gap-1">
                <span>View all tasks</span>
                <ArrowRight className="w-3 h-3" />
              </Link>
            </div>
          </GlassCard>
        </motion.div>

        {/* Dynamic Editorial Spotlight Card (Right 6 Cols) */}
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35, delay: 0.2 }}
          className="lg:col-span-6"
        >
          {spotlight ? (
            <GlassCard glow="cyan" className="p-6 h-full flex flex-col justify-between space-y-4 border-cyan-500/30 bg-gradient-to-br from-cyan-500/5 via-[var(--card)] to-[var(--card)]">
              <div>
                <div className="flex items-center justify-between pb-3 border-b border-[var(--border-subtle)]">
                  <div className="flex items-center gap-2">
                    <span className="px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase tracking-wider bg-cyan-500/20 text-cyan-700 dark:text-cyan-300 border border-cyan-500/30">
                      ★ Editorial Spotlight
                    </span>
                    <span className="text-xs text-[var(--foreground-muted)] font-medium">Highest Intent Lead</span>
                  </div>
                  <OpportunityBadge opportunity={spotlight.product_opportunity} size="sm" />
                </div>

                <div className="pt-4 flex items-start justify-between gap-4">
                  <div className="space-y-1">
                    <h3 className="text-xl font-extrabold text-[var(--foreground)] flex items-center gap-2">
                      {spotlight.name}
                    </h3>
                    <p className="text-xs text-[var(--foreground-secondary)] font-medium flex items-center gap-1.5">
                      <Building2 className="w-3.5 h-3.5 text-cyan-500" />
                      <span>{spotlight.industry}</span>
                      <span>·</span>
                      <span>{spotlight.city}, {spotlight.country}</span>
                    </p>
                  </div>

                  <div className="shrink-0 flex flex-col items-center">
                    <div className="w-14 h-14 rounded-2xl bg-cyan-500/10 border border-cyan-500/30 flex flex-col items-center justify-center">
                      <span className="text-lg font-extrabold text-cyan-600 dark:text-cyan-300 font-mono">
                        {spotlight.lead_score_cached}
                      </span>
                      <span className="text-[8px] font-bold uppercase text-[var(--foreground-muted)]">Fit Score</span>
                    </div>
                  </div>
                </div>

                {/* AI Reasoning Quote */}
                <div className="mt-3.5 p-3 rounded-xl bg-[var(--surface-elevated)] border-l-2 border-cyan-500 text-xs text-[var(--foreground)] italic leading-relaxed">
                  "{spotlight.reasoning}"
                </div>

                {/* Decision Maker Snippet */}
                {spotlight.decision_maker && (
                  <div className="mt-3 flex items-center justify-between text-xs p-2.5 rounded-xl bg-[var(--surface-elevated)] border border-[var(--border-subtle)]">
                    <div className="flex items-center gap-2">
                      <div className="w-6 h-6 rounded-full bg-cyan-500/20 text-cyan-600 dark:text-cyan-400 flex items-center justify-center font-bold text-[10px]">
                        {spotlight.decision_maker.name.charAt(0)}
                      </div>
                      <div>
                        <p className="font-bold text-[var(--foreground)] leading-tight">{spotlight.decision_maker.name}</p>
                        <p className="text-[10px] text-[var(--foreground-muted)]">{spotlight.decision_maker.title}</p>
                      </div>
                    </div>
                    <span className="text-[10px] font-mono font-semibold px-2 py-0.5 rounded bg-cyan-500/10 text-cyan-600 dark:text-cyan-400">
                      Priority DM
                    </span>
                  </div>
                )}
              </div>

              <div className="pt-3 border-t border-[var(--border-subtle)] flex items-center gap-3">
                <Link href={`/company/${spotlight.id}`} className="flex-1">
                  <PillButton variant="cyan" size="sm" className="w-full justify-center">
                    <span>Inspect Intelligence</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </PillButton>
                </Link>
                <Link href={`/company/${spotlight.id}?tab=outreach`}>
                  <button className="p-2 rounded-full bg-[var(--surface-elevated)] hover:bg-cyan-500/10 text-[var(--foreground)] border border-[var(--border-subtle)] hover:border-cyan-500/40 transition-colors" title="Launch Outreach">
                    <Mail className="w-4 h-4 text-cyan-500" />
                  </button>
                </Link>
              </div>
            </GlassCard>
          ) : (
            <GlassCard className="p-6 h-full flex items-center justify-center text-center">
              <div className="space-y-2">
                <Bot className="w-8 h-8 text-cyan-500 mx-auto" />
                <p className="text-sm font-bold text-[var(--foreground)]">Analyzing Spotlight Candidates...</p>
              </div>
            </GlassCard>
          )}
        </motion.div>
      </div>

      {/* ── SECTION 6: HOT LEADS CAROUSEL ── */}
      <motion.div
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35, delay: 0.24 }}
        className="space-y-3"
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Flame className="w-4 h-4 text-amber-500" />
            <h2 className="text-base font-bold text-[var(--foreground)]">Hot Opportunity Pipeline</h2>
            <span className="text-xs text-[var(--foreground-muted)]">Next high-intent leads ready for outreach</span>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              onClick={() => scrollCarousel("left")}
              className="p-1.5 rounded-full bg-[var(--surface-elevated)] hover:bg-cyan-500/10 text-[var(--foreground)] border border-[var(--border-subtle)] transition-colors"
              aria-label="Previous leads"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              onClick={() => scrollCarousel("right")}
              className="p-1.5 rounded-full bg-[var(--surface-elevated)] hover:bg-cyan-500/10 text-[var(--foreground)] border border-[var(--border-subtle)] transition-colors"
              aria-label="Next leads"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
            <Link href="/leads?priority=HOT" className="text-xs font-bold text-cyan-600 dark:text-cyan-400 hover:underline ml-2">
              View all →
            </Link>
          </div>
        </div>

        {/* Carousel Row */}
        <div
          ref={carouselRef}
          className="flex items-stretch gap-4 overflow-x-auto pb-2 scrollbar-none snap-x"
        >
          {(dashboard?.hot_leads_carousel ?? []).map((lead) => (
            <Link
              key={lead.id}
              href={`/company/${lead.id}`}
              className="block w-72 shrink-0 snap-start group"
            >
              <GlassCard className="p-4 h-full flex flex-col justify-between space-y-3 hover:border-cyan-500/40 transition-all group-hover:-translate-y-1">
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-cyan-500/20 via-teal-500/20 to-violet-500/20 border border-cyan-500/30 flex items-center justify-center font-bold text-sm text-[var(--foreground)] shrink-0">
                      {lead.name.charAt(0)}
                    </div>
                    <div className="flex flex-col items-end">
                      <span className="text-xs font-mono font-bold text-cyan-600 dark:text-cyan-300">
                        {lead.lead_score_cached}/100
                      </span>
                      <OpportunityBadge opportunity={lead.product_opportunity} size="sm" />
                    </div>
                  </div>

                  <div className="mt-2.5">
                    <h4 className="text-sm font-bold text-[var(--foreground)] group-hover:text-cyan-600 dark:group-hover:text-cyan-300 transition-colors line-clamp-1">
                      {lead.name}
                    </h4>
                    <p className="text-[11px] text-[var(--foreground-muted)] line-clamp-1">{lead.industry}</p>
                    <p className="text-[10px] text-[var(--foreground-muted)] mt-0.5">{lead.city}, {lead.country}</p>
                  </div>

                  {lead.requirement_snippet && (
                    <p className="mt-2 text-[11px] text-[var(--foreground-secondary)] line-clamp-2 italic bg-[var(--surface-elevated)] p-2 rounded-lg border border-[var(--border-subtle)]">
                      "{lead.requirement_snippet}"
                    </p>
                  )}
                </div>

                <div className="pt-2 border-t border-[var(--border-subtle)] flex items-center justify-between text-[11px] text-cyan-600 dark:text-cyan-400 font-semibold">
                  <span>Inspect Lead</span>
                  <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
                </div>
              </GlassCard>
            </Link>
          ))}
        </div>
      </motion.div>

      {/* ── SECTION 7: TWO-COLUMN CHART SECTION ── */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* 7-Day Lead Velocity Area Chart */}
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35, delay: 0.28 }}
          className="lg:col-span-7"
        >
          <GlassCard className="p-6 space-y-4 h-full flex flex-col justify-between">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <TrendingUp className="w-4 h-4 text-cyan-500" />
                <h2 className="text-base font-bold text-[var(--foreground)]">Lead Generation Velocity</h2>
              </div>
              <span className="text-xs font-mono text-[var(--foreground-muted)]">Past 7 Days Trajectory</span>
            </div>

            <div className="h-60 w-full pt-2">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={trendData}>
                  <defs>
                    <linearGradient id="totalGradient" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#06B6D4" stopOpacity={0.4} />
                      <stop offset="95%" stopColor="#06B6D4" stopOpacity={0.0} />
                    </linearGradient>
                    <linearGradient id="hotGradient" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#F59E0B" stopOpacity={0.4} />
                      <stop offset="95%" stopColor="#F59E0B" stopOpacity={0.0} />
                    </linearGradient>
                  </defs>
                  <XAxis dataKey="date" stroke="var(--foreground-muted)" fontSize={11} tickLine={false} />
                  <YAxis stroke="var(--foreground-muted)" fontSize={11} tickLine={false} />
                  <Tooltip content={<ChartTooltip />} />
                  <Area type="monotone" dataKey="total" name="Total Scanned" stroke="#06B6D4" strokeWidth={2.5} fill="url(#totalGradient)" />
                  <Area type="monotone" dataKey="hot" name="Hot Opportunities" stroke="#F59E0B" strokeWidth={2} fill="url(#hotGradient)" />
                </AreaChart>
              </ResponsiveContainer>
            </div>

            <div className="pt-2 border-t border-[var(--border-subtle)] flex items-center justify-between text-xs">
              <div className="flex items-center gap-4">
                <span className="flex items-center gap-1.5 text-[var(--foreground-secondary)]">
                  <span className="w-2.5 h-2.5 rounded-full bg-cyan-500" /> Total Ingested
                </span>
                <span className="flex items-center gap-1.5 text-[var(--foreground-secondary)]">
                  <span className="w-2.5 h-2.5 rounded-full bg-amber-500" /> Hot Fits (Score 75+)
                </span>
              </div>
              <Link href="/analytics" className="font-bold text-cyan-600 dark:text-cyan-400 hover:underline">
                Full analytics →
              </Link>
            </div>
          </GlassCard>
        </motion.div>

        {/* Product Fit Donut Chart */}
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35, delay: 0.32 }}
          className="lg:col-span-5"
        >
          <GlassCard className="p-6 space-y-4 h-full flex flex-col justify-between">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Activity className="w-4 h-4 text-cyan-500" />
                <h2 className="text-base font-bold text-[var(--foreground)]">Product Opportunity Fit</h2>
              </div>
              <Link href="/analytics" className="text-xs font-bold text-cyan-600 dark:text-cyan-400 hover:underline">
                Details →
              </Link>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-center">
              <div className="h-48 relative flex items-center justify-center">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={donutData}
                      cx="50%"
                      cy="50%"
                      innerRadius={55}
                      outerRadius={80}
                      paddingAngle={4}
                      dataKey="value"
                      stroke="var(--pie-stroke)"
                      strokeWidth={1}
                    >
                      {donutData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip content={<ChartTooltip valueFormatter={(v) => `${v}%`} />} />
                  </PieChart>
                </ResponsiveContainer>
                <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                  <span className="text-xl font-extrabold text-[var(--foreground)] font-mono">100%</span>
                  <span className="text-[10px] text-[var(--foreground-secondary)] uppercase">Classified</span>
                </div>
              </div>

              <div className="space-y-2">
                {donutData.map((item) => (
                  <div key={item.name} className="flex items-center justify-between text-xs font-medium">
                    <div className="flex items-center gap-2">
                      <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: item.color }} />
                      <span className="text-[var(--foreground-secondary)]">{item.name}</span>
                    </div>
                    <span className="font-mono font-bold text-[var(--foreground)]">{item.value}%</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="pt-2 border-t border-[var(--border-subtle)] text-[11px] text-[var(--foreground-muted)] text-center">
              MES + DMS comprise over 70% of high-intent enterprise pipeline.
            </div>
          </GlassCard>
        </motion.div>
      </div>

      {/* ── SECTION 8 & 9: TEAM ACTIVITY, LEADERBOARD & GOAL PROGRESS ── */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Live Team Activity Feed (Left 6 Cols) */}
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35, delay: 0.36 }}
          className="lg:col-span-6"
        >
          <GlassCard className="p-6 space-y-4 h-full flex flex-col justify-between">
            <div className="flex items-center justify-between pb-3 border-b border-[var(--border-subtle)]">
              <div className="flex items-center gap-2">
                <Activity className="w-4 h-4 text-cyan-500" />
                <h2 className="text-base font-bold text-[var(--foreground)]">Live Team Activity</h2>
              </div>
              <span className="text-xs text-[var(--foreground-muted)]">Audit & Pipeline Events</span>
            </div>

            <div className="space-y-2.5 min-h-[220px]">
              {(dashboard?.activity_feed ?? []).slice(0, 5).map((item) => (
                <div
                  key={item.id}
                  className="p-2.5 rounded-xl bg-[var(--surface-elevated)] border border-[var(--border-subtle)] hover:border-cyan-500/30 transition-colors flex items-center justify-between text-xs"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-7 h-7 rounded-lg bg-cyan-500/10 text-cyan-600 dark:text-cyan-400 flex items-center justify-center font-bold text-xs shrink-0">
                      {item.actor.charAt(0).toUpperCase()}
                    </div>
                    <div>
                      <p className="font-medium text-[var(--foreground)]">{item.title}</p>
                      <p className="text-[10px] text-[var(--foreground-muted)]">by {item.actor}</p>
                    </div>
                  </div>
                  <span className="text-[10px] text-[var(--foreground-muted)] font-mono shrink-0">{item.time_ago}</span>
                </div>
              ))}
            </div>

            <div className="pt-2 border-t border-[var(--border-subtle)] text-xs text-[var(--foreground-muted)] flex items-center justify-between">
              <span>Synchronized across team</span>
              <span className="inline-flex items-center gap-1 text-emerald-500 font-semibold text-[11px]">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" /> Live Stream
              </span>
            </div>
          </GlassCard>
        </motion.div>

        {/* Team Leaderboard & Monthly Goal Progress (Right 6 Cols) */}
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35, delay: 0.4 }}
          className="lg:col-span-6 space-y-6"
        >
          {/* Monthly Goal Progress Card */}
          <GlassCard className="p-5 space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Target className="w-4 h-4 text-emerald-500" />
                <h3 className="text-sm font-bold text-[var(--foreground)]">Monthly Qualification Target</h3>
              </div>
              <span className={`px-2 py-0.5 rounded-full text-[10px] font-mono font-bold ${
                dashboard?.goal_progress.pace_status === "ON_TRACK"
                  ? "bg-emerald-500/20 text-emerald-600 dark:text-emerald-400 border border-emerald-500/30"
                  : "bg-amber-500/20 text-amber-600 dark:text-amber-400 border border-amber-500/30"
              }`}>
                {dashboard?.goal_progress.pace_label ?? "On track (+12% vs pace)"}
              </span>
            </div>

            <div className="space-y-1.5">
              <div className="flex items-baseline justify-between text-xs">
                <span className="font-semibold text-[var(--foreground-secondary)]">
                  {dashboard?.goal_progress.current_qualified ?? 68} of {dashboard?.goal_progress.monthly_target ?? 100} Leads Qualified
                </span>
                <span className="font-mono font-bold text-[var(--foreground)]">
                  {dashboard?.goal_progress.progress_pct ?? 68}%
                </span>
              </div>

              {/* Progress Bar */}
              <div className="h-2.5 w-full rounded-full bg-[var(--surface-elevated)] overflow-hidden border border-[var(--border-subtle)]">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${dashboard?.goal_progress.progress_pct ?? 68}%` }}
                  transition={{ duration: 1, ease: "easeOut" }}
                  className="h-full bg-gradient-to-r from-cyan-500 via-teal-400 to-emerald-500 rounded-full"
                />
              </div>
            </div>
          </GlassCard>

          {/* Leaderboard Card */}
          <GlassCard className="p-5 space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Trophy className="w-4 h-4 text-amber-500" />
                <h3 className="text-sm font-bold text-[var(--foreground)]">Sales Team Leaderboard</h3>
              </div>
              <span className="text-[11px] text-[var(--foreground-muted)] font-mono">This Week</span>
            </div>

            <div className="space-y-2">
              {(dashboard?.team_leaderboard ?? []).map((rep) => (
                <div
                  key={rep.rank}
                  className="p-2.5 rounded-xl bg-[var(--surface-elevated)] border border-[var(--border-subtle)] flex items-center justify-between text-xs"
                >
                  <div className="flex items-center gap-3">
                    <span className="w-5 font-mono font-bold text-center text-amber-500">#{rep.rank}</span>
                    <div>
                      <p className="font-bold text-[var(--foreground)]">{rep.name}</p>
                      <p className="text-[10px] text-[var(--foreground-muted)]">{rep.role}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-4 font-mono text-xs">
                    <span className="text-[var(--foreground-secondary)]">{rep.leads_progressed} progressed</span>
                    <span className="font-bold text-emerald-600 dark:text-emerald-400">{rep.deals_won} won</span>
                  </div>
                </div>
              ))}
            </div>
          </GlassCard>
        </motion.div>
      </div>

      {/* ── SECTION 10: AI ENGINE STATUS & FALLBACK TRANSPARENCY ── */}
      <motion.div
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35, delay: 0.44 }}
      >
        <GlassCard glow="cyan" className="p-6 border-cyan-500/30">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
            {/* Left Status */}
            <div className="md:col-span-5 space-y-2">
              <div className="flex items-center gap-2">
                <Cpu className="w-5 h-5 text-cyan-500 animate-pulse" />
                <h3 className="text-base font-bold text-[var(--foreground)]">AI Intelligence Engine</h3>
                <span className="px-2 py-0.5 rounded-full text-[9px] font-mono font-bold bg-emerald-500/20 text-emerald-600 dark:text-emerald-400 border border-emerald-500/30">
                  ACTIVE
                </span>
              </div>

              <p className="text-xs text-[var(--foreground-secondary)] leading-relaxed">
                Active Provider: <strong className="text-[var(--foreground)] font-bold">{dashboard?.ai_status.provider ?? "Google Gemini 1.5 Pro"}</strong>
              </p>

              {dashboard?.ai_status.mode === "rule_based" && (
                <div className="p-2.5 rounded-xl bg-amber-500/10 border border-amber-500/30 text-[11px] text-amber-700 dark:text-amber-300 flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>Running in deterministic rule-based mode. Add API keys in settings for full LLM reasoning.</span>
                </div>
              )}
            </div>

            {/* Middle Metrics */}
            <div className="md:col-span-3 grid grid-cols-2 gap-3 text-center">
              <div className="p-3 rounded-xl bg-[var(--surface-elevated)] border border-[var(--border-subtle)]">
                <span className="text-xl font-extrabold text-[var(--foreground)] font-mono">
                  {dashboard?.ai_status.total_analyzed ?? totalLeads}
                </span>
                <p className="text-[10px] text-[var(--foreground-muted)] uppercase font-semibold mt-0.5">Scanned</p>
              </div>
              <div className="p-3 rounded-xl bg-[var(--surface-elevated)] border border-[var(--border-subtle)]">
                <span className="text-xl font-extrabold text-cyan-600 dark:text-cyan-300 font-mono">
                  {dashboard?.ai_status.avg_confidence ?? 92.4}%
                </span>
                <p className="text-[10px] text-[var(--foreground-muted)] uppercase font-semibold mt-0.5">Avg Fit</p>
              </div>
            </div>

            {/* Right Recent Actions */}
            <div className="md:col-span-4 space-y-1.5">
              <span className="text-[10px] uppercase font-bold text-[var(--foreground-muted)] tracking-wider">
                Recent Intelligence Runs
              </span>
              <div className="space-y-1 text-xs">
                {(dashboard?.ai_status.recent_actions ?? []).slice(0, 2).map((act, idx) => (
                  <div key={idx} className="flex items-center justify-between text-[11px] text-[var(--foreground-secondary)]">
                    <span className="line-clamp-1">{act.company_name}</span>
                    <span className="text-[10px] text-[var(--foreground-muted)] font-mono shrink-0 ml-2">{act.time_ago}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </GlassCard>
      </motion.div>
    </div>
  );
}
