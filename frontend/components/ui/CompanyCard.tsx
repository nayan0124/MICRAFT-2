"use client";

import React from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { GlassCard } from "@/components/ui/GlassCard";
import { ClayButton } from "@/components/ui/ClayButton";
import { OpportunityBadge, ProductOpportunity } from "@/components/ui/OpportunityBadge";
import { Building2, MapPin, Users, ChevronRight, UserCheck, Sparkles } from "lucide-react";
import { cardStaggerItem } from "@/lib/motion";

export interface CompanyCardData {
  id: number;
  name: string;
  industry?: string | null;
  sub_industry?: string | null;
  city?: string | null;
  state?: string | null;
  country?: string | null;
  size_range?: string | null;
  employee_count_approx?: number | null;
  description?: string | null;
  product_opportunity?: ProductOpportunity | string | null;
  extended_fit_tags?: string[] | null;  // Secondary Micraft product fits
  opportunity_confidence?: number | null;
  lead_score_cached?: number | null;
  score?: { overall_score?: number } | null;
  primary_decision_maker?: {
    name?: string | null;
    title?: string | null;
    department?: string | null;
  } | null;
  decision_makers?: Array<{
    id?: number;
    name?: string;
    role?: string;
    title?: string;
  }> | null;
  [key: string]: any;
}

interface CompanyCardProps {
  company: CompanyCardData;
  index?: number;
  className?: string;
}

export function CompanyCard({ company, index = 0, className = "" }: CompanyCardProps) {
  // Resolve opportunity and confidence
  const opportunity = (company.product_opportunity || company.productFit || "PENDING") as ProductOpportunity;
  const confidence = company.opportunity_confidence ?? company.productConfidence ?? 75;

  // Resolve score
  const score = company.score?.overall_score ?? company.lead_score_cached ?? company.leadScore ?? company.lead_score;

  // Resolve target decision maker
  const dm = company.primary_decision_maker || (company.decision_makers && company.decision_makers[0]) || (company.decisionMakers && company.decisionMakers[0]);

  // Determine avatar letter
  const initial = company.name ? company.name.charAt(0).toUpperCase() : "C";

  return (
    <motion.div
      variants={cardStaggerItem}
      transition={{ duration: 0.35, delay: Math.min(index * 0.04, 0.4), ease: [0.23, 1, 0.32, 1] }}
      className={`h-full ${className}`}
    >
      <GlassCard
        variant="neutral"
        interactive
        className="p-6 space-y-4 flex flex-col justify-between h-full group transition-all duration-300 hover:border-cyan-500/30 hover:shadow-lg hover:shadow-cyan-500/5"
      >
        <div className="space-y-3">
          {/* Header Row: Initial Avatar + Badges */}
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-gradient-to-r from-[#FF7B72] to-[#E55B4C] text-white font-serif text-base font-bold flex items-center justify-center shrink-0 shadow-md shadow-[#FF7B72]/20">
                {initial}
              </div>
              <div className="min-w-0">
                <h3 className="font-sans text-base font-semibold text-[var(--foreground)] leading-tight truncate group-hover:text-cyan-400 transition-colors">
                  {company.name}
                </h3>
                <div className="flex items-center gap-2 mt-1 text-xs text-[var(--foreground-muted)]">
                  <span className="flex items-center gap-1 truncate">
                    <Building2 className="w-3.5 h-3.5 shrink-0 text-cyan-500/70" />
                    <span className="truncate">{company.industry || "General Enterprise"}</span>
                  </span>
                  {company.city && (
                    <>
                      <span className="opacity-40">•</span>
                      <span className="flex items-center gap-0.5 shrink-0">
                        <MapPin className="w-3 h-3 text-[var(--foreground-muted)]" />
                        <span>{company.city}{company.state ? `, ${company.state}` : ""}</span>
                      </span>
                    </>
                  )}
                </div>
              </div>
            </div>

            {/* Score Pill if available */}
            {score !== undefined && score !== null && Number(score) > 0 && (
              <span className={`text-xs font-sans font-bold px-2.5 py-1 rounded-full shrink-0 border ${
                Number(score) >= 80
                  ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/20"
                  : Number(score) >= 60
                  ? "bg-cyan-500/10 text-cyan-400 border-cyan-500/20"
                  : "bg-white/5 text-[var(--foreground-muted)] border-white/10"
              }`}>
                {score}pt
              </span>
            )}
          </div>

          {/* Product Opportunity Badge + Extended Fit Chips */}
          <div className="flex flex-wrap items-center gap-2 pt-1">
            <OpportunityBadge opportunity={opportunity} confidence={Number(confidence)} size="sm" />
            {/* Secondary fit tags — separate from primary, never replacing it */}
            {company.extended_fit_tags && company.extended_fit_tags.length > 0 && (
              company.extended_fit_tags.slice(0, 3).map((tag: string) => (
                <span
                  key={tag}
                  className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold bg-white/5 text-[var(--foreground-muted)] border border-white/10"
                  title={`Extended fit: ${tag}`}
                >
                  +{tag}
                </span>
              ))
            )}
          </div>

          {/* Company Description */}
          {company.description && (
            <p className="font-sans text-xs text-[var(--foreground-muted)] line-clamp-2 leading-relaxed">
              {company.description}
            </p>
          )}

          {/* Decision Maker Snippet */}
          {dm && (
            <div className="p-2.5 rounded-xl bg-white/[0.03] dark:bg-white/[0.02] border border-white/[0.06] text-xs font-sans">
              <div className="text-[10px] text-[var(--foreground-muted)] uppercase tracking-wider font-medium mb-1">
                Target Persona:
              </div>
              <div className="font-medium text-[var(--foreground)] flex items-center gap-1.5 truncate">
                <UserCheck className="w-3.5 h-3.5 text-cyan-400 shrink-0" />
                <span className="truncate">{dm.name}</span>
                {(dm.title || dm.role) && (
                  <span className="text-[var(--foreground-muted)] truncate">
                    — {dm.title || dm.role}
                  </span>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Footer: Size + View Profile Action */}
        <div className="pt-3 border-t border-[var(--border-subtle)] flex items-center justify-between mt-auto">
          <span className="text-xs text-[var(--foreground-muted)] flex items-center gap-1 font-sans">
            <Users className="w-3.5 h-3.5 opacity-70" />
            <span>{company.size_range || (company.employee_count_approx ? `~${company.employee_count_approx}` : "200-500")} employees</span>
          </span>

          <Link href={`/company/${company.id}`} prefetch={true}>
            <ClayButton variant="ghost" size="sm">
              <span>Details</span>
              <ChevronRight className="w-3.5 h-3.5 ml-0.5" />
            </ClayButton>
          </Link>
        </div>
      </GlassCard>
    </motion.div>
  );
}
