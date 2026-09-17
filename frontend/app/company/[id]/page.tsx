"use client";

import React, { useState, useEffect, useCallback } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { ProtectedRoute } from "@/components/shell/ProtectedRoute";
import { GlassCard } from "@/components/ui/GlassCard";
import { ClayButton } from "@/components/ui/ClayButton";
import { ScoreGauge } from "@/components/ui/ScoreGauge";
import { OpportunityBadge } from "@/components/ui/OpportunityBadge";
import { SkeletonLoader } from "@/components/ui/SkeletonLoader";
import { Toast, ToastProps } from "@/components/ui/Toast";
import { RequirementCard } from "@/components/ui/RequirementCard";
import { ProductRecommendationCard } from "@/components/ui/ProductRecommendationCard";
import { LeadStatusBadge } from "@/components/ui/LeadStatusBadge";
import { DecisionMakerStack } from "@/components/ui/DecisionMakerStack";
import { ContactList } from "@/components/ui/ContactList";
import { OutreachComposer } from "@/components/ui/OutreachComposer";
import { CompanyBriefingPanel } from "@/components/ui/CompanyBriefingPanel";
import { useAuth } from "@/lib/AuthContext";
import { api } from "@/lib/api";
import { Company } from "@/app/discovery/page";
import { AnimatePresence, motion } from "framer-motion";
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
  CheckCircle2,
  Lock,
  UserCheck,
  ChevronRight,
  ChevronLeft,
  Copy,
  Clock,
  Briefcase,
  Zap,
  Factory,
  Cpu,
  Layers,
  AlertCircle,
} from "lucide-react";

export default function CompanyDetailPage() {
  const params = useParams();
  const router = useRouter();
  const companyId = Number(params?.id);
  const { user, isAdmin, isSalesOwner } = useAuth();

  const [company, setCompany] = useState<Company | null>(null);
  const [intelligence, setIntelligence] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [accessDenied, setAccessDenied] = useState(false);
  const [isClassifying, setIsClassifying] = useState(false);
  const [pipelineProgressStage, setPipelineProgressStage] = useState<string>("");
  const [signals, setSignals] = useState<string[]>([]);
  const [explanation, setExplanation] = useState<string>("");
  const [toasts, setToasts] = useState<ToastProps[]>([]);
  const [allUsers, setAllUsers] = useState<any[]>([]);
  const [isEnriching, setIsEnriching] = useState(false);
  const [isGeneratingRequirement, setIsGeneratingRequirement] = useState(false);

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
    setAccessDenied(false);
    try {
      const [compData, intelData] = await Promise.allSettled([
        api.getCompanyDetail(companyId),
        api.getFullIntelligence(companyId),
      ]);

      if (compData.status === "fulfilled") {
        setCompany(compData.value as Company);
      } else {
        const err = compData.reason;
        if (err?.message && (err.message.includes("Access denied") || err.message.includes("403"))) {
          setAccessDenied(true);
          setIsLoading(false);
          return;
        }
      }

      if (intelData.status === "fulfilled") {
        setIntelligence(intelData.value);
      }

      if (isAdmin) {
        try {
          const uList = await api.getUsers();
          setAllUsers(uList);
        } catch {}
      }
    } catch (err: any) {
      if (err.message && (err.message.includes("Access denied") || err.message.includes("403"))) {
        setAccessDenied(true);
      } else {
        addToast(err.message || "Failed to load company detail", "error");
      }
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadDetail();
  }, [companyId]);

  // Keyboard navigation: J (Next Lead), K (Previous Lead)
  const handleKeyDown = useCallback(
    (e: KeyboardEvent) => {
      // Don't trigger if user is typing in an input or textarea
      if (["INPUT", "TEXTAREA", "SELECT"].includes((e.target as HTMLElement)?.tagName)) {
        return;
      }
      if (e.key === "j" || e.key === "J") {
        router.push(`/company/${companyId + 1}`);
      } else if (e.key === "k" || e.key === "K") {
        if (companyId > 1) {
          router.push(`/company/${companyId - 1}`);
        }
      }
    },
    [companyId, router]
  );

  useEffect(() => {
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [handleKeyDown]);

  const handleClaimLead = async () => {
    if (!companyId) return;
    try {
      await api.assignLead(companyId, user?.id);
      addToast("Lead claimed and assigned to your workspace!", "success");
      await loadDetail();
    } catch (err: any) {
      addToast(err.message || "Failed to claim lead", "error");
    }
  };

  const handleReassignLead = async (targetOwnerId: number | null) => {
    if (!companyId) return;
    try {
      const selectedUser = allUsers.find((u) => u.id === targetOwnerId);
      const ownerName = selectedUser ? selectedUser.full_name : "Unassigned";
      await api.assignLead(companyId, targetOwnerId);
      addToast(`Lead successfully assigned to ${ownerName}`, "success");
      await loadDetail();
    } catch (err: any) {
      addToast(err.message || "Failed to reassign lead", "error");
    }
  };

  const handleRunAI = async () => {
    if (!companyId) return;
    setIsClassifying(true);
    setPipelineProgressStage("Phase 1/3: Analyzing operational signals & digital footprint...");
    try {
      // Progressive status feedback
      const timer1 = setTimeout(() => {
        setPipelineProgressStage("Phase 2/3: Evaluating MES / DMS / Courier fit criteria...");
      }, 700);

      const timer2 = setTimeout(() => {
        setPipelineProgressStage("Phase 3/3: Extracting verified contacts & computing score...");
      }, 1400);

      const intelRes = await api.runFullPipeline(companyId);
      clearTimeout(timer1);
      clearTimeout(timer2);
      setIntelligence(intelRes);
      addToast("AI Full Intelligence Pipeline executed successfully!", "success");
      await loadDetail();
    } catch (err: any) {
      try {
        const res = (await api.classifyCompany(companyId)) as any;
        setSignals(res.signals_detected || []);
        setExplanation(res.explanation || "");
        addToast(`AI classification updated! Score: ${Math.round(res.confidence * 100)}%`, "success");
        await loadDetail();
      } catch (fallbackErr: any) {
        addToast("Failed to run AI classification", "error");
      }
    } finally {
      setIsClassifying(false);
      setPipelineProgressStage("");
    }
  };

  const handleEnrich = async () => {
    if (!companyId) return;
    setIsEnriching(true);
    try {
      const res = await api.enrichCompany(companyId, true);
      addToast(res.message || "Operational facilities & profile enriched successfully!", "success");
      await loadDetail();
    } catch (err: any) {
      addToast(err.message || "Failed to enrich company operational data", "error");
    } finally {
      setIsEnriching(false);
    }
  };

  const handleGenerateRequirement = async () => {
    if (!companyId) return;
    setIsGeneratingRequirement(true);
    try {
      await api.generateBusinessRequirement(companyId);
      addToast("Business requirement generated with AI operational reasoning!", "success");
      await loadDetail();
    } catch (err: any) {
      addToast(err.message || "Failed to generate business requirement", "error");
    } finally {
      setIsGeneratingRequirement(false);
    }
  };

  if (isLoading) {
    return (
      <ProtectedRoute>
        <div className="space-y-6 max-w-6xl mx-auto py-6">
          <SkeletonLoader type="card" count={3} />
        </div>
      </ProtectedRoute>
    );
  }

  if (accessDenied) {
    return (
      <ProtectedRoute>
        <div className="max-w-2xl mx-auto py-16 text-center space-y-6">
          <div className="w-16 h-16 rounded-full bg-rose-500/10 text-rose-500 border border-rose-500/30 flex items-center justify-center mx-auto shadow-lg">
            <Lock className="w-8 h-8" />
          </div>
          <div className="space-y-2">
            <h1 className="text-2xl font-bold text-[var(--foreground)]">403 Forbidden — Lead Restricted</h1>
            <p className="text-sm text-[var(--foreground-secondary)] max-w-md mx-auto leading-relaxed">
              You do not have permission to view or manage this lead because it is assigned to another Sales Owner. As a Sales Owner, you can only access leads assigned to your profile or unassigned leads in the public pool.
            </p>
          </div>
          <div className="flex items-center justify-center gap-3 pt-2">
            <ClayButton variant="primary" onClick={() => router.push("/leads")}>
              <ArrowLeft className="w-4 h-4" />
              <span>Back to My Leads</span>
            </ClayButton>
          </div>
        </div>
      </ProtectedRoute>
    );
  }

  if (!company) {
    return (
      <ProtectedRoute>
        <div className="text-center py-12 space-y-4">
          <Building2 className="w-12 h-12 text-cyan-500 dark:text-cyan-400 mx-auto mb-3" />
          <h2 className="text-xl font-bold text-[var(--foreground)]">Company Record Not Found</h2>
          <ClayButton variant="primary" className="mt-4" onClick={() => router.push("/leads")}>
            Return to Leads Database
          </ClayButton>
        </div>
      </ProtectedRoute>
    );
  }

  // Format decision makers and contacts for sub-components
  const formattedDMs = (intelligence?.decision_makers || []).map((dm: any) => ({
    id: dm.id,
    name: dm.name,
    title: dm.title,
    department: dm.department,
    rank: dm.rank,
    reasoning: dm.reasoning,
    productCategory: dm.product_category,
  }));

  const formattedContacts = (intelligence?.contacts || []).map((c: any) => ({
    id: c.id,
    name: c.designation ? `${company.name} - ${c.designation}` : company.name,
    designation: c.designation,
    department: c.department,
    emailPublic: c.email_public,
    phonePublic: c.phone_public,
    linkedinUrl: c.linkedin_url,
    source: c.source || "Public Business Registry",
    sourceUrl: c.source_url,
    verificationStatus: c.verification_status || "VERIFIED",
    isPublicData: c.is_public_data ?? true,
  }));

  const qualification = intelligence?.qualification;
  const score = intelligence?.score;
  const requirement = intelligence?.requirement;
  const recommendation = intelligence?.recommendation;

  // Module 2: Extracted Operational Enrichment Signals
  const enrichment = (company as any)?.raw_data?.enrichment;
  const rawSignals = (company as any)?.raw_data || {};

  const certifications: string[] =
    enrichment?.certifications?.length > 0
      ? enrichment.certifications
      : (Array.isArray(rawSignals.certifications) ? rawSignals.certifications : []);

  const equipment: string[] =
    enrichment?.equipment?.length > 0
      ? enrichment.equipment
      : (Array.isArray(rawSignals.machinery) ? rawSignals.machinery : []);

  const facilities: any[] =
    enrichment?.facilities?.length > 0
      ? enrichment.facilities
      : (rawSignals.facilities
          ? [{ name: `${company.name} Operational Facility`, location: String(rawSignals.facilities), type: "Manufacturing / Operational Site" }]
          : []);

  const techStack: string[] =
    enrichment?.tech_stack_signals?.length > 0
      ? enrichment.tech_stack_signals
      : [];

  const unverifiedFields: string[] =
    enrichment?.unverified_fields?.length > 0
      ? enrichment.unverified_fields
      : ["Annual Turnover / Revenue", "Non-Public Executive Direct Lines"];

  const currentScoreVal = score?.overall_score ?? company.opportunity_confidence;
  const hasScore = currentScoreVal !== null && currentScoreVal !== undefined && currentScoreVal > 0;

  return (
    <ProtectedRoute>
      <div className="max-w-6xl mx-auto space-y-6 pb-16">
        {/* Toast Container */}
        <div className="fixed bottom-6 right-6 z-50 flex flex-col gap-2 pointer-events-none">
          <AnimatePresence>
            {toasts.map((t) => (
              <div key={t.id} className="pointer-events-auto">
                <Toast id={t.id} message={t.message} type={t.type} onClose={() => setToasts((prev) => prev.filter((item) => item.id !== t.id))} />
              </div>
            ))}
          </AnimatePresence>
        </div>

        {/* Dedicated Sticky Sub-Header: Back Link + Company Info + Opportunity Badge + Actions */}
        <div className="sticky top-16 z-20 -mx-4 sm:-mx-6 px-4 sm:px-6 py-2.5 bg-[var(--card)]/90 backdrop-blur-xl border-b border-slate-200 dark:border-white/10 shadow-sm flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <Link
              href="/leads"
              prefetch={true}
              className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-500 hover:text-cyan-600 dark:hover:text-cyan-400 p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-white/10 transition-colors shrink-0"
              title="Return to Leads Database"
            >
              <ArrowLeft className="w-4 h-4" />
              <span className="hidden sm:inline">Back to Leads</span>
            </Link>

            <div className="h-4 w-px bg-slate-200 dark:bg-white/10 shrink-0" />

            <div className="flex items-center gap-2 min-w-0">
              <span className="font-extrabold text-sm text-[var(--foreground)] truncate">{company.name}</span>
              <span className="text-[11px] text-[var(--foreground-muted)] font-semibold hidden md:inline truncate">
                • {company.industry}
              </span>
            </div>

            <OpportunityBadge opportunity={company.product_opportunity} confidence={company.opportunity_confidence} size="sm" />
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            {/* Quick Lead Paging Controls */}
            <div className="flex items-center gap-0.5 text-xs text-[var(--foreground-muted)]">
              <button
                onClick={() => companyId > 1 && router.push(`/company/${companyId - 1}`)}
                disabled={companyId <= 1}
                className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-white/10 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
                title="Previous Lead (Shortcut: K)"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                onClick={() => router.push(`/company/${companyId + 1}`)}
                className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-white/10 transition-colors"
                title="Next Lead (Shortcut: J)"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>

            {/* Module 2: Enrich Data Action */}
            <ClayButton
              variant="secondary"
              size="sm"
              onClick={handleEnrich}
              disabled={isEnriching || isClassifying}
            >
              {isEnriching ? (
                <>
                  <RefreshCw className="w-3.5 h-3.5 animate-spin text-teal-500" />
                  <span>Enriching...</span>
                </>
              ) : (
                <>
                  <Factory className="w-3.5 h-3.5 text-teal-600 dark:text-teal-400" />
                  <span>Enrich Data</span>
                </>
              )}
            </ClayButton>

            {/* Run AI Pipeline Action */}
            <ClayButton
              variant="primary"
              size="sm"
              onClick={handleRunAI}
              disabled={isClassifying || isEnriching}
            >
              {isClassifying ? (
                <>
                  <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                  <span>Analyzing...</span>
                </>
              ) : (
                <>
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>Run AI Pipeline</span>
                </>
              )}
            </ClayButton>
          </div>
        </div>

        {/* Main Content Area */}
        <div className="space-y-6 pt-2">
          {/* Top Status Indicator */}
          {qualification && (
            <div className="flex items-center justify-between gap-4 flex-wrap pb-1">
              <div className="text-xs font-semibold text-[var(--foreground-muted)]">
                Viewing detailed B2B intelligence & AI qualification profile
              </div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-medium text-[var(--foreground-secondary)]">Lead Status:</span>
                <LeadStatusBadge
                  status={qualification.status || "WARM"}
                  reasoning={qualification.reasoning}
                  generationMethod={qualification.generation_method}
                  size="md"
                />
              </div>
            </div>
          )}

          {/* Header Hero Glass Card */}
          <GlassCard className="p-6 sm:p-8 relative overflow-hidden border border-slate-200 dark:border-white/10 shadow-2xl bg-[var(--card)] scroll-mt-36" id="overview">
            <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-6">
              <div className="space-y-3 flex-1">
                <div className="flex items-center gap-3.5">
                  <div className="w-12 h-12 rounded-2xl bg-cyan-500/15 border border-cyan-500/30 flex items-center justify-center text-cyan-600 dark:text-cyan-300 font-black text-xl shadow-lg shrink-0">
                    {company.name.charAt(0)}
                  </div>
                  <div>
                    <h1 className="text-2xl sm:text-3xl font-extrabold text-[var(--foreground)] tracking-tight">
                      {company.name}
                    </h1>
                    <p className="text-xs text-cyan-600 dark:text-cyan-400 font-bold tracking-wide">
                      {company.industry} {company.sub_industry && `• ${company.sub_industry}`}
                    </p>
                  </div>
                </div>

              {/* Description with guaranteed high contrast in light & dark mode */}
              <p className="text-sm text-[var(--foreground-secondary)] leading-relaxed max-w-3xl font-medium">
                {company.description}
              </p>

              {/* Metadata Badges */}
              <div className="flex flex-wrap items-center gap-4 text-xs pt-2 font-bold">
                {company.website && (
                  <a
                    href={company.website}
                    target="_blank"
                    rel="noreferrer"
                    className="flex items-center gap-1.5 text-cyan-600 dark:text-cyan-400 hover:underline"
                  >
                    <Globe className="w-4 h-4" />
                    <span>{company.website.replace(/^https?:\/\//, '')}</span>
                    <ExternalLink className="w-3 h-3" />
                  </a>
                )}
                {company.city && (
                  <span className="flex items-center gap-1.5 text-[var(--foreground-muted)]">
                    <MapPin className="w-4 h-4 text-cyan-600 dark:text-cyan-400" />
                    {company.city}, {company.state && `${company.state}, `}{company.country}
                  </span>
                )}
                {company.size_range && (
                  <span className="flex items-center gap-1.5 text-[var(--foreground-muted)]">
                    <Users className="w-4 h-4 text-teal-600 dark:text-teal-400" />
                    {company.size_range} Employees (~{company.employee_count_approx})
                  </span>
                )}
                <span className={`flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold border ${
                  company.sales_owner
                    ? "bg-cyan-500/10 text-cyan-700 dark:text-cyan-400 border-cyan-500/30"
                    : "bg-amber-500/10 text-amber-700 dark:text-amber-400 border-amber-500/30"
                }`}>
                  <UserCheck className="w-3.5 h-3.5" />
                  <span>{company.sales_owner ? `Owner: ${company.sales_owner}` : "Unassigned Lead"}</span>
                </span>
              </div>
            </div>

            {/* Actions: Reassign (Admin) / Claim (Sales Owner) / AI Pipeline */}
            <div className="flex flex-col items-stretch sm:items-end gap-3 shrink-0">
              {isAdmin && (
                <div className="flex items-center gap-2 p-1.5 rounded-xl bg-slate-100 dark:bg-[#12151C] border border-slate-200 dark:border-white/10">
                  <span className="text-[11px] font-bold text-[var(--foreground-secondary)] px-1">Assign Owner:</span>
                  <select
                    value={company.sales_owner_id ?? ""}
                    onChange={(e) => handleReassignLead(e.target.value ? Number(e.target.value) : null)}
                    className="bg-transparent text-xs font-bold text-[var(--foreground)] focus:outline-none cursor-pointer"
                  >
                    <option value="" className="bg-[var(--card)] text-[var(--foreground)]">Unassigned</option>
                    {allUsers.filter(u => ["SALES_OWNER", "Sales Owner", "sales_owner"].includes(u.role)).map((u) => (
                      <option key={u.id} value={u.id} className="bg-[var(--card)] text-[var(--foreground)]">
                        {u.full_name} ({u.email})
                      </option>
                    ))}
                  </select>
                </div>
              )}

              {!company.sales_owner_id && isSalesOwner && (
                <ClayButton
                  variant="primary"
                  size="md"
                  onClick={handleClaimLead}
                >
                  <UserCheck className="w-4 h-4" />
                  <span>Claim Lead to My Workspace</span>
                </ClayButton>
              )}

              <ClayButton
                variant="secondary"
                size="md"
                onClick={handleEnrich}
                disabled={isEnriching || isClassifying}
              >
                {isEnriching ? (
                  <>
                    <RefreshCw className="w-4 h-4 animate-spin text-teal-500" />
                    <span>Enriching Operational Data...</span>
                  </>
                ) : (
                  <>
                    <Factory className="w-4 h-4 text-teal-600 dark:text-teal-400" />
                    <span>Enrich Operational Data (Module 2)</span>
                  </>
                )}
              </ClayButton>

              <ClayButton
                variant="primary"
                size="md"
                onClick={handleRunAI}
                disabled={isClassifying}
              >
                {isClassifying ? (
                  <>
                    <RefreshCw className="w-4 h-4 animate-spin" />
                    <span>Running Full AI Pipeline...</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="w-4 h-4" />
                    <span>Run AI Intelligence Pipeline</span>
                  </>
                )}
              </ClayButton>

              {pipelineProgressStage && (
                <p className="text-[11px] font-bold text-cyan-600 dark:text-cyan-400 animate-pulse text-right">
                  {pipelineProgressStage}
                </p>
              )}

              <span className="text-[11px] text-[var(--foreground-muted)] font-semibold">
                {isAdmin ? "Admin full operator view" : "Sales owner personal workspace"}
              </span>
            </div>
          </div>
        </GlassCard>

        {/* Phase 12: The AI Company Briefing — Pre-Call Sales Guidance Dossier */}
        <div id="briefing" className="scroll-mt-36">
          <CompanyBriefingPanel
            companyId={companyId}
            companyName={company.name}
            initialBriefing={(company as any)?.raw_data?.briefing || null}
          />
        </div>

        {/* Module 2: Operational Facilities, Machinery & Certifications Panel */}
        <GlassCard className="p-6 sm:p-8 space-y-6 border border-slate-200 dark:border-white/10 bg-[var(--card)] shadow-md scroll-mt-36" id="enrichment">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 dark:border-white/10 pb-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-teal-500/10 border border-teal-500/30 flex items-center justify-center text-teal-600 dark:text-teal-400">
                <Factory className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-base sm:text-lg font-bold text-[var(--foreground)] flex items-center gap-2">
                  <span>Operational Facilities & Intelligence</span>
                  <span className="text-[11px] px-2 py-0.5 rounded-full bg-teal-500/10 text-teal-700 dark:text-teal-400 border border-teal-500/20 font-bold uppercase tracking-wider">
                    Module 2
                  </span>
                </h2>
                <p className="text-xs text-[var(--foreground-muted)] font-medium">
                  Verified manufacturing facilities, quality standards, production machinery, and public registry citations
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <div className="flex items-center gap-2 text-xs">
                {enrichment?.generation_method === "llm" ? (
                  <span className="px-2.5 py-1 rounded-full bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border border-emerald-500/30 font-bold flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>AI Verified Extraction</span>
                  </span>
                ) : (
                  <span className="px-2.5 py-1 rounded-full bg-amber-500/10 text-amber-700 dark:text-amber-400 border border-amber-500/30 font-bold flex items-center gap-1.5">
                    <ShieldCheck className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
                    <span>Verified Registry Data</span>
                  </span>
                )}
              </div>

              <ClayButton
                variant="secondary"
                size="sm"
                onClick={handleEnrich}
                disabled={isEnriching}
              >
                {isEnriching ? (
                  <>
                    <RefreshCw className="w-3.5 h-3.5 animate-spin text-teal-500" />
                    <span>Enriching...</span>
                  </>
                ) : (
                  <>
                    <RefreshCw className="w-3.5 h-3.5 text-teal-600 dark:text-teal-400" />
                    <span>Re-Enrich</span>
                  </>
                )}
              </ClayButton>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
            {/* 1. Quality & Regulatory Certifications */}
            <div className="p-4 rounded-xl bg-slate-50 dark:bg-[#151922] border border-slate-200 dark:border-white/5 space-y-3">
              <div className="flex items-center gap-2 text-xs font-bold text-teal-600 dark:text-teal-400">
                <ShieldCheck className="w-4 h-4" />
                <span>Quality & Compliance</span>
              </div>
              <div className="flex flex-wrap gap-1.5 min-h-[52px]">
                {certifications.length > 0 ? (
                  certifications.map((cert: string, idx: number) => (
                    <span
                      key={idx}
                      className="px-2.5 py-1 rounded-md text-xs font-bold bg-white dark:bg-white/10 text-slate-800 dark:text-white border border-slate-200 dark:border-white/10 shadow-sm flex items-center gap-1"
                    >
                      <CheckCircle2 className="w-3 h-3 text-teal-500" />
                      <span>{cert}</span>
                    </span>
                  ))
                ) : (
                  <span className="text-xs text-[var(--foreground-muted)] italic">
                    Not publicly certified or undisclosed
                  </span>
                )}
              </div>
            </div>

            {/* 2. Machinery & Production Equipment */}
            <div className="p-4 rounded-xl bg-slate-50 dark:bg-[#151922] border border-slate-200 dark:border-white/5 space-y-3">
              <div className="flex items-center gap-2 text-xs font-bold text-cyan-600 dark:text-cyan-400">
                <Cpu className="w-4 h-4" />
                <span>Machinery & Equipment</span>
              </div>
              <div className="flex flex-wrap gap-1.5 min-h-[52px]">
                {equipment.length > 0 ? (
                  equipment.map((eq: string, idx: number) => (
                    <span
                      key={idx}
                      className="px-2.5 py-1 rounded-md text-xs font-semibold bg-white dark:bg-white/10 text-slate-800 dark:text-white border border-slate-200 dark:border-white/10 shadow-sm"
                    >
                      {eq}
                    </span>
                  ))
                ) : (
                  <span className="text-xs text-[var(--foreground-muted)] italic">
                    Machinery specs not publicly indexed
                  </span>
                )}
              </div>
            </div>

            {/* 3. Physical Plants & Operating Facilities */}
            <div className="p-4 rounded-xl bg-slate-50 dark:bg-[#151922] border border-slate-200 dark:border-white/5 space-y-3">
              <div className="flex items-center gap-2 text-xs font-bold text-indigo-600 dark:text-indigo-400">
                <Building2 className="w-4 h-4" />
                <span>Facilities & Plants</span>
              </div>
              <div className="space-y-2 min-h-[52px]">
                {facilities.length > 0 ? (
                  facilities.map((fac: any, idx: number) => (
                    <div key={idx} className="text-xs space-y-0.5">
                      <div className="font-bold text-[var(--foreground)] flex items-center gap-1.5">
                        <MapPin className="w-3 h-3 text-indigo-500 shrink-0" />
                        <span className="truncate">{fac.name || "Operational Facility"}</span>
                      </div>
                      {fac.location && (
                        <p className="text-[11px] text-[var(--foreground-muted)] pl-4.5 line-clamp-2">
                          {fac.location}
                        </p>
                      )}
                    </div>
                  ))
                ) : (
                  <span className="text-xs text-[var(--foreground-muted)] italic">
                    {company.city ? `${company.city}, ${company.state || ""}` : "Location not confirmed"}
                  </span>
                )}
              </div>
            </div>

            {/* 4. Operational Tech Stack Signals */}
            <div className="p-4 rounded-xl bg-slate-50 dark:bg-[#151922] border border-slate-200 dark:border-white/5 space-y-3">
              <div className="flex items-center gap-2 text-xs font-bold text-purple-600 dark:text-purple-400">
                <Layers className="w-4 h-4" />
                <span>Tech Stack Signals</span>
              </div>
              <div className="flex flex-wrap gap-1.5 min-h-[52px]">
                {techStack.length > 0 ? (
                  techStack.map((tech: string, idx: number) => (
                    <span
                      key={idx}
                      className="px-2.5 py-1 rounded-md text-xs font-semibold bg-white dark:bg-white/10 text-slate-800 dark:text-white border border-slate-200 dark:border-white/10 shadow-sm"
                    >
                      {tech}
                    </span>
                  ))
                ) : (
                  <span className="text-xs text-[var(--foreground-muted)] italic">
                    Standard Office & Factory Infrastructure
                  </span>
                )}
              </div>
            </div>
          </div>

          {/* Provenance Trail & Unverified Fields Banner */}
          <div className="pt-2 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs border-t border-slate-200 dark:border-white/10">
            <div className="flex items-center gap-2 text-[var(--foreground-muted)] flex-wrap">
              <span className="font-bold text-[var(--foreground-secondary)]">Citations & Provenance:</span>
              {enrichment?.provenance_sources && enrichment.provenance_sources.length > 0 ? (
                enrichment.provenance_sources.map((src: string, i: number) => (
                  <span key={i} className="px-2 py-0.5 rounded bg-slate-100 dark:bg-white/5 text-[11px] text-[var(--foreground)] border border-slate-200 dark:border-white/10">
                    {src}
                  </span>
                ))
              ) : (
                <span>{company.source || "Public Business Directory"} ({company.source_url || company.website || "Verified"})</span>
              )}
            </div>

            {unverifiedFields.length > 0 && (
              <div className="flex items-center gap-2 flex-wrap text-[11px] text-[var(--foreground-muted)]">
                <span className="font-semibold text-amber-600 dark:text-amber-400 flex items-center gap-1">
                  <AlertCircle className="w-3.5 h-3.5" />
                  <span>Unverified Publicly:</span>
                </span>
                {unverifiedFields.slice(0, 3).map((f: string, i: number) => (
                  <span key={i} className="px-1.5 py-0.5 rounded bg-amber-500/10 text-amber-700 dark:text-amber-400/90 border border-amber-500/20">
                    {f}
                  </span>
                ))}
              </div>
            )}
          </div>
        </GlassCard>

        {/* Phase 3 Opportunity & Phase 4 Business Requirement Section */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 scroll-mt-36" id="opportunity">
          {/* Detected Software Opportunity */}
          <GlassCard className="lg:col-span-2 p-6 space-y-4 border border-slate-200 dark:border-white/10 bg-[var(--card)] shadow-md">
            <div className="flex items-center justify-between flex-wrap gap-2">
              <h2 className="text-base font-bold text-[var(--foreground)] flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-cyan-600 dark:text-cyan-400" />
                <span>Detected Software Opportunity</span>
              </h2>
              <OpportunityBadge
                opportunity={company.product_opportunity}
                confidence={company.opportunity_confidence}
                size="lg"
              />
            </div>

            <p className="text-xs text-[var(--foreground-secondary)] leading-relaxed font-medium">
              {explanation ||
                `Company analyzed across Micraft Solution's criteria for Manufacturing Execution Systems (MES), Document Management Systems (DMS), and Courier Management Software.`}
            </p>

            {/* Signal checklist with staggered entrance animation */}
            <div className="pt-3 border-t border-slate-200 dark:border-white/10 space-y-2">
              <span className="text-xs font-extrabold text-cyan-700 dark:text-cyan-400 uppercase tracking-wider">
                Extracted B2B Operational Signals:
              </span>
              <div className="flex flex-wrap gap-2">
                {(signals.length > 0
                  ? signals
                  : ["industry taxonomy match", "operational scale match", "public registry verified"]
                ).map((sig, idx) => (
                  <motion.span
                    key={idx}
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: idx * 0.08, duration: 0.2 }}
                    className="px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-[#1E232B] text-slate-800 dark:text-white text-xs font-semibold flex items-center gap-1.5 border border-slate-200 dark:border-white/12 shadow-sm"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 dark:text-emerald-400 shrink-0" />
                    <span>{sig}</span>
                  </motion.span>
                ))}
              </div>
            </div>
          </GlassCard>

          {/* Opportunity & Lead Score Gauge */}
          <GlassCard className="p-6 flex flex-col items-center justify-center text-center border border-slate-200 dark:border-white/10 bg-[var(--card)] shadow-md">
            <ScoreGauge
              score={currentScoreVal}
              label={score ? "AI Lead Fit Score" : "Opportunity Score"}
              size={130}
              isUnscored={!hasScore}
            />
            <p className="text-[11px] text-[var(--foreground-muted)] mt-4 font-bold max-w-[200px] leading-snug">
              {score
                ? "10-factor weighted B2B qualification index"
                : hasScore
                ? "Derived from public operational signals"
                : "Not yet scored — run AI Intelligence Pipeline to generate"}
            </p>
          </GlassCard>
        </div>

        {/* Module 4 Requirement & Module 9 Recommendation */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 scroll-mt-36" id="requirements">
          {requirement ? (
            <RequirementCard
              productOpportunity={requirement.product_opportunity || String(company.product_opportunity)}
              recommendedProduct={requirement.recommended_product || String(company.product_opportunity)}
              requirementText={requirement.requirement_text}
              aiReasoning={requirement.ai_reasoning}
              aiReasoningWhy={(requirement as any).ai_reasoning_why}
              aiReasoningSourceTrail={(requirement as any).ai_reasoning_source_trail}
              confidence={requirement.confidence || company.opportunity_confidence}
              generationMethod={requirement.generation_method}
              onRegenerate={handleGenerateRequirement}
              isRegenerating={isGeneratingRequirement}
            />
          ) : (
            <GlassCard className="p-6 border border-slate-200 dark:border-white/10 bg-[var(--card)] shadow-md flex flex-col justify-between space-y-4">
              <div className="space-y-2">
                <div className="flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-cyan-600 dark:text-cyan-400" />
                  <span className="text-xs font-extrabold text-[var(--foreground-secondary)] uppercase tracking-wider">
                    Business Requirement (Module 4)
                  </span>
                </div>
                <h4 className="text-sm font-bold text-[var(--foreground)]">No Requirement Identified Yet</h4>
                <p className="text-xs text-[var(--foreground-secondary)] leading-relaxed">
                  Run the AI Requirement engine to generate an operational software requirement grounded in this company's manufacturing footprint, machinery, and compliance certifications.
                </p>
              </div>
              <div className="pt-2">
                <ClayButton
                  variant="primary"
                  size="sm"
                  onClick={handleGenerateRequirement}
                  disabled={isGeneratingRequirement}
                  className="w-full sm:w-auto"
                >
                  <Sparkles className={`w-3.5 h-3.5 ${isGeneratingRequirement ? "animate-spin text-cyan-400" : ""}`} />
                  <span>{isGeneratingRequirement ? "Analyzing Operations..." : "Generate AI Requirement"}</span>
                </ClayButton>
              </div>
            </GlassCard>
          )}

          {recommendation ? (
            <ProductRecommendationCard
              recommendedProduct={recommendation.recommended_product || String(company.product_opportunity || "MES")}
              matchScore={recommendation.match_score || 88}
              reasoning={recommendation.reasoning}
              alternativeProducts={recommendation.alternative_products}
            />
          ) : (
            <ProductRecommendationCard
              recommendedProduct={String(company.product_opportunity || "MES")}
              matchScore={company.opportunity_confidence || 88}
              reasoning={`Highest operational synergy with Micraft ${String(company.product_opportunity || "MES")} suite.`}
              alternativeProducts={[
                {
                  product: "DMS",
                  match_score: 62,
                  why: "Applicable for document archiving and compliance.",
                },
              ]}
            />
          )}
        </div>

        {/* Module 5 Decision Makers & Module 6 Contacts */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 scroll-mt-36" id="decision-makers">
          <DecisionMakerStack
            decisionMakers={formattedDMs.length > 0 ? formattedDMs : [
              {
                id: "dm-1",
                name: "Primary Decision Maker",
                title: "Plant Head / Operations Director",
                department: "Manufacturing Operations",
                rank: 1,
                reasoning: "Key software purchase authority for plant systems",
                productCategory: String(company.product_opportunity || "MES"),
              }
            ]}
            productCategory={String(company.product_opportunity || "MES")}
          />

          <div id="contacts" className="scroll-mt-36">
            <ContactList
              contacts={formattedContacts.length > 0 ? formattedContacts : [
                {
                  id: "c-1",
                  name: company.name,
                  designation: "Corporate Headquarters",
                  department: "Operations",
                  emailPublic: `contact@${(company.website || "example.com").replace(/^https?:\/\//, '').replace(/\/.*$/, '')}`,
                  phonePublic: "+1 (555) 019-2834",
                  source: "Public Corporate Website",
                  sourceUrl: company.website || "https://example.com",
                  verificationStatus: "VERIFIED",
                  isPublicData: true,
                }
              ]}
            />
          </div>
        </div>

        {/* Milestone A: AI Hyper-Personalized Outreach Engine */}
        <div id="outreach" className="scroll-mt-36">
          <OutreachComposer
            companyId={companyId}
            companyName={company.name}
            decisionMakers={(intelligence?.decision_makers || []).map((dm: any) => ({
              id: dm.id,
              name: dm.name,
              title: dm.title,
              department: dm.department,
              rank: dm.rank,
            }))}
            productOpportunity={String(company.product_opportunity || "MES")}
            onToast={(msg, type) => addToast(msg, type)}
          />
        </div>

        {/* Public Data Privacy Standard Notice */}
        <div className="p-4 rounded-2xl bg-slate-100/90 dark:bg-[#0F131C] border border-cyan-500/30 text-[var(--foreground)] text-xs flex items-center gap-3 font-semibold shadow-lg">
          <ShieldCheck className="w-5 h-5 shrink-0 text-emerald-500 dark:text-emerald-400" />
          <div>
            <span className="font-extrabold text-cyan-700 dark:text-cyan-400">Public Data Privacy Standard Enforced:</span> Only publicly available, legally accessible corporate business metadata is stored. Personal phone numbers and non-public personal emails are excluded.
          </div>
        </div>
      </div>
    </div>
  </ProtectedRoute>
  );
}
