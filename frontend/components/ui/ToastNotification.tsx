"use client";

import React from "react";
import { CheckCircle2 } from "lucide-react";

interface ToastNotificationProps {
  type?: string;
  count?: number;
  message?: string;
  className?: string;
  [key: string]: any;
}

export function ToastNotification({ type = "info", count, message, className }: ToastNotificationProps) {
  return (
    <div className={`flex items-center gap-2.5 px-4 py-2.5 rounded-2xl glass-panel border border-cyan-500/30 bg-[var(--card)] text-[var(--foreground)] text-xs font-medium shadow-[0_10px_30px_rgba(0,0,0,0.3)] ${className || ""}`}>
      <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
      <span>{message || `${count || 0} items updated (${type})`}</span>
    </div>
  );
}

export default ToastNotification;
