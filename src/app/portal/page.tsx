"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import {
  FolderKanban,
  FileCheck,
  CreditCard,
  Clock,
  CheckCircle2,
  AlertTriangle,
  ArrowRight,
  ShieldCheck,
  Sparkles,
  ExternalLink,
  Download,
  Building2,
  FileText,
} from "lucide-react";
import { CustomerDashboardOverview } from "@/types/customer-portal";
import { formatPKR } from "@/lib/utils/formatters";

export default function CustomerPortalOverviewPage() {
  const [data, setData] = useState<CustomerDashboardOverview | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadDashboard() {
      const token = localStorage.getItem("watech_customer_token");
      if (!token) return;

      try {
        const res = await fetch("/api/portal/dashboard", {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (res.ok) {
          const json = await res.json();
          setData(json.dashboard);
        }
      } catch (err) {
        console.error("Failed to load customer dashboard", err);
      } finally {
        setLoading(false);
      }
    }
    loadDashboard();
  }, []);

  if (loading) {
    return (
      <div className="py-20 text-center font-mono text-xs text-slate-400">
        Loading your secure client workspace...
      </div>
    );
  }

  if (!data) {
    return (
      <div className="py-20 text-center font-mono text-xs text-rose-400">
        Unable to load workspace. Please sign in again.
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Welcome Hero Banner */}
      <div className="bg-slate-900 border border-slate-800 p-6 sm:p-8 rounded-3xl relative overflow-hidden space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 relative z-10">
          <div>
            <div className="flex items-center gap-2">
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                Verified Client Account
              </span>
              <span className="text-xs text-slate-400 font-mono">
                Client ID: {data.customer.id}
              </span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-black text-white tracking-tight mt-1">
              Welcome, {data.customer.name} ({data.customer.companyName})
            </h1>
            <p className="text-xs text-slate-400 mt-1 max-w-2xl leading-relaxed">
              Your centralized client portal for tracking Next.js platform engineering, Meta Ads CAPI synchronization, and commercial project delivery milestones.
            </p>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <Link
              href="/portal/quotations"
              className="px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold transition-all shadow-lg shadow-blue-600/30 flex items-center gap-1.5"
            >
              <span>Review Quotation</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      </div>

      {/* 4 Core Client Workspace KPIs */}
      <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
        <div className="bg-slate-900 border border-slate-800 p-5 rounded-2xl">
          <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
            <FolderKanban className="w-3.5 h-3.5 text-blue-400" />
            Active Projects
          </span>
          <div className="text-2xl font-black text-white mt-1">{data.activeProjectsCount} Live Sprints</div>
          <div className="text-[10px] text-blue-400 font-semibold mt-1">Pacing On Track</div>
        </div>

        <div className="bg-slate-900 border border-purple-500/30 p-5 rounded-2xl">
          <span className="text-[11px] font-bold uppercase tracking-wider text-purple-400 flex items-center gap-1.5">
            <FileCheck className="w-3.5 h-3.5 text-purple-400" />
            Pending Proposals
          </span>
          <div className="text-2xl font-black text-purple-400 mt-1">{data.pendingQuotationsCount} Awaiting Review</div>
          <div className="text-[10px] text-purple-300 font-semibold mt-1">Accept with Digital Signature</div>
        </div>

        <div className="bg-slate-900 border border-amber-500/30 p-5 rounded-2xl">
          <span className="text-[11px] font-bold uppercase tracking-wider text-amber-400 flex items-center gap-1.5">
            <CreditCard className="w-3.5 h-3.5 text-amber-400" />
            Invoiced Balance
          </span>
          <div className="text-2xl font-black text-amber-400 mt-1">{formatPKR(data.outstandingBalancePKR)}</div>
          <div className="text-[10px] text-slate-400 font-semibold mt-1">{data.outstandingInvoicesCount} Invoices Pending</div>
        </div>

        <div className="bg-slate-900 border border-slate-800 p-5 rounded-2xl">
          <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
            <Clock className="w-3.5 h-3.5 text-emerald-400" />
            Pending Action Items
          </span>
          <div className="text-2xl font-black text-white mt-1">{data.pendingAssetRequestsCount} Assets Needed</div>
          <div className="text-[10px] text-emerald-400 font-semibold mt-1">Zero-Password Upload</div>
        </div>
      </div>

      {/* Grid: Upcoming Delivery Milestones & Pending Client Actions */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Upcoming Milestones (7 cols) */}
        <div className="lg:col-span-7 bg-slate-900 border border-slate-800 p-6 rounded-3xl space-y-4">
          <div className="flex items-center justify-between border-b border-slate-800 pb-3">
            <div>
              <h3 className="text-sm font-bold text-white uppercase tracking-wider">
                Upcoming Project Milestones
              </h3>
              <p className="text-xs text-slate-400">Delivery sprints and payment schedule</p>
            </div>
            <Link
              href="/portal/projects"
              className="text-xs text-blue-400 hover:text-blue-300 font-mono font-bold flex items-center gap-1"
            >
              <span>View Sprints</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="space-y-3">
            {data.upcomingMilestones.length === 0 ? (
              <div className="p-6 text-center text-xs text-slate-500 font-mono">
                No active milestones pending.
              </div>
            ) : (
              data.upcomingMilestones.map((m, idx) => (
                <div
                  key={idx}
                  className="p-3.5 rounded-2xl bg-slate-950 border border-slate-800/80 flex items-center justify-between gap-3 text-xs"
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="font-mono font-bold text-blue-400">{m.projectNumber}</span>
                      <span className="font-bold text-white">{m.milestoneTitle}</span>
                    </div>
                    <span className="text-[11px] text-slate-400 font-mono block">
                      Target Due: {new Date(m.dueDate).toLocaleDateString("en-PK", { month: "short", day: "numeric", year: "numeric" })}
                    </span>
                  </div>

                  <div className="text-right font-mono">
                    <span className="text-xs font-black text-white block">{formatPKR(m.amountPKR)}</span>
                    <span
                      className={`text-[10px] font-bold px-2 py-0.5 rounded-full inline-block mt-0.5 ${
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
              ))
            )}
          </div>
        </div>

        {/* Safe Credential-Free Asset Handshake Notice (5 cols) */}
        <div className="lg:col-span-5 bg-slate-900 border border-slate-800 p-6 rounded-3xl space-y-4 flex flex-col justify-between">
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <ShieldCheck className="w-5 h-5 text-emerald-400" />
              <h3 className="text-sm font-bold text-white uppercase tracking-wider">
                Safe Asset Handshake Policy
              </h3>
            </div>
            <p className="text-xs text-slate-400 leading-relaxed">
              WATECH adheres to a zero-plain-text password policy. Please do not submit Facebook, Instagram, or domain registrar passwords.
            </p>

            <div className="p-3.5 rounded-2xl bg-slate-950 border border-slate-800/80 space-y-2 text-xs font-mono">
              <div className="flex items-start gap-2">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0 mt-0.5" />
                <span className="text-slate-300">
                  Meta Ad Account: Invite Partner ID <strong className="text-white">923270831470</strong>
                </span>
              </div>
              <div className="flex items-start gap-2">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0 mt-0.5" />
                <span className="text-slate-300">
                  Domain Hosting: Apply Cloudflare CNAME record for instant SSL
                </span>
              </div>
              <div className="flex items-start gap-2">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0 mt-0.5" />
                <span className="text-slate-300">
                  Brand Assets: Upload SVG vector logos and guidelines PDF
                </span>
              </div>
            </div>
          </div>

          <div className="pt-3 border-t border-slate-800">
            <Link
              href="/portal/documents"
              className="w-full py-2.5 px-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold text-center transition-colors flex items-center justify-center gap-1.5"
            >
              <FileText className="w-3.5 h-3.5" />
              <span>Go to Document Center</span>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
