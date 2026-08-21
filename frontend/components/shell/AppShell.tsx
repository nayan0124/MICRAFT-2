"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Sidebar } from "@/components/shell/Sidebar";
import { TopBar } from "@/components/shell/Topbar";
import { LayoutDashboard, Compass, Zap, BarChart3, Menu } from "lucide-react";

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();

  const mobileNavItems = [
    { name: "Home", href: "/", icon: LayoutDashboard },
    { name: "Leads", href: "/leads", icon: Compass },
    { name: "AI Insights", href: "/ai-insights", icon: Zap },
    { name: "Analytics", href: "/analytics", icon: BarChart3 },
    { name: "More", href: "/settings", icon: Menu },
  ];

  const isAuthPage = pathname === "/signup" || pathname === "/login";

  if (isAuthPage) {
    return <>{children}</>;
  }

  return (
    <div className="min-h-screen flex flex-col md:flex-row bg-[var(--background)] text-[var(--foreground)] font-sans selection:bg-cyan-500/30 selection:text-cyan-200 transition-colors duration-300">
      {/* Desktop Sidebar Navigation */}
      <div className="hidden md:block">
        <Sidebar />
      </div>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0 min-h-screen">
        <TopBar />
        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto pb-24 md:pb-8">
          {children}
        </main>
      </div>

      {/* Mobile Bottom Navigation Bar (Companion View from Mockup) */}
      <div className="md:hidden fixed bottom-0 inset-x-0 z-40 bg-[var(--card)]/95 backdrop-blur-xl border-t border-[var(--card-border)] px-4 py-2 flex items-center justify-around">
        {mobileNavItems.map((item) => {
          const isActive = pathname === item.href;
          const Icon = item.icon;

          return (
            <Link key={item.name} href={item.href}>
              <div className="flex flex-col items-center gap-1 cursor-pointer py-1 px-3">
                <div
                  className={`w-8 h-8 rounded-full flex items-center justify-center transition-all ${
                    isActive
                      ? "bg-cyan-500/20 text-cyan-400 border border-cyan-400/40 shadow-[0_0_12px_rgba(34,211,238,0.4)]"
                      : "text-slate-400"
                  }`}
                >
                  <Icon className="w-4 h-4" />
                </div>
                <span
                  className={`text-[10px] font-medium ${
                    isActive ? "text-cyan-400 font-bold" : "text-slate-400"
                  }`}
                >
                  {item.name}
                </span>
              </div>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
