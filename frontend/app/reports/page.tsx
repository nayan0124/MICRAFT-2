"use client";

import React, { useState } from "react";
import { FileSpreadsheet, Download, CheckCircle2, RefreshCw, FileCheck, AlertCircle, Table } from "lucide-react";
import { GlassCard } from "@/components/ui/GlassCard";
import { PillButton } from "@/components/ui/PillButton";
import { getStoredToken } from "@/lib/api";

export default function ReportsPage() {
  const [exporting, setExporting] = useState<"csv" | "xlsx" | null>(null);
  const [progress, setProgress] = useState(0);
  const [completed, setCompleted] = useState<"csv" | "xlsx" | null>(null);
  const [error, setError] = useState<string | null>(null);

  const headers21 = [
    "company_name", "industry", "business_type", "employee_count", "annual_revenue",
    "street_address", "city", "state", "postal_code", "country",
    "website_url", "phone_number", "contact_name", "contact_title", "contact_department",
    "product_fit", "fit_confidence", "lead_score", "buying_intent", "source_url", "collected_date"
  ];

  // Simulate progress while real fetch is in flight
  const startProgressSim = () => {
    setProgress(0);
    let current = 0;
    const id = setInterval(() => {
      current = Math.min(current + 8, 85); // stops at 85% — jumps to 100 on success
      setProgress(current);
      if (current >= 85) clearInterval(id);
    }, 150);
    return id;
  };

  const triggerBlobDownload = (blob: Blob, filename: string) => {
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    window.URL.revokeObjectURL(url);
  };

  const handleExportCSV = async () => {
    setExporting("csv");
    setCompleted(null);
    setError(null);
    const simId = startProgressSim();
    try {
      const token = getStoredToken();
      const endpoint = "/api/v1/export/leads/csv";
      const headers: HeadersInit = {};
      if (token) {
        headers["Authorization"] = `Bearer ${token}`;
      }

      const url = token ? `${endpoint}?token=${encodeURIComponent(token)}` : endpoint;
      const res = await fetch(url, {
        method: "GET",
        headers,
      });

      clearInterval(simId);

      if (!res.ok) {
        let msg = `Export failed with status ${res.status}`;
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
      setProgress(100);
      triggerBlobDownload(blob, "micraft_leads_export.csv");
      setCompleted("csv");
    } catch (err: unknown) {
      clearInterval(simId);
      setError(err instanceof Error ? err.message : "Export failed. Please try again.");
    } finally {
      setExporting(null);
    }
  };

  const handleExportXLSX = async () => {
    setExporting("xlsx");
    setCompleted(null);
    setError(null);
    const simId = startProgressSim();
    try {
      const token = getStoredToken();
      const headers: HeadersInit = {
        "Content-Type": "application/json",
      };
      if (token) {
        headers["Authorization"] = `Bearer ${token}`;
      }

      const res = await fetch("/api/v1/export/leads", {
        method: "POST",
        headers,
        body: JSON.stringify({ format: "xlsx" }),
      });

      clearInterval(simId);

      if (!res.ok) {
        let msg = `Export failed with status ${res.status}`;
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
      setProgress(100);
      triggerBlobDownload(blob, "micraft_leads_export.xlsx");
      setCompleted("xlsx");
    } catch (err: unknown) {
      clearInterval(simId);
      setError(err instanceof Error ? err.message : "Export failed. Please try again.");
    } finally {
      setExporting(null);
    }
  };

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-extrabold text-[var(--foreground)] tracking-tight flex items-center gap-2">
          <FileSpreadsheet className="w-7 h-7 text-cyan-500" />
          <span>Excel &amp; CSV Export Generator</span>
        </h1>
        <p className="text-xs sm:text-sm text-[var(--foreground-secondary)] mt-1">
          Export verified B2B lead intelligence data mapped across 21 structured database headers.
        </p>
      </div>

      {/* Export Configuration Card */}
      <GlassCard glow="cyan" className="p-8 space-y-6">
        <div className="flex items-center justify-between border-b border-[var(--card-border)] pb-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-cyan-500/20 text-cyan-600 dark:text-cyan-400 flex items-center justify-center">
              <FileCheck className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-[var(--foreground)]">Full Database CSV Export</h2>
              <p className="text-xs text-[var(--foreground-secondary)]">21 Structured CSV columns • Public non-personal compliance</p>
            </div>
          </div>

          <span className="px-3 py-1 rounded-full text-xs font-mono font-bold bg-emerald-500/15 text-emerald-800 dark:text-emerald-300 border border-emerald-500/30">
            1,480 Records Ready
          </span>
        </div>

        {/* 21 Headers Checklist Grid */}
        <div className="space-y-2">
          <span className="text-xs font-bold text-[var(--foreground-secondary)] uppercase tracking-wider">
            Included 21 Field Headers:
          </span>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 pt-1">
            {headers21.map((h) => (
              <div key={h} className="flex items-center gap-2 p-2 rounded-xl bg-[var(--surface-elevated)] border border-[var(--border-subtle)] text-xs font-mono text-[var(--foreground)] font-semibold">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 dark:text-cyan-400 shrink-0" />
                <span className="truncate">{h}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Progress Bar & Export Action Button */}
        <div className="pt-4 border-t border-[var(--card-border)] space-y-4">
          {exporting && (
            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs font-mono font-bold text-cyan-500">
                <span>Generating {exporting.toUpperCase()} file...</span>
                <span>{progress}%</span>
              </div>
              <div className="h-3 w-full rounded-full bg-[var(--surface-elevated)] overflow-hidden border border-[var(--border-subtle)]">
                <div
                  style={{ width: `${progress}%` }}
                  className="h-full bg-gradient-to-r from-cyan-500 via-teal-400 to-emerald-400 transition-all duration-200"
                />
              </div>
            </div>
          )}

          {completed && !exporting && (
            <div className="p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-700 dark:text-emerald-300 text-xs font-medium flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
              <span>
                {completed === "csv" ? "CSV" : "Excel"} export downloaded successfully!
              </span>
            </div>
          )}

          {error && (
            <div className="p-4 rounded-2xl bg-red-500/10 border border-red-500/30 text-red-700 dark:text-red-300 text-xs font-medium flex items-center gap-2">
              <AlertCircle className="w-4 h-4 text-red-500 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <div className="flex gap-3">
            <PillButton variant="cyan" size="lg" onClick={handleExportCSV} disabled={!!exporting} className="flex-1">
              {exporting === "csv" ? (
                <>
                  <RefreshCw className="w-5 h-5 animate-spin" />
                  <span>Generating CSV...</span>
                </>
              ) : (
                <>
                  <Download className="w-5 h-5" />
                  <span>Export CSV</span>
                </>
              )}
            </PillButton>
            <PillButton variant="violet" size="lg" onClick={handleExportXLSX} disabled={!!exporting} className="flex-1">
              {exporting === "xlsx" ? (
                <>
                  <RefreshCw className="w-5 h-5 animate-spin" />
                  <span>Generating Excel...</span>
                </>
              ) : (
                <>
                  <Table className="w-5 h-5" />
                  <span>Export Excel (.xlsx)</span>
                </>
              )}
            </PillButton>
          </div>
        </div>
      </GlassCard>
    </div>
  );
}
