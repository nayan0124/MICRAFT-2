"use client";

import React, { createContext, useContext, useState, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";

interface ModalContextType {
  openModal: (id: string, content: React.ReactNode, options?: ModalOptions) => void;
  closeModal: (id?: string) => void;
  closeAllModals: () => void;
  activeModalId: string | null;
}

export interface ModalOptions {
  type?: "dialog" | "popover" | "sheet" | "tooltip";
  centered?: boolean;
  closeOnBackdropClick?: boolean;
  closeOnEsc?: boolean;
}

const ModalContext = createContext<ModalContextType | undefined>(undefined);

interface ActiveModal {
  id: string;
  content: React.ReactNode;
  options: ModalOptions;
}

export function ModalProvider({ children }: { children: React.ReactNode }) {
  const [modalStack, setModalStack] = useState<ActiveModal[]>([]);

  const openModal = useCallback((id: string, content: React.ReactNode, options: ModalOptions = {}) => {
    setModalStack((prev) => {
      const filtered = prev.filter((m) => m.id !== id);
      return [...filtered, { id, content, options }];
    });
  }, []);

  const closeModal = useCallback((id?: string) => {
    setModalStack((prev) => {
      if (prev.length === 0) return prev;
      if (!id) return prev.slice(0, -1);
      return prev.filter((m) => m.id !== id);
    });
  }, []);

  const closeAllModals = useCallback(() => {
    setModalStack([]);
  }, []);

  const activeModal = modalStack[modalStack.length - 1] || null;

  // ESC Key Dismissal
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && activeModal) {
        if (activeModal.options.closeOnEsc !== false) {
          closeModal(activeModal.id);
        }
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [activeModal, closeModal]);

  return (
    <ModalContext.Provider
      value={{
        openModal,
        closeModal,
        closeAllModals,
        activeModalId: activeModal?.id || null,
      }}
    >
      {children}

      {/* ── GLOBAL SINGLE BACKDROP LAYER FOR ALL MODALS & DIALOGS ── */}
      <AnimatePresence>
        {activeModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 overflow-x-hidden overflow-y-auto">
            {/* Backdrop Blur & Dimming */}
            <motion.div
              className="fixed inset-0"
              style={{
                background: "rgba(15, 20, 32, 0.5)",
                backdropFilter: "blur(8px)",
                WebkitBackdropFilter: "blur(8px)",
              }}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2, ease: "easeOut" }}
              onClick={() => {
                if (activeModal.options.closeOnBackdropClick !== false) {
                  closeModal(activeModal.id);
                }
              }}
              aria-label="Close background overlay"
            />

            {/* Modal Content Layer */}
            <motion.div
              key={activeModal.id}
              className="relative z-10 max-w-full my-auto"
              initial={{ opacity: 0, y: 20, scale: 0.93 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 12, scale: 0.95 }}
              transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
              onClick={(e) => e.stopPropagation()}
            >
              {activeModal.content}
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </ModalContext.Provider>
  );
}

export function useModal() {
  const context = useContext(ModalContext);
  if (!context) {
    throw new Error("useModal must be used within a ModalProvider");
  }
  return context;
}
