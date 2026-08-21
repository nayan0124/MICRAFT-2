"use client";

import React, { useState } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import {
  Boxes,
  Eye,
  EyeOff,
  Chrome,
  Mail,
  Check,
  ArrowRight,
  Shield,
  Zap,
} from "lucide-react";

/* ============================================================
   ANIMATION VARIANTS
   ============================================================ */

const heroContainerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.15,
      delayChildren: 0.25,
    },
  },
};

const heroChildVariants = {
  hidden: { opacity: 0, y: 12 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.55, ease: [0.16, 1, 0.3, 1] },
  },
};

const formVariants = {
  hidden: { opacity: 0, y: 16 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.65, ease: [0.16, 1, 0.3, 1], delay: 0.1 },
  },
};

/* ============================================================
   REUSABLE COMPONENTS
   ============================================================ */

interface StepItemProps {
  number: number;
  text: string;
  active?: boolean;
  done?: boolean;
}

function StepItem({ number, text, active = false, done = false }: StepItemProps) {
  return (
    <div
      className={`flex items-center gap-3.5 px-4 py-3 rounded-2xl border transition-all duration-300 ${
        active
          ? "bg-cyan-400/10 border-cyan-400/40 shadow-[0_0_20px_rgba(34,211,238,0.18)]"
          : "bg-white/[0.03] border-white/[0.06]"
      }`}
    >
      <div
        className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold shrink-0 transition-all ${
          done
            ? "bg-emerald-400 text-black"
            : active
            ? "bg-black border border-cyan-400/60 text-cyan-400 shadow-[0_0_12px_rgba(34,211,238,0.4)]"
            : "bg-white/10 text-white/40"
        }`}
      >
        {done ? <Check className="w-3.5 h-3.5" /> : number}
      </div>
      <span
        className={`text-sm font-medium tracking-tight transition-colors ${
          active ? "text-white" : "text-white/40"
        }`}
      >
        {text}
      </span>
      {active && (
        <span className="ml-auto flex items-center gap-1 text-[10px] font-bold text-cyan-400 uppercase tracking-widest">
          <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 animate-pulse" />
          Now
        </span>
      )}
    </div>
  );
}

interface SocialButtonProps {
  icon: React.ReactNode;
  label: string;
  onClick?: () => void;
}

function SocialButton({ icon, label, onClick }: SocialButtonProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="flex items-center justify-center gap-2.5 h-11 w-full rounded-xl border border-white/10 bg-black text-sm font-medium text-white/70 hover:border-cyan-400/30 hover:bg-white/[0.04] hover:text-white transition-all duration-200 active:scale-[0.98] cursor-pointer"
    >
      {icon}
      <span>{label}</span>
    </button>
  );
}

interface InputGroupProps {
  label: string;
  placeholder: string;
  type?: string;
  id: string;
  autoComplete?: string;
  required?: boolean;
}

function InputGroup({
  label,
  placeholder,
  type = "text",
  id,
  autoComplete,
  required,
}: InputGroupProps) {
  return (
    <div className="space-y-1.5">
      <label
        htmlFor={id}
        className="block text-sm font-medium text-white/80"
      >
        {label}
        {required && <span className="text-cyan-400 ml-1">*</span>}
      </label>
      <input
        id={id}
        type={type}
        placeholder={placeholder}
        autoComplete={autoComplete}
        className="w-full h-11 px-4 rounded-xl bg-[#0F131C] border border-white/[0.07] text-white text-sm placeholder:text-white/25 focus:outline-none focus:ring-2 focus:ring-cyan-400/35 focus:border-cyan-400/40 transition-all duration-200 hover:border-white/15"
      />
    </div>
  );
}

/* ============================================================
   STAT BADGE — used in hero column
   ============================================================ */

function StatBadge({ value, label, icon }: { value: string; label: string; icon: React.ReactNode }) {
  return (
    <div className="flex flex-col items-center gap-1 px-5 py-3 rounded-2xl bg-white/[0.04] border border-white/[0.07]">
      <div className="text-cyan-400">{icon}</div>
      <span className="text-xl font-bold text-white font-mono tracking-tight">{value}</span>
      <span className="text-[10px] text-white/40 uppercase tracking-widest">{label}</span>
    </div>
  );
}

/* ============================================================
   MAIN PAGE COMPONENT
   ============================================================ */

export default function App() {
  const [showPassword, setShowPassword] = useState(false);
  const [formSubmitted, setFormSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setFormSubmitted(true);
    // TODO: wire up API call to backend /auth/register
  };

  return (
    <main
      className="flex min-h-screen w-full bg-black selection:bg-cyan-400/25 selection:text-cyan-200 p-2 transition-all duration-500 lg:h-screen lg:overflow-hidden lg:p-4"
      style={{
        background: "radial-gradient(ellipse at 30% 0%, #070B14 0%, #000000 65%)",
      }}
    >
      {/* ── LEFT COLUMN: HERO ── */}
      <div className="hidden lg:flex w-[52%] relative flex-col items-center justify-end pb-32 px-12 rounded-3xl overflow-hidden shadow-2xl h-full border border-white/[0.04] shrink-0">
        {/* Background Video */}
        <video
          autoPlay
          muted
          loop
          playsInline
          className="absolute inset-0 w-full h-full object-cover"
          style={{ filter: "brightness(0.55) saturate(1.3)" }}
        >
          {/* 
            Replace VIDEO_SRC_URL with your actual dark particle/network video.
            Free options: https://mixkit.co/free-stock-video/tech-network/ 
            or use a WebGL canvas fallback.
          */}
          <source src="VIDEO_SRC_URL" type="video/mp4" />
        </video>

        {/* Vignette — bottom only, keeps text legible without killing the video */}
        <div className="absolute inset-x-0 bottom-0 h-2/3 pointer-events-none bg-gradient-to-t from-black/80 via-black/30 to-transparent z-[1]" />

        {/* Subtle edge vignettes */}
        <div className="absolute inset-0 pointer-events-none z-[1]"
          style={{ boxShadow: "inset 0 0 80px rgba(0,0,0,0.5)" }} />

        {/* Cyan atmospheric glow in background */}
        <div
          className="absolute top-1/4 left-1/2 -translate-x-1/2 w-96 h-96 rounded-full pointer-events-none z-[1]"
          style={{
            background: "radial-gradient(circle, rgba(34,211,238,0.07) 0%, transparent 70%)",
          }}
        />

        {/* Hero Content */}
        <motion.div
          className="relative z-10 w-full max-w-xs space-y-8"
          variants={heroContainerVariants}
          initial="hidden"
          animate="visible"
        >
          {/* Brand Logo */}
          <motion.div variants={heroChildVariants} className="flex flex-col gap-1">
            <div className="flex items-center gap-2.5">
              <div
                className="w-9 h-9 rounded-xl flex items-center justify-center"
                style={{
                  background: "linear-gradient(135deg, rgba(34,211,238,0.2) 0%, rgba(139,92,246,0.2) 100%)",
                  border: "1px solid rgba(34,211,238,0.25)",
                  boxShadow: "0 0 20px rgba(34,211,238,0.25)",
                }}
              >
                <Boxes className="w-5 h-5 text-cyan-400" style={{ filter: "drop-shadow(0 0 8px rgba(34,211,238,0.8))" }} />
              </div>
              <span className="text-xl font-semibold tracking-tight text-white">
                Micraft AI
              </span>
            </div>
            <span className="text-[10px] tracking-[0.2em] text-white/40 uppercase pl-[46px]">
              Lead Intelligence OS
            </span>
          </motion.div>

          {/* Heading */}
          <motion.div variants={heroChildVariants} className="space-y-3">
            <h2 className="text-4xl font-medium tracking-tight leading-tight text-white">
              Access your{" "}
              <span
                className="text-transparent bg-clip-text"
                style={{ backgroundImage: "linear-gradient(90deg, #22D3EE 0%, #818CF8 100%)" }}
              >
                Intelligence OS
              </span>
            </h2>
            <p className="text-white/55 text-sm leading-relaxed">
              Discover companies, score leads, and reach decision-makers — all AI-verified from public signals.
            </p>
          </motion.div>

          {/* Stats Row */}
          <motion.div variants={heroChildVariants} className="grid grid-cols-3 gap-2">
            <StatBadge value="1.4K+" label="Companies" icon={<Boxes className="w-4 h-4" />} />
            <StatBadge value="94%" label="Accuracy" icon={<Shield className="w-4 h-4" />} />
            <StatBadge value="3x" label="Faster" icon={<Zap className="w-4 h-4" />} />
          </motion.div>

          {/* Workflow Steps */}
          <motion.div variants={heroChildVariants} className="space-y-2">
            <StepItem number={1} text="Create your workspace" active />
            <StepItem number={2} text="Connect your lead sources" />
            <StepItem number={3} text="Start discovering opportunities" />
          </motion.div>
        </motion.div>
      </div>

      {/* ── RIGHT COLUMN: FORM ── */}
      <div className="flex-1 flex flex-col items-center justify-center py-12 lg:py-6 px-4 sm:px-12 lg:px-16 xl:px-24 overflow-y-auto lg:overflow-hidden">
        <motion.div
          className="w-full max-w-xl space-y-7 sm:space-y-8"
          variants={formVariants}
          initial="hidden"
          animate="visible"
        >
          {/* Mobile brand header — only on sm/md */}
          <div className="flex items-center gap-2.5 lg:hidden">
            <div
              className="w-8 h-8 rounded-xl flex items-center justify-center"
              style={{ background: "rgba(34,211,238,0.15)", border: "1px solid rgba(34,211,238,0.25)" }}
            >
              <Boxes className="w-4 h-4 text-cyan-400" />
            </div>
            <span className="text-base font-semibold tracking-tight text-white">Micraft AI</span>
          </div>

          {/* Form Header */}
          <div className="space-y-1.5">
            <h1 className="text-3xl font-medium tracking-tight text-white leading-snug">
              Create Your Admin Account
            </h1>
            <p className="text-white/40 text-sm leading-relaxed">
              Set up your workspace to start scoring leads with AI.
            </p>
          </div>

          {/* Social Buttons */}
          <div className="grid grid-cols-2 gap-3">
            <SocialButton
              icon={<Chrome className="w-4 h-4" />}
              label="Google"
            />
            <SocialButton
              icon={<Mail className="w-4 h-4" />}
              label="Microsoft"
            />
          </div>

          {/* Divider */}
          <div className="relative flex items-center gap-4">
            <div className="flex-1 h-px bg-white/[0.08]" />
            <span className="text-xs font-medium text-white/30 uppercase tracking-[0.15em] px-1">
              Or
            </span>
            <div className="flex-1 h-px bg-white/[0.08]" />
          </div>

          {/* Form */}
          <AnimatePresence mode="wait">
            {formSubmitted ? (
              <motion.div
                key="success"
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
                className="py-12 flex flex-col items-center gap-5 text-center"
              >
                <div className="w-16 h-16 rounded-full bg-emerald-400/15 border border-emerald-400/40 flex items-center justify-center shadow-[0_0_30px_rgba(34,197,94,0.3)]">
                  <Check className="w-7 h-7 text-emerald-400" />
                </div>
                <div>
                  <h3 className="text-xl font-semibold text-white">Workspace Created!</h3>
                  <p className="text-white/40 text-sm mt-1">Redirecting to your dashboard…</p>
                </div>
                <Link href="/" className="text-cyan-400 text-sm font-medium hover:underline flex items-center gap-1.5">
                  <span>Go to Dashboard</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </motion.div>
            ) : (
              <motion.form
                key="form"
                onSubmit={handleSubmit}
                className="space-y-4"
                initial={false}
              >
                {/* First Name + Last Name */}
                <div className="grid grid-cols-2 gap-3">
                  <InputGroup
                    id="firstName"
                    label="First Name"
                    placeholder="Nayan"
                    autoComplete="given-name"
                    required
                  />
                  <InputGroup
                    id="lastName"
                    label="Last Name"
                    placeholder="Nemade"
                    autoComplete="family-name"
                    required
                  />
                </div>

                {/* Work Email */}
                <InputGroup
                  id="workEmail"
                  label="Work Email"
                  placeholder="you@company.com"
                  type="email"
                  autoComplete="email"
                  required
                />

                {/* Company Name */}
                <InputGroup
                  id="companyName"
                  label="Company Name"
                  placeholder="Micraft Solutions"
                  autoComplete="organization"
                  required
                />

                {/* Password */}
                <div className="space-y-1.5">
                  <label htmlFor="password" className="block text-sm font-medium text-white/80">
                    Password <span className="text-cyan-400">*</span>
                  </label>
                  <div className="relative">
                    <input
                      id="password"
                      type={showPassword ? "text" : "password"}
                      placeholder="Min. 8 characters"
                      autoComplete="new-password"
                      className="w-full h-11 pl-4 pr-12 rounded-xl bg-[#0F131C] border border-white/[0.07] text-white text-sm placeholder:text-white/25 focus:outline-none focus:ring-2 focus:ring-cyan-400/35 focus:border-cyan-400/40 transition-all duration-200 hover:border-white/15"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      aria-label={showPassword ? "Hide password" : "Show password"}
                      className="absolute right-3.5 top-1/2 -translate-y-1/2 text-white/30 hover:text-white/70 transition-colors cursor-pointer"
                    >
                      {showPassword ? (
                        <EyeOff className="w-4 h-4" />
                      ) : (
                        <Eye className="w-4 h-4" />
                      )}
                    </button>
                  </div>
                  <p className="text-[11px] text-white/30 pl-1">
                    Requires at least 8 characters.
                  </p>
                </div>

                {/* Submit Button */}
                <button
                  type="submit"
                  className="w-full h-14 mt-4 rounded-xl bg-cyan-400 text-black font-semibold text-sm tracking-wide hover:bg-cyan-300 active:scale-[0.98] transition-all duration-200 cursor-pointer flex items-center justify-center gap-2"
                  style={{ boxShadow: "0 0 28px rgba(34, 211, 238, 0.38), 0 4px 16px rgba(0,0,0,0.4)" }}
                >
                  <span>Create Workspace</span>
                  <ArrowRight className="w-4 h-4" />
                </button>

                {/* Terms Micro-copy */}
                <p className="text-center text-[11px] text-white/25 leading-relaxed">
                  By creating an account you agree to our{" "}
                  <span className="text-white/45 hover:text-cyan-400 cursor-pointer transition-colors underline underline-offset-2">
                    Terms of Service
                  </span>{" "}
                  and{" "}
                  <span className="text-white/45 hover:text-cyan-400 cursor-pointer transition-colors underline underline-offset-2">
                    Privacy Policy
                  </span>.
                </p>
              </motion.form>
            )}
          </AnimatePresence>

          {/* Footer Login Link */}
          <p className="text-center text-sm text-white/35">
            Already have a workspace?{" "}
            <Link
              href="/login"
              className="text-cyan-400 font-semibold hover:text-cyan-300 transition-colors"
            >
              Log in
            </Link>
          </p>
        </motion.div>
      </div>
    </main>
  );
}
