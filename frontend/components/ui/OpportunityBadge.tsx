"use client";

import React, { useState, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Factory, FileText, Truck, Layers, XCircle, Sparkles } from "lucide-react";
import { badgePopVariants } from "@/lib/motion";

/* ─── TYPES ─── */
export type ProductOpportunity = "MES" | "DMS" | "COURIER" | "MULTIPLE" | "NOT_RELEVANT" | "PENDING";

export interface OpportunityBadgeProps {
  opportunity: ProductOpportunity;
  confidence?: number; // 0–1 or 0–100
  reasoningSnippet?: string;
  isLoading?: boolean;
  className?: string;
  size?: "sm" | "md" | "lg";
  align?: "left" | "center" | "right";
}

/* ─── BRAND DERIVED COLOR TOKENS ─── */
const BADGE_TOKENS: Record<
  string,
  {
    label: string;
    icon: typeof Factory;
    bg: string;
    border: string;
    fg: string;
  }
> = {
  MES: {
    label: "MES",
    icon: Factory,
    bg: "rgba(4, 52, 76, 0.12)",
    border: "rgba(4, 52, 76, 0.35)",
    fg: "#04344C",
  },
  DMS: {
    label: "DMS",
    icon: FileText,
    bg: "rgba(13, 78, 103, 0.15)",
    border: "rgba(13, 78, 103, 0.35)",
    fg: "#0D4E67",
  },
  COURIER: {
    label: "Courier Mgmt",
    icon: Truck,
    bg: "rgba(46, 126, 153, 0.15)",
    border: "rgba(46, 126, 153, 0.35)",
    fg: "#2E7E99",
  },
  MULTIPLE: {
    label: "Multiple Ops",
    icon: Layers,
    bg: "rgba(110, 207, 227, 0.20)",
    border: "rgba(110, 207, 227, 0.40)",
    fg: "#04344C",
  },
  NOT_RELEVANT: {
    label: "Not Relevant",
    icon: XCircle,
    bg: "rgba(148, 163, 184, 0.15)",
    border: "rgba(148, 163, 184, 0.35)",
    fg: "#64748B",
  },
  PENDING: {
    label: "Pending",
    icon: Layers,
    bg: "rgba(148, 163, 184, 0.10)",
    border: "rgba(148, 163, 184, 0.25)",
    fg: "#9098A8",
  },
};

/* ─── DEFAULT AI REASONING SNIPPETS ─── */
const DEFAULT_REASONING: Record<string, string> = {
  MES: "AI Signal: Shop-floor CNC machining lines detected with quality compliance mandates.",
  DMS: "AI Signal: Corporate firm handling high-volume regulatory contracts requiring document management.",
  COURIER: "AI Signal: Fleet operator managing delivery vehicles with real-time dispatch needs.",
  MULTIPLE: "AI Signal: Multiple software requirements detected across business operations.",
  NOT_RELEVANT: "AI Signal: No strong software opportunity indicators found in public data.",
  PENDING: "Classification pending — awaiting AI analysis.",
};

/* ─── CONFIDENCE RING (fixed 20px radial ring with centered integer %) ─── */
function ConfidenceRing({ value, color }: { value: number; color: string }) {
  const normalizedPct = Math.round(value <= 1 ? value * 100 : value);
  const size = 20;
  const strokeWidth = 2.2;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (normalizedPct / 100) * circumference;

  return (
    <div
      className="relative flex items-center justify-center shrink-0"
      style={{ width: size, height: size }}
    >
      <svg width={size} height={size} className="transform -rotate-90 block">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke={color}
          strokeWidth={strokeWidth}
          fill="transparent"
          opacity={0.25}
        />
        <motion.circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke={color}
          strokeWidth={strokeWidth}
          fill="transparent"
          strokeLinecap="round"
          strokeDasharray={circumference}
          initial={{ strokeDashoffset: circumference }}
          animate={{ strokeDashoffset: offset }}
          transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
        />
      </svg>
      <span
        className="absolute inset-0 flex items-center justify-center font-extrabold select-none"
        style={{ fontSize: 8.5, lineHeight: 1, color }}
      >
        {normalizedPct}
      </span>
    </div>
  );
}

/* ─── UNIFIED OPPORTUNITY BADGE WITH DEEP OCEAN BLUE TOKENS ─── */
export function OpportunityBadge({
  opportunity,
  confidence = 0,
  reasoningSnippet,
  isLoading = false,
  className = "",
  align = "left",
}: OpportunityBadgeProps) {
  const [showTooltip, setShowTooltip] = useState(false);
  const hoverTimerRef = useRef<NodeJS.Timeout | null>(null);
  const touchTimerRef = useRef<NodeJS.Timeout | null>(null);

  const token = BADGE_TOKENS[opportunity] || BADGE_TOKENS.PENDING;
  const Icon = token.icon;
  const reasoning = reasoningSnippet || DEFAULT_REASONING[opportunity] || DEFAULT_REASONING.PENDING;

  // Desktop Hover: 300ms delay to open, instant clear to close
  const handleMouseEnter = () => {
    if (hoverTimerRef.current) clearTimeout(hoverTimerRef.current);
    hoverTimerRef.current = setTimeout(() => {
      setShowTooltip(true);
    }, 300);
  };

  const handleMouseLeave = () => {
    if (hoverTimerRef.current) clearTimeout(hoverTimerRef.current);
    setShowTooltip(false);
  };

  // Mobile Touch: 500ms long press or tap toggle
  const handleTouchStart = () => {
    touchTimerRef.current = setTimeout(() => {
      setShowTooltip((prev) => !prev);
    }, 500);
  };

  const handleTouchEnd = () => {
    if (touchTimerRef.current) clearTimeout(touchTimerRef.current);
  };

  const alignmentClass =
    align === "right"
      ? "right-0"
      : align === "center"
      ? "left-1/2 -translate-x-1/2"
      : "left-0";

  return (
    <div
      className={`relative inline-flex items-center align-middle ${className}`}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
    >
      {/* ── Badge Pill Layout ── */}
      <motion.div
        variants={badgePopVariants}
        initial="initial"
        animate={isLoading ? "loading" : "resolved"}
        className="inline-flex items-center gap-2 select-none cursor-pointer shrink-0 dark:brightness-125"
        style={{
          height: 34,
          paddingLeft: 13,
          paddingRight: 13,
          borderRadius: 9999,
          background: token.bg,
          border: `1px solid ${token.border}`,
        }}
      >
        <Icon
          size={16}
          strokeWidth={1.8}
          className="shrink-0"
          style={{ color: token.fg }}
        />

        <span
          className="shrink-0"
          style={{
            fontSize: 13,
            fontWeight: 700,
            lineHeight: "1",
            color: token.fg,
            whiteSpace: "nowrap",
          }}
        >
          {token.label}
        </span>

        <ConfidenceRing value={confidence} color={token.fg} />
      </motion.div>

      {/* ── High-Contrast Deep Ocean Blue Tooltip Popover ── */}
      <AnimatePresence>
        {showTooltip && (
          <motion.div
            initial={{ opacity: 0, y: -8, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -4, scale: 0.96 }}
            transition={{ duration: 0.15, ease: "easeOut" }}
            className={`absolute bottom-full mb-2 w-72 p-3.5 rounded-xl bg-[#04344C] dark:bg-[#062837] text-[#B0EDF9] border border-[#B0EDF9]/40 shadow-2xl shadow-black/50 z-50 pointer-events-none text-left ${alignmentClass}`}
          >
            <div className="flex items-center gap-1.5 mb-1.5 pb-1 border-b border-white/15">
              <Sparkles size={14} className="text-[#B0EDF9] shrink-0" />
              <span className="text-[12px] font-extrabold text-[#B0EDF9] tracking-tight">
                AI Detection Reasoning
              </span>
            </div>
            <p className="text-[12px] leading-relaxed font-medium text-white dark:text-[#B0EDF9]">
              {reasoning}
            </p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
