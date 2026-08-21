"use client";

import React, { useEffect, useState } from "react";

interface ScoreGaugeProps {
  score: number;
  size?: number;
  strokeWidth?: number;
  showLabel?: boolean;
  label?: string;
}

export function ScoreGauge({
  score,
  size = 80,
  strokeWidth = 6,
  showLabel = true,
  label = "Score",
}: ScoreGaugeProps) {
  const [animatedScore, setAnimatedScore] = useState(0);

  useEffect(() => {
    const timer = setTimeout(() => {
      setAnimatedScore(score);
    }, 100);
    return () => clearTimeout(timer);
  }, [score]);

  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (animatedScore / 100) * circumference;

  const getColor = (s: number) => {
    if (s >= 85) return "#22C55E"; // Emerald
    if (s >= 70) return "#22D3EE"; // Cyan
    if (s >= 50) return "#F59E0B"; // Amber
    return "#F43F5E"; // Rose
  };

  const currentColor = getColor(score);

  return (
    <div className="relative inline-flex items-center justify-center font-mono">
      <svg width={size} height={size} className="transform -rotate-90">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke="rgba(255,255,255,0.1)"
          strokeWidth={strokeWidth}
          fill="transparent"
        />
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
      </svg>
      {showLabel && (
        <div className="absolute flex flex-col items-center justify-center text-center pointer-events-none">
          <span className="font-extrabold text-white leading-none" style={{ fontSize: size * 0.28 }}>
            {animatedScore}
          </span>
          <span className="text-[9px] text-slate-400 font-sans uppercase">Score</span>
        </div>
      )}
    </div>
  );
}
