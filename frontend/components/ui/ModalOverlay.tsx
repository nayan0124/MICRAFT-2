"use client";

import React, { useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";

/* ─── ENTRANCE ANIMATION PRESETS ─── */
export type PopupType = "dialog" | "popover" | "sheet" | "tooltip";

export interface ModalOverlayProps {
  isOpen: boolean;
  onClose: () => void;
  children: React.ReactNode;
  type?: PopupType;
  /** Center content vertically (default true). Set false for top-aligned panels. */
  centered?: boolean;
}

const PRESET_VARIANTS: Record<PopupType, {
  initial: any;
  animate: any;
  exit: any;
  transition: any;
}> = {
  tooltip: {
    initial: { opacity: 0, y: -8 },
    animate: { opacity: 1, y: 0 },
    exit: { opacity: 0, y: -4 },
    transition: { duration: 0.15, ease: "easeOut" },
  },
  popover: {
    initial: { opacity: 0, y: -8, scale: 0.95 },
    animate: { opacity: 1, y: 0, scale: 1 },
    exit: { opacity: 0, y: -4, scale: 0.96 },
    transition: { duration: 0.15, ease: "easeOut" },
  },
  dialog: {
    initial: { opacity: 0, y: 20, scale: 0.9 },
    animate: { opacity: 1, y: 0, scale: 1 },
    exit: { opacity: 0, y: 12, scale: 0.95 },
    transition: { duration: 0.25, ease: [0.16, 1, 0.3, 1] },
  },
  sheet: {
    initial: { opacity: 0, y: 100 },
    animate: { opacity: 1, y: 0 },
    exit: { opacity: 0, y: 80 },
    transition: { type: "spring", stiffness: 300, damping: 25 },
  },
};

/* ─── STAGGER CONTAINER FOR MODAL CONTENT ITEMS ─── */
export const modalStaggerContainer = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: {
      staggerChildren: 0.05, // 50ms stagger between child items
      delayChildren: 0.05,
    },
  },
};

export const modalStaggerItem = {
  hidden: { opacity: 0, y: 8 },
  show: { opacity: 1, y: 0, transition: { duration: 0.2, ease: "easeOut" } },
};

export function ModalOverlay({
  isOpen,
  onClose,
  children,
  type = "dialog",
  centered = true,
}: ModalOverlayProps) {
  // ESC key listener for inline usages
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && isOpen) {
        onClose();
      }
    };
    if (isOpen) {
      window.addEventListener("keydown", handleKeyDown);
    }
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose]);

  const preset = PRESET_VARIANTS[type] || PRESET_VARIANTS.dialog;

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 overflow-x-hidden overflow-y-auto"
          style={{
            alignItems: centered ? "center" : "flex-start",
            paddingTop: centered ? 16 : 80,
          }}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18, ease: "easeOut" }}
        >
          {/* ── Blurred + dimmed backdrop (0 → 8px over 200ms ease-out via opacity fade, unblur on exit) ── */}
          <motion.div
            className="fixed inset-0"
            style={{
              background: "rgba(15, 20, 32, 0.6)",
              backdropFilter: "blur(12px)",
              WebkitBackdropFilter: "blur(12px)",
            }}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2, ease: "easeOut" }}
            onClick={onClose}
            aria-label="Close modal overlay"
          />

          {/* ── Content container (fully sharp, focus layer) ── */}
          <motion.div
            className="relative z-10 max-w-full my-auto"
            initial={preset.initial}
            animate={preset.animate}
            exit={preset.exit}
            transition={preset.transition}
            onClick={(e) => e.stopPropagation()}
          >
            {children}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
