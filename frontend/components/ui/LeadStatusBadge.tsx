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
}

const STATUS_CONFIG: Record<QualificationStatusType, {
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  bg: string;
  text: string;
  border: string;
  pulse: string;
  glow: string;
}> = {
  HOT: {
    icon: Flame,
    label: "HOT",
    bg: "bg-rose-500/15",
    text: "text-rose-400",
    border: "border-rose-500/40",
    pulse: "bg-rose-500",
    glow: "shadow-rose-500/25",
  },
  WARM: {
    icon: Thermometer,
    label: "WARM",
    bg: "bg-amber-500/15",
    text: "text-amber-400",
    border: "border-amber-500/40",
    pulse: "bg-amber-500",
    glow: "shadow-amber-500/25",
  },
  COLD: {
    icon: Snowflake,
    label: "COLD",
    bg: "bg-sky-500/15",
    text: "text-sky-400",
    border: "border-sky-500/40",
    pulse: "bg-sky-500",
    glow: "shadow-sky-500/25",
  },
  NOT_RELEVANT: {
    icon: XCircle,
    label: "NOT RELEVANT",
    bg: "bg-slate-500/15",
    text: "text-slate-400",
    border: "border-slate-500/40",
    pulse: "bg-slate-500",
    glow: "shadow-slate-500/25",
  },
};

const SIZE_CLASSES = {
  sm: { badge: "px-2 py-0.5 text-[10px] gap-1", icon: "w-3 h-3", dot: "w-1.5 h-1.5" },
  md: { badge: "px-3 py-1 text-xs gap-1.5",     icon: "w-3.5 h-3.5", dot: "w-2 h-2" },
  lg: { badge: "px-4 py-1.5 text-sm gap-2",      icon: "w-4 h-4",   dot: "w-2.5 h-2.5" },
};

export function LeadStatusBadge({ status, reasoning, size = "md", showReasoning = false }: LeadStatusBadgeProps) {
  const cfg = STATUS_CONFIG[status] || STATUS_CONFIG.COLD;
  const Icon = cfg.icon;
  const sz = SIZE_CLASSES[size];

  return (
    <div className="space-y-2">
      <motion.span
        initial={{ scale: 0.85, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ duration: 0.2, ease: "backOut" }}
        className={`inline-flex items-center rounded-full font-black border shadow-md ${sz.badge} ${cfg.bg} ${cfg.text} ${cfg.border} ${cfg.glow}`}
      >
        {/* Live pulse dot */}
        {status === "HOT" && (
          <span className="relative flex-shrink-0">
            <span className={`animate-ping absolute inline-flex h-full w-full rounded-full opacity-60 ${cfg.pulse}`} />
            <span className={`relative inline-flex rounded-full ${sz.dot} ${cfg.pulse}`} />
          </span>
        )}
        <Icon className={sz.icon} />
        {cfg.label}
      </motion.span>

      {showReasoning && reasoning && (
        <motion.p
          initial={{ opacity: 0, y: 4 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="text-xs text-muted-foreground font-medium"
        >
          {reasoning}
        </motion.p>
      )}
    </div>
  );
}
