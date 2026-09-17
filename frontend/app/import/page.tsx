"use client";

import React, { useState, useRef } from "react";
import Link from "next/link";
import { ProtectedRoute } from "@/components/shell/ProtectedRoute";
import { GlassCard } from "@/components/ui/GlassCard";
import { ClayButton } from "@/components/ui/ClayButton";
import { PillButton } from "@/components/ui/PillButton";
import { motion } from "framer-motion";
import {
  UploadCloud,
  FileSpreadsheet,
  CheckCircle2,
  ArrowRight,
  RefreshCw,
  Check,
  AlertCircle,
  Table as TableIcon,
  Layers,
  ArrowLeft,
} from "lucide-react";
import { api, BulkImportResponse } from "@/lib/api";

function parseCSV(text: string): { headers: string[]; rows: Record<string, string>[] } {
  const lines = text.split(/\r?\n/).filter((l) => l.trim().length > 0);
  if (lines.length === 0) return { headers: [], rows: [] };

  const parseLine = (line: string): string[] => {
    const values: string[] = [];
    let current = "";
    let inQuotes = false;
    for (let i = 0; i < line.length; i++) {
      const char = line[i];
      if (char === '"') {
        inQuotes = !inQuotes;
      } else if (char === "," && !inQuotes) {
        values.push(current.trim());
        current = "";
      } else {
        current += char;
      }
    }
    values.push(current.trim());
    return values;
  };

  const headers = parseLine(lines[0]);
  const rows: Record<string, string>[] = [];

  for (let i = 1; i < lines.length; i++) {
    const vals = parseLine(lines[i]);
    const rowObj: Record<string, string> = {};
    for (let j = 0; j < headers.length; j++) {
      rowObj[headers[j]] = vals[j] || "";
    }
    rows.push(rowObj);
  }

  return { headers, rows };
}

export default function ImportDataPage() {
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [fileName, setFileName] = useState<string | null>(null);
  const [isReadingFile, setIsReadingFile] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const [parsedHeaders, setParsedHeaders] = useState<string[]>([]);
  const [parsedRows, setParsedRows] = useState<Record<string, string>[]>([]);
  const [importResult, setImportResult] = useState<BulkImportResponse | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);

  const [columnMapping, setColumnMapping] = useState({
    companyName: "",
    industry: "",
    city: "",
    state: "",
    website: "",
    productFit: "",
    contactEmail: "",
    contactPhone: "",
  });

  const detectBestColumns = (headers: string[]) => {
    const lower = headers.map((h) => h.toLowerCase());
    const findMatch = (...candidates: string[]) => {
      for (const cand of candidates) {
        const idx = lower.findIndex((h) => h.includes(cand));
        if (idx !== -1) return headers[idx];
      }
      return "";
    };

    setColumnMapping({
      companyName: findMatch("company", "name", "organization", "account") || headers[0] || "",
      industry: findMatch("industry", "sector", "vertical") || "",
      city: findMatch("city", "location", "hub", "district") || "",
      state: findMatch("state", "province", "region") || "",
      website: findMatch("website", "url", "domain", "web") || "",
      productFit: findMatch("product", "software", "need", "opportunity", "fit") || "",
      contactEmail: findMatch("email", "mail", "contact_email") || "",
      contactPhone: findMatch("phone", "tel", "mobile", "switchboard") || "",
    });
  };

  const handleFileProcess = (file: File) => {
    setErrorMsg(null);
    setIsReadingFile(true);
    setFileName(file.name);

    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const text = (e.target?.result as string) || "";
        const { headers, rows } = parseCSV(text);

        if (headers.length === 0 || rows.length === 0) {
          setErrorMsg("The selected file is empty or does not contain valid CSV data.");
          setIsReadingFile(false);
          return;
        }

        setParsedHeaders(headers);
        setParsedRows(rows);
        detectBestColumns(headers);
        setIsReadingFile(false);
        setStep(2);
      } catch (err: any) {
        setErrorMsg(err.message || "Failed to parse file.");
        setIsReadingFile(false);
      }
    };
    reader.onerror = () => {
      setErrorMsg("Error reading the selected file.");
      setIsReadingFile(false);
    };
    reader.readAsText(file);
  };

  const handleFileInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) handleFileProcess(file);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    const file = e.dataTransfer.files?.[0];
    if (file) handleFileProcess(file);
  };

  const handleExecuteImport = async () => {
    if (!columnMapping.companyName) {
      setErrorMsg("Please map the 'Company Name' column before proceeding.");
      return;
    }

    setIsSubmitting(true);
    setErrorMsg(null);

    try {
      const itemsToImport = parsedRows
        .map((row) => ({
          name: row[columnMapping.companyName] || "",
          industry: columnMapping.industry ? row[columnMapping.industry] || "Manufacturing" : "Manufacturing",
          city: columnMapping.city ? row[columnMapping.city] : undefined,
          state: columnMapping.state ? row[columnMapping.state] : undefined,
          website: columnMapping.website ? row[columnMapping.website] : undefined,
          product_opportunity: columnMapping.productFit ? row[columnMapping.productFit] : undefined,
          contact_email: columnMapping.contactEmail ? row[columnMapping.contactEmail] : undefined,
          contact_phone: columnMapping.contactPhone ? row[columnMapping.contactPhone] : undefined,
        }))
        .filter((c) => c.name.trim().length > 0);

      if (itemsToImport.length === 0) {
        throw new Error("No valid companies found with non-empty names.");
      }

      const res = await api.bulkImportCompanies(itemsToImport);
      setImportResult(res);
      setStep(3);
    } catch (err: any) {
      setErrorMsg(err.message || "Failed to complete bulk import.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <ProtectedRoute>
      <div className="max-w-4xl mx-auto space-y-6 px-4 py-6 font-sans">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35 }}
        >
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold mb-2 bg-cyan-500/10 text-cyan-600 dark:text-cyan-400 border border-cyan-500/30">
            <UploadCloud className="w-3.5 h-3.5" />
            <span>Real B2B Data Ingestion — Module 10</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-[var(--foreground)]">
            CSV / Excel Lead Import
          </h1>
          <p className="text-xs sm:text-sm mt-1 text-[var(--foreground-secondary)]">
            Import corporate registries or external prospective lead lists with automatic column mapping, deduplication, and database persistence.
          </p>
        </motion.div>

        {/* 3 Step Indicator */}
        <div className="flex items-center justify-between p-3.5 rounded-2xl bg-[var(--surface-elevated)] border border-[var(--border-subtle)] text-xs">
          {[
            { num: 1, label: "Upload File" },
            { num: 2, label: "Column Mapping & Verification" },
            { num: 3, label: "Import Complete" },
          ].map((s) => (
            <div key={s.num} className="flex items-center gap-2">
              <div
                className={`w-6 h-6 rounded-full font-extrabold flex items-center justify-center text-xs transition-colors ${
                  step >= s.num
                    ? "bg-cyan-500 text-slate-950 font-bold shadow-sm"
                    : "bg-[var(--card)] border border-[var(--border-subtle)] text-[var(--foreground-muted)]"
                }`}
              >
                {step > s.num ? <Check className="w-3.5 h-3.5" /> : s.num}
              </div>
              <span
                className={`font-semibold hidden sm:inline ${
                  step >= s.num ? "text-[var(--foreground)]" : "text-[var(--foreground-muted)]"
                }`}
              >
                {s.label}
              </span>
            </div>
          ))}
        </div>

        {errorMsg && (
          <div className="p-4 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-500 text-xs flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}

        {/* Hidden File Input */}
        <input
          type="file"
          ref={fileInputRef}
          onChange={handleFileInputChange}
          accept=".csv,.txt,.tsv"
          className="hidden"
        />

        {/* Step 1: Drag & Drop Zone */}
        {step === 1 && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            onDragOver={handleDragOver}
            onDrop={handleDrop}
            onClick={() => fileInputRef.current?.click()}
            className="p-12 text-center space-y-4 cursor-pointer rounded-2xl border-2 border-dashed border-cyan-500/40 hover:border-cyan-500 bg-[var(--surface-elevated)] hover:bg-[var(--card-hover)] transition-all shadow-md"
          >
            <div className="w-16 h-16 rounded-2xl bg-cyan-500/10 border border-cyan-500/30 text-cyan-500 flex items-center justify-center mx-auto shadow-inner">
              {isReadingFile ? (
                <RefreshCw className="w-8 h-8 animate-spin" />
              ) : (
                <FileSpreadsheet className="w-8 h-8" />
              )}
            </div>
            <div>
              <h3 className="text-base font-bold text-[var(--foreground)]">
                {isReadingFile ? "Reading and parsing CSV structure..." : "Drag & Drop CSV / TSV Lead File Here"}
              </h3>
              <p className="text-xs mt-1 text-[var(--foreground-secondary)]">
                Supports .csv and .tsv files. Click anywhere to browse from your computer.
              </p>
            </div>
            <PillButton variant="cyan" size="sm" className="mx-auto pointer-events-none">
              <UploadCloud className="w-3.5 h-3.5" />
              <span>Select File from Computer</span>
            </PillButton>
          </motion.div>
        )}

        {/* Step 2: Column Mapping & Preview */}
        {step === 2 && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-6"
          >
            <GlassCard className="p-6 space-y-5">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-[var(--border-subtle)]">
                <div className="flex items-center gap-2">
                  <FileSpreadsheet className="w-5 h-5 text-cyan-500" />
                  <span className="text-sm font-extrabold text-[var(--foreground)]">{fileName}</span>
                  <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/30">
                    {parsedRows.length} Leads Detected
                  </span>
                </div>
                <button
                  onClick={() => {
                    setStep(1);
                    setParsedHeaders([]);
                    setParsedRows([]);
                  }}
                  className="text-xs text-cyan-600 dark:text-cyan-400 hover:underline font-semibold cursor-pointer"
                >
                  Choose Different File
                </button>
              </div>

              <h4 className="text-xs font-bold uppercase tracking-wider text-[var(--foreground-secondary)]">
                Map CSV Columns to Platform Fields
              </h4>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                {[
                  { field: "companyName", label: "Company Name *", required: true },
                  { field: "industry", label: "Industry Sector" },
                  { field: "city", label: "City / Hub" },
                  { field: "state", label: "State / Region" },
                  { field: "website", label: "Website Domain" },
                  { field: "productFit", label: "Software Requirement" },
                  { field: "contactEmail", label: "Corporate Desk Email" },
                  { field: "contactPhone", label: "Corporate Phone" },
                ].map((item) => (
                  <div
                    key={item.field}
                    className="p-3 rounded-xl bg-[var(--surface-elevated)] border border-[var(--border-subtle)] flex items-center justify-between gap-2"
                  >
                    <span className="text-xs font-semibold text-[var(--foreground)]">
                      {item.label}
                    </span>
                    <select
                      value={(columnMapping as any)[item.field]}
                      onChange={(e) =>
                        setColumnMapping({ ...columnMapping, [item.field]: e.target.value })
                      }
                      className="bg-[var(--card)] border border-[var(--border-subtle)] text-[var(--foreground)] text-xs rounded-lg px-2.5 py-1 focus:outline-none focus:border-cyan-500 cursor-pointer max-w-[160px]"
                    >
                      <option value="">-- Ignore --</option>
                      {parsedHeaders.map((h) => (
                        <option key={h} value={h}>
                          {h}
                        </option>
                      ))}
                    </select>
                  </div>
                ))}
              </div>

              {/* Sample Data Preview Table */}
              <div className="space-y-2 pt-2">
                <div className="text-[11px] font-bold text-[var(--foreground-secondary)] uppercase tracking-wider flex items-center gap-1.5">
                  <TableIcon className="w-3.5 h-3.5 text-cyan-500" />
                  <span>Preview First 3 Rows</span>
                </div>
                <div className="overflow-x-auto rounded-xl border border-[var(--border-subtle)]">
                  <table className="w-full text-left text-xs border-collapse">
                    <thead>
                      <tr className="bg-[var(--surface-elevated)] border-b border-[var(--border-subtle)]">
                        {parsedHeaders.slice(0, 5).map((h) => (
                          <th key={h} className="p-2.5 font-bold text-[var(--foreground-secondary)]">
                            {h}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {parsedRows.slice(0, 3).map((row, idx) => (
                        <tr key={idx} className="border-b border-[var(--border-subtle)] last:border-0 hover:bg-[var(--card-hover)]">
                          {parsedHeaders.slice(0, 5).map((h) => (
                            <td key={h} className="p-2.5 text-[var(--foreground)] max-w-[180px] truncate">
                              {row[h] || "—"}
                            </td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </GlassCard>

            <div className="flex justify-between items-center">
              <button
                onClick={() => setStep(1)}
                className="px-4 py-2 rounded-xl text-xs font-semibold text-[var(--foreground-secondary)] hover:text-[var(--foreground)] border border-[var(--border-subtle)] cursor-pointer flex items-center gap-1.5"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Back</span>
              </button>
              <button
                onClick={handleExecuteImport}
                disabled={isSubmitting}
                className="px-5 py-2.5 rounded-xl text-xs font-bold bg-cyan-500 text-slate-950 hover:bg-cyan-400 shadow-[0_0_15px_rgba(34,211,238,0.3)] flex items-center gap-2 cursor-pointer disabled:opacity-50"
              >
                {isSubmitting ? (
                  <>
                    <RefreshCw className="w-4 h-4 animate-spin" />
                    <span>Importing {parsedRows.length} Leads...</span>
                  </>
                ) : (
                  <>
                    <span>Process &amp; Ingest {parsedRows.length} Leads</span>
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>
            </div>
          </motion.div>
        )}

        {/* Step 3: Success Confirmation */}
        {step === 3 && importResult && (
          <motion.div
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
          >
            <GlassCard glow="emerald" className="p-8 text-center space-y-4">
              <div className="w-16 h-16 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-600 dark:text-emerald-400 flex items-center justify-center mx-auto shadow-sm">
                <CheckCircle2 className="w-8 h-8" />
              </div>
              <h2 className="text-2xl font-extrabold text-[var(--foreground)]">
                {importResult.imported_count} Leads Successfully Ingested!
              </h2>
              <p className="text-xs max-w-md mx-auto text-[var(--foreground-secondary)]">
                {importResult.duplicates_skipped > 0
                  ? `${importResult.duplicates_skipped} duplicate company records were automatically detected and safely skipped.`
                  : "All records passed deduplication and are now live in the B2B Unified Database."}
              </p>
              <div className="flex flex-wrap items-center justify-center gap-3 pt-3">
                <Link href="/database">
                  <PillButton variant="cyan" size="md">
                    <Layers className="w-4 h-4" />
                    <span>View in Lead Database</span>
                  </PillButton>
                </Link>
                <button
                  onClick={() => {
                    setStep(1);
                    setFileName(null);
                    setParsedHeaders([]);
                    setParsedRows([]);
                    setImportResult(null);
                  }}
                  className="px-4 py-2 rounded-full text-xs font-semibold text-[var(--foreground-secondary)] hover:text-[var(--foreground)] border border-[var(--border-subtle)] cursor-pointer"
                >
                  Import Another File
                </button>
              </div>
            </GlassCard>
          </motion.div>
        )}
      </div>
    </ProtectedRoute>
  );
}
