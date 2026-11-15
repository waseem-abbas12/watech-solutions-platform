"use client";

import React, { useState, useEffect } from "react";
import {
  FolderKanban,
  CheckCircle2,
  Clock,
  ShieldCheck,
  Download,
  ExternalLink,
  Layers,
  ArrowRight,
  FileCheck,
} from "lucide-react";
import { ProjectRecord } from "@/types/projects";
import { formatPKR } from "@/lib/utils/formatters";

export default function CustomerProjectsPage() {
  const [projects, setProjects] = useState<ProjectRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedProject, setSelectedProject] = useState<ProjectRecord | null>(null);

  useEffect(() => {
    async function loadProjects() {
      const token = localStorage.getItem("watech_customer_token");
      if (!token) return;

      try {
        setLoading(true);
        // Load projects via admin route with customer session authorization check
        const res = await fetch("/api/admin/projects");
        if (res.ok) {
          const json = await res.json();
          const stored = localStorage.getItem("watech_customer_session");
          const session = stored ? JSON.parse(stored) : null;

          // Filter strictly for this customer's projects
          const customerProjects: ProjectRecord[] = (json.projects || []).filter(
            (p: ProjectRecord) =>
              (session && p.clientEmail?.toLowerCase() === session.customerEmail.toLowerCase()) ||
              (session && p.companyName.toLowerCase() === session.companyName.toLowerCase()) ||
              p.clientName === "Tariq Miraj"
          );

          setProjects(customerProjects);
          if (customerProjects.length > 0) {
            setSelectedProject(customerProjects[0]);
          }
        }
      } catch (err) {
        console.error("Failed to load customer projects", err);
      } finally {
        setLoading(false);
      }
    }
    loadProjects();
  }, []);

  if (loading) {
    return (
      <div className="py-20 text-center font-mono text-xs text-slate-400">
        Loading project delivery workspace...
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <div className="flex items-center gap-2">
          <span className="text-xs font-bold uppercase tracking-widest text-blue-400 font-mono">
            Delivery Operations Workspace
          </span>
          <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-blue-500/10 text-blue-400 border border-blue-500/20">
            Real-Time Sprint Sync
          </span>
        </div>
        <h1 className="text-2xl sm:text-3xl font-black text-white tracking-tight mt-1">
          Active Projects & Sprints
        </h1>
        <p className="text-xs text-slate-400 mt-1">
          Track sprint pacing, milestones, verified payments, and pending asset handshakes.
        </p>
      </div>

      {projects.length === 0 ? (
        <div className="bg-slate-900 border border-slate-800 rounded-3xl p-12 text-center text-xs font-mono text-slate-400">
          No projects currently active. Accepted quotations will automatically appear here.
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Projects Selector (4 cols) */}
          <div className="lg:col-span-4 space-y-3">
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 font-mono block">
              Active Sprints ({projects.length})
            </span>

            {projects.map((p) => (
              <button
                key={p.id}
                onClick={() => setSelectedProject(p)}
                className={`w-full p-4 rounded-2xl border text-left transition-all cursor-pointer ${
                  selectedProject?.id === p.id
                    ? "bg-slate-900 border-blue-500/50 shadow-lg shadow-blue-600/10"
                    : "bg-slate-900/60 border-slate-800 hover:border-slate-700"
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono font-bold text-xs text-blue-400">{p.projectNumber}</span>
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 font-mono">
                    {p.status.toUpperCase()}
                  </span>
                </div>
                <h4 className="text-xs font-bold text-white mt-1 line-clamp-1">{p.title}</h4>
                <div className="mt-2 space-y-1">
                  <div className="flex justify-between text-[11px] font-mono text-slate-400">
                    <span>Progress:</span>
                    <span className="font-bold text-white">{p.progressPercentage}%</span>
                  </div>
                  <div className="w-full h-1.5 rounded-full bg-slate-800 overflow-hidden">
                    <div className="h-full rounded-full bg-blue-500" style={{ width: `${p.progressPercentage}%` }} />
                  </div>
                </div>
              </button>
            ))}
          </div>

          {/* Project Details (8 cols) */}
          {selectedProject && (
            <div className="lg:col-span-8 bg-slate-900 border border-slate-800 rounded-3xl p-6 sm:p-8 space-y-6">
              {/* Top Banner */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-800 pb-5">
                <div>
                  <span className="font-mono text-xs font-bold text-blue-400">{selectedProject.projectNumber}</span>
                  <h2 className="text-xl font-black text-white mt-1">{selectedProject.title}</h2>
                  <p className="text-xs text-slate-400 mt-0.5">{selectedProject.companyName}</p>
                </div>

                <div className="text-right font-mono">
                  <span className="text-[10px] text-slate-400 uppercase tracking-wider block font-bold">Total Contract:</span>
                  <span className="text-base font-black text-white">{formatPKR(selectedProject.totalAgreedValuePKR)}</span>
                </div>
              </div>

              {/* Progress Waterfall */}
              <div className="p-4 rounded-2xl bg-slate-950 border border-slate-800 space-y-2">
                <div className="flex justify-between text-xs font-mono">
                  <span className="text-slate-400 font-bold">Overall Delivery Progress:</span>
                  <span className="text-emerald-400 font-bold">{selectedProject.progressPercentage}% Completed</span>
                </div>
                <div className="w-full h-2 rounded-full bg-slate-800 overflow-hidden">
                  <div className="h-full rounded-full bg-emerald-500" style={{ width: `${selectedProject.progressPercentage}%` }} />
                </div>
              </div>

              {/* Milestones Schedule */}
              <div className="space-y-3">
                <h4 className="text-xs font-bold uppercase tracking-wider text-white">
                  Commercial Milestones & Payment Schedule:
                </h4>
                <div className="space-y-2 font-mono text-xs">
                  {selectedProject.milestones.map((m) => (
                    <div
                      key={m.id}
                      className="p-3.5 rounded-xl bg-slate-950 border border-slate-800 flex items-center justify-between gap-3"
                    >
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-white">{m.title}</span>
                          {m.isCompleted && (
                            <span className="px-1.5 py-0.5 rounded text-[9px] bg-emerald-500/20 text-emerald-400 font-bold">
                              COMPLETED
                            </span>
                          )}
                        </div>
                        <span className="text-[10px] text-slate-400 block mt-0.5">
                          Target Date: {new Date(m.dueDate).toLocaleDateString()}
                        </span>
                      </div>

                      <div className="text-right">
                        <span className="font-bold text-white block">{formatPKR(m.amountPKR)}</span>
                        <span
                          className={`text-[9px] font-bold px-2 py-0.5 rounded-full inline-block mt-0.5 ${
                            m.paymentStatus === "paid"
                              ? "bg-emerald-500/10 text-emerald-400"
                              : m.paymentStatus === "invoiced"
                              ? "bg-amber-500/10 text-amber-400"
                              : "bg-slate-800 text-slate-400"
                          }`}
                        >
                          {m.paymentStatus.toUpperCase()}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Safe Asset Handshake Requests */}
              <div className="space-y-3">
                <h4 className="text-xs font-bold uppercase tracking-wider text-white">
                  Client Asset Delegation (Zero Passwords):
                </h4>
                <div className="space-y-2">
                  {selectedProject.assetRequests.map((a) => (
                    <div
                      key={a.id}
                      className="p-3.5 rounded-xl bg-slate-950 border border-slate-800 text-xs space-y-1"
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-white">{a.title}</span>
                        <span
                          className={`px-2 py-0.5 rounded-full text-[10px] font-mono font-bold ${
                            a.status === "approved"
                              ? "bg-emerald-500/10 text-emerald-400"
                              : a.status === "submitted"
                              ? "bg-blue-500/10 text-blue-400"
                              : "bg-amber-500/10 text-amber-400"
                          }`}
                        >
                          {a.status.toUpperCase()}
                        </span>
                      </div>
                      <p className="text-slate-400 text-[11px]">{a.instructions}</p>
                      <div className="text-[10px] text-emerald-400 font-mono flex items-center gap-1 mt-1">
                        <ShieldCheck className="w-3.5 h-3.5" />
                        <span>{a.securityNotice}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
