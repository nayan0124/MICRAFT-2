"use client";

import React, { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import {
  LayoutDashboard,
  Compass,
  Database,
  Kanban,
  CalendarCheck,
  UploadCloud,
  FileCheck2,
  BarChart3,
  ShieldCheck,
  Bot,
  Menu,
  X,
  Sparkles
} from "lucide-react";
import { useAuth } from "@/lib/AuthContext";

export function Sidebar() {
  const pathname = usePathname();
  const { user } = useAuth();
  const [isOpen, setIsOpen] = useState(false);

  const navItems = [
    { label: "Overview", href: "/", icon: LayoutDashboard },
    { label: "Discover Leads", href: "/discovery", icon: Compass },
    { label: "Lead Database", href: "/database", icon: Database },
    { label: "Sales Pipeline", href: "/pipeline", icon: Kanban },
    { label: "Follow-ups", href: "/follow-ups", icon: CalendarCheck },
    { label: "Data Import", href: "/import", icon: UploadCloud },
    { label: "Review Queue", href: "/review", icon: FileCheck2 },
    { label: "AI Command Center", href: "/ai-search", icon: Bot },
    { label: "Analytics", href: "/analytics", icon: BarChart3 },
  ];

  return (
    <>
      {/* Mobile drawer toggle button */}
      <div className="fixed top-4 left-4 z-50 lg:hidden">
        <button
          onClick={() => setIsOpen(!isOpen)}
          className="p-2 rounded-xl bg-[#141824] border border-white/10 text-foreground shadow-lg"
          aria-label="Toggle Navigation Menu"
        >
          {isOpen ? <X className="w-5 h-5 text-[#88D20C]" /> : <Menu className="w-5 h-5 text-[#88D20C]" />}
        </button>
      </div>

      {/* Sidebar navigation */}
      <aside
        className={`fixed left-0 top-0 h-screen w-64 glass-card bg-[#0B0E17]/90 dark:bg-[#0B0E17]/95 border-r border-white/10 flex flex-col justify-between p-4 z-40 transition-transform duration-300 ${
          isOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"
        }`}
      >
        <div>
          {/* Brand Header */}
          <div className="flex items-center gap-3 px-3 py-4 mb-4 border-b border-white/10">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#88D20C] to-[#00D9FF] flex items-center justify-center font-black text-[#030202] text-xl shadow-md shadow-[#88D20C]/20 shrink-0">
              M
            </div>
            <div>
              <h1 className="font-extrabold text-base tracking-tight leading-tight text-foreground flex items-center gap-1.5">
                Micraft <Sparkles className="w-3.5 h-3.5 text-[#88D20C]" />
              </h1>
              <p className="text-[10px] font-extrabold uppercase tracking-wider text-[#88D20C]">
                Lead Intelligence
              </p>
            </div>
          </div>

          {/* Navigation Links */}
          <nav className="space-y-1 overflow-y-auto max-h-[calc(100vh-180px)] pr-1">
            {navItems.map((item, index) => {
              const Icon = item.icon;
              const isActive =
                pathname === item.href ||
                (item.href !== "/" && pathname.startsWith(item.href));

              return (
                <Link key={item.label} href={item.href} onClick={() => setIsOpen(false)}>
                  <motion.div
                    whileHover={{ x: 3 }}
                    whileTap={{ scale: 0.98 }}
                    className={`flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-bold transition-all duration-150 ${
                      isActive
                        ? "text-[#030202] bg-[#88D20C] shadow-md shadow-[#88D20C]/30 font-extrabold"
                        : "text-muted-foreground hover:text-foreground hover:bg-white/5"
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <Icon className={`w-4 h-4 ${isActive ? "text-[#030202]" : "text-[#88D20C]"}`} />
                      <span>{item.label}</span>
                    </div>
                  </motion.div>
                </Link>
              );
            })}
          </nav>
        </div>

        {/* User Footer Profile */}
        {user && (
          <div className="p-3 rounded-xl flex items-center gap-3 bg-white/5 border border-white/10 mt-auto">
            <div className="w-8 h-8 rounded-lg text-[#030202] font-black text-xs shadow-md bg-[#88D20C] flex items-center justify-center">
              {user.full_name.charAt(0)}
            </div>
            <div className="flex-1 overflow-hidden">
              <p className="text-xs font-bold truncate text-foreground">
                {user.full_name}
              </p>
              <div className="flex items-center gap-1 mt-0.5">
                <ShieldCheck className="w-3.5 h-3.5 text-[#88D20C]" />
                <span className="text-[10px] font-semibold truncate text-muted-foreground">
                  {user.role}
                </span>
              </div>
            </div>
          </div>
        )}
      </aside>

      {/* Mobile backdrop overlay */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setIsOpen(false)}
            className="fixed inset-0 bg-black/60 backdrop-blur-sm z-30 lg:hidden"
          />
        )}
      </AnimatePresence>
    </>
  );
}
