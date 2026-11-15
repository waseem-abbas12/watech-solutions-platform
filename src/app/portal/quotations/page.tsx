"use client";

import React, { useState, useEffect } from "react";
import {
  FileCheck,
  CheckCircle2,
  Clock,
  AlertTriangle,
  Download,
  Send,
  ShieldCheck,
  Check,
  X,
  Printer,
  Sparkles,
} from "lucide-react";
import { CustomerPortalQuotation } from "@/types/customer-portal";
import { formatPKR } from "@/lib/utils/formatters";
import { printOrExportPDF } from "@/lib/utils/export";

export default function CustomerQuotationsPage() {
  const [quotations, setQuotations] = useState<CustomerPortalQuotation[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedQuote, setSelectedQuote] = useState<CustomerPortalQuotation | null>(null);

  // Revision Modal
  const [isRevisionModalOpen, setIsRevisionModalOpen] = useState(false);
  const [revisionNotes, setRevisionNotes] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  const fetchQuotations = async () => {
    const token = localStorage.getItem("watech_customer_token");
    if (!token) return;

    try {
      setLoading(true);
      const res = await fetch("/api/portal/quotations", {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        const json = await res.json();
        const list = json.quotations || [];
        setQuotations(list);
        if (list.length > 0 && !selectedQuote) {
          setSelectedQuote(list[0]);
        }
      }
    } catch (err) {
      console.error("Failed to fetch customer quotations", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchQuotations();
  }, []);

  const showToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(null), 4000);
  };

  const handleAcceptQuotation = async () => {
    if (!selectedQuote) return;
    if (!confirm(`Are you sure you want to formally accept quotation ${selectedQuote.id}? This will initiate Phase 1 project provisioning.`)) {
      return;
    }

    const token = localStorage.getItem("watech_customer_token");
    try {
      setIsSubmitting(true);
      const res = await fetch("/api/portal/quotations", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          action: "accept",
          quotationId: selectedQuote.id,
        }),
      });

      if (res.ok) {
        const json = await res.json();
        showToast("Quotation accepted formally. Onboarding project space created!");
        setSelectedQuote(json.quotation);
        fetchQuotations();
      }
    } catch {
      showToast("Error accepting quotation.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleRequestRevision = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedQuote || !revisionNotes.trim()) return;

    const token = localStorage.getItem("watech_customer_token");
    try {
      setIsSubmitting(true);
      const res = await fetch("/api/portal/quotations", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          action: "request_revision",
          quotationId: selectedQuote.id,
          revisionNotes,
        }),
      });

      if (res.ok) {
        const json = await res.json();
        showToast("Revision request transmitted to your dedicated Growth Architect.");
        setSelectedQuote(json.quotation);
        setIsRevisionModalOpen(false);
        setRevisionNotes("");
        fetchQuotations();
      }
    } catch {
      showToast("Error transmitting revision request.");
    } finally {
      setIsSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="py-20 text-center font-mono text-xs text-slate-400">
        Loading quotation workspace...
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Toast Alert */}
      {toastMsg && (
        <div className="fixed bottom-6 right-6 z-50 bg-slate-900 border border-blue-500/40 text-white px-4 py-3 rounded-2xl shadow-2xl flex items-center gap-3 font-mono text-xs">
          <Sparkles className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>{toastMsg}</span>
        </div>
      )}

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold uppercase tracking-widest text-blue-400 font-mono">
              Commercial Agreement Workspace
            </span>
            <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-blue-500/10 text-blue-400 border border-blue-500/20">
              Immutable Pricing Snapshot
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-black text-white tracking-tight mt-1">
            Commercial Proposals & Quotations
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Transparently review service scopes, deliverables, exclusions, and financial milestones.
          </p>
        </div>
      </div>

      {quotations.length === 0 ? (
        <div className="bg-slate-900 border border-slate-800 rounded-3xl p-12 text-center text-xs font-mono text-slate-400">
          No proposals found for your account. Please submit an inquiry through our Offer Builder.
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Left Column: Quotations List Selector (4 cols) */}
          <div className="lg:col-span-4 space-y-3">
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 font-mono block">
              Available Proposals ({quotations.length})
            </span>

            {quotations.map((q) => (
              <button
                key={q.id}
                onClick={() => setSelectedQuote(q)}
                className={`w-full p-4 rounded-2xl border text-left transition-all cursor-pointer ${
                  selectedQuote?.id === q.id
                    ? "bg-slate-900 border-blue-500/50 shadow-lg shadow-blue-600/10"
                    : "bg-slate-900/60 border-slate-800 hover:border-slate-700"
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono font-bold text-xs text-blue-400">{q.id}</span>
                  <span
                    className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                      q.status === "accepted"
                        ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20"
                        : q.status === "revision_requested"
                        ? "bg-amber-500/10 text-amber-400 border border-amber-500/20"
                        : "bg-blue-500/10 text-blue-400 border border-blue-500/20"
                    }`}
                  >
                    {q.status.replace("_", " ").toUpperCase()}
                  </span>
                </div>
                <h4 className="text-xs font-bold text-white mt-1 line-clamp-1">{q.title}</h4>
                <div className="flex items-center justify-between text-[11px] font-mono text-slate-400 mt-2">
                  <span>Total:</span>
                  <span className="font-bold text-white">{formatPKR(q.totalAgreedValuePKR)}</span>
                </div>
              </button>
            ))}
          </div>

          {/* Right Column: Detailed Proposal Viewer (8 cols) */}
          {selectedQuote && (
            <div className="lg:col-span-8 bg-slate-900 border border-slate-800 rounded-3xl p-6 sm:p-8 space-y-6">
              {/* Proposal Header */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-800 pb-5">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-xs font-bold text-blue-400">{selectedQuote.id}</span>
                    <span className="text-[10px] text-slate-500 font-mono">v{selectedQuote.version}.0</span>
                  </div>
                  <h2 className="text-xl font-black text-white mt-1">{selectedQuote.title}</h2>
                  <p className="text-xs text-slate-400 mt-0.5">{selectedQuote.companyName}</p>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => printOrExportPDF(`Quotation-${selectedQuote.id}`)}
                    className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer"
                  >
                    <Printer className="w-3.5 h-3.5" />
                    <span>Print PDF</span>
                  </button>
                </div>
              </div>

              {/* Acceptance Banner if already accepted */}
              {selectedQuote.status === "accepted" && (
                <div className="p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 flex items-center gap-3 text-xs font-mono">
                  <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
                  <div>
                    <span className="font-bold text-emerald-300">
                      Officially Accepted by {selectedQuote.acceptedBy || "Client"}
                    </span>
                    <p className="text-slate-400 text-[11px]">
                      Recorded at {new Date(selectedQuote.acceptedAt || "").toLocaleString()}
                    </p>
                  </div>
                </div>
              )}

              {/* Financial Separation (Setup vs Retainer vs Pass-Through) */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 font-mono text-xs">
                <div className="p-4 rounded-2xl bg-slate-950 border border-slate-800 space-y-1">
                  <span className="text-[10px] text-slate-500 uppercase font-bold block">One-Time Setup & Build</span>
                  <div className="text-lg font-black text-white">{formatPKR(selectedQuote.setupFeePKR)}</div>
                  <span className="text-[10px] text-blue-400">Architecture & Deploy</span>
                </div>

                <div className="p-4 rounded-2xl bg-slate-950 border border-purple-500/20 space-y-1">
                  <span className="text-[10px] text-purple-400 uppercase font-bold block">Monthly Managed Retainer</span>
                  <div className="text-lg font-black text-purple-300">
                    {formatPKR(selectedQuote.monthlyRetainerPKR)}
                    <span className="text-xs text-slate-500 font-normal">/mo</span>
                  </div>
                  <span className="text-[10px] text-slate-400">Continuous Growth</span>
                </div>

                <div className="p-4 rounded-2xl bg-slate-950 border border-slate-800 space-y-1">
                  <span className="text-[10px] text-slate-500 uppercase font-bold block">Ad Spend Pass-Through</span>
                  <div className="text-lg font-black text-slate-300">{formatPKR(selectedQuote.passThroughMediaPKR)}</div>
                  <span className="text-[10px] text-slate-500">Google/Meta Direct</span>
                </div>
              </div>

              {/* Deliverables Breakdown */}
              <div className="space-y-3">
                <h4 className="text-xs font-bold uppercase tracking-wider text-white">
                  Included Strategic Deliverables:
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                  {selectedQuote.deliverables.map((del, i) => (
                    <div
                      key={i}
                      className="p-3 rounded-xl bg-slate-950 border border-slate-800 flex items-start gap-2"
                    >
                      <Check className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                      <span className="text-slate-300">{del}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Explicit Exclusions */}
              <div className="space-y-2">
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400">
                  Explicit Scope Exclusions (Zero Hidden Surprises):
                </h4>
                <ul className="space-y-1 text-xs text-slate-400">
                  {selectedQuote.explicitExclusions.map((exc, i) => (
                    <li key={i} className="flex items-start gap-2">
                      <X className="w-3.5 h-3.5 text-rose-400 shrink-0 mt-0.5" />
                      <span>{exc}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Payment Schedule Milestones */}
              <div className="space-y-3 pt-2">
                <h4 className="text-xs font-bold uppercase tracking-wider text-white">
                  Commercial Milestone Schedule (100% Total):
                </h4>
                <div className="space-y-2 font-mono text-xs">
                  {selectedQuote.paymentMilestones.map((m, idx) => (
                    <div
                      key={idx}
                      className="p-3 rounded-xl bg-slate-950 border border-slate-800 flex items-center justify-between"
                    >
                      <div className="flex items-center gap-2">
                        <span className="w-6 h-6 rounded-lg bg-slate-800 text-slate-300 text-xs font-bold flex items-center justify-center">
                          {m.percentage}%
                        </span>
                        <span className="text-slate-200">{m.description}</span>
                      </div>
                      <span className="font-bold text-white">{formatPKR(m.amountPKR)}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Action Buttons if Pending Review */}
              {selectedQuote.status === "pending_review" && (
                <div className="pt-4 border-t border-slate-800 flex flex-col sm:flex-row items-center justify-end gap-3">
                  <button
                    onClick={() => setIsRevisionModalOpen(true)}
                    className="w-full sm:w-auto px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold cursor-pointer transition-colors"
                  >
                    Request Scope Revision
                  </button>

                  <button
                    onClick={handleAcceptQuotation}
                    disabled={isSubmitting}
                    className="w-full sm:w-auto px-6 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold transition-all shadow-lg shadow-emerald-600/30 flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <CheckCircle2 className="w-4 h-4" />
                    <span>Accept Quotation & Initiate Project</span>
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* Revision Request Modal */}
      {isRevisionModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl max-w-md w-full p-6 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <h3 className="text-sm font-bold text-white">Request Quotation Revision</h3>
              <button
                onClick={() => setIsRevisionModalOpen(false)}
                className="p-1 rounded-lg text-slate-400 hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleRequestRevision} className="space-y-3">
              <div className="space-y-1 text-xs">
                <label className="font-semibold text-slate-300 block">Revision Notes & Scope Adjustments</label>
                <textarea
                  rows={4}
                  required
                  placeholder="Specify what deliverables, timelines, or budget items you would like adjusted..."
                  value={revisionNotes}
                  onChange={(e) => setRevisionNotes(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-xs text-white focus:outline-none focus:border-blue-500"
                />
              </div>

              <div className="pt-3 border-t border-slate-800 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsRevisionModalOpen(false)}
                  className="px-4 py-2 rounded-xl bg-slate-800 text-slate-300 text-xs font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold"
                >
                  Submit Revision Request
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
