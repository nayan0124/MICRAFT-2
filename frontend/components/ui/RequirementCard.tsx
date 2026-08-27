"use client";
import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Sparkles, ChevronDown, ChevronUp, Zap } from "lucide-react";

interface RequirementCardProps {
  productOpportunity: string;
  recommendedProduct: string;
  requirementText: string;
  aiReasoning?: string;
  confidence: number;
  loading?: boolean;
  generationMethod?: string;
}

const PRODUCT_COLORS: Record<string, { bg: string; text: string; border: string }> = {
  MES:     { bg: "bg-purple-500/15 dark:bg-purple-500/20",  text: "text-purple-600 dark:text-purple-300",  border: "border-purple-500/30" },
  DMS:     { bg: "bg-amber-500/15 dark:bg-amber-500/20",   text: "text-amber-600 dark:text-amber-300",   border: "border-amber-500/30" },
  COURIER: { bg: "bg-emerald-500/15 dark:bg-emerald-500/20", text: "text-emerald-600 dark:text-emerald-300", border: "border-emerald-500/30" },
  MULTIPLE:{ bg: "bg-cyan-500/15 dark:bg-cyan-500/20",    text: "text-cyan-600 dark:text-cyan-300",    border: "border-cyan-500/30" },
};

function ConfidenceArc({ confidence }: { confidence: number }) {
  const size = 56;
  const stroke = 5;
  const r = (size - stroke) / 2;
  const circ = 2 * Math.PI * r;
  const pct = Math.min(100, Math.max(0, confidence));
  const dashOffset = circ - (circ * pct) / 100;
  const color = pct >= 70 ? "#10B981" : pct >= 40 ? "#F59E0B" : "#F43F5E";

  return (
    <div className="relative flex-shrink-0" style={{ width: size, height: size }}>
      <svg width={size} height={size} style={{ transform: "rotate(-90deg)" }}>
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="rgba(255,255,255,0.08)" strokeWidth={stroke} />
        <motion.circle
          cx={size / 2} cy={size / 2} r={r} fill="none"
          stroke={color} strokeWidth={stroke}
          strokeDasharray={circ}
          initial={{ strokeDashoffset: circ }}
          animate={{ strokeDashoffset: dashOffset }}
          transition={{ duration: 0.8, ease: "easeOut", delay: 0.2 }}
          strokeLinecap="round"
        />
      </svg>
      <div className="absolute inset-0 flex items-center justify-center">
        <span className="text-xs font-black" style={{ color }}>{pct}%</span>
      </div>
    </div>
  );
}

function SkeletonRequirement() {
  return (
    <div className="glass-card p-5 space-y-4 animate-pulse">
      <div className="flex items-center justify-between">
        <div className="h-6 w-20 bg-white/10 rounded-full" />
        <div className="h-14 w-14 bg-white/10 rounded-full" />
      </div>
      <div className="space-y-2">
        <div className="h-3 bg-white/10 rounded w-full" />
        <div className="h-3 bg-white/10 rounded w-4/5" />
      </div>
    </div>
  );
}

export function RequirementCard({
  productOpportunity, recommendedProduct, requirementText,
  aiReasoning, confidence, loading = false, generationMethod,
}: RequirementCardProps) {
  const [expanded, setExpanded] = useState(false);

  if (loading) return <SkeletonRequirement />;

  const colors = PRODUCT_COLORS[recommendedProduct] || PRODUCT_COLORS["MES"];
  const isRuleBased = generationMethod === "rule_based";

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25, ease: "easeOut" }}
      className="glass-card p-5 space-y-4 border border-slate-200 dark:border-white/10 bg-[var(--card)] shadow-md"
    >
      {/* Header */}
      <div className="flex items-start justify-between gap-3">
        <div className="space-y-1.5">
          <div className="flex items-center gap-2 flex-wrap">
            <Sparkles className="w-4 h-4 text-cyan-600 dark:text-cyan-400" />
            <span className="text-xs font-extrabold text-[var(--foreground-secondary)] uppercase tracking-wider">
              Business Requirement
            </span>
            {isRuleBased && (
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-500/15 text-amber-600 dark:text-amber-400 border border-amber-500/30">
                ⚠ Rule-based estimate
              </span>
            )}
          </div>
          <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-black border ${colors.bg} ${colors.text} ${colors.border}`}>
            <Zap className="w-3 h-3" />
            {recommendedProduct} Recommended
          </span>
        </div>
        <ConfidenceArc confidence={confidence} />
      </div>

      {/* Requirement Text */}
      <p className="text-sm text-[var(--foreground)] font-semibold leading-relaxed border-l-2 border-cyan-500/70 pl-3">
        "{requirementText}"
      </p>

      {/* AI Reasoning (expandable) */}
      {aiReasoning && (
        <div>
          <button
            onClick={() => setExpanded(!expanded)}
            className="flex items-center gap-1.5 text-xs font-extrabold text-cyan-600 dark:text-cyan-400 hover:underline transition-colors cursor-pointer"
          >
            {expanded ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
            {expanded ? "Hide" : "Show"} AI Reasoning
          </button>
          <AnimatePresence>
            {expanded && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: "auto", opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                transition={{ duration: 0.22, ease: "easeInOut" }}
                className="overflow-hidden"
              >
                <div className="mt-2.5 p-3 bg-slate-100 dark:bg-white/5 rounded-xl border border-slate-200 dark:border-white/10 text-xs text-[var(--foreground-secondary)] font-medium leading-relaxed">
                  {aiReasoning}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      )}
    </motion.div>
  );
}
