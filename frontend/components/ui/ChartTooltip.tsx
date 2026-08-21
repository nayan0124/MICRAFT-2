"use client";

import React from "react";

export interface ChartTooltipProps {
  active?: boolean;
  payload?: any[];
  label?: string;
  isPending?: boolean;
  valueFormatter?: (value: any) => string;
}

export function ChartTooltip({ active, payload, label, isPending, valueFormatter }: ChartTooltipProps) {
  if (isPending) {
    return (
      <div className="bg-[var(--card)] border border-[var(--border-subtle)] rounded-xl p-3 shadow-xl space-y-2">
        <div className="h-3.5 w-20 bg-[var(--surface-elevated)] rounded animate-pulse" />
        <div className="h-3 w-28 bg-[var(--surface-elevated)] rounded animate-pulse" />
      </div>
    );
  }

  if (!active || !payload || !payload.length) return null;

  return (
    <div className="bg-[var(--card)] border border-[var(--border-subtle)] rounded-xl px-3.5 py-2.5 shadow-xl text-xs space-y-1.5 backdrop-blur-md">
      {label && <div className="font-bold text-[var(--foreground)] pb-1 border-b border-[var(--border-subtle)]">{label}</div>}
      <div className="space-y-1">
        {payload.map((entry: any, index: number) => {
          const formattedVal = valueFormatter ? valueFormatter(entry.value) : entry.value;
          return (
            <div key={`tooltip-item-${index}`} className="flex items-center justify-between gap-3 text-xs">
              <div className="flex items-center gap-1.5">
                <span
                  className="w-2 h-2 rounded-full shrink-0"
                  style={{ backgroundColor: entry.color || entry.fill || "var(--accent-cyan)" }}
                />
                <span className="text-[var(--foreground-secondary)]">{entry.name || "Count"}:</span>
              </div>
              <span className="font-mono font-bold text-[var(--foreground)]">{formattedVal}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
