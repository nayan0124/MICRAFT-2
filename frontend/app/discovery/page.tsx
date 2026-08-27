"use client";

import React, { useState, useEffect } from "react";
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
import { cardStaggerContainer, cardStaggerItem } from "@/lib/motion";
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

  useEffect(() => {
    loadCompanies();
  }, [debouncedSearch, selectedOpp]);

  const handleClearSearch = () => {
    setSearchInput("");
    setSelectedOpp("ALL");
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
              <span>Real-Time Market Discovery</span>
            </div>
              <h1 className="font-serif text-4xl sm:text-5xl font-normal tracking-tight text-[#17191c] dark:text-white">
                Discover High-Potential Companies
              </h1>
              <p className="font-sans text-sm text-[#777b86] dark:text-[#a3a6af] max-w-xl">
                Uncover B2B prospects requiring MES, DMS, or Courier Management software — analyzed by AI signal extraction.
              </p>
            </div>

            <ClayButton
              variant="primary"
              size="md"
              onClick={handleClassifyAllBatch}
              disabled={isBatchClassifying}
            >
              {isBatchClassifying ? (
                <><RefreshCw className="w-4 h-4 animate-spin" /><span>Classifying {batchProgress?.current}/{batchProgress?.total}...</span></>
              ) : (
                <><Sparkles className="w-4 h-4" /><span>Classify All Companies</span></>
              )}
            </ClayButton>
          </div>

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
              icon={<Search className="w-12 h-12 text-[#17191c]" />}
              title={debouncedSearch ? `No companies matching "${debouncedSearch}"` : "No companies found"}
              description={debouncedSearch ? "Try adjusting your search terms or clearing the product filter." : "Add companies or import data to get started."}
              action={
                debouncedSearch ? (
                  <ClayButton variant="primary" size="md" onClick={handleClearSearch}>
                    Clear Search Query
                  </ClayButton>
                ) : undefined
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
              {companies.map((company) => (
                <motion.div key={company.id} variants={cardStaggerItem}>
                  <GlassCard
                    variant="neutral"
                    interactive
                    className="p-6 space-y-4 flex flex-col justify-between h-full"
                  >
                    <div className="space-y-3">
                      <div className="flex items-start justify-between gap-3">
                        <div className="w-10 h-10 rounded-full bg-gradient-to-r from-[#FF7B72] to-[#E55B4C] text-white font-serif text-base font-bold flex items-center justify-center shrink-0 shadow-md shadow-[#FF7B72]/20">
                          {company.name.charAt(0)}
                        </div>
                        <OpportunityBadge
                          opportunity={company.product_opportunity}
                          confidence={company.opportunity_confidence}
                        />
                      </div>

                      <div>
                        <h3 className="font-sans text-base font-medium text-[#17191c] dark:text-white leading-tight">
                          {company.name}
                        </h3>
                        <div className="flex items-center gap-2 mt-1 text-xs text-[#777b86]">
                          <span className="flex items-center gap-1">
                            <Building2 className="w-3.5 h-3.5" />
                            {company.industry}
                          </span>
                          {company.city && (
                            <>
                              <span>•</span>
                              <span className="flex items-center gap-0.5">
                                <MapPin className="w-3.5 h-3.5" />
                                {company.city}{company.state ? `, ${company.state}` : ""}
                              </span>
                            </>
                          )}
                        </div>
                      </div>

                      {company.description && (
                        <p className="font-sans text-xs text-[#777b86] dark:text-[#a3a6af] line-clamp-2 leading-relaxed">
                          {company.description}
                        </p>
                      )}
                    </div>

                    <div className="pt-3 border-t border-[#ececec] dark:border-[#2d3036] flex items-center justify-between">
                      <span className="text-xs text-[#777b86] flex items-center gap-1 font-sans">
                        <Users className="w-3.5 h-3.5" />
                        {company.size_range || "200-500"} employees
                      </span>

                      <Link href={`/company/${company.id}`} prefetch={true}>
                        <ClayButton variant="ghost" size="sm">
                          <span>Details</span>
                          <ChevronRight className="w-3.5 h-3.5" />
                        </ClayButton>
                      </Link>
                    </div>
                  </GlassCard>
                </motion.div>
              ))}
            </motion.div>
          )}
        </div>
      </ErrorBoundary>
    </ProtectedRoute>
  );
}
