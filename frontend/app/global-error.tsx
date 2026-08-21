"use client";

import { useEffect } from "react";
import { AlertOctagon, RefreshCw } from "lucide-react";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("[Micraft Global Error]", error);
  }, [error]);

  return (
    // global-error must include its own <html> and <body> tags
    <html lang="en" className="dark">
      <body
        style={{
          minHeight: "100vh",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: "linear-gradient(135deg, #05070D 0%, #0B0F17 100%)",
          fontFamily: "system-ui, -apple-system, sans-serif",
          margin: 0,
          padding: "1.5rem",
        }}
      >
        <div
          style={{
            maxWidth: 420,
            width: "100%",
            padding: "2rem",
            borderRadius: 20,
            background: "rgba(16, 22, 34, 0.8)",
            backdropFilter: "blur(20px)",
            border: "1px solid rgba(255,255,255,0.08)",
            textAlign: "center",
            boxShadow: "0 8px 32px rgba(0,0,0,0.5)",
          }}
        >
          {/* Icon */}
          <div style={{ display: "flex", justifyContent: "center", marginBottom: "1.5rem" }}>
            <div
              style={{
                width: 64,
                height: 64,
                borderRadius: 16,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                background: "rgba(244, 63, 94, 0.12)",
                border: "1px solid rgba(244, 63, 94, 0.3)",
              }}
            >
              <AlertOctagon size={32} color="#F43F5E" />
            </div>
          </div>

          {/* Logo */}
          <div style={{ marginBottom: "1rem" }}>
            <span
              style={{
                fontSize: 13,
                fontWeight: 700,
                letterSpacing: "0.12em",
                textTransform: "uppercase",
                color: "#22D3EE",
              }}
            >
              MICRAFT AI
            </span>
          </div>

          {/* Message */}
          <h1 style={{ color: "#F5F7FA", fontSize: 20, fontWeight: 600, marginBottom: "0.5rem" }}>
            Critical application error
          </h1>
          <p style={{ color: "#94A3B8", fontSize: 14, lineHeight: 1.6, marginBottom: "1.5rem" }}>
            {error.message ||
              "The application encountered an unrecoverable error. Our team has been notified."}
          </p>

          {error.digest && (
            <p
              style={{
                background: "rgba(255,255,255,0.05)",
                color: "#64748B",
                fontSize: 11,
                fontFamily: "monospace",
                padding: "6px 12px",
                borderRadius: 8,
                marginBottom: "1.5rem",
                display: "inline-block",
              }}
            >
              Digest: {error.digest}
            </p>
          )}

          {/* Retry */}
          <button
            onClick={reset}
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: 8,
              padding: "10px 24px",
              borderRadius: 12,
              border: "none",
              background: "#22D3EE",
              color: "#05070D",
              fontWeight: 600,
              fontSize: 14,
              cursor: "pointer",
              boxShadow: "0 0 20px rgba(34,211,238,0.35)",
              transition: "transform 0.15s ease",
            }}
            onMouseEnter={(e) => ((e.target as HTMLButtonElement).style.transform = "scale(1.05)")}
            onMouseLeave={(e) => ((e.target as HTMLButtonElement).style.transform = "scale(1)")}
          >
            <RefreshCw size={16} />
            Reload application
          </button>
        </div>
      </body>
    </html>
  );
}
