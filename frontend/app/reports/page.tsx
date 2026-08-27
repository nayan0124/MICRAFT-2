"use client";

import React, { useState } from "react";
import { motion } from "framer-motion";
import {
  FileSpreadsheet,
  Download,
  CheckCircle2,
  RefreshCw,
  FileCheck,
  AlertCircle,
  Table,
  Check,
  CheckSquare,
  Square,
  ShieldCheck
} from "lucide-react";
import { GlassCard } from "@/components/ui/GlassCard";
import { PillButton } from "@/components/ui/PillButton";
import { getStoredToken } from "@/lib/api";

const REQUIRED_FIELDS = new Set(["company_name"]);

interface Field {
  key: string;
  label: string;
  description?: string;
}

const ALL_FIELDS: Field[] = [
  { key: "company_name", label: "company_name", description: "Primary entity identifier" },
  { key: "industry", label: "industry", description: "Sector classification" },
  { key: "business_type", label: "business_type", description: "Business model / operations" },
  { key: "employee_count", label: "employee_count", description: "Headcount bracket" },
  { key: "annual_revenue", label: "annual_revenue", description: "Financial scale" },
  { key: "street_address", label: "street_address", description: "Physical street location" },
  { key: "city", label: "city", description: "City headquarters" },
  { key: "state", label: "state", description: "State / Province" },
  { key: "postal_code", label: "postal_code", description: "Postal ZIP code" },
  { key: "country", label: "country", description: "Nation ISO jurisdiction" },
  { key: "website_url", label: "website_url", description: "Domain / URL" },
  { key: "phone_number", label: "phone_number", description: "Public switchboard" },
  { key: "contact_name", label: "contact_name", description: "Verified decision-maker" },
  { key: "contact_title", label: "contact_title", description: "Executive role" },
  { key: "contact_department", label: "contact_department", description: "Functional unit" },
  { key: "product_fit", label: "product_fit", description: "MES, DMS, Courier fit" },
  { key: "fit_confidence", label: "fit_confidence", description: "AI match certainty %" },
  { key: "lead_score", label: "lead_score", description: "Overall 0-100 fit score" },
  { key: "buying_intent", label: "buying_intent", description: "HOT, WARM, COLD intent" },
  { key: "source_url", label: "source_url", description: "Public attribution URL" },
  { key: "collected_date", label: "collected_date", description: "Timestamp / follow-up" },
];

export default function ReportsPage() {
  const [exporting, setExporting] = useState<"csv" | "xlsx" | null>(null);
  const [progress, setProgress] = useState(0);
  const [completed, setCompleted] = useState<"csv" | "xlsx" | null>(null);
  const [error, setError] = useState<string | null>(null);

  // Start with all 21 fields selected by default
  const [selectedFields, setSelectedFields] = useState<Set<string>>(
    new Set(ALL_FIELDS.map((f) => f.key))
  );

  const toggleField = (key: string) => {
    if (REQUIRED_FIELDS.has(key)) return; // company_name is required and cannot be deselected

    setSelectedFields((prev) => {
      const next = new Set(prev);
      if (next.has(key)) {
        next.delete(key);
      } else {
        next.add(key);
      }
      return next;
    });
  };

  const handleSelectAll = () => {
    setSelectedFields(new Set(ALL_FIELDS.map((f) => f.key)));
  };

  const handleDeselectOptional = () => {
    // Keep only required fields selected
    setSelectedFields(new Set(Array.from(REQUIRED_FIELDS)));
  };

  // Simulate progress while real fetch is in flight
  const startProgressSim = () => {
    setProgress(0);
    let current = 0;
    const id = setInterval(() => {
      current = Math.min(current + 10, 85); // stops at 85% — jumps to 100 on success
      setProgress(current);
      if (current >= 85) clearInterval(id);
    }, 120);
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

  const handleExport = async (format: "csv" | "xlsx") => {
    if (selectedFields.size === 0) {
      setError("Please select at least one field to export.");
      return;
    }

    setExporting(format);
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

      // Send selected fields in request payload to guarantee exact column filtering
      const payload = {
        format,
        fields: Array.from(selectedFields),
      };

      const res = await fetch("/api/v1/export/leads", {
        method: "POST",
        headers,
        body: JSON.stringify(payload),
      });

      clearInterval(simId);

      if (!res.ok) {
        let msg = `Export failed with status ${res.status}`;
        try {
          const json = await res.json();
          if (json.detail) {
            msg = typeof json.detail === "string" ? json.detail : JSON.stringify(json.detail);
          }
        } catch {
          const txt = await res.text().catch(() => "");
          if (txt) msg = txt;
        }
        throw new Error(msg);
      }

      const blob = await res.blob();
      setProgress(100);
      const filename = format === "xlsx" ? "micraft_leads_export.xlsx" : "micraft_leads_export.csv";
      triggerBlobDownload(blob, filename);
      setCompleted(format);
    } catch (err: unknown) {
      clearInterval(simId);
      setError(err instanceof Error ? err.message : "Export failed. Please try again.");
    } finally {
      setExporting(null);
    }
  };

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-extrabold text-[var(--foreground)] tracking-tight flex items-center gap-2.5">
          <FileSpreadsheet className="w-7 h-7 text-cyan-500" />
          <span>Excel &amp; CSV Export Generator</span>
        </h1>
        <p className="text-xs sm:text-sm text-[var(--foreground-secondary)] mt-1.5">
          Export verified B2B lead intelligence with custom field column filtering and zero personal PII compliance.
        </p>
      </div>

      {/* Export Configuration Card */}
      <GlassCard glow="cyan" className="p-6 sm:p-8 space-y-6">
        {/* Card Topbar */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[var(--card-border)] pb-5">
          <div className="flex items-center gap-3.5">
            <div className="w-10 h-10 rounded-xl bg-cyan-500/20 text-cyan-600 dark:text-cyan-400 flex items-center justify-center shrink-0">
              <FileCheck className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-[var(--foreground)]">Field Selection &amp; Report Config</h2>
              <p className="text-xs text-[var(--foreground-secondary)]">
                Click any field badge to toggle inclusion in the exported report file.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <span className="px-3 py-1 rounded-full text-xs font-mono font-bold bg-emerald-500/15 text-emerald-800 dark:text-emerald-300 border border-emerald-500/30">
              1,480 Leads In DB
            </span>
          </div>
        </div>

        {/* Dynamic Header Counter & Batch Toggles */}
        <div className="space-y-3">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold text-[var(--foreground)] tracking-wide font-mono uppercase">
                INCLUDED {selectedFields.size} OF {ALL_FIELDS.length} FIELD HEADERS
              </span>
              {selectedFields.size < ALL_FIELDS.length && (
                <span className="text-[11px] font-medium text-cyan-600 dark:text-cyan-400 bg-cyan-500/10 px-2 py-0.5 rounded-full border border-cyan-500/20 font-mono">
                  {ALL_FIELDS.length - selectedFields.size} excluded
                </span>
              )}
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleSelectAll}
                className="text-xs font-medium text-cyan-600 dark:text-cyan-400 hover:underline flex items-center gap-1 px-2 py-1 rounded hover:bg-cyan-500/10 transition-colors"
                title="Select all 21 fields"
              >
                <CheckSquare className="w-3.5 h-3.5" />
                <span>Select All</span>
              </button>
              <span className="text-[var(--border-subtle)]">•</span>
              <button
                type="button"
                onClick={handleDeselectOptional}
                className="text-xs font-medium text-[var(--foreground-muted)] hover:text-[var(--foreground)] hover:underline flex items-center gap-1 px-2 py-1 rounded hover:bg-slate-500/10 transition-colors"
                title="Deselect all optional fields"
              >
                <Square className="w-3.5 h-3.5" />
                <span>Clear Optional</span>
              </button>
            </div>
          </div>

          {/* 21 Interactive Field Badges Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5 pt-1">
            {ALL_FIELDS.map((field) => {
              const isSelected = selectedFields.has(field.key);
              const isRequired = REQUIRED_FIELDS.has(field.key);

              return (
                <button
                  key={field.key}
                  type="button"
                  onClick={() => toggleField(field.key)}
                  disabled={isRequired}
                  aria-pressed={isSelected}
                  title={
                    isRequired
                      ? `${field.label} is required as the primary entity identifier`
                      : `Click to ${isSelected ? "exclude" : "include"} ${field.label}`
                  }
                  className={`group flex items-center gap-3 px-3.5 py-2.5 rounded-xl border text-xs font-mono transition-all duration-150 text-left select-none ${
                    isRequired
                      ? "cursor-default bg-cyan-500/10 dark:bg-cyan-950/30 border-cyan-500/40 text-[var(--foreground)]"
                      : isSelected
                      ? "bg-[var(--surface-elevated)] hover:bg-cyan-500/10 border-cyan-500/50 dark:border-cyan-500/40 text-[var(--foreground)] shadow-sm"
                      : "bg-slate-100/60 dark:bg-slate-900/30 hover:bg-slate-100 dark:hover:bg-slate-900/60 border-[var(--border-subtle)] text-[var(--foreground-muted)] opacity-60 hover:opacity-85"
                  }`}
                >
                  {/* Checkbox indicator circle */}
                  <motion.span
                    className={`w-4 h-4 rounded-md flex items-center justify-center shrink-0 border transition-colors ${
                      isSelected
                        ? "bg-cyan-500 dark:bg-cyan-400 border-cyan-500 dark:border-cyan-400 text-slate-950"
                        : "bg-transparent border-[var(--border-strong)] text-transparent"
                    }`}
                    animate={{
                      scale: isSelected ? [1, 1.15, 1] : 1,
                    }}
                    transition={{ duration: 0.15 }}
                  >
                    {isSelected && <Check className="w-3 h-3 stroke-[3]" />}
                  </motion.span>

                  {/* Field Name Label */}
                  <span
                    className={`truncate font-semibold tracking-tight ${
                      isSelected ? "text-[var(--foreground)]" : "text-[var(--foreground-muted)]"
                    }`}
                  >
                    {field.label}
                  </span>

                  {/* Status Badges */}
                  {isRequired && (
                    <span className="ml-auto flex items-center gap-1 px-1.5 py-0.5 rounded text-[10px] uppercase font-mono font-bold bg-cyan-500/15 text-cyan-700 dark:text-cyan-300 border border-cyan-500/30">
                      <ShieldCheck className="w-2.5 h-2.5" />
                      required
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Progress Bar & Export Action Button */}
        <div className="pt-5 border-t border-[var(--card-border)] space-y-4">
          {exporting && (
            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs font-mono font-bold text-cyan-600 dark:text-cyan-400">
                <span>
                  Generating {exporting.toUpperCase()} with {selectedFields.size} selected columns...
                </span>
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
            <div className="p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-800 dark:text-emerald-300 text-xs font-medium flex items-center gap-2.5 animate-fade-in-up">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
              <span>
                {completed === "csv" ? "CSV" : "Excel (.xlsx)"} file downloaded with {selectedFields.size} custom columns!
              </span>
            </div>
          )}

          {error && (
            <div className="p-4 rounded-2xl bg-red-500/10 border border-red-500/30 text-red-700 dark:text-red-300 text-xs font-medium flex items-center gap-2.5">
              <AlertCircle className="w-4 h-4 text-red-500 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <div className="flex flex-col sm:flex-row gap-3">
            <PillButton
              variant="cyan"
              size="lg"
              onClick={() => handleExport("csv")}
              disabled={!!exporting || selectedFields.size === 0}
              className="flex-1"
            >
              {exporting === "csv" ? (
                <>
                  <RefreshCw className="w-5 h-5 animate-spin" />
                  <span>Generating CSV ({selectedFields.size} cols)...</span>
                </>
              ) : (
                <>
                  <Download className="w-5 h-5" />
                  <span>Export CSV ({selectedFields.size} columns)</span>
                </>
              )}
            </PillButton>

            <PillButton
              variant="violet"
              size="lg"
              onClick={() => handleExport("xlsx")}
              disabled={!!exporting || selectedFields.size === 0}
              className="flex-1"
            >
              {exporting === "xlsx" ? (
                <>
                  <RefreshCw className="w-5 h-5 animate-spin" />
                  <span>Generating Excel ({selectedFields.size} cols)...</span>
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
