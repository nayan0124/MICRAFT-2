"use client";

import React, { useEffect, useState, useRef } from "react";
import { useRouter } from "next/navigation";
import { Search, Building2, ArrowRight, X, Loader2, Sparkles, MapPin } from "lucide-react";
import { api } from "@/lib/api";

interface CommandPaletteProps {
  isOpen: boolean;
  onClose: () => void;
}

interface PaletteLead {
  id: number;
  name: string;
  industry: string;
  city?: string;
  product_opportunity?: string;
  overall_score?: number;
}

const DEFAULT_SUGGESTIONS: PaletteLead[] = [
  { id: 1, name: "Apex Precision Dynamics", industry: "Manufacturing", city: "Detroit", product_opportunity: "MES", overall_score: 94 },
  { id: 2, name: "Bharat Auto Component Group", industry: "Automotive", city: "Pune", product_opportunity: "DMS", overall_score: 89 },
  { id: 3, name: "Swift Courier Logistics", industry: "Logistics", city: "Chicago", product_opportunity: "COURIER", overall_score: 91 },
  { id: 4, name: "Mahindra Engineering Solutions", industry: "Industrial", city: "Chennai", product_opportunity: "MES", overall_score: 87 },
  { id: 5, name: "Kalyani Precision Steels", industry: "Heavy Industry", city: "Pune", product_opportunity: "MES", overall_score: 85 },
];

export function CommandPalette({ isOpen, onClose }: CommandPaletteProps) {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<PaletteLead[]>(DEFAULT_SUGGESTIONS);
  const [isLoading, setIsLoading] = useState(false);
  const [selectedIndex, setSelectedIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const debounceTimerRef = useRef<NodeJS.Timeout | null>(null);

  // Focus on open and reset query
  useEffect(() => {
    if (isOpen) {
      setQuery("");
      setResults(DEFAULT_SUGGESTIONS);
      setSelectedIndex(0);
      setTimeout(() => inputRef.current?.focus(), 50);
    }
  }, [isOpen]);

  // Live search debounced query against real backend
  useEffect(() => {
    if (!isOpen) return;

    if (debounceTimerRef.current) clearTimeout(debounceTimerRef.current);

    if (!query.trim()) {
      setResults(DEFAULT_SUGGESTIONS);
      setIsLoading(false);
      return;
    }

    setIsLoading(true);
    debounceTimerRef.current = setTimeout(async () => {
      try {
        const res = await api.getUnifiedLeads({ search: query, limit: 8 });
        if (res && res.leads && res.leads.length > 0) {
          const mapped: PaletteLead[] = res.leads.map((l: any) => ({
            id: l.id,
            name: l.name,
            industry: l.industry,
            city: l.city,
            product_opportunity: l.product_opportunity,
            overall_score: l.score?.overall_score ?? l.overall_score ?? 85,
          }));
          setResults(mapped);
        } else {
          // Local fallback filter
          const localFiltered = DEFAULT_SUGGESTIONS.filter(
            (item) =>
              item.name.toLowerCase().includes(query.toLowerCase()) ||
              item.industry.toLowerCase().includes(query.toLowerCase()) ||
              (item.product_opportunity && item.product_opportunity.toLowerCase().includes(query.toLowerCase())) ||
              (item.city && item.city.toLowerCase().includes(query.toLowerCase()))
          );
          setResults(localFiltered);
        }
      } catch (e) {
        // Fallback filter
        const localFiltered = DEFAULT_SUGGESTIONS.filter(
          (item) =>
            item.name.toLowerCase().includes(query.toLowerCase()) ||
            item.industry.toLowerCase().includes(query.toLowerCase()) ||
            (item.product_opportunity && item.product_opportunity.toLowerCase().includes(query.toLowerCase()))
        );
        setResults(localFiltered);
      } finally {
        setIsLoading(false);
        setSelectedIndex(0);
      }
    }, 300);

    return () => {
      if (debounceTimerRef.current) clearTimeout(debounceTimerRef.current);
    };
  }, [query, isOpen]);

  // Keyboard navigation
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (!isOpen) {
        if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
          e.preventDefault();
          onClose(); // or open
        }
        return;
      }

      if (e.key === "Escape") {
        e.preventDefault();
        onClose();
      } else if (e.key === "ArrowDown") {
        e.preventDefault();
        setSelectedIndex((prev) => (prev < results.length - 1 ? prev + 1 : 0));
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        setSelectedIndex((prev) => (prev > 0 ? prev - 1 : results.length - 1));
      } else if (e.key === "Enter" && results.length > 0) {
        e.preventDefault();
        const selected = results[selectedIndex] || results[0];
        if (selected) {
          onClose();
          router.push(`/company/${selected.id}`);
        }
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose, results, selectedIndex, router]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center pt-16 sm:pt-24 px-4 bg-slate-900/40 dark:bg-black/60 backdrop-blur-[12px] transition-all animate-fade-in"
      style={{ WebkitBackdropFilter: "blur(12px)" }}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-2xl rounded-2xl bg-white dark:bg-[#0F131C] border border-[#E2E8F0] dark:border-white/10 shadow-2xl dark:shadow-[0_25px_60px_rgba(0,0,0,0.9)] overflow-hidden transition-all duration-200">
        {/* Search Header */}
        <div className="flex items-center gap-3 p-4 border-b border-[#E2E8F0] dark:border-white/10 bg-white dark:bg-[#131722]">
          {isLoading ? (
            <Loader2 className="w-5 h-5 text-cyan-600 dark:text-cyan-400 animate-spin shrink-0" />
          ) : (
            <Search className="w-5 h-5 text-[#64748B] dark:text-cyan-400 shrink-0" />
          )}
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Type a company name, industry, or software need (e.g. MES Pune)..."
            className="w-full bg-transparent text-sm font-medium text-[#0F172A] dark:text-white placeholder-[#94A3B8] dark:placeholder-[#8B949E] focus:outline-none"
          />
          {query ? (
            <button
              onClick={() => setQuery("")}
              aria-label="Clear search"
              className="p-1 rounded-lg text-[#94A3B8] hover:text-[#0F172A] dark:hover:text-white hover:bg-[#F1F5F9] dark:hover:bg-white/10 transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          ) : (
            <kbd className="hidden sm:inline-block px-2 py-0.5 rounded-md bg-[#F1F5F9] dark:bg-white/10 text-[10px] font-mono text-[#475569] dark:text-slate-300 border border-[#E2E8F0] dark:border-white/10">
              ESC to exit
            </kbd>
          )}
        </div>

        {/* Results List */}
        <div className="max-h-96 overflow-y-auto p-2 space-y-1 bg-white dark:bg-[#0F131C]">
          {results.length === 0 ? (
            <div className="p-8 text-center space-y-1">
              <p className="text-xs font-bold text-[#0F172A] dark:text-white">
                No lead opportunities matching &quot;{query}&quot;
              </p>
              <p className="text-[11px] text-[#64748B] dark:text-[#8B949E]">
                Try searching by company name, industry (e.g. Manufacturing, Logistics), or software fit (MES, DMS, Courier).
              </p>
            </div>
          ) : (
            results.map((item, idx) => {
              const isSelected = idx === selectedIndex;
              const prod = item.product_opportunity || "MES";
              const score = item.overall_score ?? 85;

              return (
                <div
                  key={item.id}
                  onClick={() => {
                    onClose();
                    router.push(`/company/${item.id}`);
                  }}
                  onMouseEnter={() => setSelectedIndex(idx)}
                  className={`flex items-center justify-between p-3 rounded-xl transition-all cursor-pointer group ${
                    isSelected
                      ? "bg-[#F1F5F9] dark:bg-white/10 shadow-sm"
                      : "hover:bg-[#F8FAFC] dark:hover:bg-white/5"
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-9 h-9 rounded-xl bg-cyan-500/10 dark:bg-cyan-500/20 border border-cyan-500/20 dark:border-cyan-400/30 flex items-center justify-center text-cyan-700 dark:text-cyan-300 font-bold text-xs shrink-0">
                      <Building2 className="w-4 h-4" />
                    </div>

                    <div className="flex flex-col text-left min-w-0">
                      <span className="text-xs font-bold text-[#0F172A] dark:text-white group-hover:text-cyan-700 dark:group-hover:text-cyan-300 transition-colors truncate">
                        {item.name}
                      </span>
                      <div className="flex items-center gap-1.5 text-[11px] text-[#475569] dark:text-slate-400 truncate">
                        <span>{item.industry}</span>
                        {item.city && (
                          <>
                            <span>•</span>
                            <span className="flex items-center gap-0.5">
                              <MapPin className="w-2.5 h-2.5 text-cyan-600 dark:text-cyan-400" />
                              {item.city}
                            </span>
                          </>
                        )}
                        <span>•</span>
                        <span className="text-cyan-700 dark:text-cyan-400 font-semibold">{prod} Software</span>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-3 shrink-0">
                    <span className="px-2.5 py-0.5 rounded-full text-[11px] font-mono font-bold bg-[#ECFDF5] text-[#047857] border border-[#A7F3D0] dark:bg-emerald-500/20 dark:text-emerald-300 dark:border-emerald-500/30">
                      {score}% Fit
                    </span>
                    <ArrowRight className="w-4 h-4 text-[#94A3B8] group-hover:text-[#0891B2] dark:text-slate-400 dark:group-hover:text-cyan-300 transition-colors" />
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Keyboard Footer */}
        <div className="px-4 py-2.5 bg-[#F8FAFC] dark:bg-[#131722] border-t border-[#E2E8F0] dark:border-white/10 flex items-center justify-between text-[11px] text-[#94A3B8] dark:text-[#8B949E] font-mono">
          <span className="font-semibold text-[#64748B] dark:text-[#8B949E]">Search Lead Database</span>
          <div className="flex items-center gap-3">
            <span className="flex items-center gap-1">
              <kbd className="px-1.5 py-0.5 rounded bg-white dark:bg-white/10 text-[#475569] dark:text-white border border-[#E2E8F0] dark:border-white/10 shadow-xs font-bold text-[10px]">↑↓</kbd> navigate
            </span>
            <span className="flex items-center gap-1">
              <kbd className="px-1.5 py-0.5 rounded bg-white dark:bg-white/10 text-[#475569] dark:text-white border border-[#E2E8F0] dark:border-white/10 shadow-xs font-bold text-[10px]">↵</kbd> select
            </span>
            <span className="flex items-center gap-1">
              <kbd className="px-1.5 py-0.5 rounded bg-white dark:bg-white/10 text-[#475569] dark:text-white border border-[#E2E8F0] dark:border-white/10 shadow-xs font-bold text-[10px]">ESC</kbd> exit
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
