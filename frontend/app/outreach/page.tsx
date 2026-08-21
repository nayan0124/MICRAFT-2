"use client";

import React, { useState } from "react";
import { Send, Building2, Plus, Calendar, Clock, CheckCircle2, User } from "lucide-react";
import { GlassCard } from "@/components/ui/GlassCard";
import { PillButton } from "@/components/ui/PillButton";

interface KanbanCard {
  id: number;
  company: string;
  stage: string;
  contact: string;
  value: string;
  dueDate: string;
}

export default function OutreachPage() {
  const [columns] = useState([
    "New Lead",
    "AI Qualified",
    "Contacted",
    "Meeting Set",
    "Evaluation",
    "Proposal Sent",
    "Negotiation",
    "Closed Won",
    "Closed Lost",
  ]);

  const [cards, setCards] = useState<KanbanCard[]>([
    { id: 1, company: "Apex Precision Dynamics", stage: "AI Qualified", contact: "Rajesh Sharma", value: "$45,000", dueDate: "Today" },
    { id: 2, company: "Bharat Auto Component Group", stage: "Meeting Set", contact: "Aniket Patil", value: "$28,000", dueDate: "Tomorrow" },
    { id: 3, company: "Swift Courier Logistics", stage: "Proposal Sent", contact: "Vikram Kulkarni", value: "$35,000", dueDate: "Aug 15" },
    { id: 4, company: "Mahindra Engineering", stage: "New Lead", contact: "Priya Nair", value: "$60,000", dueDate: "Aug 18" },
  ]);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-extrabold text-[var(--foreground)] tracking-tight flex items-center gap-2">
            <Send className="w-7 h-7 text-cyan-500" />
            <span>Sales Pipeline &amp; Outreach Kanban</span>
          </h1>
          <p className="text-xs sm:text-sm text-[var(--foreground-secondary)] mt-1">
            Drag-and-drop lead stage management with automated task reminders.
          </p>
        </div>

        <PillButton variant="cyan" size="sm">
          <Plus className="w-4 h-4" />
          <span>New Pipeline Lead</span>
        </PillButton>
      </div>

      {/* Horizontally Scrollable 9-Stage Kanban Grid */}
      <div className="flex gap-4 overflow-x-auto pb-6 pt-2">
        {columns.map((col) => {
          const colCards = cards.filter((c) => c.stage === col);

          return (
            <div
              key={col}
              className="w-72 shrink-0 rounded-2xl glass-panel p-4 space-y-3 bg-[var(--card)] border border-[var(--card-border)] flex flex-col justify-between min-h-[500px]"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between pb-2 border-b border-[var(--border-subtle)]">
                  <span className="text-xs font-bold text-[var(--foreground)] uppercase tracking-wider">{col}</span>
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-mono font-bold bg-[var(--surface-elevated)] text-cyan-600 dark:text-cyan-400">
                    {colCards.length}
                  </span>
                </div>

                <div className="space-y-3">
                  {colCards.map((card) => (
                    <GlassCard
                      key={card.id}
                      glow="cyan"
                      className="p-4 space-y-2 cursor-grab active:cursor-grabbing border-[var(--card-border)]"
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold text-[var(--foreground)] truncate">{card.company}</span>
                        <span className="text-[11px] font-mono font-extrabold text-cyan-600 dark:text-cyan-400">{card.value}</span>
                      </div>

                      <div className="flex items-center gap-1.5 text-[11px] text-[var(--foreground-secondary)]">
                        <User className="w-3 h-3 text-cyan-500" />
                        <span>{card.contact}</span>
                      </div>

                      <div className="pt-2 border-t border-[var(--border-subtle)] flex items-center justify-between text-[10px] text-[var(--foreground-secondary)]">
                        <span className="flex items-center gap-1">
                          <Clock className="w-3 h-3 text-amber-500" />
                          Due: {card.dueDate}
                        </span>
                        <span className="text-emerald-600 dark:text-emerald-400 font-semibold">Active</span>
                      </div>
                    </GlassCard>
                  ))}
                </div>
              </div>

              {/* Add Lead Dropzone Indicator */}
              <div className="p-2.5 rounded-xl border border-dashed border-[var(--border-subtle)] text-center text-xs text-[var(--foreground-secondary)] hover:border-cyan-500 hover:text-[var(--foreground)] cursor-pointer transition-all">
                + Add Card
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
