"use client";

import React from "react";
import { Sidebar } from "./Sidebar";
import { Topbar } from "./Topbar";
import { motion, AnimatePresence } from "framer-motion";
import { usePathname } from "next/navigation";

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const isLoginPage = pathname === "/login";

  if (isLoginPage) {
    return <main className="min-h-screen relative animated-gradient-bg">{children}</main>;
  }

  return (
    <div className="min-h-screen flex bg-background text-foreground relative overflow-x-hidden animated-gradient-bg">
      {/* Sidebar Navigation */}
      <Sidebar />

      {/* Main Content Container (lg:ml-64 spacing past sidebar) */}
      <div className="flex-1 lg:ml-64 flex flex-col min-w-0 px-4 sm:px-6 pb-8">
        <Topbar />
        
        <AnimatePresence mode="wait">
          <motion.main
            key={pathname}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.2, ease: "easeOut" }}
            className="flex-1 pt-2 pb-6 min-w-0"
          >
            {children}
          </motion.main>
        </AnimatePresence>
      </div>
    </div>
  );
}
