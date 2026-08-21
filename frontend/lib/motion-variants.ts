/**
 * Adobe-Level Framer Motion Variants
 * Shared cubic-bezier easing curves, spring dynamics, and staggered page transitions.
 */

const easeOutCubic = [0.23, 1, 0.32, 1] as const;
const easeInCubic = [0.4, 0, 1, 1] as const;
const easeOutBack = [0.34, 1.56, 0.64, 1] as const;

export const pageVariants = {
  initial: { opacity: 0, y: 16 },
  animate: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.35, ease: easeOutCubic },
  },
  exit: {
    opacity: 0,
    y: 10,
    transition: { duration: 0.25, ease: easeInCubic },
  },
};

export const cardVariants = {
  initial: { opacity: 0, scale: 0.96, y: 12 },
  animate: (i: number = 0) => ({
    opacity: 1,
    scale: 1,
    y: 0,
    transition: {
      duration: 0.35,
      delay: i * 0.05,
      ease: easeOutCubic,
    },
  }),
};

export const hoverVariants = {
  hover: {
    y: -8,
    scale: 1.015,
    rotateZ: -0.5,
    boxShadow: "0 24px 48px -8px rgba(200, 90, 50, 0.32), 0 6px 18px rgba(200, 90, 50, 0.18)",
    transition: { duration: 0.28, ease: easeOutCubic },
  },
};

export const floatyVariants = {
  initial: { y: 0 },
  animate: {
    y: [-4, 6, -4],
    transition: {
      duration: 6,
      repeat: Infinity,
      ease: "easeInOut",
    },
  },
};

export const buttonVariants = {
  initial: { scale: 1, y: 0 },
  hover: {
    scale: 1.03,
    y: -3,
    boxShadow: "0 10px 24px -4px rgba(200, 90, 50, 0.4)",
    transition: { duration: 0.18, ease: easeOutCubic },
  },
  tap: {
    scale: 0.96,
    y: 0,
    transition: { type: "spring", stiffness: 450, damping: 20 },
  },
};

export const gaugeVariants = {
  hidden: { strokeDashoffset: 226 },
  visible: (confidence: number) => ({
    strokeDashoffset: 226 - (confidence / 100) * 226,
    transition: {
      duration: 0.9,
      delay: 0.15,
      ease: easeOutBack,
    },
  }),
};

export const modalVariants = {
  initial: { opacity: 0, scale: 0.92, y: 16 },
  animate: {
    opacity: 1,
    scale: 1,
    y: 0,
    transition: {
      duration: 0.35,
      type: "spring",
      stiffness: 320,
      damping: 26,
    },
  },
  exit: {
    opacity: 0,
    scale: 0.92,
    transition: { duration: 0.2 },
  },
};

export const sheetVariants = {
  initial: { y: "100%", opacity: 0 },
  animate: {
    y: 0,
    opacity: 1,
    transition: {
      duration: 0.45,
      type: "spring",
      stiffness: 220,
      damping: 28,
    },
  },
  exit: {
    y: "100%",
    opacity: 0,
    transition: { duration: 0.25 },
  },
};

export const pulseVariants = {
  initial: { scale: 1, opacity: 1 },
  animate: {
    scale: [1, 1.1, 1],
    opacity: [1, 0.75, 1],
    transition: {
      duration: 2,
      repeat: Infinity,
      ease: "easeInOut",
    },
  },
};
