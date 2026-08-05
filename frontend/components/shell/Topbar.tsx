"use client";

import React, { useState } from "react";
import { ThemeToggle } from "./ThemeToggle";
import { useAuth } from "@/lib/AuthContext";
import { LogOut, Shield, Search, Bell, Sparkles } from "lucide-react";

export function Topbar() {
  const { user, logout } = useAuth();
  const [searchQuery, setSearchQuery] = useState("");

  return (
    <header className="h-16 glass-card bg-[#0B0E17]/80 dark:bg-[#0B0E17]/90 border border-white/10 px-6 flex items-center justify-between sticky top-4 z-20 shadow-xl rounded-2xl my-4">
      {/* Search Input */}
      <div className="flex-1 max-w-md relative hidden sm:block">
        <Search className="w-4 h-4 text-[#88D20C] absolute left-3.5 top-1/2 -translate-y-1/2" />
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Search companies, decision-makers, or software needs..."
          className="w-full pl-10 pr-4 py-2 bg-white/5 border border-white/10 rounded-xl text-xs text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-[#88D20C] focus:ring-1 focus:ring-[#88D20C] transition-all"
        />
      </div>

      <div className="flex items-center gap-3 ml-auto">
        <div className="hidden md:flex items-center gap-2 px-3 py-1 rounded-full text-xs font-bold bg-[#88D20C]/15 text-[#88D20C] border border-[#88D20C]/30">
          <Sparkles className="w-3.5 h-3.5 text-[#88D20C]" />
          <span>Micraft B2B Intelligence</span>
        </div>

        {user && (
          <div className="hidden lg:flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-white/5 text-foreground border border-white/10">
            <Shield className="w-3.5 h-3.5 text-[#88D20C]" />
            <span>{user.role}</span>
          </div>
        )}

        <button
          className="p-2 rounded-xl bg-white/5 border border-white/10 text-muted-foreground hover:text-foreground relative transition-colors cursor-pointer"
          title="Notifications"
        >
          <Bell className="w-4 h-4" />
          <span className="w-2 h-2 rounded-full bg-[#88D20C] absolute top-1.5 right-1.5" />
        </button>

        <ThemeToggle />

        {user && (
          <button
            onClick={logout}
            className="p-2 sm:px-3 sm:py-2 rounded-xl bg-rose-500/15 hover:bg-rose-500/25 border border-rose-500/30 text-rose-400 font-bold text-xs flex items-center gap-1.5 transition-colors cursor-pointer"
            title="Log Out"
          >
            <LogOut className="w-4 h-4 text-rose-400" />
            <span className="hidden sm:inline">Logout</span>
          </button>
        )}
      </div>
    </header>
  );
}
