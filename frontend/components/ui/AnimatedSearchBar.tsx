"use client";

import React, { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Search, X, Loader2, ArrowRight, SlidersHorizontal, AtSign, Info } from "lucide-react";
import { clsx } from "clsx";

import { useModal } from "@/lib/ModalContext";
import { SearchPopupModal } from "./SearchPopupModal";

export interface FilterOption {
  id: string;
  label: string;
  icon?: React.ComponentType<{ className?: string }>;
}

export interface AnimatedSearchBarProps {
  value: string;
  onChange: (val: string) => void;
  onSearch?: (query: string) => void;
  placeholder?: string;
  isLoading?: boolean;
  filters?: FilterOption[];
  selectedFilter?: string;
  onSelectFilter?: (filterId: string) => void;
  resultCount?: number;
  className?: string;
  compact?: boolean;
}

export function AnimatedSearchBar({
  value,
  onChange,
  onSearch,
  placeholder = "Search leads, companies, or software needs...",
  isLoading = false,
  filters = [],
  selectedFilter = "ALL",
  onSelectFilter,
  resultCount,
  className = "",
  compact = false,
}: AnimatedSearchBarProps) {
  const [isFocused, setIsFocused] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const { openModal, closeModal } = useModal();

  const handleOpenPopup = (initialQuery: string = value) => {
    openModal(
      "global-search-popup",
      <SearchPopupModal
        initialQuery={initialQuery}
        onClose={() => closeModal("global-search-popup")}
      />,
      { centered: true, closeOnBackdropClick: true, closeOnEsc: true }
    );
  };

  // Keyboard shortcut listener (⌘K / Ctrl+K)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === "k") {
        e.preventDefault();
        inputRef.current?.focus();
        handleOpenPopup();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [value]);

  const debounceTimerRef = useRef<NodeJS.Timeout | null>(null);

  const handleClear = () => {
    if (debounceTimerRef.current) clearTimeout(debounceTimerRef.current);
    onChange("");
    onSearch?.("");
    inputRef.current?.focus();
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newVal = e.target.value;
    onChange(newVal);
    if (debounceTimerRef.current) clearTimeout(debounceTimerRef.current);
    debounceTimerRef.current = setTimeout(() => {
      onSearch?.(newVal);
    }, 500);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (debounceTimerRef.current) clearTimeout(debounceTimerRef.current);
    onSearch?.(value);
  };

  if (compact) {
    return (
      <div className={clsx("w-full relative z-10", className)}>
        <form
          onSubmit={handleSubmit}
          className="relative overflow-hidden group bg-white dark:bg-[#161A22] border border-[#E2E8F0] dark:border-white/12 py-1.5 px-3.5 rounded-xl flex items-center gap-2.5 transition-all duration-200 focus-within:ring-2 focus-within:ring-cyan-600/30 focus-within:border-cyan-600/40"
        >
          {/* Feathered Angled Glare Sweep */}
          <div className="absolute inset-0 rounded-[inherit] overflow-hidden pointer-events-none z-0">
            <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-700 ease-out -skew-x-12 blur-[0.5px]" />
          </div>

          <Search className="w-4 h-4 text-[#64748B] dark:text-[#8B949E] shrink-0 relative z-10" />
          <input
            ref={inputRef}
            type="text"
            value={value}
            onChange={handleInputChange}
            onFocus={() => setIsFocused(true)}
            onBlur={() => setIsFocused(false)}
            placeholder={placeholder}
            className="w-full bg-transparent border-none outline-none font-sans text-xs text-[#0F172A] dark:text-white placeholder-[#94A3B8] dark:placeholder-[#8B949E] relative z-10"
          />
          <kbd
            onClick={() => handleOpenPopup()}
            className="hidden sm:inline-flex items-center gap-0.5 px-2 py-0.5 rounded text-[10px] font-mono text-[#475569] dark:text-[#8B949E] bg-[#F1F5F9] dark:bg-[#1E232B] border border-[#E2E8F0] dark:border-white/12 shrink-0 cursor-pointer hover:text-[#0F172A] dark:hover:text-white relative z-10"
          >
            ⌘K
          </kbd>
        </form>
      </div>
    );
  }

  return (
    <div className={clsx("w-full space-y-3 relative z-10", className)}>
      {/* ── HIGH-PERFORMANCE FLOATING SEARCH INPUT WITH FEATHERED ANGLED GLARE ── */}
      <form
        onSubmit={handleSubmit}
        className={clsx(
          "relative overflow-hidden group bg-white dark:bg-[#161A22] border p-2.5 rounded-[20px] flex items-center gap-3 transition-all duration-200 transform-gpu text-[#0F172A] dark:text-white",
          isFocused
            ? "border-cyan-600/50 dark:border-[#FF7B72] shadow-md dark:shadow-[0_12px_36px_rgba(0,0,0,0.6)]"
            : "border-[#E2E8F0] dark:border-white/12 shadow-xs hover:border-cyan-500/40 dark:hover:border-white/25"
        )}
      >
        {/* Feathered Angled Glare Sweep */}
        <div className="absolute inset-0 rounded-[inherit] overflow-hidden pointer-events-none z-0">
          <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-1000 ease-out -skew-x-12 blur-[0.5px]" />
        </div>

        {/* Left Side Helper Icons */}
        <div className="pl-2 flex items-center gap-2 text-[#64748B] dark:text-[#8B949E] shrink-0 relative z-10">
          <span onClick={() => handleOpenPopup()} title="Search by persona (@)">
            <AtSign className="w-4 h-4 hover:text-[#0F172A] dark:hover:text-white cursor-pointer transition-colors" />
          </span>
          <span onClick={() => handleOpenPopup()} title="Open Search Modal">
            <Info className="w-4 h-4 hover:text-[#0F172A] dark:hover:text-white cursor-pointer transition-colors" />
          </span>
        </div>

        {/* Input Field */}
        <div className="flex-1 relative z-10">
          <input
            ref={inputRef}
            type="text"
            value={value}
            onChange={handleInputChange}
            onFocus={() => setIsFocused(true)}
            onBlur={() => setIsFocused(false)}
            placeholder={placeholder}
            className="w-full bg-transparent border-none outline-none font-sans text-base text-[#0F172A] dark:text-white placeholder-[#94A3B8] dark:placeholder-[#8B949E] pr-4"
          />
        </div>

        {/* Right Action Cluster */}
        <div className="flex items-center gap-2 pr-1 shrink-0 relative z-10">
          {/* Result Count Badge */}
          {resultCount !== undefined && !isLoading && value.trim().length > 0 && (
            <span className="hidden sm:inline-flex px-3 py-1 rounded-full text-xs font-sans bg-[#F1F5F9] dark:bg-[#1E232B] text-[#475569] dark:text-white border border-[#E2E8F0] dark:border-white/12">
              {resultCount} {resultCount === 1 ? "lead" : "leads"}
            </span>
          )}

          {/* Clear Button */}
          <AnimatePresence>
            {value.length > 0 && (
              <motion.button
                type="button"
                aria-label="Clear search input"
                initial={{ scale: 0, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0, opacity: 0 }}
                whileTap={{ scale: 0.9 }}
                onClick={handleClear}
                className="p-1.5 rounded-full cursor-pointer text-[#94A3B8] hover:text-[#0F172A] dark:text-[#8B949E] dark:hover:text-white hover:bg-slate-100 dark:hover:bg-white/10"
                title="Clear search"
              >
                <X className="w-4 h-4" />
              </motion.button>
            )}
          </AnimatePresence>

          {/* Action Button */}
          <motion.button
            type="submit"
            aria-label="Execute search"
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            className="w-10 h-10 rounded-full bg-cyan-600 dark:bg-[#FF7B72] text-white flex items-center justify-center shrink-0 cursor-pointer shadow-md transform-gpu"
          >
            {isLoading ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <ArrowRight className="w-4 h-4" />
            )}
          </motion.button>
        </div>
      </form>

      {/* ── EMBEDDED FILTER CHIPS BAR ── */}
      {filters.length > 0 && (
        <div className="flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar pt-1">
          <div className="flex items-center gap-1.5 text-xs font-sans text-[#64748B] dark:text-[#8B949E] shrink-0 mr-1">
            <SlidersHorizontal className="w-3.5 h-3.5" />
            <span>Filter:</span>
          </div>
          {filters.map((filter) => {
            const isSelected = selectedFilter === filter.id;
            const Icon = filter.icon;
            return (
              <button
                key={filter.id}
                type="button"
                onClick={() => onSelectFilter?.(filter.id)}
                className={clsx(
                  "filter-chip shrink-0 cursor-pointer text-xs py-1.5 px-3.5 rounded-full flex items-center gap-1.5 font-sans font-medium transition-all duration-150",
                  isSelected
                    ? "bg-cyan-600 dark:bg-[#FF7B72] text-white font-bold"
                    : "bg-white dark:bg-[#161A22] text-[#64748B] dark:text-[#8B949E] hover:bg-slate-100 dark:hover:bg-[#1E232B] hover:text-[#0F172A] dark:hover:text-white border border-[#E2E8F0] dark:border-white/10"
                )}
              >
                {Icon && <Icon className="w-3.5 h-3.5" />}
                <span>{filter.label}</span>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
