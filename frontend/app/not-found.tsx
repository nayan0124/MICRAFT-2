"use client";

import React from "react";
import Link from "next/link";
import { ClayButton } from "@/components/ui/ClayButton";
import { Building2, ArrowLeft, Search } from "lucide-react";

export default function NotFound() {
  return (
    <div className="min-h-[70vh] flex items-center justify-center px-4">
      <div className="max-w-md w-full text-center space-y-6">
        <div className="w-16 h-16 rounded-2xl bg-cyan-500/15 border border-cyan-500/30 flex items-center justify-center mx-auto text-cyan-600 dark:text-cyan-400 shadow-xl">
          <Building2 className="w-8 h-8" />
        </div>
        <div className="space-y-2">
          <span className="text-xs font-mono font-extrabold text-cyan-600 dark:text-cyan-400 uppercase tracking-widest">
            Error 404
          </span>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[var(--foreground)] tracking-tight">
            Page Not Found
          </h1>
          <p className="text-sm text-[var(--foreground-secondary)] leading-relaxed">
            The lead, report, or intelligence page you requested could not be located in the Micraft system.
          </p>
        </div>
        <div className="flex items-center justify-center gap-3 pt-2">
          <Link href="/leads">
            <ClayButton variant="primary">
              <ArrowLeft className="w-4 h-4" />
              <span>Back to Leads</span>
            </ClayButton>
          </Link>
          <Link href="/discovery">
            <ClayButton variant="ghost">
              <Search className="w-4 h-4" />
              <span>Discover Companies</span>
            </ClayButton>
          </Link>
        </div>
      </div>
    </div>
  );
}
