"use client";

import React, { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import { ProtectedRoute } from "@/components/shell/ProtectedRoute";
import { OpportunityBadge } from "@/components/ui/OpportunityBadge";
import { RequirementCard } from "@/components/ui/RequirementCard";
import { DecisionMakerStack } from "@/components/ui/DecisionMakerStack";
import { ContactList } from "@/components/ui/ContactList";
import { ContactData } from "@/components/ui/ContactCard";
import { LeadStatusBadge } from "@/components/ui/LeadStatusBadge";
import { ScoreGaugeAnimated } from "@/components/ui/ScoreGaugeAnimated";
import { ScoreBreakdownTable } from "@/components/ui/ScoreBreakdownTable";
import { ProductRecommendationCard } from "@/components/ui/ProductRecommendationCard";
import { INITIAL_COMPANIES, CompanyLead, ActivityItem } from "@/lib/mockData";
import { api } from "@/lib/api";
import { motion, AnimatePresence } from "framer-motion";
import {
  ArrowLeft,
  Building2,
  Globe,
  MapPin,
  Users,
  Sparkles,
  UserCheck,
  Clock,
  Zap,
  FileText,
  Play,
  Loader2,
} from "lucide-react";

export default function LeadDetailPage() {
  const params = useParams();
  const router = useRouter();
  const leadIdStr = String(params?.id || "1");
  const isNumericId = !isNaN(Number(leadIdStr));
  const numericId = isNumericId ? Number(leadIdStr) : 1;

  const [company, setCompany] = useState<CompanyLead | undefined>(() => {
    return INITIAL_COMPANIES.find((c) => c.id === leadIdStr) || INITIAL_COMPANIES[0];
  });

  const [intelligence, setIntelligence] = useState<any>(null);
  const [loadingIntel, setLoadingIntel] = useState(false);
  const [runningPipeline, setRunningPipeline] = useState(false);
  const [activeTab, setActiveTab] = useState<"overview" | "decision_makers" | "contacts" | "scoring" | "activities" | "notes">("overview");
  const [newNoteText, setNewNoteText] = useState("");

  useEffect(() => {
    async function loadIntel() {
      if (!isNumericId) return;
      setLoadingIntel(true);
      try {
        const intelData = await api.getFullIntelligence(numericId);
        setIntelligence(intelData as any);
      } catch (err) {
        console.log("Using local intelligence state for lead:", leadIdStr);
      } finally {
        setLoadingIntel(false);
      }
    }
    loadIntel();
  }, [leadIdStr, isNumericId, numericId]);

  const handleRunFullPipeline = async () => {
    if (!isNumericId) return;
    setRunningPipeline(true);
    try {
      const result = await api.runFullPipeline(numericId);
      setIntelligence(result);
    } catch (err: any) {
      alert("Error running pipeline: " + (err.message || "Backend offline"));
    } finally {
      setRunningPipeline(false);
    }
  };

  if (!company) {
    return (
      <ProtectedRoute>
        <div className="text-center py-12 space-y-4">
          <Building2 className="w-12 h-12 mx-auto" style={{ color: "var(--color-accent-rust)" }} />
          <h2 className="text-xl font-bold" style={{ color: "var(--color-text-primary)" }}>Lead Record Not Found</h2>
          <button onClick={() => router.push("/database")} className="btn-rust text-xs">
            Return to Database
          </button>
        </div>
      </ProtectedRoute>
    );
  }

  const handleAddNote = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newNoteText.trim()) return;

    const newActivity: ActivityItem = {
      id: `act-${Date.now()}`,
      type: "note",
      title: "Team Note Added",
      description: newNoteText,
      timestamp: "Just now",
      author: company.salesOwner.name,
    };

    setCompany({
      ...company,
      activities: [newActivity, ...company.activities],
      notes: [newNoteText, ...company.notes],
    });

    setNewNoteText("");
  };

  const contactsList: ContactData[] = intelligence?.contacts?.map((c: any) => ({
    id: c.id,
    name: c.name,
    designation: c.designation || undefined,
    department: c.department || undefined,
    emailPublic: c.email_public || undefined,
    phonePublic: c.phone_public || undefined,
    linkedinUrl: c.linkedin_url || undefined,
    source: c.source || "MANUAL",
    sourceUrl: c.source_url || undefined,
    verificationStatus: c.verification_status || "UNVERIFIED",
    isPublicData: c.is_public_data ?? true,
  })) || company.decisionMakers.map((dm, idx) => ({
    id: dm.id || `dm-${idx}`,
    name: dm.name,
    designation: dm.role,
    department: dm.department,
    emailPublic: dm.email,
    phonePublic: dm.phone,
    linkedinUrl: dm.linkedin,
    source: dm.source || "LinkedIn",
    verificationStatus: dm.status === "Verified" ? "VERIFIED" : "UNVERIFIED",
    isPublicData: true,
  }));

  const overallScore = intelligence?.score?.overall_score ?? company.leadScore;
  const scoreFactors = intelligence?.score?.factors || {
    industry_relevance: 92,
    company_size_fit: 85,
    product_opportunity_fit: 95,
    business_operations_signal: 80,
    requirement_strength: 90,
    digital_transformation_signals: 75,
    decision_maker_availability: 88,
    contact_availability: 82,
    location_accessibility: 90,
    business_complexity: 78,
  };

  const qualificationStatus = intelligence?.qualification?.status || (company.priority === "Hot" ? "HOT" : "WARM");
  const qualificationReasoning = intelligence?.qualification?.reasoning || company.aiQualification.generatedReason;
  const recommendedProduct = intelligence?.recommendation?.recommended_product || company.productFit;
  const matchScore = intelligence?.recommendation?.match_score || Math.round(company.productConfidence * 100);
  const recReasoning = intelligence?.recommendation?.reasoning || company.aiQualification.generatedReason;
  const altProducts = intelligence?.recommendation?.alternative_products || [
    { product: "DMS", match_score: 55, why: "Document workflow automation for compliance." },
    { product: "COURIER", match_score: 35, why: "Fleet dispatch tracking." },
  ];

  return (
    <ProtectedRoute>
      <div className="max-w-6xl mx-auto space-y-6 px-4 py-6">
        {/* Back navigation + Run Pipeline Button */}
        <div className="flex items-center justify-between">
          <button
            onClick={() => router.push("/database")}
            className="inline-flex items-center gap-2 text-xs font-bold transition-colors uppercase tracking-wider cursor-pointer"
            style={{ color: "var(--color-text-muted)" }}
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Database
          </button>

          <motion.button
            whileHover={{ y: -2 }}
            whileTap={{ scale: 0.97 }}
            onClick={handleRunFullPipeline}
            disabled={runningPipeline}
            className="btn-rust text-xs shrink-0 disabled:opacity-50"
          >
            {runningPipeline ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Running Pipeline…</span>
              </>
            ) : (
              <>
                <Play className="w-4 h-4 fill-current" />
                <span>Run AI Intelligence Pipeline</span>
              </>
            )}
          </motion.button>
        </div>

        {/* Company Header Glass Card */}
        <div className="glass-card p-6 lg:p-8 relative overflow-hidden">
          <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-6">
            <div className="flex items-start gap-4">
              <div className="w-14 h-14 rounded-2xl flex items-center justify-center font-black text-2xl shrink-0"
                style={{
                  background: "rgba(200, 90, 50, 0.12)",
                  border: "1px solid rgba(200, 90, 50, 0.28)",
                  color: "var(--color-accent-rust)",
                }}
              >
                {company.name.charAt(0)}
              </div>
              <div className="space-y-2">
                <div className="flex flex-wrap items-center gap-3">
                  <h1 className="font-serif text-3xl sm:text-4xl font-normal tracking-tight text-white">{company.name}</h1>
                  <LeadStatusBadge
                    status={qualificationStatus as any}
                    reasoning={qualificationReasoning}
                    size="sm"
                    generationMethod={intelligence?.qualification?.generation_method || "rule_based"}
                  />
                </div>

                <div className="flex flex-wrap items-center gap-4 text-xs font-bold" style={{ color: "var(--color-text-muted)" }}>
                  <span className="font-extrabold" style={{ color: "var(--color-accent-rust)" }}>{company.industry}</span>
                  <span>• {company.businessType}</span>
                  <a
                    href={company.website}
                    target="_blank"
                    rel="noreferrer"
                    className="flex items-center gap-1 hover:underline font-semibold"
                    style={{ color: "var(--color-accent-rose)" }}
                  >
                    <Globe className="w-3.5 h-3.5" />
                    Website
                  </a>
                  <span className="flex items-center gap-1">
                    <MapPin className="w-3.5 h-3.5" style={{ color: "var(--color-accent-rose)" }} />
                    {company.location}
                  </span>
                  <span className="flex items-center gap-1">
                    <Users className="w-3.5 h-3.5" style={{ color: "var(--color-accent-sage)" }} />
                    {company.companySize} ({company.employeeCount} employees)
                  </span>
                </div>
              </div>
            </div>

            {/* Score Ring & Opportunity */}
            <div className="flex flex-row lg:flex-col items-center lg:items-end justify-between gap-4 shrink-0">
              <ScoreGaugeAnimated score={overallScore} size={90} strokeWidth={8} showLabel={false} />
              <OpportunityBadge opportunity={recommendedProduct as any} confidence={matchScore / 100} />
            </div>
          </div>
        </div>

        {/* Grid Layout: Main Content + Side Panel */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Main Column */}
          <div className="lg:col-span-2 space-y-6">
            {/* Tab Navigation */}
            <div className="flex items-center gap-2 p-1.5 rounded-2xl glass-card overflow-x-auto">
              {[
                { id: "overview", label: "AI Overview", icon: Sparkles },
                { id: "decision_makers", label: "Decision Makers", icon: UserCheck },
                { id: "contacts", label: `Contacts (${contactsList.length})`, icon: Users },
                { id: "scoring", label: `10-Factor Score`, icon: Zap },
                { id: "activities", label: `Activities`, icon: Clock },
                { id: "notes", label: `Notes`, icon: FileText },
              ].map((tab) => {
                const Icon = tab.icon;
                const isActive = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id as any)}
                    className={`py-2 px-3 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5 whitespace-nowrap cursor-pointer ${
                      isActive ? "active" : ""
                    }`}
                    style={{
                      background: isActive ? "rgba(200, 90, 50, 0.14)" : "transparent",
                      border: isActive ? "1px solid rgba(200, 90, 50, 0.3)" : "1px solid transparent",
                      color: isActive ? "var(--color-accent-rust)" : "var(--color-text-muted)",
                    }}
                  >
                    <Icon className="w-3.5 h-3.5" />
                    <span>{tab.label}</span>
                  </button>
                );
              })}
            </div>

            {/* TAB 1: AI Overview */}
            {activeTab === "overview" && (
              <div className="space-y-6">
                <RequirementCard
                  productOpportunity={company.productFit}
                  recommendedProduct={recommendedProduct}
                  requirementText={intelligence?.requirement?.requirement_text || company.aiQualification.potentialRequirement}
                  aiReasoning={intelligence?.requirement?.ai_reasoning || recReasoning}
                  confidence={intelligence?.requirement?.confidence || Math.round(company.productConfidence * 100)}
                  generationMethod={intelligence?.requirement?.generation_method || "rule_based"}
                />

                <ProductRecommendationCard
                  recommendedProduct={recommendedProduct}
                  matchScore={matchScore}
                  reasoning={recReasoning}
                  alternativeProducts={altProducts}
                />
              </div>
            )}

            {/* TAB 2: Decision Makers */}
            {activeTab === "decision_makers" && (
              <div className="space-y-6">
                <DecisionMakerStack
                  productCategory={recommendedProduct}
                  decisionMakers={
                    intelligence?.decision_makers?.map((dm: any) => ({
                      id: dm.id,
                      name: dm.name,
                      title: dm.title,
                      department: dm.department,
                      rank: dm.rank,
                      reasoning: dm.reasoning,
                      productCategory: dm.product_category,
                    })) ||
                    company.decisionMakers.map((dm, idx) => ({
                      id: dm.id,
                      name: dm.name,
                      title: dm.role,
                      department: dm.department,
                      rank: idx + 1,
                      email: dm.email,
                      productCategory: company.productFit,
                    }))
                  }
                />
              </div>
            )}

            {/* TAB 3: Contacts */}
            {activeTab === "contacts" && (
              <div className="space-y-6">
                <ContactList contacts={contactsList} />
              </div>
            )}

            {/* TAB 4: 10-Factor Scoring */}
            {activeTab === "scoring" && (
              <div className="space-y-6">
                <div className="glass-card p-6 flex flex-col md:flex-row items-center justify-around gap-6">
                  <ScoreGaugeAnimated score={overallScore} size={140} strokeWidth={12} label="Overall Score" />
                  <div className="space-y-2 text-center md:text-left">
                    <h4 className="text-sm font-extrabold" style={{ color: "var(--color-text-primary)" }}>Multi-Factor Scoring Engine</h4>
                    <p className="text-xs leading-relaxed max-w-sm" style={{ color: "var(--color-text-muted)" }}>
                      Score is computed dynamically across 10 strategic data factors including industry fit, operational signals, digital readiness, and decision-maker availability.
                    </p>
                  </div>
                </div>

                <ScoreBreakdownTable factors={scoreFactors} />
              </div>
            )}

            {/* TAB 5: Activities */}
            {activeTab === "activities" && (
              <div className="glass-card p-6 space-y-4">
                <h3 className="text-sm font-extrabold flex items-center gap-2" style={{ color: "var(--color-text-primary)" }}>
                  <Clock className="w-4 h-4" style={{ color: "var(--color-accent-rust)" }} /> Activity History
                </h3>
                <div className="space-y-3">
                  {company.activities.map((act) => (
                    <div key={act.id} className="p-3 rounded-xl flex items-start justify-between gap-3"
                      style={{
                        background: "rgba(107, 90, 80, 0.06)",
                        border: "1px solid var(--color-glass-border)",
                      }}
                    >
                      <div>
                        <div className="text-xs font-bold" style={{ color: "var(--color-text-primary)" }}>{act.title}</div>
                        <div className="text-xs mt-0.5" style={{ color: "var(--color-text-muted)" }}>{act.description}</div>
                      </div>
                      <span className="text-[10px] font-bold whitespace-nowrap" style={{ color: "var(--color-text-tertiary)" }}>{act.timestamp}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* TAB 6: Notes */}
            {activeTab === "notes" && (
              <div className="glass-card p-6 space-y-4">
                <h3 className="text-sm font-extrabold flex items-center gap-2" style={{ color: "var(--color-text-primary)" }}>
                  <FileText className="w-4 h-4" style={{ color: "var(--color-accent-rust)" }} /> Team Notes
                </h3>

                <form onSubmit={handleAddNote} className="space-y-2">
                  <textarea
                    value={newNoteText}
                    onChange={(e) => setNewNoteText(e.target.value)}
                    placeholder="Add a private note about this lead…"
                    className="warm-search-input text-xs"
                    style={{ paddingLeft: "1rem" }}
                    rows={3}
                  />
                  <button type="submit" className="btn-rust text-xs">
                    Save Note
                  </button>
                </form>

                <div className="space-y-2 pt-2">
                  {company.notes.map((note, i) => (
                    <div key={i} className="p-3 rounded-xl text-xs font-medium"
                      style={{
                        background: "rgba(107, 90, 80, 0.06)",
                        border: "1px solid var(--color-glass-border)",
                        color: "var(--color-text-primary)",
                      }}
                    >
                      {note}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Right Column: Lead Qualification & Sales Metadata */}
          <div className="space-y-6">
            <div className="glass-card p-5 space-y-4">
              <h3 className="text-xs font-extrabold uppercase tracking-wider" style={{ color: "var(--color-text-tertiary)" }}>
                Lead Qualification
              </h3>
              <LeadStatusBadge status={qualificationStatus as any} reasoning={qualificationReasoning} size="lg" showReasoning={true} />
            </div>

            <div className="glass-card p-5 space-y-4">
              <h3 className="text-xs font-extrabold uppercase tracking-wider" style={{ color: "var(--color-text-tertiary)" }}>
                Sales Assignment
              </h3>
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-full flex items-center justify-center font-black text-sm"
                  style={{
                    background: "rgba(200, 90, 50, 0.12)",
                    border: "1px solid rgba(200, 90, 50, 0.3)",
                    color: "var(--color-accent-rust)",
                  }}
                >
                  {company.salesOwner.name.charAt(0)}
                </div>
                <div>
                  <div className="text-xs font-black" style={{ color: "var(--color-text-primary)" }}>{company.salesOwner.name}</div>
                  <div className="text-[11px] font-semibold" style={{ color: "var(--color-text-muted)" }}>{company.salesOwner.email}</div>
                </div>
              </div>

              <div className="pt-2.5 space-y-2 text-xs" style={{ borderTop: "1px solid var(--color-glass-border)" }}>
                <div className="flex justify-between">
                  <span className="font-semibold" style={{ color: "var(--color-text-muted)" }}>Last Activity:</span>
                  <span className="font-bold" style={{ color: "var(--color-text-primary)" }}>{company.lastActivity}</span>
                </div>
                <div className="flex justify-between">
                  <span className="font-semibold" style={{ color: "var(--color-text-muted)" }}>Next Follow-Up:</span>
                  <span className="font-bold" style={{ color: "var(--color-accent-rust)" }}>{company.nextFollowUp}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </ProtectedRoute>
  );
}
