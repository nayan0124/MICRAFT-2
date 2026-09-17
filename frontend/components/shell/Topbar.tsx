"use client";

import React, { useState } from "react";
import { Search, Sun, Moon } from "lucide-react";
import { useTheme } from "@/components/theme-provider";
import { CommandPalette } from "@/components/shell/CommandPalette";
import { NotificationDropdown } from "@/components/shell/NotificationDropdown";

export function TopBar() {
  const { theme, toggleTheme } = useTheme();
  const [isCommandOpen, setIsCommandOpen] = useState(false);

  return (
    <>
      <header className="h-16 px-6 flex items-center justify-between sticky top-0 bg-[var(--card)]/80 backdrop-blur-xl border-b border-[var(--card-border)] z-30 transition-colors duration-300">
        {/* Natural Language Command Palette Search Bar */}
        <div className="flex-1 max-w-xl">
          <div
            onClick={() => setIsCommandOpen(true)}
            role="button"
            tabIndex={0}
            aria-label="Open command palette search"
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                setIsCommandOpen(true);
              }
            }}
            className="flex items-center gap-3 px-4 py-2 rounded-xl bg-white dark:bg-[var(--surface-elevated)] border border-[#E2E8F0] dark:border-[var(--border-subtle)] text-[#94A3B8] dark:text-[var(--foreground-secondary)] hover:text-[#0F172A] dark:hover:text-[var(--foreground)] hover:border-cyan-500/40 cursor-pointer transition-all shadow-sm focus:outline-none focus:ring-2 focus:ring-cyan-600/30 focus:border-cyan-600/40"
          >
            <Search className="w-4 h-4 text-[#64748B] dark:text-cyan-400 shrink-0" />
            <span className="text-xs font-medium truncate flex-1 text-[#64748B] dark:text-[var(--foreground-secondary)]">
              Search companies, leads, technologies...
            </span>
            <kbd className="px-2 py-0.5 rounded-md bg-[#F1F5F9] dark:bg-white/10 text-[10px] font-mono text-[#475569] dark:text-slate-300 font-bold border border-[#E2E8F0] dark:border-white/10">
              ⌘K
            </kbd>
          </div>
        </div>

        {/* Action Controls & Theme Toggle */}
        <div className="flex items-center gap-3">
          {/* Functional Real-Time Notifications Dropdown */}
          <NotificationDropdown />

          {/* Dark / Light Theme Toggle Switch */}
          <button
            onClick={toggleTheme}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                toggleTheme();
              }
            }}
            role="switch"
            aria-checked={theme === "dark"}
            aria-label={`Switch to ${theme === "dark" ? "light" : "dark"} mode`}
            className="flex items-center p-1 rounded-full bg-[var(--surface-elevated)] border border-[var(--border-subtle)] cursor-pointer shadow-inner relative w-16 h-8 transition-colors focus-visible:ring-2 focus-visible:ring-cyan-500 focus-visible:outline-none"
          >
            {/* Background inactive icons */}
            <div className="absolute inset-0 px-2 flex items-center justify-between pointer-events-none">
              <Sun className={`w-3.5 h-3.5 transition-opacity duration-300 ${theme === "dark" ? "text-slate-400 dark:text-slate-600 opacity-40" : "opacity-0"}`} />
              <Moon className={`w-3.5 h-3.5 transition-opacity duration-300 ${theme === "dark" ? "opacity-0" : "text-slate-400 dark:text-slate-600 opacity-40"}`} />
            </div>

            {/* Active sliding thumb */}
            <div
              className={`w-6 h-6 rounded-full bg-gradient-to-r from-cyan-400 to-teal-400 shadow-[0_0_12px_rgba(34,211,238,0.6)] flex items-center justify-center text-slate-950 transition-transform duration-300 relative z-10 ${
                theme === "dark" ? "translate-x-8" : "translate-x-0"
              }`}
            >
              {theme === "dark" ? (
                <Moon className="w-3.5 h-3.5 text-slate-950 fill-current" />
              ) : (
                <Sun className="w-3.5 h-3.5 text-slate-950 fill-current" />
              )}
            </div>
          </button>
        </div>
      </header>

      {/* Command Palette Modal Overlay */}
      <CommandPalette isOpen={isCommandOpen} onClose={() => setIsCommandOpen(false)} />
    </>
  );
}
