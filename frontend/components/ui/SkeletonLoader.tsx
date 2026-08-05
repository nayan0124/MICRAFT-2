"use client";

import React from "react";
import { motion } from "framer-motion";

interface SkeletonLoaderProps {
  type: "card" | "line" | "circle" | "table-row" | "list";
  count?: number;
  className?: string;
}

export function SkeletonLoader({ type, count = 1, className = "" }: SkeletonLoaderProps) {
  const shimmerVariants = {
    initial: { opacity: 0.5 },
    animate: {
      opacity: [0.5, 0.9, 0.5],
      transition: { duration: 1.5, repeat: Infinity, ease: "easeInOut" as const },
    },
  };

  const renderSkeleton = () => {
    switch (type) {
      case "card":
        return Array.from({ length: count }).map((_, i) => (
          <motion.div
            key={i}
            variants={shimmerVariants}
            initial="initial"
            animate="animate"
            className={`rounded-lg bg-glass-fill border border-glass-border p-6 space-y-4 shadow-sm ${className}`}
          >
            <div className="h-6 w-32 rounded-md bg-white/10" />
            <div className="space-y-2">
              <div className="h-4 w-full rounded-md bg-white/10" />
              <div className="h-4 w-5/6 rounded-md bg-white/10" />
            </div>
            <div className="flex gap-2 pt-2">
              <div className="h-8 w-20 rounded-md bg-white/10" />
              <div className="h-8 w-20 rounded-md bg-white/10" />
            </div>
          </motion.div>
        ));

      case "line":
        return Array.from({ length: count }).map((_, i) => (
          <motion.div
            key={i}
            variants={shimmerVariants}
            initial="initial"
            animate="animate"
            className={`h-4 w-full rounded-md bg-white/10 mb-2 ${className}`}
          />
        ));

      case "circle":
        return (
          <motion.div
            variants={shimmerVariants}
            initial="initial"
            animate="animate"
            className={`h-12 w-12 rounded-full bg-white/10 ${className}`}
          />
        );

      case "table-row":
        return Array.from({ length: count }).map((_, i) => (
          <motion.div
            key={i}
            variants={shimmerVariants}
            initial="initial"
            animate="animate"
            className={`flex items-center gap-4 py-4 px-4 border-b border-glass-border ${className}`}
          >
            <div className="h-5 w-24 rounded-md bg-white/10" />
            <div className="h-5 flex-1 rounded-md bg-white/10" />
            <div className="h-5 w-24 rounded-md bg-white/10" />
            <div className="h-5 w-16 rounded-md bg-white/10" />
          </motion.div>
        ));

      case "list":
        return Array.from({ length: count }).map((_, i) => (
          <motion.div
            key={i}
            variants={shimmerVariants}
            initial="initial"
            animate="animate"
            className={`rounded-lg bg-glass-fill border border-glass-border p-4 mb-3 space-y-3 ${className}`}
          >
            <div className="h-5 w-40 rounded-md bg-white/10" />
            <div className="h-4 w-full rounded-md bg-white/10" />
            <div className="h-4 w-4/5 rounded-md bg-white/10" />
          </motion.div>
        ));

      default:
        return null;
    }
  };

  return <div className="space-y-3">{renderSkeleton()}</div>;
}
