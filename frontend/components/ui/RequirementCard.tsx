"use client";
import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Sparkles, ChevronDown, ChevronUp, Zap, Target, Search, RefreshCw } from "lucide-react";

interface RequirementCardProps {
  productOpportunity: string;
  recommendedProduct: string;
  requirementText: string;
  aiReasoning?: string;
  /** Two-part auditable reasoning — never merge these into one paragraph */
  aiReasoningWhy?: string;        // "Why this lead matters" — sales rep reads at a glance
  aiReasoningSourceTrail?: string; // "How we found it" — auditable provenance for verification
  confidence: number;
  loading?: boolean;
  generationMethod?: string;
  onRegenerate?: () => void;
  isRegenerating?: boolean;
}

const PRODUCT_COLORS: Record<string, { bg: string; text: string; border: string }> = {
  MES:      { bg: "bg-purple-500/15 dark:bg-purple-500/20",  text: "text-purple-600 dark:text-purple-300",  border: "border-purple-500/30" },
  DMS:      { bg: "bg-amber-500/15 dark:bg-amber-500/20",   text: "text-amber-600 dark:text-amber-300",   border: "border-amber-500/30" },
  COURIER:  { bg: "bg-emerald-500/15 dark:bg-emerald-500/20", text: "text-emerald-600 dark:text-emerald-300", border: "border-emerald-500/30" },
  MULTIPLE: { bg: "bg-cyan-500/15 dark:bg-cyan-500/20",    text: "text-cyan-600 dark:text-cyan-300",    border: "border-cyan-500/30" },
  TMS:      { bg: "bg-blue-500/15 dark:bg-blue-500/20",     text: "text-blue-600 dark:text-blue-300",     border: "border-blue-500/30" },
  WMS:      { bg: "bg-teal-500/15 dark:bg-teal-500/20",     text: "text-teal-600 dark:text-teal-300",     border: "border-teal-500/30" },
  CAL:      { bg: "bg-rose-500/15 dark:bg-rose-500/20",     text: "text-rose-600 dark:text-rose-300",     border: "border-rose-500/30" },
  CRAFTMATE:{ bg: "bg-fuchsia-500/15 dark:bg-fuchsia-500/20", text: "text-fuchsia-600 dark:text-fuchsia-300", border: "border-fuchsia-500/30" },
  CRM:      { bg: "bg-orange-500/15 dark:bg-orange-500/20", text: "text-orange-600 dark:text-orange-300", border: "border-orange-500/30" },
  AI_BOT:   { bg: "bg-indigo-500/15 dark:bg-indigo-500/20", text: "text-indigo-600 dark:text-indigo-300", border: "border-indigo-500/30" },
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
  aiReasoning, aiReasoningWhy, aiReasoningSourceTrail,
  confidence, loading = false, generationMethod,
  onRegenerate, isRegenerating = false,
}: RequirementCardProps) {
  const [showSourceTrail, setShowSourceTrail] = useState(false);

  if (loading) return <SkeletonRequirement />;

  const colors = PRODUCT_COLORS[recommendedProduct] || PRODUCT_COLORS["MES"];
  const isRuleBased = generationMethod === "rule_based" || generationMethod === "rule_based_fallback";
  const isLLM = generationMethod === "llm";

  // Prefer two-part fields; fall back to legacy aiReasoning for backward compat
  const whyText = aiReasoningWhy || aiReasoning;
  const sourceTrailText = aiReasoningSourceTrail;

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
            {isLLM && (
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border border-emerald-500/30">
                ✨ AI Verified
              </span>
            )}
            {isRuleBased && (
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-500/15 text-amber-600 dark:text-amber-400 border border-amber-500/30">
                ⚠ Rule-based fallback
              </span>
            )}
          </div>
          <div className="flex items-center gap-2 flex-wrap pt-0.5">
            <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-black border ${colors.bg} ${colors.text} ${colors.border}`}>
              <Zap className="w-3 h-3" />
              {recommendedProduct} Recommended
            </span>
            {onRegenerate && (
              <button
                type="button"
                onClick={onRegenerate}
                disabled={isRegenerating}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold bg-slate-100 dark:bg-white/5 hover:bg-slate-200 dark:hover:bg-white/10 text-[var(--foreground-secondary)] hover:text-[var(--foreground)] border border-slate-200 dark:border-white/10 transition-colors disabled:opacity-50"
                title="Re-analyze requirement with latest operational data"
              >
                <RefreshCw className={`w-3 h-3 ${isRegenerating ? "animate-spin text-cyan-500" : ""}`} />
                <span>{isRegenerating ? "Analyzing..." : "Re-analyze"}</span>
              </button>
            )}
          </div>
        </div>
        <ConfidenceArc confidence={confidence} />
      </div>

      {/* Requirement Text */}
      <p className="text-sm text-[var(--foreground)] font-semibold leading-relaxed border-l-2 border-cyan-500/70 pl-3">
        "{requirementText}"
      </p>

      {/* ── Two-Part AI Reasoning ─────────────────────────────────────────────── */}
      {/* Block 1: "Why This Lead Matters" — always visible when available */}
      {whyText && (
        <div className="space-y-1.5">
          <div className="flex items-center gap-1.5">
            <Target className="w-3.5 h-3.5 text-cyan-600 dark:text-cyan-400" />
            <span className="text-[11px] font-extrabold text-[var(--foreground-secondary)] uppercase tracking-wider">
              Why This Lead Matters
            </span>
          </div>
          <div className="p-3 rounded-xl border border-cyan-500/20 bg-cyan-500/5 text-xs text-[var(--foreground-secondary)] font-medium leading-relaxed">
            {whyText}
          </div>
        </div>
      )}

      {/* Block 2: "How We Found It" — expandable source trail */}
      {sourceTrailText && (
        <div>
          <button
            onClick={() => setShowSourceTrail(!showSourceTrail)}
            className="flex items-center gap-1.5 text-xs font-extrabold text-slate-500 dark:text-slate-400 hover:text-cyan-600 dark:hover:text-cyan-400 hover:underline transition-colors cursor-pointer"
          >
            <Search className="w-3.5 h-3.5" />
            {showSourceTrail ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
            {showSourceTrail ? "Hide" : "Show"} Source Trail (How We Found It)
          </button>
          <AnimatePresence>
            {showSourceTrail && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: "auto", opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                transition={{ duration: 0.22, ease: "easeInOut" }}
                className="overflow-hidden"
              >
                <div className="mt-2.5 p-3 bg-slate-100 dark:bg-white/5 rounded-xl border border-slate-200 dark:border-white/10 text-xs text-[var(--foreground-secondary)] font-medium leading-relaxed">
                  <div className="flex items-center gap-1.5 mb-1.5">
                    <Search className="w-3 h-3 text-slate-400" />
                    <span className="font-extrabold text-[10px] uppercase tracking-wider text-slate-500 dark:text-slate-400">
                      Auditable Source Trail
                    </span>
                  </div>
                  {sourceTrailText}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      )}

      {/* Fallback: legacy single-block reasoning (no two-part fields available) */}
      {!whyText && !sourceTrailText && aiReasoning && (
        <div className="p-3 bg-slate-100 dark:bg-white/5 rounded-xl border border-slate-200 dark:border-white/10 text-xs text-[var(--foreground-secondary)] font-medium leading-relaxed">
          {aiReasoning}
        </div>
      )}
    </motion.div>
  );
}
