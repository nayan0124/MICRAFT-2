"use client";

import React, { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Search,
  X,
  AtSign,
  Info,
  ArrowRight,
  Building2,
  Users,
  Factory,
  FileText,
  Truck,
  Sparkles,
  ChevronRight,
  ExternalLink,
  ShieldAlert,
} from "lucide-react";
import Link from "next/link";
import { INITIAL_COMPANIES, CompanyLead } from "@/lib/mockData";
import { OpportunityBadge } from "./OpportunityBadge";

export interface SearchPopupModalProps {
  onClose: () => void;
  initialQuery?: string;
}

export function SearchPopupModal({ onClose, initialQuery = "" }: SearchPopupModalProps) {
  const [query, setQuery] = useState(initialQuery);
  const [selectedCategory, setSelectedCategory] = useState<"ALL" | "MES" | "DMS" | "COURIER">("ALL");
  const inputRef = useRef<HTMLInputElement>(null);

  // Focus input automatically on open
  useEffect(() => {
    const timer = setTimeout(() => {
      inputRef.current?.focus();
    }, 50);
    return () => clearTimeout(timer);
  }, []);

  // Filter companies based on query & category
  const filteredCompanies = INITIAL_COMPANIES.filter((company) => {
    const q = query.toLowerCase().trim();
    const categoryMatch = selectedCategory === "ALL" || company.productFit === selectedCategory;

    if (!q) return categoryMatch;

    const nameMatch = company.name.toLowerCase().includes(q);
    const industryMatch = company.industry.toLowerCase().includes(q);
    const locationMatch = company.location.toLowerCase().includes(q);
    const fitMatch = company.productFit.toLowerCase().includes(q);
    const reqMatch = company.aiQualification.potentialRequirement?.toLowerCase().includes(q) || false;
    const dmMatch = company.decisionMakers.some(
      (dm) => dm.name.toLowerCase().includes(q) || dm.role.toLowerCase().includes(q)
    );

    return categoryMatch && (nameMatch || industryMatch || locationMatch || fitMatch || reqMatch || dmMatch);
  });

  // Extract decision makers from matching companies
  const matchingContacts = filteredCompanies.flatMap((c) =>
    c.decisionMakers.map((dm) => ({ ...dm, companyName: c.name, companyId: c.id }))
  ).slice(0, 4);

  return (
    <div className="w-[92vw] max-w-2xl bg-white dark:bg-[#12151C] border border-[#E2E8F0] dark:border-white/12 rounded-[24px] shadow-2xl dark:shadow-[0_24px_70px_rgba(0,0,0,0.8)] overflow-hidden text-[#0F172A] dark:text-white font-sans">
      {/* ── TOP COMPOSER SEARCH HEADER WITH SHEEN GLARE ── */}
      <div className="p-4 bg-[#F8FAFC] dark:bg-[#161A22] border-b border-[#E2E8F0] dark:border-white/12 relative overflow-hidden group">
        {/* Topbar Sheen Glare Sweep */}
        <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-1000 ease-out pointer-events-none z-0" />

        <form onSubmit={(e) => e.preventDefault()} className="flex items-center gap-3 relative z-10">
          <div className="flex items-center gap-1.5 text-[#64748B] dark:text-[#8B949E] shrink-0 pl-1">
            <AtSign className="w-4 h-4 hover:text-[#0F172A] dark:hover:text-white cursor-pointer transition-colors" />
            <Info className="w-4 h-4 hover:text-[#0F172A] dark:hover:text-white cursor-pointer transition-colors" />
          </div>

          <div className="flex-1 relative">
            <input
              ref={inputRef}
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Ask anything about B2B leads, MES/DMS needs, contacts, or location..."
              className="w-full bg-transparent border-none outline-none font-sans text-base text-[#0F172A] dark:text-white placeholder-[#94A3B8] dark:placeholder-[#8B949E]"
            />
          </div>

          {query && (
            <button
              type="button"
              onClick={() => setQuery("")}
              aria-label="Clear search query"
              className="p-1.5 rounded-full text-[#94A3B8] hover:text-[#0F172A] dark:text-[#8B949E] dark:hover:text-white hover:bg-slate-200 dark:hover:bg-white/10 transition-colors focus-visible:ring-2 focus-visible:ring-cyan-500 focus-visible:outline-none"
            >
              <X className="w-4 h-4" />
            </button>
          )}

          <button
            type="submit"
            aria-label="Submit search"
            className="w-10 h-10 rounded-full bg-cyan-600 dark:bg-[#FF7B72] text-white flex items-center justify-center shrink-0 cursor-pointer shadow-md hover:scale-105 transition-transform focus-visible:ring-2 focus-visible:ring-cyan-500 focus-visible:outline-none"
          >
            <ArrowRight className="w-4 h-4" />
          </button>
        </form>
      </div>

      {/* ── CATEGORY FILTER TABS ── */}
      <div className="px-4 py-2.5 bg-[#F1F5F9] dark:bg-[#12151C] border-b border-[#E2E8F0] dark:border-white/12 flex items-center gap-2 overflow-x-auto">
        <span className="text-xs font-sans text-[#64748B] dark:text-[#8B949E] mr-1">Filter by Need:</span>
        {(["ALL", "MES", "DMS", "COURIER"] as const).map((cat) => (
          <button
            key={cat}
            onClick={() => setSelectedCategory(cat)}
            className={`text-xs py-1.5 px-3.5 rounded-full font-sans cursor-pointer transition-all ${
              selectedCategory === cat
                ? "bg-cyan-600 dark:bg-[#FF7B72] text-white font-bold"
                : "bg-white dark:bg-[#161A22] text-[#64748B] dark:text-[#8B949E] hover:bg-slate-200 dark:hover:bg-[#1E232B] hover:text-[#0F172A] dark:hover:text-white border border-[#E2E8F0] dark:border-white/10"
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* ── POPUP RESULTS AREA ── */}
      <div className="max-h-[60vh] overflow-y-auto p-4 space-y-5 bg-white dark:bg-[#0E1013]">
        {filteredCompanies.length === 0 ? (
          <div className="py-12 text-center space-y-2">
            <Search className="w-8 h-8 mx-auto text-[#94A3B8] dark:text-[#8B949E]" />
            <p className="text-sm font-sans font-medium text-[#0F172A] dark:text-white">
              No matching leads found for &quot;{query}&quot;
            </p>
            <p className="text-xs font-sans text-[#64748B] dark:text-[#8B949E]">
              Try searching by company name, industry, or software solution (e.g. MES, DMS).
            </p>
          </div>
        ) : (
          <>
            {/* ── B2B LEADS RESULTS ── */}
            <div className="space-y-2.5">
              <div className="flex items-center justify-between text-xs font-sans text-[#64748B] dark:text-[#8B949E] uppercase tracking-wider px-1">
                <span>Matching Companies ({filteredCompanies.length})</span>
                <span>Product Opportunity</span>
              </div>

              <div className="space-y-2">
                {filteredCompanies.map((company) => (
                  <Link
                    key={company.id}
                    href={`/lead/${company.id}`}
                    onClick={onClose}
                    className="group block p-3.5 rounded-[16px] bg-[#F8FAFC] dark:bg-[#161A22] border border-[#E2E8F0] dark:border-white/12 hover:border-cyan-500/50 dark:hover:border-[#FF7B72]/50 transition-all"
                  >
                    <div className="flex items-center justify-between gap-3">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-cyan-500/10 dark:bg-[#1E232B] text-cyan-700 dark:text-[#FF7B72] font-serif text-base font-bold flex items-center justify-center shrink-0 border border-cyan-500/20 dark:border-white/10 group-hover:scale-105 transition-transform">
                          {company.name.charAt(0)}
                        </div>
                        <div>
                          <div className="font-sans font-bold text-sm text-[#0F172A] dark:text-white flex items-center gap-2">
                            <span>{company.name}</span>
                            <span className="text-xs font-normal text-[#64748B] dark:text-[#8B949E]">· {company.location}</span>
                          </div>
                          <p className="text-xs font-sans text-[#64748B] dark:text-[#8B949E] line-clamp-1 mt-0.5">
                            {company.industry} — {company.aiQualification.potentialRequirement}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-3 shrink-0">
                        <OpportunityBadge opportunity={company.productFit} />
                        <span className="text-xs font-sans font-medium px-2.5 py-1 rounded-full bg-[#ECFDF5] dark:bg-[#1E232B] text-[#047857] dark:text-white border border-[#A7F3D0] dark:border-white/12">
                          {company.leadScore}pt
                        </span>
                        <ChevronRight className="w-4 h-4 text-[#94A3B8] dark:text-[#8B949E] group-hover:translate-x-1 transition-transform" />
                      </div>
                    </div>
                  </Link>
                ))}
              </div>
            </div>

            {/* ── KEY CONTACTS RESULTS ── */}
            {matchingContacts.length > 0 && (
              <div className="space-y-2 pt-2 border-t border-[#E2E8F0] dark:border-white/12">
                <div className="text-xs font-sans text-[#64748B] dark:text-[#8B949E] uppercase tracking-wider px-1">
                  Matched Key Decision Makers
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {matchingContacts.map((dm) => (
                    <Link
                      key={dm.id}
                      href={`/lead/${dm.companyId}`}
                      onClick={onClose}
                      className="p-3 rounded-[14px] bg-[#F8FAFC] dark:bg-[#161A22] border border-[#E2E8F0] dark:border-white/12 hover:border-cyan-500/50 dark:hover:border-[#FF7B72]/50 transition-all flex items-center justify-between font-sans text-xs"
                    >
                      <div>
                        <p className="font-bold text-[#0F172A] dark:text-white">{dm.name}</p>
                        <p className="text-[11px] text-[#64748B] dark:text-[#8B949E]">{dm.role} — {dm.companyName}</p>
                      </div>
                      <Users className="w-3.5 h-3.5 text-[#64748B] dark:text-[#8B949E]" />
                    </Link>
                  ))}
                </div>
              </div>
            )}
          </>
        )}
      </div>

      {/* ── FOOTER HINT BAR ── */}
      <div className="px-4 py-3 bg-[#F8FAFC] dark:bg-[#161A22] border-t border-[#E2E8F0] dark:border-white/12 flex items-center justify-between text-xs text-[#64748B] dark:text-[#8B949E] font-sans">
        <div className="flex items-center gap-3">
          <span><kbd className="px-1.5 py-0.5 bg-white dark:bg-[#1E232B] border border-[#E2E8F0] dark:border-white/12 rounded text-[10px] text-[#0F172A] dark:text-white font-bold">↵</kbd> Select</span>
          <span><kbd className="px-1.5 py-0.5 bg-white dark:bg-[#1E232B] border border-[#E2E8F0] dark:border-white/12 rounded text-[10px] text-[#0F172A] dark:text-white font-bold">ESC</kbd> Close</span>
        </div>

        <Link
          href="/ai-search"
          onClick={onClose}
          className="font-bold text-cyan-600 dark:text-white hover:text-cyan-700 dark:hover:text-[#FF7B72] flex items-center gap-1 transition-colors"
        >
          <span>Open Full AI Command Center</span>
          <Sparkles className="w-3.5 h-3.5 text-cyan-600 dark:text-[#FF7B72]" />
        </Link>
      </div>
    </div>
  );
}
