"use client";

import React from "react";
import { clsx } from "clsx";
import { motion } from "framer-motion";

interface BadgeProps {
  children: React.ReactNode;
  variant?: "rust" | "rose" | "sage" | "amber" | "neutral" | "primary" | "success" | "warning" | "danger";
  pulse?: boolean;
  className?: string;
}

export function Badge({ children, variant = "rust", pulse = false, className = "" }: BadgeProps) {
  const variantStyles: Record<string, string> = {
    /* High-contrast theme-aware badge palette */
    rust:    "bg-orange-500/15 text-orange-800 dark:text-orange-300 border-orange-500/30 font-semibold",
    rose:    "bg-rose-500/15 text-rose-800 dark:text-rose-300 border-rose-500/30 font-semibold",
    sage:    "bg-emerald-500/15 text-emerald-800 dark:text-emerald-300 border-emerald-500/30 font-semibold",
    amber:   "bg-amber-500/15 text-amber-800 dark:text-amber-300 border-amber-500/30 font-semibold",
    neutral: "bg-slate-500/15 text-slate-700 dark:text-slate-300 border-slate-500/30 font-semibold",
    /* Legacy aliases */
    primary: "bg-cyan-500/15 text-cyan-800 dark:text-cyan-300 border-cyan-500/30 font-semibold",
    success: "bg-emerald-500/15 text-emerald-800 dark:text-emerald-300 border-emerald-500/30 font-semibold",
    warning: "bg-amber-500/15 text-amber-800 dark:text-amber-300 border-amber-500/30 font-semibold",
    danger:  "bg-rose-500/15 text-rose-800 dark:text-rose-300 border-rose-500/30 font-semibold",
  };

  return (
    <motion.span
      animate={pulse ? { opacity: [1, 0.72, 1], scale: [1, 1.04, 1] } : undefined}
      transition={pulse ? { duration: 2, repeat: Infinity, ease: "easeInOut" } : undefined}
      className={clsx(
        "inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full",
        "text-[0.7rem] font-bold uppercase tracking-wider",
        "border transition-colors duration-200",
        variantStyles[variant] ?? variantStyles.rust,
        className
      )}
    >
      {children}
    </motion.span>
  );
}
