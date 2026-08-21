"use client";

import React from "react";
import { clsx } from "clsx";
import { twMerge } from "tailwind-merge";

interface PillButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "cyan" | "violet" | "amber" | "emerald" | "secondary" | "ghost";
  size?: "sm" | "md" | "lg";
  glow?: boolean;
  children: React.ReactNode;
}

export function PillButton({
  variant = "cyan",
  size = "md",
  glow = true,
  children,
  className,
  ...props
}: PillButtonProps) {
  const variantClasses = {
    cyan: "bg-gradient-to-r from-cyan-400 to-cyan-500 text-slate-950 font-bold hover:from-cyan-300 hover:to-cyan-400",
    violet: "bg-gradient-to-r from-violet-500 to-purple-600 text-white font-bold hover:from-violet-400 hover:to-purple-500",
    amber: "bg-gradient-to-r from-amber-500 to-orange-500 text-slate-950 font-bold hover:from-amber-400 hover:to-orange-400",
    emerald: "bg-gradient-to-r from-emerald-500 to-teal-600 text-white font-bold hover:from-emerald-400 hover:to-teal-500",
    secondary: "bg-[var(--surface-elevated)] text-[var(--foreground)] border border-[var(--border-subtle)] hover:bg-[var(--card-hover)] font-semibold",
    ghost: "bg-transparent text-[var(--foreground-secondary)] hover:text-[var(--foreground)] hover:bg-[var(--surface-elevated)] font-medium",
  };

  const glowClasses = {
    cyan: "shadow-[0_0_24px_rgba(34,211,238,0.4)]",
    violet: "shadow-[0_0_24px_rgba(139,92,246,0.4)]",
    amber: "shadow-[0_0_24px_rgba(245,158,11,0.4)]",
    emerald: "shadow-[0_0_24px_rgba(34,197,94,0.4)]",
    secondary: "",
    ghost: "",
  };

  const sizeClasses = {
    sm: "px-3.5 py-1.5 text-xs gap-1.5",
    md: "px-5 py-2.5 text-sm gap-2",
    lg: "px-6 py-3.5 text-base gap-3",
  };

  return (
    <button
      className={twMerge(
        clsx(
          "inline-flex items-center justify-center rounded-full transition-all duration-200 cursor-pointer active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed",
          variantClasses[variant],
          glow && glowClasses[variant],
          sizeClasses[size],
          className
        )
      )}
      {...props}
    >
      {children}
    </button>
  );
}
