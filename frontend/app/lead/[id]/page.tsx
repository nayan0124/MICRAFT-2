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
  RefreshCw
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

  // Fetch full intelligence from backend if numeric ID
  useEffect(() => {
    async function loadIntel() {
      if (!isNumericId) return;
      setLoadingIntel(true);
      try {
        const intelData = await api.getFullIntelligence(numericId);
        setIntelligence(intelData);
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
        <div className="text-center py-12">
          <Building2 className="w-12 h-12 text-[#88D20C] mx-auto mb-3" />
          <h2 className="text-xl font-bold text-foreground">Lead Record Not Found</h2>
          <button onClick={() => router.push("/database")} className="mt-4 px-4 py-2 bg-[#88D20C] text-[#030202] font-black rounded-xl text-xs cursor-pointer">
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

  // Convert contacts to format expected by ContactList component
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

  // Scores and factors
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

  // Status & Recommendation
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
      <div className="max-w-6xl mx-auto space-y-6">
        {/* Back navigation + Run Pipeline Button */}
        <div className="flex items-center justify-between">
          <button
            onClick={() => router.push("/database")}
            className="inline-flex items-center gap-2 text-xs font-bold text-muted-foreground hover:text-[#88D20C] transition-colors uppercase tracking-wider cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Database
          </button>

          <button
            onClick={handleRunFullPipeline}
            disabled={runningPipeline}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#88D20C] text-[#030202] font-black text-xs hover:bg-[#7abe08] transition-all shadow-md shadow-[#88D20C]/20 disabled:opacity-50 cursor-pointer"
          >
            {runningPipeline ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                Running Phase 4 & 5 Pipeline…
              </>
            ) : (
              <>
                <Play className="w-4 h-4 fill-current" />
                Run AI Intelligence Pipeline
              </>
            )}
          </button>
        </div>

        {/* Company Header Glass Card */}
        <div className="glass-card p-6 lg:p-8 relative overflow-hidden border border-white/10">
          <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-6">
            <div className="flex items-start gap-4">
              <div className="w-14 h-14 rounded-2xl bg-[#88D20C]/15 border border-[#88D20C]/30 flex items-center justify-center font-black text-2xl text-[#88D20C] shadow-xl shrink-0">
                {company.name.charAt(0)}
              </div>
              <div className="space-y-2">
                <div className="flex flex-wrap items-center gap-3">
                  <h1 className="text-2xl font-black text-foreground tracking-tight">{company.name}</h1>
                  <LeadStatusBadge status={qualificationStatus as any} reasoning={qualificationReasoning} size="sm" />
                </div>

                <div className="flex flex-wrap items-center gap-4 text-xs font-bold text-muted-foreground">
                  <span className="text-[#88D20C] font-extrabold">{company.industry}</span>
                  <span>• {company.businessType}</span>
                  <a
                    href={company.website}
                    target="_blank"
                    rel="noreferrer"
                    className="flex items-center gap-1 text-[#00D9FF] hover:underline"
                  >
                    <Globe className="w-3.5 h-3.5" />
                    Website
                  </a>
                  <span className="flex items-center gap-1 text-muted-foreground">
                    <MapPin className="w-3.5 h-3.5 text-[#88D20C]" />
                    {company.location}
                  </span>
                  <span className="flex items-center gap-1 text-muted-foreground">
                    <Users className="w-3.5 h-3.5 text-[#00D9FF]" />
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
            <div className="flex items-center gap-2 p-1.5 rounded-2xl glass-card border border-white/10 overflow-x-auto">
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
                    className={`py-2 px-3 rounded-xl text-xs font-extrabold transition-all flex items-center justify-center gap-1.5 whitespace-nowrap cursor-pointer ${
                      isActive
                        ? "bg-[#88D20C] text-[#030202] shadow-md shadow-[#88D20C]/20 font-black"
                        : "text-muted-foreground hover:text-foreground hover:bg-white/5"
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5" />
                    <span>{tab.label}</span>
                  </button>
                );
              })}
            </div>

            {/* TAB 1: AI Overview (Modules 4, 7, 9) */}
            {activeTab === "overview" && (
              <div className="space-y-6">
                {/* Module 4: Business Requirement Card */}
                <RequirementCard
                  productOpportunity={company.productFit}
                  recommendedProduct={recommendedProduct}
                  requirementText={intelligence?.requirement?.requirement_text || company.aiQualification.potentialRequirement}
                  aiReasoning={intelligence?.requirement?.ai_reasoning || recReasoning}
                  confidence={intelligence?.requirement?.confidence || Math.round(company.productConfidence * 100)}
                />

                {/* Module 9: Product Recommendation Card */}
                <ProductRecommendationCard
                  recommendedProduct={recommendedProduct}
                  matchScore={matchScore}
                  reasoning={recReasoning}
                  alternativeProducts={altProducts}
                />
              </div>
            )}

            {/* TAB 2: Decision Makers (Module 5) */}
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

            {/* TAB 3: Contacts (Module 6) */}
            {activeTab === "contacts" && (
              <div className="space-y-6">
                <ContactList contacts={contactsList} />
              </div>
            )}

            {/* TAB 4: 10-Factor Scoring (Module 8) */}
            {activeTab === "scoring" && (
              <div className="space-y-6">
                <div className="glass-card p-6 flex flex-col md:flex-row items-center justify-around gap-6">
                  <ScoreGaugeAnimated score={overallScore} size={140} strokeWidth={12} label="Overall Score" />
                  <div className="space-y-2 text-center md:text-left">
                    <h4 className="text-sm font-extrabold text-foreground">Multi-Factor Scoring Engine</h4>
                    <p className="text-xs text-muted-foreground leading-relaxed max-w-sm">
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
                <h3 className="text-sm font-extrabold text-foreground flex items-center gap-2">
                  <Clock className="w-4 h-4 text-[#88D20C]" /> Activity History
                </h3>
                <div className="space-y-3">
                  {company.activities.map((act) => (
                    <div key={act.id} className="p-3 rounded-xl bg-white/5 border border-white/10 flex items-start justify-between gap-3">
                      <div>
                        <div className="text-xs font-bold text-foreground">{act.title}</div>
                        <div className="text-xs text-muted-foreground mt-0.5">{act.description}</div>
                      </div>
                      <span className="text-[10px] text-muted-foreground font-bold whitespace-nowrap">{act.timestamp}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* TAB 6: Notes */}
            {activeTab === "notes" && (
              <div className="glass-card p-6 space-y-4">
                <h3 className="text-sm font-extrabold text-foreground flex items-center gap-2">
                  <FileText className="w-4 h-4 text-[#88D20C]" /> Team Notes
                </h3>

                <form onSubmit={handleAddNote} className="space-y-2">
                  <textarea
                    value={newNoteText}
                    onChange={(e) => setNewNoteText(e.target.value)}
                    placeholder="Add a private note about this lead…"
                    className="w-full p-3 text-xs bg-white/5 border border-white/15 rounded-xl text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-[#88D20C]"
                    rows={3}
                  />
                  <button type="submit" className="px-4 py-2 bg-[#88D20C] text-[#030202] font-black rounded-xl text-xs cursor-pointer">
                    Save Note
                  </button>
                </form>

                <div className="space-y-2 pt-2">
                  {company.notes.map((note, i) => (
                    <div key={i} className="p-3 rounded-xl bg-white/5 border border-white/10 text-xs text-foreground font-medium">
                      {note}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Right Column: Lead Status & Key Intelligence Summary */}
          <div className="space-y-6">
            {/* Lead Qualification Panel */}
            <div className="glass-card p-5 space-y-4 border border-white/10">
              <h3 className="text-xs font-extrabold text-muted-foreground uppercase tracking-wider">
                Lead Qualification (Module 7)
              </h3>
              <LeadStatusBadge status={qualificationStatus as any} reasoning={qualificationReasoning} size="lg" showReasoning={true} />
            </div>

            {/* Owner & Sales Metadata */}
            <div className="glass-card p-5 space-y-4 border border-white/10">
              <h3 className="text-xs font-extrabold text-muted-foreground uppercase tracking-wider">
                Sales Assignment
              </h3>
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-full bg-[#88D20C]/20 border border-[#88D20C]/40 flex items-center justify-center font-black text-sm text-[#88D20C]">
                  {company.salesOwner.name.charAt(0)}
                </div>
                <div>
                  <div className="text-xs font-black text-foreground">{company.salesOwner.name}</div>
                  <div className="text-[11px] text-muted-foreground font-semibold">{company.salesOwner.email}</div>
                </div>
              </div>

              <div className="pt-2 border-t border-white/10 space-y-2 text-xs">
                <div className="flex justify-between">
                  <span className="text-muted-foreground font-semibold">Last Activity:</span>
                  <span className="font-bold text-foreground">{company.lastActivity}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground font-semibold">Next Follow-Up:</span>
                  <span className="font-bold text-[#88D20C]">{company.nextFollowUp}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </ProtectedRoute>
  );
}
