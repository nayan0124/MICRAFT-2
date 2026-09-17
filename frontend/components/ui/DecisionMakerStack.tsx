"use client";
import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { UserCheck, ChevronDown, ChevronUp, Mail, Briefcase } from "lucide-react";

export interface DecisionMakerData {
  id: string | number;
  name?: string;
  title: string;
  department?: string;
  rank: number;
  reasoning?: string;
  email?: string;
  linkedin?: string;
  productCategory: string;
}

interface DecisionMakerStackProps {
  decisionMakers: DecisionMakerData[];
  productCategory: string;
  loading?: boolean;
}

const PRODUCT_ACCENT: Record<string, string> = {
  MES: "#8B5CF6",
  DMS: "#F59E0B",
  COURIER: "#10B981",
  MULTIPLE: "#06B6D4",
};

function SkeletonStack() {
  return (
    <div className="glass-card p-4 space-y-3 animate-pulse">
      <div className="h-5 w-28 bg-white/10 rounded-full" />
      {[1, 2].map(i => (
        <div key={i} className="h-14 bg-white/5 rounded-xl border border-white/10" />
      ))}
    </div>
  );
}

export function DecisionMakerStack({ decisionMakers, productCategory, loading = false }: DecisionMakerStackProps) {
  const [showAlts, setShowAlts] = useState(false);

  if (loading) return <SkeletonStack />;
  if (!decisionMakers.length) return null;

  const accent = PRODUCT_ACCENT[productCategory] || "#88D20C";
  const primary = decisionMakers.find(d => d.rank === 1);
  const alts = decisionMakers.filter(d => d.rank > 1);

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25, ease: "easeOut" }}
      className="glass-card p-4 space-y-3 border border-slate-200 dark:border-white/10 bg-[var(--card)] shadow-md"
    >
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <UserCheck className="w-4 h-4" style={{ color: accent }} />
          <span className="text-xs font-extrabold text-[var(--foreground-secondary)] uppercase tracking-wider">
            {productCategory} Decision-Makers
          </span>
        </div>
        <span className="text-[10px] px-2 py-0.5 rounded-full font-black border text-xs"
          style={{ color: accent, borderColor: `${accent}40`, backgroundColor: `${accent}15` }}>
          {decisionMakers.length} ranked
        </span>
      </div>

      {/* Primary DM */}
      {primary && (
        <div className="p-3.5 rounded-xl border-2 space-y-1.5"
          style={{ borderColor: `${accent}50`, backgroundColor: `${accent}08` }}>
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-lg flex items-center justify-center text-xs font-black"
              style={{ backgroundColor: `${accent}20`, color: accent }}>
              #1
            </div>
            <div>
              <div className="text-xs font-extrabold text-[var(--foreground)]">
                {primary.name ? primary.name : primary.title}
              </div>
              {primary.name ? (
                <div className="text-[11px] text-[var(--foreground-secondary)] font-semibold">{primary.title}</div>
              ) : (
                <div className="text-[10px] text-amber-600 dark:text-amber-400 font-semibold">
                  Corporate Role Target · Unassigned
                </div>
              )}
            </div>
          </div>
          {primary.department && (
            <div className="flex items-center gap-1.5 text-[10px] text-[var(--foreground-muted)] font-bold">
              <Briefcase className="w-3 h-3" />
              {primary.department}
            </div>
          )}
          {primary.email && (
            <a href={`mailto:${primary.email}`}
              className="flex items-center gap-1.5 text-[11px] font-bold hover:underline"
              style={{ color: accent }}>
              <Mail className="w-3 h-3" />
              {primary.email}
            </a>
          )}
          {primary.reasoning && (
            <p className="text-[10px] text-[var(--foreground-muted)] font-medium italic">{primary.reasoning}</p>
          )}
        </div>
      )}

      {/* Alternatives toggle */}
      {alts.length > 0 && (
        <>
          <button
            onClick={() => setShowAlts(!showAlts)}
            className="flex items-center gap-1.5 text-xs font-extrabold transition-colors cursor-pointer hover:underline"
            style={{ color: accent }}>
            {showAlts ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
            Alternatives ({alts.length})
          </button>

          <AnimatePresence>
            {showAlts && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: "auto", opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                transition={{ duration: 0.22 }}
                className="overflow-hidden space-y-2"
              >
                <div className="text-[10px] text-[var(--foreground-muted)] font-bold uppercase tracking-wider pt-1 pb-0.5">
                  Alternate Decision-Makers
                </div>
                {alts.map((dm, i) => (
                  <motion.div
                    key={dm.id}
                    initial={{ opacity: 0, x: -6 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: i * 0.06 }}
                    className="p-2.5 rounded-lg bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 flex items-center gap-2"
                  >
                    <span className="text-[10px] font-black text-[var(--foreground-muted)] w-5">#{dm.rank}</span>
                    <div>
                      <div className="text-xs font-bold text-[var(--foreground)]">{dm.name ? dm.name : dm.title}</div>
                      <div className="text-[10px] text-[var(--foreground-muted)]">
                        {dm.name ? dm.title : (dm.department || "Alternate Corporate Authority")}
                      </div>
                    </div>
                  </motion.div>
                ))}
              </motion.div>
            )}
          </AnimatePresence>
        </>
      )}
    </motion.div>
  );
}
