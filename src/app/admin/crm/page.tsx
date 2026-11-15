"use client";

import React, { useState, useEffect, useMemo } from "react";
import {
  CrmDeal,
  CrmStage,
  CrmPriority,
  IndustryCategory,
  CrmSource,
  CrmPipelineSummary,
  CrmActivity,
} from "@/types/crm";
import {
  Kanban,
  List,
  Search,
  Plus,
  Phone,
  Mail,
  Calendar,
  Building2,
  DollarSign,
  TrendingUp,
  AlertTriangle,
  CheckCircle2,
  Clock,
  Sparkles,
  ArrowRight,
  ArrowLeft,
  X,
  MessageCircle,
  FileText,
  User,
  ShieldCheck,
  Tag,
  ChevronRight,
  RefreshCw,
  SlidersHorizontal,
} from "lucide-react";

const STAGES: { key: CrmStage; label: string; accent: string; badgeBg: string }[] = [
  { key: "new_lead", label: "New Lead", accent: "border-blue-500", badgeBg: "bg-blue-500/20 text-blue-400" },
  { key: "contacted", label: "Contacted", accent: "border-sky-500", badgeBg: "bg-sky-500/20 text-sky-400" },
  { key: "qualified", label: "Qualified", accent: "border-indigo-500", badgeBg: "bg-indigo-500/20 text-indigo-400" },
  { key: "discovery", label: "Discovery Session", accent: "border-purple-500", badgeBg: "bg-purple-500/20 text-purple-400" },
  { key: "proposal", label: "Proposal Sent", accent: "border-amber-500", badgeBg: "bg-amber-500/20 text-amber-400" },
  { key: "negotiation", label: "Negotiation", accent: "border-orange-500", badgeBg: "bg-orange-500/20 text-orange-400" },
  { key: "won", label: "Closed Won", accent: "border-emerald-500", badgeBg: "bg-emerald-500/20 text-emerald-400" },
  { key: "lost", label: "Closed Lost", accent: "border-rose-500", badgeBg: "bg-rose-500/20 text-rose-400" },
];

export default function UnifiedCrmPage() {
  const [deals, setDeals] = useState<CrmDeal[]>([]);
  const [summary, setSummary] = useState<CrmPipelineSummary | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [viewMode, setViewMode] = useState<"board" | "list">("board");

  // Filters
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedStage, setSelectedStage] = useState<string>("all");
  const [selectedIndustry, setSelectedIndustry] = useState<string>("all");
  const [selectedPriority, setSelectedPriority] = useState<string>("all");
  const [selectedSource, setSelectedSource] = useState<string>("all");

  // Detail Modal & Activities
  const [selectedDeal, setSelectedDeal] = useState<CrmDeal | null>(null);
  const [activities, setActivities] = useState<CrmActivity[]>([]);
  const [newActivityType, setNewActivityType] = useState<"note" | "call" | "meeting" | "task">("note");
  const [newActivityTitle, setNewActivityTitle] = useState("");
  const [newActivityDesc, setNewActivityDesc] = useState("");
  const [newTaskDueDate, setNewTaskDueDate] = useState("");

  // Add Deal Modal
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [addForm, setAddForm] = useState({
    title: "",
    contactName: "",
    phone: "",
    email: "",
    companyName: "",
    city: "Lahore",
    industry: "real_estate" as IndustryCategory,
    dealValueOneTime: 45000,
    dealValueMonthlyRetainer: 60000,
    priority: "high" as CrmPriority,
    stage: "new_lead" as CrmStage,
    taskDescription: "Conduct 15-Minute Strategy Consultation",
    dueDays: 2,
  });
  const [addNotice, setAddNotice] = useState<string | null>(null);

  // Fetch Deals
  const fetchDeals = async () => {
    setIsLoading(true);
    try {
      const res = await fetch("/api/admin/crm/deals");
      const json = await res.json();
      if (json.success) {
        setDeals(json.data.deals);
        setSummary(json.data.summary);
      }
    } catch (e) {
      console.warn("Failed to fetch CRM deals", e);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchDeals();
  }, []);

  // Fetch Activities when a deal is selected
  useEffect(() => {
    if (selectedDeal) {
      fetch(`/api/admin/crm/activities?dealId=${selectedDeal.id}`)
        .then((r) => r.json())
        .then((json) => {
          if (json.success) setActivities(json.data.activities);
        })
        .catch(() => setActivities([]));
    }
  }, [selectedDeal]);

  // Stage Transition Handler
  const handleStageChange = async (dealId: string, newStage: CrmStage, lostReason?: string) => {
    try {
      const res = await fetch("/api/admin/crm/deals", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ dealId, stage: newStage, lostReason }),
      });
      const json = await res.json();
      if (json.success) {
        setDeals((prev) => prev.map((d) => (d.id === dealId ? json.data.deal : d)));
        setSummary(json.data.summary);
        if (selectedDeal?.id === dealId) {
          setSelectedDeal(json.data.deal);
        }
      }
    } catch (e) {
      console.warn("Failed to update deal stage", e);
    }
  };

  // Add Deal Submit
  const handleAddDealSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAddNotice(null);

    try {
      const res = await fetch("/api/admin/crm/deals", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...addForm,
          source: "manual_admin",
          nextAction: {
            taskDescription: addForm.taskDescription,
            dueDays: Number(addForm.dueDays),
          },
        }),
      });

      const json = await res.json();
      if (json.success) {
        setDeals((prev) => [json.data.deal, ...prev]);
        fetchDeals(); // Refresh summary
        if (json.data.duplicateNotice) {
          alert(`Notice: ${json.data.duplicateNotice.message}`);
        }
        setIsAddModalOpen(false);
        setAddForm({
          title: "",
          contactName: "",
          phone: "",
          email: "",
          companyName: "",
          city: "Lahore",
          industry: "real_estate",
          dealValueOneTime: 45000,
          dealValueMonthlyRetainer: 60000,
          priority: "high",
          stage: "new_lead",
          taskDescription: "Conduct 15-Minute Strategy Consultation",
          dueDays: 2,
        });
      } else {
        setAddNotice(json.error?.message || "Failed to create deal");
      }
    } catch (err) {
      setAddNotice("Network error occurred.");
    }
  };

  // Log Activity Submit
  const handleLogActivity = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedDeal || !newActivityTitle.trim()) return;

    try {
      const res = await fetch("/api/admin/crm/activities", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          dealId: selectedDeal.id,
          contactId: selectedDeal.contactId,
          type: newActivityType,
          title: newActivityTitle.trim(),
          description: newActivityDesc.trim(),
          dueDate: newActivityType === "task" && newTaskDueDate ? new Date(newTaskDueDate).toISOString() : undefined,
        }),
      });

      const json = await res.json();
      if (json.success) {
        setActivities((prev) => [json.data.activity, ...prev]);
        setNewActivityTitle("");
        setNewActivityDesc("");
        setNewTaskDueDate("");
      }
    } catch (err) {
      console.warn("Failed to log activity", err);
    }
  };

  // Task Completion
  const handleCompleteTask = async (activityId: string) => {
    try {
      const res = await fetch("/api/admin/crm/activities", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ activityId }),
      });
      if (res.ok) {
        setActivities((prev) =>
          prev.map((a) => (a.id === activityId ? { ...a, isCompleted: true } : a))
        );
      }
    } catch (e) {
      console.warn("Failed to complete task", e);
    }
  };

  // Filtered Deals
  const filteredDeals = useMemo(() => {
    return deals.filter((d) => {
      const matchesSearch =
        !searchQuery ||
        d.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        d.contactName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        d.companyName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        d.phone.includes(searchQuery) ||
        d.dealNumber.toLowerCase().includes(searchQuery.toLowerCase());

      const matchesStage = selectedStage === "all" || d.stage === selectedStage;
      const matchesIndustry = selectedIndustry === "all" || d.industry === selectedIndustry;
      const matchesPriority = selectedPriority === "all" || d.priority === selectedPriority;
      const matchesSource = selectedSource === "all" || d.source === selectedSource;

      return matchesSearch && matchesStage && matchesIndustry && matchesPriority && matchesSource;
    });
  }, [deals, searchQuery, selectedStage, selectedIndustry, selectedPriority, selectedSource]);

  return (
    <div className="space-y-6">
      {/* 1. Header & Controls */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-2 border-b border-slate-800">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-black text-white tracking-tight">Unified Revenue CRM</h1>
            <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-blue-500/20 text-blue-400 border border-blue-500/30">
              Live Pipeline
            </span>
          </div>
          <p className="text-xs text-slate-400 mt-1">
            End-to-end customer journey connecting website leads, Offer Builder blueprints, and deal revenue.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          {/* View Mode Toggle */}
          <div className="flex items-center rounded-xl bg-slate-900 border border-slate-800 p-1">
            <button
              onClick={() => setViewMode("board")}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                viewMode === "board" ? "bg-blue-600 text-white shadow-sm" : "text-slate-400 hover:text-white"
              }`}
            >
              <Kanban className="w-3.5 h-3.5" />
              <span>Board</span>
            </button>
            <button
              onClick={() => setViewMode("list")}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                viewMode === "list" ? "bg-blue-600 text-white shadow-sm" : "text-slate-400 hover:text-white"
              }`}
            >
              <List className="w-3.5 h-3.5" />
              <span>List</span>
            </button>
          </div>

          <button
            onClick={() => setIsAddModalOpen(true)}
            className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs uppercase tracking-wider shadow-lg shadow-emerald-600/25 transition-all"
          >
            <Plus className="w-4 h-4" />
            <span>Add Lead</span>
          </button>
        </div>
      </div>

      {/* 2. Pipeline Metric Cards */}
      {summary && (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-slate-900/90 rounded-2xl p-4 border border-slate-800/90 shadow-sm">
            <div className="flex items-center justify-between text-slate-400 mb-1">
              <span className="text-xs font-medium">Total Pipeline Value</span>
              <DollarSign className="w-4 h-4 text-emerald-400" />
            </div>
            <div className="text-xl sm:text-2xl font-black text-white">
              PKR {(summary.totalPipelineValue / 100000).toFixed(1)} Lakh
            </div>
            <span className="text-[11px] text-slate-500">
              6-mo lifetime value across {summary.totalLeads} opportunities
            </span>
          </div>

          <div className="bg-slate-900/90 rounded-2xl p-4 border border-slate-800/90 shadow-sm">
            <div className="flex items-center justify-between text-slate-400 mb-1">
              <span className="text-xs font-medium">Closed Won Revenue</span>
              <CheckCircle2 className="w-4 h-4 text-blue-400" />
            </div>
            <div className="text-xl sm:text-2xl font-black text-emerald-400">
              PKR {(summary.wonPipelineValue / 100000).toFixed(1)} Lakh
            </div>
            <span className="text-[11px] text-slate-500">
              {summary.stageCounts.won || 0} Deals closed successfully
            </span>
          </div>

          <div className="bg-slate-900/90 rounded-2xl p-4 border border-slate-800/90 shadow-sm">
            <div className="flex items-center justify-between text-slate-400 mb-1">
              <span className="text-xs font-medium">Active Inbound Deals</span>
              <TrendingUp className="w-4 h-4 text-purple-400" />
            </div>
            <div className="text-xl sm:text-2xl font-black text-white">
              {(summary.stageCounts.new_lead || 0) + (summary.stageCounts.proposal || 0) + (summary.stageCounts.discovery || 0)}
            </div>
            <span className="text-[11px] text-slate-500">In discovery or proposal stage</span>
          </div>

          <div className="bg-slate-900/90 rounded-2xl p-4 border border-slate-800/90 shadow-sm">
            <div className="flex items-center justify-between text-slate-400 mb-1">
              <span className="text-xs font-medium">Overdue Follow-ups</span>
              <AlertTriangle className={`w-4 h-4 ${summary.overdueTasksCount > 0 ? "text-rose-400 animate-pulse" : "text-slate-500"}`} />
            </div>
            <div className={`text-xl sm:text-2xl font-black ${summary.overdueTasksCount > 0 ? "text-rose-400" : "text-slate-300"}`}>
              {summary.overdueTasksCount}
            </div>
            <span className="text-[11px] text-slate-500">Requires immediate sales call</span>
          </div>
        </div>
      )}

      {/* 3. Search & Filter Bar */}
      <div className="flex flex-wrap items-center gap-3 p-3 bg-slate-900/80 rounded-2xl border border-slate-800/80">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search deals, clients, companies, or phone numbers..."
            className="w-full pl-9 pr-4 py-2 rounded-xl bg-slate-950 border border-slate-800 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-blue-500"
          />
        </div>

        <select
          value={selectedStage}
          onChange={(e) => setSelectedStage(e.target.value)}
          className="px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-xs text-slate-300 focus:outline-none focus:border-blue-500"
        >
          <option value="all">All Stages</option>
          {STAGES.map((s) => (
            <option key={s.key} value={s.key}>
              {s.label}
            </option>
          ))}
        </select>

        <select
          value={selectedIndustry}
          onChange={(e) => setSelectedIndustry(e.target.value)}
          className="px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-xs text-slate-300 focus:outline-none focus:border-blue-500"
        >
          <option value="all">All Industries</option>
          <option value="real_estate">Real Estate</option>
          <option value="furniture">Furniture</option>
          <option value="events">Events</option>
          <option value="tech_software">Software & Tech</option>
          <option value="ecommerce">E-Commerce</option>
        </select>

        <select
          value={selectedPriority}
          onChange={(e) => setSelectedPriority(e.target.value)}
          className="px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-xs text-slate-300 focus:outline-none focus:border-blue-500"
        >
          <option value="all">All Priorities</option>
          <option value="urgent">Urgent</option>
          <option value="high">High</option>
          <option value="medium">Medium</option>
          <option value="low">Low</option>
        </select>

        <select
          value={selectedSource}
          onChange={(e) => setSelectedSource(e.target.value)}
          className="px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-xs text-slate-300 focus:outline-none focus:border-blue-500"
        >
          <option value="all">All Sources</option>
          <option value="offer_builder">Offer Builder</option>
          <option value="website_inquiry">Website Inquiry</option>
          <option value="whatsapp_direct">WhatsApp Direct</option>
          <option value="referral">Referral</option>
        </select>

        <button
          onClick={fetchDeals}
          title="Refresh CRM Pipeline"
          className="p-2 rounded-xl bg-slate-950 border border-slate-800 text-slate-400 hover:text-white transition-colors"
        >
          <RefreshCw className={`w-4 h-4 ${isLoading ? "animate-spin" : ""}`} />
        </button>
      </div>

      {/* 4. Kanban Pipeline Board View */}
      {viewMode === "board" ? (
        <div className="flex gap-4 overflow-x-auto pb-6 pt-1">
          {STAGES.map((col) => {
            const colDeals = filteredDeals.filter((d) => d.stage === col.key);
            const colTotalVal = colDeals.reduce((sum, d) => sum + d.estimatedTotalValue, 0);

            return (
              <div
                key={col.key}
                className="w-72 sm:w-80 shrink-0 bg-slate-900/90 rounded-2xl border border-slate-800/90 flex flex-col max-h-[750px] shadow-sm"
              >
                {/* Column Header */}
                <div className={`p-3.5 border-b border-slate-800 border-t-2 ${col.accent} rounded-t-2xl flex items-center justify-between`}>
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold text-white tracking-tight">{col.label}</span>
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-mono font-bold bg-slate-800 text-slate-300">
                      {colDeals.length}
                    </span>
                  </div>
                  <span className="text-[11px] font-mono font-bold text-slate-400">
                    PKR {(colTotalVal / 1000).toFixed(0)}k
                  </span>
                </div>

                {/* Column Cards Container */}
                <div className="p-2.5 space-y-2.5 overflow-y-auto flex-1">
                  {colDeals.length === 0 ? (
                    <div className="p-6 text-center text-xs text-slate-600 border border-dashed border-slate-800/60 rounded-xl">
                      No deals in this stage
                    </div>
                  ) : (
                    colDeals.map((deal) => {
                      const isTaskOverdue =
                        deal.nextAction &&
                        !deal.nextAction.isCompleted &&
                        new Date(deal.nextAction.dueDate).getTime() < Date.now();

                      return (
                        <div
                          key={deal.id}
                          onClick={() => setSelectedDeal(deal)}
                          className="p-3.5 rounded-xl bg-slate-950 border border-slate-800/80 hover:border-slate-700 hover:shadow-lg transition-all cursor-pointer group space-y-2.5"
                        >
                          <div className="flex items-start justify-between gap-2">
                            <span className="text-[10px] font-mono font-bold text-blue-400">
                              {deal.dealNumber}
                            </span>
                            <div className="flex items-center gap-1.5">
                              {/* Lead Score */}
                              <span
                                className={`px-1.5 py-0.5 rounded text-[10px] font-bold ${
                                  deal.leadScore >= 80
                                    ? "bg-emerald-500/20 text-emerald-400 border border-emerald-500/30"
                                    : "bg-amber-500/20 text-amber-400"
                                }`}
                              >
                                {deal.leadScore} pts
                              </span>

                              {/* Priority */}
                              <span
                                className={`px-1.5 py-0.5 rounded text-[10px] font-bold uppercase ${
                                  deal.priority === "urgent"
                                    ? "bg-rose-500/20 text-rose-400"
                                    : deal.priority === "high"
                                    ? "bg-orange-500/20 text-orange-400"
                                    : "bg-slate-800 text-slate-400"
                                }`}
                              >
                                {deal.priority}
                              </span>
                            </div>
                          </div>

                          <h4 className="text-xs font-bold text-white group-hover:text-blue-400 transition-colors line-clamp-2">
                            {deal.title}
                          </h4>

                          <div className="text-[11px] text-slate-400 flex items-center gap-1.5">
                            <Building2 className="w-3 h-3 text-slate-500 shrink-0" />
                            <span className="truncate">{deal.companyName}</span>
                          </div>

                          {/* Deal Value */}
                          <div className="pt-2 border-t border-slate-900 flex items-center justify-between text-[11px]">
                            <span className="text-slate-500">One-Time / Mo</span>
                            <span className="font-mono font-bold text-white">
                              PKR {(deal.dealValueOneTime / 1000).toFixed(0)}k +{" "}
                              {(deal.dealValueMonthlyRetainer / 1000).toFixed(0)}k/mo
                            </span>
                          </div>

                          {/* Next Action Pill */}
                          {deal.nextAction && (
                            <div
                              className={`p-2 rounded-lg text-[10px] flex items-start gap-1.5 ${
                                isTaskOverdue
                                  ? "bg-rose-950/40 border border-rose-800/40 text-rose-300"
                                  : "bg-slate-900 border border-slate-800 text-slate-300"
                              }`}
                            >
                              <Clock className={`w-3 h-3 mt-0.5 shrink-0 ${isTaskOverdue ? "text-rose-400" : "text-slate-500"}`} />
                              <span className="line-clamp-1">{deal.nextAction.taskDescription}</span>
                            </div>
                          )}

                          {/* Quick Stage Progression */}
                          <div
                            onClick={(e) => e.stopPropagation()}
                            className="pt-2 flex items-center justify-between gap-1 text-[10px]"
                          >
                            <span className="text-slate-500 uppercase text-[9px] font-bold">Shift:</span>
                            <div className="flex items-center gap-1">
                              {col.key !== "new_lead" && (
                                <button
                                  onClick={() => {
                                    const currIdx = STAGES.findIndex((s) => s.key === col.key);
                                    if (currIdx > 0) handleStageChange(deal.id, STAGES[currIdx - 1].key);
                                  }}
                                  className="p-1 rounded bg-slate-900 hover:bg-slate-800 text-slate-400 hover:text-white"
                                  title="Previous Stage"
                                >
                                  <ArrowLeft className="w-3 h-3" />
                                </button>
                              )}
                              {col.key !== "won" && col.key !== "lost" && (
                                <button
                                  onClick={() => {
                                    const currIdx = STAGES.findIndex((s) => s.key === col.key);
                                    if (currIdx < STAGES.length - 2) handleStageChange(deal.id, STAGES[currIdx + 1].key);
                                  }}
                                  className="p-1 rounded bg-blue-600 hover:bg-blue-500 text-white"
                                  title="Advance Stage"
                                >
                                  <ArrowRight className="w-3 h-3" />
                                </button>
                              )}
                            </div>
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        /* 5. List / Table View */
        <div className="bg-slate-900/90 rounded-2xl border border-slate-800/90 overflow-hidden shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-950/80 text-[10px] uppercase font-bold text-slate-400 border-b border-slate-800">
                <tr>
                  <th className="py-3 px-4">Deal / Number</th>
                  <th className="py-3 px-4">Client & Company</th>
                  <th className="py-3 px-4">Stage</th>
                  <th className="py-3 px-4">Deal Value (PKR)</th>
                  <th className="py-3 px-4">Score</th>
                  <th className="py-3 px-4">Priority</th>
                  <th className="py-3 px-4">Source</th>
                  <th className="py-3 px-4">Next Action</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60">
                {filteredDeals.length === 0 ? (
                  <tr>
                    <td colSpan={9} className="py-8 text-center text-slate-500">
                      No matching leads or deals found.
                    </td>
                  </tr>
                ) : (
                  filteredDeals.map((deal) => (
                    <tr
                      key={deal.id}
                      onClick={() => setSelectedDeal(deal)}
                      className="hover:bg-slate-800/40 cursor-pointer transition-colors"
                    >
                      <td className="py-3 px-4">
                        <div className="font-bold text-white">{deal.title}</div>
                        <div className="text-[10px] font-mono text-blue-400">{deal.dealNumber}</div>
                      </td>
                      <td className="py-3 px-4">
                        <div className="font-semibold text-slate-200">{deal.contactName}</div>
                        <div className="text-[11px] text-slate-400">{deal.companyName}</div>
                      </td>
                      <td className="py-3 px-4">
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-slate-800 text-slate-300">
                          {deal.stageLabel}
                        </span>
                      </td>
                      <td className="py-3 px-4 font-mono font-bold text-white">
                        PKR {deal.dealValueOneTime.toLocaleString()} + {deal.dealValueMonthlyRetainer.toLocaleString()}/mo
                      </td>
                      <td className="py-3 px-4">
                        <span className="font-bold text-emerald-400">{deal.leadScore}</span>
                      </td>
                      <td className="py-3 px-4">
                        <span className="text-[10px] font-bold uppercase text-slate-400">{deal.priority}</span>
                      </td>
                      <td className="py-3 px-4 text-slate-400 capitalize">
                        {deal.source.replace("_", " ")}
                      </td>
                      <td className="py-3 px-4 text-[11px] text-slate-300 max-w-xs truncate">
                        {deal.nextAction?.taskDescription || "None"}
                      </td>
                      <td className="py-3 px-4 text-right">
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            setSelectedDeal(deal);
                          }}
                          className="px-2.5 py-1 rounded-lg bg-blue-600/20 text-blue-400 hover:bg-blue-600 hover:text-white transition-all font-bold text-[10px]"
                        >
                          View 360°
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* 6. 360-Degree Lead Detail Modal / Drawer */}
      {selectedDeal && (
        <div className="fixed inset-0 z-50 flex items-center justify-end bg-black/80 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="w-full max-w-2xl h-full bg-slate-950 border-l border-slate-800 p-6 overflow-y-auto space-y-6 flex flex-col justify-between">
            <div>
              {/* Drawer Header */}
              <div className="flex items-start justify-between pb-4 border-b border-slate-800">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-mono font-bold text-blue-400">{selectedDeal.dealNumber}</span>
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-bold uppercase bg-slate-800 text-slate-300">
                      {selectedDeal.industry.replace("_", " ")}
                    </span>
                  </div>
                  <h2 className="text-xl font-black text-white mt-1">{selectedDeal.title}</h2>
                </div>
                <button
                  onClick={() => setSelectedDeal(null)}
                  className="p-1.5 rounded-xl bg-slate-900 text-slate-400 hover:text-white hover:bg-slate-800"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Stage Selector Bar */}
              <div className="mt-4 p-3 rounded-xl bg-slate-900 border border-slate-800">
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block mb-2">
                  Update Stage
                </span>
                <div className="grid grid-cols-4 sm:grid-cols-8 gap-1.5">
                  {STAGES.map((s) => (
                    <button
                      key={s.key}
                      onClick={() => handleStageChange(selectedDeal.id, s.key)}
                      className={`px-2 py-1.5 rounded-lg text-[10px] font-bold transition-all text-center ${
                        selectedDeal.stage === s.key
                          ? "bg-blue-600 text-white shadow"
                          : "bg-slate-950 text-slate-400 hover:text-white hover:bg-slate-800"
                      }`}
                    >
                      {s.label.split(" ")[0]}
                    </button>
                  ))}
                </div>
              </div>

              {/* Contact Profile & Direct WhatsApp */}
              <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="p-4 rounded-xl bg-slate-900/80 border border-slate-800 space-y-2">
                  <span className="text-[10px] font-bold uppercase text-slate-400">Contact Person</span>
                  <div className="text-sm font-bold text-white">{selectedDeal.contactName}</div>
                  <div className="text-xs text-slate-400 flex items-center gap-1.5">
                    <Building2 className="w-3.5 h-3.5 text-slate-500" />
                    <span>{selectedDeal.companyName} ({selectedDeal.city})</span>
                  </div>
                  <div className="text-xs text-slate-400 flex items-center gap-1.5">
                    <Phone className="w-3.5 h-3.5 text-slate-500" />
                    <span>{selectedDeal.phone}</span>
                  </div>
                  {selectedDeal.email && (
                    <div className="text-xs text-slate-400 flex items-center gap-1.5">
                      <Mail className="w-3.5 h-3.5 text-slate-500" />
                      <span>{selectedDeal.email}</span>
                    </div>
                  )}

                  {/* WhatsApp Quick CTA */}
                  <a
                    href={`https://wa.me/${selectedDeal.phone.replace(/[^0-9]/g, "")}?text=${encodeURIComponent(
                      `Assalam-o-Alaikum ${selectedDeal.contactName}, this is Waseem Abbas from WATECH Solutions following up on your ${selectedDeal.title}.`
                    )}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 mt-2 px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold transition-all"
                  >
                    <MessageCircle className="w-3.5 h-3.5" />
                    <span>Chat on WhatsApp</span>
                  </a>
                </div>

                {/* Deal Financials & Score */}
                <div className="p-4 rounded-xl bg-slate-900/80 border border-slate-800 space-y-2">
                  <span className="text-[10px] font-bold uppercase text-slate-400">Deal Economics</span>
                  <div className="flex items-center justify-between text-xs text-slate-300">
                    <span>One-Time Setup:</span>
                    <span className="font-mono font-bold text-white">
                      PKR {selectedDeal.dealValueOneTime.toLocaleString()}
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-xs text-slate-300">
                    <span>Monthly Retainer:</span>
                    <span className="font-mono font-bold text-white">
                      PKR {selectedDeal.dealValueMonthlyRetainer.toLocaleString()}/mo
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-xs text-slate-300">
                    <span>Estimated 6-Mo Value:</span>
                    <span className="font-mono font-bold text-emerald-400">
                      PKR {selectedDeal.estimatedTotalValue.toLocaleString()}
                    </span>
                  </div>

                  <div className="pt-2 border-t border-slate-800 flex items-center justify-between text-xs">
                    <span className="text-slate-400">Algorithmic Lead Score:</span>
                    <span className="font-bold text-emerald-400">{selectedDeal.leadScore} / 100</span>
                  </div>
                </div>
              </div>

              {/* Activity Timeline & Logger */}
              <div className="mt-6 space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-bold text-white">Activity Timeline & Notes</h3>
                  <span className="text-xs text-slate-500">{activities.length} entries</span>
                </div>

                {/* Log Activity Form */}
                <form onSubmit={handleLogActivity} className="p-3.5 rounded-xl bg-slate-900 border border-slate-800 space-y-3">
                  <div className="flex items-center gap-2">
                    {(["note", "call", "meeting", "task"] as const).map((t) => (
                      <button
                        key={t}
                        type="button"
                        onClick={() => setNewActivityType(t)}
                        className={`px-2.5 py-1 rounded-lg text-xs font-bold capitalize transition-all ${
                          newActivityType === t
                            ? "bg-blue-600 text-white"
                            : "bg-slate-950 text-slate-400 hover:text-white"
                        }`}
                      >
                        {t}
                      </button>
                    ))}
                  </div>

                  <input
                    type="text"
                    value={newActivityTitle}
                    onChange={(e) => setNewActivityTitle(e.target.value)}
                    placeholder={`Summary of this ${newActivityType}...`}
                    className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-blue-500"
                  />

                  <textarea
                    value={newActivityDesc}
                    onChange={(e) => setNewActivityDesc(e.target.value)}
                    placeholder="Detailed internal notes or action items..."
                    rows={2}
                    className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-blue-500"
                  />

                  {newActivityType === "task" && (
                    <input
                      type="date"
                      value={newTaskDueDate}
                      onChange={(e) => setNewTaskDueDate(e.target.value)}
                      className="px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-xs text-white"
                    />
                  )}

                  <div className="flex justify-end">
                    <button
                      type="submit"
                      className="px-4 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs transition-all"
                    >
                      Save Activity
                    </button>
                  </div>
                </form>

                {/* History Stream */}
                <div className="space-y-2.5">
                  {activities.map((act) => (
                    <div
                      key={act.id}
                      className="p-3 rounded-xl bg-slate-900/60 border border-slate-800/80 text-xs space-y-1"
                    >
                      <div className="flex items-center justify-between text-slate-400">
                        <div className="flex items-center gap-1.5">
                          <span className="font-bold text-blue-400 capitalize">{act.type}</span>
                          <span>•</span>
                          <span className="text-slate-300 font-semibold">{act.title}</span>
                        </div>
                        <span className="text-[10px] font-mono text-slate-500">
                          {new Date(act.timestamp).toLocaleDateString()}
                        </span>
                      </div>
                      {act.description && <p className="text-slate-400 text-[11px]">{act.description}</p>}
                      {act.type === "task" && act.dueDate && (
                        <div className="pt-1 flex items-center justify-between text-[10px]">
                          <span className="text-slate-500">Due: {new Date(act.dueDate).toLocaleDateString()}</span>
                          {act.isCompleted ? (
                            <span className="text-emerald-400 font-bold">Completed</span>
                          ) : (
                            <button
                              onClick={() => handleCompleteTask(act.id)}
                              className="text-blue-400 font-bold hover:underline"
                            >
                              Mark Done
                            </button>
                          )}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="pt-4 border-t border-slate-800 flex justify-end">
              <button
                onClick={() => setSelectedDeal(null)}
                className="px-5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-slate-300 text-xs font-bold"
              >
                Close Drawer
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 7. Quick Add Lead Modal */}
      {isAddModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="w-full max-w-lg bg-slate-950 border border-slate-800 rounded-2xl p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <h3 className="text-lg font-black text-white">Manual Add Lead / Opportunity</h3>
              <button onClick={() => setIsAddModalOpen(false)} className="text-slate-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            {addNotice && (
              <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-400 text-xs">
                {addNotice}
              </div>
            )}

            <form onSubmit={handleAddDealSubmit} className="space-y-3.5 text-xs">
              <div>
                <label className="block text-[11px] font-bold text-slate-300 mb-1">Deal / Project Title</label>
                <input
                  type="text"
                  required
                  value={addForm.title}
                  onChange={(e) => setAddForm({ ...addForm, title: e.target.value })}
                  placeholder="e.g. DHA Phase 9 Commercial Launch"
                  className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-800 text-white placeholder-slate-500 focus:outline-none focus:border-blue-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-bold text-slate-300 mb-1">Contact Name</label>
                  <input
                    type="text"
                    required
                    value={addForm.contactName}
                    onChange={(e) => setAddForm({ ...addForm, contactName: e.target.value })}
                    placeholder="Client Full Name"
                    className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-800 text-white placeholder-slate-500 focus:outline-none focus:border-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-300 mb-1">Phone / WhatsApp</label>
                  <input
                    type="text"
                    required
                    value={addForm.phone}
                    onChange={(e) => setAddForm({ ...addForm, phone: e.target.value })}
                    placeholder="0327-0831470"
                    className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-800 text-white placeholder-slate-500 focus:outline-none focus:border-blue-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-bold text-slate-300 mb-1">Company / Business</label>
                  <input
                    type="text"
                    value={addForm.companyName}
                    onChange={(e) => setAddForm({ ...addForm, companyName: e.target.value })}
                    placeholder="Company Name"
                    className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-800 text-white placeholder-slate-500 focus:outline-none focus:border-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-300 mb-1">Industry Sector</label>
                  <select
                    value={addForm.industry}
                    onChange={(e) => setAddForm({ ...addForm, industry: e.target.value as IndustryCategory })}
                    className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-800 text-white focus:outline-none focus:border-blue-500"
                  >
                    <option value="real_estate">Real Estate</option>
                    <option value="furniture">Furniture</option>
                    <option value="events">Events</option>
                    <option value="tech_software">Software & Tech</option>
                    <option value="ecommerce">E-Commerce</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-bold text-slate-300 mb-1">One-Time Setup (PKR)</label>
                  <input
                    type="number"
                    value={addForm.dealValueOneTime}
                    onChange={(e) => setAddForm({ ...addForm, dealValueOneTime: Number(e.target.value) })}
                    className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-800 text-white"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-300 mb-1">Monthly Retainer (PKR)</label>
                  <input
                    type="number"
                    value={addForm.dealValueMonthlyRetainer}
                    onChange={(e) => setAddForm({ ...addForm, dealValueMonthlyRetainer: Number(e.target.value) })}
                    className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-800 text-white"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-300 mb-1">Initial Next Action Task</label>
                <input
                  type="text"
                  value={addForm.taskDescription}
                  onChange={(e) => setAddForm({ ...addForm, taskDescription: e.target.value })}
                  placeholder="Task to perform next..."
                  className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-800 text-white placeholder-slate-500"
                />
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setIsAddModalOpen(false)}
                  className="px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-slate-300 font-bold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold"
                >
                  Create Lead
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
