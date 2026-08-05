"use client";

import React, { useState, useMemo } from "react";
import Link from "next/link";
import { ProtectedRoute } from "@/components/shell/ProtectedRoute";
import { LeadScoreRing } from "@/components/ui/LeadScoreRing";
import { OpportunityBadge, ProductOpportunity } from "@/components/ui/OpportunityBadge";
import { ModalOverlay } from "@/components/ui/ModalOverlay";
import { INITIAL_COMPANIES, CompanyLead } from "@/lib/mockData";
import {
  Search,
  Plus,
  Download,
  MapPin,
  Building2,
  ChevronRight,
  X,
  UserCheck
} from "lucide-react";

export default function LeadDatabasePage() {
  const [companies, setCompanies] = useState<CompanyLead[]>(INITIAL_COMPANIES);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedProduct, setSelectedProduct] = useState<string>("ALL");
  const [selectedPriority, setSelectedPriority] = useState<string>("ALL");
  const [selectedStage, setSelectedStage] = useState<string>("ALL");
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);

  // Form state for creating new leads
  const [newCompName, setNewCompName] = useState("");
  const [newIndustry, setNewIndustry] = useState("Automotive Manufacturing");
  const [newCity, setNewCity] = useState("Pune");
  const [newProduct, setNewProduct] = useState<ProductOpportunity>("MES");

  const filteredCompanies = useMemo(() => {
    return companies.filter((comp) => {
      const matchesSearch =
        searchQuery === "" ||
        comp.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        comp.industry.toLowerCase().includes(searchQuery.toLowerCase()) ||
        comp.city.toLowerCase().includes(searchQuery.toLowerCase());

      const matchesProduct = selectedProduct === "ALL" || comp.productFit === selectedProduct;
      const matchesPriority = selectedPriority === "ALL" || comp.priority === selectedPriority;
      const matchesStage = selectedStage === "ALL" || comp.salesStage === selectedStage;

      return matchesSearch && matchesProduct && matchesPriority && matchesStage;
    });
  }, [companies, searchQuery, selectedProduct, selectedPriority, selectedStage]);

  const handleAddLead = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCompName) return;

    const newLead: CompanyLead = {
      id: `lead-${Date.now()}`,
      name: newCompName,
      industry: newIndustry,
      website: `https://${newCompName.toLowerCase().replace(/\s+/g, "")}.example.com`,
      location: `${newCity}, Maharashtra, India`,
      city: newCity,
      state: "Maharashtra",
      country: "India",
      companySize: "200-500",
      employeeCount: 350,
      businessType: "Industrial B2B Entity",
      productFit: newProduct as any,
      productConfidence: 0.95,
      leadScore: 85,
      priority: "Hot",
      salesStage: "New Lead",
      salesOwner: {
        name: "Alex Vance",
        avatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80",
        email: "alex@micraft.sol",
      },
      decisionMakers: [
        {
          id: `dm-${Date.now()}`,
          name: "Operations Director",
          role: "Head of Plant & Procurement",
          department: "Operations",
          email: `contact@${newCompName.toLowerCase().replace(/\s+/g, "")}.example.com`,
          phone: "+91 98000 00000",
          linkedin: "https://linkedin.com",
          source: "Public Registry",
          status: "Verified",
        },
      ],
      activities: [],
      notes: ["Created via Lead Database Add Lead Modal."],
      lastActivity: "Just now",
      nextFollowUp: "Tomorrow, 10:00 AM",
      sourceQuality: "High",
      sourceUrl: "https://registry.example.com",
      sourceName: "B2B Public Registry",
      aiQualification: {
        recommendedProduct: newProduct as any,
        matchPercentage: 95,
        potentialRequirement: "Detected operational software requirement based on sector signals.",
        generatedReason: "Identified high potential B2B fit during public data intake.",
        supportingSignals: ["Public Industrial License", "B2B Registration"],
        recommendedRoles: ["Plant Manager", "Operations VP"],
      },
    };

    setCompanies([newLead, ...companies]);
    setNewCompName("");
    setIsAddModalOpen(false);
  };

  const handleExportCSV = () => {
    const csvRows = [
      ["Company", "Industry", "Location", "Product Fit", "Score", "Priority", "Stage", "Owner"],
      ...filteredCompanies.map((c) => [
        `"${c.name}"`,
        `"${c.industry}"`,
        `"${c.city}, ${c.country}"`,
        c.productFit,
        c.leadScore,
        c.priority,
        `"${c.salesStage}"`,
        `"${c.salesOwner.name}"`,
      ]),
    ];
    const csvContent = "data:text/csv;charset=utf-8," + csvRows.map((e) => e.join(",")).join("\n");
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `Micraft_B2B_Leads_Export.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <ProtectedRoute>
      <div className="space-y-6">
        {/* Page Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 py-2">
          <div>
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-black bg-[#88D20C]/15 text-[#88D20C] border border-[#88D20C]/30 mb-2">
              <Building2 className="w-3.5 h-3.5" />
              <span>Lead Database Registry</span>
            </div>
            <h1 className="text-3xl font-extrabold tracking-tight text-foreground">
              B2B Lead Intelligence Database
            </h1>
            <p className="text-xs text-muted-foreground mt-1 font-semibold">
              Search, filter, and manage verified B2B companies with AI software opportunity ratings.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={handleExportCSV}
              className="px-4 py-2 bg-white/5 hover:bg-white/10 text-foreground border border-white/10 font-bold rounded-xl text-xs flex items-center gap-2 transition-all cursor-pointer"
            >
              <Download className="w-4 h-4 text-[#88D20C]" />
              <span>Export CSV</span>
            </button>

            <button
              onClick={() => setIsAddModalOpen(true)}
              className="px-4 py-2 bg-[#88D20C] hover:bg-[#7abe08] text-[#030202] font-black rounded-xl text-xs flex items-center gap-2 transition-all shadow-md shadow-[#88D20C]/20 cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Add B2B Lead</span>
            </button>
          </div>
        </div>

        {/* Filter Toolbar */}
        <div className="glass-card p-4 space-y-3">
          <div className="flex flex-col md:flex-row gap-4 items-center">
              <div className="relative flex-1 w-full">
                <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-[#88D20C]" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Filter by company name, industry, city..."
                  className="w-full pl-10 pr-10 py-2.5 bg-white/5 border border-white/10 rounded-xl text-xs text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-[#88D20C] font-bold"
                />
                {searchQuery && (
                  <button
                    onClick={() => setSearchQuery("")}
                    className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-muted-foreground hover:text-foreground rounded-lg transition-colors cursor-pointer"
                    aria-label="Clear search"
                  >
                    <X className="w-4 h-4" />
                  </button>
                )}
              </div>

            <div className="flex items-center gap-1.5 overflow-x-auto w-full md:w-auto pb-1 md:pb-0">
              <span className="text-[11px] font-extrabold text-muted-foreground uppercase tracking-wider whitespace-nowrap">
                Product Need:
              </span>
              {["ALL", "MES", "DMS", "COURIER", "MULTIPLE"].map((p) => (
                <button
                  key={p}
                  onClick={() => setSelectedProduct(p)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all whitespace-nowrap cursor-pointer ${
                    selectedProduct === p
                      ? "bg-[#88D20C] text-[#030202] shadow-md shadow-[#88D20C]/20 font-black"
                      : "bg-white/5 text-muted-foreground hover:text-foreground hover:bg-white/10"
                  }`}
                >
                  {p}
                </button>
              ))}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-4 text-xs pt-2 border-t border-white/10">
            <div className="flex items-center gap-2">
              <span className="text-muted-foreground font-extrabold uppercase text-[10px]">Priority:</span>
              {["ALL", "Hot", "Warm", "Cold"].map((priority) => (
                <button
                  key={priority}
                  onClick={() => setSelectedPriority(priority)}
                  className={`px-2.5 py-1 rounded-lg font-bold text-xs transition-all cursor-pointer ${
                    selectedPriority === priority
                      ? "bg-[#88D20C]/20 text-[#88D20C] border border-[#88D20C]/40 font-black"
                      : "text-muted-foreground hover:text-foreground"
                  }`}
                >
                  {priority}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-2">
              <span className="text-muted-foreground font-extrabold uppercase text-[10px]">Stage:</span>
              {["ALL", "New Lead", "Contacted", "Requirement Identified", "Demo Scheduled", "Negotiation"].map(
                (stg) => (
                  <button
                    key={stg}
                    onClick={() => setSelectedStage(stg)}
                    className={`px-2.5 py-1 rounded-lg font-bold text-xs transition-all cursor-pointer ${
                      selectedStage === stg
                        ? "bg-white/15 text-[#88D20C] border border-[#88D20C]/30 font-black"
                        : "text-muted-foreground hover:text-foreground"
                    }`}
                  >
                    {stg}
                  </button>
                )
              )}
            </div>
          </div>
        </div>

        {/* Data Table View */}
        <div className="glass-card p-0 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="bg-white/5 border-b border-white/10 text-muted-foreground font-extrabold uppercase tracking-wider">
                  <th className="py-3.5 px-4">Company</th>
                  <th className="py-3.5 px-4">Industry</th>
                  <th className="py-3.5 px-4">Location</th>
                  <th className="py-3.5 px-4">Software Fit</th>
                  <th className="py-3.5 px-4 text-center">Score Ring</th>
                  <th className="py-3.5 px-4">Priority</th>
                  <th className="py-3.5 px-4 text-center">Decision Makers</th>
                  <th className="py-3.5 px-4">Sales Stage</th>
                  <th className="py-3.5 px-4 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {filteredCompanies.map((comp) => {
                  return (
                    <tr key={comp.id} className="hover:bg-white/5 transition-colors group">
                      <td className="py-3.5 px-4 font-bold text-foreground">
                        <div className="flex items-center gap-3">
                          <div className="w-9 h-9 rounded-xl bg-[#88D20C]/15 border border-[#88D20C]/30 flex items-center justify-center font-black text-[#88D20C] text-sm">
                            {comp.name.charAt(0)}
                          </div>
                          <div>
                            <Link href={`/lead/${comp.id}`} className="font-extrabold text-foreground group-hover:text-[#88D20C] transition-colors">
                              {comp.name}
                            </Link>
                            <div className="text-[10px] text-muted-foreground font-semibold">{comp.businessType}</div>
                          </div>
                        </div>
                      </td>
                      <td className="py-3.5 px-4 text-foreground font-bold">{comp.industry}</td>
                      <td className="py-3.5 px-4 text-muted-foreground font-semibold">
                        <span className="flex items-center gap-1">
                          <MapPin className="w-3.5 h-3.5 text-[#88D20C]" />
                          {comp.city}, {comp.state}
                        </span>
                      </td>
                      <td className="py-3.5 px-4">
                        <OpportunityBadge opportunity={comp.productFit} confidence={comp.productConfidence} size="sm" />
                      </td>
                      <td className="py-3.5 px-4 text-center">
                        <LeadScoreRing score={comp.leadScore} size={38} strokeWidth={3} />
                      </td>
                      <td className="py-3.5 px-4">
                        <span className={`px-2.5 py-1 rounded-full text-[11px] font-black ${
                          comp.priority === "Hot" ? "bg-rose-500/20 text-rose-400 border border-rose-500/30" : "bg-amber-500/20 text-amber-400 border border-amber-500/30"
                        }`}>
                          {comp.priority}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 text-center font-bold text-foreground">
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white/5 border border-white/10 font-extrabold">
                          <UserCheck className="w-3.5 h-3.5 text-[#88D20C]" />
                          {comp.decisionMakers.length} Contacts
                        </span>
                      </td>
                      <td className="py-3.5 px-4">
                        <span className="px-2.5 py-1 rounded-full bg-[#88D20C]/15 text-[#88D20C] border border-[#88D20C]/30 font-bold text-[11px]">
                          {comp.salesStage}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 text-right">
                        <Link href={`/lead/${comp.id}`}>
                          <button className="px-3 py-1.5 bg-white/5 hover:bg-white/10 text-foreground border border-white/10 rounded-xl text-xs font-bold transition-all flex items-center gap-1 cursor-pointer ml-auto">
                            <span>Open</span>
                            <ChevronRight className="w-3.5 h-3.5 text-[#88D20C]" />
                          </button>
                        </Link>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        {/* Add Lead Modal */}
        <ModalOverlay isOpen={isAddModalOpen} onClose={() => setIsAddModalOpen(false)}>
          <div className="glass-card w-full max-w-lg p-6 space-y-5 border border-white/20 shadow-2xl">
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <h3 className="text-lg font-bold text-foreground flex items-center gap-2">
                <Plus className="w-5 h-5 text-[#88D20C]" />
                Add New B2B Lead Record
              </h3>
              <button
                onClick={() => setIsAddModalOpen(false)}
                className="text-muted-foreground hover:text-foreground transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleAddLead} className="space-y-4">
              <div>
                <label className="block text-xs font-extrabold text-muted-foreground uppercase tracking-wider mb-1">
                  Company Name
                </label>
                <input
                  type="text"
                  value={newCompName}
                  onChange={(e) => setNewCompName(e.target.value)}
                  placeholder="e.g. Paramount Heavy Industries"
                  className="w-full px-3.5 py-2.5 bg-white/5 border border-white/10 rounded-xl text-xs text-foreground font-bold focus:outline-none focus:border-[#88D20C]"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-extrabold text-muted-foreground uppercase tracking-wider mb-1">
                    Industry
                  </label>
                  <input
                    type="text"
                    value={newIndustry}
                    onChange={(e) => setNewIndustry(e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-white/5 border border-white/10 rounded-xl text-xs text-foreground font-bold focus:outline-none focus:border-[#88D20C]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-extrabold text-muted-foreground uppercase tracking-wider mb-1">
                    City
                  </label>
                  <input
                    type="text"
                    value={newCity}
                    onChange={(e) => setNewCity(e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-white/5 border border-white/10 rounded-xl text-xs text-foreground font-bold focus:outline-none focus:border-[#88D20C]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-extrabold text-muted-foreground uppercase tracking-wider mb-1">
                  Detected Product Opportunity
                </label>
                <select
                  value={newProduct}
                  onChange={(e) => setNewProduct(e.target.value as any)}
                  className="w-full px-3.5 py-2.5 bg-[#141824] border border-white/10 rounded-xl text-xs text-foreground font-bold focus:outline-none focus:border-[#88D20C]"
                >
                  <option value="MES">MES (Manufacturing Execution Systems)</option>
                  <option value="DMS">DMS (Document Management Systems)</option>
                  <option value="COURIER">Courier Management Software</option>
                  <option value="MULTIPLE">Multiple Products</option>
                </select>
              </div>

              <div className="pt-4 border-t border-white/10 flex items-center justify-end gap-3">
                <button type="button" onClick={() => setIsAddModalOpen(false)} className="px-4 py-2 bg-white/5 hover:bg-white/10 rounded-xl text-xs font-bold text-foreground cursor-pointer">
                  Cancel
                </button>
                <button type="submit" className="px-4 py-2 bg-[#88D20C] hover:bg-[#7abe08] text-[#030202] rounded-xl text-xs font-black cursor-pointer shadow-md shadow-[#88D20C]/20">
                  Save Lead to Database
                </button>
              </div>
            </form>
          </div>
        </ModalOverlay>
      </div>
    </ProtectedRoute>
  );
}
