"use client";

import React, { useState, useEffect } from "react";
import {
  CreditCard,
  Plus,
  Search,
  CheckCircle2,
  Clock,
  AlertTriangle,
  Receipt,
  DollarSign,
  TrendingUp,
  ShieldCheck,
  RefreshCw,
  Landmark,
  Layers,
  ArrowUpRight,
  X
} from "lucide-react";
import { InvoiceRecord, FinancialReconciliationReport, PaymentMethod } from "@/types/billing";

export default function AdminBillingPage() {
  const [invoices, setInvoices] = useState<InvoiceRecord[]>([]);
  const [reconciliation, setReconciliation] = useState<FinancialReconciliationReport | null>(null);
  const [loading, setLoading] = useState(true);
  const [filterStatus, setFilterStatus] = useState<string>("all");
  const [searchQuery, setSearchQuery] = useState("");

  // Payment Recording Modal State
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [selectedInvoiceForPayment, setSelectedInvoiceForPayment] = useState<InvoiceRecord | null>(null);
  const [paymentForm, setPaymentForm] = useState({
    amountPKR: "",
    transactionReference: "",
    method: "hbl_bank_transfer" as PaymentMethod,
    payerName: "",
    verifiedBy: "Waseem Abbas (Finance Director)",
    notes: ""
  });
  const [paymentError, setPaymentError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // New Invoice Modal State
  const [showNewInvoiceModal, setShowNewInvoiceModal] = useState(false);
  const [newInvForm, setNewInvForm] = useState({
    customerId: "cust-tariq-miraj",
    customerName: "Tariq Miraj",
    customerCompany: "Al-Miraj Wood Crafts Chiniot",
    customerEmail: "tariq@almiraj.pk",
    description: "Enterprise Phase 2 Milestone",
    type: "setup" as const,
    amountPKR: 150000,
    paymentTerms: "Milestone 50/50" as const,
    isPassThrough: false
  });

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setLoading(true);
    try {
      const [invRes, reconRes] = await Promise.all([
        fetch("/api/admin/billing/invoices"),
        fetch("/api/admin/billing/reconciliation")
      ]);
      const invData = await invRes.json();
      const reconData = await reconRes.json();

      if (invData.success) setInvoices(invData.data);
      if (reconData.success) setReconciliation(reconData.data);
    } catch (err) {
      console.error("Failed to load billing data", err);
    } finally {
      setLoading(false);
    }
  };

  const handleRecordPayment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedInvoiceForPayment) return;
    setPaymentError(null);
    setIsSubmitting(true);

    try {
      const res = await fetch("/api/admin/billing/payments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          invoiceId: selectedInvoiceForPayment.id,
          amountPKR: Number(paymentForm.amountPKR),
          transactionReference: paymentForm.transactionReference,
          method: paymentForm.method,
          payerName: paymentForm.payerName || selectedInvoiceForPayment.customerName,
          verifiedBy: paymentForm.verifiedBy,
          notes: paymentForm.notes
        })
      });

      const data = await res.json();
      if (data.success) {
        setShowPaymentModal(false);
        setSelectedInvoiceForPayment(null);
        setPaymentForm({
          amountPKR: "",
          transactionReference: "",
          method: "hbl_bank_transfer",
          payerName: "",
          verifiedBy: "Waseem Abbas (Finance Director)",
          notes: ""
        });
        loadData();
      } else {
        setPaymentError(data.error || "Failed to record payment");
      }
    } catch (err: any) {
      setPaymentError(err.message || "Network error");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleCreateInvoice = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      const res = await fetch("/api/admin/billing/invoices", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customerId: newInvForm.customerId,
          customerName: newInvForm.customerName,
          customerCompany: newInvForm.customerCompany,
          customerEmail: newInvForm.customerEmail,
          paymentTerms: newInvForm.paymentTerms,
          lineItems: [
            {
              id: `li-${Date.now()}`,
              description: newInvForm.description,
              type: newInvForm.type,
              quantity: 1,
              unitPricePKR: Number(newInvForm.amountPKR),
              amountPKR: Number(newInvForm.amountPKR),
              isPassThrough: newInvForm.isPassThrough
            }
          ]
        })
      });
      const data = await res.json();
      if (data.success) {
        setShowNewInvoiceModal(false);
        loadData();
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsSubmitting(false);
    }
  };

  const formatPKR = (amt: number) => {
    return new Intl.NumberFormat("en-PK", {
      style: "currency",
      currency: "PKR",
      maximumFractionDigits: 0
    }).format(amt);
  };

  const filteredInvoices = invoices.filter((inv) => {
    const matchesFilter = filterStatus === "all" || inv.status === filterStatus;
    const matchesQuery =
      inv.invoiceNumber.toLowerCase().includes(searchQuery.toLowerCase()) ||
      inv.customerName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      inv.customerCompany.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesFilter && matchesQuery;
  });

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-8 font-sans">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black tracking-tight text-white flex items-center gap-2.5">
            <CreditCard className="w-6 h-6 text-blue-500" /> Billing, Invoices & Payment Gateway
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Authoritative financial ledger, retainer subscriptions, verified payment reconciliation, and pass-through accounting.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={loadData}
            className="p-2.5 rounded-xl bg-slate-900 border border-slate-800 text-slate-400 hover:text-white transition-colors cursor-pointer"
            title="Refresh Ledger"
          >
            <RefreshCw className="w-4 h-4" />
          </button>
          <button
            onClick={() => setShowNewInvoiceModal(true)}
            className="px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold transition-all shadow-md shadow-blue-600/20 flex items-center gap-2 cursor-pointer"
          >
            <Plus className="w-4 h-4" /> Issue New Invoice
          </button>
        </div>
      </div>

      {/* Financial Reconciliation Cards */}
      {reconciliation && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="p-5 rounded-2xl bg-slate-900/80 border border-slate-800 shadow-sm space-y-1">
            <span className="text-[11px] font-mono uppercase text-slate-400 font-semibold flex items-center justify-between">
              Total Invoiced
              <Receipt className="w-3.5 h-3.5 text-blue-400" />
            </span>
            <div className="text-xl font-mono font-bold text-white">{formatPKR(reconciliation.totalInvoicedPKR)}</div>
            <p className="text-[10px] text-slate-500">Across {reconciliation.invoicesCount.total} total invoices</p>
          </div>

          <div className="p-5 rounded-2xl bg-slate-900/80 border border-slate-800 shadow-sm space-y-1">
            <span className="text-[11px] font-mono uppercase text-emerald-400 font-semibold flex items-center justify-between">
              WATECH Agency Revenue
              <TrendingUp className="w-3.5 h-3.5 text-emerald-400" />
            </span>
            <div className="text-xl font-mono font-bold text-emerald-400">
              {formatPKR(reconciliation.totalAgencyRevenuePKR)}
            </div>
            <p className="text-[10px] text-slate-500">Strictly net of 3rd party media costs</p>
          </div>

          <div className="p-5 rounded-2xl bg-slate-900/80 border border-slate-800 shadow-sm space-y-1">
            <span className="text-[11px] font-mono uppercase text-amber-400 font-semibold flex items-center justify-between">
              Pass-Through Media Collected
              <Layers className="w-3.5 h-3.5 text-amber-400" />
            </span>
            <div className="text-xl font-mono font-bold text-amber-300">
              {formatPKR(reconciliation.totalPassThroughCollectedPKR)}
            </div>
            <p className="text-[10px] text-slate-500">Direct ad spend pass-through (Non-Revenue)</p>
          </div>

          <div className="p-5 rounded-2xl bg-slate-900/80 border border-slate-800 shadow-sm space-y-1">
            <span className="text-[11px] font-mono uppercase text-blue-400 font-semibold flex items-center justify-between">
              Active Monthly Retainers (MRR)
              <ArrowUpRight className="w-3.5 h-3.5 text-blue-400" />
            </span>
            <div className="text-xl font-mono font-bold text-blue-400">
              {formatPKR(reconciliation.monthlyRecurringRevenuePKR)}/mo
            </div>
            <p className="text-[10px] text-slate-500">{reconciliation.activeSubscriptionsCount} active recurring clients</p>
          </div>
        </div>
      )}

      {/* Filter and Search Bar */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4 bg-slate-900/60 p-3.5 rounded-2xl border border-slate-800">
        <div className="flex items-center gap-1.5 overflow-x-auto w-full sm:w-auto">
          {["all", "issued", "partially_paid", "paid", "overdue"].map((status) => (
            <button
              key={status}
              onClick={() => setFilterStatus(status)}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold capitalize transition-colors cursor-pointer ${
                filterStatus === status
                  ? "bg-blue-600 text-white"
                  : "text-slate-400 hover:text-white hover:bg-slate-800"
              }`}
            >
              {status.replace("_", " ")}
            </button>
          ))}
        </div>

        <div className="relative w-full sm:w-64">
          <Search className="w-3.5 h-3.5 absolute left-3 top-3 text-slate-400" />
          <input
            type="text"
            placeholder="Search invoice or client..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-3 py-1.5 rounded-xl bg-slate-950 border border-slate-700 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-blue-500"
          />
        </div>
      </div>

      {/* Invoices Ledger Table */}
      <div className="border border-slate-800 rounded-3xl overflow-hidden bg-slate-900/40">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-950 text-slate-400 uppercase tracking-wider font-semibold border-b border-slate-800">
              <tr>
                <th className="p-4">Invoice #</th>
                <th className="p-4">Customer & Enterprise</th>
                <th className="p-4">Issue / Due Date</th>
                <th className="p-4 text-right">Total Amount</th>
                <th className="p-4 text-right">Balance Due</th>
                <th className="p-4">Status</th>
                <th className="p-4 text-center">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60 font-mono">
              {filteredInvoices.map((inv) => (
                <tr key={inv.id} className="hover:bg-slate-800/20">
                  <td className="p-4 font-bold text-white">{inv.invoiceNumber}</td>
                  <td className="p-4 font-sans">
                    <p className="font-semibold text-white">{inv.customerCompany}</p>
                    <p className="text-[11px] text-slate-400">{inv.customerName}</p>
                  </td>
                  <td className="p-4 text-slate-400 font-sans">
                    <div>Issued: {inv.issueDate}</div>
                    <div className="text-[11px] text-slate-500">Due: {inv.dueDate}</div>
                  </td>
                  <td className="p-4 text-right font-bold text-white">{formatPKR(inv.totalAmountPKR)}</td>
                  <td className="p-4 text-right font-bold text-amber-400">
                    {inv.balanceDuePKR > 0 ? formatPKR(inv.balanceDuePKR) : <span className="text-slate-600">PKR 0</span>}
                  </td>
                  <td className="p-4 font-sans">
                    {inv.status === "paid" ? (
                      <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                        Paid
                      </span>
                    ) : inv.status === "partially_paid" ? (
                      <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-amber-500/10 text-amber-400 border border-amber-500/20">
                        Partially Paid
                      </span>
                    ) : (
                      <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-blue-500/10 text-blue-400 border border-blue-500/20">
                        Issued
                      </span>
                    )}
                  </td>
                  <td className="p-4 text-center font-sans">
                    {inv.balanceDuePKR > 0 ? (
                      <button
                        onClick={() => {
                          setSelectedInvoiceForPayment(inv);
                          setPaymentForm({
                            ...paymentForm,
                            amountPKR: String(inv.balanceDuePKR),
                            payerName: inv.customerName
                          });
                          setShowPaymentModal(true);
                        }}
                        className="px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-[11px] transition-colors cursor-pointer"
                      >
                        Record Payment
                      </button>
                    ) : (
                      <span className="text-[11px] text-slate-500 font-mono">Settled ({inv.payments.length} tx)</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Record Bank Payment Modal */}
      {showPaymentModal && selectedInvoiceForPayment && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 max-w-lg w-full space-y-4 shadow-2xl">
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <h3 className="text-sm font-bold text-white flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-emerald-400" /> Authoritative Bank Payment Verification
              </h3>
              <button onClick={() => setShowPaymentModal(false)} className="text-slate-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            <p className="text-xs text-slate-400">
              Recording payment for <strong className="text-white font-mono">{selectedInvoiceForPayment.invoiceNumber}</strong> ({selectedInvoiceForPayment.customerCompany}).
            </p>

            {paymentError && (
              <div className="p-3 rounded-xl text-xs bg-rose-500/10 text-rose-400 border border-rose-500/30">
                {paymentError}
              </div>
            )}

            <form onSubmit={handleRecordPayment} className="space-y-3.5 text-xs">
              <div>
                <label className="block text-slate-300 mb-1 font-semibold">
                  Mandatory Transaction Reference ID (UTR / Raast ID) *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. HBL-FT-984210 or RAAST-PK-9214..."
                  value={paymentForm.transactionReference}
                  onChange={(e) => setPaymentForm({ ...paymentForm, transactionReference: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-white font-mono focus:border-blue-500 focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-300 mb-1 font-semibold">Amount Received (PKR) *</label>
                  <input
                    type="number"
                    required
                    value={paymentForm.amountPKR}
                    onChange={(e) => setPaymentForm({ ...paymentForm, amountPKR: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-white font-mono focus:border-blue-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-slate-300 mb-1 font-semibold">Deposit Channel</label>
                  <select
                    value={paymentForm.method}
                    onChange={(e) => setPaymentForm({ ...paymentForm, method: e.target.value as PaymentMethod })}
                    className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-white focus:border-blue-500 focus:outline-none"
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
                <label className="block text-slate-300 mb-1 font-semibold">Verified By Staff Member</label>
                <input
                  type="text"
                  required
                  value={paymentForm.verifiedBy}
                  onChange={(e) => setPaymentForm({ ...paymentForm, verifiedBy: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-white focus:border-blue-500 focus:outline-none"
                />
              </div>

              <div className="pt-2 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setShowPaymentModal(false)}
                  className="px-4 py-2 rounded-xl bg-slate-800 text-slate-300 hover:bg-slate-700 text-xs font-semibold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold shadow-md shadow-emerald-600/20 disabled:opacity-50 cursor-pointer"
                >
                  {isSubmitting ? "Verifying..." : "Verify & Settle"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* New Invoice Modal */}
      {showNewInvoiceModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 max-w-lg w-full space-y-4 shadow-2xl">
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <h3 className="text-sm font-bold text-white flex items-center gap-2">
                <Plus className="w-4 h-4 text-blue-500" /> Issue New Invoice
              </h3>
              <button onClick={() => setShowNewInvoiceModal(false)} className="text-slate-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateInvoice} className="space-y-3.5 text-xs">
              <div>
                <label className="block text-slate-300 mb-1 font-semibold">Client Company</label>
                <input
                  type="text"
                  required
                  value={newInvForm.customerCompany}
                  onChange={(e) => setNewInvForm({ ...newInvForm, customerCompany: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-white focus:border-blue-500 focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-300 mb-1 font-semibold">Customer Name</label>
                  <input
                    type="text"
                    required
                    value={newInvForm.customerName}
                    onChange={(e) => setNewInvForm({ ...newInvForm, customerName: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-white focus:border-blue-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-slate-300 mb-1 font-semibold">Customer Email</label>
                  <input
                    type="email"
                    required
                    value={newInvForm.customerEmail}
                    onChange={(e) => setNewInvForm({ ...newInvForm, customerEmail: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-white focus:border-blue-500 focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-slate-300 mb-1 font-semibold">Line Item Description</label>
                <input
                  type="text"
                  required
                  value={newInvForm.description}
                  onChange={(e) => setNewInvForm({ ...newInvForm, description: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-white focus:border-blue-500 focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-300 mb-1 font-semibold">Amount (PKR)</label>
                  <input
                    type="number"
                    required
                    value={newInvForm.amountPKR}
                    onChange={(e) => setNewInvForm({ ...newInvForm, amountPKR: Number(e.target.value) })}
                    className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-white font-mono focus:border-blue-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-slate-300 mb-1 font-semibold">Classification</label>
                  <select
                    value={newInvForm.type}
                    onChange={(e) => setNewInvForm({ ...newInvForm, type: e.target.value as any })}
                    className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-white focus:border-blue-500 focus:outline-none"
                  >
                    <option value="setup">One-Time Setup</option>
                    <option value="retainer">Monthly Retainer</option>
                    <option value="pass_through">Pass-Through Ad Spend</option>
                  </select>
                </div>
              </div>

              <div className="flex items-center gap-2 pt-1">
                <input
                  type="checkbox"
                  id="isPassThrough"
                  checked={newInvForm.isPassThrough}
                  onChange={(e) => setNewInvForm({ ...newInvForm, isPassThrough: e.target.checked })}
                  className="rounded border-slate-700 bg-slate-950"
                />
                <label htmlFor="isPassThrough" className="text-amber-400 text-xs">
                  Mark as Direct Third-Party Pass-Through (Excluded from Agency Revenue)
                </label>
              </div>

              <div className="pt-2 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setShowNewInvoiceModal(false)}
                  className="px-4 py-2 rounded-xl bg-slate-800 text-slate-300 hover:bg-slate-700 text-xs font-semibold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="px-5 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold shadow-md shadow-blue-600/20 disabled:opacity-50 cursor-pointer"
                >
                  {isSubmitting ? "Generating..." : "Generate Invoice"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
