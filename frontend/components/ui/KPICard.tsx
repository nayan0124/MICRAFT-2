"use client";

import React from "react";
import { motion } from "framer-motion";
import { TrendingDown, TrendingUp, Users, Flame, CheckCircle, Phone, Building2, Zap } from "lucide-react";

export interface KPICardData {
  id?: string;
  label: string;
  value: number | string;
  change: number;
  trend: "up" | "down";
  icon: string;
}

interface KPICardProps {
  card: KPICardData;
  index?: number;
  className?: string;
}

const iconMap: Record<string, any> = {
  users: Users,
  flame: Flame,
  "check-circle": CheckCircle,
  phone: Phone,
  building: Building2,
  zap: Zap,
};

export function KPICard({ card, index = 0, className = "" }: KPICardProps) {
  const IconComponent = iconMap[card.icon] || Users;
  const TrendIcon = card.trend === "up" ? TrendingUp : TrendingDown;
  const trendColor = card.trend === "up" ? "text-emerald-400" : "text-rose-400";

  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.07, duration: 0.35, ease: "easeOut" }}
      className={`glass-card card-hover p-6 ${className}`}
    >
      <div className="flex items-start justify-between">
        <div className="flex-1">
          <p className="text-xs font-extrabold uppercase tracking-wider text-muted-foreground mb-1.5">
            {card.label}
          </p>
          <p className="text-3xl lg:text-4xl font-black text-foreground tracking-tight">
            {typeof card.value === "number" ? card.value.toLocaleString() : card.value}
          </p>
          <div className="flex items-center gap-1.5 mt-3">
            <TrendIcon className={`w-4 h-4 ${trendColor}`} />
            <span className={`text-xs font-extrabold ${trendColor}`}>
              {card.trend === "up" ? "+" : ""}{card.change}%
            </span>
            <span className="text-[11px] text-muted-foreground font-semibold">vs last month</span>
          </div>
        </div>
        <div className="p-3 bg-[#88D20C]/15 border border-[#88D20C]/30 rounded-xl text-[#88D20C] shrink-0">
          <IconComponent className="w-6 h-6" />
        </div>
      </div>
    </motion.div>
  );
}
