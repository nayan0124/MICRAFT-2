"use client";

import React from "react";
import { motion, AnimatePresence } from "framer-motion";
import { toastSpringVariants } from "@/lib/motion";
import { CheckCircle, AlertCircle, Info, X } from "lucide-react";
import { clsx } from "clsx";

export interface ToastProps {
  id: string;
  message: string;
  type?: "success" | "error" | "info";
  onClose?: (id: string) => void;
}

export function Toast({ id, message, type = "info", onClose }: ToastProps) {
  const icons = {
    success: <CheckCircle className="w-5 h-5 text-emerald-500" />,
    error: <AlertCircle className="w-5 h-5 text-rose-500" />,
    info: <Info className="w-5 h-5 text-indigo-500" />,
  };

  const bgStyles = {
    success: "border-emerald-500/30 bg-emerald-500/10 dark:bg-emerald-950/40",
    error: "border-rose-500/30 bg-rose-500/10 dark:bg-rose-950/40",
    info: "border-indigo-500/30 bg-indigo-500/10 dark:bg-indigo-950/40",
  };

  return (
    <motion.div
      variants={toastSpringVariants}
      initial="initial"
      animate="animate"
      exit="exit"
      className={clsx(
        "glass-modal px-4 py-3 min-w-[300px] flex items-center justify-between gap-3 shadow-xl backdrop-blur-xl border border-white/20 dark:border-white/10",
        bgStyles[type]
      )}
    >
      <div className="flex items-center gap-3">
        {icons[type]}
        <span className="text-sm font-medium text-slate-800 dark:text-slate-100">{message}</span>
      </div>
      {onClose && (
        <button
          onClick={() => onClose(id)}
          className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors"
        >
          <X className="w-4 h-4" />
        </button>
      )}
    </motion.div>
  );
}
