"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ProtectedRoute } from "@/components/shell/ProtectedRoute";
import { GlassCard } from "@/components/ui/GlassCard";
import { ClayButton } from "@/components/ui/ClayButton";
import { AnimatedSearchBar } from "@/components/ui/AnimatedSearchBar";
import { motion } from "framer-motion";
import {
  CalendarCheck,
  List,
  Calendar,
  CheckCircle2,
  Clock,
  Building2,
  ChevronRight
} from "lucide-react";
import { MOCK_FOLLOW_UPS } from "@/lib/mockData";
import { api } from "@/lib/api";
import { useFollowUpTasks, useCompleteFollowUp } from "@/hooks/useUnifiedLeads";

export default function FollowUpsPage() {
  const [viewMode, setViewMode] = useState<"list" | "calendar">("list");
  const [filterCategory, setFilterCategory] = useState<"all" | "overdue" | "upcoming" | "completed">("all");
  const [searchQuery, setSearchQuery] = useState("");

  const { data, isLoading } = useFollowUpTasks(filterCategory.toUpperCase());
  const completeTaskMutation = useCompleteFollowUp();

  const tasks: any[] = (data as any)?.tasks || (Array.isArray(data) ? data : []) || MOCK_FOLLOW_UPS;

  const handleComplete = async (id: number) => {
    try {
      await completeTaskMutation.mutateAsync(id);
    } catch (err) {
      console.error("Failed to complete task:", err);
    }
  };

  const filteredTasks = tasks.filter((t) => {
    const name = t.company_name || t.companyName || "";
    const desc = t.description || t.task || "";
    const matchesSearch =
      searchQuery === "" ||
      name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      desc.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesSearch;
  });

  return (
    <ProtectedRoute>
      <div className="space-y-8 max-w-5xl mx-auto px-6 py-8">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-sans text-[#8B949E] bg-[#161A22] border border-white/10">
              <CalendarCheck className="w-3.5 h-3.5 text-[#FF7B72]" />
              <span>Pipeline Cadence</span>
            </div>
            <h1 className="font-serif text-4xl sm:text-5xl font-normal tracking-tight text-white">
              Follow-ups & Sales Tasks
            </h1>
            <p className="font-sans text-sm text-[#8B949E]">
              Schedule, track, and complete follow-up tasks with high-scoring B2B prospects.
            </p>
          </div>

          <div className="flex items-center gap-2 p-1.5 rounded-full bg-[#161A22] border border-white/12">
            <button
              onClick={() => setViewMode("list")}
              className={`px-3 py-1 rounded-full text-xs font-sans flex items-center gap-1.5 cursor-pointer transition-colors ${
                viewMode === "list"
                  ? "bg-[#FF7B72] text-white font-bold"
                  : "text-[#8B949E] hover:text-white"
              }`}
            >
              <List className="w-3.5 h-3.5" />
              <span>List</span>
            </button>
            <button
              onClick={() => setViewMode("calendar")}
              className={`px-3 py-1 rounded-full text-xs font-sans flex items-center gap-1.5 cursor-pointer transition-colors ${
                viewMode === "calendar"
                  ? "bg-[#FF7B72] text-white font-bold"
                  : "text-[#8B949E] hover:text-white"
              }`}
            >
              <Calendar className="w-3.5 h-3.5" />
              <span>Calendar</span>
            </button>
          </div>
        </div>

        {/* Animated Search Bar & Filter Chips */}
        <GlassCard variant="neutral" interactive={false} className="p-6 space-y-4">
          <AnimatedSearchBar
            value={searchQuery}
            onChange={setSearchQuery}
            placeholder="Search follow-up tasks or company names..."
            resultCount={filteredTasks.length}
          />

          <div className="flex items-center gap-2 overflow-x-auto pb-1 pt-2 border-t border-white/12">
            {[
              { id: "all", label: "All Tasks" },
              { id: "overdue", label: "Overdue Alerts", count: tasks.filter((t) => t.status === "Overdue").length },
              { id: "upcoming", label: "Upcoming", count: tasks.filter((t) => t.status === "Upcoming").length },
              { id: "completed", label: "Completed", count: tasks.filter((t) => t.status === "Completed").length },
            ].map((cat) => (
              <button
                key={cat.id}
                onClick={() => setFilterCategory(cat.id as any)}
                className={`px-3 py-1 rounded-full text-xs font-sans flex items-center gap-1.5 cursor-pointer transition-colors ${
                  filterCategory === cat.id
                    ? "bg-[#FF7B72] text-white font-bold"
                    : "bg-[#161A22] text-[#8B949E] border border-white/10 hover:text-white hover:bg-[#1E232B]"
                }`}
              >
                <span>{cat.label}</span>
                {cat.count !== undefined && (
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-sans bg-[#1E232B] text-white">
                    {cat.count}
                  </span>
                )}
              </button>
            ))}
          </div>
        </GlassCard>

        {/* Content View */}
        {viewMode === "list" ? (
          <div className="space-y-4">
            {filteredTasks.map((item) => (
              <GlassCard
                key={item.id}
                variant="neutral"
                interactive
                className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div className="space-y-2">
                  <div className="flex items-center gap-3 font-sans">
                    <span
                      className={`px-2.5 py-0.5 rounded-full text-[10px] uppercase font-medium ${
                        item.status === "Overdue"
                          ? "bg-[#3a221a] text-[#FFAAAB] border border-[#FFAAAB]/30"
                          : item.status === "Completed"
                          ? "bg-[#161A22] text-[#8B949E] border border-white/10"
                          : "bg-[#1E232B] text-white border border-white/12"
                      }`}
                    >
                      {item.status}
                    </span>
                    <Link
                      href={`/lead/${item.leadId}`}
                      className="text-sm font-medium hover:underline flex items-center gap-1 text-[#17191c] dark:text-white"
                    >
                      <Building2 className="w-3.5 h-3.5 text-[#5d2a1a]" />
                      {item.companyName}
                    </Link>
                  </div>

                  <p className="text-xs font-sans text-[#17191c] dark:text-white">{item.task}</p>
                  <div className="text-[11px] font-sans flex items-center gap-1.5 text-[#777b86]">
                    <Clock className="w-3.5 h-3.5" />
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
                    <ClayButton variant="ghost" size="sm">
                      <span>Open Record →</span>
                    </ClayButton>
                  </Link>
                </div>
              </GlassCard>
            ))}
          </div>
        ) : (
          <GlassCard variant="neutral" interactive={false} className="p-8 text-center space-y-4">
            <Calendar className="w-12 h-12 mx-auto text-[#777b86]" />
            <h3 className="font-serif text-lg font-normal text-[#17191c] dark:text-white">
              Interactive Calendar Integration
            </h3>
            <p className="font-sans text-xs text-[#777b86] max-w-md mx-auto">
              Calendar grid syncs tasks with Google Calendar / Outlook. Select any date to inspect scheduled follow-ups.
            </p>
          </GlassCard>
        )}
      </div>
    </ProtectedRoute>
  );
}
