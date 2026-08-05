"use client";

import React from "react";
import { motion, HTMLMotionProps } from "framer-motion";
import { cardHoverVariants } from "@/lib/motion";
import { clsx } from "clsx";

interface GlassCardProps extends HTMLMotionProps<"div"> {
  children: React.ReactNode;
  interactive?: boolean;
  glow?: boolean;
  className?: string;
}

export function GlassCard({
  children,
  interactive = true,
  glow = true,
  className = "",
  ...props
}: GlassCardProps) {
  return (
    <motion.div
      variants={interactive ? cardHoverVariants : undefined}
      initial="rest"
      whileHover={interactive ? "hover" : undefined}
      whileTap={interactive ? "tap" : undefined}
      className={clsx(
        "glass-panel p-6 relative overflow-hidden transition-all duration-200",
        glow && "glass-panel-glow",
        interactive && "cursor-pointer select-none",
        className
      )}
      {...props}
    >
      {/* Specular highlight border accent */}
      <div className="absolute inset-0 pointer-events-none rounded-[20px] border border-white/10" />
      {children}
    </motion.div>
  );
}
