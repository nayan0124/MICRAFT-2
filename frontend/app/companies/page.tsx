"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { Building2, ChevronDown, ChevronUp, ExternalLink, Download, Search, CheckCircle, ShieldCheck } from "lucide-react";
import { GlassCard } from "@/components/ui/GlassCard";
import { OpportunityBadge } from "@/components/ui/OpportunityBadge";
import { PillButton } from "@/components/ui/PillButton";

interface RowCompany {
  id: number;
  name: string;
  industry: string;
  city: string;
  productFit: string;
  score: number;
  contactName: string;
  contactRole: string;
  sourceUrl: string;
}

export default function CompaniesPage() {
  const [expandedId, setExpandedId] = useState<number | null>(null);
  const [search, setSearch] = useState("");

  const companies: RowCompany[] = [
    { id: 1, name: "Apex Precision Dynamics", industry: "Manufacturing", city: "Pune", productFit: "MES Software", score: 94, contactName: "Rajesh Sharma", contactRole: "VP Manufacturing & Automation", sourceUrl: "https://apexprecision.co.in/about" },
    { id: 2, name: "Bharat Auto Component Group", industry: "Automotive", city: "Chakan", productFit: "DMS Software", score: 89, contactName: "Aniket Patil", contactRole: "IT & Quality Assurance Head", sourceUrl: "https://bharatauto.com/quality" },
    { id: 3, name: "Swift Courier Logistics", industry: "Logistics", city: "Mumbai", productFit: "Courier Management Software", score: 91, contactName: "Vikram Kulkarni", contactRole: "Fleet & Logistics Operations Lead", sourceUrl: "https://swiftcourier.in/network" },
    { id: 4, name: "Mahindra Engineering Solutions", industry: "Industrial", city: "Nashik", productFit: "Multiple Opportunity", score: 87, contactName: "Priya Nair", contactRole: "Digital Transformation Director", sourceUrl: "https://mahindraengineering.com" },
    { id: 5, name: "Varroc Polymer Systems", industry: "Plastics", city: "Aurangabad", productFit: "MES Software", score: 82, contactName: "Sanjay Deshmukh", contactRole: "Plant Operations Manager", sourceUrl: "https://varrocpolymers.com" },
  ];

  const filtered = companies.filter(
    (c) =>
      c.name.toLowerCase().includes(search.toLowerCase()) ||
      c.industry.toLowerCase().includes(search.toLowerCase()) ||
      c.city.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 animate-fade-in-up">
        <div>
          <h1 className="text-3xl font-extrabold text-[var(--foreground)] tracking-tight flex items-center gap-2">
            <Building2 className="w-7 h-7 text-cyan-500" />
            <span>Lead Database &amp; Companies</span>
          </h1>
          <p className="text-xs sm:text-sm text-[var(--foreground-secondary)] mt-1">
            Unified B2B prospect database with public decision-maker records and source URLs.
          </p>
        </div>

        <Link href="/reports">
          <PillButton variant="cyan" size="sm">
            <Download className="w-4 h-4" />
            <span>Export CSV Report</span>
          </PillButton>
        </Link>
      </div>

      {/* Filter Bar */}
      <GlassCard className="p-4 flex items-center gap-3 animate-fade-in-up delay-100">
        <Search className="w-4 h-4 text-cyan-500 shrink-0" />
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Filter database rows by company, city, or software fit..."
          className="w-full bg-transparent text-sm text-[var(--foreground)] placeholder-[var(--foreground-secondary)] focus:outline-none"
        />
      </GlassCard>

      {/* Dense B2B Table */}
      <div className="rounded-2xl glass-panel overflow-hidden animate-fade-in-up delay-200">
        <div className="overflow-x-auto">
          <table className="data-table font-mono">
            <thead>
              <tr>
                <th className="text-left">Company Name</th>
                <th className="text-left">Industry</th>
                <th className="text-left">City</th>
                <th className="text-left">Software Need</th>
                <th className="text-center">Fit Score</th>
                <th className="text-right">Details</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((c) => {
                const isExpanded = expandedId === c.id;

                return (
                  <React.Fragment key={c.id}>
                    <tr
                      onClick={() => setExpandedId(isExpanded ? null : c.id)}
                      className="cursor-pointer"
                    >
                      <td className="font-bold text-[var(--foreground)] font-sans">{c.name}</td>
                      <td className="text-[var(--foreground-secondary)] font-medium font-sans">{c.industry}</td>
                      <td className="text-[var(--foreground-secondary)] font-sans">{c.city}</td>
                      <td>
                        <OpportunityBadge opportunity={c.productFit} size="sm" />
                      </td>
                      <td className="text-center font-extrabold text-emerald-600 dark:text-emerald-400 font-mono">
                        {c.score}%
                      </td>
                      <td className="text-right">
                        <button className="p-1 rounded-lg text-[var(--foreground-secondary)] hover:text-[var(--foreground)] transition-colors">
                          {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                        </button>
                      </td>
                    </tr>

                    {/* Expandable Accordion Row */}
                    {isExpanded && (
                      <tr style={{ borderBottom: '1px solid var(--card-border)' }}>
                        <td colSpan={6} style={{ background: 'var(--surface-elevated)', padding: '16px' }} className="font-sans">
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 animate-fade-in">
                            {/* Decision Maker Card */}
                            <div className="p-3.5 rounded-xl border space-y-1" style={{ background: 'var(--card)', borderColor: 'var(--card-border)' }}>
                              <span className="text-[10px] font-bold text-cyan-600 dark:text-cyan-400 uppercase tracking-wider">
                                Decision Maker
                              </span>
                              <div className="font-bold text-sm text-[var(--foreground)]">{c.contactName}</div>
                              <div className="text-xs text-[var(--foreground-secondary)]">{c.contactRole}</div>
                            </div>

                            {/* Public Evidence Source Card */}
                            <div className="p-3.5 rounded-xl border space-y-1" style={{ background: 'var(--card)', borderColor: 'var(--card-border)' }}>
                              <span className="text-[10px] font-bold text-emerald-600 dark:text-emerald-400 uppercase tracking-wider flex items-center gap-1">
                                <ShieldCheck className="w-3.5 h-3.5" />
                                Public Evidence Source
                              </span>
                              <a
                                href={c.sourceUrl}
                                target="_blank"
                                rel="noreferrer"
                                onClick={(e) => e.stopPropagation()}
                                className="text-xs text-cyan-600 dark:text-cyan-400 hover:underline flex items-center gap-1 truncate"
                              >
                                <span>{c.sourceUrl}</span>
                                <ExternalLink className="w-3 h-3 shrink-0" />
                              </a>
                            </div>
                          </div>
                        </td>
                      </tr>
                    )}
                  </React.Fragment>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
