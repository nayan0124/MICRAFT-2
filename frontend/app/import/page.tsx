"use client";

import React, { useState } from "react";
import { ProtectedRoute } from "@/components/shell/ProtectedRoute";
import { GlassCard } from "@/components/ui/GlassCard";
import { ClayButton } from "@/components/ui/ClayButton";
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
      <div className="max-w-4xl mx-auto space-y-6">
        {/* Header */}
        <div>
          <h1 className="text-2xl font-black text-[#04344C] dark:text-white tracking-tight flex items-center gap-2">
            <UploadCloud className="w-7 h-7 text-[#04344C] dark:text-[#B0EDF9]" />
            CSV / Excel Data Import
          </h1>
          <p className="text-xs text-[#0D4E67] dark:text-[#B0EDF9] mt-1 font-medium">
            Import corporate registries or external lead lists with automatic column mapping & duplicate validation.
          </p>
        </div>

        {/* 3 Step Indicator */}
        <div className="flex items-center justify-between p-3 rounded-2xl glass-panel border border-[#04344C]/15 dark:border-white/10 text-xs">
          {[
            { num: 1, label: "Upload File" },
            { num: 2, label: "Column Mapping & Validation" },
            { num: 3, label: "Import Complete" },
          ].map((s) => (
            <div key={s.num} className="flex items-center gap-2">
              <div
                className={`w-6 h-6 rounded-full font-bold flex items-center justify-center text-xs ${
                  step >= s.num
                    ? "bg-[#04344C] text-[#B0EDF9]"
                    : "bg-[#B0EDF9]/30 text-[#04344C] dark:bg-slate-800 dark:text-slate-400"
                }`}
              >
                {step > s.num ? <Check className="w-3.5 h-3.5" /> : s.num}
              </div>
              <span className={step >= s.num ? "text-[#04344C] dark:text-white font-extrabold" : "text-[#0D4E67] dark:text-slate-500 font-semibold"}>
                {s.label}
              </span>
            </div>
          ))}
        </div>

        {/* Step 1: Drag & Drop Zone */}
        {step === 1 && (
          <GlassCard
            glow
            className="p-12 border-2 border-dashed border-[#04344C]/40 dark:border-[#B0EDF9]/40 hover:border-[#04344C] text-center space-y-4 cursor-pointer transition-all"
            onClick={handleSimulateDrop}
          >
            <div className="w-16 h-16 rounded-3xl bg-[#04344C] text-[#B0EDF9] flex items-center justify-center mx-auto shadow-lg shadow-[#04344C]/30">
              {isUploading ? (
                <RefreshCw className="w-8 h-8 animate-spin" />
              ) : (
                <FileSpreadsheet className="w-8 h-8" />
              )}
            </div>
            <div>
              <h3 className="text-lg font-extrabold text-[#04344C] dark:text-white">
                {isUploading ? "Reading CSV File Structure..." : "Drag & Drop CSV / XLSX Lead File Here"}
              </h3>
              <p className="text-xs text-[#0D4E67] dark:text-slate-400 mt-1 font-medium">
                Supports .csv, .xlsx, .tsv up to 50MB. Click anywhere to select file.
              </p>
            </div>
            <ClayButton variant="primary" size="md" className="mx-auto">
              <span>Select File from Computer</span>
            </ClayButton>
          </GlassCard>
        )}

        {/* Step 2: Column Mapping Interface */}
        {step === 2 && (
          <div className="space-y-6">
            <GlassCard className="p-6 space-y-4">
              <div className="flex items-center justify-between border-b border-[#04344C]/15 dark:border-white/10 pb-3">
                <div className="flex items-center gap-2">
                  <FileSpreadsheet className="w-5 h-5 text-[#04344C] dark:text-[#B0EDF9]" />
                  <span className="text-sm font-bold text-[#04344C] dark:text-white">{fileName}</span>
                  <span className="px-2 py-0.5 rounded-md bg-[#B0EDF9]/40 text-[#04344C] dark:bg-emerald-500/20 dark:text-emerald-300 text-[10px] font-extrabold border border-[#04344C]/25">
                    142 Rows Detected
                  </span>
                </div>
                <button
                  onClick={() => setStep(1)}
                  className="text-xs text-[#0D4E67] dark:text-slate-400 hover:text-[#04344C] dark:hover:text-white underline font-bold"
                >
                  Change File
                </button>
              </div>

              <h4 className="text-xs font-extrabold text-[#0D4E67] dark:text-[#6ECFE3] uppercase tracking-wider">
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
                  <div key={item.field} className="p-3 rounded-xl bg-[#B0EDF9]/20 dark:bg-slate-900/60 border border-[#04344C]/20 dark:border-white/10 flex items-center justify-between">
                    <span className="text-xs font-bold text-[#04344C] dark:text-white">{item.label}</span>
                    <select
                      value={(columnMapping as any)[item.field]}
                      onChange={(e) =>
                        setColumnMapping({ ...columnMapping, [item.field]: e.target.value })
                      }
                      className="glass-input px-2.5 py-1 text-xs bg-[#F4FDFF] dark:bg-slate-900 text-[#04344C] dark:text-[#B0EDF9] font-bold"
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
            </GlassCard>

            <div className="flex justify-end gap-3">
              <ClayButton variant="ghost" onClick={() => setStep(1)}>
                Back
              </ClayButton>
              <ClayButton variant="primary" onClick={handleFinishImport}>
                <span>Process & Import 142 Leads</span>
                <ArrowRight className="w-4 h-4" />
              </ClayButton>
            </div>
          </div>
        )}

        {/* Step 3: Success Confirmation */}
        {step === 3 && (
          <GlassCard glow className="p-8 text-center space-y-4 bg-gradient-to-tr from-[#04344C] to-[#0A5B82] text-white">
            <div className="w-16 h-16 rounded-full bg-[#B0EDF9]/20 text-[#B0EDF9] flex items-center justify-center mx-auto shadow-lg shadow-[#04344C]/30">
              <CheckCircle2 className="w-8 h-8 text-[#B0EDF9]" />
            </div>
            <h2 className="text-2xl font-black text-white">142 Leads Imported Successfully!</h2>
            <p className="text-xs text-[#B0EDF9] max-w-md mx-auto font-medium">
              3 duplicate records were routed to the <strong className="text-white">Data Review Queue</strong> for manual review. All valid leads are now searchable in your Lead Database.
            </p>
            <div className="flex items-center justify-center gap-3 pt-2">
              <ClayButton variant="primary" onClick={() => (window.location.href = "/database")}>
                View Imported Leads
              </ClayButton>
              <ClayButton variant="secondary" onClick={() => (window.location.href = "/review")}>
                Review 3 Duplicate Flags
              </ClayButton>
            </div>
          </GlassCard>
        )}
      </div>
    </ProtectedRoute>
  );
}
