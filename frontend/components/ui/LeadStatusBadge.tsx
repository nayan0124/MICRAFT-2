"use client";
import React from "react";
import { motion } from "framer-motion";
import { Flame, Thermometer, Snowflake, XCircle } from "lucide-react";

export type QualificationStatusType = "HOT" | "WARM" | "COLD" | "NOT_RELEVANT";

interface LeadStatusBadgeProps {
  status: QualificationStatusType;
  reasoning?: string;
  size?: "sm" | "md" | "lg";
  showReasoning?: boolean;
  generationMethod?: string;
}

const STATUS_CONFIG: Record<QualificationStatusType, {
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  bg: string;
  text: string;
  border: string;
  dot: string;
  glow: string;
}> = {
  HOT: {
    icon: Flame,
    label: "HOT",
    bg: "bg-rose-500/15 dark:bg-rose-500/20",
    text: "text-rose-600 dark:text-rose-300",
    border: "border-rose-500/40",
    dot: "bg-rose-500",
    glow: "shadow-[0_0_16px_rgba(244,63,94,0.35)]",
  },
  WARM: {
    icon: Thermometer,
    label: "WARM",
    bg: "bg-amber-500/15 dark:bg-amber-500/20",
    text: "text-amber-600 dark:text-amber-300",
    border: "border-amber-500/40",
    dot: "bg-amber-500",
    glow: "shadow-[0_0_12px_rgba(245,158,11,0.25)]",
  },
  COLD: {
    icon: Snowflake,
    label: "COLD",
    bg: "bg-sky-500/10 dark:bg-sky-500/15",
    text: "text-sky-600 dark:text-sky-300",
    border: "border-sky-500/30",
    dot: "bg-sky-400",
    glow: "shadow-[0_0_8px_rgba(14,165,233,0.15)]",
  },
  NOT_RELEVANT: {
    icon: XCircle,
    label: "NOT RELEVANT",
    bg: "bg-slate-500/10 dark:bg-slate-800/40",
    text: "text-slate-500 dark:text-slate-400",
    border: "border-slate-500/20 dark:border-slate-700/40",
    dot: "bg-slate-400",
    glow: "",
  },
};

const SIZE_CLASSES = {
  sm: { badge: "px-2 py-0.5 text-[10px] gap-1",    icon: "w-3 h-3",   dot: "w-1.5 h-1.5" },
  md: { badge: "px-3 py-1 text-xs gap-1.5",          icon: "w-3.5 h-3.5", dot: "w-2 h-2" },
  lg: { badge: "px-4 py-1.5 text-sm gap-2",          icon: "w-4 h-4",   dot: "w-2.5 h-2.5" },
};

export function LeadStatusBadge({ status, reasoning, size = "md", showReasoning = false, generationMethod }: LeadStatusBadgeProps) {
  const cfg = STATUS_CONFIG[status] || STATUS_CONFIG.COLD;
  const Icon = cfg.icon;
  const sz = SIZE_CLASSES[size];
  const isRuleBased = generationMethod === "rule_based";

  return (
    <div className="space-y-2">
      <div className="inline-flex items-center gap-2 flex-wrap">
        <motion.span
          initial={{ scale: 0.85, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 0.22, ease: "backOut" }}
          className={`inline-flex items-center rounded-full font-black border ${sz.badge} ${cfg.bg} ${cfg.text} ${cfg.border} ${cfg.glow}`}
        >
          {/* Pulse dot for HOT */}
          {status === "HOT" && (
            <motion.span
              className="relative flex-shrink-0"
              animate={{ opacity: [1, 0.5, 1], scale: [1, 1.15, 1] }}
              transition={{ duration: 1.8, repeat: Infinity, ease: "easeInOut" }}
            >
              <span className={`absolute inline-flex rounded-full ${sz.dot} ${cfg.dot} opacity-60 animate-ping`} />
              <span className={`relative inline-flex rounded-full ${sz.dot} ${cfg.dot}`} />
            </motion.span>
          )}
          <Icon className={sz.icon} />
          {cfg.label}
        </motion.span>

        {isRuleBased && (
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-500/15 text-amber-400 border border-amber-500/30">
            ⚠ Rule-based estimate
          </span>
        )}
      </div>

      {showReasoning && reasoning && (
        <motion.p
          initial={{ opacity: 0, y: 4 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.12 }}
          className="text-xs font-medium"
          style={{ color: "var(--color-text-muted)" }}
        >
          {reasoning}
        </motion.p>
      )}
    </div>
  );
}
