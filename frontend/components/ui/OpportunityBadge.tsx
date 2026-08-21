"use client";

import React from "react";
import { clsx } from "clsx";
import { twMerge } from "tailwind-merge";
import { Factory, FileText, Truck, Layers, HelpCircle } from "lucide-react";

export type ProductOpportunity =
  | "MES Software"
  | "DMS Software"
  | "Courier Management Software"
  | "Multiple Opportunity"
  | "Not Relevant"
  | string;

interface OpportunityBadgeProps {
  opportunity: ProductOpportunity;
  confidence?: number;
  showIcon?: boolean;
  size?: "sm" | "md" | "lg";
  className?: string;
}

export function OpportunityBadge({
  opportunity,
  confidence,
  showIcon = true,
  size = "md",
  className,
}: OpportunityBadgeProps) {
  const getBadgeStyle = (opp: string) => {
    const oppLower = opp.toLowerCase();
    if (oppLower.includes("mes")) {
      return {
        bg: "bg-[var(--badge-mes-bg)] border-[var(--badge-mes-border)] text-[var(--badge-mes-text)] font-semibold",
        dot: "bg-violet-500 text-violet-500",
        icon: Factory,
        label: "MES Opportunity",
      };
    }
    if (oppLower.includes("dms")) {
      return {
        bg: "bg-[var(--badge-dms-bg)] border-[var(--badge-dms-border)] text-[var(--badge-dms-text)] font-semibold",
        dot: "bg-amber-500 text-amber-500",
        icon: FileText,
        label: "DMS Opportunity",
      };
    }
    if (oppLower.includes("courier")) {
      return {
        bg: "bg-[var(--badge-courier-bg)] border-[var(--badge-courier-border)] text-[var(--badge-courier-text)] font-semibold",
        dot: "bg-emerald-500 text-emerald-500",
        icon: Truck,
        label: "Courier Software",
      };
    }
    if (oppLower.includes("multiple")) {
      return {
        bg: "bg-[var(--badge-multiple-bg)] border-[var(--badge-multiple-border)] text-[var(--badge-multiple-text)] font-semibold",
        dot: "bg-cyan-500 text-cyan-500",
        icon: Layers,
        label: "Multiple Fit",
      };
    }
    return {
      bg: "bg-[var(--badge-neutral-bg)] border-[var(--badge-neutral-border)] text-[var(--badge-neutral-text)] font-semibold",
      dot: "bg-slate-400 text-slate-400",
      icon: HelpCircle,
      label: opp || "Not Relevant",
    };
  };

  const style = getBadgeStyle(opportunity);
  const Icon = style.icon;

  const sizeClasses = {
    sm: "px-2.5 py-0.5 text-[11px] gap-1.5",
    md: "px-3 py-1 text-xs gap-2",
    lg: "px-4 py-1.5 text-sm gap-2.5",
  };

  return (
    <div
      className={twMerge(
        clsx(
          "inline-flex items-center font-medium rounded-full border backdrop-blur-md transition-all",
          style.bg,
          sizeClasses[size],
          className
        )
      )}
    >
      <span className={clsx("w-2 h-2 rounded-full pulsing-dot shrink-0", style.dot)} />
      {showIcon && <Icon className="w-3.5 h-3.5 shrink-0" />}
      <span className="truncate">{style.label}</span>
      {confidence !== undefined && (
        <span className="ml-1 opacity-75 font-mono text-[10px]">
          ({Math.round(confidence * 100)}%)
        </span>
      )}
    </div>
  );
}
