"use client";

import React from "react";
import { PillButton } from "@/components/ui/PillButton";

interface ClayButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "secondary" | "ghost" | "cyan" | "violet" | "amber" | "emerald";
  size?: "sm" | "md" | "lg";
  children: React.ReactNode;
}

export function ClayButton({
  variant = "primary",
  size = "md",
  children,
  className,
  ...props
}: ClayButtonProps) {
  const mappedVariant = variant === "primary" ? "cyan" : (variant === "ghost" ? "ghost" : (variant as any));
  return (
    <PillButton variant={mappedVariant} size={size} className={className} {...props}>
      {children}
    </PillButton>
  );
}
