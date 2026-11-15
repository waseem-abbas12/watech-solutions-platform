"use client";

import React, { useState, useEffect } from "react";
import {
  CreditCard,
  CheckCircle2,
  AlertTriangle,
  Clock,
  Download,
  Building,
  ArrowRight,
  ShieldCheck,
  Receipt,
  Landmark,
  Send,
  X,
  FileCheck2
} from "lucide-react";
import { InvoiceRecord } from "@/types/billing";

export default function PortalInvoicesPage() {
  const [invoices, setInvoices] = useState<InvoiceRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedInvoice, setSelectedInvoice] = useState<InvoiceRecord | null>(null);
  const [showProofModal, setShowProofModal] = useState(false);
  const [proofForm, setProofForm] = useState({
    transactionReference: "",
    amountPKR: "",
    method: "hbl_bank_transfer",
    notes: ""
  });
  const [submitStatus, setSubmitStatus] = useState<{ type: "success" | "error"; message: string } | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    fetchInvoices();
  }, []);

  const fetchInvoices = async () => {
    try {
      const token = localStorage.getItem("watech_customer_token");
      const stored = localStorage.getItem("watech_customer_session");
      let customerId = "";
      if (stored) {
        try {
          const s = JSON.parse(stored);
          customerId = s.customerId;
        } catch {}
      }

      const res = await fetch(`/api/portal/invoices?customerId=${customerId || "cust-tariq-miraj"}`, {
        headers: token ? { Authorization: `Bearer ${token}` } : {}
      });
      const data = await res.json();
      if (data.success) {
        setInvoices(data.data);
        if (data.data.length > 0 && !selectedInvoice) {
          setSelectedInvoice(data.data[0]);
        }
      }
    } catch (err) {
      console.error("Failed to load invoices", err);
    } finally {
      setLoading(false);
    }
  };

  const handleProofSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedInvoice) return;
    setSubmitting(true);
    setSubmitStatus(null);

    try {
      const res = await fetch("/api/portal/invoices", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          invoiceId: selectedInvoice.id,
          transactionReference: proofForm.transactionReference,
          amountPKR: Number(proofForm.amountPKR),
          method: proofForm.method,
          notes: proofForm.notes
        })
      });

      const data = await res.json();
      if (data.success) {
        setSubmitStatus({
          type: "success",
          message: "Payment reference recorded successfully. Our finance team will verify with HBL statements."
        });
        fetchInvoices();
        setTimeout(() => {
          setShowProofModal(false);
          setProofForm({ transactionReference: "", amountPKR: "", method: "hbl_bank_transfer", notes: "" });
        }, 2000);
      } else {
        setSubmitStatus({
          type: "error",
          message: data.error || "Failed to submit payment verification."
        });
      }
    } catch {
      setSubmitStatus({ type: "error", message: "Network error occurred. Please try again." });
    } finally {
      setSubmitting(false);
    }
  };

  const formatPKR = (amount: number) => {
    return new Intl.NumberFormat("en-PK", {
      style: "currency",
      currency: "PKR",
      maximumFractionDigits: 0
    }).format(amount);
  };

  const getStatusBadge = (status: InvoiceRecord["status"]) => {
    switch (status) {
      case "paid":
        return (
          <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 flex items-center gap-1">
            <CheckCircle2 className="w-3.5 h-3.5" /> Settled / Paid
          </span>
        );
      case "partially_paid":
        return (
          <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-amber-500/10 text-amber-400 border border-amber-500/30 flex items-center gap-1">
            <Clock className="w-3.5 h-3.5" /> Partially Paid
          </span>
        );
      case "overdue":
        return (
          <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-rose-500/10 text-rose-400 border border-rose-500/30 flex items-center gap-1">
            <AlertTriangle className="w-3.5 h-3.5" /> Overdue
          </span>
        );
      default:
        return (
          <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-blue-500/10 text-blue-400 border border-blue-500/30 flex items-center gap-1">
            <Receipt className="w-3.5 h-3.5" /> Issued
          </span>
        );
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
      {/* Top Banner */}
      <div className="mb-8">
        <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight flex items-center gap-2.5">
          <CreditCard className="w-7 h-7 text-blue-500" /> Invoices & Financial Ledger
        </h1>
        <p className="text-sm text-slate-400 mt-1">
          Review transparent milestone invoices, retainers, and submit bank transfer proof with verified transaction IDs.
        </p>
      </div>

      {loading ? (
        <div className="p-12 text-center text-slate-400">Loading invoices...</div>
      ) : invoices.length === 0 ? (
        <div className="p-12 text-center bg-slate-900 border border-slate-800 rounded-2xl text-slate-400">
          No invoices currently issued for your enterprise account.
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Left Column: Invoice List */}
          <div className="lg:col-span-5 space-y-4">
            <h2 className="text-xs font-mono uppercase tracking-wider text-slate-400 font-bold px-1">
              Your Invoices ({invoices.length})
            </h2>
            {invoices.map((inv) => {
              const isSelected = selectedInvoice?.id === inv.id;
              return (
                <div
                  key={inv.id}
                  onClick={() => setSelectedInvoice(inv)}
                  className={`p-5 rounded-2xl border transition-all cursor-pointer ${
                    isSelected
                      ? "bg-slate-900 border-blue-500/60 shadow-lg shadow-blue-500/10"
                      : "bg-slate-900/60 border-slate-800 hover:border-slate-700 hover:bg-slate-900"
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-sm font-bold text-white">{inv.invoiceNumber}</span>
                    {getStatusBadge(inv.status)}
                  </div>
                  <div className="mt-2 text-xs text-slate-400 flex items-center justify-between">
                    <span>Due: {inv.dueDate}</span>
                    <span className="font-mono font-semibold text-white">{formatPKR(inv.totalAmountPKR)}</span>
                  </div>
                  {inv.balanceDuePKR > 0 && (
                    <div className="mt-2 pt-2 border-t border-slate-800/80 flex items-center justify-between text-xs">
                      <span className="text-amber-400">Balance Due:</span>
                      <span className="font-mono font-bold text-amber-300">{formatPKR(inv.balanceDuePKR)}</span>
                    </div>
                  )}
                </div>
              );
            })}

            {/* Official Banking Credentials Card */}
            <div className="p-5 rounded-2xl bg-gradient-to-br from-blue-950/40 via-slate-900 to-slate-900 border border-blue-500/20 text-xs text-slate-300 space-y-2.5">
              <div className="flex items-center gap-2 text-blue-400 font-bold">
                <Landmark className="w-4 h-4" /> Official Bank Deposit Account
              </div>
              <p className="text-[11px] text-slate-400">
                Direct all electronic transfers (Raast / IBFT) to WATECH&apos;s verified corporate account:
              </p>
              <div className="space-y-1 font-mono bg-slate-950/60 p-3 rounded-xl border border-slate-800 text-[11px]">
                <div><span className="text-slate-500">Bank:</span> Habib Bank Limited (HBL)</div>
                <div><span className="text-slate-500">Title:</span> WATECH SOLUTIONS SMC PVT LTD</div>
                <div className="text-white font-bold"><span className="text-slate-500">IBAN:</span> PK36HABB0001234567890123</div>
                <div><span className="text-slate-500">Raast ID:</span> raast@watech.pk</div>
              </div>
            </div>
          </div>

          {/* Right Column: Invoice Inspector */}
          <div className="lg:col-span-7">
            {selectedInvoice ? (
              <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 sm:p-8 space-y-6">
                {/* Header */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-800">
                  <div>
                    <div className="flex items-center gap-3">
                      <h2 className="text-xl font-bold text-white font-mono">{selectedInvoice.invoiceNumber}</h2>
                      {getStatusBadge(selectedInvoice.status)}
                    </div>
                    <p className="text-xs text-slate-400 mt-1">
                      Terms: {selectedInvoice.paymentTerms} • Issued: {selectedInvoice.issueDate} • Due: {selectedInvoice.dueDate}
                    </p>
                  </div>

                  {selectedInvoice.balanceDuePKR > 0 && (
                    <button
                      onClick={() => setShowProofModal(true)}
                      className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-semibold text-xs transition-colors flex items-center gap-1.5 shadow-md shadow-blue-600/20 cursor-pointer self-start sm:self-auto"
                    >
                      <Send className="w-3.5 h-3.5" /> Submit Bank Transfer Proof
                    </button>
                  )}
                </div>

                {/* Bill To */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs bg-slate-950/50 p-4 rounded-2xl border border-slate-800/80">
                  <div>
                    <span className="text-slate-500 block mb-1">Billed To:</span>
                    <p className="font-bold text-white text-sm">{selectedInvoice.customerCompany}</p>
                    <p className="text-slate-400">{selectedInvoice.customerName}</p>
                    <p className="text-slate-400">{selectedInvoice.customerEmail}</p>
                  </div>
                  <div>
                    <span className="text-slate-500 block mb-1">Issuer:</span>
                    <p className="font-bold text-white text-sm">WATECH Solutions SMC-Pvt Ltd</p>
                    <p className="text-slate-400">NTN / Registration: Active Verified</p>
                    <p className="text-slate-400">Islamabad / Lahore, Pakistan</p>
                  </div>
                </div>

                {/* Line Items Table */}
                <div>
                  <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-3">Itemized Breakdown</h3>
                  <div className="border border-slate-800 rounded-2xl overflow-hidden">
                    <table className="w-full text-left text-xs">
                      <thead className="bg-slate-950 text-slate-400 font-semibold border-b border-slate-800">
                        <tr>
                          <th className="p-3">Description</th>
                          <th className="p-3">Classification</th>
                          <th className="p-3 text-right">Amount (PKR)</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-800/60">
                        {selectedInvoice.lineItems.map((item) => (
                          <tr key={item.id} className="hover:bg-slate-800/20">
                            <td className="p-3 text-slate-200">
                              <p className="font-medium">{item.description}</p>
                              {item.isPassThrough && (
                                <span className="inline-block mt-0.5 text-[10px] text-amber-400">
                                  * 100% Direct Media Pass-Through (Excluded from Agency Services)
                                </span>
                              )}
                            </td>
                            <td className="p-3 text-slate-400 capitalize">
                              <span className={`px-2 py-0.5 rounded text-[10px] font-mono ${
                                item.isPassThrough ? "bg-amber-500/10 text-amber-400 border border-amber-500/20" : "bg-blue-500/10 text-blue-400 border border-blue-500/20"
                              }`}>
                                {item.type.replace("_", " ")}
                              </span>
                            </td>
                            <td className="p-3 text-right font-mono font-semibold text-white">
                              {formatPKR(item.amountPKR)}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>

                {/* Totals Summary */}
                <div className="space-y-2 pt-2 border-t border-slate-800 text-xs">
                  <div className="flex justify-between text-slate-400">
                    <span>One-Time Setup Total:</span>
                    <span className="font-mono">{formatPKR(selectedInvoice.setupFeeTotalPKR)}</span>
                  </div>
                  <div className="flex justify-between text-slate-400">
                    <span>Monthly Retainer Total:</span>
                    <span className="font-mono">{formatPKR(selectedInvoice.retainerTotalPKR)}</span>
                  </div>
                  {selectedInvoice.passThroughTotalPKR > 0 && (
                    <div className="flex justify-between text-amber-400">
                      <span>Third-Party Pass-Through (Ad Spend):</span>
                      <span className="font-mono">{formatPKR(selectedInvoice.passThroughTotalPKR)}</span>
                    </div>
                  )}
                  <div className="flex justify-between text-sm font-bold text-white pt-2 border-t border-slate-800/60">
                    <span>Total Invoiced:</span>
                    <span className="font-mono">{formatPKR(selectedInvoice.totalAmountPKR)}</span>
                  </div>
                  <div className="flex justify-between text-xs text-emerald-400">
                    <span>Total Paid:</span>
                    <span className="font-mono">{formatPKR(selectedInvoice.amountPaidPKR)}</span>
                  </div>
                  <div className="flex justify-between text-sm font-extrabold text-amber-400 pt-1">
                    <span>Balance Outstanding:</span>
                    <span className="font-mono">{formatPKR(selectedInvoice.balanceDuePKR)}</span>
                  </div>
                </div>

                {/* Recorded Payments History */}
                {selectedInvoice.payments.length > 0 && (
                  <div className="pt-4 border-t border-slate-800">
                    <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">
                      Verified Payment Transactions
                    </h4>
                    <div className="space-y-2">
                      {selectedInvoice.payments.map((p) => (
                        <div
                          key={p.paymentId}
                          className="p-3 rounded-xl bg-slate-950 border border-slate-800 flex items-center justify-between text-xs font-mono"
                        >
                          <div>
                            <span className="text-emerald-400 font-bold">{formatPKR(p.amountPKR)}</span>
                            <span className="text-slate-500 mx-2">•</span>
                            <span className="text-slate-300">Ref: {p.transactionReference}</span>
                          </div>
                          <span className="text-[10px] text-slate-400">
                            Verified: {p.paymentDate.split("T")[0]}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            ) : null}
          </div>
        </div>
      )}

      {/* Proof Submission Modal */}
      {showProofModal && selectedInvoice && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 sm:p-8 max-w-lg w-full space-y-5 shadow-2xl">
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                <Receipt className="w-5 h-5 text-blue-500" /> Submit Bank Transfer Verification
              </h3>
              <button
                onClick={() => setShowProofModal(false)}
                className="text-slate-400 hover:text-white p-1"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <p className="text-xs text-slate-400 leading-relaxed">
              Enter your Bank Transfer Reference / UTR Number for invoice{" "}
              <strong className="text-white font-mono">{selectedInvoice.invoiceNumber}</strong>. Our finance desk verifies all deposits directly against HBL Corporate bank feeds.
            </p>

            {submitStatus && (
              <div
                className={`p-3 rounded-xl text-xs ${
                  submitStatus.type === "success"
                    ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/30"
                    : "bg-rose-500/10 text-rose-400 border border-rose-500/30"
                }`}
              >
                {submitStatus.message}
              </div>
            )}

            <form onSubmit={handleProofSubmit} className="space-y-4 text-xs">
              <div>
                <label className="block text-slate-300 mb-1 font-semibold">
                  Transaction Reference ID / UTR / Raast Ref *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. HBL-FT-984210 or RAAST-PK-9214..."
                  value={proofForm.transactionReference}
                  onChange={(e) => setProofForm({ ...proofForm, transactionReference: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-white font-mono focus:border-blue-500 focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-300 mb-1 font-semibold">Amount Transferred (PKR) *</label>
                  <input
                    type="number"
                    required
                    placeholder={String(selectedInvoice.balanceDuePKR)}
                    value={proofForm.amountPKR}
                    onChange={(e) => setProofForm({ ...proofForm, amountPKR: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-white font-mono focus:border-blue-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-slate-300 mb-1 font-semibold">Payment Channel</label>
                  <select
                    value={proofForm.method}
                    onChange={(e) => setProofForm({ ...proofForm, method: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-white focus:border-blue-500 focus:outline-none"
                  >
                    <option value="hbl_bank_transfer">HBL Corporate Transfer</option>
                    <option value="raast_instant">Raast Instant Payment</option>
                    <option value="meezan_bank">Meezan Bank IBFT</option>
                    <option value="standard_chartered">Standard Chartered IBFT</option>
                    <option value="international_wire">International Wire Transfer</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-slate-300 mb-1 font-semibold">Additional Remarks / Bank Slip Note</label>
                <textarea
                  rows={2}
                  placeholder="e.g. Transferred from Al-Miraj Meezan Business Account..."
                  value={proofForm.notes}
                  onChange={(e) => setProofForm({ ...proofForm, notes: e.target.value })}
                  className="w-full px-3.5 py-2 rounded-xl bg-slate-950 border border-slate-700 text-white focus:border-blue-500 focus:outline-none"
                />
              </div>

              <div className="pt-2 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setShowProofModal(false)}
                  className="px-4 py-2 rounded-xl bg-slate-800 text-slate-300 hover:bg-slate-700 text-xs font-semibold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-5 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold shadow-md shadow-blue-600/20 disabled:opacity-50 cursor-pointer"
                >
                  {submitting ? "Verifying..." : "Confirm & Record Payment"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
