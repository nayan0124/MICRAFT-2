"use client";
import React from "react";
import { motion } from "framer-motion";
import { Mail, Phone, ExternalLink, CheckCircle2, AlertCircle, XCircle, Globe, Share2 } from "lucide-react";

export interface ContactData {
  id: string | number;
  name: string;
  designation?: string;
  department?: string;
  emailPublic?: string;
  phonePublic?: string;
  linkedinUrl?: string;
  source: string;
  sourceUrl?: string;
  verificationStatus: "VERIFIED" | "UNVERIFIED" | "INVALID";
  isPublicData: boolean;
}

interface ContactCardProps {
  contact: ContactData;
  index?: number;
}

const SOURCE_LABELS: Record<string, string> = {
  COMPANY_WEBSITE: "Company Website",
  LINKEDIN: "LinkedIn",
  CRUNCHBASE: "Crunchbase",
  BUSINESS_DIRECTORY: "Business Directory",
  MANUAL: "Manual Entry",
};

function VerificationBadge({ status }: { status: string }) {
  if (status === "VERIFIED") return (
    <span className="inline-flex items-center gap-1 text-[10px] font-black text-emerald-400 px-2 py-0.5 rounded-full bg-emerald-500/15 border border-emerald-500/30">
      <CheckCircle2 className="w-3 h-3" /> Verified
    </span>
  );
  if (status === "INVALID") return (
    <span className="inline-flex items-center gap-1 text-[10px] font-black text-rose-400 px-2 py-0.5 rounded-full bg-rose-500/15 border border-rose-500/30">
      <XCircle className="w-3 h-3" /> Invalid
    </span>
  );
  return (
    <span className="inline-flex items-center gap-1 text-[10px] font-black text-amber-400 px-2 py-0.5 rounded-full bg-amber-500/15 border border-amber-500/30">
      <AlertCircle className="w-3 h-3" /> Unverified
    </span>
  );
}

export function ContactCard({ contact, index = 0 }: ContactCardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.2, delay: index * 0.05, ease: "easeOut" }}
      className="glass-card p-4 space-y-3 border border-white/10 hover:border-cyan-500/30 transition-all"
    >
      {/* Name + verification */}
      <div className="flex items-start justify-between gap-2">
        <div>
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-cyan-500/15 border border-cyan-500/30 flex items-center justify-center font-black text-cyan-400 text-sm flex-shrink-0">
              {contact.name.charAt(0)}
            </div>
            <div>
              <div className="text-sm font-extrabold text-foreground">{contact.name}</div>
              {contact.designation && (
                <div className="text-xs text-muted-foreground font-semibold">{contact.designation}
                  {contact.department && ` · ${contact.department}`}
                </div>
              )}
            </div>
          </div>
        </div>
        <VerificationBadge status={contact.verificationStatus} />
      </div>

      {/* Contact details */}
      <div className="space-y-1.5 text-xs">
        {contact.emailPublic && (
          <a href={`mailto:${contact.emailPublic}`}
            className="flex items-center gap-2 text-cyan-400 hover:text-cyan-300 hover:underline font-bold">
            <Mail className="w-3.5 h-3.5 flex-shrink-0" />
            {contact.emailPublic}
          </a>
        )}
        {contact.phonePublic && (
          <a href={`tel:${contact.phonePublic}`}
            className="flex items-center gap-2 text-emerald-400 hover:text-emerald-300 hover:underline font-bold">
            <Phone className="w-3.5 h-3.5 flex-shrink-0" />
            {contact.phonePublic}
          </a>
        )}
        {contact.linkedinUrl && (
          <a href={contact.linkedinUrl} target="_blank" rel="noreferrer"
            className="flex items-center gap-2 text-purple-400 hover:text-purple-300 hover:underline font-bold">
            <Share2 className="w-3.5 h-3.5 flex-shrink-0" />
            LinkedIn Profile
          </a>
        )}
      </div>

      {/* Source */}
      <div className="flex items-center justify-between pt-2 border-t border-white/10">
        <div className="flex items-center gap-1.5 text-[10px] text-muted-foreground font-bold">
          <Globe className="w-3 h-3" />
          {SOURCE_LABELS[contact.source] || contact.source}
        </div>
        {contact.sourceUrl && (
          <a href={contact.sourceUrl} target="_blank" rel="noreferrer"
            className="flex items-center gap-1 text-[10px] text-muted-foreground hover:text-foreground transition-colors">
            <ExternalLink className="w-3 h-3" /> Source
          </a>
        )}
      </div>
    </motion.div>
  );
}
