"use client";

/**
 * StickyCompanyHeader — Micraft Lead Intelligence Platform
 * =========================================================
 * Unified sticky sub-header used on the Company Detail page.
 *
 * Features:
 *  - Back-navigation link (responsive: icon-only on mobile, label on sm+)
 *  - Company name + industry label (truncated on small viewports)
 *  - OpportunityBadge (sm size)
 *  - Prev/Next lead keyboard-shortcut navigation buttons
 *  - "Enrich Data" and "Re-Classify" action buttons
 *  - Fully themed via CSS variables → works in both dark & light mode
 *  - backdrop-blur glassmorphism bar
 */

import React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { OpportunityBadge } from "@/components/ui/OpportunityBadge";
import { ClayButton } from "@/components/ui/ClayButton";
import {
  ArrowLeft,
  ChevronLeft,
  ChevronRight,
  RefreshCw,
  Sparkles,
  Factory,
} from "lucide-react";

interface StickyCompanyHeaderProps {
  /** Database / route id of the current company */
  companyId: number;
  companyName: string;
  industry: string;
  productOpportunity: string;
  opportunityConfidence: number | null;

  /* Action state */
  isEnriching?: boolean;
  isClassifying?: boolean;

  /* Callbacks */
  onEnrich?: () => void;
  onClassify?: () => void;

  /** Override back-navigation destination (default: /leads) */
  backHref?: string;
  backLabel?: string;
}

export function StickyCompanyHeader({
  companyId,
  companyName,
  industry,
  productOpportunity,
  opportunityConfidence,
  isEnriching = false,
  isClassifying = false,
  onEnrich,
  onClassify,
  backHref = "/leads",
  backLabel = "Back to Leads",
}: StickyCompanyHeaderProps) {
  const router = useRouter();

  return (
    <div
      className={[
        "sticky top-16 z-20",
        "-mx-4 sm:-mx-6 px-4 sm:px-6 py-2.5",
        /* Light mode: solid white with border */
        "bg-white/90 border-b border-slate-200",
        /* Dark mode overrides */
        "dark:bg-[#0B0F17]/90 dark:border-white/10",
        "backdrop-blur-xl shadow-sm",
        "flex items-center justify-between gap-4",
        "transition-colors duration-200",
      ].join(" ")}
    >
      {/* LEFT SIDE — breadcrumb trail + opportunity badge */}
      <div className="flex items-center gap-3 min-w-0">
        {/* Breadcrumb Trail */}
        <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-xs text-[var(--foreground-muted)] shrink-0">
          <Link
            href="/companies"
            prefetch
            className="hover:text-cyan-600 dark:hover:text-cyan-400 font-bold transition-colors flex items-center gap-1"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Companies</span>
          </Link>
          <span className="text-slate-300 dark:text-white/20">/</span>
          <span className="font-extrabold text-[var(--foreground)] truncate max-w-[120px] sm:max-w-[200px]">
            {companyName}
          </span>
          <span className="text-slate-300 dark:text-white/20 hidden sm:inline">/</span>
          <span className="text-cyan-600 dark:text-cyan-400 font-semibold hidden sm:inline truncate">
            {industry}
          </span>
        </nav>

        {/* Opportunity badge */}
        <OpportunityBadge
          opportunity={productOpportunity}
          confidence={opportunityConfidence ?? undefined}
          size="sm"
        />
      </div>

      {/* CENTER — Section Anchor Jump Links (visible on xl+ viewports) */}
      <div className="hidden xl:flex items-center gap-1 text-[11px] font-semibold text-[var(--foreground-muted)]">
        {[
          { label: "Overview", href: "#overview" },
          { label: "Briefing", href: "#briefing" },
          { label: "Facilities", href: "#enrichment" },
          { label: "Requirements", href: "#requirements" },
          { label: "Decision-Makers", href: "#decision-makers" },
          { label: "Contacts", href: "#contacts" },
        ].map((anchor) => (
          <a
            key={anchor.href}
            href={anchor.href}
            className="px-2 py-1 rounded-md hover:bg-slate-100 dark:hover:bg-white/10 hover:text-[var(--foreground)] transition-colors"
          >
            {anchor.label}
          </a>
        ))}
      </div>

      {/* RIGHT SIDE — paging controls + action buttons */}
      <div className="flex items-center gap-2.5 shrink-0">
        {/* Prev / Next lead navigation */}
        <div className="flex items-center gap-0.5 text-xs text-[var(--foreground-muted)]">
          <button
            onClick={() => companyId > 1 && router.push(`/company/${companyId - 1}`)}
            disabled={companyId <= 1}
            title="Previous Lead (K)"
            className={[
              "p-1.5 rounded-lg transition-colors",
              "hover:bg-slate-100 dark:hover:bg-white/10",
              "disabled:opacity-30 disabled:cursor-not-allowed",
            ].join(" ")}
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <button
            onClick={() => router.push(`/company/${companyId + 1}`)}
            title="Next Lead (J)"
            className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-white/10 transition-colors"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>

        {/* Enrich Data */}
        {onEnrich && (
          <ClayButton
            variant="secondary"
            size="sm"
            onClick={onEnrich}
            disabled={isEnriching || isClassifying}
            title="Fetch and enrich operational data from the company's public web presence"
          >
            {isEnriching ? (
              <>
                <RefreshCw className="w-3.5 h-3.5 animate-spin text-teal-500" />
                <span>Enriching…</span>
              </>
            ) : (
              <>
                <Factory className="w-3.5 h-3.5 text-teal-600 dark:text-teal-400" />
                <span>Enrich Data</span>
              </>
            )}
          </ClayButton>
        )}

        {/* AI Re-Classify */}
        {onClassify && (
          <ClayButton
            variant="primary"
            size="sm"
            onClick={onClassify}
            disabled={isClassifying || isEnriching}
            title="Re-run full AI opportunity classification + 10-factor scoring"
          >
            {isClassifying ? (
              <>
                <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                <span>Classifying…</span>
              </>
            ) : (
              <>
                <Sparkles className="w-3.5 h-3.5" />
                <span>Re-Classify</span>
              </>
            )}
          </ClayButton>
        )}
      </div>
    </div>
  );
}
