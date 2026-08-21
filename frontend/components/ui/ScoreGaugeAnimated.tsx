"use client";
import React from "react";
import { motion } from "framer-motion";

interface ScoreGaugeAnimatedProps {
  score: number; // 0-100
  size?: number;
  strokeWidth?: number;
  showLabel?: boolean;
  label?: string;
}

function getColor(score: number) {
  if (score >= 67) return "#A8B86D"; /* Sage Green */
  if (score >= 34) return "#D4A574"; /* Warm Tan */
  return "#B85C5C";                  /* Warm Red */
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
          {/* Gradient Definition */}
          <defs>
            <linearGradient id="scoreWarmGradient" x1="0%" y1="100%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#B85C5C" />
              <stop offset="50%" stopColor="#D4A574" />
              <stop offset="100%" stopColor="#A8B86D" />
            </linearGradient>
          </defs>

          {/* Track */}
          <circle
            cx={size / 2} cy={size / 2} r={r}
            fill="none"
            stroke="rgba(193, 122, 107, 0.15)"
            strokeWidth={strokeWidth}
            strokeDasharray={`${gaugeArc} ${circ - gaugeArc}`}
            strokeDashoffset={-(circ * 0.125)}
            strokeLinecap="round"
          />
          {/* Animated Value Arc */}
          <motion.circle
            cx={size / 2} cy={size / 2} r={r}
            fill="none"
            stroke="url(#scoreWarmGradient)"
            strokeWidth={strokeWidth}
            strokeDasharray={`${gaugeArc} ${circ - gaugeArc}`}
            strokeDashoffset={-(circ * 0.125) + dashOffset}
            strokeLinecap="round"
            initial={{ strokeDashoffset: -(circ * 0.125) + gaugeArc }}
            animate={{ strokeDashoffset: -(circ * 0.125) + dashOffset }}
            transition={{ duration: 1.1, ease: [0.23, 1, 0.32, 1] }}
            filter={`drop-shadow(0 0 10px ${color}66)`}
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
          <span className="text-[10px] font-extrabold text-[var(--color-text-muted)]">/100</span>
          <span className="text-xs font-black mt-0.5" style={{ color }}>{grade}</span>
        </div>
      </div>
      {showLabel && (
        <div className="text-xs font-extrabold text-[var(--color-text-muted)] uppercase tracking-widest">
          {label || "Lead Score"}
        </div>
      )}
    </div>
  );
}
