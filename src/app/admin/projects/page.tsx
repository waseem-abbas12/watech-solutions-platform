"use client";

import React, { useState, useEffect, useMemo } from "react";
import {
  ProjectRecord,
  ProjectStatus,
  ProjectPriority,
  ProjectMilestone,
  ProjectTask,
  ClientAssetRequest,
  ScopeChangeRequest,
  ServiceTypeCategory,
} from "@/types/projects";
import {
  FolderKanban,
  Search,
  Plus,
  CheckCircle2,
  Clock,
  AlertTriangle,
  Building2,
  Phone,
  Mail,
  Calendar,
  ExternalLink,
  X,
  FileText,
  DollarSign,
  TrendingUp,
  ShieldCheck,
  Layers,
  Sparkles,
  ArrowRight,
  RefreshCw,
  SlidersHorizontal,
  ChevronRight,
  Lock,
} from "lucide-react";

const PROJECT_STATUSES: { key: ProjectStatus; label: string; badge: string }[] = [
  { key: "planning", label: "Planning", badge: "bg-blue-500/20 text-blue-400 border-blue-500/30" },
  { key: "in_progress", label: "In Progress", badge: "bg-amber-500/20 text-amber-400 border-amber-500/30" },
  { key: "review", label: "Review & QA", badge: "bg-purple-500/20 text-purple-400 border-purple-500/30" },
  { key: "revision", label: "Client Revision", badge: "bg-orange-500/20 text-orange-400 border-orange-500/30" },
  { key: "completed", label: "Completed", badge: "bg-emerald-500/20 text-emerald-400 border-emerald-500/30" },
  { key: "archived", label: "Archived", badge: "bg-slate-800 text-slate-400 border-slate-700" },
];

export default function AdminProjectsPage() {
  const [projects, setProjects] = useState<ProjectRecord[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Filters
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedStatus, setSelectedStatus] = useState<string>("all");
  const [selectedPriority, setSelectedPriority] = useState<string>("all");

  // Selected Project Detail Drawer
  const [selectedProject, setSelectedProject] = useState<ProjectRecord | null>(null);
  const [activeDrawerTab, setActiveDrawerTab] = useState<"milestones" | "tasks" | "assets" | "changes">("milestones");

  // New Task Inputs
  const [newTaskTitle, setNewTaskTitle] = useState("");
  const [newTaskRole, setNewTaskRole] = useState("Developer");

  // New Milestone Payment Inputs
  const [paymentMilestoneId, setPaymentMilestoneId] = useState<string | null>(null);
  const [paymentRefInput, setPaymentRefInput] = useState("");

  // Change Request Inputs
  const [isCrModalOpen, setIsCrModalOpen] = useState(false);
  const [crDescription, setCrDescription] = useState("");
  const [crCostImpact, setCrCostImpact] = useState(25000);
  const [crDaysImpact, setCrDaysImpact] = useState(5);

  // Onboard New Project Modal
  const [isOnboardModalOpen, setIsOnboardModalOpen] = useState(false);
  const [onboardForm, setOnboardForm] = useState({
    title: "",
    clientName: "",
    companyName: "",
    clientPhone: "",
    clientEmail: "",
    serviceCategory: "performance_marketing" as ServiceTypeCategory,
    totalAgreedValuePKR: 120000,
    monthlyRetainerPKR: 60000,
    targetLaunchDays: 21,
    scopeSummary: "Full growth ecosystem build, Next.js page & Meta ads.",
  });

  const fetchProjects = async () => {
    setIsLoading(true);
    try {
      const res = await fetch("/api/admin/projects");
      const json = await res.json();
      if (json.success) {
        setProjects(json.data.projects);
      }
    } catch (e) {
      console.warn("Failed to load projects", e);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchProjects();
  }, []);

  // Filtered Projects
  const filteredProjects = useMemo(() => {
    return projects.filter((p) => {
      const matchesSearch =
        !searchQuery ||
        p.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        p.companyName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        p.clientName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        p.projectNumber.toLowerCase().includes(searchQuery.toLowerCase());

      const matchesStatus = selectedStatus === "all" || p.status === selectedStatus;
      const matchesPriority = selectedPriority === "all" || p.priority === selectedPriority;

      return matchesSearch && matchesStatus && matchesPriority;
    });
  }, [projects, searchQuery, selectedStatus, selectedPriority]);

  // Update Status
  const handleStatusChange = async (projectId: string, newStatus: ProjectStatus) => {
    try {
      const res = await fetch(`/api/admin/projects/${projectId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: newStatus }),
      });
      const json = await res.json();
      if (json.success) {
        setProjects((prev) => prev.map((p) => (p.id === projectId ? json.data.project : p)));
        if (selectedProject?.id === projectId) {
          setSelectedProject(json.data.project);
        }
      }
    } catch (e) {
      console.warn("Status change failed", e);
    }
  };

  // Add Task
  const handleAddTask = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedProject || !newTaskTitle.trim()) return;

    try {
      const res = await fetch(`/api/admin/projects/${selectedProject.id}/tasks`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: newTaskTitle.trim(),
          assignedRole: newTaskRole,
          priority: "high",
        }),
      });
      const json = await res.json();
      if (json.success) {
        const updatedTasks = [...selectedProject.tasks, json.data.task];
        const completed = updatedTasks.filter((t) => t.status === "completed").length;
        const newProgress = Math.round((completed / updatedTasks.length) * 100);

        const updatedProj = { ...selectedProject, tasks: updatedTasks, progressPercentage: newProgress };
        setSelectedProject(updatedProj);
        setProjects((prev) => prev.map((p) => (p.id === selectedProject.id ? updatedProj : p)));
        setNewTaskTitle("");
      }
    } catch (err) {
      console.warn("Failed to add task", err);
    }
  };

  // Complete Task
  const handleCompleteTask = async (taskId: string) => {
    if (!selectedProject) return;
    try {
      const res = await fetch(`/api/admin/projects/${selectedProject.id}/tasks`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ taskId }),
      });
      if (res.ok) {
        const updatedTasks = selectedProject.tasks.map((t) =>
          t.id === taskId ? { ...t, status: "completed" as const, completedAt: new Date().toISOString() } : t
        );
        const completed = updatedTasks.filter((t) => t.status === "completed").length;
        const newProgress = Math.round((completed / updatedTasks.length) * 100);

        const updatedProj = { ...selectedProject, tasks: updatedTasks, progressPercentage: newProgress };
        setSelectedProject(updatedProj);
        setProjects((prev) => prev.map((p) => (p.id === selectedProject.id ? updatedProj : p)));
      }
    } catch (e) {
      console.warn("Complete task failed", e);
    }
  };

  // Update Milestone Payment
  const handleVerifyPayment = async (milestoneId: string) => {
    if (!selectedProject || !paymentRefInput.trim()) {
      alert("Payment Reference ID (e.g. Bank TRX, JazzCash ID) is required.");
      return;
    }

    try {
      const res = await fetch(`/api/admin/projects/${selectedProject.id}/milestones`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          milestoneId,
          status: "paid",
          paymentReference: paymentRefInput.trim(),
        }),
      });
      const json = await res.json();
      if (json.success) {
        const updatedMilestones = selectedProject.milestones.map((m) =>
          m.id === milestoneId ? json.data.milestone : m
        );
        const updatedProj = { ...selectedProject, milestones: updatedMilestones };
        setSelectedProject(updatedProj);
        setProjects((prev) => prev.map((p) => (p.id === selectedProject.id ? updatedProj : p)));
        setPaymentMilestoneId(null);
        setPaymentRefInput("");
      } else {
        alert(json.error?.message || "Failed to update payment");
      }
    } catch (e) {
      alert("Network error updating payment.");
    }
  };

  // Submit Scope Change Request
  const handleSubmitCR = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedProject || !crDescription.trim()) return;

    try {
      const res = await fetch(`/api/admin/projects/${selectedProject.id}/change-requests`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          requestedChangeDescription: crDescription.trim(),
          costImpactPKR: Number(crCostImpact),
          timelineImpactDays: Number(crDaysImpact),
          requestedBy: "Client Request via Strategy Lead",
        }),
      });
      const json = await res.json();
      if (json.success) {
        const updatedCRs = [...selectedProject.changeRequests, json.data.changeRequest];
        const updatedProj = { ...selectedProject, changeRequests: updatedCRs };
        setSelectedProject(updatedProj);
        setProjects((prev) => prev.map((p) => (p.id === selectedProject.id ? updatedProj : p)));
        setIsCrModalOpen(false);
        setCrDescription("");
      }
    } catch (e) {
      alert("Failed to submit change request.");
    }
  };

  // Approve / Reject Change Request
  const handleReviewCR = async (crId: string, status: "approved" | "rejected") => {
    if (!selectedProject) return;

    try {
      const res = await fetch(`/api/admin/projects/${selectedProject.id}/change-requests`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ changeRequestId: crId, status }),
      });
      const json = await res.json();
      if (json.success) {
        fetchProjects(); // Refresh project values
        const updatedProj = {
          ...selectedProject,
          changeRequests: selectedProject.changeRequests.map((c) =>
            c.id === crId ? json.data.changeRequest : c
          ),
        };
        setSelectedProject(updatedProj);
      }
    } catch (e) {
      alert("Failed to review change request.");
    }
  };

  // Onboard New Project Submit
  const handleOnboardSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch("/api/admin/projects", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(onboardForm),
      });
      const json = await res.json();
      if (json.success) {
        setProjects((prev) => [json.data.project, ...prev]);
        setIsOnboardModalOpen(false);
      } else {
        alert(json.error?.message || "Failed to onboard project");
      }
    } catch (err) {
      alert("Network error.");
    }
  };

  return (
    <div className="space-y-6">
      {/* 1. Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-2 border-b border-slate-800">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-black text-white tracking-tight">Project Delivery & Onboarding</h1>
            <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-purple-500/20 text-purple-400 border border-purple-500/30">
              Operations Hub
            </span>
          </div>
          <p className="text-xs text-slate-400 mt-1">
            Execution workspace connecting won CRM opportunities, milestone deliverables, asset collection, and scope change management.
          </p>
        </div>

        <button
          onClick={() => setIsOnboardModalOpen(true)}
          className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-purple-600 hover:bg-purple-500 text-white font-bold text-xs uppercase tracking-wider shadow-lg shadow-purple-600/25 transition-all"
        >
          <Plus className="w-4 h-4" />
          <span>Onboard New Project</span>
        </button>
      </div>

      {/* 2. Operations Metrics */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-slate-900/90 rounded-2xl p-4 border border-slate-800/90">
          <div className="flex items-center justify-between text-slate-400 mb-1">
            <span className="text-xs font-medium">Active Deliveries</span>
            <FolderKanban className="w-4 h-4 text-purple-400" />
          </div>
          <div className="text-xl sm:text-2xl font-black text-white">
            {projects.filter((p) => p.status === "in_progress" || p.status === "planning").length}
          </div>
          <span className="text-[11px] text-slate-500">Currently in active production</span>
        </div>

        <div className="bg-slate-900/90 rounded-2xl p-4 border border-slate-800/90">
          <div className="flex items-center justify-between text-slate-400 mb-1">
            <span className="text-xs font-medium">Agreed Contract Value</span>
            <DollarSign className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="text-xl sm:text-2xl font-black text-emerald-400">
            PKR {(projects.reduce((acc, p) => acc + p.totalAgreedValuePKR, 0) / 100000).toFixed(1)} Lakh
          </div>
          <span className="text-[11px] text-slate-500">Across {projects.length} onboarded projects</span>
        </div>

        <div className="bg-slate-900/90 rounded-2xl p-4 border border-slate-800/90">
          <div className="flex items-center justify-between text-slate-400 mb-1">
            <span className="text-xs font-medium">Pending Client Assets</span>
            <AlertTriangle className="w-4 h-4 text-amber-400" />
          </div>
          <div className="text-xl sm:text-2xl font-black text-amber-400">
            {projects.reduce((acc, p) => acc + p.assetRequests.filter((a) => a.status === "pending_client").length, 0)}
          </div>
          <span className="text-[11px] text-slate-500">Awaiting client logo/DNS upload</span>
        </div>

        <div className="bg-slate-900/90 rounded-2xl p-4 border border-slate-800/90">
          <div className="flex items-center justify-between text-slate-400 mb-1">
            <span className="text-xs font-medium">Scope Change Requests</span>
            <FileText className="w-4 h-4 text-blue-400" />
          </div>
          <div className="text-xl sm:text-2xl font-black text-white">
            {projects.reduce((acc, p) => acc + p.changeRequests.filter((c) => c.status === "pending_approval").length, 0)}
          </div>
          <span className="text-[11px] text-slate-500">Pending formal approval</span>
        </div>
      </div>

      {/* 3. Search & Filter Bar */}
      <div className="flex flex-wrap items-center gap-3 p-3 bg-slate-900/80 rounded-2xl border border-slate-800/80">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search projects, client name, company, or project number..."
            className="w-full pl-9 pr-4 py-2 rounded-xl bg-slate-950 border border-slate-800 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-purple-500"
          />
        </div>

        <select
          value={selectedStatus}
          onChange={(e) => setSelectedStatus(e.target.value)}
          className="px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-xs text-slate-300 focus:outline-none focus:border-purple-500"
        >
          <option value="all">All Delivery Statuses</option>
          {PROJECT_STATUSES.map((s) => (
            <option key={s.key} value={s.key}>
              {s.label}
            </option>
          ))}
        </select>

        <button
          onClick={fetchProjects}
          title="Refresh Projects"
          className="p-2 rounded-xl bg-slate-950 border border-slate-800 text-slate-400 hover:text-white transition-colors"
        >
          <RefreshCw className={`w-4 h-4 ${isLoading ? "animate-spin" : ""}`} />
        </button>
      </div>

      {/* 4. Project Delivery Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {filteredProjects.length === 0 ? (
          <div className="col-span-2 p-12 text-center text-slate-500 bg-slate-900/60 rounded-2xl border border-slate-800">
            No active projects match your filter.
          </div>
        ) : (
          filteredProjects.map((proj) => {
            const statusConfig = PROJECT_STATUSES.find((s) => s.key === proj.status) || PROJECT_STATUSES[0];
            const completedMilestones = proj.milestones.filter((m) => m.isCompleted).length;

            return (
              <div
                key={proj.id}
                onClick={() => setSelectedProject(proj)}
                className="p-5 rounded-2xl bg-slate-900/90 border border-slate-800/90 hover:border-slate-700 hover:shadow-xl transition-all cursor-pointer space-y-4 group"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-[10px] font-mono font-bold text-purple-400">{proj.projectNumber}</span>
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase border ${statusConfig.badge}`}>
                        {statusConfig.label}
                      </span>
                    </div>
                    <h3 className="text-base font-bold text-white group-hover:text-purple-400 transition-colors mt-1">
                      {proj.title}
                    </h3>
                  </div>

                  <span className="font-mono font-bold text-xs text-emerald-400">
                    PKR {(proj.totalAgreedValuePKR / 1000).toFixed(0)}k
                  </span>
                </div>

                <div className="flex items-center gap-2 text-xs text-slate-400">
                  <Building2 className="w-3.5 h-3.5 text-slate-500" />
                  <span className="font-semibold text-slate-300">{proj.companyName}</span>
                  <span>•</span>
                  <span>{proj.clientName}</span>
                </div>

                {/* Progress Bar */}
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between text-[11px]">
                    <span className="text-slate-400">Sprint Progress ({completedMilestones}/{proj.milestones.length} Milestones)</span>
                    <span className="font-mono font-bold text-white">{proj.progressPercentage}%</span>
                  </div>
                  <div className="w-full h-2 rounded-full bg-slate-950 overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-r from-purple-600 to-blue-500 rounded-full transition-all duration-500"
                      style={{ width: `${proj.progressPercentage}%` }}
                    />
                  </div>
                </div>

                {/* Footer Info */}
                <div className="pt-2 border-t border-slate-800/80 flex items-center justify-between text-[11px] text-slate-400">
                  <span className="flex items-center gap-1">
                    <Calendar className="w-3 h-3 text-slate-500" /> Target: {new Date(proj.targetLaunchDate).toLocaleDateString()}
                  </span>
                  <span className="text-purple-400 font-bold group-hover:translate-x-0.5 transition-transform flex items-center gap-1">
                    Manage Project <ChevronRight className="w-3 h-3" />
                  </span>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* 5. 360-Degree Project Detail Drawer */}
      {selectedProject && (
        <div className="fixed inset-0 z-50 flex items-center justify-end bg-black/80 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="w-full max-w-3xl h-full bg-slate-950 border-l border-slate-800 p-6 overflow-y-auto space-y-6 flex flex-col justify-between">
            <div className="space-y-5">
              {/* Header */}
              <div className="flex items-start justify-between pb-4 border-b border-slate-800">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-mono font-bold text-purple-400">{selectedProject.projectNumber}</span>
                    <span className="text-xs text-slate-400">•</span>
                    <span className="text-xs font-semibold text-slate-300">{selectedProject.companyName}</span>
                  </div>
                  <h2 className="text-xl font-black text-white mt-1">{selectedProject.title}</h2>
                </div>
                <button
                  onClick={() => setSelectedProject(null)}
                  className="p-1.5 rounded-xl bg-slate-900 text-slate-400 hover:text-white hover:bg-slate-800"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Status Selector Bar */}
              <div className="p-3 rounded-xl bg-slate-900 border border-slate-800 flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs text-slate-400 font-bold uppercase text-[10px]">Project Status:</span>
                <div className="flex items-center gap-1.5 flex-wrap">
                  {PROJECT_STATUSES.map((s) => (
                    <button
                      key={s.key}
                      onClick={() => handleStatusChange(selectedProject.id, s.key)}
                      className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-all ${
                        selectedProject.status === s.key
                          ? "bg-purple-600 text-white shadow"
                          : "bg-slate-950 text-slate-400 hover:text-white"
                      }`}
                    >
                      {s.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Navigation Tabs */}
              <div className="flex items-center gap-2 border-b border-slate-800 pb-2">
                {[
                  { key: "milestones", label: `Milestones & Payments (${selectedProject.milestones.length})` },
                  { key: "tasks", label: `Tasks & Sprint (${selectedProject.tasks.length})` },
                  { key: "assets", label: `Asset Requests (${selectedProject.assetRequests.length})` },
                  { key: "changes", label: `Scope Change Requests (${selectedProject.changeRequests.length})` },
                ].map((t) => (
                  <button
                    key={t.key}
                    onClick={() => setActiveDrawerTab(t.key as any)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                      activeDrawerTab === t.key
                        ? "bg-slate-800 text-white"
                        : "text-slate-400 hover:text-white"
                    }`}
                  >
                    {t.label}
                  </button>
                ))}
              </div>

              {/* Tab 1: Milestones & Payment Tracking */}
              {activeDrawerTab === "milestones" && (
                <div className="space-y-4">
                  <div className="flex items-center justify-between text-xs text-slate-400">
                    <span>Approved Commercial Milestones</span>
                    <span className="font-mono text-white font-bold">
                      Total: PKR {selectedProject.totalAgreedValuePKR.toLocaleString()}
                    </span>
                  </div>

                  <div className="space-y-3">
                    {selectedProject.milestones.map((ms, idx) => (
                      <div
                        key={ms.id}
                        className="p-4 rounded-xl bg-slate-900 border border-slate-800 space-y-2.5 text-xs"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div className="flex items-center gap-2">
                            <span className="w-5 h-5 rounded-full bg-purple-500/20 text-purple-400 font-bold flex items-center justify-center text-[10px]">
                              {idx + 1}
                            </span>
                            <span className="font-bold text-white text-sm">{ms.title}</span>
                          </div>
                          <span className="font-mono font-bold text-emerald-400">
                            PKR {ms.amountPKR.toLocaleString()}
                          </span>
                        </div>

                        <p className="text-slate-400 text-xs">{ms.description}</p>

                        <div className="pt-2 border-t border-slate-800 flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            <span className="text-slate-500 text-[11px]">Payment:</span>
                            <span
                              className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${
                                ms.paymentStatus === "paid"
                                  ? "bg-emerald-500/20 text-emerald-400 border border-emerald-500/30"
                                  : ms.paymentStatus === "invoiced"
                                  ? "bg-amber-500/20 text-amber-400"
                                  : "bg-slate-800 text-slate-400"
                              }`}
                            >
                              {ms.paymentStatus}
                            </span>
                            {ms.paymentReference && (
                              <span className="font-mono text-[10px] text-slate-400">
                                Ref: {ms.paymentReference}
                              </span>
                            )}
                          </div>

                          {ms.paymentStatus !== "paid" && (
                            <div>
                              {paymentMilestoneId === ms.id ? (
                                <div className="flex items-center gap-1.5">
                                  <input
                                    type="text"
                                    value={paymentRefInput}
                                    onChange={(e) => setPaymentRefInput(e.target.value)}
                                    placeholder="Enter Bank TRX / Ref #"
                                    className="px-2 py-1 rounded bg-slate-950 border border-slate-800 text-[11px] text-white"
                                  />
                                  <button
                                    onClick={() => handleVerifyPayment(ms.id)}
                                    className="px-2.5 py-1 rounded bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-[10px]"
                                  >
                                    Verify Paid
                                  </button>
                                  <button
                                    onClick={() => setPaymentMilestoneId(null)}
                                    className="p-1 text-slate-500 hover:text-white text-xs"
                                  >
                                    Cancel
                                  </button>
                                </div>
                              ) : (
                                <button
                                  onClick={() => setPaymentMilestoneId(ms.id)}
                                  className="px-2.5 py-1 rounded bg-purple-600 hover:bg-purple-500 text-white font-bold text-[10px]"
                                >
                                  Mark as Paid
                                </button>
                              )}
                            </div>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Tab 2: Tasks & Sprint Management */}
              {activeDrawerTab === "tasks" && (
                <div className="space-y-4">
                  <form onSubmit={handleAddTask} className="p-3.5 rounded-xl bg-slate-900 border border-slate-800 flex gap-2">
                    <input
                      type="text"
                      value={newTaskTitle}
                      onChange={(e) => setNewTaskTitle(e.target.value)}
                      placeholder="Add a new deliverable task..."
                      className="flex-1 px-3 py-1.5 rounded-lg bg-slate-950 border border-slate-800 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-purple-500"
                    />
                    <select
                      value={newTaskRole}
                      onChange={(e) => setNewTaskRole(e.target.value)}
                      className="px-2 py-1.5 rounded-lg bg-slate-950 border border-slate-800 text-xs text-slate-300"
                    >
                      <option value="Lead Developer">Developer</option>
                      <option value="Creative Director">Creative</option>
                      <option value="Growth Strategist">Strategist</option>
                    </select>
                    <button
                      type="submit"
                      className="px-3.5 py-1.5 rounded-lg bg-purple-600 hover:bg-purple-500 text-white font-bold text-xs"
                    >
                      Add Task
                    </button>
                  </form>

                  <div className="space-y-2">
                    {selectedProject.tasks.map((task) => (
                      <div
                        key={task.id}
                        className="p-3 rounded-xl bg-slate-900/70 border border-slate-800 flex items-center justify-between text-xs"
                      >
                        <div className="flex items-center gap-2.5">
                          <button
                            onClick={() => handleCompleteTask(task.id)}
                            className={`w-4 h-4 rounded border flex items-center justify-center transition-colors ${
                              task.status === "completed"
                                ? "bg-emerald-600 border-emerald-600 text-white"
                                : "border-slate-700 hover:border-purple-500"
                            }`}
                          >
                            {task.status === "completed" && <CheckCircle2 className="w-3 h-3" />}
                          </button>
                          <div>
                            <span className={`font-semibold ${task.status === "completed" ? "line-through text-slate-500" : "text-white"}`}>
                              {task.title}
                            </span>
                            <div className="text-[10px] text-slate-500 flex items-center gap-2 mt-0.5">
                              <span>{task.assignedRole}</span>
                              <span>•</span>
                              <span>Due: {new Date(task.dueDate).toLocaleDateString()}</span>
                            </div>
                          </div>
                        </div>

                        <span className="text-[10px] font-bold uppercase text-slate-400">{task.priority}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Tab 3: Asset Requests Workflow */}
              {activeDrawerTab === "assets" && (
                <div className="space-y-3">
                  <div className="p-3 rounded-xl bg-blue-500/10 border border-blue-500/20 text-xs text-blue-400 flex items-start gap-2">
                    <ShieldCheck className="w-4 h-4 shrink-0 mt-0.5" />
                    <span>
                      Security Architecture Enforced: Raw passwords are never collected. Partners invite agency IDs via Meta Business Portals or delegate DNS records.
                    </span>
                  </div>

                  <div className="space-y-3">
                    {selectedProject.assetRequests.map((ast) => (
                      <div
                        key={ast.id}
                        className="p-4 rounded-xl bg-slate-900 border border-slate-800 space-y-2 text-xs"
                      >
                        <div className="flex items-start justify-between">
                          <h4 className="font-bold text-white">{ast.title}</h4>
                          <span
                            className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${
                              ast.status === "approved"
                                ? "bg-emerald-500/20 text-emerald-400"
                                : ast.status === "submitted"
                                ? "bg-blue-500/20 text-blue-400"
                                : "bg-amber-500/20 text-amber-400"
                            }`}
                          >
                            {ast.status.replace("_", " ")}
                          </span>
                        </div>
                        <p className="text-slate-400 text-xs">{ast.instructions}</p>
                        <div className="p-2 rounded bg-slate-950 text-[10px] text-slate-500 font-mono">
                          Safety Protocol: {ast.securityNotice}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Tab 4: Formal Change Requests */}
              {activeDrawerTab === "changes" && (
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-slate-400">Formal Scope Change Control</span>
                    <button
                      onClick={() => setIsCrModalOpen(true)}
                      className="px-3 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs"
                    >
                      + Request Change
                    </button>
                  </div>

                  {selectedProject.changeRequests.length === 0 ? (
                    <div className="p-6 text-center text-xs text-slate-600 border border-dashed border-slate-800 rounded-xl">
                      No scope change requests logged for this project.
                    </div>
                  ) : (
                    selectedProject.changeRequests.map((cr) => (
                      <div
                        key={cr.id}
                        className="p-4 rounded-xl bg-slate-900 border border-slate-800 space-y-2.5 text-xs"
                      >
                        <div className="flex items-start justify-between">
                          <div>
                            <span className="text-[10px] font-mono font-bold text-blue-400">{cr.changeNumber}</span>
                            <h4 className="font-bold text-white text-sm">{cr.requestedChangeDescription}</h4>
                          </div>
                          <span
                            className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${
                              cr.status === "approved"
                                ? "bg-emerald-500/20 text-emerald-400"
                                : cr.status === "rejected"
                                ? "bg-rose-500/20 text-rose-400"
                                : "bg-amber-500/20 text-amber-400"
                            }`}
                          >
                            {cr.status}
                          </span>
                        </div>

                        <div className="grid grid-cols-2 gap-2 text-[11px] text-slate-400">
                          <div>Cost Impact: <span className="font-bold text-white">+PKR {cr.costImpactPKR.toLocaleString()}</span></div>
                          <div>Timeline Impact: <span className="font-bold text-white">+{cr.timelineImpactDays} Days</span></div>
                        </div>

                        {cr.status === "pending_approval" && (
                          <div className="pt-2 border-t border-slate-800 flex justify-end gap-2">
                            <button
                              onClick={() => handleReviewCR(cr.id, "rejected")}
                              className="px-3 py-1 rounded bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold text-[10px]"
                            >
                              Reject
                            </button>
                            <button
                              onClick={() => handleReviewCR(cr.id, "approved")}
                              className="px-3 py-1 rounded bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-[10px]"
                            >
                              Approve Scope Change
                            </button>
                          </div>
                        )}
                      </div>
                    ))
                  )}
                </div>
              )}
            </div>

            {/* Drawer Footer */}
            <div className="pt-4 border-t border-slate-800 flex items-center justify-between">
              <span className="text-[11px] font-mono text-slate-500">
                Lead: {selectedProject.assignedLead}
              </span>
              <button
                onClick={() => setSelectedProject(null)}
                className="px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-slate-300 font-bold text-xs"
              >
                Close Space
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 6. Scope Change Modal */}
      {isCrModalOpen && selectedProject && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="w-full max-w-md bg-slate-950 border border-slate-800 rounded-2xl p-6 shadow-2xl space-y-4 text-xs">
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <h3 className="text-base font-bold text-white">Formal Scope Change Request</h3>
              <button onClick={() => setIsCrModalOpen(false)} className="text-slate-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmitCR} className="space-y-3">
              <div>
                <label className="block text-[11px] font-bold text-slate-300 mb-1">Requested Change Description</label>
                <textarea
                  required
                  rows={2}
                  value={crDescription}
                  onChange={(e) => setCrDescription(e.target.value)}
                  placeholder="e.g. Add Urdu multi-language translation and 3 extra landing page sections"
                  className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-800 text-white placeholder-slate-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-bold text-slate-300 mb-1">Cost Impact (PKR)</label>
                  <input
                    type="number"
                    value={crCostImpact}
                    onChange={(e) => setCrCostImpact(Number(e.target.value))}
                    className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-800 text-white"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-300 mb-1">Timeline Impact (Days)</label>
                  <input
                    type="number"
                    value={crDaysImpact}
                    onChange={(e) => setCrDaysImpact(Number(e.target.value))}
                    className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-800 text-white"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-2 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setIsCrModalOpen(false)}
                  className="px-4 py-1.5 rounded-xl bg-slate-900 text-slate-300 font-bold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-1.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-bold"
                >
                  Submit Change Request
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* 7. Onboard New Project Modal */}
      {isOnboardModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="w-full max-w-lg bg-slate-950 border border-slate-800 rounded-2xl p-6 shadow-2xl space-y-4 text-xs">
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <h3 className="text-base font-bold text-white">Client Onboarding & Project Kickoff</h3>
              <button onClick={() => setIsOnboardModalOpen(false)} className="text-slate-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleOnboardSubmit} className="space-y-3">
              <div>
                <label className="block text-[11px] font-bold text-slate-300 mb-1">Project Title</label>
                <input
                  type="text"
                  required
                  value={onboardForm.title}
                  onChange={(e) => setOnboardForm({ ...onboardForm, title: e.target.value })}
                  placeholder="e.g. Chiniot Woodcraft Luxury Portal"
                  className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-800 text-white placeholder-slate-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-bold text-slate-300 mb-1">Client Name</label>
                  <input
                    type="text"
                    required
                    value={onboardForm.clientName}
                    onChange={(e) => setOnboardForm({ ...onboardForm, clientName: e.target.value })}
                    placeholder="Mian Tariq"
                    className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-800 text-white"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-300 mb-1">Company</label>
                  <input
                    type="text"
                    required
                    value={onboardForm.companyName}
                    onChange={(e) => setOnboardForm({ ...onboardForm, companyName: e.target.value })}
                    placeholder="Chiniot Royal Furniture"
                    className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-800 text-white"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-bold text-slate-300 mb-1">WhatsApp Phone</label>
                  <input
                    type="text"
                    required
                    value={onboardForm.clientPhone}
                    onChange={(e) => setOnboardForm({ ...onboardForm, clientPhone: e.target.value })}
                    placeholder="+923214567890"
                    className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-800 text-white"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-300 mb-1">Agreed Value (PKR)</label>
                  <input
                    type="number"
                    value={onboardForm.totalAgreedValuePKR}
                    onChange={(e) => setOnboardForm({ ...onboardForm, totalAgreedValuePKR: Number(e.target.value) })}
                    className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-800 text-white"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setIsOnboardModalOpen(false)}
                  className="px-4 py-2 rounded-xl bg-slate-900 text-slate-300 font-bold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-purple-600 hover:bg-purple-500 text-white font-bold"
                >
                  Kickoff Delivery
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
