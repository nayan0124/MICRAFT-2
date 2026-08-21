"use client";

import React from "react";
import { SearchX, RotateCcw } from "lucide-react";
import { motion } from "framer-motion";

export interface EmptyStateProps {
  title?: string;
  description?: string;
  icon?: React.ReactNode;
  action?: React.ReactNode;
  onResetFilters?: () => void;
  resetLabel?: string;
  className?: string;
}

export function EmptyState({
  title = "No companies found",
  description = "No records matched your search criteria. Try adjusting your search term or clearing filters.",
  icon,
  action,
  onResetFilters,
  resetLabel = "Clear all filters",
  className = "",
}: EmptyStateProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -12 }}
      className={`w-full py-16 px-6 text-center rounded-[24px] bg-[#161A22] border border-white/12 flex flex-col items-center justify-center space-y-4 shadow-lg ${className}`}
    >
      <div className="w-16 h-16 rounded-full bg-[#1E232B] flex items-center justify-center text-[#8B949E] border border-white/10">
        {icon || <SearchX className="w-8 h-8 stroke-[1.5]" />}
      </div>

      <div className="max-w-md space-y-1.5">
        <h3 className="font-serif text-2xl font-normal text-white tracking-tight">
          {title}
        </h3>
        <p className="font-sans text-sm text-[#C9D1D9] leading-relaxed">
          {description}
        </p>
      </div>

      {action ? (
        <div className="mt-2">{action}</div>
      ) : onResetFilters ? (
        <button
          type="button"
          onClick={onResetFilters}
          className="mt-2 inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#FF7B72] text-white text-xs font-sans font-medium hover:brightness-110 transition-opacity cursor-pointer shadow-md"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>{resetLabel}</span>
        </button>
      ) : null}
    </motion.div>
  );
}
