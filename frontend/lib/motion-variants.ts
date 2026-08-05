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
    y: -4,
    boxShadow: "0 20px 40px rgba(0,0,0,0.15)",
    transition: { duration: 0.25, ease: easeOutCubic },
  },
};

export const buttonVariants = {
  initial: { scale: 1 },
  hover: {
    scale: 1.02,
    transition: { duration: 0.15 },
  },
  tap: {
    scale: 0.97,
    transition: { duration: 0.08 },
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
