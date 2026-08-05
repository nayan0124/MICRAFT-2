"use client";
import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Users, Search, SlidersHorizontal } from "lucide-react";
import { ContactCard, ContactData } from "./ContactCard";

interface ContactListProps {
  contacts: ContactData[];
  loading?: boolean;
}

const FILTERS = ["All", "VERIFIED", "UNVERIFIED", "INVALID"] as const;

function SkeletonList() {
  return (
    <div className="space-y-3">
      {[1, 2, 3].map(i => (
        <div key={i} className="glass-card p-4 animate-pulse space-y-3">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-white/10 rounded-lg" />
            <div className="space-y-1.5 flex-1">
              <div className="h-3.5 bg-white/10 rounded w-32" />
              <div className="h-3 bg-white/10 rounded w-48" />
            </div>
          </div>
          <div className="h-3 bg-white/10 rounded w-40" />
        </div>
      ))}
    </div>
  );
}

export function ContactList({ contacts, loading = false }: ContactListProps) {
  const [filter, setFilter] = useState<typeof FILTERS[number]>("All");
  const [search, setSearch] = useState("");

  if (loading) return <SkeletonList />;
  if (!contacts.length) return (
    <div className="glass-card p-8 text-center">
      <Users className="w-10 h-10 text-muted-foreground mx-auto mb-3 opacity-40" />
      <p className="text-sm text-muted-foreground font-semibold">No contacts discovered yet.</p>
      <p className="text-xs text-muted-foreground mt-1">Run contact discovery to populate this section.</p>
    </div>
  );

  const filtered = contacts.filter(c => {
    const matchesFilter = filter === "All" || c.verificationStatus === filter;
    const matchesSearch = !search || (
      c.name.toLowerCase().includes(search.toLowerCase()) ||
      c.emailPublic?.toLowerCase().includes(search.toLowerCase()) ||
      c.designation?.toLowerCase().includes(search.toLowerCase())
    );
    return matchesFilter && matchesSearch;
  });

  return (
    <div className="space-y-3">
      {/* Controls */}
      <div className="flex gap-3 flex-wrap items-center">
        {/* Search */}
        <div className="relative flex-1 min-w-[160px]">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted-foreground" />
          <input
            type="text"
            placeholder="Search contacts…"
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="w-full pl-8 pr-3 py-2 text-xs font-semibold bg-white/5 border border-white/15 rounded-xl text-foreground placeholder:text-muted-foreground focus:border-[#88D20C]/50 focus:outline-none transition-all"
          />
        </div>

        {/* Filter pills */}
        <div className="flex gap-1.5 flex-shrink-0">
          <SlidersHorizontal className="w-3.5 h-3.5 text-muted-foreground self-center" />
          {FILTERS.map(f => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`px-2.5 py-1 text-[10px] font-black rounded-lg border transition-all cursor-pointer ${
                filter === f
                  ? "bg-[#88D20C]/20 text-[#88D20C] border-[#88D20C]/40"
                  : "bg-white/5 text-muted-foreground border-white/10 hover:border-white/25"
              }`}
            >
              {f}
            </button>
          ))}
        </div>
      </div>

      {/* Count */}
      <div className="text-xs text-muted-foreground font-semibold">
        {filtered.length} of {contacts.length} contact{contacts.length !== 1 ? "s" : ""}
      </div>

      {/* Cards */}
      <AnimatePresence mode="popLayout">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {filtered.map((contact, i) => (
            <ContactCard key={contact.id} contact={contact} index={i} />
          ))}
        </div>
      </AnimatePresence>

      {filtered.length === 0 && (
        <div className="text-center py-6 text-xs text-muted-foreground font-semibold">
          No contacts match your filter.
        </div>
      )}
    </div>
  );
}
