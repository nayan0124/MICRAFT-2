"use client";

import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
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
  ShieldCheck,
  XCircle,
} from "lucide-react";
import { GlassCard } from "@/components/ui/GlassCard";
import { PillButton } from "@/components/ui/PillButton";
import { getStoredToken } from "@/lib/api";

const REQUIRED_FIELDS = new Set(["company_name"]);

// Represents the known supported fields. In a real app, this might be fetched from the backend.
const SUPPORTED_FIELDS = new Set([
  "company_name", "industry", "business_type", "employee_count", "annual_revenue",
  "street_address", "city", "state", "postal_code", "country", "website_url",
  "phone_number", "contact_name", "contact_title", "contact_department",
  "product_fit", "fit_confidence", "lead_score", "buying_intent", "source_url",
  "collected_date"
]);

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
  const [unsupportedFields, setUnsupportedFields] = useState<Set<string>>(new Set());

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

    // Clear unsupported flag if the user toggles a field, assuming they are trying to fix it
    if (unsupportedFields.has(key)) {
      setUnsupportedFields((prev) => {
        const next = new Set(prev);
        next.delete(key);
        return next;
      });
      // Clear general error if there are no more unsupported fields
      if (unsupportedFields.size <= 1) {
        setError(null);
      }
    }
  };

  const handleSelectAll = () => {
    setSelectedFields(new Set(ALL_FIELDS.map((f) => f.key)));
    setUnsupportedFields(new Set());
    setError(null);
  };

  const handleClearAll = () => {
    setSelectedFields(new Set(Array.from(REQUIRED_FIELDS)));
    setUnsupportedFields(new Set());
    setError(null);
  };

  const removeUnsupported = () => {
    setSelectedFields((prev) => {
      const next = new Set(prev);
      unsupportedFields.forEach(f => {
        if (!REQUIRED_FIELDS.has(f)) next.delete(f);
      });
      return next;
    });
    setUnsupportedFields(new Set());
    setError(null);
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

    // 1. Validate the selected field list against the supported export fields before submitting
    const validFieldsToSubmit = Array.from(selectedFields).filter(f => SUPPORTED_FIELDS.has(f) && !unsupportedFields.has(f));

    setExporting(format);
    setCompleted(null);
    setError(null);
    setUnsupportedFields(new Set()); // Reset on new attempt
    const simId = startProgressSim();

    try {
      const token = getStoredToken();
      const headers: HeadersInit = {
        "Content-Type": "application/json",
      };
      if (token) {
        headers["Authorization"] = `Bearer ${token}`;
      }

      // 3. Send only valid fields
      const payload = {
        format,
        fields: validFieldsToSubmit,
      };

      const res = await fetch("/api/v1/export/leads", {
        method: "POST",
        headers,
        body: JSON.stringify(payload),
      });

      clearInterval(simId);

      if (!res.ok) {
        setExporting(null);
        let msg = `Export failed with status ${res.status}`;
        
        try {
          const json = await res.json();
          
          // 4. Handle backend validation errors gracefully
          const errorList = Array.isArray(json) ? json : (Array.isArray(json.detail) ? json.detail : null);
          
          if (res.status === 422 && errorList) {
             const fieldsError = errorList.find((e: any) => 
               e.type === "extra_forbidden" || (e.loc && e.loc.includes("fields"))
             );
             
             if (fieldsError) {
                 msg = "Some selected fields aren't supported by the export service.";
                 // Flag unsupported fields
                 if (Array.isArray(fieldsError.input)) {
                     const invalidFields = fieldsError.input.filter((f: string) => typeof f === 'string');
                     setUnsupportedFields(new Set(invalidFields));
                 } else if (fieldsError.loc && fieldsError.loc.length > 2) {
                     // e.g. ["body", "fields", 3]
                     const index = fieldsError.loc[2];
                     if (typeof index === 'number' && index < validFieldsToSubmit.length) {
                         setUnsupportedFields(new Set([validFieldsToSubmit[index]]));
                     }
                 } else {
                     // Fallback: flag all optional fields if we can't determine which one
                     setUnsupportedFields(new Set(validFieldsToSubmit.filter(f => !REQUIRED_FIELDS.has(f))));
                 }
             } else {
                 msg = "Validation error: Check your export configuration.";
             }
          } else if (json.detail) {
            msg = typeof json.detail === "string" ? json.detail : JSON.stringify(json.detail);
          }
        } catch (e) {
            // Ignore JSON parse errors and use default status message
        }
        
        setError(msg);
        return;
      }

      const blob = await res.blob();
      const disposition = res.headers.get("Content-Disposition");
      let filename = `micraft_leads_export.${format}`;
      if (disposition && disposition.includes("filename=")) {
        filename = disposition.split("filename=")[1].replace(/"/g, "");
      }

      triggerBlobDownload(blob, filename);

      setProgress(100);
      setTimeout(() => {
        setExporting(null);
        setCompleted(format);
        // Clear success message after 5 seconds
        setTimeout(() => setCompleted(null), 5000);
      }, 400);
    } catch (err: any) {
      clearInterval(simId);
      setExporting(null);
      setError(err.message || "An unexpected network error occurred.");
    }
  };

  return (
    <div className="p-6 max-w-5xl mx-auto space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[var(--foreground)] tracking-tight">Reports & Export</h1>
          <p className="text-sm text-[var(--foreground-muted)] mt-1">
            Configure your lead data and export it for sales operations.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <PillButton variant="ghost" size="sm" className="hidden sm:flex">
            <FileCheck className="w-4 h-4 mr-2" />
            Export History
          </PillButton>
        </div>
      </div>

      <GlassCard className="p-6 md:p-8 space-y-8 shadow-sm">
        {/* Export Field Selector Header */}
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h2 className="text-base font-semibold text-[var(--foreground)] tracking-tight">Export Fields</h2>
              <p className="text-xs text-[var(--foreground-muted)] mt-0.5">
                Select the information you want to include in your export.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-[var(--surface-elevated)] border border-[var(--border-subtle)] text-xs font-medium text-[var(--foreground)]">
                <CheckCircle2 className="w-3.5 h-3.5 text-cyan-500" />
                <span>{selectedFields.size} of {ALL_FIELDS.length} fields selected</span>
              </div>
              
              <div className="flex items-center gap-1 bg-[var(--surface-elevated)] rounded-lg p-1 border border-[var(--border-subtle)]">
                <button
                  type="button"
                  onClick={handleSelectAll}
                  className="text-xs font-medium text-[var(--foreground)] hover:bg-[var(--surface-active)] px-2.5 py-1.5 rounded-md transition-colors flex items-center gap-1.5"
                  title="Select all fields"
                >
                  <CheckSquare className="w-3.5 h-3.5 opacity-70" />
                  Select All
                </button>
                <div className="w-px h-4 bg-[var(--border-subtle)]"></div>
                <button
                  type="button"
                  onClick={handleClearAll}
                  className="text-xs font-medium text-[var(--foreground-muted)] hover:text-[var(--foreground)] hover:bg-[var(--surface-active)] px-2.5 py-1.5 rounded-md transition-colors flex items-center gap-1.5"
                  title="Clear optional fields"
                >
                  <Square className="w-3.5 h-3.5 opacity-70" />
                  Clear All
                </button>
              </div>
            </div>
          </div>

          {/* Compact Responsive 3-Column Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 pt-2">
            {ALL_FIELDS.map((field) => {
              const isSelected = selectedFields.has(field.key);
              const isRequired = REQUIRED_FIELDS.has(field.key);
              const isUnsupported = unsupportedFields.has(field.key);

              return (
                <button
                  key={field.key}
                  type="button"
                  onClick={() => toggleField(field.key)}
                  disabled={isRequired && !isUnsupported}
                  aria-pressed={isSelected}
                  className={`group flex flex-col justify-center px-4 py-3 rounded-xl border text-sm transition-all duration-150 text-left select-none relative overflow-hidden h-[52px] ${
                    isUnsupported
                      ? "bg-amber-500/10 dark:bg-amber-950/30 border-amber-500/40 text-amber-900 dark:text-amber-200"
                      : isRequired
                      ? "cursor-default bg-cyan-500/5 dark:bg-cyan-950/20 border-cyan-500/30 text-[var(--foreground)]"
                      : isSelected
                      ? "bg-[var(--surface-elevated)] hover:bg-cyan-500/5 border-cyan-500/50 dark:border-cyan-500/40 text-[var(--foreground)] shadow-sm"
                      : "bg-slate-50/50 dark:bg-slate-900/20 hover:bg-[var(--surface-elevated)] border-[var(--border-subtle)] text-[var(--foreground-muted)] opacity-70 hover:opacity-100"
                  }`}
                >
                  <div className="flex items-center justify-between w-full">
                    <div className="flex items-center gap-3">
                      {/* Checkbox indicator */}
                      <motion.span
                        className={`w-4 h-4 rounded-md flex items-center justify-center shrink-0 border transition-colors ${
                          isUnsupported
                            ? "bg-amber-500 dark:bg-amber-400 border-amber-500 text-slate-950"
                            : isSelected
                            ? "bg-cyan-500 dark:bg-cyan-400 border-cyan-500 dark:border-cyan-400 text-slate-950"
                            : "bg-transparent border-[var(--border-strong)] text-transparent"
                        }`}
                        animate={{ scale: isSelected || isUnsupported ? [1, 1.1, 1] : 1 }}
                        transition={{ duration: 0.15 }}
                      >
                        {(isSelected || isUnsupported) && <Check className="w-3 h-3 stroke-[3]" />}
                      </motion.span>

                      <span className={`truncate font-medium ${isUnsupported ? "font-semibold" : ""}`}>
                        {field.key}
                      </span>
                    </div>

                    {/* Status Badges */}
                    {isUnsupported ? (
                      <span className="flex items-center gap-1 px-1.5 py-0.5 rounded text-[10px] uppercase font-bold bg-amber-500/20 text-amber-700 dark:text-amber-300 border border-amber-500/30">
                        <AlertCircle className="w-3 h-3" />
                        Unavailable
                      </span>
                    ) : isRequired ? (
                      <span className="flex items-center gap-1 px-1.5 py-0.5 rounded text-[10px] uppercase font-bold text-cyan-600 dark:text-cyan-400">
                        Required
                      </span>
                    ) : null}
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Action & Feedback Area */}
        <div className="pt-6 border-t border-[var(--card-border)] space-y-5">
          
          <AnimatePresence mode="popLayout">
            {error && (
              <motion.div 
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95 }}
                transition={{ duration: 0.2 }}
                className="p-4 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-900 dark:text-amber-200 text-sm font-medium flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div className="flex items-start gap-3">
                  <AlertCircle className="w-5 h-5 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
                  <div>
                    <h3 className="font-semibold text-amber-800 dark:text-amber-300">⚠ Export couldn't be completed</h3>
                    <p className="text-amber-700/90 dark:text-amber-200/80 mt-0.5 text-xs">
                      {error} Review the highlighted fields and try again.
                    </p>
                  </div>
                </div>
                {unsupportedFields.size > 0 && (
                  <button 
                    onClick={removeUnsupported}
                    className="shrink-0 px-3 py-1.5 bg-amber-500/20 hover:bg-amber-500/30 text-amber-800 dark:text-amber-200 rounded-lg text-xs font-semibold transition-colors"
                  >
                    Remove Unsupported
                  </button>
                )}
              </motion.div>
            )}

            {completed && !exporting && !error && (
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0 }}
                transition={{ type: "spring", stiffness: 400, damping: 25 }}
                className="p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-800 dark:text-emerald-300 text-sm font-medium flex items-center gap-3 shadow-sm"
              >
                <div className="w-8 h-8 rounded-full bg-emerald-500/20 flex items-center justify-center shrink-0">
                  <CheckCircle2 className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
                </div>
                <div>
                  <h3 className="font-semibold text-emerald-700 dark:text-emerald-300">✓ Export ready</h3>
                  <p className="text-emerald-600/90 dark:text-emerald-400/90 mt-0.5 text-xs">
                    Your {completed.toUpperCase()} file has been generated successfully.
                  </p>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {exporting && (
            <div className="space-y-2 p-4 rounded-xl bg-[var(--surface-elevated)] border border-[var(--border-subtle)]">
              <div className="flex items-center justify-between text-xs font-medium text-cyan-600 dark:text-cyan-400">
                <span className="flex items-center gap-2">
                  <RefreshCw className="w-4 h-4 animate-spin" />
                  Preparing {exporting.toUpperCase()}...
                </span>
                <span className="font-mono">{progress}%</span>
              </div>
              <div className="h-2 w-full rounded-full bg-[var(--surface-active)] overflow-hidden">
                <div
                  style={{ width: `${progress}%` }}
                  className="h-full bg-cyan-500 dark:bg-cyan-400 transition-all duration-200"
                />
              </div>
            </div>
          )}

          <div className="flex flex-col sm:flex-row gap-3">
            <button
              onClick={() => handleExport("csv")}
              disabled={!!exporting || selectedFields.size === 0}
              className="flex-1 flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-cyan-600 hover:bg-cyan-500 disabled:opacity-50 disabled:cursor-not-allowed text-white text-sm font-medium shadow-sm hover:shadow-md transition-all duration-200 hover:-translate-y-0.5"
            >
              {exporting === "csv" ? (
                <>
                  <RefreshCw className="w-4 h-4 animate-spin" />
                  Preparing CSV...
                </>
              ) : (
                <>
                  <Download className="w-4 h-4" />
                  Export CSV
                </>
              )}
            </button>

            <button
              onClick={() => handleExport("xlsx")}
              disabled={!!exporting || selectedFields.size === 0}
              className="flex-1 flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-[var(--surface-elevated)] hover:bg-[var(--surface-active)] border border-[var(--border-strong)] disabled:opacity-50 disabled:cursor-not-allowed text-[var(--foreground)] text-sm font-medium shadow-sm hover:shadow-md transition-all duration-200 hover:-translate-y-0.5"
            >
              {exporting === "xlsx" ? (
                <>
                  <RefreshCw className="w-4 h-4 animate-spin" />
                  Preparing Excel...
                </>
              ) : (
                <>
                  <FileSpreadsheet className="w-4 h-4 text-[var(--foreground-muted)]" />
                  Export Excel
                </>
              )}
            </button>
          </div>
        </div>
      </GlassCard>
    </div>
  );
}
