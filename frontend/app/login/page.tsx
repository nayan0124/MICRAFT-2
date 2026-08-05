"use client";

import React, { useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useAuth } from "@/lib/AuthContext";
import { motion } from "framer-motion";
import { ThemeToggle } from "@/components/shell/ThemeToggle";
import { Sparkles, Lock, Mail, AlertCircle, ArrowRight, ShieldCheck } from "lucide-react";

export default function LoginPage() {
  const [email, setEmail] = useState("admin@micraft.sol");
  const [password, setPassword] = useState("Micraft2026!Admin");
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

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
      await login(email, password);
      router.push("/");
    } catch (err: any) {
      setError(err.message || "Failed to authenticate. Check your credentials.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const fillQuickAcc = (role: "admin" | "sales") => {
    if (role === "admin") {
      setEmail("admin@micraft.sol");
      setPassword("Micraft2026!Admin");
    } else {
      setEmail("sales@micraft.sol");
      setPassword("Micraft2026!Sales");
    }
    setError(null);
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-4 relative overflow-hidden bg-[#0A0A0A] animated-gradient-bg">
      {/* Background ambient lighting */}
      <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-[#88D20C]/15 rounded-full blur-3xl pointer-events-none animate-pulse" />
      <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-[#00D9FF]/15 rounded-full blur-3xl pointer-events-none" />

      {/* Top right theme toggle */}
      <div className="absolute top-6 right-6 z-20">
        <ThemeToggle />
      </div>

      <motion.div
        initial={{ opacity: 0, y: 20, scale: 0.96 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
        className="w-full max-w-md z-10"
      >
        <div className="glass-card p-8 backdrop-blur-2xl border border-white/10 shadow-2xl rounded-3xl">
          {/* Header with micarftlogo */}
          <div className="text-center mb-8">
            <div className="w-16 h-16 mx-auto mb-4 rounded-2xl bg-gradient-to-br from-[#88D20C] to-[#00D9FF] flex items-center justify-center font-black text-[#030202] text-3xl shadow-lg shadow-[#88D20C]/20">
              M
            </div>
            <h1 className="text-2xl font-extrabold text-foreground tracking-tight flex items-center justify-center gap-2">
              Micraft AI <Sparkles className="w-5 h-5 text-[#88D20C]" />
            </h1>
            <p className="text-xs text-muted-foreground mt-1 font-semibold">
              B2B Lead Intelligence & Software Opportunity Detection
            </p>
          </div>

          {/* Error Banner */}
          {error && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              className="mb-6 p-3 rounded-2xl bg-rose-500/15 border border-rose-500/30 text-rose-400 text-xs font-semibold flex items-center gap-2"
            >
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </motion.div>
          )}

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-extrabold text-muted-foreground mb-1.5 uppercase tracking-wider">
                Corporate Email
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-[#88D20C]" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@micraft.sol"
                  className="w-full pl-10 pr-4 py-2.5 bg-white/5 border border-white/10 rounded-xl text-xs text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-[#88D20C] transition-all font-bold"
                  required
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-extrabold text-muted-foreground mb-1.5 uppercase tracking-wider">
                Security Password
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-[#88D20C]" />
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••••••"
                  className="w-full pl-10 pr-4 py-2.5 bg-white/5 border border-white/10 rounded-xl text-xs text-foreground focus:outline-none focus:border-[#88D20C] transition-all font-bold"
                  required
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full mt-6 py-3 px-4 bg-[#88D20C] hover:bg-[#7abe08] text-[#030202] font-black rounded-xl text-sm transition-all shadow-md shadow-[#88D20C]/20 flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
            >
              {isSubmitting ? (
                <span className="flex items-center gap-2">
                  <span className="w-4 h-4 border-2 border-[#030202]/40 border-t-[#030202] rounded-full animate-spin" />
                  Authenticating...
                </span>
              ) : (
                <span className="flex items-center gap-2">
                  Sign In to Intelligence Engine
                  <ArrowRight className="w-4 h-4" />
                </span>
              )}
            </button>
          </form>

          {/* Quick Preset Selector for Dev Testing */}
          <div className="mt-8 pt-6 border-t border-white/10 text-center">
            <p className="text-[11px] text-muted-foreground font-semibold uppercase tracking-wider mb-3">
              Quick Dev Credentials
            </p>
            <div className="flex items-center justify-center gap-2">
              <button
                type="button"
                onClick={() => fillQuickAcc("admin")}
                className="px-3 py-1.5 rounded-xl bg-white/5 hover:bg-white/10 text-[#88D20C] text-xs font-extrabold border border-[#88D20C]/30 transition-all cursor-pointer"
              >
                Admin Role
              </button>
              <button
                type="button"
                onClick={() => fillQuickAcc("sales")}
                className="px-3 py-1.5 rounded-xl bg-white/5 hover:bg-white/10 text-[#00D9FF] text-xs font-extrabold border border-[#00D9FF]/30 transition-all cursor-pointer"
              >
                Sales Owner Role
              </button>
            </div>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
