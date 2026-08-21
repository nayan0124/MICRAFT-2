"use client";

import React from "react";
import { AlertTriangle, RefreshCw, ServerCrash, ShieldAlert } from "lucide-react";
import { motion } from "framer-motion";

interface ErrorStateProps {
  error: string;
  onRetry?: () => void;
  type?: "fetch" | "validation" | "server";
}

export function ErrorState({ error, onRetry, type = "fetch" }: ErrorStateProps) {
  const errorIcons: Record<string, React.ReactNode> = {
    fetch: <AlertTriangle className="w-8 h-8 text-rose-500" />,
    validation: <ShieldAlert className="w-8 h-8 text-amber-500" />,
    server: <ServerCrash className="w-8 h-8 text-rose-500" />,
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className="flex flex-col items-center justify-center py-8 px-4 rounded-xl bg-rose-500/5 border border-rose-500/20 text-center my-4"
    >
      {errorIcons[type]}
      <h4 className="text-sm font-extrabold text-foreground mt-3">Error Loading Data</h4>
      <p className="text-xs text-muted-foreground text-center mt-1 max-w-xs leading-relaxed">{error}</p>
      {onRetry && (
        <button
          onClick={onRetry}
          className="mt-4 flex items-center gap-2 px-3.5 py-1.5 text-xs font-black bg-[#88D20C] text-[#030202] rounded-xl hover:bg-[#7abe08] transition-colors cursor-pointer"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          Retry Request
        </button>
      )}
    </motion.div>
  );
}
