"use client";
import React from "react";
import { motion } from "framer-motion";
import { BarChart3 } from "lucide-react";

interface Factor {
  key: string;
  label: string;
  value: number;
}

interface ScoreBreakdownTableProps {
  factors: Record<string, number>;
}

const FACTOR_LABELS: Record<string, string> = {
  industry_relevance:             "Industry Relevance",
  company_size_fit:               "Company Size Fit",
  product_opportunity_fit:        "Product Opportunity Fit",
  business_operations_signal:     "Business Operations Signal",
  requirement_strength:           "Requirement Strength",
  digital_transformation_signals: "Digital Transformation",
  decision_maker_availability:    "Decision-Maker Availability",
  contact_availability:           "Contact Availability",
  location_accessibility:         "Location Accessibility",
  business_complexity:            "Business Complexity",
};

function FactorBar({ factor, index }: { factor: Factor; index: number }) {
  const color = factor.value >= 70 ? "#88D20C" : factor.value >= 45 ? "#FBBF24" : "#F87171";

  return (
    <motion.div
      initial={{ opacity: 0, x: -8 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay: index * 0.04, duration: 0.2 }}
      className="grid grid-cols-[1fr,5rem,2.5rem] items-center gap-3 py-2"
    >
      {/* Label */}
      <div className="text-xs font-semibold text-muted-foreground truncate">{factor.label}</div>

      {/* Bar */}
      <div className="h-2 bg-white/10 rounded-full overflow-hidden">
        <motion.div
          className="h-full rounded-full"
          style={{ backgroundColor: color }}
          initial={{ width: 0 }}
          animate={{ width: `${factor.value}%` }}
          transition={{ delay: 0.1 + index * 0.04, duration: 0.5, ease: "easeOut" }}
        />
      </div>

      {/* Score */}
      <div className="text-xs font-black text-right" style={{ color }}>
        {factor.value}
      </div>
    </motion.div>
  );
}

export function ScoreBreakdownTable({ factors }: ScoreBreakdownTableProps) {
  const items: Factor[] = Object.entries(factors).map(([key, value]) => ({
    key,
    label: FACTOR_LABELS[key] || key,
    value,
  }));

  if (!items.length) return null;

  const avg = Math.round(items.reduce((a, b) => a + b.value, 0) / items.length);

  return (
    <div className="glass-card p-4 space-y-1">
      {/* Header */}
      <div className="flex items-center justify-between pb-2 border-b border-white/10">
        <div className="flex items-center gap-2">
          <BarChart3 className="w-4 h-4 text-[#88D20C]" />
          <span className="text-xs font-extrabold text-muted-foreground uppercase tracking-wider">
            Score Breakdown
          </span>
        </div>
        <span className="text-xs font-black" style={{
          color: avg >= 70 ? "#88D20C" : avg >= 45 ? "#FBBF24" : "#F87171"
        }}>
          avg {avg}/100
        </span>
      </div>

      {/* Factor rows */}
      <div className="divide-y divide-white/5">
        {items.map((factor, i) => (
          <FactorBar key={factor.key} factor={factor} index={i} />
        ))}
      </div>
    </div>
  );
}
