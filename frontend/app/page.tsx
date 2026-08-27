"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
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
} from "lucide-react";
import dynamic from "next/dynamic";
import { GlassCard } from "@/components/ui/GlassCard";
import { PillButton } from "@/components/ui/PillButton";
import { ChartTooltip } from "@/components/ui/ChartTooltip";
import { ResponsiveContainer, AreaChart, Area, PieChart, Pie, Cell, Tooltip } from "recharts";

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

export default function DashboardPage() {
  const [stats, setStats] = useState({
    discovered: 1480,
    hot: 462,
    qualified: 84,
    outreach: 28,
    decisionMakers: 2840,
  });

  // Animated Count Up Effect
  useEffect(() => {
    const duration = 1000;
    const steps = 30;
    const stepTime = duration / steps;
    let step = 0;

    const timer = setInterval(() => {
      step++;
      const progress = step / steps;
      setStats({
        discovered: Math.floor(1480 * progress),
        hot: Math.floor(462 * progress),
        qualified: Math.floor(84 * progress),
        outreach: Math.floor(28 * progress),
        decisionMakers: Math.floor(2840 * progress),
      });
      if (step >= steps) clearInterval(timer);
    }, stepTime);

    return () => clearInterval(timer);
  }, []);

  // Mini Sparkline Datasets
  const sparklineDiscovered = [
    { v: 1200 }, { v: 1250 }, { v: 1310 }, { v: 1380 }, { v: 1420 }, { v: 1480 }
  ];
  const sparklineHot = [
    { v: 340 }, { v: 380 }, { v: 410 }, { v: 430 }, { v: 450 }, { v: 462 }
  ];
  const sparklineQualified = [
    { v: 50 }, { v: 62 }, { v: 71 }, { v: 78 }, { v: 80 }, { v: 84 }
  ];
  const sparklineContacts = [
    { v: 2100 }, { v: 2300 }, { v: 2500 }, { v: 2680 }, { v: 2750 }, { v: 2840 }
  ];

  // Top Operational Needs Donut Data
  const donutData = [
    { name: "MES Systems", value: 42, color: "#8B5CF6" },
    { name: "DMS Systems", value: 28, color: "#F59E0B" },
    { name: "Courier Software", value: 18, color: "#22C55E" },
    { name: "Other Software", value: 12, color: "#3B82F6" },
  ];

  // Live Activity Feed Items
  const activityFeed = [
    { id: 1, title: "AI discovered 27 new companies", time: "2 mins ago", type: "discovery", icon: Compass, color: "text-cyan-400" },
    { id: 2, title: "3 companies matched high fit", time: "5 mins ago", type: "fit", icon: Flame, color: "text-amber-400" },
    { id: 3, title: "14 leads verified successfully", time: "12 mins ago", type: "verify", icon: CheckCircle2, color: "text-emerald-400" },
    { id: 4, title: "Outreach email sent to 8 leads", time: "25 mins ago", type: "outreach", icon: Zap, color: "text-violet-400" },
    { id: 5, title: "New decision maker identified", time: "1 hour ago", type: "contact", icon: UserCheck, color: "text-cyan-300" },
  ];

  return (
    <div className="space-y-8">
      {/* ── SECTION 1: HERO & 3D ENGINE CENTERPIECE ── */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center animate-fade-in-up">
        {/* Left Welcome Header */}
        <div className="lg:col-span-5 space-y-4 text-left">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-semibold bg-cyan-500/10 text-cyan-600 dark:text-cyan-300 border border-cyan-500/30">
            <Sparkles className="w-4 h-4 text-cyan-500 animate-pulse" />
            <span>Autonomous Intelligence Engine</span>
          </div>

          <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight text-[var(--foreground)] leading-tight">
            Good morning, <span className="bg-gradient-to-r from-cyan-500 via-teal-500 to-cyan-400 dark:from-cyan-400 dark:via-teal-300 dark:to-cyan-200 bg-clip-text text-transparent">Nayan!</span>
          </h1>

          <p className="text-sm sm:text-base text-[var(--foreground-secondary)] leading-relaxed">
            Your AI engine has discovered <strong className="text-[var(--foreground)] font-bold">27 new high-potential opportunities</strong> today across MES, DMS, and Courier logistics sectors.
          </p>

          <div className="pt-2 flex items-center gap-3">
            <Link href="/leads">
              <PillButton variant="cyan" size="md">
                <span>Explore Opportunities</span>
                <ArrowRight className="w-4 h-4" />
              </PillButton>
            </Link>
          </div>
        </div>

        {/* Center 3D Orbital Hero Engine */}
        <div className="lg:col-span-7">
          <AIEngine3D />
        </div>
      </div>

      {/* ── SECTION 2: 4 STAT CARDS & AI INSIGHT CARD ── */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 animate-fade-in-up delay-150">
        {/* Stat 1: Total Discovered */}
        <GlassCard glow="cyan" className="p-5 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-[var(--foreground-secondary)]">Total Discovered</span>
            <div className="w-8 h-8 rounded-xl bg-cyan-500/20 text-cyan-600 dark:text-cyan-400 flex items-center justify-center">
              <Users className="w-4 h-4" />
            </div>
          </div>

          <div className="flex items-baseline justify-between">
            <span className="text-3xl font-extrabold text-[var(--foreground)] font-mono">{stats.discovered.toLocaleString()}</span>
            <span className="text-xs font-semibold text-emerald-600 dark:text-emerald-400 flex items-center gap-0.5">
              <TrendingUp className="w-3 h-3" />
              +14%
            </span>
          </div>

          <div className="h-10 w-full pt-1">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={sparklineDiscovered}>
                <Area type="monotone" dataKey="v" stroke="var(--sparkline-cyan)" fill="rgba(8, 145, 178, 0.15)" strokeWidth={2} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </GlassCard>

        {/* Stat 2: Hot Opportunities */}
        <GlassCard glow="amber" className="p-5 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-[var(--foreground-secondary)]">Hot Opportunities</span>
            <div className="w-8 h-8 rounded-xl bg-amber-500/20 text-amber-600 dark:text-amber-400 flex items-center justify-center">
              <Flame className="w-4 h-4" />
            </div>
          </div>

          <div className="flex items-baseline justify-between">
            <span className="text-3xl font-extrabold text-[var(--foreground)] font-mono">{stats.hot.toLocaleString()}</span>
            <span className="text-xs font-semibold text-amber-600 dark:text-amber-400 flex items-center gap-0.5">
              <TrendingUp className="w-3 h-3" />
              +18%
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

        {/* Stat 3: Qualified This Week */}
        <GlassCard glow="emerald" className="p-5 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-[var(--foreground-secondary)]">Qualified This Week</span>
            <div className="w-8 h-8 rounded-xl bg-emerald-500/20 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
              <CheckCircle2 className="w-4 h-4" />
            </div>
          </div>

          <div className="flex items-baseline justify-between">
            <span className="text-3xl font-extrabold text-[var(--foreground)] font-mono">{stats.qualified.toLocaleString()}</span>
            <span className="text-xs font-semibold text-emerald-600 dark:text-emerald-400 flex items-center gap-0.5">
              <TrendingUp className="w-3 h-3" />
              +9%
            </span>
          </div>

          <div className="h-10 w-full pt-1">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={sparklineQualified}>
                <Area type="monotone" dataKey="v" stroke="var(--sparkline-emerald)" fill="rgba(5, 150, 105, 0.15)" strokeWidth={2} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </GlassCard>

        {/* Stat 4: Decision Makers */}
        <GlassCard glow="violet" className="p-5 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-[var(--foreground-secondary)]">Decision Makers</span>
            <div className="w-8 h-8 rounded-xl bg-violet-500/20 text-violet-600 dark:text-violet-400 flex items-center justify-center">
              <UserCheck className="w-4 h-4" />
            </div>
          </div>

          <div className="flex items-baseline justify-between">
            <span className="text-3xl font-extrabold text-[var(--foreground)] font-mono">{stats.decisionMakers.toLocaleString()}</span>
            <span className="text-xs font-semibold text-violet-600 dark:text-violet-400 flex items-center gap-0.5">
              <TrendingUp className="w-3 h-3" />
              +22%
            </span>
          </div>

          <div className="h-10 w-full pt-1">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={sparklineContacts}>
                <Area type="monotone" dataKey="v" stroke="var(--sparkline-violet)" fill="rgba(109, 40, 217, 0.15)" strokeWidth={2} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </GlassCard>
      </div>

      {/* ── SECTION 3: AI INSIGHT & PIPELINE STRIP ── */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 animate-fade-in-up delay-300">
        {/* AI Insight Card with Cute Robot Avatar */}
        <div className="lg:col-span-5">
          <GlassCard glow="cyan" className="p-6 h-full flex flex-col justify-between space-y-4 border-cyan-500/30 bg-gradient-to-br from-cyan-500/10 via-[var(--card)] to-[var(--card)]">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold uppercase tracking-wider text-cyan-600 dark:text-cyan-400">AI Insight</span>
                <span className="px-2 py-0.5 rounded-full text-[9px] font-bold bg-cyan-500/20 text-cyan-700 dark:text-cyan-300 border border-cyan-500/40">NEW</span>
              </div>
              <Bot className="w-5 h-5 text-cyan-500 animate-pulse" />
            </div>

            <div className="flex items-center gap-4">
              {/* Glowing 3D Robot Avatar Motif */}
              <div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-cyan-400 via-teal-300 to-violet-400 p-0.5 shadow-[0_0_30px_rgba(34,211,238,0.5)] shrink-0 flex items-center justify-center">
                <div className="w-full h-full rounded-[14px] bg-slate-950 flex items-center justify-center">
                  <Bot className="w-8 h-8 text-cyan-300" />
                </div>
              </div>

              <p className="text-xs sm:text-sm text-[var(--foreground)] leading-relaxed font-medium">
                AI detected a <strong className="text-cyan-600 dark:text-cyan-300 font-bold">92% operational fit</strong> for 14 manufacturing companies using legacy DMS systems.
              </p>
            </div>

            <div className="pt-2">
              <Link href="/ai-insights">
                <PillButton variant="cyan" size="sm" className="w-full sm:w-auto">
                  <span>View Insight</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </PillButton>
              </Link>
            </div>
          </GlassCard>
        </div>

        {/* Lead Pipeline Node Flow Strip */}
        <div className="lg:col-span-7">
          <GlassCard className="p-6 h-full flex flex-col justify-between space-y-6">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-bold text-[var(--foreground)] flex items-center gap-2">
                <Layers className="w-4 h-4 text-cyan-500" />
                <span>Lead Pipeline Flow</span>
              </h2>
              <Link href="/outreach" className="text-xs font-bold text-cyan-600 dark:text-cyan-400 hover:underline flex items-center gap-1">
                <span>View Pipeline Analytics</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            {/* 4 Connected Nodes with 3-Segment Color-Matched Connector Beam */}
            <div className="relative flex items-start justify-between py-2">
              {/* Flowing Connector Line: 3 Color-Matched Segments spanning icon centers */}
              <div className="absolute top-7 left-[12.5%] right-[12.5%] -translate-y-1/2 flex items-center z-0">
                {/* Segment 1: Discover (Cyan) -> AI Score (Violet) */}
                <div className="flex-1 h-1 bg-gradient-to-r from-cyan-400 via-teal-400 to-violet-500 rounded-l-full relative overflow-hidden">
                  <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/80 dark:via-white/80 to-transparent animate-pulse" />
                </div>

                {/* Segment 2: AI Score (Violet) -> Verify (Amber) */}
                <div className="flex-1 h-1 bg-gradient-to-r from-violet-500 via-purple-400 to-amber-500 relative overflow-hidden">
                  <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/80 dark:via-white/80 to-transparent animate-pulse delay-150" />
                </div>

                {/* Segment 3: Verify (Amber) -> Outreach (Green) */}
                <div className="flex-1 h-1 bg-gradient-to-r from-amber-500 via-yellow-400 to-emerald-500 rounded-r-full relative overflow-hidden">
                  <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/80 dark:via-white/80 to-transparent animate-pulse delay-300" />
                </div>
              </div>

              {/* Column 1: Discover */}
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.35, delay: 0.06, ease: "easeOut" }}
                whileHover={{ y: -2 }}
                className="flex-1 flex flex-col items-center text-center gap-1 relative z-10 group cursor-pointer"
              >
                <motion.div
                  animate={{ boxShadow: ["0 0 10px rgba(34,211,238,0.2)", "0 0 22px rgba(34,211,238,0.5)", "0 0 10px rgba(34,211,238,0.2)"] }}
                  transition={{ duration: 3.5, repeat: Infinity, ease: "easeInOut" }}
                  className="w-14 h-14 rounded-full bg-white dark:bg-[#0B0F17] border-2 border-cyan-400 flex items-center justify-center text-cyan-600 dark:text-cyan-400 transition-transform group-hover:scale-105 shrink-0 shadow-sm dark:shadow-md"
                >
                  <Compass className="w-6 h-6" />
                </motion.div>
                <span className="mt-1.5 text-xs sm:text-sm font-semibold text-[#0F172A] dark:text-white">Discover</span>
                <span className="text-base sm:text-lg font-mono font-extrabold text-cyan-600 dark:text-cyan-400">{stats.discovered.toLocaleString()}</span>
                <span className="text-xs font-medium text-[#64748B] dark:text-slate-400">Companies</span>
              </motion.div>

              {/* Column 2: AI Score */}
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.35, delay: 0.12, ease: "easeOut" }}
                whileHover={{ y: -2 }}
                className="flex-1 flex flex-col items-center text-center gap-1 relative z-10 group cursor-pointer"
              >
                <motion.div
                  animate={{ boxShadow: ["0 0 10px rgba(139,92,246,0.2)", "0 0 22px rgba(139,92,246,0.5)", "0 0 10px rgba(139,92,246,0.2)"] }}
                  transition={{ duration: 3.5, repeat: Infinity, delay: 0.5, ease: "easeInOut" }}
                  className="w-14 h-14 rounded-full bg-white dark:bg-[#0B0F17] border-2 border-violet-400 flex items-center justify-center text-violet-600 dark:text-violet-400 transition-transform group-hover:scale-105 shrink-0 shadow-sm dark:shadow-md"
                >
                  <Bot className="w-6 h-6" />
                </motion.div>
                <span className="mt-1.5 text-xs sm:text-sm font-semibold text-[#0F172A] dark:text-white">AI Score</span>
                <span className="text-base sm:text-lg font-mono font-extrabold text-violet-600 dark:text-violet-400">{stats.hot.toLocaleString()}</span>
                <span className="text-xs font-medium text-[#64748B] dark:text-slate-400">High Fit</span>
              </motion.div>

              {/* Column 3: Verify */}
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.35, delay: 0.18, ease: "easeOut" }}
                whileHover={{ y: -2 }}
                className="flex-1 flex flex-col items-center text-center gap-1 relative z-10 group cursor-pointer"
              >
                <motion.div
                  animate={{ boxShadow: ["0 0 10px rgba(245,158,11,0.2)", "0 0 22px rgba(245,158,11,0.5)", "0 0 10px rgba(245,158,11,0.2)"] }}
                  transition={{ duration: 3.5, repeat: Infinity, delay: 1, ease: "easeInOut" }}
                  className="w-14 h-14 rounded-full bg-white dark:bg-[#0B0F17] border-2 border-amber-400 flex items-center justify-center text-amber-600 dark:text-amber-400 transition-transform group-hover:scale-105 shrink-0 shadow-sm dark:shadow-md"
                >
                  <CheckCircle2 className="w-6 h-6" />
                </motion.div>
                <span className="mt-1.5 text-xs sm:text-sm font-semibold text-[#0F172A] dark:text-white">Verify</span>
                <span className="text-base sm:text-lg font-mono font-extrabold text-amber-600 dark:text-amber-400">{stats.qualified.toLocaleString()}</span>
                <span className="text-xs font-medium text-[#64748B] dark:text-slate-400">Qualified</span>
              </motion.div>

              {/* Column 4: Outreach */}
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.35, delay: 0.24, ease: "easeOut" }}
                whileHover={{ y: -2 }}
                className="flex-1 flex flex-col items-center text-center gap-1 relative z-10 group cursor-pointer"
              >
                <motion.div
                  animate={{ boxShadow: ["0 0 10px rgba(16,185,129,0.2)", "0 0 22px rgba(16,185,129,0.5)", "0 0 10px rgba(16,185,129,0.2)"] }}
                  transition={{ duration: 3.5, repeat: Infinity, delay: 1.5, ease: "easeInOut" }}
                  className="w-14 h-14 rounded-full bg-white dark:bg-[#0B0F17] border-2 border-emerald-400 flex items-center justify-center text-emerald-600 dark:text-emerald-400 transition-transform group-hover:scale-105 shrink-0 shadow-sm dark:shadow-md"
                >
                  <Zap className="w-6 h-6" />
                </motion.div>
                <span className="mt-1.5 text-xs sm:text-sm font-semibold text-[#0F172A] dark:text-white">Outreach</span>
                <span className="text-base sm:text-lg font-mono font-extrabold text-emerald-600 dark:text-emerald-400">{stats.outreach.toLocaleString()}</span>
                <span className="text-xs font-medium text-[#64748B] dark:text-slate-400">In Progress</span>
              </motion.div>
            </div>
          </GlassCard>
        </div>
      </div>

      {/* ── SECTION 4: TOP OPERATIONAL NEEDS & LIVE ACTIVITY ── */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 animate-fade-in-up delay-500">
        {/* Top Operational Needs Donut Chart */}
        <div className="lg:col-span-6">
          <GlassCard className="p-6 space-y-4 h-full flex flex-col justify-between">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-bold text-[var(--foreground)] flex items-center gap-2">
                <Activity className="w-4 h-4 text-cyan-500" />
                <span>Top Operational Needs</span>
              </h2>
              <Link href="/analytics" className="text-xs font-bold text-cyan-600 dark:text-cyan-400 hover:underline">
                View full analytics →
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
                  <span className="text-[10px] text-[var(--foreground-secondary)] uppercase">Verified</span>
                </div>
              </div>

              <div className="space-y-2.5">
                {donutData.map((item) => (
                  <div key={item.name} className="flex items-center justify-between text-xs font-medium">
                    <div className="flex items-center gap-2">
                      <span className="w-3 h-3 rounded-full" style={{ backgroundColor: item.color }} />
                      <span className="text-[var(--foreground-secondary)]">{item.name}</span>
                    </div>
                    <span className="font-mono font-bold text-[var(--foreground)]">{item.value}%</span>
                  </div>
                ))}
              </div>
            </div>
          </GlassCard>
        </div>

        {/* Live Activity Feed */}
        <div className="lg:col-span-6">
          <GlassCard className="p-6 space-y-4 h-full flex flex-col justify-between">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-bold text-[var(--foreground)] flex items-center gap-2">
                <Activity className="w-4 h-4 text-cyan-500" />
                <span>Live Activity Feed</span>
              </h2>
              <span className="text-xs font-bold text-[var(--foreground-secondary)]">Filter</span>
            </div>

            <div className="space-y-3">
              {activityFeed.map((act) => {
                const Icon = act.icon;
                return (
                  <div
                    key={act.id}
                    className="flex items-center justify-between p-2.5 rounded-xl bg-[var(--surface-elevated)] border border-[var(--border-subtle)] hover:border-cyan-500/30 transition-colors"
                  >
                    <div className="flex items-center gap-3">
                      <div className={`w-8 h-8 rounded-lg bg-cyan-500/10 flex items-center justify-center ${act.color}`}>
                        <Icon className="w-4 h-4" />
                      </div>
                      <span className="text-xs font-medium text-[var(--foreground)]">{act.title}</span>
                    </div>
                    <span className="text-[10px] text-[var(--foreground-secondary)] font-mono shrink-0">{act.time}</span>
                  </div>
                );
              })}
            </div>
          </GlassCard>
        </div>
      </div>
    </div>
  );
}
