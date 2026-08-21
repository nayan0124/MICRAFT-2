"use client";

import React from "react";
import { motion } from "framer-motion";
import { Sparkles, CheckCircle2, ArrowRight } from "lucide-react";
import Link from "next/link";

export interface AIRecommendation {
  id?: string;
  product: string;
  score: number;
  confidence: number;
  requirement: string;
  explanation: string;
  signals: string[];
  targetCompany?: string;
  targetId?: string | number;
}

interface AIRecommendationCardProps {
  recommendation: AIRecommendation;
  className?: string;
}

export function AIRecommendationCard({ recommendation, className = "" }: AIRecommendationCardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: 0.15 }}
      className={`glass-card card-hover p-6 lg:p-7 border-l-4 ${className}`}
      style={{
        borderLeftColor: "var(--color-accent-rust)",
      }}
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-5">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-xl shrink-0"
            style={{
              background: "rgba(200, 90, 50, 0.12)",
              border: "1px solid rgba(200, 90, 50, 0.28)",
              color: "var(--color-accent-rust)",
            }}
          >
            <Sparkles className="w-6 h-6" />
          </div>
          <div>
            <h3 className="text-xl font-bold tracking-tight" style={{ color: "var(--color-text-primary)" }}>AI Prescriptive Recommendation</h3>
            <p className="text-xs font-semibold" style={{ color: "var(--color-text-muted)" }}>
              Powered by Micraft Signal Classifier • {recommendation.targetCompany || "Apex Precision Dynamics"}
            </p>
          </div>
        </div>
        <span className="self-start sm:self-auto px-3 py-1 rounded-full text-xs font-black"
          style={{
            background: "rgba(200, 90, 50, 0.12)",
            color: "var(--color-accent-rust)",
            border: "1px solid rgba(200, 90, 50, 0.28)",
          }}
        >
          {recommendation.confidence}% Match Confidence
        </span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-5">
        <div className="p-4 rounded-xl"
          style={{
            background: "rgba(107, 90, 80, 0.06)",
            border: "1px solid var(--color-glass-border)",
          }}
        >
          <p className="text-xs font-bold mb-1" style={{ color: "var(--color-text-tertiary)" }}>Recommended Software Solution</p>
          <p className="text-lg font-extrabold" style={{ color: "var(--color-accent-rust)" }}>{recommendation.product}</p>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div className="p-3.5 rounded-xl text-center"
            style={{
              background: "rgba(107, 90, 80, 0.06)",
              border: "1px solid var(--color-glass-border)",
            }}
          >
            <p className="text-[11px] font-bold uppercase" style={{ color: "var(--color-text-tertiary)" }}>Fit Score</p>
            <p className="text-2xl font-black" style={{ color: "var(--color-accent-rust)" }}>{recommendation.score}%</p>
          </div>
          <div className="p-3.5 rounded-xl text-center"
            style={{
              background: "rgba(107, 90, 80, 0.06)",
              border: "1px solid var(--color-glass-border)",
            }}
          >
            <p className="text-[11px] font-bold uppercase" style={{ color: "var(--color-text-tertiary)" }}>Confidence</p>
            <p className="text-2xl font-black" style={{ color: "var(--color-accent-sage)" }}>{recommendation.confidence}%</p>
          </div>
        </div>
      </div>

      <div className="space-y-3 mb-6">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider mb-1" style={{ color: "var(--color-text-tertiary)" }}>Operational Requirement</p>
          <p className="text-sm font-semibold" style={{ color: "var(--color-text-primary)" }}>{recommendation.requirement}</p>
        </div>

        <div>
          <p className="text-xs font-bold uppercase tracking-wider mb-1" style={{ color: "var(--color-text-tertiary)" }}>AI Explanation & Justification</p>
          <p className="text-sm leading-relaxed font-medium" style={{ color: "var(--color-text-muted)" }}>{recommendation.explanation}</p>
        </div>

        <div>
          <p className="text-xs font-bold uppercase tracking-wider mb-2" style={{ color: "var(--color-text-tertiary)" }}>Detected Operational Signals</p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {recommendation.signals.map((signal, index) => (
              <div key={index} className="flex items-center gap-2 text-xs font-semibold" style={{ color: "var(--color-text-primary)" }}>
                <CheckCircle2 className="w-4 h-4 shrink-0" style={{ color: "var(--color-accent-sage)" }} />
                <span>{signal}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-3 pt-4" style={{ borderTop: "1px solid var(--color-glass-border)" }}>
        <Link href={`/lead/${recommendation.targetId || "lead-1"}`} className="flex-1">
          <button className="btn-rust text-sm w-full py-2.5">
            <span>Accept & View Lead Opportunity</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </Link>
      </div>
    </motion.div>
  );
}
