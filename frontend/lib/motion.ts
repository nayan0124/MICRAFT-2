import { Variants } from "framer-motion";

/* ─── STAGGER CONTAINERS ─── */
export const cardStaggerContainer: Variants = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: {
      staggerChildren: 0.07,
      delayChildren: 0.05,
    },
  },
};

export const cardStaggerItem: Variants = {
  hidden: { opacity: 0, y: 18, scale: 0.98 },
  show: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: {
      duration: 0.32,
      ease: [0.16, 1, 0.3, 1],
    },
  },
};

/* 30ms tight stagger for detail-page card sequences */
export const detailStaggerContainer: Variants = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: {
      staggerChildren: 0.03,
      delayChildren: 0.08,
    },
  },
};

export const detailStaggerItem: Variants = {
  hidden: { opacity: 0, y: 22, scale: 0.97 },
  show: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: {
      duration: 0.38,
      ease: [0.16, 1, 0.3, 1],
    },
  },
};

/* ─── 3D CARD HOVER VARIANTS (WARM RUST SHADOW BLOOM) ─── */
export const cardHoverVariants: Variants = {
  rest: {
    y: 0,
    scale: 1,
    rotateZ: 0,
    boxShadow: "0 2px 12px rgba(42, 31, 26, 0.08), 0 1px 3px rgba(42, 31, 26, 0.06)",
    borderColor: "rgba(200, 90, 50, 0.14)",
  },
  hover: {
    y: -6,
    scale: 1.012,
    rotateZ: -0.6,
    boxShadow:
      "0 16px 48px -8px rgba(200, 90, 50, 0.30), 0 4px 16px rgba(200, 90, 50, 0.16)",
    borderColor: "rgba(200, 90, 50, 0.40)",
    transition: {
      duration: 0.28,
      ease: [0.16, 1, 0.3, 1],
    },
  },
  tap: {
    scale: 0.97,
    y: -1,
    rotateZ: 0,
    transition: { type: "spring", stiffness: 400, damping: 22 },
  },
};

/* Dusty Rose shadow bloom (HOT / MES cards) */
export const cardHoverRoseVariants: Variants = {
  rest: {
    y: 0,
    scale: 1,
    rotateZ: 0,
    boxShadow: "0 2px 12px rgba(42, 31, 26, 0.08)",
    borderColor: "rgba(217, 130, 130, 0.2)",
  },
  hover: {
    y: -6,
    scale: 1.012,
    rotateZ: -0.6,
    boxShadow:
      "0 16px 48px -8px rgba(217, 130, 130, 0.36), 0 4px 16px rgba(217, 130, 130, 0.22)",
    borderColor: "rgba(217, 130, 130, 0.5)",
    transition: { duration: 0.28, ease: [0.16, 1, 0.3, 1] },
  },
  tap: {
    scale: 0.97,
    y: -1,
    rotateZ: 0,
    transition: { type: "spring", stiffness: 400, damping: 22 },
  },
};

/* Sage shadow bloom (success / Connected cards) */
export const cardHoverSageVariants: Variants = {
  rest: {
    y: 0,
    scale: 1,
    rotateZ: 0,
    boxShadow: "0 2px 12px rgba(42, 31, 26, 0.08)",
    borderColor: "rgba(91, 142, 125, 0.2)",
  },
  hover: {
    y: -6,
    scale: 1.012,
    rotateZ: -0.6,
    boxShadow:
      "0 16px 48px -8px rgba(91, 142, 125, 0.32), 0 4px 16px rgba(91, 142, 125, 0.2)",
    borderColor: "rgba(91, 142, 125, 0.5)",
    transition: { duration: 0.28, ease: [0.16, 1, 0.3, 1] },
  },
  tap: {
    scale: 0.97,
    y: -1,
    rotateZ: 0,
    transition: { type: "spring", stiffness: 400, damping: 22 },
  },
};

/* ─── BUTTON SPRING VARIANTS (WARM RUST) ─── */
export const buttonSpringVariants: Variants = {
  rest: { scale: 1, y: 0, filter: "brightness(1)" },
  hover: {
    scale: 1.03,
    y: -3,
    filter: "brightness(1.08)",
    transition: { duration: 0.16, ease: "easeOut" },
  },
  tap: {
    scale: 0.97,
    y: 0,
    filter: "brightness(0.96)",
    transition: { type: "spring", stiffness: 450, damping: 20 },
  },
};

/* ─── NAVIGATION ICON VARIANTS ─── */
export const chevronVariants: Variants = {
  rest: { x: 0, opacity: 0.6 },
  hover: {
    x: 4,
    opacity: 1,
    transition: { duration: 0.18, ease: "easeOut" },
  },
};

export const navIconVariants: Variants = {
  rest: { scale: 1, rotate: 0 },
  hover: {
    scale: 1.15,
    rotate: 4,
    transition: { duration: 0.15, ease: "easeOut" },
  },
};

/* ─── TOOLTIP VARIANTS ─── */
export const tooltipVariants: Variants = {
  hidden: { opacity: 0, y: 6, scale: 0.94 },
  show: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: { duration: 0.15, ease: "easeOut" },
  },
  exit: {
    opacity: 0,
    y: 4,
    scale: 0.94,
    transition: { duration: 0.1, ease: "easeIn" },
  },
};

/* ─── BADGE POP — WARM PULSE ─── */
export const badgePopVariants: Variants = {
  initial: { scale: 1, opacity: 1 },
  loading: {
    opacity: [0.65, 1, 0.65],
    transition: { duration: 1.8, repeat: Infinity, ease: "easeInOut" },
  },
  resolved: {
    scale: [0.88, 1.1, 1],
    transition: { duration: 0.32, ease: "easeOut" },
  },
};

/* Pulsing HOT badge variant */
export const hotBadgePulseVariants: Variants = {
  animate: {
    opacity: [1, 0.72, 1],
    scale: [1, 1.04, 1],
    transition: { duration: 2, repeat: Infinity, ease: "easeInOut" },
  },
};

/* ─── SKELETON SHIMMER ─── */
export const skeletonShimmerVariants: Variants = {
  initial: { opacity: 0.4 },
  animate: {
    opacity: [0.4, 0.75, 0.4],
    transition: { duration: 1.6, repeat: Infinity, ease: "easeInOut" },
  },
};

/* ─── TOAST SPRING ─── */
export const toastSpringVariants: Variants = {
  initial: { opacity: 0, y: 50, scale: 0.8 },
  animate: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: { type: "spring", stiffness: 420, damping: 24 },
  },
  exit: {
    opacity: 0,
    scale: 0.85,
    transition: { duration: 0.14 },
  },
};

/* ─── PAGE TRANSITION ─── */
export const pageVariants: Variants = {
  initial: { opacity: 0, y: 10, scale: 0.99 },
  animate: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: { duration: 0.3, ease: [0.16, 1, 0.3, 1] },
  },
  exit: { opacity: 0, y: -6, transition: { duration: 0.15 } },
};

/* ─── SCORE GAUGE FILL ─── */
export const gaugeRevealVariants: Variants = {
  hidden: { pathLength: 0, opacity: 0 },
  show: {
    pathLength: 1,
    opacity: 1,
    transition: {
      pathLength: { duration: 1.2, ease: [0.16, 1, 0.3, 1] },
      opacity: { duration: 0.2 },
    },
  },
};

/* ─── KANBAN CARD (DRAG-FRIENDLY) ─── */
export const kanbanCardVariants: Variants = {
  rest: {
    scale: 1,
    rotateZ: 0,
    boxShadow: "0 2px 12px rgba(42, 31, 26, 0.08)",
  },
  hover: {
    scale: 1.015,
    rotateZ: -0.4,
    boxShadow: "0 12px 36px -4px rgba(200, 90, 50, 0.25)",
    transition: { duration: 0.2, ease: [0.16, 1, 0.3, 1] },
  },
  drag: {
    scale: 1.05,
    rotateZ: 2,
    boxShadow: "0 20px 60px -8px rgba(200, 90, 50, 0.4)",
    transition: { duration: 0.1 },
  },
  drop: {
    scale: [1.02, 0.98, 1],
    rotateZ: [0, 1, 0],
    transition: { duration: 0.4, type: "spring", stiffness: 350, damping: 18 },
  },
};
