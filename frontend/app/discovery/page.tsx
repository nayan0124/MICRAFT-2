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
import { useDebounce } from "@/hooks/useDebounce";
import { cardVariants } from "@/lib/motion-variants";
import { api } from "@/lib/api";
import { motion, AnimatePresence } from "framer-motion";
import {
  Search,
  Filter,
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
  X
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
}

export default function DiscoveryPage() {
  const [companies, setCompanies] = useState<Company[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Search input state + Debounce (500ms)
  const [searchInput, setSearchInput] = useState("");
  const debouncedSearch = useDebounce(searchInput, 500);

  // Filter chips
  const [selectedOpp, setSelectedOpp] = useState<string>("ALL");

  // Pagination state
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalCount, setTotalCount] = useState(0);
  const PAGE_LIMIT = 12;

  const [classifyingId, setClassifyingId] = useState<number | null>(null);
  const [isBatchClassifying, setIsBatchClassifying] = useState(false);
  const [batchProgress, setBatchProgress] = useState<{ current: number; total: number } | null>(null);
  const [toasts, setToasts] = useState<ToastProps[]>([]);

  const addToast = (message: string, type: "success" | "error" | "info" = "info") => {
    const id = Date.now().toString();
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4000);
  };

  // Reset pagination to page 1 when search or filter changes
  useEffect(() => {
    setCurrentPage(1);
  }, [debouncedSearch, selectedOpp]);

  const loadCompanies = async () => {
    setIsLoading(true);
    setErrorMsg(null);
    try {
      const params: Record<string, string> = {
        page: String(currentPage),
        limit: String(PAGE_LIMIT),
      };
      if (debouncedSearch.trim()) {
        params.q = debouncedSearch.trim();
        params.query = debouncedSearch.trim();
      }
      if (selectedOpp !== "ALL") {
        params.product = selectedOpp;
        params.product_opportunity = selectedOpp;
      }

      const res = await api.getCompanies(params);

      // Handle both paginated object { companies, total, totalPages } and array response
      if (res && Array.isArray(res.companies)) {
        setCompanies(res.companies);
        setTotalCount(res.total || res.companies.length);
        setTotalPages(res.totalPages || Math.ceil((res.total || res.companies.length) / PAGE_LIMIT));
      } else if (Array.isArray(res)) {
        setCompanies(res);
        setTotalCount(res.length);
        setTotalPages(Math.ceil(res.length / PAGE_LIMIT) || 1);
      } else {
        setCompanies([]);
        setTotalCount(0);
        setTotalPages(1);
      }
    } catch (err: any) {
      setErrorMsg(err.message || "Failed to load company data");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadCompanies();
  }, [debouncedSearch, selectedOpp, currentPage]);

  const handleClearSearch = () => {
    setSearchInput("");
  };

  const handleClassifySingle = async (e: React.MouseEvent, companyId: number) => {
    e.preventDefault();
    e.stopPropagation();
    setClassifyingId(companyId);
    try {
      const result = await api.classifyCompany(companyId);
      addToast(
        `AI classified "${result.company_name}" as ${result.detected_opportunity} (${Math.round(result.confidence * 100)}% confidence)`,
        "success"
      );
      await loadCompanies();
    } catch (err: any) {
      addToast("Failed to run AI classification", "error");
    } finally {
      setClassifyingId(null);
    }
  };

  const handleClassifyAllBatch = async () => {
    setIsBatchClassifying(true);
    setBatchProgress({ current: 0, total: companies.length });

    try {
      const result = await api.classifyBatch();
      addToast(
        `Batch AI complete: ${result.succeeded} classified successfully across ${result.processed} companies`,
        "success"
      );
      await loadCompanies();
    } catch (err: any) {
      addToast(err.message || "Batch classification failed", "error");
    } finally {
      setIsBatchClassifying(false);
      setBatchProgress(null);
    }
  };

  return (
    <ProtectedRoute>
      <ErrorBoundary>
        <div className="section space-y-6">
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

          {/* Page Header */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 py-2">
            <div>
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-black bg-[#88D20C]/15 text-[#88D20C] border border-[#88D20C]/30 mb-2">
                <Compass className="w-3.5 h-3.5" />
                <span>AI Lead Intelligence Engine</span>
              </div>
              <h1 className="text-3xl font-extrabold tracking-tight text-foreground">
                Discover Lead Opportunities
              </h1>
              <p className="text-xs text-muted-foreground mt-1 font-semibold">
                Filter public B2B organizations and run AI software opportunity detection (MES, DMS, Courier Mgmt).
              </p>
            </div>

            <button
              onClick={handleClassifyAllBatch}
              disabled={isBatchClassifying}
              className="px-4 py-2 bg-[#88D20C] hover:bg-[#7abe08] text-[#030202] font-black rounded-xl text-xs transition-all flex items-center gap-2 shadow-md shadow-[#88D20C]/20 disabled:opacity-50 cursor-pointer"
            >
              {isBatchClassifying ? (
                <>
                  <RefreshCw className="w-4 h-4 animate-spin text-[#030202]" />
                  <span>Classifying {batchProgress?.current}/{batchProgress?.total}...</span>
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4" />
                  <span>Classify All Companies</span>
                </>
              )}
            </button>
          </div>

          {/* Search & Filter Controls */}
          <div className="glass-card p-4 space-y-4">
            <div className="flex flex-col md:flex-row gap-4 items-center">
              {/* Search Bar with Clear Button */}
              <div className="relative flex-1 w-full">
                <Search className="w-4 h-4 text-[#88D20C] absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={searchInput}
                  onChange={(e) => setSearchInput(e.target.value)}
                  placeholder="Search companies by name, manufacturing keywords, legal compliance, logistics..."
                  className="w-full pl-10 pr-10 py-2.5 bg-white/5 border border-white/10 rounded-xl text-xs text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-[#88D20C] transition-all"
                />
                {searchInput && (
                  <button
                    onClick={handleClearSearch}
                    className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-muted-foreground hover:text-foreground rounded-lg transition-colors cursor-pointer"
                    aria-label="Clear search"
                  >
                    <X className="w-4 h-4" />
                  </button>
                )}
              </div>

              {/* Filter Chips */}
              <div className="flex items-center gap-1.5 w-full md:w-auto overflow-x-auto pb-1 md:pb-0">
                <span className="text-[11px] font-extrabold text-muted-foreground uppercase tracking-wider whitespace-nowrap flex items-center gap-1">
                  <Filter className="w-3.5 h-3.5 text-[#88D20C]" /> Need:
                </span>
                {[
                  { id: "ALL", label: "All" },
                  { id: "MES", label: "MES", icon: Factory },
                  { id: "DMS", label: "DMS", icon: FileText },
                  { id: "COURIER", label: "Courier", icon: Truck },
                  { id: "MULTIPLE", label: "Multiple" },
                ].map((opt) => {
                  const Icon = opt.icon;
                  const isSel = selectedOpp === opt.id;
                  return (
                    <button
                      key={opt.id}
                      onClick={() => setSelectedOpp(opt.id)}
                      className={`px-3 py-1.5 rounded-xl text-xs font-black border transition-all flex items-center gap-1.5 cursor-pointer ${
                        isSel
                          ? "bg-[#88D20C] text-[#030202] border-[#88D20C] shadow-sm shadow-[#88D20C]/30"
                          : "bg-white/5 text-muted-foreground border-white/10 hover:border-white/20 hover:text-foreground"
                      }`}
                    >
                      {Icon && <Icon className="w-3 h-3" />}
                      <span>{opt.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Results Header: Count + Active Search Term */}
            <div className="text-xs text-muted-foreground font-semibold flex items-center justify-between border-t border-white/10 pt-2.5">
              <div>
                Showing <span className="text-foreground font-black">{companies.length}</span> of{" "}
                <span className="text-foreground font-black">{totalCount}</span> company lead{totalCount !== 1 ? "s" : ""}
                {debouncedSearch.trim() && (
                  <span>
                    {" "}matching "<span className="text-[#88D20C] font-black">{debouncedSearch.trim()}</span>"
                  </span>
                )}
              </div>
            </div>
          </div>

          {/* Error State */}
          {errorMsg && <ErrorState error={errorMsg} onRetry={loadCompanies} />}

          {/* Loading State with SkeletonLoader (No Spinners) */}
          {isLoading && !errorMsg ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              <SkeletonLoader type="card" count={6} />
            </div>
          ) : null}

          {/* Empty State: 0 Matching Results */}
          {!isLoading && !errorMsg && companies.length === 0 && (
            <EmptyState
              icon={<Search className="w-12 h-12 text-[#88D20C]" />}
              title={debouncedSearch ? `No companies matching "${debouncedSearch}"` : "No companies found"}
              description={debouncedSearch ? "Try adjusting your search terms or clearing the product filter." : "Add companies or import data to get started."}
              action={
                debouncedSearch ? (
                  <button
                    onClick={handleClearSearch}
                    className="px-4 py-2 bg-[#88D20C] text-[#030202] font-black rounded-xl text-xs hover:bg-[#7abe08] transition-colors cursor-pointer"
                  >
                    Clear Search Query
                  </button>
                ) : undefined
              }
            />
          )}

          {/* Companies Grid View */}
          {!isLoading && !errorMsg && companies.length > 0 && (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {companies.map((company, index) => (
                <motion.div
                  key={company.id}
                  custom={index}
                  initial={cardVariants.initial}
                  animate={cardVariants.animate(index)}
                  className="glass-card card-hover p-6 space-y-4 flex flex-col justify-between"
                >
                  <div className="space-y-3">
                    <div className="flex items-start justify-between gap-3">
                      <div className="w-12 h-12 rounded-xl bg-[#88D20C]/15 border border-[#88D20C]/30 flex items-center justify-center font-black text-xl text-[#88D20C] shadow-md flex-shrink-0">
                        {company.name.charAt(0)}
                      </div>
                      <OpportunityBadge
                        opportunity={company.product_opportunity}
                        confidence={company.opportunity_confidence}
                      />
                    </div>

                    <div>
                      <h3 className="text-base font-extrabold text-foreground tracking-tight">{company.name}</h3>
                      <div className="flex items-center gap-2 text-xs text-muted-foreground font-semibold mt-1">
                        <Building2 className="w-3.5 h-3.5 text-[#88D20C]" />
                        <span>{company.industry}</span>
                        {company.city && (
                          <>
                            <span>•</span>
                            <span className="flex items-center gap-0.5">
                              <MapPin className="w-3 h-3 text-[#00D9FF]" />
                              {company.city}, {company.state || company.country}
                            </span>
                          </>
                        )}
                      </div>
                    </div>

                    {company.description && (
                      <p className="text-xs text-muted-foreground font-medium line-clamp-2 leading-relaxed">
                        {company.description}
                      </p>
                    )}
                  </div>

                  <div className="pt-3 border-t border-white/10 space-y-3">
                    <div className="flex items-center justify-between text-xs text-muted-foreground font-semibold">
                      <span className="flex items-center gap-1">
                        <Users className="w-3.5 h-3.5 text-[#88D20C]" />
                        {company.size_range || "200-500"} employees
                      </span>
                      <span className="text-[10px] px-2 py-0.5 rounded-full bg-white/5 border border-white/10 text-muted-foreground font-bold">
                        {company.business_type || "Enterprise"}
                      </span>
                    </div>

                    <div className="flex items-center gap-2 pt-1">
                      <Link href={`/lead/${company.id}`} className="flex-1">
                        <button className="w-full py-2 bg-white/5 hover:bg-white/10 border border-white/10 text-foreground text-xs font-extrabold rounded-xl transition-all flex items-center justify-center gap-1.5 cursor-pointer">
                          <span>View Intelligence</span>
                          <ChevronRight className="w-3.5 h-3.5 text-[#88D20C]" />
                        </button>
                      </Link>

                      <button
                        onClick={(e) => handleClassifySingle(e, company.id)}
                        disabled={classifyingId === company.id}
                        className="px-3 py-2 bg-[#88D20C]/15 hover:bg-[#88D20C]/25 border border-[#88D20C]/40 text-[#88D20C] text-xs font-black rounded-xl transition-all flex items-center justify-center disabled:opacity-50 cursor-pointer"
                        title="Re-run AI classification"
                      >
                        {classifyingId === company.id ? (
                          <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                        ) : (
                          <Sparkles className="w-3.5 h-3.5" />
                        )}
                      </button>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          )}

          {/* Pagination Controls */}
          {totalPages > 1 && (
            <div className="flex items-center justify-center gap-3 pt-6 border-t border-white/10">
              <button
                onClick={() => setCurrentPage((prev) => Math.max(1, prev - 1))}
                disabled={currentPage === 1}
                className="px-4 py-2 rounded-xl bg-white/5 border border-white/10 text-xs font-black text-foreground hover:bg-white/10 disabled:opacity-40 transition-all cursor-pointer"
              >
                Previous
              </button>

              <span className="text-xs font-extrabold text-muted-foreground">
                Page <span className="text-foreground">{currentPage}</span> of{" "}
                <span className="text-foreground">{totalPages}</span>
              </span>

              <button
                onClick={() => setCurrentPage((prev) => Math.min(totalPages, prev + 1))}
                disabled={currentPage === totalPages}
                className="px-4 py-2 rounded-xl bg-white/5 border border-white/10 text-xs font-black text-foreground hover:bg-white/10 disabled:opacity-40 transition-all cursor-pointer"
              >
                Next
              </button>
            </div>
          )}
        </div>
      </ErrorBoundary>
    </ProtectedRoute>
  );
}
