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
}

const PRODUCT_COLORS: Record<string, { bg: string; text: string; border: string }> = {
  MES:     { bg: "bg-[#88D20C]/15",  text: "text-[#88D20C]",  border: "border-[#88D20C]/30" },
  DMS:     { bg: "bg-[#00D9FF]/15",  text: "text-[#00D9FF]",  border: "border-[#00D9FF]/30" },
  COURIER: { bg: "bg-amber-500/15",  text: "text-amber-400",   border: "border-amber-500/30" },
  MULTIPLE:{ bg: "bg-purple-500/15", text: "text-purple-400",  border: "border-purple-500/30" },
};

function ConfidenceArc({ confidence }: { confidence: number }) {
  const size = 56;
  const stroke = 5;
  const r = (size - stroke) / 2;
  const circ = 2 * Math.PI * r;
  const pct = Math.min(100, Math.max(0, confidence));
  const dashOffset = circ - (circ * pct) / 100;
  const color = pct >= 70 ? "#88D20C" : pct >= 40 ? "#FBBF24" : "#F87171";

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
  aiReasoning, confidence, loading = false,
}: RequirementCardProps) {
  const [expanded, setExpanded] = useState(false);

  if (loading) return <SkeletonRequirement />;

  const colors = PRODUCT_COLORS[recommendedProduct] || PRODUCT_COLORS["MES"];

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25, ease: "easeOut" }}
      className="glass-card p-5 space-y-4 border border-white/10"
    >
      {/* Header */}
      <div className="flex items-start justify-between gap-3">
        <div className="space-y-1.5">
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-[#88D20C]" />
            <span className="text-xs font-extrabold text-muted-foreground uppercase tracking-wider">
              Business Requirement
            </span>
          </div>
          <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-black border ${colors.bg} ${colors.text} ${colors.border}`}>
            <Zap className="w-3 h-3" />
            {recommendedProduct} Recommended
          </span>
        </div>
        <ConfidenceArc confidence={confidence} />
      </div>

      {/* Requirement Text */}
      <p className="text-sm text-foreground font-semibold leading-relaxed border-l-2 border-[#88D20C]/50 pl-3">
        "{requirementText}"
      </p>

      {/* AI Reasoning (expandable) */}
      {aiReasoning && (
        <div>
          <button
            onClick={() => setExpanded(!expanded)}
            className="flex items-center gap-1.5 text-xs font-extrabold text-[#88D20C] hover:text-[#7abe08] transition-colors cursor-pointer"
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
                <div className="mt-2.5 p-3 bg-white/5 rounded-xl border border-white/10 text-xs text-muted-foreground font-medium leading-relaxed">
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
