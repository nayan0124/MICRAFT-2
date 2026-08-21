"use client";
import React from "react";
import { motion } from "framer-motion";
import { TrendingUp } from "lucide-react";

interface ScoreTrendProps {
  stats: {
    bucket_0_25: number;
    bucket_26_50: number;
    bucket_51_75: number;
    bucket_76_100: number;
    average_score: number;
    total_scored: number;
  };
}

export function ScoreTrend({ stats }: ScoreTrendProps) {
  const buckets = [
    { label: "0-25 (Cold)", count: stats.bucket_0_25, color: "#B85C5C" },
    { label: "26-50 (Moderate)", count: stats.bucket_26_50, color: "#D4A574" },
    { label: "51-75 (Warm)", count: stats.bucket_51_75, color: "#A8B86D" },
    { label: "76-100 (Hot)", count: stats.bucket_76_100, color: "#D99E9B" },
  ];

  const maxCount = Math.max(...buckets.map(b => b.count), 1);

  return (
    <div className="glass-card p-5 space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <TrendingUp className="w-4 h-4 text-[#88D20C]" />
          <span className="text-xs font-extrabold text-muted-foreground uppercase tracking-wider">
            Lead Score Distribution
          </span>
        </div>
        <div className="text-right">
          <span className="text-sm font-black text-[#88D20C]">{stats.average_score}</span>
          <span className="text-[10px] text-muted-foreground font-semibold block">Avg Score across {stats.total_scored} leads</span>
        </div>
      </div>

      <div className="grid grid-cols-4 gap-3 items-end h-28 pt-2">
        {buckets.map((b, i) => {
          const heightPct = Math.round((b.count / maxCount) * 100);
          return (
            <div key={b.label} className="flex flex-col items-center gap-2 h-full justify-end">
              <span className="text-xs font-black" style={{ color: b.color }}>
                {b.count}
              </span>
              <div className="w-full bg-white/5 rounded-t-lg overflow-hidden flex items-end h-full">
                <motion.div
                  className="w-full rounded-t-lg"
                  style={{ backgroundColor: b.color }}
                  initial={{ height: 0 }}
                  animate={{ height: `${Math.max(heightPct, 8)}%` }}
                  transition={{ duration: 0.6, delay: i * 0.1, ease: "easeOut" }}
                />
              </div>
              <span className="text-[10px] font-bold text-muted-foreground text-center truncate w-full">
                {b.label}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
