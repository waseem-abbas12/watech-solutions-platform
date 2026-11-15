"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import {
  Workflow,
  CheckCircle2,
  AlertTriangle,
  Play,
  Clock,
  ShieldCheck,
  Check,
  X,
  ArrowRight,
  RefreshCw,
  Eye,
  FileCheck,
  Users,
  MessageCircle,
  FolderKanban,
  Zap,
  Sparkles,
  Layers,
} from "lucide-react";
import {
  WorkflowDefinition,
  WorkflowExecutionJob,
  HumanApprovalGate,
} from "@/types/workflows";

export default function AdminWorkflowsPage() {
  const [workflows, setWorkflows] = useState<WorkflowDefinition[]>([]);
  const [approvals, setApprovals] = useState<HumanApprovalGate[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<"workflows" | "approvals">("workflows");

  // Trigger Modal
  const [triggeringWf, setTriggeringWf] = useState<WorkflowDefinition | null>(null);
  const [testPayload, setTestPayload] = useState<string>('{\n  "clientName": "Tariq Miraj",\n  "companyName": "Al-Miraj Builders",\n  "phone": "+923001234567",\n  "dealValuePKR": 450000\n}');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  const fetchWorkflowData = async () => {
    try {
      setLoading(true);
      const [wfRes, appRes] = await Promise.all([
        fetch("/api/admin/workflows"),
        fetch("/api/admin/workflows/approvals"),
      ]);

      if (wfRes.ok) {
        const wfData = await wfRes.json();
        setWorkflows(wfData.definitions || []);
      }
      if (appRes.ok) {
        const appData = await appRes.json();
        setApprovals(appData.approvals || []);
      }
    } catch (err) {
      console.error("Failed to fetch workflows data", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchWorkflowData();
  }, []);

  const showToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(null), 4000);
  };

  const handleTriggerEvent = async () => {
    if (!triggeringWf) return;
    try {
      setIsSubmitting(true);
      let parsed = {};
      try {
        parsed = JSON.parse(testPayload);
      } catch {
        showToast("Invalid JSON in test payload.");
        return;
      }

      const res = await fetch("/api/admin/workflows", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          eventType: triggeringWf.triggerEvent,
          payload: parsed,
        }),
      });

      if (res.ok) {
        const data = await res.json();
        showToast(data.message || "Event dispatched successfully.");
        setTriggeringWf(null);
        fetchWorkflowData();
      }
    } catch {
      showToast("Error triggering workflow event.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleResolveApproval = async (gateId: string, decision: "approved" | "rejected") => {
    try {
      const res = await fetch("/api/admin/workflows/approvals", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          gateId,
          decision,
          reviewerName: "Waseem Abbas (Agency Principal)",
          comments: decision === "approved" ? "Verified and approved for execution." : "Disapproved by administrator.",
        }),
      });

      if (res.ok) {
        showToast(decision === "approved" ? "Approval granted. Workflow resumed!" : "Approval rejected. Workflow halted.");
        fetchWorkflowData();
      }
    } catch {
      showToast("Error resolving approval gate.");
    }
  };

  const totalExecutions = workflows.reduce((sum, w) => sum + w.totalExecutions, 0);
  const totalSuccess = workflows.reduce((sum, w) => sum + w.successfulExecutions, 0);
  const successRate = totalExecutions > 0 ? Math.round((totalSuccess / totalExecutions) * 100) : 100;

  return (
    <div className="space-y-6">
      {/* Toast Notification */}
      {toastMsg && (
        <div className="fixed bottom-6 right-6 z-50 bg-slate-900 border border-blue-500/40 text-white px-4 py-3 rounded-2xl shadow-2xl flex items-center gap-3 font-mono text-xs">
          <Sparkles className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>{toastMsg}</span>
        </div>
      )}

      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold uppercase tracking-widest text-indigo-400 font-mono">
              Event Orchestration
            </span>
            <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
              Durable Job Engine
            </span>
            <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-500/10 text-amber-400 border border-amber-500/20">
              Human-in-the-Loop Safety
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-black text-white tracking-tight mt-1">
            Central Business Workflow Automation
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Event-driven business automations connecting leads, Offer Builder, commercial quotations, delivery sprints, and human approval gates.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={fetchWorkflowData}
            className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-900 border border-slate-800 hover:border-slate-700 text-slate-300 text-xs font-semibold cursor-pointer transition-colors"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>Refresh Engine</span>
          </button>
        </div>
      </div>

      {/* KPI Stats Bar */}
      <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
        <div className="bg-slate-900 border border-slate-800 p-5 rounded-2xl">
          <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Active Automations</span>
          <div className="text-2xl font-black text-white mt-1">{workflows.length} Workflows</div>
          <div className="text-[10px] text-blue-400 font-semibold mt-1">Production Enabled</div>
        </div>

        <div className="bg-slate-900 border border-amber-500/30 p-5 rounded-2xl bg-gradient-to-br from-slate-900 to-amber-950/20">
          <span className="text-[11px] font-bold uppercase tracking-wider text-amber-400 flex items-center gap-1">
            <ShieldCheck className="w-3.5 h-3.5" /> Pending Approvals
          </span>
          <div className="text-2xl font-black text-amber-400 mt-1">{approvals.length} Gates</div>
          <div className="text-[10px] text-amber-400/80 font-semibold mt-1">Human Decision Required</div>
        </div>

        <div className="bg-slate-900 border border-slate-800 p-5 rounded-2xl">
          <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Total Executions</span>
          <div className="text-2xl font-black text-white mt-1">{totalExecutions} Dispatches</div>
          <div className="text-[10px] text-slate-500 font-semibold mt-1">Durable Job Logged</div>
        </div>

        <div className="bg-slate-900 border border-emerald-500/30 p-5 rounded-2xl">
          <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-400 flex items-center gap-1">
            <CheckCircle2 className="w-3.5 h-3.5" /> Reliability Rate
          </span>
          <div className="text-2xl font-black text-emerald-400 mt-1">{successRate}%</div>
          <div className="text-[10px] text-emerald-500/80 font-semibold mt-1">Zero Deadlock Loops</div>
        </div>
      </div>

      {/* Navigation Switcher */}
      <div className="flex items-center gap-2 border-b border-slate-800 pb-2">
        <button
          onClick={() => setActiveTab("workflows")}
          className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 ${
            activeTab === "workflows"
              ? "bg-blue-600 text-white shadow-md shadow-blue-600/30"
              : "text-slate-400 hover:text-white"
          }`}
        >
          <Workflow className="w-3.5 h-3.5" />
          <span>Automated Workflows ({workflows.length})</span>
        </button>

        <button
          onClick={() => setActiveTab("approvals")}
          className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 ${
            activeTab === "approvals"
              ? "bg-amber-600 text-white shadow-md shadow-amber-600/30"
              : "text-slate-400 hover:text-white"
          }`}
        >
          <ShieldCheck className="w-3.5 h-3.5" />
          <span>Human Approval Gates ({approvals.length})</span>
        </button>
      </div>

      {/* TAB 1: WORKFLOWS LIST */}
      {activeTab === "workflows" && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {workflows.map((wf) => (
            <div
              key={wf.id}
              className="bg-slate-900 border border-slate-800 rounded-3xl p-6 flex flex-col justify-between space-y-4 hover:border-slate-700/80 transition-all"
            >
              <div className="space-y-3">
                <div className="flex items-start justify-between gap-3">
                  <div className="space-y-1">
                    <span className="px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
                      Trigger: {wf.triggerEvent}
                    </span>
                    <h3 className="text-sm font-bold text-white tracking-tight mt-1">{wf.name}</h3>
                  </div>
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 font-mono shrink-0">
                    Active
                  </span>
                </div>

                <p className="text-xs text-slate-400 leading-relaxed">{wf.description}</p>

                {/* Steps Pipeline Visualizer */}
                <div className="space-y-2 pt-2">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 font-mono">
                    Execution Pipeline ({wf.actions.length} Steps):
                  </span>
                  <div className="space-y-1.5">
                    {wf.actions.map((act, idx) => (
                      <div
                        key={act.id}
                        className="p-2.5 rounded-xl bg-slate-950 border border-slate-800/80 flex items-center justify-between text-xs"
                      >
                        <div className="flex items-center gap-2">
                          <span className="w-5 h-5 rounded-full bg-slate-800 text-slate-400 text-[10px] font-mono flex items-center justify-center font-bold">
                            {idx + 1}
                          </span>
                          <span className="font-semibold text-slate-200">{act.title}</span>
                        </div>
                        {act.requiresHumanApproval && (
                          <span className="px-2 py-0.5 rounded-full text-[9px] font-bold bg-amber-500/10 text-amber-400 border border-amber-500/20 font-mono">
                            Approval Gate
                          </span>
                        )}
                      </div>
                    ))}
                  </div>
                </div>

                {/* Telemetry Footer */}
                <div className="flex items-center justify-between text-[11px] font-mono text-slate-500 pt-2 border-t border-slate-800/80">
                  <span>Executions: {wf.totalExecutions}</span>
                  <span>Success: {wf.successfulExecutions}</span>
                  <span>Retries: {wf.maxRetries}x</span>
                </div>
              </div>

              {/* Action Button */}
              <div className="pt-2">
                <button
                  onClick={() => {
                    setTriggeringWf(wf);
                  }}
                  className="w-full py-2 px-3 rounded-xl bg-slate-800 hover:bg-blue-600 text-slate-200 hover:text-white text-xs font-bold transition-all flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <Play className="w-3.5 h-3.5" />
                  <span>Test Event Trigger</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* TAB 2: PENDING APPROVALS */}
      {activeTab === "approvals" && (
        <div className="space-y-4">
          {approvals.length === 0 ? (
            <div className="bg-slate-900 border border-slate-800 rounded-3xl p-12 text-center space-y-3">
              <CheckCircle2 className="w-10 h-10 text-emerald-400 mx-auto" />
              <h3 className="text-base font-bold text-white">No Pending Approval Gates</h3>
              <p className="text-xs text-slate-400 max-w-sm mx-auto">
                All high-impact commercial quotations, scope completions, and budget actions have been resolved.
              </p>
            </div>
          ) : (
            approvals.map((gate) => (
              <div
                key={gate.id}
                className="bg-slate-900 border border-amber-500/30 rounded-3xl p-6 space-y-4 bg-gradient-to-br from-slate-900 to-amber-950/10"
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="space-y-1">
                    <span className="px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold bg-amber-500/10 text-amber-400 border border-amber-500/20">
                      Human Review Gate #{gate.id}
                    </span>
                    <h3 className="text-base font-bold text-white tracking-tight mt-1">{gate.actionTitle}</h3>
                    <p className="text-xs text-slate-400">{gate.description}</p>
                  </div>
                  <span className="text-xs font-mono text-slate-400">
                    Requested: {new Date(gate.requestedAt).toLocaleTimeString()}
                  </span>
                </div>

                <div className="p-3.5 rounded-2xl bg-slate-950 border border-slate-800/80 font-mono text-xs space-y-1">
                  <span className="text-[10px] text-slate-500 uppercase tracking-wider block font-bold">
                    Event Payload Context:
                  </span>
                  <div className="text-slate-300">
                    Client: <span className="text-white font-bold">{gate.payloadSummary.client as string}</span>
                  </div>
                  <div className="text-slate-300">
                    Agreed Contract Value:{" "}
                    <span className="text-emerald-400 font-bold">
                      PKR {gate.payloadSummary.contractValue as string}
                    </span>
                  </div>
                </div>

                <div className="flex items-center justify-end gap-3 pt-2">
                  <button
                    onClick={() => handleResolveApproval(gate.id, "rejected")}
                    className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-rose-500/20 text-rose-400 border border-rose-500/30 text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" />
                    <span>Disapprove & Halt</span>
                  </button>

                  <button
                    onClick={() => handleResolveApproval(gate.id, "approved")}
                    className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold flex items-center gap-1.5 shadow-lg shadow-emerald-600/30 transition-all cursor-pointer"
                  >
                    <Check className="w-3.5 h-3.5" />
                    <span>Approve & Execute</span>
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {/* Trigger Test Event Modal */}
      {triggeringWf && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl max-w-lg w-full p-6 space-y-5 shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div className="flex items-center gap-2">
                <Play className="w-5 h-5 text-blue-400" />
                <div>
                  <h3 className="text-sm font-bold text-white">Trigger: {triggeringWf.name}</h3>
                  <span className="text-[10px] font-mono text-slate-400">
                    Event: {triggeringWf.triggerEvent}
                  </span>
                </div>
              </div>
              <button
                onClick={() => setTriggeringWf(null)}
                className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-2 text-xs">
              <label className="font-semibold text-slate-300 block">Event Payload (JSON):</label>
              <textarea
                rows={6}
                value={testPayload}
                onChange={(e) => setTestPayload(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-xs text-white font-mono focus:outline-none focus:border-blue-500"
              />
            </div>

            <div className="pt-3 border-t border-slate-800 flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => setTriggeringWf(null)}
                className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleTriggerEvent}
                disabled={isSubmitting}
                className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold flex items-center gap-1.5 shadow-lg shadow-blue-600/30 cursor-pointer"
              >
                <Play className="w-3.5 h-3.5" />
                <span>{isSubmitting ? "Dispatching..." : "Dispatch Event"}</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
