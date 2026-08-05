"use client";

import React from "react";
import { motion } from "framer-motion";

interface ScoreGaugeProps {
  score: number; // 0.0 to 1.0 or 0 to 100
  label?: string;
  size?: number;
}

export function ScoreGauge({ score, label = "Confidence", size = 120 }: ScoreGaugeProps) {
  const normalizedScore = score > 1 ? score / 100 : score;
  const percentage = Math.round(normalizedScore * 100);
  const strokeWidth = 9;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - normalizedScore * circumference;

  const getColor = (pct: number) => {
    if (pct >= 80) return "#10B981"; // Vibrant Emerald / Cyan
    if (pct >= 50) return "#6ECFE3"; // Soft Cyan
    if (pct >= 30) return "#F59E0B"; // Amber
    return "#94A3B8"; // Slate
  };

  const strokeColor = getColor(percentage);

  return (
    <div className="flex flex-col items-center justify-center gap-3">
      <div
        className="relative flex items-center justify-center rounded-full p-2 bg-[#04344C]/10 dark:bg-[#062837] border border-[#04344C]/15 dark:border-[#B0EDF9]/30 shadow-inner"
        style={{
          width: size,
          height: size,
        }}
      >
        <svg width={size} height={size} className="transform -rotate-90 block">
          {/* Background track circle */}
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            stroke="currentColor"
            strokeWidth={strokeWidth}
            className="text-[#04344C]/15 dark:text-[#B0EDF9]/15 fill-transparent"
          />
          {/* Progress circle */}
          <motion.circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            stroke={strokeColor}
            strokeWidth={strokeWidth}
            strokeDasharray={circumference}
            initial={{ strokeDashoffset: circumference }}
            animate={{ strokeDashoffset }}
            transition={{ duration: 1.2, ease: [0.16, 1, 0.3, 1] }}
            strokeLinecap="round"
            className="fill-transparent"
          />
        </svg>

        {/* Center Percentage Display */}
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-2xl font-black tracking-tight text-[#04344C] dark:text-[#B0EDF9]">
            {percentage}%
          </span>
        </div>
      </div>

      {label && (
        <span className="text-xs font-extrabold text-[#0D4E67] dark:text-[#6ECFE3] uppercase tracking-wider">
          {label}
        </span>
      )}
    </div>
  );
}
