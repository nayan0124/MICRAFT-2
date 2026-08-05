import { Variants } from "framer-motion";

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
      duration: 0.28,
      ease: [0.16, 1, 0.3, 1],
    },
  },
};

export const cardHoverVariants: Variants = {
  rest: {
    y: 0,
    scale: 1,
    boxShadow: "0 8px 32px 0 rgba(0, 0, 0, 0.35)",
    borderColor: "rgba(255, 255, 255, 0.12)",
  },
  hover: {
    y: -5,
    scale: 1.015,
    boxShadow: "0 20px 40px -5px rgba(109, 94, 243, 0.3), 0 0 20px 2px rgba(109, 94, 243, 0.2)",
    borderColor: "rgba(109, 94, 243, 0.55)",
    transition: {
      duration: 0.2,
      ease: [0.16, 1, 0.3, 1],
    },
  },
  tap: {
    scale: 0.98,
    y: -1,
  },
};

export const chevronVariants: Variants = {
  rest: { x: 0, opacity: 0.6 },
  hover: {
    x: 4,
    opacity: 1,
    transition: { duration: 0.2, ease: "easeOut" },
  },
};

export const buttonSpringVariants: Variants = {
  rest: { scale: 1, y: 0, filter: "brightness(1)" },
  hover: {
    scale: 1.02,
    y: -2,
    filter: "brightness(1.08)",
    transition: { duration: 0.15, ease: "easeOut" },
  },
  tap: {
    scale: 0.97,
    y: 0,
    transition: { type: "spring", stiffness: 350, damping: 25 },
  },
};

export const tooltipVariants: Variants = {
  hidden: { opacity: 0, y: 6, scale: 0.95 },
  show: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: { duration: 0.18, ease: "easeOut" },
  },
  exit: {
    opacity: 0,
    y: 4,
    scale: 0.95,
    transition: { duration: 0.12, ease: "easeIn" },
  },
};

export const badgePopVariants: Variants = {
  initial: { scale: 1 },
  loading: {
    opacity: [0.6, 1, 0.6],
    transition: { duration: 1.2, repeat: Infinity, ease: "easeInOut" },
  },
  resolved: {
    scale: [0.9, 1.08, 1],
    transition: { duration: 0.3, ease: "easeOut" },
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

export const skeletonShimmerVariants: Variants = {
  initial: { opacity: 0.4 },
  animate: {
    opacity: [0.4, 0.8, 0.4],
    transition: {
      duration: 1.5,
      repeat: Infinity,
      ease: "easeInOut",
    },
  },
};

export const toastSpringVariants: Variants = {
  initial: { opacity: 0, y: 50, scale: 0.8 },
  animate: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: {
      type: "spring",
      stiffness: 450,
      damping: 25,
    },
  },
  exit: {
    opacity: 0,
    scale: 0.85,
    transition: { duration: 0.15 },
  },
};

export const pageVariants: Variants = {
  initial: { opacity: 0, y: 10, scale: 0.99 },
  animate: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: { duration: 0.28, ease: [0.16, 1, 0.3, 1] },
  },
  exit: { opacity: 0, y: -6, transition: { duration: 0.15 } },
};
