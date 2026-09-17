"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/lib/AuthContext";
import { motion, Variants } from "framer-motion";
import { ThemeToggle } from "@/components/shell/ThemeToggle";
import { Sparkles, Lock, Mail, AlertCircle, ArrowRight, Cpu, Check } from "lucide-react";

export default function LoginPage() {
  const [email, setEmail] = useState("admin@micraft.solutions");
  const [password, setPassword] = useState("Micraft2026!Admin");
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [activeChip, setActiveChip] = useState<"admin" | "sales" | null>("admin");

  const { login } = useAuth();
  const router = useRouter();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!email || !email.includes("@")) {
      setError("Please provide a valid corporate email address.");
      return;
    }
    if (!password) {
      setError("Password is required.");
      return;
    }

    setIsSubmitting(true);
    try {
      await login(email.trim(), password);
      router.push("/");
    } catch (err: any) {
      let message = "Failed to authenticate. Check your credentials.";
      if (typeof err === "string") {
        message = err;
      } else if (err?.message && typeof err.message === "string") {
        message = err.message;
      } else if (err?.detail) {
        message = typeof err.detail === "string" ? err.detail : JSON.stringify(err.detail);
      }
      setError(message);
    } finally {
      setIsSubmitting(false);
    }
  };

  const fillQuickAcc = (role: "admin" | "sales") => {
    setActiveChip(role);
    if (role === "admin") {
      setEmail("admin@micraft.solutions");
      setPassword("Micraft2026!Admin");
    } else {
      setEmail("sales@micraft.solutions");
      setPassword("Micraft2026!Sales");
    }
    setError(null);
  };

  const containerVariants: Variants = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: {
        staggerChildren: 0.07,
        delayChildren: 0.1,
      },
    },
  };

  const itemVariants: Variants = {
    hidden: { opacity: 0, y: 10 },
    show: {
      opacity: 1,
      y: 0,
      transition: {
        duration: 0.4,
        ease: [0.23, 1, 0.32, 1],
      },
    },
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-4 relative overflow-hidden bg-[var(--background)] text-[var(--foreground)] transition-colors duration-300">
      {/* Background ambient glowing spheres */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[600px] h-[600px] bg-cyan-500/10 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute bottom-1/4 right-1/4 w-[400px] h-[400px] bg-teal-500/10 rounded-full blur-[100px] pointer-events-none" />

      {/* Top right theme toggle */}
      <div className="absolute top-6 right-6 z-20">
        <ThemeToggle />
      </div>

      {/* Main Glass Card Wrapper */}
      <motion.div
        variants={containerVariants}
        initial="hidden"
        animate="show"
        className="w-full max-w-md z-10"
      >
        <div className="bg-[var(--card)] border border-[var(--card-border)] rounded-3xl backdrop-blur-xl shadow-2xl p-8 sm:p-10 transition-colors duration-300">
          
          {/* Brand Mark & Header */}
          <motion.div variants={itemVariants} className="flex justify-center mb-4">
            <motion.div
              animate={{ 
                scale: [1, 1.03, 1],
                boxShadow: [
                  "0 0 20px rgba(34, 211, 238, 0.3)",
                  "0 0 35px rgba(34, 211, 238, 0.55)",
                  "0 0 20px rgba(34, 211, 238, 0.3)"
                ]
              }}
              transition={{
                duration: 4,
                repeat: Infinity,
                ease: "easeInOut"
              }}
              className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-cyan-500 via-teal-400 to-cyan-300 p-0.5 flex items-center justify-center"
            >
              <div className="w-full h-full rounded-[14px] bg-[var(--surface-elevated)] flex items-center justify-center">
                <Cpu className="w-8 h-8 text-cyan-500" />
              </div>
            </motion.div>
          </motion.div>

          {/* Heading */}
          <motion.div variants={itemVariants} className="text-center mb-1">
            <h1 className="text-2xl font-extrabold tracking-tight text-[var(--foreground)] flex items-center justify-center gap-2">
              Micraft AI <Sparkles className="w-5 h-5 text-cyan-500" />
            </h1>
          </motion.div>

          {/* Subtitle */}
          <motion.div variants={itemVariants} className="text-center mb-8">
            <p className="text-xs text-[var(--foreground-secondary)] font-medium leading-relaxed">
              B2B Lead Intelligence &amp; Software Opportunity Detection
            </p>
          </motion.div>

          {/* Error Banner */}
          {error && (
            <motion.div
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              className="mb-6 p-3.5 rounded-xl text-xs font-semibold flex items-center gap-2.5 bg-rose-500/10 border border-rose-500/30 text-rose-600 dark:text-rose-400"
            >
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </motion.div>
          )}

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-5">
            {/* Email Field */}
            <motion.div variants={itemVariants}>
              <label className="block text-xs font-bold mb-2 uppercase tracking-wider text-[var(--foreground-secondary)]">
                Corporate Email
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 absolute left-4 top-1/2 -translate-y-1/2 text-cyan-500 pointer-events-none" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@micraft.solutions"
                  className="w-full bg-[var(--surface-elevated)] border border-[var(--border-subtle)] rounded-xl h-12 pl-11 pr-4 text-sm text-[var(--foreground)] placeholder-[var(--foreground-muted)] outline-none transition-all duration-200 focus:ring-2 focus:ring-cyan-500/40 focus:border-cyan-500"
                  required
                />
              </div>
            </motion.div>

            {/* Password Field */}
            <motion.div variants={itemVariants}>
              <label className="block text-xs font-bold mb-2 uppercase tracking-wider text-[var(--foreground-secondary)]">
                Security Password
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 absolute left-4 top-1/2 -translate-y-1/2 text-cyan-500 pointer-events-none" />
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••••••"
                  className="w-full bg-[var(--surface-elevated)] border border-[var(--border-subtle)] rounded-xl h-12 pl-11 pr-4 text-sm text-[var(--foreground)] placeholder-[var(--foreground-muted)] outline-none transition-all duration-200 focus:ring-2 focus:ring-cyan-500/40 focus:border-cyan-500"
                  required
                />
              </div>
            </motion.div>

            {/* Primary Action Button */}
            <motion.div variants={itemVariants}>
              <motion.button
                whileHover={{ scale: 1.01 }}
                whileTap={{ scale: 0.98 }}
                type="submit"
                disabled={isSubmitting}
                className="w-full bg-gradient-to-r from-cyan-500 to-teal-400 text-slate-950 font-bold h-14 rounded-xl shadow-[0_0_24px_rgba(34,211,238,0.35)] hover:from-cyan-400 hover:to-teal-300 transition-all duration-200 flex items-center justify-center gap-2 cursor-pointer text-sm tracking-wide disabled:opacity-50 mt-6"
              >
                {isSubmitting ? (
                  <span className="flex items-center gap-2">
                    <span className="w-4 h-4 border-2 border-slate-950/30 border-t-slate-950 rounded-full animate-spin" />
                    Authenticating...
                  </span>
                ) : (
                  <span className="flex items-center gap-2">
                    Sign In to Intelligence Engine
                    <ArrowRight className="w-4 h-4 text-slate-950 shrink-0" />
                  </span>
                )}
              </motion.button>
            </motion.div>
          </form>

          {/* Quick Dev Credentials */}
          <motion.div variants={itemVariants} className="mt-8 pt-6 border-t border-[var(--border-subtle)] text-center">
            <p className="text-[11px] font-bold uppercase tracking-wider mb-3 text-[var(--foreground-secondary)]">
              Quick Dev Credentials
            </p>
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => fillQuickAcc("admin")}
                className={`py-2.5 px-3 rounded-lg text-xs font-semibold transition-all duration-200 flex items-center justify-center gap-1.5 cursor-pointer border ${
                  activeChip === "admin"
                    ? "bg-cyan-500/20 border-cyan-500 text-cyan-600 dark:text-cyan-300 shadow-[0_0_12px_rgba(34,211,238,0.2)] font-bold"
                    : "bg-[var(--surface-elevated)] border-[var(--border-subtle)] text-[var(--foreground-secondary)] hover:bg-[var(--card-hover)] hover:text-[var(--foreground)]"
                }`}
              >
                {activeChip === "admin" && <Check className="w-3.5 h-3.5 text-cyan-500" />}
                <span>Admin Role</span>
              </button>

              <button
                type="button"
                onClick={() => fillQuickAcc("sales")}
                className={`py-2.5 px-3 rounded-lg text-xs font-semibold transition-all duration-200 flex items-center justify-center gap-1.5 cursor-pointer border ${
                  activeChip === "sales"
                    ? "bg-cyan-500/20 border-cyan-500 text-cyan-600 dark:text-cyan-300 shadow-[0_0_12px_rgba(34,211,238,0.2)] font-bold"
                    : "bg-[var(--surface-elevated)] border-[var(--border-subtle)] text-[var(--foreground-secondary)] hover:bg-[var(--card-hover)] hover:text-[var(--foreground)]"
                }`}
              >
                {activeChip === "sales" && <Check className="w-3.5 h-3.5 text-cyan-500" />}
                <span>Sales Owner Role</span>
              </button>
            </div>
          </motion.div>

        </div>
      </motion.div>
    </div>
  );
}
