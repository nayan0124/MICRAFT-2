"use client";
import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Layers, ChevronDown, ChevronUp } from "lucide-react";

export interface AlternativeProductItem {
  product: "MES" | "DMS" | "COURIER" | string;
  matchScore: number;
  why: string;
}

interface AlternativeProductsAccordionProps {
  alternatives: AlternativeProductItem[];
}

const PRODUCT_COLORS: Record<string, string> = {
  MES: "#88D20C",
  DMS: "#00D9FF",
  COURIER: "#FBBF24",
};

export function AlternativeProductsAccordion({ alternatives }: AlternativeProductsAccordionProps) {
  const [open, setOpen] = useState(false);

  if (!alternatives || !alternatives.length) return null;

  return (
    <div className="glass-card p-4 space-y-2">
      <button
        onClick={() => setOpen(!open)}
        className="w-full flex items-center justify-between text-xs font-extrabold text-muted-foreground hover:text-foreground transition-colors cursor-pointer"
      >
        <div className="flex items-center gap-2">
          <Layers className="w-4 h-4 text-[#88D20C]" />
          <span>Secondary Product Opportunities ({alternatives.length})</span>
        </div>
        {open ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="overflow-hidden space-y-2.5 pt-2"
          >
            {alternatives.map((item, i) => {
              const color = PRODUCT_COLORS[item.product] || "#88D20C";
              return (
                <div key={item.product || i} className="p-3 rounded-xl bg-white/5 border border-white/10 space-y-1.5">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-black" style={{ color }}>
                      {item.product}
                    </span>
                    <span className="text-xs font-bold text-muted-foreground">{item.matchScore}% Match</span>
                  </div>
                  <div className="h-1.5 bg-white/10 rounded-full overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all duration-500"
                      style={{ width: `${item.matchScore}%`, backgroundColor: color }}
                    />
                  </div>
                  <p className="text-[11px] text-muted-foreground leading-relaxed">{item.why}</p>
                </div>
              );
            })}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
