"use client";

import React, { useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { ClayButton } from "@/components/ui/ClayButton";
import {
  Calendar,
  User,
  CheckCircle2,
  AlertTriangle,
  Building2,
  Clock,
  ExternalLink,
  Tag
} from "lucide-react";

export interface TaskItem {
  id: number;
  company_id: number;
  company_name?: string | null;
  industry?: string | null;
  assigned_to?: string | null;
  assigned_to_user_id?: number | null;
  description: string;
  due_date: string | null;
  status: "OPEN" | "OVERDUE" | "COMPLETED" | "SKIPPED" | string;
  priority?: "HIGH" | "MEDIUM" | "LOW" | string;
  created_at?: string | null;
  completed_at?: string | null;
}

interface FollowUpTaskCardProps {
  task: TaskItem;
  index?: number;
  onComplete: (id: number) => Promise<void> | void;
  isCompleting?: boolean;
}

function formatRelativeDueDate(dueDateStr: string | null): { text: string; isOverdue: boolean; daysDiff: number } {
  if (!dueDateStr) return { text: "No due date", isOverdue: false, daysDiff: 0 };
  const due = new Date(dueDateStr);
  const now = new Date();
  const diffTime = due.getTime() - now.getTime();
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

  if (diffDays < 0) {
    const overdueDays = Math.abs(diffDays);
    return {
      text: overdueDays === 1 ? "1 day overdue" : `${overdueDays} days overdue`,
      isOverdue: true,
      daysDiff: diffDays,
    };
  } else if (diffDays === 0) {
    return { text: "Due today", isOverdue: false, daysDiff: 0 };
  } else if (diffDays === 1) {
    return { text: "Due tomorrow", isOverdue: false, daysDiff: 1 };
  } else {
    return {
      text: `Due in ${diffDays} days (${due.toLocaleDateString("en-US", { month: "short", day: "numeric" })})`,
      isOverdue: false,
      daysDiff: diffDays,
    };
  }
}

export function FollowUpTaskCard({ task, index = 0, onComplete, isCompleting = false }: FollowUpTaskCardProps) {
  const statusUpper = (task.status || "OPEN").toUpperCase();
  const isCompleted = statusUpper === "COMPLETED";
  const dateInfo = formatRelativeDueDate(task.due_date);
  const isOverdue = !isCompleted && (statusUpper === "OVERDUE" || dateInfo.isOverdue);
  const isUpcoming = !isCompleted && !isOverdue;

  // Determine border accent color
  const borderLeftColor = isCompleted
    ? "var(--color-success, #10B981)"
    : isOverdue
    ? "var(--color-danger, #EF4444)"
    : "var(--color-accent-primary, #06B6D4)";

  const priorityUpper = (task.priority || "MEDIUM").toUpperCase();

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.98 }}
      transition={{ duration: 0.3, delay: Math.min(index * 0.04, 0.4), ease: [0.23, 1, 0.32, 1] }}
      className="group relative rounded-2xl p-5 backdrop-blur-xl transition-all duration-300 hover:shadow-lg"
      style={{
        background: isCompleted
          ? "rgba(255, 255, 255, 0.02)"
          : isOverdue
          ? "rgba(239, 68, 68, 0.03)"
          : "rgba(255, 255, 255, 0.04)",
        border: `1px solid ${isOverdue ? "rgba(239, 68, 68, 0.25)" : "var(--border-subtle, rgba(255, 255, 255, 0.08))"}`,
        borderLeft: `4px solid ${borderLeftColor}`,
      }}
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        {/* Left: Status Dot & Task Details */}
        <div className="flex items-start gap-3.5 flex-1 min-w-0">
          {/* Status Dot */}
          <div className="mt-1.5 shrink-0">
            <span
              className={`block w-2.5 h-2.5 rounded-full ${
                isCompleted
                  ? "bg-emerald-400 shadow-sm shadow-emerald-500/50"
                  : isOverdue
                  ? "bg-rose-500 animate-pulse shadow-sm shadow-rose-500/50"
                  : "bg-cyan-400 shadow-sm shadow-cyan-500/50"
              }`}
            />
          </div>

          <div className="flex-1 min-w-0 space-y-1.5">
            {/* Header row: Company name + Overdue/Status Badge + Priority */}
            <div className="flex flex-wrap items-center gap-2">
              <Link
                href={`/company/${task.company_id}`}
                prefetch={true}
                className="font-sans text-base font-semibold text-[var(--foreground)] hover:text-cyan-400 transition-colors flex items-center gap-1.5 truncate"
              >
                <Building2 className="w-4 h-4 text-cyan-500/80 shrink-0" />
                <span className="truncate">{task.company_name || `Company #${task.company_id}`}</span>
              </Link>

              {/* Overdue Badge */}
              {isOverdue && (
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-sans font-bold bg-rose-500/15 text-rose-400 border border-rose-500/30 shrink-0">
                  <AlertTriangle className="w-3 h-3" />
                  {dateInfo.text}
                </span>
              )}

              {/* Completed Badge */}
              {isCompleted && (
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-sans font-medium bg-emerald-500/15 text-emerald-400 border border-emerald-500/30 shrink-0">
                  <CheckCircle2 className="w-3 h-3" />
                  Completed
                </span>
              )}

              {/* Priority Tag */}
              {priorityUpper === "HIGH" && !isCompleted && (
                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-amber-500/15 text-amber-300 border border-amber-500/30">
                  High Priority
                </span>
              )}
            </div>

            {/* Task Description */}
            <p className={`font-sans text-xs sm:text-sm leading-relaxed ${
              isCompleted ? "text-[var(--foreground-muted)] line-through opacity-70" : "text-[var(--foreground)]"
            }`}>
              {task.description}
            </p>

            {/* Meta Row: Due date + Assignee + Industry */}
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 pt-1 text-xs text-[var(--foreground-muted)]">
              <span className={`flex items-center gap-1 font-medium ${isOverdue ? "text-rose-400" : ""}`}>
                <Calendar className="w-3.5 h-3.5" />
                {task.due_date ? new Date(task.due_date).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" }) : "No due date"}
              </span>

              {task.assigned_to && (
                <span className="flex items-center gap-1">
                  <User className="w-3.5 h-3.5 opacity-70" />
                  <span>{task.assigned_to}</span>
                </span>
              )}

              {task.industry && (
                <span className="flex items-center gap-1 opacity-80">
                  <Tag className="w-3 h-3 opacity-60" />
                  <span>{task.industry}</span>
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Right Actions */}
        <div className="flex items-center gap-2.5 sm:self-center shrink-0 pt-2 sm:pt-0 border-t sm:border-t-0 border-white/5">
          <Link href={`/company/${task.company_id}`} prefetch={true}>
            <ClayButton variant="ghost" size="sm">
              <span>Open Record</span>
              <ExternalLink className="w-3.5 h-3.5 ml-1 opacity-70" />
            </ClayButton>
          </Link>

          {!isCompleted && (
            <ClayButton
              variant="primary"
              size="sm"
              onClick={() => onComplete(task.id)}
              disabled={isCompleting}
            >
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>{isCompleting ? "Saving..." : "Complete"}</span>
            </ClayButton>
          )}
        </div>
      </div>
    </motion.div>
  );
}
