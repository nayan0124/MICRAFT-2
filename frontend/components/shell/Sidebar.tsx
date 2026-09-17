"use client";

import React, { useState, useRef, useEffect } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { clsx } from "clsx";
import { motion, AnimatePresence } from "framer-motion";
import {
  LayoutDashboard,
  Compass,
  Zap,
  Send,
  BarChart3,
  Building2,
  Brain,
  FileSpreadsheet,
  Settings,
  ChevronDown,
  ChevronRight,
  Cpu,
  LogOut,
  Check,
  Users,
  ArrowLeft,
  Layers,
  Clock,
  SlidersHorizontal,
} from "lucide-react";

import { useAuth } from "@/lib/AuthContext";

const FALLBACK_USER = {
  id: 0,
  name: "Micraft User",
  role: "Sales Owner",
  initials: "MU",
  email: "user@micraft.solutions",
};


export function Sidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const { user, login, logout } = useAuth();

  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const displayUser = user
    ? {
        name: user.full_name,
        role: ["Admin", "admin", "ADMIN"].includes(user.role) ? "Admin" : "Sales Owner",
        initials: user.full_name
          ? user.full_name
              .split(" ")
              .map((n) => n[0])
              .join("")
              .slice(0, 2)
              .toUpperCase()
          : "U",
        email: user.email,
      }
    : FALLBACK_USER;

  const handleLogout = () => {
    setIsProfileOpen(false);
    logout();
    router.push("/login");
  };

  useEffect(() => {
    setIsProfileOpen(false);
  }, [pathname]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setIsProfileOpen(false);
      }
    };
    const handleClickOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setIsProfileOpen(false);
      }
    };
    document.addEventListener("keydown", handleKeyDown);
    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  const navItems = [
    { name: "Dashboard", href: "/", icon: LayoutDashboard },
    { name: "Lead Discovery", href: "/discovery", icon: Compass },
    { name: "Companies", href: "/companies", icon: Building2 },
    { name: "Leads Explorer", href: "/leads", icon: SlidersHorizontal },
    { name: "Opportunities", href: "/opportunities", icon: Zap },
    { name: "AI Insights", href: "/ai-insights", icon: Brain },
    { name: "Sales Pipeline", href: "/pipeline", icon: Layers },
    { name: "AI Outreach", href: "/outreach", icon: Send },
    { name: "Follow-Ups", href: "/follow-ups", icon: Clock },
    { name: "Reports", href: "/reports", icon: FileSpreadsheet },
    { name: "Analytics", href: "/analytics", icon: BarChart3 },
    { name: "Settings", href: "/settings", icon: Settings },
  ];

  const isCurrentItemActive = (href: string) => {
    if (href === "/") {
      return pathname === "/";
    }
    if (pathname === href || pathname.startsWith(href + "/")) {
      return true;
    }
    // Deep record routing: /company/[id] belongs to /companies
    if (href === "/companies" && pathname.startsWith("/company/")) {
      return true;
    }
    return false;
  };

  return (
    <aside className="w-64 h-screen sticky top-0 flex flex-col justify-between p-4 bg-[var(--card)] border-r border-[var(--card-border)] z-40 shrink-0 animate-fade-in transition-colors duration-300">
      <div className="space-y-4 flex flex-col min-h-0 flex-1">
        {/* Logo Brand Header - Clickable to Dashboard */}
        <Link
          href="/"
          aria-label="Go to Dashboard"
          className="flex items-center gap-3 px-2.5 py-2 rounded-xl cursor-pointer transition-all duration-200 group hover:bg-cyan-500/[0.06] border border-transparent hover:border-cyan-500/20 focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--card)] shrink-0"
        >
          <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-cyan-500 via-teal-400 to-cyan-300 p-0.5 shadow-[0_0_20px_rgba(34,211,238,0.5)] flex items-center justify-center shrink-0 transition-transform duration-200 group-hover:scale-105">
            <div className="w-full h-full rounded-[10px] bg-slate-950 flex items-center justify-center">
              <Cpu className="w-4 h-4 text-cyan-400 animate-pulse" />
            </div>
          </div>
          <div className="flex flex-col min-w-0">
            <h1 className="font-extrabold text-sm tracking-tight text-[var(--foreground)] flex items-center gap-1.5 group-hover:text-cyan-400 transition-colors">
              Micraft AI
            </h1>
            <span className="text-[9px] font-semibold text-cyan-600 dark:text-cyan-400 uppercase tracking-widest truncate">
              Lead Intelligence OS
            </span>
          </div>
        </Link>

        {/* Navigation Items - Scrollable if viewport is tight */}
        <nav className="space-y-0.5 overflow-y-auto pr-1 flex-1 no-scrollbar">
          {navItems.map((item) => {
            const isActive = isCurrentItemActive(item.href);
            const Icon = item.icon;

            return (
              <Link key={item.name} href={item.href}>
                <div
                  className={clsx(
                    "flex items-center gap-2.5 px-3 py-2 rounded-xl font-medium text-xs transition-all duration-200 cursor-pointer group relative overflow-hidden",
                    isActive
                      ? "bg-gradient-to-r from-cyan-500/20 via-cyan-500/10 to-transparent text-cyan-600 dark:text-cyan-300 border-l-2 border-cyan-500 font-bold shadow-[0_0_12px_rgba(34,211,238,0.12)]"
                      : "text-[var(--foreground-secondary)] hover:text-[var(--foreground)] hover:bg-[var(--surface-elevated)]"
                  )}
                >
                  <Icon
                    className={clsx(
                      "w-4 h-4 transition-transform duration-200 group-hover:scale-110 shrink-0",
                      isActive ? "text-cyan-500" : "text-[var(--foreground-secondary)] group-hover:text-cyan-500"
                    )}
                  />
                  <span className="truncate">{item.name}</span>
                </div>
              </Link>
            );
          })}
        </nav>
      </div>

      {/* Footer Widgets: User Profile & AI Engine Status */}
      <div className="space-y-3 pt-4 border-t border-[var(--card-border)]">
        {/* Profile Trigger & Perfectly Anchored Popover */}
        <div className="relative" ref={dropdownRef}>
          {/* Active Profile Dropdown Panel - Full Opacity to Prevent Bleed-Through */}
          <AnimatePresence>
            {isProfileOpen && (
              <motion.div
                initial={{ opacity: 0, scale: 0.98, y: 8 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.98, y: 8 }}
                transition={{ duration: 0.18, ease: "easeOut" }}
                style={{ transformOrigin: "bottom center" }}
                className="absolute bottom-full left-0 right-0 mb-2 w-full rounded-2xl overflow-hidden z-50 bg-white dark:bg-[#0B0F17] border border-slate-200 dark:border-white/15 shadow-[0_20px_50px_rgba(0,0,0,0.5)] dark:shadow-[0_20px_50px_rgba(0,0,0,0.8)] text-[var(--foreground)]"
              >
                {/* Top Accent Gradient Bar */}
                <div className="h-0.5 w-full bg-gradient-to-r from-cyan-400 via-teal-400 to-indigo-500 shrink-0" />

                {/* Identity Header Section */}
                <div className="flex items-center gap-3 px-3.5 py-3 bg-slate-50/60 dark:bg-white/[0.03]">
                  <div
                    className="w-9 h-9 rounded-full flex items-center justify-center font-bold text-white text-xs shrink-0 shadow-md ring-2 ring-white/10"
                    style={{ background: "linear-gradient(135deg, #7C6AE8, #5B4FD6)" }}
                  >
                    {displayUser.initials}
                  </div>
                  <div className="min-w-0 flex-1 space-y-0.5">
                    <div className="flex items-center justify-between gap-1.5">
                      <span className="text-xs font-bold text-[var(--foreground)] truncate">
                        {displayUser.name}
                      </span>
                      <span className="shrink-0 px-2 py-0.5 rounded-full text-[9px] font-extrabold uppercase tracking-wider bg-cyan-400/10 text-cyan-700 dark:text-cyan-300 border border-cyan-400/25">
                        {displayUser.role === "Admin" ? "ADMIN" : "SALES"}
                      </span>
                    </div>
                    <div className="text-[11px] text-[var(--foreground-secondary)] truncate">
                      {displayUser.email}
                    </div>
                  </div>
                </div>

                {/* Single Subtle Divider */}
                <div className="h-px bg-slate-100 dark:bg-white/10" />

                {/* Log Out Action */}
                <div className="p-1.5">
                  <button
                    onClick={handleLogout}
                    className="w-full flex items-center justify-between gap-2.5 px-3 py-2 rounded-xl text-xs font-bold text-rose-500 dark:text-rose-400 hover:bg-rose-500/10 transition-colors cursor-pointer group text-left"
                  >
                    <div className="flex items-center gap-2.5">
                      <LogOut className="w-4 h-4 text-rose-500 dark:text-rose-400 group-hover:scale-110 transition-transform shrink-0" />
                      <span>Log Out</span>
                    </div>
                    <ChevronRight className="w-3.5 h-3.5 text-rose-400/60 group-hover:text-rose-400 group-hover:translate-x-0.5 transition-all" />
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Profile Trigger Pill */}
          <button
            onClick={() => setIsProfileOpen((prev) => !prev)}
            aria-haspopup="menu"
            aria-expanded={isProfileOpen}
            aria-label="User account menu"
            className={clsx(
              "w-full flex items-center justify-between p-2.5 rounded-2xl bg-[var(--surface-elevated)] border transition-all cursor-pointer select-none text-left focus-visible:ring-2 focus-visible:ring-cyan-500 focus-visible:outline-none",
              isProfileOpen
                ? "border-cyan-500 shadow-[0_0_20px_rgba(34,211,238,0.3)] bg-cyan-950/20"
                : "border-[var(--border-subtle)] hover:border-cyan-500/50 hover:bg-[var(--card-hover)]"
            )}
          >
            <div className="flex items-center gap-2.5 min-w-0">
              <div
                className="w-8 h-8 rounded-full text-white font-bold text-xs flex items-center justify-center shrink-0 shadow-md"
                style={{ background: "linear-gradient(135deg, #7C6AE8, #5B4FD6)" }}
              >
                {displayUser.initials}
              </div>
              <div className="flex flex-col text-left min-w-0">
                <span className="text-xs font-bold text-[var(--foreground)] truncate max-w-[100px]">{displayUser.name}</span>
                <span className="text-[10px] text-[var(--foreground-secondary)]">{displayUser.role}</span>
              </div>
            </div>
            <motion.div animate={{ rotate: isProfileOpen ? 180 : 0 }} transition={{ duration: 0.2 }}>
              <ChevronDown className={clsx("w-4 h-4 transition-colors", isProfileOpen ? "text-cyan-400" : "text-[var(--foreground-secondary)]")} />
            </motion.div>
          </button>
        </div>

        {/* AI Engine LIVE Status Card */}
        <div className="p-3 rounded-2xl bg-white dark:bg-[#0B0F17] border border-[#E2E8F0] dark:border-cyan-500/30 shadow-sm dark:shadow-md space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-extrabold text-[#0F172A] dark:text-white">AI Engine</span>
            <span className="px-2 py-0.5 rounded-full text-[9px] font-mono font-bold bg-[#ECFDF5] dark:bg-emerald-500/20 text-[#047857] dark:text-emerald-400 border border-emerald-200 dark:border-emerald-500/40 flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 dark:bg-emerald-400 pulsing-dot" />
              LIVE
            </span>
          </div>

          <div className="flex items-center gap-2.5 pt-1">
            <div className="w-9 h-9 rounded-xl bg-[#ECFEFF] dark:bg-cyan-500/20 border border-cyan-200 dark:border-cyan-400/40 flex items-center justify-center shrink-0">
              <Cpu className="w-5 h-5 text-[#0891B2] dark:text-cyan-400 animate-spin-slow" />
            </div>
            <div className="flex flex-col text-left">
              <span className="text-[11px] font-bold text-[#0F172A] dark:text-slate-300">Scanning signals</span>
              <span className="text-[10px] font-mono font-extrabold text-[#0891B2] dark:text-cyan-400">1.2M+ sources</span>
            </div>
          </div>
        </div>
      </div>
    </aside>
  );
}
