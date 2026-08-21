"use client";

import { motion } from "framer-motion";
import { useEffect, useState } from "react";

interface LeadScoreRingProps {
  score: number;
  size?: number;
  strokeWidth?: number;
  className?: string;
}

export function LeadScoreRing({ score, size = 60, strokeWidth = 4, className = "" }: LeadScoreRingProps) {
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    setIsVisible(true);
  }, []);

  const radius = (size - strokeWidth) / 2;
  const circumference = radius * 2 * Math.PI;
  const offset = circumference - (score / 100) * circumference;

  const getColor = (value: number) => {
    if (value >= 80) return "url(#scoreGradientHigh)";
    if (value >= 60) return "url(#scoreGradientMedium)";
    return "url(#scoreGradientLow)";
  };

  return (
    <motion.div
      initial={{ scale: 0.85, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
      className={`relative inline-flex items-center justify-center shrink-0 ${className}`}
    >
      <svg width={size} height={size} className="transform -rotate-90 filter drop-shadow-[0_2px_8px_rgba(0,0,0,0.1)]">
        <defs>
          <linearGradient id="scoreGradientHigh" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#FF7B72" />
            <stop offset="100%" stopColor="#56D364" />
          </linearGradient>
          <linearGradient id="scoreGradientMedium" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#F0C07A" />
            <stop offset="100%" stopColor="#C98A3A" />
          </linearGradient>
          <linearGradient id="scoreGradientLow" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#777b86" />
            <stop offset="100%" stopColor="#17191c" />
          </linearGradient>
        </defs>

        {/* Background track circle */}
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="currentColor"
          className="text-[#ececec] dark:text-[#2d3036]"
          strokeWidth={strokeWidth}
        />

        {/* Animated progress circle */}
        <motion.circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={getColor(score)}
          strokeWidth={strokeWidth}
          strokeDasharray={circumference}
          initial={{ strokeDashoffset: circumference }}
          animate={isVisible ? { strokeDashoffset: offset } : {}}
          transition={{ duration: 1.4, ease: [0.16, 1, 0.3, 1] }}
          strokeLinecap="round"
        />
      </svg>

      {/* Score text */}
      <div className="absolute flex flex-col items-center justify-center text-center font-sans">
        <span className="font-medium text-[#17191c] dark:text-white leading-none" style={{ fontSize: size * 0.32 }}>
          {score}
        </span>
      </div>
    </motion.div>
  );
}
