"use client";

import React, { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import { TrendingDown, TrendingUp, Users, Flame, CheckCircle, Phone, Building2, Zap } from "lucide-react";
import { cardHoverRoseVariants, cardHoverSageVariants, cardHoverVariants } from "@/lib/motion";

export interface KPICardData {
  id?: string;
  label: string;
  value: number | string;
  change: number;
  trend: "up" | "down";
  icon: string;
  accent?: "rust" | "rose" | "sage" | "amber";
}

interface KPICardProps {
  card: KPICardData;
  index?: number;
  className?: string;
}

const iconMap: Record<string, any> = {
  users: Users,
  flame: Flame,
  "check-circle": CheckCircle,
  phone: Phone,
  building: Building2,
  zap: Zap,
};

const ACCENT_STYLES = {
  rust: {
    icon: { bg: "rgba(255, 123, 114, 0.18)", border: "rgba(255, 123, 114, 0.4)", color: "#FF7B72" },
    trend: "up" as const,
    variant: cardHoverVariants,
  },
  rose: {
    icon: { bg: "rgba(255, 170, 171, 0.18)", border: "rgba(255, 170, 171, 0.4)", color: "#FFAAAB" },
    trend: "up" as const,
    variant: cardHoverRoseVariants,
  },
  sage: {
    icon: { bg: "rgba(86, 211, 100, 0.18)", border: "rgba(86, 211, 100, 0.4)", color: "#56D364" },
    trend: "up" as const,
    variant: cardHoverSageVariants,
  },
  amber: {
    icon: { bg: "rgba(227, 179, 65, 0.18)", border: "rgba(227, 179, 65, 0.4)", color: "#E3B341" },
    trend: "up" as const,
    variant: cardHoverVariants,
  },
};

/* ── Animated count-up hook ── */
function useCountUp(target: number, duration: number = 1200, delay: number = 0) {
  const [count, setCount] = useState(0);
  const startRef = useRef<number | null>(null);

  useEffect(() => {
    const timeout = setTimeout(() => {
      const start = performance.now();
      startRef.current = start;
      const step = (now: number) => {
        const elapsed = now - start;
        const progress = Math.min(elapsed / duration, 1);
        const ease = 1 - Math.pow(1 - progress, 3); // cubic ease-out
        setCount(Math.round(ease * target));
        if (progress < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    }, delay);
    return () => clearTimeout(timeout);
  }, [target, duration, delay]);

  return count;
}

export function KPICard({ card, index = 0, className = "" }: KPICardProps) {
  const accent = card.accent ?? (index === 0 ? "rust" : index === 1 ? "rose" : index === 2 ? "sage" : "amber");
  const accentStyle = ACCENT_STYLES[accent] ?? ACCENT_STYLES.rust;
  const IconComponent = iconMap[card.icon] || Users;
  const TrendIcon = card.trend === "up" ? TrendingUp : TrendingDown;

  const numericValue = typeof card.value === "number" ? card.value : parseInt(String(card.value), 10) || 0;
  const displayValue = useCountUp(numericValue, 1000, index * 80);

  return (
    <motion.div
      variants={accentStyle.variant}
      initial="rest"
      whileHover="hover"
      whileTap="tap"
      style={{ transformPerspective: 1000, transformStyle: "preserve-3d" }}
      className={`glass-card card-hover p-6 transform-gpu relative overflow-hidden group ${className}`}
    >
      {/* Specular Ambient Corner Glow */}
      <div
        className="absolute -top-10 -right-10 w-28 h-28 rounded-full blur-xl pointer-events-none opacity-40 group-hover:opacity-80 transition-opacity duration-300"
        style={{ background: accentStyle.icon.bg }}
      />

      <div className="flex items-start justify-between relative z-10" style={{ transformStyle: "preserve-3d" }}>
        <div className="flex-1">
          <p className="text-xs font-bold uppercase tracking-wider mb-1.5"
            style={{ color: "var(--color-text-tertiary)" }}>
            {card.label}
          </p>
          <motion.p
            className="text-3xl lg:text-4xl font-black tracking-tight count-up-complete"
            style={{ color: "var(--color-text-primary)", transform: "translateZ(12px)" }}
          >
            {displayValue.toLocaleString()}
          </motion.p>
          <div className="flex items-center gap-1.5 mt-3" style={{ transform: "translateZ(16px)" }}>
            <TrendIcon className="w-4 h-4"
              style={{ color: card.trend === "up" ? "var(--color-success)" : "var(--color-danger)" }} />
            <span className="text-xs font-extrabold"
              style={{ color: card.trend === "up" ? "var(--color-success)" : "var(--color-danger)" }}>
              {card.trend === "up" ? "+" : ""}{card.change}%
            </span>
            <span className="text-[11px] font-semibold"
              style={{ color: "var(--color-text-tertiary)" }}>vs last month</span>
          </div>
        </div>

        {/* Warm Floating Icon with 3D Depth */}
        <div
          className="p-3.5 rounded-2xl shrink-0 floating-button transition-transform duration-300 shadow-md group-hover:scale-110"
          style={{
            background: accentStyle.icon.bg,
            border: `1px solid ${accentStyle.icon.border}`,
            color: accentStyle.icon.color,
            transform: "translateZ(24px)",
          }}
        >
          <IconComponent className="w-6 h-6 animate-float-fast" />
        </div>
      </div>
    </motion.div>
  );
}
