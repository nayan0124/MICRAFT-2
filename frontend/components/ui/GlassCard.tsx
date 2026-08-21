"use client";

import React, { useState } from "react";
import { clsx } from "clsx";
import { twMerge } from "tailwind-merge";

interface GlassCardProps extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode;
  glow?: "cyan" | "violet" | "amber" | "emerald" | "rose" | "none" | boolean;
  variant?: "neutral" | "cyan" | "violet" | "amber" | "emerald" | "rose";
  interactive?: boolean;
  tilt?: boolean;
  radius?: "chip" | "card" | "hero";
  className?: string;
}

export function GlassCard({
  children,
  glow = "none",
  variant,
  interactive = true,
  tilt = false,
  radius = "card",
  className,
  style: externalStyle,
  ...props
}: GlassCardProps) {
  const normalizedGlow = typeof glow === "boolean" ? (glow ? "cyan" : "none") : glow;
  const activeGlow = normalizedGlow !== "none" ? normalizedGlow : (variant && variant !== "neutral" ? variant : "none");
  const [rotate, setRotate] = useState({ x: 0, y: 0 });

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!tilt) return;
    const card = e.currentTarget;
    const rect = card.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const centerX = rect.width / 2;
    const centerY = rect.height / 2;
    const rotateX = ((y - centerY) / centerY) * -5;
    const rotateY = ((x - centerX) / centerX) * 5;
    setRotate({ x: rotateX, y: rotateY });
  };

  const handleMouseLeave = () => {
    if (!tilt) return;
    setRotate({ x: 0, y: 0 });
  };

  const glowClasses = {
    cyan: "hover:border-cyan-accent/40 hover:shadow-cyan-glow",
    violet: "hover:border-violet-mes/40 hover:shadow-violet-glow",
    amber: "hover:border-amber-dms/40 hover:shadow-amber-glow",
    emerald: "hover:border-emerald-courier/40 hover:shadow-emerald-glow",
    rose: "hover:border-rose-alert/40 hover:shadow-rose-glow",
    none: "hover:border-white/20",
  };

  const radiusClasses = {
    chip: "rounded-[12px]",
    card: "rounded-[20px]",
    hero: "rounded-[28px]",
  };

  return (
    <div
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      style={{
        transform: tilt ? `perspective(1000px) rotateX(${rotate.x}deg) rotateY(${rotate.y}deg)` : undefined,
        transition: tilt ? "transform 0.15s ease-out" : undefined,
        ...externalStyle,
      }}
      className={twMerge(
        clsx(
          "glass-panel border border-[var(--card-border)] relative overflow-hidden",
          radiusClasses[radius],
          interactive && "glass-panel-interactive cursor-pointer",
          activeGlow !== "none" && glowClasses[activeGlow],
          className
        )
      )}
      {...props}
    >
      {/* Top Hairline Light Reflection */}
      <div className="absolute inset-x-0 top-0 h-[1px] bg-gradient-to-r from-transparent via-white/20 to-transparent pointer-events-none" />
      {children}
    </div>
  );
}
