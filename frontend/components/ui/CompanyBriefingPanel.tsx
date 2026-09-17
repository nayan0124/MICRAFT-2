"use client";

import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Sparkles,
  AlertTriangle,
  Target,
  MessageSquareQuote,
  RefreshCw,
  CheckCircle2,
  Copy,
  Check,
  ShieldAlert,
  Zap,
  BookOpen
} from "lucide-react";
import { api } from "@/lib/api";
import type { CompanyBriefing } from "@/types/api";

interface CompanyBriefingPanelProps {
  companyId: number;
  companyName: string;
  initialBriefing?: CompanyBriefing | null;
}

export function CompanyBriefingPanel({
  companyId,
  companyName,
  initialBriefing
}: CompanyBriefingPanelProps) {
  const [briefing, setBriefing] = useState<CompanyBriefing | null>(initialBriefing || null);
  const [loading, setLoading] = useState<boolean>(!initialBriefing);
  const [refreshing, setRefreshing] = useState<boolean>(false);
  const [copiedIndex, setCopiedIndex] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!initialBriefing && companyId) {
      loadBriefing();
    }
  }, [companyId]);

  async function loadBriefing() {
    try {
      setLoading(true);
      setError(null);
      const data = await api.getCompanyBriefing(companyId);
      setBriefing(data);
    } catch (err: any) {
      // If not yet generated, attempt to generate
      try {
        const generated = await api.generateCompanyBriefing(companyId, false);
        setBriefing(generated);
      } catch (genErr: any) {
        setError(genErr?.message || "Failed to load pre-call briefing.");
      }
    } finally {
      setLoading(false);
    }
  }

  async function handleRefresh() {
    try {
      setRefreshing(true);
      setError(null);
      const refreshed = await api.generateCompanyBriefing(companyId, true);
      setBriefing(refreshed);
    } catch (err: any) {
      setError(err?.message || "Could not refresh briefing.");
    } finally {
      setRefreshing(false);
    }
  }

  function handleCopyTalkingPoint(text: string, idx: number) {
    navigator.clipboard.writeText(text);
    setCopiedIndex(idx);
    setTimeout(() => setCopiedIndex(null), 2000);
  }

  if (loading) {
    return (
      <div className="glass-card p-6 border border-white/10 rounded-2xl animate-pulse space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-indigo-500/20" />
            <div className="h-6 w-56 bg-white/10 rounded" />
          </div>
          <div className="h-8 w-28 bg-white/10 rounded-lg" />
        </div>
        <div className="h-16 bg-white/5 rounded-xl" />
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="h-40 bg-white/5 rounded-xl" />
          <div className="h-40 bg-white/5 rounded-xl" />
        </div>
      </div>
    );
  }

  if (error && !briefing) {
    return (
      <div className="glass-card p-6 border border-amber-500/30 bg-amber-500/5 rounded-2xl flex items-center justify-between">
        <div className="flex items-center gap-3">
          <AlertTriangle className="w-6 h-6 text-amber-500" />
          <div>
            <h4 className="font-semibold text-white">AI Company Briefing Unavailable</h4>
            <p className="text-xs text-white/60">{error}</p>
          </div>
        </div>
        <button
          onClick={handleRefresh}
          className="px-3 py-1.5 rounded-lg bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 text-xs font-medium transition-colors"
        >
          Generate Briefing
        </button>
      </div>
    );
  }

  if (!briefing) return null;

  const isLlm = briefing.generation_method === "llm";

  return (
    <div className="glass-card p-6 border border-white/10 rounded-2xl space-y-6 shadow-xl relative overflow-hidden">
      {/* Subtle Background Glow */}
      <div className="absolute -top-24 -right-24 w-64 h-64 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none" />

      {/* Header Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-white/10 pb-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center shadow-lg shadow-indigo-500/20">
            <Sparkles className="w-5 h-5 text-white" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-base font-bold text-white tracking-wide">
                AI Company Briefing & Guidance Dossier
              </h3>
              {isLlm ? (
                <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 flex items-center gap-1">
                  <CheckCircle2 className="w-2.5 h-2.5" />
                  AI Verified Dossier
                </span>
              ) : (
                <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-amber-500/20 text-amber-300 border border-amber-500/30 flex items-center gap-1">
                  <AlertTriangle className="w-2.5 h-2.5" />
                  Grounded Synthesis
                </span>
              )}
            </div>
            <p className="text-xs text-white/50">
              Pre-call strategic guidance tailored for live executive sales meetings
            </p>
          </div>
        </div>

        <button
          onClick={handleRefresh}
          disabled={refreshing}
          className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white/10 hover:bg-white/15 text-white text-xs font-semibold transition-all border border-white/10 disabled:opacity-50"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${refreshing ? "animate-spin" : ""}`} />
          {refreshing ? "Synthesizing..." : "Refresh Briefing"}
        </button>
      </div>

      {/* 1. Executive Summary */}
      <div className="p-4 rounded-xl bg-gradient-to-r from-indigo-500/10 via-purple-500/5 to-transparent border border-indigo-500/20 space-y-1.5">
        <div className="flex items-center gap-2 text-indigo-400 text-xs font-bold uppercase tracking-wider">
          <BookOpen className="w-3.5 h-3.5" />
          Executive Synopsis
        </div>
        <p className="text-sm text-white/90 leading-relaxed font-normal">
          {briefing.executive_summary}
        </p>
      </div>

      {/* 2. Core Columns: Pain Points & Pitch Strategy vs Talking Points & Products */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* Left Column: Pain Points & Strategy */}
        <div className="space-y-4">
          {/* Operational Pain Points */}
          <div className="space-y-2.5">
            <div className="flex items-center gap-2 text-rose-400 text-xs font-bold uppercase tracking-wider">
              <AlertTriangle className="w-3.5 h-3.5" />
              Operational Pain Points (Identified Friction)
            </div>
            <div className="space-y-2">
              {briefing.operational_pain_points.map((pain, idx) => (
                <div
                  key={idx}
                  className="p-3 rounded-xl bg-rose-500/5 border border-rose-500/15 flex items-start gap-2.5"
                >
                  <span className="w-5 h-5 rounded-full bg-rose-500/20 text-rose-300 text-xs font-bold flex items-center justify-center shrink-0 mt-0.5">
                    {idx + 1}
                  </span>
                  <p className="text-xs text-white/80 leading-snug">{pain}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Pitch Strategy */}
          <div className="p-4 rounded-xl bg-gradient-to-br from-emerald-500/10 to-teal-500/5 border border-emerald-500/20 space-y-2">
            <div className="flex items-center gap-2 text-emerald-400 text-xs font-bold uppercase tracking-wider">
              <Target className="w-3.5 h-3.5" />
              Strategic Pitch Positioning
            </div>
            <p className="text-xs text-white/85 leading-relaxed">
              {briefing.pitch_strategy}
            </p>
          </div>
        </div>

        {/* Right Column: Talking Points & Product Recommendations */}
        <div className="space-y-4">
          {/* High-Impact Talking Points */}
          <div className="space-y-2.5">
            <div className="flex items-center gap-2 text-indigo-400 text-xs font-bold uppercase tracking-wider">
              <MessageSquareQuote className="w-3.5 h-3.5" />
              High-Impact Conversation Openers
            </div>
            <div className="space-y-2">
              {briefing.talking_points.map((tp, idx) => (
                <div
                  key={idx}
                  className="p-3 rounded-xl bg-white/5 border border-white/10 hover:border-indigo-500/30 transition-all flex items-start justify-between gap-3 group"
                >
                  <div className="flex items-start gap-2.5">
                    <span className="w-5 h-5 rounded-full bg-indigo-500/20 text-indigo-300 text-xs font-bold flex items-center justify-center shrink-0 mt-0.5">
                      Q{idx + 1}
                    </span>
                    <p className="text-xs text-white/85 italic leading-snug">"{tp}"</p>
                  </div>
                  <button
                    onClick={() => handleCopyTalkingPoint(tp, idx)}
                    className="p-1 rounded bg-white/5 hover:bg-white/15 text-white/50 hover:text-white transition-colors shrink-0"
                    title="Copy talking point"
                  >
                    {copiedIndex === idx ? (
                      <Check className="w-3.5 h-3.5 text-emerald-400" />
                    ) : (
                      <Copy className="w-3.5 h-3.5" />
                    )}
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* Recommended Pitch Products */}
          <div className="space-y-2.5">
            <div className="flex items-center gap-2 text-purple-400 text-xs font-bold uppercase tracking-wider">
              <Zap className="w-3.5 h-3.5" />
              Recommended Product Alignment
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {briefing.recommended_pitch_products.map((prod, idx) => (
                <div
                  key={idx}
                  className="p-3 rounded-xl bg-purple-500/10 border border-purple-500/20 space-y-1.5"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-white tracking-wide">
                      {prod.product}
                    </span>
                    <span className="text-[11px] font-black text-purple-300">
                      {prod.match_score}% Fit
                    </span>
                  </div>
                  <p className="text-[11px] text-white/70 leading-tight">
                    {prod.tagline}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* 3. Call Due Diligence & Unverified Flags */}
      {briefing.unverified_data_flags && briefing.unverified_data_flags.length > 0 && (
        <div className="p-3.5 rounded-xl bg-white/[0.03] border border-white/10 space-y-1.5">
          <div className="flex items-center gap-2 text-amber-400/90 text-xs font-bold uppercase tracking-wider">
            <ShieldAlert className="w-3.5 h-3.5" />
            Pre-Call Due Diligence (Verify on Live Discovery Call)
          </div>
          <ul className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-1">
            {briefing.unverified_data_flags.map((flag, idx) => (
              <li key={idx} className="text-[11px] text-white/60 flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-amber-400/60 shrink-0" />
                {flag}
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
