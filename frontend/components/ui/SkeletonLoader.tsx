"use client";

import React from "react";

interface SkeletonLoaderProps {
  type?: "card" | "line" | "table";
  count?: number;
  className?: string;
}

export function SkeletonLoader({ type = "card", count = 1, className = "" }: SkeletonLoaderProps) {
  const items = Array.from({ length: count });

  return (
    <>
      {items.map((_, index) => (
        <div
          key={index}
          className={`rounded-2xl bg-white/5 border border-white/10 animate-pulse relative overflow-hidden ${
            type === "card"
              ? "h-40 w-full"
              : type === "table"
              ? "h-12 w-full"
              : "h-6 w-full"
          } ${className}`}
        >
          <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent -translate-x-full animate-flow-beam" />
        </div>
      ))}
    </>
  );
}

