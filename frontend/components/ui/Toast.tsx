"use client";

import React from "react";
import { CheckCircle2, AlertCircle, Info, X } from "lucide-react";

export interface ToastProps {
  id?: string;
  message?: string;
  type?: "success" | "error" | "info" | string;
  count?: number;
  onClose?: (id?: any) => void;
}

export function Toast({ message, type = "info", onClose }: ToastProps) {
  const icons: Record<string, React.ReactNode> = {
    success: <CheckCircle2 className="w-4 h-4 text-emerald-400" />,
    error: <AlertCircle className="w-4 h-4 text-rose-400" />,
    info: <Info className="w-4 h-4 text-cyan-400" />,
  };

  return (
    <div className="flex items-center gap-3 px-4 py-3 rounded-2xl glass-panel border border-cyan-500/30 bg-[var(--card)] text-[var(--foreground)] text-xs font-medium shadow-[0_10px_30px_rgba(0,0,0,0.3)] z-50">
      {icons[type] || icons.info}
      <span>{message}</span>
      {onClose && (
        <button
          onClick={onClose}
          aria-label="Close notification"
          className="ml-2 text-[var(--foreground-secondary)] hover:text-[var(--foreground)] cursor-pointer"
        >
          <X className="w-3.5 h-3.5" />
        </button>
      )}
    </div>
  );
}
