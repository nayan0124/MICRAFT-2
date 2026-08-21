"use client";

import React, { useState } from "react";
import { BarChart3, TrendingUp, Download, PieChart as PieChartIcon, RefreshCw, AlertCircle, CheckCircle2 } from "lucide-react";
import { GlassCard } from "@/components/ui/GlassCard";
import { PillButton } from "@/components/ui/PillButton";
import { ChartTooltip } from "@/components/ui/ChartTooltip";
import { getStoredToken } from "@/lib/api";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell,
} from "recharts";

export default function AnalyticsPage() {
  const [pdfExporting, setPdfExporting] = useState(false);
  const [pdfCompleted, setPdfCompleted] = useState(false);
  const [pdfError, setPdfError] = useState<string | null>(null);

  const leadVelocity = [
    { month: "Jan", Discovered: 420, Qualified: 180 },
    { month: "Feb", Discovered: 650, Qualified: 290 },
    { month: "Mar", Discovered: 890, Qualified: 410 },
    { month: "Apr", Discovered: 1120, Qualified: 580 },
    { month: "May", Discovered: 1340, Qualified: 720 },
    { month: "Jun", Discovered: 1480, Qualified: 840 },
  ];

  const productDistribution = [
    { name: "MES Systems", value: 42, color: "#8B5CF6" },
    { name: "DMS Systems", value: 28, color: "#F59E0B" },
    { name: "Courier Software", value: 18, color: "#22C55E" },
    { name: "Multiple Fit", value: 12, color: "#22D3EE" },
  ];

  const industryBreakdown = [
    { industry: "Automotive", count: 420 },
    { industry: "Machinery", count: 350 },
    { industry: "Logistics", count: 280 },
    { industry: "Pharma", count: 240 },
    { industry: "Plastics", count: 190 },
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

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold text-[var(--foreground)] tracking-tight flex items-center gap-2">
            <BarChart3 className="w-7 h-7 text-cyan-500" />
            <span>Executive Analytics &amp; Reports</span>
          </h1>
          <p className="text-xs sm:text-sm text-[var(--foreground-secondary)] mt-1">
            Real-time pipeline generation metrics, product distribution, and sector analytics.
          </p>
        </div>

        <div className="flex flex-col items-end gap-2">
          <PillButton variant="cyan" size="sm" onClick={handleExportPDF} disabled={pdfExporting}>
            {pdfExporting ? (
              <>
                <RefreshCw className="w-4 h-4 animate-spin" />
                <span>Generating PDF...</span>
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
              <span>PDF downloaded successfully!</span>
            </div>
          )}
          {pdfError && (
            <div className="flex items-center gap-1.5 text-xs text-red-600 dark:text-red-400 font-medium max-w-xs text-right">
              <AlertCircle className="w-3.5 h-3.5 shrink-0" />
              <span>{pdfError}</span>
            </div>
          )}
        </div>
      </div>

      {/* Analytics Chart Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Chart 1: Lead Generation Velocity */}
        <div className="lg:col-span-8">
          <GlassCard glow="cyan" className="p-6 space-y-4">
            <h2 className="text-base font-bold text-[var(--foreground)] flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-cyan-500" />
              <span>Lead Generation Velocity &amp; AI Qualification</span>
            </h2>

            <div className="h-72 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={leadVelocity}>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--chart-grid)" />
                  <XAxis dataKey="month" stroke="var(--chart-text)" tick={{ fill: "var(--chart-text)" }} fontSize={11} />
                  <YAxis stroke="var(--chart-text)" tick={{ fill: "var(--chart-text)" }} fontSize={11} />
                  <Tooltip content={<ChartTooltip />} />
                  <Line type="monotone" dataKey="Discovered" stroke="var(--sparkline-cyan)" strokeWidth={3} dot={{ fill: "var(--sparkline-cyan)", r: 4 }} />
                  <Line type="monotone" dataKey="Qualified" stroke="var(--sparkline-emerald)" strokeWidth={3} dot={{ fill: "var(--sparkline-emerald)", r: 4 }} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </GlassCard>
        </div>

        {/* Chart 2: Product Fit Pie */}
        <div className="lg:col-span-4">
          <GlassCard glow="violet" className="p-6 space-y-4">
            <h2 className="text-base font-bold text-[var(--foreground)] flex items-center gap-2">
              <PieChartIcon className="w-4 h-4 text-violet-500" />
              <span>Product Fit Split</span>
            </h2>

            <div className="h-56 relative flex items-center justify-center">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={productDistribution} cx="50%" cy="50%" innerRadius={50} outerRadius={75} paddingAngle={4} dataKey="value" stroke="var(--pie-stroke)" strokeWidth={1}>
                    {productDistribution.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip content={<ChartTooltip valueFormatter={(v) => `${v}%`} />} />
                </PieChart>
              </ResponsiveContainer>
            </div>

            <div className="space-y-1.5 text-xs">
              {productDistribution.map((item) => (
                <div key={item.name} className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: item.color }} />
                    <span className="text-[var(--foreground-secondary)]">{item.name}</span>
                  </div>
                  <span className="font-mono font-bold text-[var(--foreground)]">{item.value}%</span>
                </div>
              ))}
            </div>
          </GlassCard>
        </div>

        {/* Chart 3: Industry Distribution Bar Chart */}
        <div className="lg:col-span-12">
          <GlassCard className="p-6 space-y-4">
            <h2 className="text-base font-bold text-[var(--foreground)]">Lead Volume by Industry Sector</h2>
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={industryBreakdown}>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--chart-grid)" />
                  <XAxis dataKey="industry" stroke="var(--chart-text)" tick={{ fill: "var(--chart-text)" }} fontSize={11} />
                  <YAxis stroke="var(--chart-text)" tick={{ fill: "var(--chart-text)" }} fontSize={11} />
                  <Tooltip content={<ChartTooltip />} />
                  <Bar dataKey="count" fill="var(--accent-cyan)" radius={[8, 8, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </GlassCard>
        </div>
      </div>
    </div>
  );
}
