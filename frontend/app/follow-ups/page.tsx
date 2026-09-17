"use client";

import React, { useState, useMemo } from "react";
import Link from "next/link";
import { ProtectedRoute } from "@/components/shell/ProtectedRoute";
import { GlassCard } from "@/components/ui/GlassCard";
import { ClayButton } from "@/components/ui/ClayButton";
import { AnimatedSearchBar } from "@/components/ui/AnimatedSearchBar";
import { FollowUpTaskCard, TaskItem } from "@/components/ui/FollowUpTaskCard";
import { ManualTaskModal } from "@/components/ui/ManualTaskModal";
import { EmptyState } from "@/components/ui/EmptyState";
import { SkeletonLoader } from "@/components/ui/SkeletonLoader";
import { useFollowUpTasks, useCompleteFollowUp } from "@/hooks/useUnifiedLeads";
import { motion, AnimatePresence } from "framer-motion";
import {
  CalendarCheck,
  List,
  Calendar as CalendarIcon,
  Plus,
  AlertTriangle,
  Clock,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Filter,
  Sparkles
} from "lucide-react";

type FilterTab = "all" | "overdue" | "upcoming" | "completed";

export default function FollowUpsPage() {
  const [viewMode, setViewMode] = useState<"list" | "calendar">("list");
  const [filterCategory, setFilterCategory] = useState<FilterTab>("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [selectedCalendarDate, setSelectedCalendarDate] = useState<Date>(new Date());
  const [calendarViewMonth, setCalendarViewMonth] = useState<Date>(new Date());

  // Fetch tasks from API
  const { data, isLoading, refetch } = useFollowUpTasks("ALL");
  const completeTaskMutation = useCompleteFollowUp();

  // Normalize raw API payload
  const rawTasks: TaskItem[] = useMemo(() => {
    if (!data) return [];
    if (Array.isArray(data)) return data;
    if ((data as any)?.tasks && Array.isArray((data as any).tasks)) return (data as any).tasks;
    return [];
  }, [data]);

  // Compute status counts across all tasks
  const counts = useMemo(() => {
    const now = new Date();
    let overdue = 0;
    let upcoming = 0;
    let completed = 0;

    rawTasks.forEach((t) => {
      const st = (t.status || "OPEN").toUpperCase();
      if (st === "COMPLETED") {
        completed++;
      } else {
        const isPastDue = t.due_date ? new Date(t.due_date).getTime() < now.getTime() : false;
        if (st === "OVERDUE" || isPastDue) {
          overdue++;
        } else {
          upcoming++;
        }
      }
    });

    return {
      all: rawTasks.length,
      overdue,
      upcoming,
      completed,
    };
  }, [rawTasks]);

  // Handle task completion
  const handleComplete = async (taskId: number) => {
    try {
      await completeTaskMutation.mutateAsync(taskId);
    } catch (err) {
      console.error("Failed to complete task:", err);
    }
  };

  // Filter tasks based on selected tab and search term
  const filteredTasks = useMemo(() => {
    const now = new Date();
    return rawTasks.filter((t) => {
      const st = (t.status || "OPEN").toUpperCase();
      const isPastDue = t.due_date ? new Date(t.due_date).getTime() < now.getTime() : false;
      const isOverdue = st !== "COMPLETED" && (st === "OVERDUE" || isPastDue);
      const isUpcoming = st !== "COMPLETED" && !isOverdue;
      const isCompleted = st === "COMPLETED";

      // Tab filtering
      if (filterCategory === "overdue" && !isOverdue) return false;
      if (filterCategory === "upcoming" && !isUpcoming) return false;
      if (filterCategory === "completed" && !isCompleted) return false;

      // Search filtering
      if (searchQuery.trim() !== "") {
        const q = searchQuery.toLowerCase();
        const compName = (t.company_name || "").toLowerCase();
        const desc = (t.description || "").toLowerCase();
        const assignee = (t.assigned_to || "").toLowerCase();
        return compName.includes(q) || desc.includes(q) || assignee.includes(q);
      }

      return true;
    });
  }, [rawTasks, filterCategory, searchQuery]);

  // Group tasks for "all" view
  const groupedTasks = useMemo(() => {
    if (filterCategory !== "all" || searchQuery.trim() !== "") {
      return null;
    }

    const now = new Date();
    const todayStr = now.toISOString().slice(0, 10);
    const endOfWeek = new Date(now);
    endOfWeek.setDate(now.getDate() + (7 - now.getDay()));

    const overdue: TaskItem[] = [];
    const today: TaskItem[] = [];
    const thisWeek: TaskItem[] = [];
    const upcoming: TaskItem[] = [];
    const completed: TaskItem[] = [];

    filteredTasks.forEach((t) => {
      const st = (t.status || "OPEN").toUpperCase();
      if (st === "COMPLETED") {
        completed.push(t);
        return;
      }

      if (!t.due_date) {
        upcoming.push(t);
        return;
      }

      const dueDate = new Date(t.due_date);
      const dueDateStr = t.due_date.slice(0, 10);

      if (dueDate.getTime() < now.getTime() && dueDateStr !== todayStr) {
        overdue.push(t);
      } else if (dueDateStr === todayStr) {
        today.push(t);
      } else if (dueDate <= endOfWeek) {
        thisWeek.push(t);
      } else {
        upcoming.push(t);
      }
    });

    return { overdue, today, thisWeek, upcoming, completed };
  }, [filteredTasks, filterCategory, searchQuery]);

  // Calendar Helpers
  const calendarDays = useMemo(() => {
    const year = calendarViewMonth.getFullYear();
    const month = calendarViewMonth.getMonth();

    const firstDayIndex = new Date(year, month, 1).getDay();
    const totalDaysInMonth = new Date(year, month + 1, 0).getDate();
    const prevMonthDays = new Date(year, month, 0).getDate();

    const days: Array<{ date: Date; isCurrentMonth: boolean; tasks: TaskItem[] }> = [];

    // Previous month padding
    for (let i = firstDayIndex - 1; i >= 0; i--) {
      const d = new Date(year, month - 1, prevMonthDays - i);
      const dateStr = d.toISOString().slice(0, 10);
      const dayTasks = rawTasks.filter((t) => t.due_date && t.due_date.slice(0, 10) === dateStr);
      days.push({ date: d, isCurrentMonth: false, tasks: dayTasks });
    }

    // Current month days
    for (let i = 1; i <= totalDaysInMonth; i++) {
      const d = new Date(year, month, i);
      const dateStr = d.toISOString().slice(0, 10);
      const dayTasks = rawTasks.filter((t) => t.due_date && t.due_date.slice(0, 10) === dateStr);
      days.push({ date: d, isCurrentMonth: true, tasks: dayTasks });
    }

    // Next month padding to fill 35 or 42 grid cells
    const remaining = (7 - (days.length % 7)) % 7;
    for (let i = 1; i <= remaining; i++) {
      const d = new Date(year, month + 1, i);
      const dateStr = d.toISOString().slice(0, 10);
      const dayTasks = rawTasks.filter((t) => t.due_date && t.due_date.slice(0, 10) === dateStr);
      days.push({ date: d, isCurrentMonth: false, tasks: dayTasks });
    }

    return days;
  }, [calendarViewMonth, rawTasks]);

  // Selected calendar day tasks
  const selectedDateTasks = useMemo(() => {
    const selStr = selectedCalendarDate.toISOString().slice(0, 10);
    return rawTasks.filter((t) => t.due_date && t.due_date.slice(0, 10) === selStr);
  }, [selectedCalendarDate, rawTasks]);

  return (
    <ProtectedRoute>
      <div className="space-y-8 max-w-5xl mx-auto px-4 sm:px-6 py-8">
        {/* ── HEADER ── */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-sans text-cyan-400 bg-cyan-500/10 border border-cyan-500/20">
              <CalendarCheck className="w-3.5 h-3.5" />
              <span>Pipeline Cadence</span>
            </div>
            <h1 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-normal tracking-tight text-[var(--foreground)]">
              Follow-ups & Sales Tasks
            </h1>
            <p className="font-sans text-sm text-[var(--foreground-muted)] max-w-xl">
              Schedule, track, and complete follow-up tasks with high-scoring B2B prospects.
            </p>
          </div>

          {/* Top Actions: Add Task & View Mode Switcher */}
          <div className="flex items-center gap-3 shrink-0">
            <ClayButton variant="primary" size="md" onClick={() => setIsAddModalOpen(true)}>
              <Plus className="w-4 h-4" />
              <span>Add Task</span>
            </ClayButton>

            <div className="flex items-center p-1 rounded-full bg-white/[0.04] dark:bg-[#161B22] border border-white/10">
              <button
                onClick={() => setViewMode("list")}
                className={`relative px-3.5 py-1.5 rounded-full text-xs font-sans font-medium flex items-center gap-1.5 transition-colors cursor-pointer ${
                  viewMode === "list" ? "text-white" : "text-[var(--foreground-muted)] hover:text-white"
                }`}
              >
                {viewMode === "list" && (
                  <motion.div
                    layoutId="viewModeTab"
                    className="absolute inset-0 bg-gradient-to-r from-cyan-500 to-teal-500 rounded-full shadow-md shadow-cyan-500/20"
                    transition={{ type: "spring", bounce: 0.2, duration: 0.4 }}
                  />
                )}
                <List className="w-3.5 h-3.5 relative z-10" />
                <span className="relative z-10">List</span>
              </button>

              <button
                onClick={() => setViewMode("calendar")}
                className={`relative px-3.5 py-1.5 rounded-full text-xs font-sans font-medium flex items-center gap-1.5 transition-colors cursor-pointer ${
                  viewMode === "calendar" ? "text-white" : "text-[var(--foreground-muted)] hover:text-white"
                }`}
              >
                {viewMode === "calendar" && (
                  <motion.div
                    layoutId="viewModeTab"
                    className="absolute inset-0 bg-gradient-to-r from-cyan-500 to-teal-500 rounded-full shadow-md shadow-cyan-500/20"
                    transition={{ type: "spring", bounce: 0.2, duration: 0.4 }}
                  />
                )}
                <CalendarIcon className="w-3.5 h-3.5 relative z-10" />
                <span className="relative z-10">Calendar</span>
              </button>
            </div>
          </div>
        </div>

        {/* ── SEARCH & SLIDING FILTER TABS ── */}
        <GlassCard variant="neutral" interactive={false} className="p-6 space-y-4">
          <AnimatedSearchBar
            value={searchQuery}
            onChange={setSearchQuery}
            placeholder="Search tasks by company name, agenda, or assignee..."
            resultCount={filteredTasks.length}
          />

          {/* Sliding Filter Tabs */}
          <div className="flex items-center gap-2 overflow-x-auto pb-1 pt-2 border-t border-[var(--border-subtle)]">
            {[
              { id: "all", label: "All Tasks", count: counts.all, color: "text-[var(--foreground)]" },
              { id: "overdue", label: "Overdue Alerts", count: counts.overdue, color: "text-rose-400" },
              { id: "upcoming", label: "Upcoming", count: counts.upcoming, color: "text-cyan-400" },
              { id: "completed", label: "Completed", count: counts.completed, color: "text-emerald-400" },
            ].map((cat) => {
              const isActive = filterCategory === cat.id;
              return (
                <button
                  key={cat.id}
                  onClick={() => setFilterCategory(cat.id as FilterTab)}
                  className={`relative px-4 py-1.5 rounded-full text-xs font-sans flex items-center gap-2 cursor-pointer transition-colors ${
                    isActive ? "text-white font-bold" : "text-[var(--foreground-muted)] hover:text-white"
                  }`}
                >
                  {isActive && (
                    <motion.div
                      layoutId="followUpFilterTab"
                      className="absolute inset-0 bg-white/10 dark:bg-white/[0.08] border border-white/20 rounded-full shadow-sm"
                      transition={{ type: "spring", bounce: 0.2, duration: 0.35 }}
                    />
                  )}
                  <span className="relative z-10">{cat.label}</span>
                  <span className={`relative z-10 px-2 py-0.5 rounded-full text-[10px] font-bold ${
                    cat.id === "overdue" && cat.count > 0
                      ? "bg-rose-500/20 text-rose-300 border border-rose-500/30"
                      : cat.id === "upcoming" && cat.count > 0
                      ? "bg-cyan-500/20 text-cyan-300 border border-cyan-500/30"
                      : "bg-white/10 text-[var(--foreground-muted)]"
                  }`}>
                    {cat.count}
                  </span>
                </button>
              );
            })}
          </div>
        </GlassCard>

        {/* ── CONTENT VIEW (LIST OR CALENDAR) ── */}
        {isLoading ? (
          <div className="space-y-4">
            <SkeletonLoader type="card" count={4} />
          </div>
        ) : viewMode === "list" ? (
          /* ── LIST VIEW ── */
          <div className="space-y-6">
            {filteredTasks.length === 0 ? (
              <EmptyState
                icon={<CalendarCheck className="w-12 h-12 text-[var(--foreground-muted)]" />}
                title={searchQuery ? `No tasks match "${searchQuery}"` : "No follow-up tasks found"}
                description={
                  searchQuery
                    ? "Try adjusting your search query or clear the filter."
                    : "Tasks are created automatically when moving leads through the pipeline, or you can add one manually."
                }
                action={
                  <ClayButton variant="primary" size="md" onClick={() => setIsAddModalOpen(true)}>
                    <Plus className="w-4 h-4" />
                    <span>Add Follow-up Task</span>
                  </ClayButton>
                }
              />
            ) : groupedTasks ? (
              /* ── GROUPED ALL VIEW ── */
              <div className="space-y-8">
                {/* 1. Overdue Group (Top Priority) */}
                {groupedTasks.overdue.length > 0 && (
                  <div className="space-y-3">
                    <div className="flex items-center gap-2 text-xs font-sans font-bold uppercase tracking-wider text-rose-400">
                      <AlertTriangle className="w-4 h-4" />
                      <span>Overdue Tasks ({groupedTasks.overdue.length})</span>
                    </div>
                    <div className="space-y-3">
                      {groupedTasks.overdue.map((task, idx) => (
                        <FollowUpTaskCard
                          key={task.id}
                          task={task}
                          index={idx}
                          onComplete={handleComplete}
                          isCompleting={completeTaskMutation.isPending}
                        />
                      ))}
                    </div>
                  </div>
                )}

                {/* 2. Today Group */}
                {groupedTasks.today.length > 0 && (
                  <div className="space-y-3">
                    <div className="flex items-center gap-2 text-xs font-sans font-bold uppercase tracking-wider text-cyan-400">
                      <Clock className="w-4 h-4" />
                      <span>Due Today ({groupedTasks.today.length})</span>
                    </div>
                    <div className="space-y-3">
                      {groupedTasks.today.map((task, idx) => (
                        <FollowUpTaskCard
                          key={task.id}
                          task={task}
                          index={idx}
                          onComplete={handleComplete}
                          isCompleting={completeTaskMutation.isPending}
                        />
                      ))}
                    </div>
                  </div>
                )}

                {/* 3. This Week Group */}
                {groupedTasks.thisWeek.length > 0 && (
                  <div className="space-y-3">
                    <div className="flex items-center gap-2 text-xs font-sans font-bold uppercase tracking-wider text-[var(--foreground)]">
                      <CalendarIcon className="w-4 h-4 text-cyan-500" />
                      <span>Due This Week ({groupedTasks.thisWeek.length})</span>
                    </div>
                    <div className="space-y-3">
                      {groupedTasks.thisWeek.map((task, idx) => (
                        <FollowUpTaskCard
                          key={task.id}
                          task={task}
                          index={idx}
                          onComplete={handleComplete}
                          isCompleting={completeTaskMutation.isPending}
                        />
                      ))}
                    </div>
                  </div>
                )}

                {/* 4. Upcoming Group */}
                {groupedTasks.upcoming.length > 0 && (
                  <div className="space-y-3">
                    <div className="flex items-center gap-2 text-xs font-sans font-bold uppercase tracking-wider text-[var(--foreground-muted)]">
                      <CalendarCheck className="w-4 h-4" />
                      <span>Later ({groupedTasks.upcoming.length})</span>
                    </div>
                    <div className="space-y-3">
                      {groupedTasks.upcoming.map((task, idx) => (
                        <FollowUpTaskCard
                          key={task.id}
                          task={task}
                          index={idx}
                          onComplete={handleComplete}
                          isCompleting={completeTaskMutation.isPending}
                        />
                      ))}
                    </div>
                  </div>
                )}

                {/* 5. Completed Group */}
                {groupedTasks.completed.length > 0 && (
                  <div className="space-y-3 opacity-80">
                    <div className="flex items-center gap-2 text-xs font-sans font-bold uppercase tracking-wider text-emerald-400">
                      <CheckCircle2 className="w-4 h-4" />
                      <span>Completed ({groupedTasks.completed.length})</span>
                    </div>
                    <div className="space-y-3">
                      {groupedTasks.completed.map((task, idx) => (
                        <FollowUpTaskCard
                          key={task.id}
                          task={task}
                          index={idx}
                          onComplete={handleComplete}
                          isCompleting={completeTaskMutation.isPending}
                        />
                      ))}
                    </div>
                  </div>
                )}
              </div>
            ) : (
              /* ── FLAT FILTERED LIST ── */
              <div className="space-y-3">
                {filteredTasks.map((task, idx) => (
                  <FollowUpTaskCard
                    key={task.id}
                    task={task}
                    index={idx}
                    onComplete={handleComplete}
                    isCompleting={completeTaskMutation.isPending}
                  />
                ))}
              </div>
            )}
          </div>
        ) : (
          /* ── CALENDAR VIEW ── */
          <div className="space-y-6">
            <GlassCard variant="neutral" interactive={false} className="p-6 sm:p-8 space-y-6">
              {/* Calendar Controls */}
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <h2 className="font-serif text-2xl font-medium text-[var(--foreground)]">
                    {calendarViewMonth.toLocaleDateString("en-US", { month: "long", year: "numeric" })}
                  </h2>
                  <button
                    onClick={() => {
                      const today = new Date();
                      setCalendarViewMonth(today);
                      setSelectedCalendarDate(today);
                    }}
                    className="px-2.5 py-1 rounded-full text-xs font-sans font-semibold bg-white/5 hover:bg-white/10 text-cyan-400 border border-white/10 transition-colors"
                  >
                    Today
                  </button>
                </div>

                <div className="flex items-center gap-1.5">
                  <button
                    onClick={() => {
                      const prev = new Date(calendarViewMonth);
                      prev.setMonth(prev.getMonth() - 1);
                      setCalendarViewMonth(prev);
                    }}
                    className="p-2 rounded-xl bg-white/5 hover:bg-white/10 text-[var(--foreground)] transition-colors cursor-pointer"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => {
                      const next = new Date(calendarViewMonth);
                      next.setMonth(next.getMonth() + 1);
                      setCalendarViewMonth(next);
                    }}
                    className="p-2 rounded-xl bg-white/5 hover:bg-white/10 text-[var(--foreground)] transition-colors cursor-pointer"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Day of Week Headers */}
              <div className="grid grid-cols-7 text-center text-xs font-sans font-medium text-[var(--foreground-muted)] uppercase tracking-wider pb-2 border-b border-white/10">
                {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((day) => (
                  <div key={day}>{day}</div>
                ))}
              </div>

              {/* Calendar Month Grid */}
              <div className="grid grid-cols-7 gap-2 sm:gap-3">
                {calendarDays.map((dayItem, index) => {
                  const isSelected =
                    dayItem.date.toISOString().slice(0, 10) === selectedCalendarDate.toISOString().slice(0, 10);
                  const isToday =
                    dayItem.date.toISOString().slice(0, 10) === new Date().toISOString().slice(0, 10);
                  const hasTasks = dayItem.tasks.length > 0;
                  const hasOverdue = dayItem.tasks.some(
                    (t) => (t.status || "").toUpperCase() === "OVERDUE"
                  );

                  return (
                    <button
                      key={index}
                      onClick={() => setSelectedCalendarDate(dayItem.date)}
                      className={`min-h-[70px] sm:min-h-[90px] p-2 rounded-2xl flex flex-col justify-between text-left transition-all cursor-pointer ${
                        isSelected
                          ? "bg-cyan-500/15 border-2 border-cyan-400 shadow-md shadow-cyan-500/10"
                          : isToday
                          ? "bg-white/[0.06] border border-cyan-500/40"
                          : dayItem.isCurrentMonth
                          ? "bg-white/[0.02] border border-white/[0.06] hover:bg-white/[0.05]"
                          : "bg-transparent border border-transparent opacity-30 hover:opacity-50"
                      }`}
                    >
                      <div className="flex items-center justify-between w-full">
                        <span
                          className={`text-xs font-sans font-bold ${
                            isToday
                              ? "text-cyan-400"
                              : isSelected
                              ? "text-white"
                              : "text-[var(--foreground-muted)]"
                          }`}
                        >
                          {dayItem.date.getDate()}
                        </span>
                        {hasTasks && (
                          <span
                            className={`w-2 h-2 rounded-full ${
                              hasOverdue ? "bg-rose-500 shadow-sm shadow-rose-500" : "bg-cyan-400 shadow-sm shadow-cyan-500"
                            }`}
                          />
                        )}
                      </div>

                      {hasTasks && (
                        <div className="space-y-1 mt-1">
                          <div className="text-[10px] font-sans px-1.5 py-0.5 rounded-md bg-white/10 text-[var(--foreground)] truncate">
                            {dayItem.tasks.length} {dayItem.tasks.length === 1 ? "task" : "tasks"}
                          </div>
                        </div>
                      )}
                    </button>
                  );
                })}
              </div>
            </GlassCard>

            {/* Selected Date Details Panel */}
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="font-serif text-xl font-normal text-[var(--foreground)]">
                  Tasks for {selectedCalendarDate.toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric", year: "numeric" })}
                </h3>
                <ClayButton variant="ghost" size="sm" onClick={() => setIsAddModalOpen(true)}>
                  <Plus className="w-3.5 h-3.5" />
                  <span>Add for this date</span>
                </ClayButton>
              </div>

              {selectedDateTasks.length === 0 ? (
                <GlassCard variant="neutral" interactive={false} className="p-8 text-center space-y-2">
                  <CalendarCheck className="w-8 h-8 mx-auto text-[var(--foreground-muted)]" />
                  <p className="font-sans text-xs text-[var(--foreground-muted)]">
                    No follow-up tasks scheduled for this day.
                  </p>
                </GlassCard>
              ) : (
                <div className="space-y-3">
                  {selectedDateTasks.map((task, idx) => (
                    <FollowUpTaskCard
                      key={task.id}
                      task={task}
                      index={idx}
                      onComplete={handleComplete}
                      isCompleting={completeTaskMutation.isPending}
                    />
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* Manual Task Modal */}
        <ManualTaskModal
          isOpen={isAddModalOpen}
          onClose={() => setIsAddModalOpen(false)}
          onTaskCreated={() => refetch()}
        />
      </div>
    </ProtectedRoute>
  );
}
