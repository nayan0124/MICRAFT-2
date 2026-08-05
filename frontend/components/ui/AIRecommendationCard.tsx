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
      className={`glass-card card-hover p-6 lg:p-7 border-l-4 border-l-[#88D20C] ${className}`}
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-5">
        <div className="flex items-center gap-3">
          <div className="p-2.5 bg-[#88D20C]/20 border border-[#88D20C]/40 rounded-xl text-[#88D20C] shrink-0">
            <Sparkles className="w-6 h-6 text-[#88D20C]" />
          </div>
          <div>
            <h3 className="text-xl font-bold text-foreground tracking-tight">AI Prescriptive Recommendation</h3>
            <p className="text-xs text-muted-foreground font-semibold">
              Powered by Micraft Signal Classifier • {recommendation.targetCompany || "Apex Precision Dynamics"}
            </p>
          </div>
        </div>
        <span className="self-start sm:self-auto px-3 py-1 rounded-full bg-[#88D20C]/20 text-[#88D20C] text-xs font-black border border-[#88D20C]/40">
          98% Match Confidence
        </span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-5">
        <div className="bg-white/5 border border-white/10 rounded-xl p-4">
          <p className="text-xs text-muted-foreground font-bold mb-1">Recommended Software Solution</p>
          <p className="text-lg font-extrabold text-[#88D20C]">{recommendation.product}</p>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div className="bg-white/5 border border-white/10 rounded-xl p-3.5 text-center">
            <p className="text-[11px] text-muted-foreground font-bold uppercase">Fit Score</p>
            <p className="text-2xl font-black text-[#88D20C]">{recommendation.score}%</p>
          </div>
          <div className="bg-white/5 border border-white/10 rounded-xl p-3.5 text-center">
            <p className="text-[11px] text-muted-foreground font-bold uppercase">Confidence</p>
            <p className="text-2xl font-black text-emerald-400">{recommendation.confidence}%</p>
          </div>
        </div>
      </div>

      <div className="space-y-3 mb-6">
        <div>
          <p className="text-xs text-muted-foreground font-bold uppercase tracking-wider mb-1">Operational Requirement</p>
          <p className="text-sm font-semibold text-foreground">{recommendation.requirement}</p>
        </div>

        <div>
          <p className="text-xs text-muted-foreground font-bold uppercase tracking-wider mb-1">AI Explanation & Justification</p>
          <p className="text-sm text-muted-foreground leading-relaxed font-medium">{recommendation.explanation}</p>
        </div>

        <div>
          <p className="text-xs text-muted-foreground font-bold uppercase tracking-wider mb-2">Detected Operational Signals</p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {recommendation.signals.map((signal, index) => (
              <div key={index} className="flex items-center gap-2 text-xs font-semibold text-foreground">
                <CheckCircle2 className="w-4 h-4 text-[#88D20C] shrink-0" />
                <span>{signal}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-3 pt-4 border-t border-white/10">
        <Link href={`/lead/${recommendation.targetId || "lead-1"}`} className="flex-1">
          <button className="w-full py-2.5 px-4 bg-[#88D20C] hover:bg-[#7abe08] text-[#030202] font-extrabold rounded-xl text-sm transition-all duration-150 shadow-md shadow-[#88D20C]/20 flex items-center justify-center gap-2 cursor-pointer">
            <span>Accept & View Lead Opportunity</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </Link>
      </div>
    </motion.div>
  );
}
