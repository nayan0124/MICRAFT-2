"use client";

import React from "react";
import { motion, HTMLMotionProps, Variants } from "framer-motion";
import { buttonSpringVariants } from "@/lib/motion";
import { clsx } from "clsx";

interface ClayButtonProps extends HTMLMotionProps<"button"> {
  children: React.ReactNode;
  variant?: "primary" | "secondary" | "pink" | "cyan" | "ghost" | "glass" | "danger";
  size?: "sm" | "md" | "lg";
  isShimmering?: boolean;
  className?: string;
}

/* ─── INNER TEXT SLIDE TO RIGHT VARIANT ON CLICK/TAP ─── */
const buttonTextSlideVariants: Variants = {
  rest: { x: 0 },
  hover: { x: 0 },
  tap: {
    x: 6,
    transition: { type: "spring", stiffness: 450, damping: 20 },
  },
};

export function ClayButton({
  children,
  variant = "primary",
  size = "md",
  isShimmering = false,
  className = "",
  disabled,
  ...props
}: ClayButtonProps) {
  const variantStyles = {
    primary: "electric-button-primary text-white font-bold shadow-md shadow-[#04344C]/30",
    secondary: "electric-button-secondary font-bold shadow-sm",
    pink: "bg-gradient-to-r from-[#04344C] to-[#0A5B82] text-[#B0EDF9] border border-[#B0EDF9]/40 font-bold shadow-md shadow-[#04344C]/30",
    cyan: "bg-[#B0EDF9] hover:bg-[#8FE5F5] text-[#04344C] font-bold border border-[#04344C]/50 shadow-md shadow-[#B0EDF9]/30",
    ghost: "bg-transparent hover:bg-[#B0EDF9]/20 dark:hover:bg-white/10 text-[#04344C] dark:text-[#B0EDF9] hover:text-[#04344C] dark:hover:text-white font-bold backdrop-blur-md border border-transparent",
    glass: "bg-[#B0EDF9]/20 dark:bg-white/10 hover:bg-[#B0EDF9]/35 dark:hover:bg-white/20 text-[#04344C] dark:text-[#B0EDF9] font-bold border border-[#04344C]/25 dark:border-white/20 backdrop-blur-md shadow-sm",
    danger: "bg-rose-600 hover:bg-rose-500 text-white font-bold shadow-md shadow-rose-600/30",
  };

  const sizeStyles = {
    sm: "px-3.5 py-1.5 text-xs rounded-xl gap-1.5",
    md: "px-4 py-2 text-sm rounded-2xl gap-2",
    lg: "px-6 py-3 text-base rounded-3xl gap-2.5",
  };

  return (
    <motion.button
      variants={buttonSpringVariants}
      initial="rest"
      whileHover={disabled ? undefined : "hover"}
      whileTap={disabled ? undefined : "tap"}
      disabled={disabled}
      className={clsx(
        "relative overflow-hidden inline-flex items-center justify-center font-bold tracking-tight transition-all duration-150 select-none cursor-pointer",
        variantStyles[variant],
        sizeStyles[size],
        disabled && "opacity-50 cursor-not-allowed pointer-events-none",
        className
      )}
      {...props}
    >
      {isShimmering && (
        <motion.div
          initial={{ x: "-100%" }}
          animate={{ x: "200%" }}
          transition={{ duration: 1.5, repeat: Infinity, ease: "linear" }}
          className="absolute inset-0 bg-gradient-to-r from-transparent via-white/25 to-transparent pointer-events-none"
        />
      )}
      <motion.span
        variants={buttonTextSlideVariants}
        className="relative z-10 flex items-center gap-2 font-bold"
      >
        {children}
      </motion.span>
    </motion.button>
  );
}
