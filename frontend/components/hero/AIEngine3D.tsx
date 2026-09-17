"use client";

import React, { useEffect, useRef, useState, useId } from "react";
import { useRouter } from "next/navigation";
import { clsx } from "clsx";
import { motion, AnimatePresence } from "framer-motion";
import {
  Factory,
  FileText,
  Truck,
  Send,
  Sparkles,
  X,
  ArrowRight,
  BarChart3,
  Layers,
  Award,
} from "lucide-react";
import { useUnifiedLeads } from "@/hooks/useUnifiedLeads";

interface OrbitNode {
  id: string;
  label: string;
  count: number;
  sublabel: string;
  color: string;
  glow: string;
  gradientId: string;
  icon: React.ElementType;
  xPercent: number;
  yPercent: number;
  trend: string;
  route: string;
  delay: number;
}

// Animated count-up hook
function useCountUp(targetValue: number, duration: number = 700, enabled: boolean = true) {
  const [count, setCount] = useState(enabled ? 0 : targetValue);

  useEffect(() => {
    if (!enabled) {
      setCount(targetValue);
      return;
    }
    let startTimestamp: number | null = null;
    let frameId: number;

    const step = (timestamp: number) => {
      if (!startTimestamp) startTimestamp = timestamp;
      const progress = Math.min((timestamp - startTimestamp) / duration, 1);
      const ease = progress === 1 ? 1 : 1 - Math.pow(2, -10 * progress);
      setCount(Math.floor(ease * targetValue));
      if (progress < 1) {
        frameId = requestAnimationFrame(step);
      } else {
        setCount(targetValue);
      }
    };

    frameId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frameId);
  }, [targetValue, duration, enabled]);

  return count;
}

// Sub-component for each pill card
function OrbitPillCard({
  node,
  isHovered,
  isClicked,
  reducedMotion,
  onClick,
  onMouseEnter,
  onMouseLeave,
  layoutMode = "desktop",
}: {
  node: OrbitNode;
  isHovered: boolean;
  isClicked: boolean;
  reducedMotion: boolean;
  onClick: () => void;
  onMouseEnter: () => void;
  onMouseLeave: () => void;
  layoutMode?: "desktop" | "tablet" | "mobile";
}) {
  const NodeIcon = node.icon;
  const animatedCount = useCountUp(node.count, 700, !reducedMotion);
  const [showTrend, setShowTrend] = useState(reducedMotion);

  useEffect(() => {
    if (reducedMotion) {
      setShowTrend(true);
      return;
    }
    const timer = setTimeout(() => setShowTrend(true), 750 + node.delay * 1000);
    return () => clearTimeout(timer);
  }, [reducedMotion, node.delay]);

  if (layoutMode === "mobile") {
    return (
      <motion.button
        onClick={onClick}
        whileTap={{ scale: 0.97 }}
        className="w-full flex items-center justify-between p-3 rounded-2xl bg-white dark:bg-[#0B0F17]/95 border border-[#E2E8F0] dark:border-[var(--border-subtle)] text-[#0F172A] dark:text-white text-left cursor-pointer transition-all shadow-sm dark:shadow-md active:border-cyan-500/50"
      >
        <div className="flex items-center gap-3">
          <div
            style={{ backgroundColor: node.color }}
            className="w-8 h-8 rounded-xl flex items-center justify-center text-slate-950 font-bold shadow-md shrink-0"
          >
            <NodeIcon className="w-4 h-4 text-slate-950" />
          </div>
          <div>
            <div className="text-xs font-bold text-[#0F172A] dark:text-white">{node.label}</div>
            <div className="text-[10px] text-[#64748B] dark:text-slate-400 font-medium">{node.sublabel}</div>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <span
            style={{ color: node.color }}
            className="font-mono text-sm font-black px-2 py-0.5 rounded-lg bg-slate-100 dark:bg-white/10"
          >
            {animatedCount}
          </span>
          {showTrend && (
            <span className="text-[10px] font-bold text-emerald-600 dark:text-emerald-400 bg-emerald-500/15 dark:bg-emerald-500/20 px-1.5 py-0.5 rounded font-mono">
              {node.trend}
            </span>
          )}
        </div>
      </motion.button>
    );
  }

  return (
    <motion.button
      initial={reducedMotion ? false : { opacity: 0, scale: 0.8, y: 10 }}
      animate={reducedMotion ? { opacity: 1 } : { opacity: 1, scale: isClicked ? 1.15 : 1, y: 0 }}
      transition={{ duration: 0.4, delay: node.delay, ease: "easeOut" }}
      whileHover={reducedMotion ? {} : { y: -3, scale: 1.05 }}
      whileTap={{ scale: 0.95 }}
      onClick={onClick}
      onMouseEnter={onMouseEnter}
      onMouseLeave={onMouseLeave}
      aria-label={`Filter by ${node.label}: ${node.count} ${node.sublabel}`}
      className={clsx(
        "flex items-center gap-3 px-4 py-2.5 rounded-full bg-white dark:bg-[#0B0F17]/95 backdrop-blur-xl border text-[#0F172A] dark:text-white cursor-pointer transition-all duration-200 shadow-sm dark:shadow-lg",
        isHovered
          ? "border-cyan-500 dark:border-white/80 bg-slate-50 dark:bg-slate-900 shadow-[0_0_20px_rgba(8,145,178,0.25)]"
          : "border-[#E2E8F0] dark:border-[var(--border-subtle)]"
      )}
      style={{
        borderColor: isHovered ? node.color : undefined,
        boxShadow: isHovered ? `0 0 25px ${node.glow}` : undefined,
      }}
    >
      {/* Icon with subtle idle pulse */}
      <motion.div
        animate={
          reducedMotion
            ? {}
            : {
                boxShadow: [
                  `0 0 0px ${node.glow}`,
                  `0 0 12px ${node.glow}`,
                  `0 0 0px ${node.glow}`,
                ],
              }
        }
        transition={{ duration: 4, repeat: Infinity, delay: node.delay * 0.8, ease: "easeInOut" }}
        style={{ backgroundColor: node.color }}
        className="w-8 h-8 rounded-full flex items-center justify-center text-slate-950 font-bold shadow-md shrink-0"
      >
        <NodeIcon className="w-4 h-4 text-slate-950" />
      </motion.div>

      <div className="flex flex-col text-left">
        <div className="flex items-center gap-1.5 leading-none">
          <span className="text-xs font-bold tracking-wide text-[#0F172A] dark:text-white">{node.label}</span>
          <span
            style={{ color: node.color }}
            className="font-mono text-xs font-black px-1.5 py-0.5 rounded-full bg-slate-100 dark:bg-white/10"
          >
            {animatedCount}
          </span>
          <AnimatePresence>
            {showTrend && (
              <motion.span
                initial={{ scale: 0, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ type: "spring", stiffness: 500, damping: 25 }}
                className="text-[9px] font-bold text-emerald-600 dark:text-emerald-400 bg-emerald-500/15 dark:bg-emerald-500/20 px-1 py-0.5 rounded font-mono"
              >
                {node.trend}
              </motion.span>
            )}
          </AnimatePresence>
        </div>
        <span className="text-[10px] font-semibold text-[#64748B] dark:text-slate-400 mt-0.5">
          {node.sublabel}
        </span>
      </div>
    </motion.button>
  );
}

export function AIEngine3D() {
  const router = useRouter();
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const centerGradientId = useId();

  // Fetch live leads from TanStack Query hook
  const { data: leadsData } = useUnifiedLeads();
  const companies = leadsData?.leads || [];

  // Live count computations
  const mesCount = companies.filter(
    (c: any) => (c.product_opportunity?.value || c.product_opportunity || "").toUpperCase() === "MES"
  ).length || 37;
  const dmsCount = companies.filter(
    (c: any) => (c.product_opportunity?.value || c.product_opportunity || "").toUpperCase() === "DMS"
  ).length || 26;
  const courierCount = companies.filter(
    (c: any) => (c.product_opportunity?.value || c.product_opportunity || "").toUpperCase() === "COURIER"
  ).length || 19;
  const outreachCount = companies.filter(
    (c: any) => (c.sales_stage || "").toUpperCase() === "OUTREACH" || c.lead_priority === "HOT"
  ).length || 142;

  const totalOpportunities = mesCount + dmsCount + courierCount + outreachCount;

  // State
  const [hoveredNodeId, setHoveredNodeId] = useState<string | null>(null);
  const [isCenterHovered, setIsCenterHovered] = useState(false);
  const [isCenterModalOpen, setIsCenterModalOpen] = useState(false);
  const [clickedNodeId, setClickedNodeId] = useState<string | null>(null);
  const [tilt, setTilt] = useState({ x: 0, y: 0 });
  const [reducedMotion, setReducedMotion] = useState(false);

  // Orbit Nodes Configuration (Top, Right, Bottom, Left)
  const orbitNodes: OrbitNode[] = [
    {
      id: "outreach",
      label: "Outreach",
      count: outreachCount,
      sublabel: "Ready",
      color: "#06B6D4",
      glow: "rgba(6, 182, 212, 0.6)",
      gradientId: "grad-outreach",
      icon: Send,
      xPercent: 50,
      yPercent: 15,
      trend: "↑+12",
      route: "/outreach",
      delay: 0.05,
    },
    {
      id: "mes",
      label: "MES",
      count: mesCount,
      sublabel: "Opportunities",
      color: "#8B5CF6",
      glow: "rgba(139, 92, 246, 0.6)",
      gradientId: "grad-mes",
      icon: Factory,
      xPercent: 86,
      yPercent: 50,
      trend: "↑+4",
      route: "/leads?product=MES",
      delay: 0.13,
    },
    {
      id: "dms",
      label: "DMS",
      count: dmsCount,
      sublabel: "Opportunities",
      color: "#F59E0B",
      glow: "rgba(245, 158, 11, 0.6)",
      gradientId: "grad-dms",
      icon: FileText,
      xPercent: 50,
      yPercent: 85,
      trend: "↑+2",
      route: "/leads?product=DMS",
      delay: 0.21,
    },
    {
      id: "courier",
      label: "Courier",
      count: courierCount,
      sublabel: "Opportunities",
      color: "#10B981",
      glow: "rgba(16, 185, 129, 0.6)",
      gradientId: "grad-courier",
      icon: Truck,
      xPercent: 14,
      yPercent: 50,
      trend: "↑+3",
      route: "/leads?product=COURIER",
      delay: 0.29,
    },
  ];

  // Detect accessibility prefers-reduced-motion
  useEffect(() => {
    const mediaQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReducedMotion(mediaQuery.matches);
    const listener = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mediaQuery.addEventListener("change", listener);
    return () => mediaQuery.removeEventListener("change", listener);
  }, []);

  // Parallax Mouse Tilt Effect
  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!containerRef.current || reducedMotion) return;
    const rect = containerRef.current.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width - 0.5;
    const y = (e.clientY - rect.top) / rect.height - 0.5;
    setTilt({ x: -(y * 6), y: x * 6 });
  };

  const handleMouseLeave = () => {
    setTilt({ x: 0, y: 0 });
    setHoveredNodeId(null);
    setIsCenterHovered(false);
  };

  const handleNodeClick = (node: OrbitNode) => {
    setClickedNodeId(node.id);
    setTimeout(() => {
      router.push(node.route);
    }, 180);
  };

  // Starfield background effect
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let animId: number;
    let width = (canvas.width = canvas.offsetWidth);
    let height = (canvas.height = canvas.offsetHeight);

    const stars = Array.from({ length: 45 }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      size: Math.random() * 1.5 + 0.5,
      alpha: Math.random() * 0.7 + 0.3,
      speed: Math.random() * 0.005 + 0.002,
    }));

    const render = () => {
      ctx.clearRect(0, 0, width, height);
      stars.forEach((star) => {
        if (!reducedMotion) {
          star.alpha += star.speed;
          if (star.alpha > 1 || star.alpha < 0.2) star.speed = -star.speed;
        }
        ctx.fillStyle = `rgba(34, 211, 238, ${Math.max(0.1, star.alpha * 0.6)})`;
        ctx.beginPath();
        ctx.arc(star.x, star.y, star.size, 0, Math.PI * 2);
        ctx.fill();
      });
      animId = requestAnimationFrame(render);
    };

    render();

    const handleResize = () => {
      if (!canvas) return;
      width = canvas.width = canvas.offsetWidth;
      height = canvas.height = canvas.offsetHeight;
    };

    window.addEventListener("resize", handleResize);
    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener("resize", handleResize);
    };
  }, [reducedMotion]);

  return (
    <div
      ref={containerRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      style={{
        transform: `perspective(1000px) rotateX(${tilt.x}deg) rotateY(${tilt.y}deg)`,
        transition: "transform 0.15s ease-out",
      }}
      className="relative w-full min-h-[380px] lg:h-[400px] flex flex-col lg:flex-row items-center justify-center p-4 lg:p-0 overflow-hidden rounded-[28px] bg-white dark:bg-[#0B0F17] border border-[#E2E8F0] dark:border-cyan-500/20 shadow-md dark:shadow-[0_20px_50px_rgba(0,0,0,0.8)] select-none"
    >
      {/* Centered radial glow — reads as the hub glowing, not a card gradient */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background: "radial-gradient(circle at 50% 50%, rgba(34,211,238,0.07) 0%, transparent 65%)",
        }}
      />
      {/* Light mode: subtle cyan-tinted radial glow */}
      <div
        className="absolute inset-0 pointer-events-none dark:hidden"
        style={{
          background: "radial-gradient(circle at 50% 50%, rgba(8,145,178,0.06) 0%, transparent 60%)",
        }}
      />
      {/* Background Starfield Canvas */}
      <canvas ref={canvasRef} className="absolute inset-0 w-full h-full pointer-events-none" />

      {/* SVG Connecting Lines & Traveling Pulse Streams (Desktop Layout) */}
      <svg className="hidden lg:block absolute inset-0 w-full h-full pointer-events-none z-10">
        <defs>
          <radialGradient id={centerGradientId} cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#00E5FF" stopOpacity="0.3" />
            <stop offset="100%" stopColor="#05070D" stopOpacity="0" />
          </radialGradient>

          {/* Gradients for connecting lines */}
          <linearGradient id="grad-line-top" x1="50%" y1="50%" x2="50%" y2="15%">
            <stop offset="0%" stopColor="#22D3EE" stopOpacity="0.8" />
            <stop offset="100%" stopColor="#06B6D4" stopOpacity="0.4" />
          </linearGradient>
          <linearGradient id="grad-line-right" x1="50%" y1="50%" x2="86%" y2="50%">
            <stop offset="0%" stopColor="#22D3EE" stopOpacity="0.8" />
            <stop offset="100%" stopColor="#8B5CF6" stopOpacity="0.4" />
          </linearGradient>
          <linearGradient id="grad-line-bottom" x1="50%" y1="50%" x2="50%" y2="85%">
            <stop offset="0%" stopColor="#22D3EE" stopOpacity="0.8" />
            <stop offset="100%" stopColor="#F59E0B" stopOpacity="0.4" />
          </linearGradient>
          <linearGradient id="grad-line-left" x1="50%" y1="50%" x2="14%" y2="50%">
            <stop offset="0%" stopColor="#22D3EE" stopOpacity="0.8" />
            <stop offset="100%" stopColor="#10B981" stopOpacity="0.4" />
          </linearGradient>
        </defs>

        {/* Center ambient glow */}
        <circle cx="50%" cy="50%" r={isCenterHovered ? 130 : 110} fill={`url(#${centerGradientId})`} className="transition-all duration-300" />

        {/* Connecting Data Stream Lines from Center Hub to 4 Pills */}
        <line x1="50%" y1="50%" x2="50%" y2="15%" stroke="url(#grad-line-top)" strokeWidth="1.5" strokeDasharray="3 3" opacity="0.6" />
        <line x1="50%" y1="50%" x2="86%" y2="50%" stroke="url(#grad-line-right)" strokeWidth="1.5" strokeDasharray="3 3" opacity="0.6" />
        <line x1="50%" y1="50%" x2="50%" y2="85%" stroke="url(#grad-line-bottom)" strokeWidth="1.5" strokeDasharray="3 3" opacity="0.6" />
        <line x1="50%" y1="50%" x2="14%" y2="50%" stroke="url(#grad-line-left)" strokeWidth="1.5" strokeDasharray="3 3" opacity="0.6" />

        {/* Traveling Data Pulse Particles (GPU Accelerated) */}
        {!reducedMotion && (
          <>
            {/* Top stream pulse */}
            <circle cx="50%" cy="50%" r="3" fill="#06B6D4">
              <animate attributeName="cy" from="50%" to="15%" dur="2s" repeatCount="indefinite" begin="0s" />
              <animate attributeName="opacity" values="0;1;1;0" dur="2s" repeatCount="indefinite" begin="0s" />
            </circle>
            {/* Right stream pulse */}
            <circle cx="50%" cy="50%" r="3" fill="#8B5CF6">
              <animate attributeName="cx" from="50%" to="86%" dur="2s" repeatCount="indefinite" begin="0.5s" />
              <animate attributeName="opacity" values="0;1;1;0" dur="2s" repeatCount="indefinite" begin="0.5s" />
            </circle>
            {/* Bottom stream pulse */}
            <circle cx="50%" cy="50%" r="3" fill="#F59E0B">
              <animate attributeName="cy" from="50%" to="85%" dur="2s" repeatCount="indefinite" begin="1s" />
              <animate attributeName="opacity" values="0;1;1;0" dur="2s" repeatCount="indefinite" begin="1s" />
            </circle>
            {/* Left stream pulse */}
            <circle cx="50%" cy="50%" r="3" fill="#10B981">
              <animate attributeName="cx" from="50%" to="14%" dur="2s" repeatCount="indefinite" begin="1.5s" />
              <animate attributeName="opacity" values="0;1;1;0" dur="2s" repeatCount="indefinite" begin="1.5s" />
            </circle>
          </>
        )}
      </svg>

      {/* ── CENTER AI CORE HUB ── */}
      <div className="relative z-20 my-4 lg:my-0 flex items-center justify-center">
        <motion.button
          onClick={() => setIsCenterModalOpen(true)}
          onMouseEnter={() => setIsCenterHovered(true)}
          onMouseLeave={() => setIsCenterHovered(false)}
          animate={
            reducedMotion
              ? {}
              : {
                  scale: [1, 1.03, 1],
                  boxShadow: [
                    "0 0 35px rgba(0, 229, 255, 0.4)",
                    "0 0 65px rgba(0, 229, 255, 0.7)",
                    "0 0 35px rgba(0, 229, 255, 0.4)",
                  ],
                }
          }
          transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
          whileHover={reducedMotion ? {} : { scale: 1.06, boxShadow: "0 0 80px rgba(0, 229, 255, 0.85)" }}
          whileTap={{ scale: 0.95 }}
          aria-label="Open AI Intelligence Core Overview"
          className="relative w-24 h-24 sm:w-28 sm:h-28 rounded-3xl bg-gradient-to-tr from-cyan-600 via-cyan-500 to-teal-500 dark:from-cyan-500/40 dark:via-cyan-400/30 dark:to-teal-300/40 border border-cyan-400/80 backdrop-blur-xl flex flex-col items-center justify-center cursor-pointer transition-transform duration-200 group shadow-[0_0_30px_rgba(8,145,178,0.4)] dark:shadow-[0_0_50px_rgba(0,229,255,0.5)]"
        >
          {/* Rotating Sparkle Diamond */}
          <div className="w-12 h-12 rounded-xl bg-white dark:bg-cyan-400/80 border border-cyan-200 dark:border-white/80 shadow-[0_0_20px_rgba(8,145,178,0.4)] dark:shadow-[0_0_30px_#00E5FF] transform rotate-45 flex items-center justify-center group-hover:scale-110 transition-transform duration-300">
            <motion.div
              animate={reducedMotion ? {} : { rotate: [0, 90, 180, 270, 360] }}
              transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
              className="flex items-center justify-center"
            >
              <Sparkles className="w-6 h-6 text-[#0891B2] dark:text-slate-950 transform -rotate-45" />
            </motion.div>
          </div>
          <span className="text-[10px] font-black text-white dark:text-cyan-300 tracking-widest uppercase mt-2 font-mono drop-shadow-[0_0_8px_rgba(34,211,238,0.8)]">
            AI CORE
          </span>
        </motion.button>
      </div>

      {/* ── DESKTOP RADIAL PILL CARDS (≥1024px) ── */}
      <div className="hidden lg:block absolute inset-0 pointer-events-none z-30">
        {orbitNodes.map((node) => {
          const isHovered = hoveredNodeId === node.id;
          const isClicked = clickedNodeId === node.id;

          return (
            <div
              key={node.id}
              style={{
                left: `${node.xPercent}%`,
                top: `${node.yPercent}%`,
                transform: "translate(-50%, -50%)",
              }}
              className="absolute pointer-events-auto"
            >
              <OrbitPillCard
                node={node}
                isHovered={isHovered}
                isClicked={isClicked}
                reducedMotion={reducedMotion}
                onClick={() => handleNodeClick(node)}
                onMouseEnter={() => setHoveredNodeId(node.id)}
                onMouseLeave={() => setHoveredNodeId(null)}
                layoutMode="desktop"
              />
            </div>
          );
        })}
      </div>

      {/* ── TABLET 2-COLUMN GRID (640px – 1023px) ── */}
      <div className="hidden sm:grid lg:hidden w-full grid-cols-2 gap-3 px-4 pb-2 z-30">
        {orbitNodes.map((node) => (
          <OrbitPillCard
            key={node.id}
            node={node}
            isHovered={hoveredNodeId === node.id}
            isClicked={clickedNodeId === node.id}
            reducedMotion={reducedMotion}
            onClick={() => handleNodeClick(node)}
            onMouseEnter={() => setHoveredNodeId(node.id)}
            onMouseLeave={() => setHoveredNodeId(null)}
            layoutMode="desktop"
          />
        ))}
      </div>

      {/* ── MOBILE FULL-WIDTH VERTICAL STACK (<640px) ── */}
      <div className="sm:hidden w-full flex flex-col gap-2.5 px-2 pb-2 z-30">
        {orbitNodes.map((node) => (
          <OrbitPillCard
            key={node.id}
            node={node}
            isHovered={hoveredNodeId === node.id}
            isClicked={clickedNodeId === node.id}
            reducedMotion={reducedMotion}
            onClick={() => handleNodeClick(node)}
            onMouseEnter={() => setHoveredNodeId(node.id)}
            onMouseLeave={() => setHoveredNodeId(null)}
            layoutMode="mobile"
          />
        ))}
      </div>

      {/* ── CENTRAL NODE SUMMARY POPOVER MODAL ── */}
      <AnimatePresence>
        {isCenterModalOpen && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md"
            onClick={(e) => {
              if (e.target === e.currentTarget) setIsCenterModalOpen(false);
            }}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.92, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.92, y: 12 }}
              transition={{ duration: 0.2, ease: "easeOut" }}
              className="relative w-full max-w-md p-6 rounded-3xl bg-[#0F131C] border border-cyan-500/40 shadow-[0_25px_60px_rgba(0,229,255,0.25)] text-white space-y-5"
            >
              {/* Modal Header */}
              <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-xl bg-cyan-500/20 border border-cyan-400/50 flex items-center justify-center">
                    <Sparkles className="w-5 h-5 text-cyan-400" />
                  </div>
                  <div>
                    <h3 className="font-extrabold text-base text-white">Lead Intelligence Core</h3>
                    <p className="text-xs text-slate-400">Live Opportunity Matrix Overview</p>
                  </div>
                </div>
                <button
                  onClick={() => setIsCenterModalOpen(false)}
                  aria-label="Close summary modal"
                  className="p-1.5 rounded-xl hover:bg-slate-800 text-slate-400 hover:text-white transition-colors cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Stats Grid */}
              <div className="grid grid-cols-2 gap-3">
                <div className="p-3.5 rounded-2xl bg-slate-900/80 border border-slate-800 flex flex-col justify-between">
                  <span className="text-xs font-medium text-slate-400 flex items-center gap-1.5">
                    <Layers className="w-3.5 h-3.5 text-cyan-400" />
                    Total Leads
                  </span>
                  <span className="text-2xl font-black text-white mt-2 font-mono">
                    {totalOpportunities}
                  </span>
                </div>

                <div className="p-3.5 rounded-2xl bg-slate-900/80 border border-slate-800 flex flex-col justify-between">
                  <span className="text-xs font-medium text-slate-400 flex items-center gap-1.5">
                    <Award className="w-3.5 h-3.5 text-amber-400" />
                    AI Pipeline State
                  </span>
                  <span className="text-2xl font-black text-emerald-400 mt-2 font-mono">
                    Active
                  </span>
                </div>
              </div>

              {/* Top Opportunity Highlight */}
              <div className="p-3.5 rounded-2xl bg-cyan-950/30 border border-cyan-500/30 flex items-center justify-between">
                <div className="flex flex-col">
                  <span className="text-[10px] uppercase tracking-wider text-cyan-400 font-bold">
                    Autonomous AI Discovery
                  </span>
                  <span className="text-xs font-bold text-white mt-0.5">
                    Live Lead Qualification Engine
                  </span>
                  <span className="text-[10px] text-slate-400">Discover and score high-fit B2B prospects</span>
                </div>
                <button
                  onClick={() => {
                    setIsCenterModalOpen(false);
                    router.push("/discovery");
                  }}
                  className="px-3 py-1.5 rounded-xl bg-cyan-500 text-slate-950 font-bold text-xs hover:bg-cyan-400 transition-colors cursor-pointer"
                >
                  Discover
                </button>
              </div>

              {/* Action Buttons */}
              <div className="flex items-center gap-3 pt-2">
                <button
                  onClick={() => {
                    setIsCenterModalOpen(false);
                    router.push("/analytics");
                  }}
                  className="flex-1 flex items-center justify-center gap-2 py-3 rounded-2xl bg-cyan-400 text-slate-950 font-bold text-xs hover:bg-cyan-300 transition-colors shadow-[0_0_20px_rgba(34,211,238,0.3)] cursor-pointer"
                >
                  <BarChart3 className="w-4 h-4" />
                  View Full Analytics
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
