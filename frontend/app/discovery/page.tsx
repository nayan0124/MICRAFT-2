"use client";

import React, { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { ProtectedRoute } from "@/components/shell/ProtectedRoute";
import { OpportunityBadge, ProductOpportunity } from "@/components/ui/OpportunityBadge";
import { Toast, ToastProps } from "@/components/ui/Toast";
import { SkeletonLoader } from "@/components/ui/SkeletonLoader";
import { ErrorBoundary } from "@/components/ui/ErrorBoundary";
import { ErrorState } from "@/components/ui/ErrorState";
import { EmptyState } from "@/components/ui/EmptyState";
import { GlassCard } from "@/components/ui/GlassCard";
import { ClayButton } from "@/components/ui/ClayButton";
import { useDebounce } from "@/hooks/useDebounce";
import { api } from "@/lib/api";
import { AnimatedSearchBar } from "@/components/ui/AnimatedSearchBar";
import { CompanyCard } from "@/components/ui/CompanyCard";
import { cardStaggerContainer } from "@/lib/motion";
import { motion, AnimatePresence } from "framer-motion";
import {
  Search,
  Sparkles,
  MapPin,
  Building2,
  Users,
  RefreshCw,
  ChevronRight,
  Factory,
  FileText,
  Truck,
  Compass,
  Bot,
  Zap,
  CheckCircle2,
  AlertCircle,
  Clock,
  ExternalLink,
  ChevronDown,
  Terminal
} from "lucide-react";

export interface Company {
  id: number;
  name: string;
  industry: string;
  sub_industry?: string;
  website?: string;
  description?: string;
  business_type?: string;
  country?: string;
  state?: string;
  city?: string;
  size_range?: string;
  employee_count_approx?: number;
  source?: string;
  source_url?: string;
  product_opportunity: ProductOpportunity;
  extended_fit_tags?: string[] | null;  // Secondary Micraft product fits
  opportunity_confidence: number;
  sales_owner?: string;
  sales_owner_id?: number;
}

const FILTER_CHIPS = [
  { id: "ALL",      label: "All",     icon: null },
  { id: "MES",      label: "MES",     icon: Factory },
  { id: "DMS",      label: "DMS",     icon: FileText },
  { id: "COURIER",  label: "Courier", icon: Truck },
  { id: "MULTIPLE", label: "Multiple",icon: null },
];

export default function DiscoveryPage() {
  const [companies, setCompanies] = useState<Company[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [searchInput, setSearchInput] = useState("");
  const [selectedOpp, setSelectedOpp] = useState<string>("ALL");
  const [isBatchClassifying, setIsBatchClassifying] = useState(false);
  const [batchProgress, setBatchProgress] = useState<{ current: number; total: number } | null>(null);
  const [toasts, setToasts] = useState<ToastProps[]>([]);

  // ─── Autonomous AI Discovery Agent State ──────────────────────────────────
  const [showAgentPanel, setShowAgentPanel] = useState(false);
  const [clusters, setClusters] = useState<any[]>([]);
  const [selectedCluster, setSelectedCluster] = useState("all");
  const [selectedProductFocus, setSelectedProductFocus] = useState("ALL");
  const [selectedSizeRange, setSelectedSizeRange] = useState("all");
  const [freeTextBrief, setFreeTextBrief] = useState("");
  const [isAgentRunning, setIsAgentRunning] = useState(false);
  const [agentProgress, setAgentProgress] = useState(0);
  const [agentStep, setAgentStep] = useState<string>("");
  const [agentLogs, setAgentLogs] = useState<string[]>([]);
  const [discoveredResultCount, setDiscoveredResultCount] = useState<number | null>(null);
  const pollingIntervalRef = useRef<NodeJS.Timeout | null>(null);

  const debouncedSearch = useDebounce(searchInput, 250);

  const addToast = (message: string, type: "success" | "error" | "info") => {
    const id = Date.now().toString();
    setToasts((prev) => [...prev, { id, message, type, onClose: (tId) => setToasts((p) => p.filter((t) => t.id !== tId)) }]);
  };

  const loadCompanies = async () => {
    setIsLoading(true);
    setErrorMsg(null);
    try {
      const queryParams: Record<string, string> = { limit: "50" };
      if (debouncedSearch) {
        queryParams.q = debouncedSearch;
        queryParams.query = debouncedSearch;
      }
      if (selectedOpp !== "ALL") queryParams.product_opportunity = selectedOpp;

      const data = await api.getCompanies(queryParams);
      setCompanies(Array.isArray(data) ? (data as Company[]) : ((data as any)?.companies as Company[]) || []);
    } catch (err: any) {
      setErrorMsg(err.message || "Failed to load companies");
    } finally {
      setIsLoading(false);
    }
  };

  const loadClusters = async () => {
    try {
      const clusterData = await api.getDiscoveryClusters();
      if (Array.isArray(clusterData)) {
        setClusters(clusterData);
      }
    } catch (err) {
      console.error("Failed to load clusters:", err);
    }
  };

  useEffect(() => {
    loadCompanies();
  }, [debouncedSearch, selectedOpp]);

  useEffect(() => {
    loadClusters();
    return () => {
      if (pollingIntervalRef.current) clearInterval(pollingIntervalRef.current);
    };
  }, []);

  // ─── Autonomous Discovery Scheduler State (Phase 20) ────────────────────────
  const [schedulerStatus, setSchedulerStatus] = useState<any>(null);
  const [isTogglingScheduler, setIsTogglingScheduler] = useState(false);
  const [isTriggeringRunNow, setIsTriggeringRunNow] = useState(false);

  const loadSchedulerStatus = async () => {
    try {
      const status = await api.getDiscoverySchedulerStatus();
      setSchedulerStatus(status);
    } catch {
      // Gracefully silent
    }
  };

  useEffect(() => {
    if (showAgentPanel) {
      loadSchedulerStatus();
    }
  }, [showAgentPanel]);

  const handleToggleScheduler = async () => {
    if (!schedulerStatus) return;
    setIsTogglingScheduler(true);
    try {
      const updated = await api.toggleDiscoveryScheduler(!schedulerStatus.is_enabled);
      setSchedulerStatus(updated);
      addToast(
        updated.is_enabled
          ? "Continuous Autonomous Discovery scheduler activated."
          : "Continuous Autonomous Discovery scheduler paused.",
        "info"
      );
    } catch (err: any) {
      addToast(err.message || "Failed to update scheduler", "error");
    } finally {
      setIsTogglingScheduler(false);
    }
  };

  const handleTriggerRunNow = async () => {
    setIsTriggeringRunNow(true);
    try {
      const res = await api.triggerDiscoveryRunNow();
      if (res.status) setSchedulerStatus(res.status);
      addToast(
        `Immediate autonomous sweep complete: ${res.leads_processed || 0} leads processed across ${res.cluster_targeted || "corridor"}.`,
        "success"
      );
      loadCompanies();
    } catch (err: any) {
      addToast(err.message || "Failed to run immediate sweep", "error");
    } finally {
      setIsTriggeringRunNow(false);
    }
  };

  const handleClearSearch = () => {
    setSearchInput("");
    setSelectedOpp("ALL");
  };

  // ─── Trigger Quick Scan (Synchronous) ──────────────────────────────────────
  const handleQuickScan = async () => {
    setIsAgentRunning(true);
    setAgentProgress(20);
    setAgentStep("Scanning public industrial registries and cluster directories...");
    setAgentLogs([
      `[${new Date().toLocaleTimeString()}] Quick Scan started for cluster: ${selectedCluster}`,
      `[${new Date().toLocaleTimeString()}] Querying authentic corporate directories & industrial registries...`
    ]);
    setDiscoveredResultCount(null);

    try {
      setAgentProgress(55);
      setAgentStep("Scraping corporate sites & verifying facilities...");
      const result = await api.quickScanDiscovery({
        cluster: selectedCluster,
        product_focus: selectedProductFocus,
        size_range: selectedSizeRange === "all" ? undefined : selectedSizeRange,
        free_text_brief: freeTextBrief.trim() || undefined,
        limit: 3
      });

      setAgentProgress(85);
      setAgentStep("Executing AI Opportunity Classifier & 10-factor score engine...");
      setAgentLogs((prev) => [
        ...prev,
        `[${new Date().toLocaleTimeString()}] Discovered ${result.length} authentic operating entities.`,
        `[${new Date().toLocaleTimeString()}] Classified and scored leads. Assigning pipeline stages...`
      ]);

      await new Promise((r) => setTimeout(r, 600));
      setAgentProgress(100);
      setAgentStep("Discovery completed successfully.");
      setDiscoveredResultCount(result.length);
      addToast(`Discovered & qualified ${result.length} real companies!`, "success");

      // Reload lead grid
      await loadCompanies();
    } catch (err: any) {
      addToast(err.message || "Quick scan failed", "error");
      setAgentStep(`Failed: ${err.message || "Unknown error"}`);
    } finally {
      setIsAgentRunning(false);
    }
  };

  // ─── Trigger Async Background Job ──────────────────────────────────────────
  const handleLaunchAgent = async () => {
    setIsAgentRunning(true);
    setAgentProgress(10);
    setAgentStep("Initializing autonomous background agent...");
    setAgentLogs([`[${new Date().toLocaleTimeString()}] Dispatching autonomous discovery job...`]);
    setDiscoveredResultCount(null);

    try {
      const initRes = await api.startDiscoveryJob({
        cluster: selectedCluster,
        product_focus: selectedProductFocus,
        size_range: selectedSizeRange === "all" ? undefined : selectedSizeRange,
        free_text_brief: freeTextBrief.trim() || undefined,
        limit: 5
      });

      const jobId = initRes.job_id;
      setAgentLogs((prev) => [
        ...prev,
        `[${new Date().toLocaleTimeString()}] Job ${jobId} accepted. Polling live status...`
      ]);

      // Poll every 1.2 seconds
      if (pollingIntervalRef.current) clearInterval(pollingIntervalRef.current);
      pollingIntervalRef.current = setInterval(async () => {
        try {
          const status = await api.getDiscoveryJob(jobId);
          setAgentProgress(status.progress || 20);
          setAgentStep(status.step || "Running discovery...");
          if (status.logs && status.logs.length > 0) {
            setAgentLogs(status.logs);
          }

          if (status.status === "completed") {
            if (pollingIntervalRef.current) clearInterval(pollingIntervalRef.current);
            setIsAgentRunning(false);
            setDiscoveredResultCount(status.discovered_count || 0);
            addToast(`Discovery job complete: ${status.discovered_count} leads qualified!`, "success");
            await loadCompanies();
          } else if (status.status === "failed") {
            if (pollingIntervalRef.current) clearInterval(pollingIntervalRef.current);
            setIsAgentRunning(false);
            addToast(`Discovery job failed: ${status.error || "Unknown error"}`, "error");
          }
        } catch (pollErr) {
          console.error("Poll error:", pollErr);
        }
      }, 1200);
    } catch (err: any) {
      setIsAgentRunning(false);
      addToast(err.message || "Failed to start discovery job", "error");
    }
  };

  const handleClassifyAllBatch = async () => {
    const unclassified = companies.filter((c) => c.product_opportunity === "PENDING" || !c.product_opportunity);
    if (unclassified.length === 0) {
      addToast("All displayed companies already have an AI classification signal.", "info");
      return;
    }

    setIsBatchClassifying(true);
    setBatchProgress({ current: 0, total: unclassified.length });

    try {
      for (let i = 0; i < unclassified.length; i++) {
        const comp = unclassified[i];
        const res = (await api.classifyCompany(comp.id)) as any;
        setCompanies((prev) =>
          prev.map((c) =>
            c.id === comp.id
              ? { ...c, product_opportunity: res.classification.product_opportunity as ProductOpportunity, opportunity_confidence: res.classification.opportunity_confidence }
              : c
          )
        );
        setBatchProgress({ current: i + 1, total: unclassified.length });
      }
      addToast(`Successfully classified ${unclassified.length} companies with AI!`, "success");
    } catch (err: any) {
      addToast(err.message || "Batch classification failed", "error");
    } finally {
      setIsBatchClassifying(false); setBatchProgress(null);
    }
  };

  return (
    <ProtectedRoute>
      <ErrorBoundary>
        <div className="space-y-8 px-6 py-8 max-w-7xl mx-auto font-sans">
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

          {/* ── DISCOVERY EDITORIAL HERO HEADER ── */}
          <div className="flex flex-col md:flex-row md:items-start justify-between gap-4 py-2">
            <div className="space-y-2">
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-sans text-[#8B949E] bg-[#161A22] border border-white/10">
                <Compass className="w-3.5 h-3.5 text-[#FF7B72]" />
                <span>Real-Time Market Discovery — Module 1</span>
              </div>
              <h1 className="font-serif text-4xl sm:text-5xl font-normal tracking-tight text-[#17191c] dark:text-white">
                Autonomous AI Company Discovery
              </h1>
              <p className="font-sans text-sm text-[#777b86] dark:text-[#a3a6af] max-w-2xl">
                Autonomously uncover genuine B2B manufacturing and logistics entities across verified Indian industrial corridors.
                Zero synthetic fallbacks. Verified physical facilities, live domains, and strict PII compliance.
              </p>
            </div>

            <div className="flex items-center gap-3">
              <ClayButton
                variant="primary"
                size="md"
                onClick={() => setShowAgentPanel((prev) => !prev)}
                className="bg-[#17191c] dark:bg-white dark:text-[#17191c] text-white shadow-lg hover:opacity-95"
              >
                <Bot className="w-4 h-4 mr-2" />
                <span>{showAgentPanel ? "Close Agent Cockpit" : "Launch AI Discovery Agent"}</span>
              </ClayButton>

              <ClayButton
                variant="ghost"
                size="md"
                onClick={handleClassifyAllBatch}
                disabled={isBatchClassifying}
              >
                {isBatchClassifying ? (
                  <><RefreshCw className="w-4 h-4 animate-spin mr-1.5" /><span>Classifying {batchProgress?.current}/{batchProgress?.total}...</span></>
                ) : (
                  <><Sparkles className="w-4 h-4 mr-1.5" /><span>Classify Pending</span></>
                )}
              </ClayButton>
            </div>
          </div>

          {/* ── AUTONOMOUS AI DISCOVERY AGENT COCKPIT PANEL ── */}
          <AnimatePresence>
            {showAgentPanel && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={{ opacity: 0, height: 0 }}
                transition={{ duration: 0.3 }}
                className="overflow-hidden"
              >
                <div className="p-6 rounded-2xl bg-[#fbfbfc] dark:bg-[#12161f] border border-[#e5e7eb] dark:border-white/10 shadow-xl space-y-6">
                  <div className="flex items-center justify-between border-b border-[#e5e7eb] dark:border-white/10 pb-4">
                    <div className="flex items-center gap-2.5">
                      <div className="p-2 rounded-xl bg-indigo-50 dark:bg-indigo-950/40 text-indigo-600 dark:text-indigo-400">
                        <Zap className="w-5 h-5" />
                      </div>
                      <div>
                        <h3 className="font-serif text-lg text-[#17191c] dark:text-white font-normal">
                          Agentic Industrial Sourcing Engine
                        </h3>
                        <p className="text-xs text-[#777b86] dark:text-[#a3a6af]">
                          Configure target geography, software focus, and scale. The agent scans verified registries, crawls live portals, and qualifies leads into the pipeline.
                        </p>
                      </div>
                    </div>
                    <span className="px-2.5 py-1 text-xs rounded-full bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400 font-medium border border-emerald-200 dark:border-emerald-800/40">
                      Module 1 Active
                    </span>
                  </div>

                  {/* Continuous Autonomous Discovery Scheduler Card (Phase 20) */}
                  <div className="p-4 rounded-xl bg-white dark:bg-[#1a202c] border border-[#e5e7eb] dark:border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-sm">
                    <div className="flex items-center gap-3">
                      <div className={`p-2.5 rounded-xl ${schedulerStatus?.is_enabled ? "bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800/40" : "bg-amber-50 dark:bg-amber-950/40 text-amber-600 dark:text-amber-400 border border-amber-200 dark:border-amber-800/40"}`}>
                        <Clock className="w-5 h-5" />
                      </div>
                      <div className="space-y-0.5">
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-bold text-[#111827] dark:text-white">Continuous Background Discovery Worker</span>
                          <span className={`px-2 py-0.5 text-[10px] rounded-full font-bold ${schedulerStatus?.is_enabled ? "bg-emerald-500/20 text-emerald-600 dark:text-emerald-400" : "bg-amber-500/20 text-amber-600 dark:text-amber-400"}`}>
                            {schedulerStatus?.is_enabled ? "Active · Recurring" : "Paused"}
                          </span>
                        </div>
                        <p className="text-[11px] text-[#6b7280] dark:text-[#9ca3af]">
                          Autonomous cycles: <strong className="text-cyan-600 dark:text-cyan-400">{schedulerStatus?.total_cycles_completed || 0} sweeps completed</strong> · Active Corridor: {schedulerStatus?.active_corridor || "All Corridors"}
                          {schedulerStatus?.next_run_at && ` · Next scheduled sweep: ${new Date(schedulerStatus.next_run_at).toLocaleTimeString()}`}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        onClick={handleTriggerRunNow}
                        disabled={isTriggeringRunNow || isAgentRunning}
                        className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-[#f3f4f6] dark:bg-[#12161f] hover:bg-[#e5e7eb] dark:hover:bg-[#1e232b] border border-[#d1d5db] dark:border-white/10 text-[#111827] dark:text-white flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                      >
                        {isTriggeringRunNow ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <Zap className="w-3.5 h-3.5 text-cyan-500" />}
                        <span>Run Sweep Now</span>
                      </button>
                      <button
                        onClick={handleToggleScheduler}
                        disabled={isTogglingScheduler}
                        className={`px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer transition-all ${schedulerStatus?.is_enabled ? "bg-amber-500/20 text-amber-600 dark:text-amber-400 border border-amber-500/40 hover:bg-amber-500/30" : "bg-emerald-500/20 text-emerald-600 dark:text-emerald-400 border border-emerald-500/40 hover:bg-emerald-500/30"}`}
                      >
                        {schedulerStatus?.is_enabled ? "Pause Schedule" : "Resume Schedule"}
                      </button>
                    </div>
                  </div>

                  {/* Natural Language ICP Brief Input */}
                  <div className="space-y-1.5 p-3.5 rounded-xl bg-white dark:bg-[#1a202c] border border-[var(--border-subtle)]">
                    <div className="flex items-center justify-between">
                      <label className="text-xs font-semibold text-[var(--foreground)] flex items-center gap-1.5">
                        <Sparkles className="w-3.5 h-3.5 text-cyan-500" />
                        Natural-Language ICP Brief (Optional)
                      </label>
                      <span className="text-[10px] text-[var(--foreground-muted)] hidden sm:inline">
                        Semantic match against industrial registries & verified plants
                      </span>
                    </div>
                    <textarea
                      value={freeTextBrief}
                      onChange={(e) => setFreeTextBrief(e.target.value)}
                      disabled={isAgentRunning}
                      placeholder="e.g. automotive stamping press shops near Pune with IATF 16949, cold-chain pharma logistics in South India, WHO-GMP formulation units..."
                      rows={2}
                      className="w-full text-xs rounded-lg bg-[var(--background)] border border-[var(--border-subtle)] px-3 py-2 text-[var(--foreground)] placeholder:text-[var(--foreground-muted)] focus:outline-none focus:ring-2 focus:ring-cyan-500/30 resize-none transition-colors"
                    />
                  </div>

                  {/* Filter Configuration Grid */}
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    {/* Cluster Selector */}
                    <div className="space-y-1.5">
                      <label className="text-xs font-medium text-[#4b5563] dark:text-[#9ca3af] flex items-center gap-1.5">
                        <MapPin className="w-3.5 h-3.5" /> Target Industrial Cluster
                      </label>
                      <select
                        value={selectedCluster}
                        onChange={(e) => setSelectedCluster(e.target.value)}
                        disabled={isAgentRunning}
                        className="w-full text-xs rounded-xl bg-white dark:bg-[#1a202c] border border-[#d1d5db] dark:border-white/10 px-3 py-2 text-[#111827] dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                      >
                        <option value="all">All Verified Industrial Corridors</option>
                        {clusters.map((c) => (
                          <option key={c.id} value={c.id}>
                            {c.name} ({c.region})
                          </option>
                        ))}
                      </select>
                    </div>

                    {/* Product Opportunity Target */}
                    <div className="space-y-1.5">
                      <label className="text-xs font-medium text-[#4b5563] dark:text-[#9ca3af] flex items-center gap-1.5">
                        <Building2 className="w-3.5 h-3.5" /> Target Micraft Software Need
                      </label>
                      <select
                        value={selectedProductFocus}
                        onChange={(e) => setSelectedProductFocus(e.target.value)}
                        disabled={isAgentRunning}
                        className="w-full text-xs rounded-xl bg-white dark:bg-[#1a202c] border border-[#d1d5db] dark:border-white/10 px-3 py-2 text-[#111827] dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                      >
                        <option value="ALL">All Products (Auto-Detection)</option>
                        <option value="MES">MES (Manufacturing Execution Systems)</option>
                        <option value="DMS">DMS (Document Management Systems)</option>
                        <option value="COURIER">Courier / Logistics Management</option>
                        <option value="WMS">WMS (Warehouse Management)</option>
                        <option value="TMS">TMS (Transport & Fleet)</option>
                      </select>
                    </div>

                    {/* Company Scale */}
                    <div className="space-y-1.5">
                      <label className="text-xs font-medium text-[#4b5563] dark:text-[#9ca3af] flex items-center gap-1.5">
                        <Users className="w-3.5 h-3.5" /> Company Scale / Headcount
                      </label>
                      <select
                        value={selectedSizeRange}
                        onChange={(e) => setSelectedSizeRange(e.target.value)}
                        disabled={isAgentRunning}
                        className="w-full text-xs rounded-xl bg-white dark:bg-[#1a202c] border border-[#d1d5db] dark:border-white/10 px-3 py-2 text-[#111827] dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                      >
                        <option value="all">Any Headcount Bracket</option>
                        <option value="50-200">50 - 200 Employees (SME)</option>
                        <option value="200-500">200 - 500 Employees (Mid-Market)</option>
                        <option value="500-1000">500 - 1000 Employees (Large Enterprise)</option>
                        <option value="1000-5000">1000 - 5000 Employees</option>
                        <option value="5000+">5000+ Employees (Global OEM)</option>
                      </select>
                    </div>
                  </div>

                  {/* Actions & Launch Control */}
                  <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
                    <div className="flex items-center gap-2">
                      <ClayButton
                        variant="primary"
                        size="md"
                        onClick={handleQuickScan}
                        disabled={isAgentRunning}
                        className="bg-indigo-600 hover:bg-indigo-700 text-white shadow-md text-xs font-medium"
                      >
                        <Zap className="w-3.5 h-3.5 mr-1.5" />
                        <span>Quick Scan (3 Leads)</span>
                      </ClayButton>

                      <ClayButton
                        variant="ghost"
                        size="md"
                        onClick={handleLaunchAgent}
                        disabled={isAgentRunning}
                        className="border border-[#d1d5db] dark:border-white/10 text-xs font-medium"
                      >
                        <Bot className="w-3.5 h-3.5 mr-1.5" />
                        <span>Run Full Background Discovery (5 Leads)</span>
                      </ClayButton>
                    </div>

                    {isAgentRunning && (
                      <div className="flex items-center gap-2 text-xs text-indigo-600 dark:text-indigo-400 animate-pulse font-medium">
                        <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                        <span>Agent Execution in Progress ({agentProgress}%)</span>
                      </div>
                    )}
                  </div>

                  {/* Live Progress & Log Stream HUD */}
                  {(isAgentRunning || agentLogs.length > 0) && (
                    <div className="p-4 rounded-xl bg-white dark:bg-[#0c0f17] border border-[#e5e7eb] dark:border-white/10 space-y-3">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-semibold text-[#17191c] dark:text-white flex items-center gap-1.5">
                          <Terminal className="w-3.5 h-3.5 text-indigo-500" />
                          Live Provenance & Signal Trail
                        </span>
                        <span className="text-[#6b7280] dark:text-[#9ca3af] font-mono">{agentProgress}%</span>
                      </div>

                      {/* Progress Bar */}
                      <div className="w-full bg-[#e5e7eb] dark:bg-white/10 h-2 rounded-full overflow-hidden">
                        <motion.div
                          className="bg-gradient-to-r from-indigo-500 via-teal-500 to-emerald-500 h-full rounded-full"
                          initial={{ width: 0 }}
                          animate={{ width: `${agentProgress}%` }}
                          transition={{ duration: 0.4 }}
                        />
                      </div>

                      {/* Step Indicator */}
                      <p className="text-xs text-[#4b5563] dark:text-[#9ca3af] italic">
                        {agentStep}
                      </p>

                      {/* Terminal Logs */}
                      <div className="font-mono text-[11px] p-2.5 rounded-lg bg-[#f3f4f6] dark:bg-[#080a0f] text-[#374151] dark:text-[#d1d5db] max-h-36 overflow-y-auto space-y-1">
                        {agentLogs.map((log, idx) => (
                          <div key={idx} className="leading-relaxed">
                            {log}
                          </div>
                        ))}
                      </div>

                      {discoveredResultCount !== null && (
                        <div className="flex items-center gap-2 pt-1 text-xs text-emerald-600 dark:text-emerald-400 font-medium">
                          <CheckCircle2 className="w-4 h-4" />
                          <span>{discoveredResultCount} authentic leads ingested with 10-factor scoring and two-part AI reasoning.</span>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* ── ANIMATED SEARCH & FILTER BAR ── */}
          <div>
            <AnimatedSearchBar
              value={searchInput}
              onChange={setSearchInput}
              onSearch={() => loadCompanies()}
              placeholder="Search by industry, keywords, company name, or location..."
              isLoading={isLoading || searchInput !== debouncedSearch}
              resultCount={companies.length}
              filters={FILTER_CHIPS.map(chip => ({
                id: chip.id,
                label: chip.label,
                icon: chip.icon || undefined,
              }))}
              selectedFilter={selectedOpp}
              onSelectFilter={setSelectedOpp}
            />
          </div>

          {/* Error / Loading / Empty states */}
          {errorMsg && <ErrorState error={errorMsg} onRetry={loadCompanies} />}
          {(isLoading || searchInput !== debouncedSearch) && !errorMsg && (
            <div className="space-y-4 pt-2">
              <div className="flex items-center justify-between text-xs font-sans text-[#777b86] animate-pulse">
                <span>Searching B2B Intelligence Database...</span>
                <span>Fetching live signals</span>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                <SkeletonLoader type="card" count={6} />
              </div>
            </div>
          )}
          {!isLoading && searchInput === debouncedSearch && !errorMsg && companies.length === 0 && (
            <EmptyState
              icon={<Search className="w-12 h-12 text-[#17191c] dark:text-white" />}
              title={debouncedSearch ? `No companies matching "${debouncedSearch}"` : "No companies discovered yet"}
              description={
                debouncedSearch
                  ? "Try adjusting your search terms or clearing the product filter."
                  : "Launch the Autonomous AI Discovery Agent to source real operating entities from verified industrial clusters."
              }
              action={
                debouncedSearch ? (
                  <ClayButton variant="primary" size="md" onClick={handleClearSearch}>
                    Clear Search Query
                  </ClayButton>
                ) : (
                  <ClayButton
                    variant="primary"
                    size="md"
                    onClick={() => {
                      setShowAgentPanel(true);
                      handleQuickScan();
                    }}
                    className="bg-[#17191c] dark:bg-white dark:text-[#17191c] text-white"
                  >
                    <Bot className="w-4 h-4 mr-2" />
                    <span>Launch AI Discovery Agent</span>
                  </ClayButton>
                )
              }
            />
          )}

          {/* ── STEEP NEUTRAL CARD GRID WITH STAGGERED SPRING REVEAL ── */}
          {!isLoading && !errorMsg && companies.length > 0 && (
            <motion.div
              variants={cardStaggerContainer}
              initial="hidden"
              animate="show"
              className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
            >
              {companies.map((company, i) => (
                <CompanyCard key={company.id} company={company} index={i} />
              ))}
            </motion.div>
          )}
        </div>
      </ErrorBoundary>
    </ProtectedRoute>
  );
}
