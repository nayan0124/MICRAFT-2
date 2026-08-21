"use client";

import { useEffect } from "react";
import { AlertTriangle, RefreshCw } from "lucide-react";

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    // Log the error to an error reporting service
    console.error("[Micraft Error Boundary]", error);
  }, [error]);

  return (
    <div className="min-h-[60vh] flex items-center justify-center px-6">
      <div className="glass-panel max-w-md w-full p-8 text-center space-y-6">
        {/* Icon */}
        <div className="flex justify-center">
          <div className="w-16 h-16 rounded-2xl flex items-center justify-center"
            style={{ background: "rgba(244, 63, 94, 0.12)", border: "1px solid rgba(244, 63, 94, 0.25)" }}>
            <AlertTriangle className="w-8 h-8" style={{ color: "var(--accent-rose)" }} />
          </div>
        </div>

        {/* Text */}
        <div className="space-y-2">
          <h2 className="text-xl font-semibold" style={{ color: "var(--foreground)" }}>
            Something went wrong
          </h2>
          <p className="text-sm" style={{ color: "var(--foreground-secondary)" }}>
            {error.message || "An unexpected error occurred loading this page."}
          </p>
          {error.digest && (
            <p className="text-xs font-mono px-2 py-1 rounded-md inline-block mt-1"
              style={{ background: "var(--surface-elevated)", color: "var(--foreground-muted)" }}>
              Error ID: {error.digest}
            </p>
          )}
        </div>

        {/* Retry */}
        <button
          onClick={reset}
          className="flex items-center gap-2 mx-auto px-5 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 hover:scale-105 active:scale-95"
          style={{
            background: "var(--accent-cyan)",
            color: "#05070D",
            boxShadow: "0 0 20px var(--accent-glow)",
          }}
        >
          <RefreshCw className="w-4 h-4" />
          Try again
        </button>
      </div>
    </div>
  );
}
