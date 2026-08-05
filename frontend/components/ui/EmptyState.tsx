"use client";

import React, { ReactNode } from "react";

interface EmptyStateProps {
  icon: ReactNode;
  title: string;
  description: string;
  action?: ReactNode;
}

export function EmptyState({ icon, title, description, action }: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center py-12 px-4 glass-card border border-glass-border rounded-xl text-center my-6">
      <div className="text-center">
        <div className="flex justify-center mb-4 text-muted-foreground">{icon}</div>
        <h3 className="text-lg font-extrabold text-foreground mb-2">{title}</h3>
        <p className="text-sm text-muted-foreground mb-6 max-w-md leading-relaxed">{description}</p>
        {action && <div>{action}</div>}
      </div>
    </div>
  );
}
