"use client";

import React, { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import {
  Bell,
  Flame,
  Clock,
  Compass,
  UserCheck,
  CheckCheck,
  ExternalLink,
  ChevronRight,
  Sparkles,
  AlertCircle
} from "lucide-react";
import { api, NotificationItem } from "@/lib/api";

function formatRelativeTime(dateStr: string | Date): string {
  try {
    const d = new Date(dateStr);
    const now = new Date();
    const diffSec = Math.floor((now.getTime() - d.getTime()) / 1000);
    if (isNaN(diffSec)) return "recently";
    if (diffSec < 60) return "just now";
    if (diffSec < 3600) return `${Math.floor(diffSec / 60)}m ago`;
    if (diffSec < 86400) return `${Math.floor(diffSec / 3600)}h ago`;
    return `${Math.floor(diffSec / 86400)}d ago`;
  } catch {
    return "recently";
  }
}

export function NotificationDropdown() {
  const router = useRouter();
  const [isOpen, setIsOpen] = useState(false);
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [readIds, setReadIds] = useState<Set<string>>(new Set());
  const [isLoading, setIsLoading] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Load read status from localStorage
  useEffect(() => {
    try {
      const stored = localStorage.getItem("micraft_read_notifications");
      if (stored) {
        setReadIds(new Set(JSON.parse(stored)));
      }
    } catch {}
  }, []);

  const fetchNotifications = async () => {
    setIsLoading(true);
    try {
      const res = await api.getNotifications();
      setNotifications(res.notifications || []);
    } catch (err) {
      console.error("Failed to fetch notifications:", err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchNotifications();
    const interval = setInterval(fetchNotifications, 60000); // 1-minute auto-refresh
    return () => clearInterval(interval);
  }, []);

  // Click outside and escape handler
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === "Escape") setIsOpen(false);
    };

    if (isOpen) {
      document.addEventListener("mousedown", handleClickOutside);
      document.addEventListener("keydown", handleEscape);
    }
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleEscape);
    };
  }, [isOpen]);

  const unreadCount = notifications.filter((n) => !readIds.has(n.id)).length;

  const markAllRead = () => {
    const allIds = new Set(notifications.map((n) => n.id));
    setReadIds(allIds);
    try {
      localStorage.setItem("micraft_read_notifications", JSON.stringify(Array.from(allIds)));
    } catch {}
  };

  const handleNotificationClick = (item: NotificationItem) => {
    const updated = new Set(readIds);
    updated.add(item.id);
    setReadIds(updated);
    try {
      localStorage.setItem("micraft_read_notifications", JSON.stringify(Array.from(updated)));
    } catch {}
    setIsOpen(false);
    router.push(item.link);
  };

  const getIcon = (type: string) => {
    switch (type) {
      case "lead_hot":
        return <Flame className="w-4 h-4 text-amber-500" />;
      case "task_overdue":
        return <Clock className="w-4 h-4 text-rose-500" />;
      case "contact_verified":
        return <UserCheck className="w-4 h-4 text-cyan-400" />;
      case "batch_discovery":
      default:
        return <Compass className="w-4 h-4 text-teal-400" />;
    }
  };

  return (
    <div className="relative" ref={dropdownRef}>
      {/* Bell Trigger Button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        aria-label={`View notifications, ${unreadCount} unread`}
        aria-expanded={isOpen}
        className={`w-9 h-9 rounded-full border transition-all flex items-center justify-center relative cursor-pointer focus-visible:ring-2 focus-visible:ring-cyan-500 focus-visible:outline-none ${
          isOpen
            ? "bg-cyan-500/20 text-cyan-400 border-cyan-500/40"
            : "bg-[var(--surface-elevated)] border-[var(--border-subtle)] text-[var(--foreground-secondary)] hover:text-[var(--foreground)] hover:border-cyan-500/30"
        }`}
      >
        <Bell className="w-4 h-4" />
        {unreadCount > 0 && (
          <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-rose-500 shadow-[0_0_8px_#F43F5E] animate-pulse" />
        )}
      </button>

      {/* Dropdown Popover */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 8 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 8 }}
            transition={{ duration: 0.18, ease: "easeOut" }}
            className="absolute right-0 mt-3 w-80 sm:w-96 rounded-2xl bg-[var(--card)] border border-[var(--card-border)] shadow-2xl overflow-hidden z-50 backdrop-blur-xl"
            style={{ transformOrigin: "top right" }}
          >
            {/* Header */}
            <div className="p-4 border-b border-[var(--card-border)] flex items-center justify-between bg-[var(--surface-elevated)]">
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold text-[var(--foreground)]">Recent Activity</span>
                {unreadCount > 0 && (
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-mono font-bold bg-rose-500/15 text-rose-600 dark:text-rose-400 border border-rose-500/30">
                    {unreadCount} new
                  </span>
                )}
              </div>

              {unreadCount > 0 && (
                <button
                  onClick={markAllRead}
                  className="text-[11px] font-semibold text-cyan-600 dark:text-cyan-400 hover:underline flex items-center gap-1 cursor-pointer"
                >
                  <CheckCheck className="w-3.5 h-3.5" />
                  <span>Mark all read</span>
                </button>
              )}
            </div>

            {/* Notification Items List */}
            <div className="max-h-96 overflow-y-auto divide-y divide-[var(--border-subtle)]">
              {notifications.length === 0 ? (
                <div className="p-8 text-center space-y-2 text-[var(--foreground-muted)]">
                  <Bell className="w-8 h-8 mx-auto opacity-40 text-cyan-500" />
                  <p className="text-xs font-bold text-[var(--foreground)]">No new activity</p>
                  <p className="text-[11px] text-[var(--foreground-secondary)]">
                    All lead scoring runs, follow-ups, and discoveries are up to date.
                  </p>
                </div>
              ) : (
                notifications.map((item) => {
                  const isRead = readIds.has(item.id);
                  return (
                    <div
                      key={item.id}
                      onClick={() => handleNotificationClick(item)}
                      className={`p-3.5 flex items-start gap-3 hover:bg-[var(--surface-elevated)] transition-colors cursor-pointer group relative ${
                        !isRead ? "bg-cyan-500/[0.04]" : ""
                      }`}
                    >
                      <div className="w-8 h-8 rounded-xl bg-[var(--surface-elevated)] border border-[var(--border-subtle)] flex items-center justify-center shrink-0 mt-0.5 group-hover:scale-105 transition-transform">
                        {getIcon(item.type)}
                      </div>

                      <div className="flex-1 min-w-0 space-y-1">
                        <div className="flex items-center justify-between gap-2">
                          <p className={`text-xs font-bold truncate ${
                            !isRead ? "text-[var(--foreground)]" : "text-[var(--foreground-secondary)]"
                          }`}>
                            {item.title}
                          </p>
                          <span className="text-[10px] font-mono text-[var(--foreground-muted)] shrink-0">
                            {formatRelativeTime(item.timestamp)}
                          </span>
                        </div>

                        <p className="text-xs text-[var(--foreground-secondary)] line-clamp-2 leading-relaxed">
                          {item.message}
                        </p>
                      </div>

                      {!isRead && (
                        <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 shrink-0 mt-2 self-start" />
                      )}
                    </div>
                  );
                })
              )}
            </div>

            {/* Footer */}
            <div className="p-2.5 bg-[var(--surface-elevated)] border-t border-[var(--card-border)] text-center">
              <Link
                href="/leads"
                onClick={() => setIsOpen(false)}
                className="text-[11px] font-bold text-cyan-600 dark:text-cyan-400 hover:underline inline-flex items-center gap-1"
              >
                <span>View Full Lead Pipeline</span>
                <ChevronRight className="w-3 h-3" />
              </Link>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
