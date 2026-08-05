"use client";

import React, { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import { ProtectedRoute } from "@/components/shell/ProtectedRoute";
import { GlassCard } from "@/components/ui/GlassCard";
import { ClayButton } from "@/components/ui/ClayButton";
import { ScoreGauge } from "@/components/ui/ScoreGauge";
import { OpportunityBadge } from "@/components/ui/OpportunityBadge";
import { SkeletonLoader } from "@/components/ui/SkeletonLoader";
import { Toast, ToastProps } from "@/components/ui/Toast";
import { api } from "@/lib/api";
import { Company } from "@/app/discovery/page";
import { AnimatePresence } from "framer-motion";
import {
  ArrowLeft,
  Building2,
  Globe,
  MapPin,
  Users,
  ShieldCheck,
  Sparkles,
  RefreshCw,
  ExternalLink,
  CheckCircle2
} from "lucide-react";

export default function CompanyDetailPage() {
  const params = useParams();
  const router = useRouter();
  const companyId = Number(params?.id);

  const [company, setCompany] = useState<Company | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isClassifying, setIsClassifying] = useState(false);
  const [signals, setSignals] = useState<string[]>([]);
  const [explanation, setExplanation] = useState<string>("");
  const [toasts, setToasts] = useState<ToastProps[]>([]);

  const addToast = (message: string, type: "success" | "error" | "info" = "info") => {
    const id = Date.now().toString();
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4000);
  };

  const loadDetail = async () => {
    if (!companyId) return;
    setIsLoading(true);
    try {
      const data = await api.getCompanyDetail(companyId);
      setCompany(data);
    } catch (err: any) {
      addToast(err.message || "Failed to load company detail", "error");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadDetail();
  }, [companyId]);

  const handleRunAI = async () => {
    if (!companyId) return;
    setIsClassifying(true);
    try {
      const res = await api.classifyCompany(companyId);
      setSignals(res.signals_detected || []);
      setExplanation(res.explanation || "");
      addToast(`AI classification updated! Score: ${Math.round(res.confidence * 100)}%`, "success");
      await loadDetail();
    } catch (err: any) {
      addToast("Failed to run AI classification", "error");
    } finally {
      setIsClassifying(false);
    }
  };

  if (isLoading) {
    return (
      <ProtectedRoute>
        <div className="space-y-6 max-w-5xl mx-auto">
          <SkeletonLoader type="card" count={2} />
        </div>
      </ProtectedRoute>
    );
  }

  if (!company) {
    return (
      <ProtectedRoute>
        <div className="text-center py-12">
          <Building2 className="w-12 h-12 text-[#0D4E67] dark:text-[#6ECFE3] mx-auto mb-3" />
          <h2 className="text-xl font-bold text-[#04344C] dark:text-white">Company Record Not Found</h2>
          <ClayButton variant="primary" className="mt-4" onClick={() => router.push("/discovery")}>
            Return to Discovery
          </ClayButton>
        </div>
      </ProtectedRoute>
    );
  }

  return (
    <ProtectedRoute>
      <div className="max-w-5xl mx-auto space-y-6">
        {/* Toast Container */}
        <div className="fixed bottom-6 right-6 z-50 flex flex-col gap-2 pointer-events-none">
          <AnimatePresence>
            {toasts.map((t) => (
              <div key={t.id} className="pointer-events-auto">
                <Toast id={t.id} message={t.message} type={t.type} onClose={(id) => setToasts((prev) => prev.filter((item) => item.id !== id))} />
              </div>
            ))}
          </AnimatePresence>
        </div>

        {/* Back Link */}
        <button
          onClick={() => router.push("/discovery")}
          className="inline-flex items-center gap-2 text-xs font-bold text-[#0D4E67] hover:text-[#04344C] dark:text-[#B0EDF9] dark:hover:text-white transition-colors uppercase tracking-wider"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Search Results
        </button>

        {/* Header Hero Glass Card */}
        <GlassCard className="p-8 relative overflow-hidden border-[#04344C]/20 dark:border-white/15">
          <div className="flex flex-col md:flex-row md:items-start justify-between gap-6">
            <div className="space-y-3 flex-1">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-2xl bg-[#04344C] border border-[#B0EDF9]/30 flex items-center justify-center text-[#B0EDF9] font-black text-xl shadow-md">
                  {company.name.charAt(0)}
                </div>
                <div>
                  <h1 className="text-2xl font-black text-[#04344C] dark:text-white tracking-tight">
                    {company.name}
                  </h1>
                  <p className="text-xs text-[#0D4E67] dark:text-[#6ECFE3] font-bold">
                    {company.industry} {company.sub_industry && `• ${company.sub_industry}`}
                  </p>
                </div>
              </div>

              {/* Description */}
              <p className="text-sm text-[#0D4E67] dark:text-slate-300 leading-relaxed max-w-3xl font-medium">
                {company.description}
              </p>

              {/* Metadata Badges */}
              <div className="flex flex-wrap items-center gap-4 text-xs pt-2 font-bold">
                {company.website && (
                  <a
                    href={company.website}
                    target="_blank"
                    rel="noreferrer"
                    className="flex items-center gap-1.5 text-[#04344C] dark:text-[#B0EDF9] hover:underline"
                  >
                    <Globe className="w-4 h-4" />
                    <span>Website</span>
                    <ExternalLink className="w-3 h-3" />
                  </a>
                )}
                {company.city && (
                  <span className="flex items-center gap-1.5 text-[#0D4E67] dark:text-slate-400">
                    <MapPin className="w-4 h-4 text-[#04344C] dark:text-[#B0EDF9]" />
                    {company.city}, {company.state && `${company.state}, `}{company.country}
                  </span>
                )}
                {company.size_range && (
                  <span className="flex items-center gap-1.5 text-[#0D4E67] dark:text-slate-400">
                    <Users className="w-4 h-4 text-[#2E7E99]" />
                    {company.size_range} Employees (~{company.employee_count_approx})
                  </span>
                )}
              </div>
            </div>

            {/* Run AI Opportunity Trigger */}
            <div className="flex flex-col items-end gap-3 shrink-0">
              <ClayButton
                variant="primary"
                size="md"
                onClick={handleRunAI}
                disabled={isClassifying}
              >
                {isClassifying ? (
                  <>
                    <RefreshCw className="w-4 h-4 animate-spin" />
                    <span>Evaluating Signals...</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="w-4 h-4" />
                    <span>Run AI Classification</span>
                  </>
                )}
              </ClayButton>
              <span className="text-[11px] text-[#0D4E67] dark:text-slate-400 font-semibold">
                Rule-based B2B signal analyzer
              </span>
            </div>
          </div>
        </GlassCard>

        {/* Phase 3 Product Opportunity Analysis Card */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <GlassCard className="md:col-span-2 p-6 space-y-4 border-[#04344C]/20 dark:border-white/15">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold text-[#04344C] dark:text-white flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-[#04344C] dark:text-[#B0EDF9]" />
                Detected Software Opportunity
              </h2>
              <OpportunityBadge
                opportunity={company.product_opportunity}
                confidence={company.opportunity_confidence}
                size="lg"
              />
            </div>

            <p className="text-xs text-[#0D4E67] dark:text-slate-300 leading-relaxed font-medium">
              {explanation ||
                `Company has been scanned against Micraft Solution's target criteria for Manufacturing Execution Systems (MES), Document Management Systems (DMS), and Courier Management Software.`}
            </p>

            {/* Signal checklist */}
            <div className="pt-3 border-t border-[#04344C]/15 dark:border-white/10 space-y-2">
              <span className="text-xs font-extrabold text-[#0D4E67] dark:text-[#6ECFE3] uppercase tracking-wider">
                Extracted B2B Operational Signals:
              </span>
              <div className="flex flex-wrap gap-2">
                {(signals.length > 0
                  ? signals
                  : ["industry taxonomy match", "business type classification", "public operations registry"]
                ).map((sig, idx) => (
                  <span
                    key={idx}
                    className="px-2.5 py-1 rounded-lg bg-[#B0EDF9]/30 text-[#04344C] dark:text-[#B0EDF9] text-xs font-extrabold flex items-center gap-1 border border-[#04344C]/25 dark:border-white/20"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5 text-[#04344C] dark:text-[#B0EDF9]" />
                    {sig}
                  </span>
                ))}
              </div>
            </div>
          </GlassCard>

          {/* Confidence Gauge Tile */}
          <GlassCard className="p-6 flex flex-col items-center justify-center text-center">
            <ScoreGauge score={company.opportunity_confidence} label="Opportunity Score" size={130} />
            <p className="text-[11px] text-[#0D4E67] dark:text-slate-400 mt-4 font-bold">
              Confidence index derived from public B2B signals
            </p>
          </GlassCard>
        </div>

        {/* Public Data Privacy Standard Notice */}
        <div className="p-4 rounded-2xl bg-[#B0EDF9]/40 border border-[#04344C]/25 text-[#04344C] dark:text-[#B0EDF9] dark:bg-[#0A5B82]/30 dark:border-[#B0EDF9]/30 text-xs flex items-center gap-3 font-bold">
          <ShieldCheck className="w-5 h-5 shrink-0 text-[#04344C] dark:text-[#B0EDF9]" />
          <div>
            <span className="font-extrabold">Public Data Privacy Standard Enforced:</span> Only publicly available, legally accessible corporate business metadata is stored. Personal phone numbers and non-public data are excluded.
          </div>
        </div>
      </div>
    </ProtectedRoute>
  );
}
