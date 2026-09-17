"use client";

import React, { useState, useEffect } from "react";
import {
  Send,
  Sparkles,
  Copy,
  Check,
  Mail,
  RefreshCw,
  Clock,
  CheckCircle2,
  Edit3,
  User,
  ChevronDown,
} from "lucide-react";
import { GlassCard } from "@/components/ui/GlassCard";
import { ClayButton } from "@/components/ui/ClayButton";
import { api, OutreachDraftItem } from "@/lib/api";

interface DecisionMakerOption {
  id: number;
  name: string;
  title: string;
  department?: string;
  rank?: number;
}

interface OutreachComposerProps {
  companyId: number;
  companyName: string;
  decisionMakers: DecisionMakerOption[];
  productOpportunity?: string;
  onToast?: (message: string, type: "success" | "error" | "info") => void;
}

export function OutreachComposer({
  companyId,
  companyName,
  decisionMakers,
  productOpportunity = "MES",
  onToast,
}: OutreachComposerProps) {
  const [selectedDmId, setSelectedDmId] = useState<number | undefined>(
    decisionMakers[0]?.id
  );
  const [isGenerating, setIsGenerating] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [copied, setCopied] = useState(false);

  const [activeDraft, setActiveDraft] = useState<OutreachDraftItem | null>(null);
  const [draftSubject, setDraftSubject] = useState("");
  const [draftBody, setDraftBody] = useState("");
  const [pastDrafts, setPastDrafts] = useState<OutreachDraftItem[]>([]);
  const [isLoadingHistory, setIsLoadingHistory] = useState(false);

  // Load existing drafts on mount
  useEffect(() => {
    async function loadHistory() {
      setIsLoadingHistory(true);
      try {
        const drafts = await api.getOutreachDrafts(companyId);
        setPastDrafts(drafts);
        if (drafts.length > 0) {
          const latest = drafts[0];
          setActiveDraft(latest);
          setDraftSubject(latest.subject);
          setDraftBody(latest.body);
          if (latest.decision_maker_id) {
            setSelectedDmId(latest.decision_maker_id);
          }
        }
      } catch {
        // Quiet fallback if no drafts exist yet
      } finally {
        setIsLoadingHistory(false);
      }
    }
    loadHistory();
  }, [companyId]);

  const handleGenerate = async () => {
    setIsGenerating(true);
    try {
      const draft = await api.generateOutreachEmail(companyId, selectedDmId);
      setActiveDraft(draft);
      setDraftSubject(draft.subject);
      setDraftBody(draft.body);
      setPastDrafts((prev) => [draft, ...prev.filter((d) => d.id !== draft.id)]);
      onToast?.("AI Outreach email drafted successfully!", "success");
    } catch (err: any) {
      onToast?.(
        err?.message || "Failed to generate outreach email. Check backend connection.",
        "error"
      );
    } finally {
      setIsGenerating(false);
    }
  };

  const handleCopy = () => {
    if (!draftBody) return;
    const fullText = `Subject: ${draftSubject}\n\n${draftBody}`;
    navigator.clipboard.writeText(fullText);
    setCopied(true);
    onToast?.("Email draft copied to clipboard!", "success");
    setTimeout(() => setCopied(false), 2000);
  };

  const handleSaveDraft = async () => {
    if (!activeDraft) return;
    setIsSaving(true);
    try {
      const updated = await api.updateOutreachDraft(activeDraft.id, {
        subject: draftSubject,
        body: draftBody,
        status: "edited",
      });
      setActiveDraft(updated);
      setPastDrafts((prev) => prev.map((d) => (d.id === updated.id ? updated : d)));
      onToast?.("Draft changes saved.", "success");
    } catch (err: any) {
      onToast?.(err?.message || "Failed to save draft.", "error");
    } finally {
      setIsSaving(false);
    }
  };

  const handleMarkAsSent = async () => {
    if (!activeDraft) return;
    setIsSaving(true);
    try {
      const updated = await api.updateOutreachDraft(activeDraft.id, {
        subject: draftSubject,
        body: draftBody,
        status: "sent",
      });
      setActiveDraft(updated);
      setPastDrafts((prev) => prev.map((d) => (d.id === updated.id ? updated : d)));
      onToast?.("Marked as Sent! Logged to sales activity.", "success");
    } catch (err: any) {
      onToast?.(err?.message || "Failed to update status.", "error");
    } finally {
      setIsSaving(false);
    }
  };

  const mailtoLink = `mailto:?subject=${encodeURIComponent(
    draftSubject
  )}&body=${encodeURIComponent(draftBody)}`;

  return (
    <GlassCard className="p-6 space-y-6 border border-slate-200 dark:border-white/10 bg-[var(--card)] shadow-2xl">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 pb-4 border-b border-slate-200 dark:border-white/10">
        <div className="space-y-1.5 flex-1 min-w-0">
          <h2 className="text-lg font-bold text-[var(--foreground)] flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-cyan-500/15 border border-cyan-500/30 flex items-center justify-center shrink-0">
              <Send className="w-4 h-4 text-cyan-600 dark:text-cyan-400" />
            </div>
            <span className="truncate">AI Hyper-Personalized Outreach Engine</span>
          </h2>
          <p className="text-xs text-[var(--foreground-secondary)] font-medium leading-relaxed break-words">
            Generate tailored B2B cold emails rooted in <span className="font-semibold text-[var(--foreground)]">{companyName}</span>&apos;s verified <span className="font-semibold text-cyan-600 dark:text-cyan-400">{productOpportunity}</span> operational gaps.
          </p>
        </div>

        {/* Decision Maker Selector */}
        <div className="flex items-center gap-2 shrink-0 pt-1">
          <label className="text-xs font-semibold text-[var(--foreground-secondary)] flex items-center gap-1">
            <User className="w-3.5 h-3.5 text-cyan-600 dark:text-cyan-400 shrink-0" />
            Target:
          </label>
          <div className="relative">
            <select
              value={selectedDmId || ""}
              onChange={(e) => setSelectedDmId(Number(e.target.value) || undefined)}
              className="appearance-none bg-slate-100 dark:bg-[#101622] text-xs font-semibold text-[var(--foreground)] px-3 py-1.5 pr-8 rounded-xl border border-slate-200 dark:border-white/15 focus:outline-none focus:border-cyan-500 cursor-pointer"
            >
              {decisionMakers.length > 0 ? (
                decisionMakers.map((dm) => (
                  <option key={dm.id} value={dm.id} className="bg-[var(--card)] text-[var(--foreground)]">
                    {dm.name} ({dm.title})
                  </option>
                ))
              ) : (
                <option value="" className="bg-[var(--card)] text-[var(--foreground)]">Operations Executive</option>
              )}
            </select>
            <ChevronDown className="w-3.5 h-3.5 text-[var(--foreground-muted)] absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          </div>
        </div>
      </div>

      {/* Editor & Control Area */}
      <div className="space-y-4">
        {/* Subject Line */}
        <div className="space-y-1.5">
          <label className="text-xs font-bold text-cyan-600 dark:text-cyan-400 uppercase tracking-wider">
            Subject Line
          </label>
          <input
            type="text"
            value={draftSubject}
            onChange={(e) => setDraftSubject(e.target.value)}
            placeholder={
              isGenerating
                ? "Drafting contextual subject line..."
                : `e.g. Modernizing ${companyName}'s manufacturing execution workflows`
            }
            className="w-full bg-slate-50 dark:bg-[#101622] text-sm font-semibold text-[var(--foreground)] px-4 py-2.5 rounded-xl border border-slate-200 dark:border-white/15 focus:outline-none focus:border-cyan-500 placeholder:text-[var(--foreground-muted)]"
          />
        </div>

        {/* Email Body */}
        <div className="space-y-1.5">
          <div className="flex items-center justify-between">
            <label className="text-xs font-bold text-cyan-600 dark:text-cyan-400 uppercase tracking-wider">
              Email Body
            </label>
            {activeDraft && (
              <span
                className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded-md uppercase ${
                  activeDraft.status === "sent"
                    ? "bg-emerald-500/20 text-emerald-600 dark:text-emerald-400 border border-emerald-500/30"
                    : "bg-cyan-500/20 text-cyan-600 dark:text-cyan-400 border border-cyan-500/30"
                }`}
              >
                Status: {activeDraft.status}
              </span>
            )}
          </div>
          <textarea
            rows={8}
            value={draftBody}
            onChange={(e) => setDraftBody(e.target.value)}
            placeholder={
              isGenerating
                ? "AI analyzing operational signals and crafting personalized value proposition..."
                : "Click 'Generate AI Outreach Draft' below to formulate a tailored cold email..."
            }
            className="w-full bg-slate-50 dark:bg-[#101622] text-xs sm:text-sm text-[var(--foreground)] leading-relaxed p-4 rounded-xl border border-slate-200 dark:border-white/15 focus:outline-none focus:border-cyan-500 font-mono placeholder:text-[var(--foreground-muted)]"
          />
        </div>

        {/* Key Selling Points Pill Chips */}
        {activeDraft?.key_points && activeDraft.key_points.length > 0 && (
          <div className="p-3 rounded-xl bg-cyan-500/10 border border-cyan-500/20 space-y-2">
            <span className="text-[11px] font-bold text-cyan-700 dark:text-cyan-400 flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5" />
              Strategic Angle &amp; Key Value Hooks:
            </span>
            <div className="flex flex-wrap gap-2">
              {activeDraft.key_points.map((pt, i) => (
                <span
                  key={i}
                  className="px-2.5 py-1 rounded-lg bg-cyan-100 dark:bg-cyan-900/40 text-cyan-800 dark:text-cyan-200 text-xs font-medium border border-cyan-400/30 flex items-center gap-1"
                >
                  <CheckCircle2 className="w-3 h-3 text-cyan-600 dark:text-cyan-400" />
                  {pt}
                </span>
              ))}
            </div>
          </div>
        )}

        {/* Action Buttons */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
          <ClayButton
            variant="primary"
            size="sm"
            onClick={handleGenerate}
            disabled={isGenerating}
          >
            {isGenerating ? (
              <>
                <RefreshCw className="w-4 h-4 animate-spin" />
                <span>Crafting Email...</span>
              </>
            ) : (
              <>
                <Sparkles className="w-4 h-4" />
                <span>{activeDraft ? "Regenerate AI Draft" : "Generate AI Outreach Draft"}</span>
              </>
            )}
          </ClayButton>

          {draftBody && (
            <div className="flex flex-wrap items-center gap-2">
              <ClayButton variant="ghost" size="sm" onClick={handleCopy}>
                {copied ? <Check className="w-4 h-4 text-emerald-500" /> : <Copy className="w-4 h-4" />}
                <span>{copied ? "Copied!" : "Copy"}</span>
              </ClayButton>

              <a
                href={mailtoLink}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold bg-slate-100 dark:bg-[#1E232B] hover:bg-slate-200 dark:hover:bg-[#2A313C] text-[var(--foreground)] border border-slate-200 dark:border-white/15 transition-all shadow-sm"
              >
                <Mail className="w-3.5 h-3.5 text-cyan-600 dark:text-cyan-400" />
                <span>Open in Mail</span>
              </a>

              <ClayButton
                variant="ghost"
                size="sm"
                onClick={handleSaveDraft}
                disabled={isSaving}
              >
                <Edit3 className="w-4 h-4" />
                <span>Save Changes</span>
              </ClayButton>

              {activeDraft?.status !== "sent" && (
                <ClayButton
                  variant="primary"
                  size="sm"
                  onClick={handleMarkAsSent}
                  disabled={isSaving}
                  className="bg-emerald-600 hover:bg-emerald-500 text-white"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  <span>Mark as Sent</span>
                </ClayButton>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Past Drafts History Timeline */}
      {pastDrafts.length > 1 && (
        <div className="pt-4 border-t border-slate-200 dark:border-white/10 space-y-3">
          <span className="text-xs font-extrabold text-[var(--foreground-muted)] uppercase tracking-wider flex items-center gap-1.5">
            <Clock className="w-3.5 h-3.5" />
            Previous Drafts for {companyName} ({pastDrafts.length})
          </span>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {pastDrafts.map((d) => (
              <button
                key={d.id}
                onClick={() => {
                  setActiveDraft(d);
                  setDraftSubject(d.subject);
                  setDraftBody(d.body);
                }}
                className={`text-left p-3 rounded-xl border transition-all text-xs space-y-1 ${
                  activeDraft?.id === d.id
                    ? "bg-cyan-500/10 border-cyan-500/40 text-[var(--foreground)]"
                    : "bg-slate-50 dark:bg-[#101622] border-slate-200 dark:border-white/10 hover:border-cyan-500/30 text-[var(--foreground-secondary)]"
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="font-bold truncate max-w-[200px] text-[var(--foreground)]">{d.subject}</span>
                  <span
                    className={`text-[9px] font-mono px-1.5 py-0.5 rounded ${
                      d.status === "sent" ? "bg-emerald-500/20 text-emerald-600 dark:text-emerald-300" : "bg-slate-200 dark:bg-slate-700 text-[var(--foreground-muted)]"
                    }`}
                  >
                    {d.status}
                  </span>
                </div>
                <p className="text-[11px] text-[var(--foreground-muted)] truncate">{d.body.slice(0, 70)}...</p>
              </button>
            ))}
          </div>
        </div>
      )}
    </GlassCard>
  );
}
