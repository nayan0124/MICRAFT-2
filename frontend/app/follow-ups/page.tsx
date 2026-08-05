"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ProtectedRoute } from "@/components/shell/ProtectedRoute";
import { GlassCard } from "@/components/ui/GlassCard";
import { ClayButton } from "@/components/ui/ClayButton";
import { MOCK_FOLLOW_UPS } from "@/lib/mockData";
import {
  CalendarCheck,
  List,
  Calendar,
  CheckCircle2,
  Clock,
  Building2,
  ChevronRight
} from "lucide-react";

export default function FollowUpsPage() {
  const [tasks, setTasks] = useState(MOCK_FOLLOW_UPS);
  const [viewMode, setViewMode] = useState<"list" | "calendar">("list");
  const [filterCategory, setFilterCategory] = useState<"all" | "overdue" | "upcoming" | "completed">("all");

  const handleComplete = (id: string) => {
    setTasks((prev) =>
      prev.map((t) => (t.id === id ? { ...t, status: "Completed" } : t))
    );
  };

  const filteredTasks = tasks.filter((t) => {
    if (filterCategory === "overdue") return t.status === "Overdue";
    if (filterCategory === "upcoming") return t.status === "Upcoming";
    if (filterCategory === "completed") return t.status === "Completed";
    return true;
  });

  return (
    <ProtectedRoute>
      <div className="space-y-6 max-w-5xl mx-auto">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-black text-[#04344C] dark:text-white tracking-tight flex items-center gap-2">
              <CalendarCheck className="w-7 h-7 text-[#04344C] dark:text-[#B0EDF9]" />
              Follow-ups & Sales Tasks
            </h1>
            <p className="text-xs text-[#0D4E67] dark:text-[#B0EDF9] mt-1 font-medium">
              Schedule, track, and complete follow-up tasks with high-scoring B2B prospects.
            </p>
          </div>

          <div className="flex items-center gap-2 p-1 rounded-xl bg-[#B0EDF9]/20 dark:bg-slate-900 border border-[#04344C]/15 dark:border-white/10">
            <button
              onClick={() => setViewMode("list")}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 ${
                viewMode === "list" ? "bg-[#04344C] text-white shadow-md" : "text-[#0D4E67] dark:text-slate-400 hover:text-[#04344C] dark:hover:text-white"
              }`}
            >
              <List className="w-4 h-4" />
              <span>List</span>
            </button>
            <button
              onClick={() => setViewMode("calendar")}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 ${
                viewMode === "calendar" ? "bg-[#04344C] text-white shadow-md" : "text-[#0D4E67] dark:text-slate-400 hover:text-[#04344C] dark:hover:text-white"
              }`}
            >
              <Calendar className="w-4 h-4" />
              <span>Calendar</span>
            </button>
          </div>
        </div>

        {/* Filter Pills */}
        <div className="flex items-center gap-2 border-b border-[#04344C]/15 dark:border-white/10 pb-3">
          {[
            { id: "all", label: "All Tasks" },
            { id: "overdue", label: "Overdue Alerts", count: tasks.filter((t) => t.status === "Overdue").length },
            { id: "upcoming", label: "Upcoming", count: tasks.filter((t) => t.status === "Upcoming").length },
            { id: "completed", label: "Completed", count: tasks.filter((t) => t.status === "Completed").length },
          ].map((cat) => (
            <button
              key={cat.id}
              onClick={() => setFilterCategory(cat.id as any)}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-extrabold transition-all flex items-center gap-2 ${
                filterCategory === cat.id
                  ? "bg-[#04344C] text-[#B0EDF9] border border-[#B0EDF9]/40"
                  : "text-[#0D4E67] dark:text-slate-400 hover:text-[#04344C] dark:hover:text-slate-200"
              }`}
            >
              <span>{cat.label}</span>
              {cat.count !== undefined && (
                <span className="px-1.5 py-0.2 rounded-md bg-[#B0EDF9]/30 dark:bg-slate-800 text-[#04344C] dark:text-white text-[10px] font-bold">
                  {cat.count}
                </span>
              )}
            </button>
          ))}
        </div>

        {/* Content View */}
        {viewMode === "list" ? (
          <div className="space-y-4">
            {filteredTasks.map((item) => (
              <GlassCard
                key={item.id}
                className={`p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 border ${
                  item.status === "Overdue"
                    ? "border-rose-500/40 bg-rose-500/10"
                    : item.status === "Completed"
                    ? "border-emerald-500/30 bg-emerald-500/10 opacity-75"
                    : "border-[#04344C]/15 dark:border-white/10"
                }`}
              >
                <div className="space-y-2">
                  <div className="flex items-center gap-3">
                    <span
                      className={`px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider ${
                        item.status === "Overdue"
                          ? "bg-rose-500/20 text-rose-700 dark:text-rose-300 border border-rose-500/40"
                          : item.status === "Completed"
                          ? "bg-emerald-500/20 text-emerald-700 dark:text-emerald-300 border border-emerald-500/40"
                          : "bg-[#04344C]/20 text-[#04344C] dark:text-[#B0EDF9] border border-[#04344C]/30"
                      }`}
                    >
                      {item.status}
                    </span>
                    <Link
                      href={`/lead/${item.leadId}`}
                      className="text-sm font-extrabold text-[#04344C] dark:text-white hover:text-[#0A5B82] dark:hover:text-[#B0EDF9] transition-colors flex items-center gap-1"
                    >
                      <Building2 className="w-3.5 h-3.5 text-[#04344C] dark:text-[#B0EDF9]" />
                      {item.companyName}
                    </Link>
                  </div>

                  <p className="text-xs text-[#04344C] dark:text-slate-200 font-extrabold">{item.task}</p>
                  <div className="text-[11px] text-[#0D4E67] dark:text-slate-400 font-bold flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5 text-[#04344C] dark:text-[#B0EDF9]" />
                    <span>Due: {item.dueDate}</span>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  {item.status !== "Completed" && (
                    <ClayButton
                      variant="primary"
                      size="sm"
                      onClick={() => handleComplete(item.id)}
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>Complete</span>
                    </ClayButton>
                  )}
                  <Link href={`/lead/${item.leadId}`}>
                    <ClayButton variant="glass" size="sm">
                      <span>Open Record</span>
                      <ChevronRight className="w-3.5 h-3.5" />
                    </ClayButton>
                  </Link>
                </div>
              </GlassCard>
            ))}
          </div>
        ) : (
          /* Calendar View Placeholder */
          <GlassCard className="p-8 text-center space-y-4">
            <Calendar className="w-12 h-12 text-[#04344C] dark:text-[#B0EDF9] mx-auto" />
            <h3 className="text-lg font-bold text-[#04344C] dark:text-white">Interactive Calendar Integration</h3>
            <p className="text-xs text-[#0D4E67] dark:text-slate-400 max-w-md mx-auto font-medium">
              Calendar grid syncs tasks with Google Calendar / Outlook. Select any date to inspect scheduled follow-ups.
            </p>
          </GlassCard>
        )}
      </div>
    </ProtectedRoute>
  );
}
