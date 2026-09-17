"use client";

import React, { useState, useMemo } from "react";
import Link from "next/link";
import { ProtectedRoute } from "@/components/shell/ProtectedRoute";
import { LeadScoreRing } from "@/components/ui/LeadScoreRing";
import { OpportunityBadge, ProductOpportunity } from "@/components/ui/OpportunityBadge";
import { ModalOverlay } from "@/components/ui/ModalOverlay";
import { ClayButton } from "@/components/ui/ClayButton";
import { GlassCard } from "@/components/ui/GlassCard";
import { AnimatedSearchBar } from "@/components/ui/AnimatedSearchBar";
import { api } from "@/lib/api";
import { useUnifiedLeads } from "@/hooks/useUnifiedLeads";
import { useDebounce } from "@/hooks/useDebounce";
import { motion, AnimatePresence } from "framer-motion";
import {
  Search,
  Plus,
  Download,
  MapPin,
  Building2,
  ChevronRight,
  X,
  UserCheck,
  Filter,
} from "lucide-react";

export default function LeadDatabasePage() {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedProduct, setSelectedProduct] = useState<string>("ALL");
  const [selectedPriority, setSelectedPriority] = useState<string>("ALL");
  const [selectedStage, setSelectedStage] = useState<string>("ALL");
  const [selectedLeadIds, setSelectedLeadIds] = useState<number[]>([]);
  const [isExporting, setIsExporting] = useState(false);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);

  const [newCompName, setNewCompName] = useState("");
  const [newIndustry, setNewIndustry] = useState("Automotive Manufacturing");
  const [newCity, setNewCity] = useState("Pune");
  const [newProduct, setNewProduct] = useState<ProductOpportunity>("MES");

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [addError, setAddError] = useState<string | null>(null);

  const debouncedQuery = useDebounce(searchQuery, 500);

  // Query unified leads via TanStack Query
  const { data: unifiedData, isLoading, refetch } = useUnifiedLeads({
    q: debouncedQuery.trim() || undefined,
    product: selectedProduct !== "ALL" ? selectedProduct : undefined,
    status: selectedPriority !== "ALL" ? selectedPriority.toUpperCase() : undefined,
    sales_stage: selectedStage !== "ALL" ? selectedStage.toUpperCase().replace(/\s+/g, "_") : undefined,
    limit: 100,
  });

  const leads: any[] = (unifiedData?.leads as any[]) || [];

  const handleExportCSV = async () => {
    setIsExporting(true);
    try {
      await api.exportLeads({
        lead_ids: selectedLeadIds.length > 0 ? selectedLeadIds : undefined,
        format: "csv",
        product: selectedProduct !== "ALL" ? selectedProduct : undefined,
      });
    } catch (err) {
      console.error(err);
    } finally {
      setIsExporting(false);
    }
  };

  const handleToggleSelect = (id: number) => {
    setSelectedLeadIds((prev) =>
      prev.includes(id) ? prev.filter((i) => i !== id) : [...prev, id]
    );
  };

  const handleSelectAll = () => {
    if (selectedLeadIds.length === leads.length) {
      setSelectedLeadIds([]);
    } else {
      setSelectedLeadIds(leads.map((l) => l.id));
    }
  };

  const handleAddLead = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCompName.trim()) return;
    setIsSubmitting(true);
    setAddError(null);
    try {
      await api.createCompany({
        name: newCompName.trim(),
        industry: newIndustry.trim(),
        city: newCity.trim() || undefined,
        product_opportunity: newProduct,
        opportunity_confidence: 0.90,
      });
      setNewCompName("");
      setIsAddModalOpen(false);
      refetch();
    } catch (err: any) {
      setAddError(err?.message || "Failed to create company lead.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <ProtectedRoute>
      <div className="space-y-8 px-6 py-8 max-w-7xl mx-auto">
        {/* Page Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-sans text-[#777b86] bg-[#f2f2f3] dark:bg-[#202328] dark:text-[#a3a6af]">
              <Building2 className="w-3.5 h-3.5" />
              <span>Lead Database Registry</span>
            </div>
            <h1 className="font-serif text-4xl sm:text-5xl font-normal tracking-tight text-[#17191c] dark:text-white">
              B2B Lead Intelligence Database
            </h1>
            <p className="font-sans text-sm text-[#777b86] dark:text-[#a3a6af]">
              Search, filter, and manage verified B2B companies with AI software opportunity ratings.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <ClayButton variant="ghost" size="sm" onClick={handleExportCSV}>
              <Download className="w-3.5 h-3.5" />
              <span>Export CSV</span>
            </ClayButton>

            <ClayButton variant="primary" size="sm" onClick={() => setIsAddModalOpen(true)}>
              <Plus className="w-3.5 h-3.5" />
              <span>Add B2B Lead</span>
            </ClayButton>
          </div>
        </div>

        {/* Filter Toolbar with Animated Search Bar */}
        <GlassCard variant="neutral" interactive={false} className="p-6 space-y-4">
          <AnimatedSearchBar
            value={searchQuery}
            onChange={setSearchQuery}
            placeholder="Filter by company name, industry, city, or software need..."
            resultCount={leads.length}
          />

          {/* Filter Chips */}
          <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-[#ececec] dark:border-[#2d3036]">
            <div className="flex items-center gap-2 overflow-x-auto w-full md:w-auto py-1">
              <span className="text-xs font-sans text-[#777b86] uppercase tracking-wider whitespace-nowrap flex items-center gap-1.5">
                <Filter className="w-3 h-3" /> Need:
              </span>
              {["ALL", "MES", "DMS", "COURIER", "MULTIPLE"].map((p) => (
                <button
                  key={p}
                  onClick={() => setSelectedProduct(p)}
                  className={`px-3 py-1 rounded-full text-xs font-sans cursor-pointer transition-colors ${
                    selectedProduct === p
                      ? "bg-[#17191c] text-white dark:bg-white dark:text-[#17191c]"
                      : "bg-white dark:bg-[#1a1c20] text-[#777b86] border border-[#ececec] dark:border-[#2d3036]"
                  }`}
                >
                  {p}
                </button>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-4 text-xs font-sans">
              <div className="flex items-center gap-2">
                <span className="text-[10px] text-[#777b86] uppercase">Priority:</span>
                {["ALL", "Hot", "Warm", "Cold"].map((priority) => (
                  <button
                    key={priority}
                    onClick={() => setSelectedPriority(priority)}
                    className={`px-2.5 py-1 rounded-full text-xs cursor-pointer transition-colors ${
                      selectedPriority === priority
                        ? "bg-[#17191c] text-white dark:bg-white dark:text-[#17191c]"
                        : "bg-white dark:bg-[#1a1c20] text-[#777b86] border border-[#ececec] dark:border-[#2d3036]"
                    }`}
                  >
                    {priority}
                  </button>
                ))}
              </div>

              <div className="flex items-center gap-2">
                <span className="text-[10px] text-[#777b86] uppercase">Stage:</span>
                {["ALL", "New Lead", "Contacted", "Requirement Identified", "Demo Scheduled", "Negotiation"].map(
                  (stg) => (
                    <button
                      key={stg}
                      onClick={() => setSelectedStage(stg)}
                      className={`px-2.5 py-1 rounded-full text-xs cursor-pointer transition-colors ${
                        selectedStage === stg
                          ? "bg-[#FF7B72] text-white font-bold"
                          : "bg-[#161A22] text-[#8B949E] border border-white/10 hover:text-white hover:bg-[#1E232B]"
                      }`}
                    >
                      {stg}
                    </button>
                  )
                )}
              </div>
            </div>
          </div>
        </GlassCard>

        {/* Data Table View (Desktop & Tablet) */}
        <div className="hidden md:block rounded-[24px] bg-[#161A22] border border-white/12 overflow-hidden shadow-xl">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs font-sans">
              <thead>
                <tr className="border-b border-white/12 text-xs font-medium text-[#8B949E] bg-[#12151C]">
                  <th className="py-3.5 px-4">Company</th>
                  <th className="py-3.5 px-4">Industry</th>
                  <th className="py-3.5 px-4">Location</th>
                  <th className="py-3.5 px-4">Software Fit</th>
                  <th className="py-3.5 px-4 text-center">Score Ring</th>
                  <th className="py-3.5 px-4">Priority</th>
                  <th className="py-3.5 px-4 text-center">Decision Makers</th>
                  <th className="py-3.5 px-4">Sales Stage</th>
                  <th className="py-3.5 px-4 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/10">
                {leads.map((comp: any) => {
                  const productOpp = comp.product_opportunity || comp.productFit || "MES";
                  const confidence = comp.opportunity_confidence || comp.productConfidence || 0.9;
                  const leadScore = comp.score?.overall_score ?? comp.leadScore ?? 75;
                  const statusLabel = comp.qualification?.status || comp.priority || "WARM";
                  const stageLabel = comp.sales_stage || comp.salesStage || "NEW_LEAD";
                  const dmName = comp.primary_decision_maker?.name || (comp.decisionMakers?.[0]?.name) || "Operations Lead";

                  return (
                    <tr key={comp.id} className="hover:bg-white/[0.05] transition-colors">
                      <td className="py-3.5 px-4 font-medium text-white">
                        <div className="flex items-center gap-3">
                          <div className="w-9 h-9 rounded-full bg-[#1E232B] text-[#FF7B72] font-serif text-sm font-normal flex items-center justify-center shrink-0 border border-white/10">
                            {(comp.name || "C").charAt(0)}
                          </div>
                          <div>
                            <Link href={`/company/${comp.id}`} className="font-medium hover:underline text-white">
                              {comp.name}
                            </Link>
                            <div className="text-[10px] text-[#8B949E]">{comp.business_type || comp.businessType || "B2B Entity"}</div>
                          </div>
                        </div>
                      </td>
                      <td className="py-3.5 px-4 text-white">{comp.industry}</td>
                      <td className="py-3.5 px-4 text-[#8B949E]">
                        <span className="flex items-center gap-1">
                          <MapPin className="w-3.5 h-3.5" />
                          {comp.city || "Detroit"}{comp.state ? `, ${comp.state}` : ""}
                        </span>
                      </td>
                      <td className="py-3.5 px-4">
                        <OpportunityBadge opportunity={productOpp} confidence={confidence} size="sm" />
                      </td>
                      <td className="py-3.5 px-4 text-center">
                        <LeadScoreRing score={leadScore} size={36} strokeWidth={3} />
                      </td>
                      <td className="py-3.5 px-4">
                        <span className={`px-2.5 py-1 rounded-full text-[11px] font-medium ${
                          statusLabel === "HOT" || statusLabel === "Hot"
                            ? "bg-[#3a221a] text-[#FFAAAB] border border-[#FFAAAB]/30"
                            : "bg-[#1E232B] text-[#C9D1D9] border border-white/10"
                        }`}>
                          {statusLabel}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 text-center">
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium bg-[#1E232B] text-white border border-white/12">
                          <UserCheck className="w-3.5 h-3.5 text-[#56D364]" />
                          {dmName}
                        </span>
                      </td>
                      <td className="py-3.5 px-4">
                        <span className="px-2.5 py-1 rounded-full text-[11px] font-medium bg-[#1E232B] text-white border border-white/10">
                          {stageLabel}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 text-right">
                        <Link href={`/company/${comp.id}`}>
                          <ClayButton variant="ghost" size="sm">
                            <span>Open →</span>
                          </ClayButton>
                        </Link>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        {/* Stacked Card View (Mobile <768px Screens) */}
        <div className="block md:hidden space-y-4">
          {leads.map((comp: any) => {
            const productOpp = comp.product_opportunity || comp.productFit || "MES";
            const confidence = comp.opportunity_confidence || comp.productConfidence || 0.9;
            const leadScore = comp.score?.overall_score ?? comp.leadScore ?? 75;
            const statusLabel = comp.qualification?.status || comp.priority || "WARM";
            const stageLabel = comp.sales_stage || comp.salesStage || "NEW_LEAD";
            const dmName = comp.primary_decision_maker?.name || (comp.decisionMakers?.[0]?.name) || "Operations Lead";

            return (
              <GlassCard key={`mobile-lead-${comp.id}`} className="p-4 space-y-3.5">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-[#1E232B] text-[#FF7B72] font-serif text-base font-normal flex items-center justify-center shrink-0 border border-white/10">
                      {(comp.name || "C").charAt(0)}
                    </div>
                    <div>
                      <Link href={`/company/${comp.id}`} className="font-bold text-sm text-white hover:underline line-clamp-1">
                        {comp.name}
                      </Link>
                      <div className="text-xs text-[#8B949E]">{comp.industry}</div>
                    </div>
                  </div>
                  <LeadScoreRing score={leadScore} size={36} strokeWidth={3} />
                </div>

                <div className="flex items-center justify-between gap-2 pt-1">
                  <OpportunityBadge opportunity={productOpp} confidence={confidence} size="sm" />
                  <span className="flex items-center gap-1 text-xs text-[#8B949E]">
                    <MapPin className="w-3.5 h-3.5 text-cyan-500" />
                    {comp.city || "Detroit"}
                  </span>
                </div>

                <div className="flex items-center justify-between text-xs pt-2 border-t border-white/10 text-[#8B949E]">
                  <span className="inline-flex items-center gap-1 text-white">
                    <UserCheck className="w-3.5 h-3.5 text-[#56D364]" />
                    {dmName}
                  </span>
                  <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                    statusLabel === "HOT" || statusLabel === "Hot"
                      ? "bg-[#3a221a] text-[#FFAAAB] border border-[#FFAAAB]/30"
                      : "bg-[#1E232B] text-[#C9D1D9] border border-white/10"
                  }`}>
                    {statusLabel}
                  </span>
                </div>

                <div className="flex items-center justify-between pt-1">
                  <span className="text-[11px] text-[#8B949E] font-mono">
                    Stage: <strong className="text-white">{stageLabel}</strong>
                  </span>
                  <Link href={`/company/${comp.id}`}>
                    <button className="px-3 py-1 rounded-full text-xs font-bold bg-cyan-500/20 text-cyan-400 border border-cyan-500/30 hover:bg-cyan-500/30 transition-colors cursor-pointer">
                      Inspect →
                    </button>
                  </Link>
                </div>
              </GlassCard>
            );
          })}
        </div>

        {/* Add Lead Modal */}
        <ModalOverlay isOpen={isAddModalOpen} onClose={() => setIsAddModalOpen(false)}>
          <div className="p-6 rounded-[24px] bg-[#12151C] border border-white/12 max-w-lg w-full space-y-4 shadow-2xl text-white">
            <div className="flex items-center justify-between pb-3 border-b border-white/12">
              <h3 className="font-serif text-lg font-normal text-white flex items-center gap-2">
                <Plus className="w-5 h-5 text-[#FF7B72]" />
                Add New B2B Lead Record
              </h3>
              <button
                onClick={() => setIsAddModalOpen(false)}
                className="text-[#8B949E] hover:text-white cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleAddLead} className="space-y-4 font-sans text-xs">
              <div>
                <label className="block font-medium text-white mb-1">
                  Company Name
                </label>
                <input
                  type="text"
                  value={newCompName}
                  onChange={(e) => setNewCompName(e.target.value)}
                  placeholder="e.g. Paramount Heavy Industries"
                  className="w-full px-4 py-2.5 rounded-[16px] bg-[#161A22] border border-white/12 text-white placeholder-[#8B949E] outline-none focus:border-[#FF7B72]"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block font-medium text-white mb-1">
                    Industry
                  </label>
                  <input
                    type="text"
                    value={newIndustry}
                    onChange={(e) => setNewIndustry(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-[16px] bg-[#161A22] border border-white/12 text-white placeholder-[#8B949E] outline-none focus:border-[#FF7B72]"
                  />
                </div>
                <div>
                  <label className="block font-medium text-white mb-1">
                    City
                  </label>
                  <input
                    type="text"
                    value={newCity}
                    onChange={(e) => setNewCity(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-[16px] bg-[#161A22] border border-white/12 text-white placeholder-[#8B949E] outline-none focus:border-[#FF7B72]"
                  />
                </div>
              </div>

              <div>
                <label className="block font-medium text-white mb-1">
                  Detected Product Opportunity
                </label>
                <select
                  value={newProduct}
                  onChange={(e) => setNewProduct(e.target.value as any)}
                  className="w-full px-4 py-2.5 rounded-[16px] bg-[#161A22] border border-white/12 text-white outline-none focus:border-[#FF7B72]"
                >
                  <option value="MES">MES (Manufacturing Execution Systems)</option>
                  <option value="DMS">DMS (Document Management Systems)</option>
                  <option value="COURIER">Courier Management Software</option>
                  <option value="TMS">TMS (Transport & Fleet Management)</option>
                  <option value="WMS">WMS (Warehouse Management)</option>
                  <option value="CAL">PrecisionCAL (Calibration Management)</option>
                  <option value="CRAFTMATE">CraftMate (Visitor & Gate Pass)</option>
                  <option value="CRM">Micraft CRM (Customer Relationships)</option>
                  <option value="AI_BOT">Reptile AI Bot (Automation)</option>
                  <option value="MULTIPLE">Multiple Products</option>
                </select>
              </div>

              {addError && (
                <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-400 text-xs font-sans">
                  {addError}
                </div>
              )}

              <div className="pt-4 flex items-center justify-end gap-3 border-t border-white/12">
                <ClayButton type="button" variant="ghost" size="sm" onClick={() => setIsAddModalOpen(false)}>
                  Cancel
                </ClayButton>
                <ClayButton type="submit" variant="primary" size="sm" disabled={isSubmitting}>
                  {isSubmitting ? "Saving..." : "Save Lead to Database"}
                </ClayButton>
              </div>
            </form>
          </div>
        </ModalOverlay>
      </div>
    </ProtectedRoute>
  );
}
