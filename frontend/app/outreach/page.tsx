"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import {
  Send,
  Sparkles,
  Mail,
  Clock,
  CheckCircle2,
  Edit3,
  Copy,
  Check,
  Search,
  Building2,
  User,
  ArrowRight,
  RefreshCw,
  ExternalLink,
  Layers,
  Filter,
} from "lucide-react";
import { GlassCard } from "@/components/ui/GlassCard";
import { ClayButton } from "@/components/ui/ClayButton";
import { PillButton } from "@/components/ui/PillButton";
import { api, OutreachDraftItem } from "@/lib/api";
import { OpportunityBadge } from "@/components/ui/OpportunityBadge";

export default function OutreachPage() {
  const router = useRouter();
  const [drafts, setDrafts] = useState<OutreachDraftItem[]>([]);
  const [selectedDraft, setSelectedDraft] = useState<OutreachDraftItem | null>(null);
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [copied, setCopied] = useState(false);

  // Editable fields for selected draft
  const [subject, setSubject] = useState("");
  const [body, setBody] = useState("");

  const loadDrafts = async () => {
    setIsLoading(true);
    try {
      const data = await api.listAllOutreachDrafts(statusFilter);
      setDrafts(data);
      if (data.length > 0) {
        // If current selected is still in list, keep it, else select first
        const match = data.find((d) => d.id === selectedDraft?.id) || data[0];
        setSelectedDraft(match);
        setSubject(match.subject);
        setBody(match.body);
      } else {
        setSelectedDraft(null);
        setSubject("");
        setBody("");
      }
    } catch {
      setDrafts([]);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadDrafts();
  }, [statusFilter]);

  const handleSelectDraft = (d: OutreachDraftItem) => {
    setSelectedDraft(d);
    setSubject(d.subject);
    setBody(d.body);
  };

  const handleCopy = () => {
    if (!body) return;
    const fullText = `Subject: ${subject}\n\n${body}`;
    navigator.clipboard.writeText(fullText);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleSave = async () => {
    if (!selectedDraft) return;
    setIsSaving(true);
    try {
      const updated = await api.updateOutreachDraft(selectedDraft.id, {
        subject,
        body,
        status: "edited",
      });
      setSelectedDraft(updated);
      setDrafts((prev) => prev.map((d) => (d.id === updated.id ? updated : d)));
    } finally {
      setIsSaving(false);
    }
  };

  const handleMarkSent = async () => {
    if (!selectedDraft) return;
    setIsSaving(true);
    try {
      const updated = await api.updateOutreachDraft(selectedDraft.id, {
        subject,
        body,
        status: "sent",
      });
      setSelectedDraft(updated);
      setDrafts((prev) => prev.map((d) => (d.id === updated.id ? updated : d)));
    } finally {
      setIsSaving(false);
    }
  };

  const filteredDrafts = drafts.filter((d) => {
    const q = searchQuery.toLowerCase();
    const matchSearch =
      !q ||
      d.subject.toLowerCase().includes(q) ||
      d.body.toLowerCase().includes(q) ||
      (d.company_name && d.company_name.toLowerCase().includes(q)) ||
      (d.decision_maker_name && d.decision_maker_name.toLowerCase().includes(q));
    return matchSearch;
  });

  const totalDrafts = drafts.length;
  const sentDrafts = drafts.filter((d) => d.status === "sent").length;
  const pendingDrafts = drafts.filter((d) => d.status === "draft" || d.status === "edited").length;

  const mailtoLink = selectedDraft
    ? `mailto:?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`
    : "#";

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold text-[var(--foreground)] tracking-tight flex items-center gap-2.5">
            <Send className="w-7 h-7 text-cyan-500" />
            <span>AI Outreach Command Center</span>
          </h1>
          <p className="text-xs sm:text-sm text-[var(--foreground-secondary)] mt-1">
            Review, customize, and dispatch AI-drafted B2B outreach tailored to prospect pain points.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <PillButton variant="ghost" size="sm" onClick={loadDrafts}>
            <RefreshCw className={`w-3.5 h-3.5 ${isLoading ? "animate-spin" : ""}`} />
            <span>Sync Drafts</span>
          </PillButton>
          <PillButton variant="cyan" size="sm" onClick={() => router.push("/leads")}>
            <Sparkles className="w-4 h-4" />
            <span>Draft New for Lead</span>
          </PillButton>
        </div>
      </div>

      {/* KPI Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <GlassCard className="p-4 flex items-center gap-4 bg-[var(--card)] border-[var(--card-border)]">
          <div className="w-11 h-11 rounded-xl bg-cyan-500/15 border border-cyan-500/30 flex items-center justify-center text-cyan-400">
            <Layers className="w-5 h-5" />
          </div>
          <div>
            <div className="text-xl font-extrabold text-[var(--foreground)] font-mono">{totalDrafts}</div>
            <div className="text-xs text-[var(--foreground-secondary)] font-medium">Total AI Drafts</div>
          </div>
        </GlassCard>

        <GlassCard className="p-4 flex items-center gap-4 bg-[var(--card)] border-[var(--card-border)]">
          <div className="w-11 h-11 rounded-xl bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center text-emerald-400">
            <CheckCircle2 className="w-5 h-5" />
          </div>
          <div>
            <div className="text-xl font-extrabold text-[var(--foreground)] font-mono">{sentDrafts}</div>
            <div className="text-xs text-[var(--foreground-secondary)] font-medium">Dispatched / Sent</div>
          </div>
        </GlassCard>

        <GlassCard className="p-4 flex items-center gap-4 bg-[var(--card)] border-[var(--card-border)]">
          <div className="w-11 h-11 rounded-xl bg-amber-500/15 border border-amber-500/30 flex items-center justify-center text-amber-400">
            <Clock className="w-5 h-5" />
          </div>
          <div>
            <div className="text-xl font-extrabold text-[var(--foreground)] font-mono">{pendingDrafts}</div>
            <div className="text-xs text-[var(--foreground-secondary)] font-medium">Pending Review</div>
          </div>
        </GlassCard>
      </div>

      {/* Filter and Search Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3 rounded-2xl glass-panel bg-[var(--card)] border border-[var(--card-border)]">
        {/* Status Filter Chips */}
        <div className="flex items-center gap-1.5 overflow-x-auto">
          {[
            { id: "all", label: "All Drafts" },
            { id: "draft", label: "Drafts" },
            { id: "edited", label: "Customized" },
            { id: "sent", label: "Sent" },
          ].map((chip) => (
            <button
              key={chip.id}
              onClick={() => setStatusFilter(chip.id)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all whitespace-nowrap ${
                statusFilter === chip.id
                  ? "bg-cyan-500 text-black shadow-md shadow-cyan-500/20"
                  : "bg-[var(--surface-elevated)] text-[var(--foreground-secondary)] hover:text-[var(--foreground)]"
              }`}
            >
              {chip.label}
            </button>
          ))}
        </div>

        {/* Search Input */}
        <div className="relative min-w-[240px]">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search company, recipient, subject..."
            className="w-full pl-9 pr-3 py-1.5 rounded-xl bg-[var(--surface-elevated)] text-xs font-medium text-[var(--foreground)] border border-[var(--border-subtle)] focus:outline-none focus:border-cyan-400"
          />
        </div>
      </div>

      {/* Main Split-View */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 min-h-[550px]">
        {/* Left Side: Drafts Queue (5 cols) */}
        <div className="lg:col-span-5 space-y-3">
          {isLoading ? (
            <div className="p-8 text-center glass-panel rounded-2xl space-y-3">
              <RefreshCw className="w-6 h-6 animate-spin text-cyan-400 mx-auto" />
              <p className="text-xs text-slate-400">Loading outreach drafts...</p>
            </div>
          ) : filteredDrafts.length === 0 ? (
            <GlassCard className="p-8 text-center space-y-3 bg-[var(--card)] border-[var(--card-border)]">
              <Mail className="w-8 h-8 text-slate-500 mx-auto" />
              <p className="text-sm font-bold text-[var(--foreground)]">No outreach drafts found</p>
              <p className="text-xs text-[var(--foreground-secondary)] max-w-xs mx-auto">
                Navigate to any qualified lead in Company Discovery to generate personalized cold emails.
              </p>
              <ClayButton variant="primary" size="sm" onClick={() => router.push("/leads")}>
                <span>Browse Leads</span>
              </ClayButton>
            </GlassCard>
          ) : (
            <div className="space-y-2.5 max-h-[700px] overflow-y-auto pr-1">
              {filteredDrafts.map((d) => {
                const isSelected = selectedDraft?.id === d.id;
                return (
                  <button
                    key={d.id}
                    onClick={() => handleSelectDraft(d)}
                    className={`w-full text-left p-4 rounded-2xl transition-all border block relative ${
                      isSelected
                        ? "bg-cyan-950/30 border-cyan-400 shadow-md shadow-cyan-500/10"
                        : "bg-[var(--card)] border-[var(--card-border)] hover:border-cyan-500/40"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2 mb-1.5">
                      <span className="text-xs font-extrabold text-[var(--foreground)] truncate flex items-center gap-1.5">
                        <Building2 className="w-3.5 h-3.5 text-cyan-400 shrink-0" />
                        {d.company_name || `Lead #${d.lead_id}`}
                      </span>
                      <span
                        className={`text-[9px] font-mono font-bold px-2 py-0.5 rounded-full uppercase shrink-0 ${
                          d.status === "sent"
                            ? "bg-emerald-500/20 text-emerald-400 border border-emerald-500/30"
                            : d.status === "edited"
                            ? "bg-cyan-500/20 text-cyan-400 border border-cyan-500/30"
                            : "bg-slate-700/50 text-slate-300 border border-slate-600"
                        }`}
                      >
                        {d.status}
                      </span>
                    </div>

                    <p className="text-xs font-semibold text-slate-300 truncate mb-1">{d.subject}</p>

                    <div className="flex items-center justify-between text-[11px] text-slate-400">
                      <span className="flex items-center gap-1 truncate">
                        <User className="w-3 h-3 text-cyan-400" />
                        {d.decision_maker_name || "Operations Lead"}
                      </span>
                      <span className="text-[10px] font-mono">
                        {d.created_at ? new Date(d.created_at).toLocaleDateString() : "Recent"}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Right Side: Interactive Composer / Viewer (7 cols) */}
        <div className="lg:col-span-7">
          {selectedDraft ? (
            <GlassCard className="p-6 space-y-5 bg-[var(--card)] border-[var(--card-border)] shadow-2xl h-full flex flex-col justify-between">
              <div className="space-y-4">
                {/* Meta Bar */}
                <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-[var(--border-subtle)]">
                  <div className="space-y-0.5">
                    <div className="flex items-center gap-2">
                      <h2 className="text-base font-extrabold text-[var(--foreground)]">
                        {selectedDraft.company_name || `Lead #${selectedDraft.lead_id}`}
                      </h2>
                      {selectedDraft.product_opportunity && (
                        <span className="px-2 py-0.5 rounded-md text-[10px] font-bold bg-cyan-500/20 text-cyan-400 border border-cyan-500/30">
                          {selectedDraft.product_opportunity}
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-[var(--foreground-secondary)] flex items-center gap-1.5">
                      <User className="w-3.5 h-3.5 text-cyan-400" />
                      Recipient:{" "}
                      <span className="text-[var(--foreground)] font-semibold">
                        {selectedDraft.decision_maker_name || "Head of Operations"}
                      </span>
                    </p>
                  </div>

                  <button
                    onClick={() => router.push(`/company/${selectedDraft.lead_id}`)}
                    className="inline-flex items-center gap-1 text-xs font-bold text-cyan-400 hover:text-cyan-300"
                  >
                    <span>Inspect Lead</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>

                {/* Subject Input */}
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-cyan-400 uppercase tracking-wider">
                    Subject Line
                  </label>
                  <input
                    type="text"
                    value={subject}
                    onChange={(e) => setSubject(e.target.value)}
                    className="w-full px-3.5 py-2 rounded-xl bg-[var(--surface-elevated)] text-sm font-semibold text-[var(--foreground)] border border-[var(--border-subtle)] focus:outline-none focus:border-cyan-400"
                  />
                </div>

                {/* Body Textarea */}
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-cyan-400 uppercase tracking-wider">
                    Personalized Email Body
                  </label>
                  <textarea
                    rows={12}
                    value={body}
                    onChange={(e) => setBody(e.target.value)}
                    className="w-full p-4 rounded-xl bg-[var(--surface-elevated)] text-xs sm:text-sm text-slate-200 leading-relaxed font-mono border border-[var(--border-subtle)] focus:outline-none focus:border-cyan-400"
                  />
                </div>

                {/* Strategic Value Hooks */}
                {selectedDraft.key_points && selectedDraft.key_points.length > 0 && (
                  <div className="p-3 rounded-xl bg-cyan-950/20 border border-cyan-500/20 space-y-1.5">
                    <span className="text-[11px] font-bold text-cyan-400 flex items-center gap-1.5">
                      <Sparkles className="w-3.5 h-3.5" />
                      Key Value Hooks:
                    </span>
                    <div className="flex flex-wrap gap-1.5">
                      {selectedDraft.key_points.map((pt, i) => (
                        <span
                          key={i}
                          className="px-2 py-0.5 rounded-md bg-cyan-900/30 text-cyan-200 text-[11px] font-medium border border-cyan-400/20"
                        >
                          {pt}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* Action Bar */}
              <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-[var(--border-subtle)]">
                <div className="flex items-center gap-2">
                  <ClayButton variant="ghost" size="sm" onClick={handleCopy}>
                    {copied ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
                    <span>{copied ? "Copied!" : "Copy"}</span>
                  </ClayButton>

                  <a
                    href={mailtoLink}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold bg-[#1E232B] hover:bg-[#2A313C] text-white border border-white/15 transition-all"
                  >
                    <Mail className="w-3.5 h-3.5 text-cyan-400" />
                    <span>Open in Mail</span>
                  </a>
                </div>

                <div className="flex items-center gap-2">
                  <ClayButton variant="ghost" size="sm" onClick={handleSave} disabled={isSaving}>
                    <Edit3 className="w-4 h-4" />
                    <span>Save Draft</span>
                  </ClayButton>

                  {selectedDraft.status !== "sent" && (
                    <ClayButton
                      variant="primary"
                      size="sm"
                      onClick={handleMarkSent}
                      disabled={isSaving}
                      className="bg-emerald-600 hover:bg-emerald-500 text-white"
                    >
                      <CheckCircle2 className="w-4 h-4" />
                      <span>Mark as Sent</span>
                    </ClayButton>
                  )}
                </div>
              </div>
            </GlassCard>
          ) : (
            <GlassCard className="p-12 text-center space-y-3 bg-[var(--card)] border-[var(--card-border)] h-full flex flex-col items-center justify-center">
              <Mail className="w-10 h-10 text-slate-500 mx-auto" />
              <p className="text-base font-bold text-[var(--foreground)]">Select a draft from the queue</p>
              <p className="text-xs text-[var(--foreground-secondary)] max-w-sm">
                Choose an email draft from the left queue to inspect, edit, and dispatch.
              </p>
            </GlassCard>
          )}
        </div>
      </div>
    </div>
  );
}
