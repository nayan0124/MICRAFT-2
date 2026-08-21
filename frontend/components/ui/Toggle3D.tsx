"use client";

import React from "react";
import { motion } from "framer-motion";
import { clsx } from "clsx";

interface Toggle3DProps {
  checked: boolean;
  onChange: (checked: boolean) => void;
  label?: string;
  disabled?: boolean;
  size?: "sm" | "md" | "lg";
  className?: string;
}

export function Toggle3D({
  checked,
  onChange,
  label,
  disabled = false,
  size = "md",
  className,
}: Toggle3DProps) {
  const sizeConfig = {
    sm: { track: "w-9 h-5 p-0.5", knob: "w-4 h-4", translate: 16 },
    md: { track: "w-12 h-6 p-0.5", knob: "w-5 h-5", translate: 24 },
    lg: { track: "w-14 h-7 p-1", knob: "w-5 h-5", translate: 28 },
  };

  const config = sizeConfig[size] || sizeConfig.md;

  return (
    <label
      className={clsx(
        "inline-flex items-center gap-3 cursor-pointer select-none",
        disabled && "opacity-50 cursor-not-allowed",
        className
      )}
    >
      <div
        onClick={() => !disabled && onChange(!checked)}
        className={clsx(
          "relative rounded-full transition-colors duration-300 flex items-center shadow-inner cursor-pointer",
          config.track,
          checked
            ? "bg-gradient-to-r from-cyan-500 to-teal-400 shadow-[0_0_12px_rgba(34,211,238,0.4)]"
            : "bg-[var(--surface-elevated)] border border-[var(--border-subtle)]"
        )}
      >
        <motion.div
          animate={{
            x: checked ? config.translate : 0,
            scale: checked ? 1.05 : 1,
          }}
          transition={{
            type: "spring",
            stiffness: 500,
            damping: 30,
          }}
          className={clsx(
            "rounded-full bg-white shadow-md flex items-center justify-center pointer-events-none",
            config.knob,
            checked ? "shadow-[0_2px_8px_rgba(0,0,0,0.25)]" : "shadow-[0_1px_4px_rgba(0,0,0,0.15)]"
          )}
        >
          {checked && (
            <div className="w-1.5 h-1.5 rounded-full bg-cyan-600 dark:bg-cyan-500" />
          )}
        </motion.div>
      </div>
      {label && (
        <span className="text-xs sm:text-sm font-medium text-[var(--foreground)]">
          {label}
        </span>
      )}
    </label>
  );
}
