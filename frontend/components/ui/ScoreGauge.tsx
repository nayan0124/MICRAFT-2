"use client";

import React, { useEffect, useState } from "react";

interface ScoreGaugeProps {
  score?: number | null;
  size?: number;
  strokeWidth?: number;
  showLabel?: boolean;
  label?: string;
  isUnscored?: boolean;
}

export function ScoreGauge({
  score,
  size = 80,
  strokeWidth = 6,
  showLabel = true,
  label = "Score",
  isUnscored = false,
}: ScoreGaugeProps) {
  const isAvailable = score !== null && score !== undefined && !isUnscored && score > 0;
  const targetScore = isAvailable ? score : 0;
  const [animatedScore, setAnimatedScore] = useState(0);

  useEffect(() => {
    if (!isAvailable) {
      setAnimatedScore(0);
      return;
    }
    const timer = setTimeout(() => {
      setAnimatedScore(targetScore);
    }, 100);
    return () => clearTimeout(timer);
  }, [targetScore, isAvailable]);

  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = isAvailable ? circumference - (animatedScore / 100) * circumference : circumference;

  const getColor = (s: number) => {
    if (!isAvailable) return "#94A3B8";
    if (s >= 85) return "#22C55E"; // Emerald
    if (s >= 70) return "#22D3EE"; // Cyan
    if (s >= 50) return "#F59E0B"; // Amber
    return "#F43F5E"; // Rose
  };

  const currentColor = getColor(targetScore);

  return (
    <div className="relative inline-flex items-center justify-center font-mono">
      <svg width={size} height={size} className="transform -rotate-90">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          className="text-slate-200 dark:text-white/10"
          stroke="currentColor"
          strokeWidth={strokeWidth}
          fill="transparent"
        />
        {isAvailable && (
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            stroke={currentColor}
            strokeWidth={strokeWidth}
            strokeDasharray={circumference}
            strokeDashoffset={offset}
            strokeLinecap="round"
            fill="transparent"
            className="transition-all duration-1000 ease-out"
            style={{
              filter: `drop-shadow(0 0 8px ${currentColor}88)`,
            }}
          />
        )}
      </svg>
      {showLabel && (
        <div className="absolute flex flex-col items-center justify-center text-center pointer-events-none px-1">
          <span className="font-extrabold text-[var(--foreground)] leading-none" style={{ fontSize: isAvailable ? size * 0.28 : size * 0.22 }}>
            {isAvailable ? animatedScore : "—"}
          </span>
          <span className="text-[9px] text-[var(--foreground-muted)] font-sans uppercase font-bold tracking-wider mt-0.5">
            {isAvailable ? label : "Not Scored"}
          </span>
        </div>
      )}
    </div>
  );
}
