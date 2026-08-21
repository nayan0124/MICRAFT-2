"use client";

import React, { useState } from "react";
import { ProtectedRoute } from "@/components/shell/ProtectedRoute";
import { GlassCard } from "@/components/ui/GlassCard";
import { motion } from "framer-motion";
import {
  UploadCloud,
  FileSpreadsheet,
  CheckCircle2,
  ArrowRight,
  RefreshCw,
  Check
} from "lucide-react";

export default function ImportDataPage() {
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [fileName, setFileName] = useState<string | null>(null);
  const [isUploading, setIsUploading] = useState(false);

  const [columnMapping, setColumnMapping] = useState({
    companyName: "Company_Name",
    industry: "Industry_Sector",
    location: "City_Location",
    productFit: "Software_Requirement",
    contactName: "Decision_Maker",
    email: "Contact_Email",
  });

  const handleSimulateDrop = () => {
    setIsUploading(true);
    setTimeout(() => {
      setFileName("B2B_Leads_Pune_Manufacturing_Q3.csv");
      setIsUploading(false);
      setStep(2);
    }, 1200);
  };

  const handleFinishImport = () => {
    setStep(3);
  };

  return (
    <ProtectedRoute>
      <div className="max-w-4xl mx-auto space-y-6 px-4 py-6">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.38, ease: [0.16, 1, 0.3, 1] }}
        >
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold mb-2"
            style={{
              background: "rgba(200, 90, 50, 0.12)",
              color: "var(--color-accent-rust)",
              border: "1px solid rgba(200, 90, 50, 0.28)",
            }}
          >
            <UploadCloud className="w-3.5 h-3.5" />
            <span>Lead Data Ingestion</span>
          </div>
          <h1 className="font-serif text-4xl sm:text-5xl font-normal tracking-tight text-white">
            CSV / Excel Data Import
          </h1>
          <p className="text-sm mt-1 font-medium" style={{ color: "var(--color-text-muted)" }}>
            Import corporate registries or external lead lists with automatic column mapping & duplicate validation.
          </p>
        </motion.div>

        {/* 3 Step Indicator */}
        <div className="flex items-center justify-between p-3.5 rounded-2xl glass-card text-xs">
          {[
            { num: 1, label: "Upload File" },
            { num: 2, label: "Column Mapping & Validation" },
            { num: 3, label: "Import Complete" },
          ].map((s) => (
            <div key={s.num} className="flex items-center gap-2">
              <div
                className="w-6 h-6 rounded-full font-extrabold flex items-center justify-center text-xs"
                style={{
                  background: step >= s.num ? "rgba(200, 90, 50, 0.15)" : "rgba(107, 90, 80, 0.1)",
                  border: step >= s.num ? "1px solid rgba(200, 90, 50, 0.35)" : "1px solid rgba(107, 90, 80, 0.2)",
                  color: step >= s.num ? "var(--color-accent-rust)" : "var(--color-text-muted)",
                }}
              >
                {step > s.num ? <Check className="w-3.5 h-3.5" /> : s.num}
              </div>
              <span className="font-bold hidden sm:inline"
                style={{ color: step >= s.num ? "var(--color-text-primary)" : "var(--color-text-tertiary)" }}>
                {s.label}
              </span>
            </div>
          ))}
        </div>

        {/* Step 1: Drag & Drop Zone */}
        {step === 1 && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="glass-card card-hover p-12 text-center space-y-4 cursor-pointer"
            style={{
              border: "2px dashed rgba(200, 90, 50, 0.35)",
            }}
            onClick={handleSimulateDrop}
          >
            <div className="w-16 h-16 rounded-3xl flex items-center justify-center mx-auto"
              style={{
                background: "rgba(200, 90, 50, 0.12)",
                border: "1px solid rgba(200, 90, 50, 0.28)",
                color: "var(--color-accent-rust)",
              }}
            >
              {isUploading ? (
                <RefreshCw className="w-8 h-8 animate-spin" />
              ) : (
                <FileSpreadsheet className="w-8 h-8" />
              )}
            </div>
            <div>
              <h3 className="text-lg font-extrabold" style={{ color: "var(--color-text-primary)" }}>
                {isUploading ? "Reading CSV File Structure..." : "Drag & Drop CSV / XLSX Lead File Here"}
              </h3>
              <p className="text-xs mt-1 font-medium" style={{ color: "var(--color-text-muted)" }}>
                Supports .csv, .xlsx, .tsv up to 50MB. Click anywhere to select file.
              </p>
            </div>
            <button className="btn-rust text-xs mx-auto">
              <span>Select File from Computer</span>
            </button>
          </motion.div>
        )}

        {/* Step 2: Column Mapping Interface */}
        {step === 2 && (
          <div className="space-y-6">
            <div className="glass-card p-6 space-y-4">
              <div className="flex items-center justify-between pb-3" style={{ borderBottom: "1px solid var(--color-glass-border)" }}>
                <div className="flex items-center gap-2">
                  <FileSpreadsheet className="w-5 h-5" style={{ color: "var(--color-accent-rust)" }} />
                  <span className="text-sm font-extrabold" style={{ color: "var(--color-text-primary)" }}>{fileName}</span>
                  <span className="px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase"
                    style={{
                      background: "rgba(91, 142, 125, 0.12)",
                      color: "var(--color-accent-sage)",
                      border: "1px solid rgba(91, 142, 125, 0.28)",
                    }}
                  >
                    142 Rows Detected
                  </span>
                </div>
                <button
                  onClick={() => setStep(1)}
                  className="text-xs underline font-bold"
                  style={{ color: "var(--color-text-muted)" }}
                >
                  Change File
                </button>
              </div>

              <h4 className="text-xs font-extrabold uppercase tracking-wider" style={{ color: "var(--color-text-tertiary)" }}>
                Map CSV Headers to Micraft Platform Fields
              </h4>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {[
                  { field: "companyName", label: "Company Name *" },
                  { field: "industry", label: "Industry Sector" },
                  { field: "location", label: "City / Location" },
                  { field: "productFit", label: "Software Requirement" },
                  { field: "contactName", label: "Decision-Maker Name" },
                  { field: "email", label: "Corporate Email" },
                ].map((item) => (
                  <div key={item.field} className="p-3.5 rounded-xl flex items-center justify-between"
                    style={{
                      background: "rgba(107, 90, 80, 0.06)",
                      border: "1px solid var(--color-glass-border)",
                    }}
                  >
                    <span className="text-xs font-extrabold" style={{ color: "var(--color-text-primary)" }}>{item.label}</span>
                    <select
                      value={(columnMapping as any)[item.field]}
                      onChange={(e) =>
                        setColumnMapping({ ...columnMapping, [item.field]: e.target.value })
                      }
                      className="warm-search-input text-xs font-bold py-1 px-2.5 cursor-pointer"
                      style={{ width: "auto" }}
                    >
                      <option value="Company_Name">Company_Name</option>
                      <option value="Industry_Sector">Industry_Sector</option>
                      <option value="City_Location">City_Location</option>
                      <option value="Software_Requirement">Software_Requirement</option>
                      <option value="Decision_Maker">Decision_Maker</option>
                      <option value="Contact_Email">Contact_Email</option>
                    </select>
                  </div>
                ))}
              </div>
            </div>

            <div className="flex justify-end gap-3">
              <button onClick={() => setStep(1)} className="btn-outline-rust text-xs">
                Back
              </button>
              <button onClick={handleFinishImport} className="btn-rust text-xs">
                <span>Process & Import 142 Leads</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {/* Step 3: Success Confirmation */}
        {step === 3 && (
          <GlassCard glow className="p-8 text-center space-y-4">
            <div className="w-16 h-16 rounded-full flex items-center justify-center mx-auto"
              style={{
                background: "rgba(91, 142, 125, 0.15)",
                border: "1px solid rgba(91, 142, 125, 0.35)",
                color: "var(--color-accent-sage)",
              }}
            >
              <CheckCircle2 className="w-8 h-8" />
            </div>
            <h2 className="text-2xl font-black" style={{ color: "var(--color-text-primary)" }}>
              142 Leads Imported Successfully!
            </h2>
            <p className="text-xs max-w-md mx-auto font-medium" style={{ color: "var(--color-text-muted)" }}>
              3 duplicate records were routed to the <strong style={{ color: "var(--color-accent-rust)" }}>Data Review Queue</strong> for manual review. All valid leads are now searchable in your Lead Database.
            </p>
            <div className="flex items-center justify-center gap-3 pt-2">
              <button onClick={() => (window.location.href = "/database")} className="btn-rust text-xs">
                View Imported Leads
              </button>
              <button onClick={() => (window.location.href = "/review")} className="btn-outline-rust text-xs">
                Review 3 Duplicate Flags
              </button>
            </div>
          </GlassCard>
        )}
      </div>
    </ProtectedRoute>
  );
}
