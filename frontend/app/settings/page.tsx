"use client";

import React from "react";
import { Settings, Moon, Sun, Key, ShieldCheck, User } from "lucide-react";
import { GlassCard } from "@/components/ui/GlassCard";
import { useTheme } from "@/components/theme-provider";
import { PillButton } from "@/components/ui/PillButton";

export default function SettingsPage() {
  const { theme, toggleTheme } = useTheme();

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-extrabold text-[var(--foreground)] tracking-tight flex items-center gap-2">
          <Settings className="w-7 h-7 text-cyan-500" />
          <span>Platform Settings &amp; Preferences</span>
        </h1>
        <p className="text-xs sm:text-sm text-[var(--foreground-secondary)] mt-1">
          Manage system theme, user account profiles, and API integration credentials.
        </p>
      </div>

      {/* Theme Settings Card */}
      <GlassCard className="p-6 space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-cyan-500/20 text-cyan-600 dark:text-cyan-400 flex items-center justify-center">
              {theme === "dark" ? <Moon className="w-5 h-5" /> : <Sun className="w-5 h-5" />}
            </div>
            <div>
              <h2 className="text-sm font-bold text-[var(--foreground)]">Interface Theme Mode</h2>
              <p className="text-xs text-[var(--foreground-secondary)]">Switch between dark obsidian glass and warm paper light mode</p>
            </div>
          </div>

          <PillButton variant="secondary" size="sm" onClick={toggleTheme}>
            <span>Toggle {theme === "dark" ? "Light" : "Dark"} Mode</span>
          </PillButton>
        </div>
      </GlassCard>

      {/* Profile Info */}
      <GlassCard className="p-6 space-y-4">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-violet-500/20 text-violet-600 dark:text-violet-400 flex items-center justify-center">
            <User className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-sm font-bold text-[var(--foreground)]">Active User Profile</h2>
            <p className="text-xs text-[var(--foreground-secondary)]">Nayan Nemade (nayan@micraft.solutions)</p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs font-mono pt-2">
          <div className="p-3 rounded-xl bg-[var(--surface-elevated)] border border-[var(--border-subtle)]">
            <span className="text-[10px] text-[var(--foreground-secondary)] uppercase">Role</span>
            <div className="text-sm font-bold text-[var(--foreground)]">Platform Administrator</div>
          </div>
          <div className="p-3 rounded-xl bg-[var(--surface-elevated)] border border-[var(--border-subtle)]">
            <span className="text-[10px] text-[var(--foreground-secondary)] uppercase">Security Token</span>
            <div className="text-sm font-bold text-emerald-600 dark:text-emerald-400">JWT OAuth2 Active</div>
          </div>
        </div>
      </GlassCard>

      {/* API Key Integration */}
      <GlassCard className="p-6 space-y-4">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-amber-500/20 text-amber-600 dark:text-amber-400 flex items-center justify-center">
            <Key className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-sm font-bold text-[var(--foreground)]">FastAPI Backend Endpoint</h2>
            <p className="text-xs text-[var(--foreground-secondary)]">Target host: http://localhost:8000/api/v1</p>
          </div>
        </div>
      </GlassCard>
    </div>
  );
}
