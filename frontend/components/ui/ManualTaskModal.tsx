"use client";

import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { GlassCard } from "@/components/ui/GlassCard";
import { ClayButton } from "@/components/ui/ClayButton";
import { useAuth } from "@/lib/AuthContext";
import { api } from "@/lib/api";
import { X, Calendar, Building2, AlertCircle, Sparkles, Check } from "lucide-react";

interface ManualTaskModalProps {
  isOpen: boolean;
  onClose: () => void;
  onTaskCreated: () => void;
}

export function ManualTaskModal({ isOpen, onClose, onTaskCreated }: ManualTaskModalProps) {
  const { user } = useAuth();
  const [companies, setCompanies] = useState<Array<{ id: number; name: string }>>([]);
  const [selectedCompanyId, setSelectedCompanyId] = useState<number | "">("");
  const [searchCompany, setSearchCompany] = useState("");
  const [description, setDescription] = useState("");
  const [dueDate, setDueDate] = useState(() => {
    const d = new Date();
    d.setDate(d.getDate() + 1);
    d.setHours(10, 0, 0, 0);
    return d.toISOString().slice(0, 16); // YYYY-MM-DDTHH:mm
  });
  const [priority, setPriority] = useState<"HIGH" | "MEDIUM" | "LOW">("MEDIUM");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    api.getCompanies({ limit: "100" })
      .then((res: any) => {
        const list = Array.isArray(res) ? res : res.companies || [];
        setCompanies(list.map((c: any) => ({ id: c.id, name: c.name })));
        if (list.length > 0 && selectedCompanyId === "") {
          setSelectedCompanyId(list[0].id);
        }
      })
      .catch((err) => console.error("Failed to load companies for modal:", err));
  }, [isOpen]);

  const filteredCompanies = companies.filter((c) =>
    c.name.toLowerCase().includes(searchCompany.toLowerCase())
  );

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedCompanyId) {
      setError("Please select a target company.");
      return;
    }
    if (!description.trim()) {
      setError("Please provide a task description.");
      return;
    }

    setIsSubmitting(true);
    setError(null);

    try {
      await api.createFollowUpTask({
        company_id: Number(selectedCompanyId),
        description: description.trim(),
        due_date: new Date(dueDate).toISOString(),
        priority: priority,
        assigned_to: user?.full_name || user?.email || "Sales Owner",
        assigned_to_user_id: user?.id,
      } as any);

      onTaskCreated();
      onClose();
      setDescription("");
    } catch (err: any) {
      setError(err?.message || err?.detail || "Failed to create follow-up task.");
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
        {/* Backdrop */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 bg-black/60 backdrop-blur-md"
        />

        {/* Modal Window */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 16 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 16 }}
          transition={{ duration: 0.25, ease: [0.23, 1, 0.32, 1] }}
          className="relative w-full max-w-lg z-10"
        >
          <GlassCard variant="neutral" interactive={false} className="p-6 sm:p-8 space-y-6 shadow-2xl border-white/15">
            {/* Header */}
            <div className="flex items-center justify-between">
              <div className="space-y-1">
                <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-sans text-cyan-400 bg-cyan-500/10 border border-cyan-500/20">
                  <Sparkles className="w-3 h-3" />
                  <span>Manual Pipeline Task</span>
                </div>
                <h2 className="font-serif text-2xl font-semibold text-[var(--foreground)]">
                  Add Follow-up Task
                </h2>
              </div>
              <button
                onClick={onClose}
                className="p-1.5 rounded-full text-[var(--foreground-muted)] hover:text-[var(--foreground)] hover:bg-white/10 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {error && (
              <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-400 text-xs font-sans flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            {/* Form */}
            <form onSubmit={handleSubmit} className="space-y-4 font-sans text-xs">
              {/* Company Selection */}
              <div className="space-y-1.5">
                <label className="text-[var(--foreground-muted)] font-medium uppercase tracking-wider text-[10px]">
                  Target Prospect Company
                </label>
                <div className="relative">
                  <select
                    value={selectedCompanyId}
                    onChange={(e) => setSelectedCompanyId(Number(e.target.value))}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-white/[0.04] dark:bg-[#161B22] border border-white/10 text-[var(--foreground)] text-xs focus:outline-none focus:border-cyan-500 transition-colors"
                  >
                    <option value="" disabled>Select a company...</option>
                    {filteredCompanies.map((c) => (
                      <option key={c.id} value={c.id} className="bg-[#161B22] text-white">
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Task Description */}
              <div className="space-y-1.5">
                <label className="text-[var(--foreground-muted)] font-medium uppercase tracking-wider text-[10px]">
                  Task Action & Agenda
                </label>
                <textarea
                  rows={3}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="e.g. Schedule 30-min technical demo with VP of Operations to review MES shop-floor automation..."
                  className="w-full px-3.5 py-2.5 rounded-xl bg-white/[0.04] dark:bg-[#161B22] border border-white/10 text-[var(--foreground)] text-xs placeholder:text-[var(--foreground-muted)]/50 focus:outline-none focus:border-cyan-500 transition-colors resize-none leading-relaxed"
                />
              </div>

              {/* Due Date & Priority Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-[var(--foreground-muted)] font-medium uppercase tracking-wider text-[10px]">
                    Due Date & Time
                  </label>
                  <input
                    type="datetime-local"
                    value={dueDate}
                    onChange={(e) => setDueDate(e.target.value)}
                    className="w-full px-3.5 py-2 rounded-xl bg-white/[0.04] dark:bg-[#161B22] border border-white/10 text-[var(--foreground)] text-xs focus:outline-none focus:border-cyan-500 transition-colors"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-[var(--foreground-muted)] font-medium uppercase tracking-wider text-[10px]">
                    Priority Level
                  </label>
                  <div className="grid grid-cols-3 gap-1.5">
                    {(["LOW", "MEDIUM", "HIGH"] as const).map((p) => (
                      <button
                        key={p}
                        type="button"
                        onClick={() => setPriority(p)}
                        className={`py-2 rounded-xl text-center text-xs font-bold transition-all ${
                          priority === p
                            ? p === "HIGH"
                              ? "bg-rose-500/20 text-rose-300 border border-rose-500/40"
                              : p === "MEDIUM"
                              ? "bg-cyan-500/20 text-cyan-300 border border-cyan-500/40"
                              : "bg-emerald-500/20 text-emerald-300 border border-emerald-500/40"
                            : "bg-white/[0.03] text-[var(--foreground-muted)] border border-white/5 hover:bg-white/[0.07]"
                        }`}
                      >
                        {p}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex items-center justify-end gap-3 pt-4 border-t border-white/10">
                <ClayButton variant="ghost" size="md" onClick={onClose} type="button">
                  Cancel
                </ClayButton>
                <ClayButton variant="primary" size="md" disabled={isSubmitting}>
                  <Check className="w-4 h-4" />
                  <span>{isSubmitting ? "Creating..." : "Save Follow-up"}</span>
                </ClayButton>
              </div>
            </form>
          </GlassCard>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
