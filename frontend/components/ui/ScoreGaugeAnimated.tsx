"use client";
import React, { useEffect, useRef } from "react";
import { motion } from "framer-motion";

interface ScoreGaugeAnimatedProps {
  score: number; // 0-100
  size?: number;
  strokeWidth?: number;
  showLabel?: boolean;
  label?: string;
}

function getColor(score: number) {
  if (score >= 70) return "#88D20C";
  if (score >= 45) return "#FBBF24";
  return "#F87171";
}

function getGrade(score: number) {
  if (score >= 80) return "A+";
  if (score >= 70) return "A";
  if (score >= 60) return "B";
  if (score >= 45) return "C";
  return "D";
}

export function ScoreGaugeAnimated({
  score,
  size = 120,
  strokeWidth = 10,
  showLabel = true,
  label,
}: ScoreGaugeAnimatedProps) {
  const r = (size - strokeWidth) / 2;
  const circ = 2 * Math.PI * r;
  // Gauge spans 270 degrees (from 135 to 405)
  const gaugeArc = circ * 0.75;
  const pct = Math.min(100, Math.max(0, score));
  const filled = (pct / 100) * gaugeArc;
  const dashOffset = gaugeArc - filled;
  const color = getColor(pct);
  const grade = getGrade(pct);

  return (
    <div className="flex flex-col items-center gap-1">
      <div className="relative" style={{ width: size, height: size }}>
        <svg width={size} height={size}>
          {/* Track */}
          <circle
            cx={size / 2} cy={size / 2} r={r}
            fill="none"
            stroke="rgba(255,255,255,0.07)"
            strokeWidth={strokeWidth}
            strokeDasharray={`${gaugeArc} ${circ - gaugeArc}`}
            strokeDashoffset={-(circ * 0.125)}
            strokeLinecap="round"
          />
          {/* Value arc */}
          <motion.circle
            cx={size / 2} cy={size / 2} r={r}
            fill="none"
            stroke={color}
            strokeWidth={strokeWidth}
            strokeDasharray={`${gaugeArc} ${circ - gaugeArc}`}
            strokeDashoffset={-(circ * 0.125) + dashOffset}
            strokeLinecap="round"
            initial={{ strokeDashoffset: -(circ * 0.125) + gaugeArc }}
            animate={{ strokeDashoffset: -(circ * 0.125) + dashOffset }}
            transition={{ duration: 0.9, ease: "easeOut" }}
            filter={`drop-shadow(0 0 6px ${color}66)`}
          />
        </svg>
        {/* Center text */}
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <motion.span
            initial={{ opacity: 0, scale: 0.7 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.4, delay: 0.4 }}
            className="text-2xl font-black leading-none"
            style={{ color }}
          >
            {pct}
          </motion.span>
          <span className="text-[10px] font-extrabold text-muted-foreground">/100</span>
          <span className="text-xs font-black mt-0.5" style={{ color }}>{grade}</span>
        </div>
      </div>
      {showLabel && (
        <div className="text-xs font-extrabold text-muted-foreground uppercase tracking-widest">
          {label || "Lead Score"}
        </div>
      )}
    </div>
  );
}
