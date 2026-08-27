"use client";
import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Sparkles, Trophy, ChevronDown, ChevronUp, Zap } from "lucide-react";

interface AlternativeProduct {
  product: string;
  match_score: number;
  why: string;
}

interface ProductRecommendationCardProps {
  recommendedProduct: string;
  matchScore: number;
  reasoning?: string;
  alternativeProducts?: AlternativeProduct[];
  loading?: boolean;
}

const PRODUCT_CONFIG: Record<string, { label: string; emoji: string; color: string; bg: string; border: string; desc: string }> = {
  MES: {
    label: "Manufacturing Execution System",
    emoji: "🏭",
    color: "#8B5CF6",
    bg: "bg-purple-500/15 dark:bg-purple-500/20",
    border: "border-purple-500/30",
    desc: "Automates shop-floor operations and real-time production tracking.",
  },
  DMS: {
    label: "Document Management System",
    emoji: "📁",
    color: "#F59E0B",
    bg: "bg-amber-500/15 dark:bg-amber-500/20",
    border: "border-amber-500/35",
    desc: "Centralizes document workflows, compliance records, and audit trails.",
  },
  COURIER: {
    label: "Courier Management System",
    emoji: "🚚",
    color: "#10B981",
    bg: "bg-emerald-500/15 dark:bg-emerald-500/20",
    border: "border-emerald-500/30",
    desc: "Optimizes last-mile delivery, fleet routing, and shipment tracking.",
  },
};

function MatchScoreBar({ score, color }: { score: number; color: string }) {
  return (
    <div className="space-y-1">
      <div className="flex items-center justify-between text-xs">
        <span className="text-muted-foreground font-semibold">Match Score</span>
        <span className="font-black" style={{ color }}>{score}%</span>
      </div>
      <div className="h-2.5 bg-white/10 rounded-full overflow-hidden">
        <motion.div
          className="h-full rounded-full"
          style={{ backgroundColor: color, boxShadow: `0 0 8px ${color}66` }}
          initial={{ width: 0 }}
          animate={{ width: `${score}%` }}
          transition={{ duration: 0.7, ease: "easeOut", delay: 0.2 }}
        />
      </div>
    </div>
  );
}

function SkeletonRec() {
  return (
    <div className="glass-card p-5 space-y-4 animate-pulse">
      <div className="h-5 w-36 bg-white/10 rounded-full" />
      <div className="h-16 bg-white/5 rounded-xl" />
      <div className="h-3 bg-white/10 rounded w-full" />
    </div>
  );
}

export function ProductRecommendationCard({
  recommendedProduct, matchScore, reasoning, alternativeProducts, loading = false,
}: ProductRecommendationCardProps) {
  const [showAlts, setShowAlts] = useState(false);

  if (loading) return <SkeletonRec />;

  const cfg = PRODUCT_CONFIG[recommendedProduct];
  if (!cfg) return null;

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25, ease: "easeOut" }}
      className="glass-card p-5 space-y-4 border border-slate-200 dark:border-white/10 bg-[var(--card)] shadow-md"
    >
      {/* Header */}
      <div className="flex items-center gap-2">
        <Trophy className="w-4 h-4 text-amber-500 dark:text-amber-400" />
        <span className="text-xs font-extrabold text-[var(--foreground-secondary)] uppercase tracking-wider">
          AI Product Recommendation
        </span>
      </div>

      {/* Primary Recommendation */}
      <div className={`p-4 rounded-xl border-2 space-y-3 ${cfg.bg} ${cfg.border}`}>
        <div className="flex items-center gap-3">
          <span className="text-3xl">{cfg.emoji}</span>
          <div>
            <div className="text-sm font-black" style={{ color: cfg.color }}>{recommendedProduct}</div>
            <div className="text-xs text-[var(--foreground-secondary)] font-semibold">{cfg.label}</div>
          </div>
          <div className="ml-auto">
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-black"
              style={{ backgroundColor: `${cfg.color}20`, color: cfg.color, border: `1px solid ${cfg.color}40` }}>
              <Zap className="w-3 h-3" /> Best Fit
            </span>
          </div>
        </div>

        <p className="text-xs text-[var(--foreground-secondary)] font-medium leading-relaxed">{cfg.desc}</p>
        <MatchScoreBar score={matchScore} color={cfg.color} />
      </div>

      {/* AI Reasoning */}
      {reasoning && (
        <div className="flex items-start gap-2 p-3 bg-slate-100 dark:bg-white/5 rounded-xl border border-slate-200 dark:border-white/10">
          <Sparkles className="w-3.5 h-3.5 text-cyan-600 dark:text-cyan-400 flex-shrink-0 mt-0.5" />
          <p className="text-xs text-[var(--foreground-secondary)] font-medium leading-relaxed">{reasoning}</p>
        </div>
      )}

      {/* Alternative Products */}
      {alternativeProducts && alternativeProducts.length > 0 && (
        <div>
          <button
            onClick={() => setShowAlts(!showAlts)}
            className="flex items-center gap-1.5 text-xs font-extrabold text-cyan-600 dark:text-cyan-400 hover:underline transition-colors cursor-pointer"
          >
            {showAlts ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
            Alternative Products ({alternativeProducts.length})
          </button>

          <AnimatePresence>
            {showAlts && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: "auto", opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                transition={{ duration: 0.22 }}
                className="overflow-hidden space-y-2 mt-2"
              >
                {alternativeProducts.map((alt, i) => {
                  const altCfg = PRODUCT_CONFIG[alt.product];
                  if (!altCfg) return null;
                  return (
                    <motion.div
                      key={alt.product}
                      initial={{ opacity: 0, x: -6 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: i * 0.07 }}
                      className="p-3 rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-white/5 space-y-2"
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <span className="text-base">{altCfg.emoji}</span>
                          <span className="text-xs font-black" style={{ color: altCfg.color }}>{alt.product}</span>
                        </div>
                        <span className="text-xs font-bold text-[var(--foreground-muted)]">{alt.match_score}% match</span>
                      </div>
                      <div className="h-1.5 bg-slate-200 dark:bg-white/10 rounded-full overflow-hidden">
                        <motion.div
                          className="h-full rounded-full"
                          style={{ backgroundColor: altCfg.color }}
                          initial={{ width: 0 }}
                          animate={{ width: `${alt.match_score}%` }}
                          transition={{ duration: 0.5, delay: 0.1 + i * 0.07 }}
                        />
                      </div>
                      {alt.why && (
                        <p className="text-[10px] text-[var(--foreground-muted)] font-medium">{alt.why}</p>
                      )}
                    </motion.div>
                  );
                })}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      )}
    </motion.div>
  );
}
