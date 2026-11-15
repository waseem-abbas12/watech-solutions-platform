"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import {
  BarChart3,
  Download,
  Calendar,
  TrendingUp,
  Eye,
  MessageCircle,
  FileText,
  Printer,
  Building2,
  Armchair,
  Cake,
  Users,
  DollarSign,
  ArrowUpRight,
  ShieldCheck,
  CheckCircle2,
  HelpCircle,
  Clock,
  Briefcase,
  Layers,
  ArrowDownRight,
  Receipt,
  Sparkles,
  Award,
  Wallet,
} from "lucide-react";
import { formatPKR } from "@/lib/utils/formatters";
import { exportToCSV, printOrExportPDF } from "@/lib/utils/export";
import {
  FinancialSummary,
  SectorRevenueBreakdown,
  CashFlowTransaction,
  ClientLTVRecord,
  RevenueForecastPeriod,
} from "@/types/revops";

type ActiveTab = "overview" | "cashflow" | "sectors" | "ltv" | "forecast" | "catalog";

export default function AdminReportsPage() {
  const [activeTab, setActiveTab] = useState<ActiveTab>("overview");
  const [dateRange, setDateRange] = useState<"today" | "this-week" | "this-month" | "all-time">("this-month");
  const [loading, setLoading] = useState(true);

  // Financial & RevOps Data State
  const [summary, setSummary] = useState<FinancialSummary | null>(null);
  const [sectors, setSectors] = useState<SectorRevenueBreakdown[]>([]);
  const [cashFlow, setCashFlow] = useState<CashFlowTransaction[]>([]);
  const [clientLTV, setClientLTV] = useState<ClientLTVRecord[]>([]);
  const [forecasts, setForecasts] = useState<RevenueForecastPeriod[]>([]);

  // Operational Catalog Breakdown (Preserved)
  const catalogMetrics = [
    { name: "Real Estate Properties", count: 48, percent: 30, color: "#2563EB", icon: Building2 },
    { name: "Chinioti Sheesham Furniture", count: 76, percent: 48, color: "#16A34A", icon: Armchair },
    { name: "Signature Events & Banquets", count: 34, percent: 22, color: "#EA580C", icon: Cake },
  ];

  const leadChannels = [
    { channel: "Direct WhatsApp Inquiries", percent: 65, note: "Fastest response channel" },
    { channel: "Marketplace Listing Modals", percent: 25, note: "Catalog search conversions" },
    { channel: "Organic Google Search & Social", percent: 10, note: "SEO & Brand authority" },
  ];

  useEffect(() => {
    async function loadRevOpsData() {
      try {
        setLoading(true);
        const res = await fetch("/api/admin/revops");
        if (res.ok) {
          const data = await res.json();
          setSummary(data.summary);
          setSectors(data.sectors);
          setCashFlow(data.cashFlow);
          setClientLTV(data.clientLTV);
          setForecasts(data.forecasts);
        }
      } catch (err) {
        console.error("Failed to load revenue data:", err);
      } finally {
        setLoading(false);
      }
    }
    loadRevOpsData();
  }, []);

  const handleExportCSV = () => {
    if (activeTab === "cashflow" && cashFlow.length > 0) {
      exportToCSV(
        "watech_cash_flow_ledger",
        cashFlow.map((cf) => ({
          Date: cf.date,
          Project: cf.projectNumber,
          Company: cf.companyName,
          Client: cf.clientName,
          Milestone: cf.milestoneTitle,
          AmountPKR: cf.amountPKR,
          Status: cf.status,
          Reference: cf.paymentReference || "N/A",
          Method: cf.method,
        }))
      );
    } else if (activeTab === "ltv" && clientLTV.length > 0) {
      exportToCSV(
        "watech_client_ltv_leaderboard",
        clientLTV.map((cl) => ({
          Company: cl.companyName,
          Client: cl.clientName,
          Category: cl.category,
          TotalContractedPKR: cl.totalContractedPKR,
          RealizedPaidPKR: cl.realizedPaidPKR,
          MonthlyRetainerPKR: cl.monthlyRetainerPKR,
          ActiveProjects: cl.activeProjectsCount,
          Tier: cl.tier,
          Status: cl.status,
        }))
      );
    } else {
      exportToCSV("watech_executive_revenue_report", [
        { Metric: "Gross Contract Value (PKR)", Value: summary?.grossContractValuePKR || 0 },
        { Metric: "Agency Net Revenue (PKR)", Value: summary?.netAgencyRevenuePKR || 0 },
        { Metric: "Pass-Through Media Spend (PKR)", Value: summary?.passThroughMediaBudgetPKR || 0 },
        { Metric: "Realized Cash Collected (PKR)", Value: summary?.realizedCashPKR || 0 },
        { Metric: "Outstanding Accounts Receivable (PKR)", Value: summary?.outstandingARPKR || 0 },
        { Metric: "Unbilled Backlog (PKR)", Value: summary?.unbilledBacklogPKR || 0 },
        { Metric: "Monthly Recurring Retainer (MRR)", Value: summary?.mrrPKR || 0 },
        { Metric: "Annualized Run Rate (ARR)", Value: summary?.arrPKR || 0 },
        { Metric: "Total Active Catalog Items", Value: 158 },
      ]);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold uppercase tracking-widest text-emerald-400 font-mono">
              Revenue Operations & BI
            </span>
            <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
              CFO Executive Suite
            </span>
            <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-blue-500/10 text-blue-400 border border-blue-500/20">
              Live Projects Sync
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-black text-white tracking-tight mt-1">
            Revenue & Operations Intelligence
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Authoritative cash flow realization, recurring retainers (MRR/ARR), client LTV cohorts, aur strict pass-through ad accounting.
          </p>
        </div>

        {/* Filter Controls & Exports */}
        <div className="flex flex-wrap items-center gap-2">
          <div className="bg-slate-900 border border-slate-800 p-1 rounded-xl flex items-center gap-1">
            <Calendar className="w-3.5 h-3.5 text-slate-400 ml-2" />
            <select
              value={dateRange}
              onChange={(e) => setDateRange(e.target.value as any)}
              className="bg-transparent text-xs text-white px-2 py-1.5 focus:outline-none cursor-pointer"
            >
              <option value="today">Today (Aaj)</option>
              <option value="this-week">This Week</option>
              <option value="this-month">This Month</option>
              <option value="all-time">All Time Contracted</option>
            </select>
          </div>

          <button
            onClick={handleExportCSV}
            className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-900 border border-slate-800 hover:border-slate-700 text-slate-300 text-xs font-semibold cursor-pointer transition-colors"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Export CSV</span>
          </button>
          <button
            onClick={() => printOrExportPDF("Watech Revenue Operations Report")}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold shadow-lg shadow-blue-600/20 cursor-pointer transition-colors"
          >
            <Printer className="w-3.5 h-3.5" />
            <span>Export PDF</span>
          </button>
        </div>
      </div>

      {/* Primary Navigation Tabs */}
      <div className="flex items-center gap-2 border-b border-slate-800 pb-2 overflow-x-auto">
        <button
          onClick={() => setActiveTab("overview")}
          className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all whitespace-nowrap flex items-center gap-1.5 ${
            activeTab === "overview"
              ? "bg-blue-600 text-white shadow-md shadow-blue-600/30"
              : "text-slate-400 hover:text-white hover:bg-slate-800/60"
          }`}
        >
          <BarChart3 className="w-3.5 h-3.5" />
          <span>Financial Overview</span>
        </button>

        <button
          onClick={() => setActiveTab("cashflow")}
          className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all whitespace-nowrap flex items-center gap-1.5 ${
            activeTab === "cashflow"
              ? "bg-blue-600 text-white shadow-md shadow-blue-600/30"
              : "text-slate-400 hover:text-white hover:bg-slate-800/60"
          }`}
        >
          <Receipt className="w-3.5 h-3.5" />
          <span>Cash Flow Ledger ({cashFlow.length})</span>
        </button>

        <button
          onClick={() => setActiveTab("sectors")}
          className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all whitespace-nowrap flex items-center gap-1.5 ${
            activeTab === "sectors"
              ? "bg-blue-600 text-white shadow-md shadow-blue-600/30"
              : "text-slate-400 hover:text-white hover:bg-slate-800/60"
          }`}
        >
          <Layers className="w-3.5 h-3.5" />
          <span>Sector Distribution</span>
        </button>

        <button
          onClick={() => setActiveTab("ltv")}
          className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all whitespace-nowrap flex items-center gap-1.5 ${
            activeTab === "ltv"
              ? "bg-blue-600 text-white shadow-md shadow-blue-600/30"
              : "text-slate-400 hover:text-white hover:bg-slate-800/60"
          }`}
        >
          <Award className="w-3.5 h-3.5" />
          <span>Client LTV Leaderboard</span>
        </button>

        <button
          onClick={() => setActiveTab("forecast")}
          className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all whitespace-nowrap flex items-center gap-1.5 ${
            activeTab === "forecast"
              ? "bg-blue-600 text-white shadow-md shadow-blue-600/30"
              : "text-slate-400 hover:text-white hover:bg-slate-800/60"
          }`}
        >
          <TrendingUp className="w-3.5 h-3.5" />
          <span>Multi-Quarter Forecast</span>
        </button>

        <button
          onClick={() => setActiveTab("catalog")}
          className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all whitespace-nowrap flex items-center gap-1.5 ${
            activeTab === "catalog"
              ? "bg-blue-600 text-white shadow-md shadow-blue-600/30"
              : "text-slate-400 hover:text-white hover:bg-slate-800/60"
          }`}
        >
          <Building2 className="w-3.5 h-3.5" />
          <span>Operational Catalog (158)</span>
        </button>
      </div>

      {/* CFO Financial Separation Principle Banner */}
      <div className="bg-slate-900/90 border border-emerald-500/20 p-4 rounded-2xl flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400 shrink-0">
            <ShieldCheck className="w-5 h-5" />
          </div>
          <div>
            <h4 className="text-xs font-bold text-white uppercase tracking-wider flex items-center gap-2">
              Strict Accounting Policy: Pure Agency Net Revenue vs Media Pass-Throughs
            </h4>
            <p className="text-[11px] text-slate-400 mt-0.5">
              Third-party ad spends (Google & Meta media credits) are strictly accounted as pass-throughs and excluded from WATECH profit margins. Only verified Raast/HBL transaction IDs represent realized cash.
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2 text-xs font-mono font-bold text-emerald-400 bg-emerald-500/10 px-3 py-1.5 rounded-xl border border-emerald-500/20 shrink-0">
          <span>Realization Rate:</span>
          <span className="text-white">{summary?.cashRealizationRate || 0}%</span>
        </div>
      </div>

      {/* 6 Core Executive Financial KPIs */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-3">
        {/* Gross Contract Value */}
        <div className="bg-slate-900 border border-slate-800 p-4 rounded-2xl space-y-1">
          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
            Gross Contracts
          </span>
          <div className="text-lg font-black text-white">
            {formatPKR(summary?.grossContractValuePKR || 0)}
          </div>
          <div className="text-[10px] text-blue-400 font-semibold">
            {summary?.totalDealsCount || 0} Signed Projects
          </div>
        </div>

        {/* Realized Cash */}
        <div className="bg-slate-900 border border-emerald-500/30 p-4 rounded-2xl space-y-1 bg-gradient-to-br from-slate-900 to-emerald-950/20">
          <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-400 flex items-center gap-1">
            <CheckCircle2 className="w-3 h-3" />
            Realized Cash
          </span>
          <div className="text-lg font-black text-emerald-400">
            {formatPKR(summary?.realizedCashPKR || 0)}
          </div>
          <div className="text-[10px] text-emerald-500/80 font-semibold">
            Bank Verified Raast
          </div>
        </div>

        {/* Outstanding AR */}
        <div className="bg-slate-900 border border-amber-500/30 p-4 rounded-2xl space-y-1">
          <span className="text-[10px] font-bold uppercase tracking-wider text-amber-400 flex items-center gap-1">
            <Clock className="w-3 h-3" />
            Accounts Receivable
          </span>
          <div className="text-lg font-black text-amber-400">
            {formatPKR(summary?.outstandingARPKR || 0)}
          </div>
          <div className="text-[10px] text-slate-400 font-semibold">
            Invoiced & Pending
          </div>
        </div>

        {/* Unbilled Backlog */}
        <div className="bg-slate-900 border border-slate-800 p-4 rounded-2xl space-y-1">
          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
            Unbilled Backlog
          </span>
          <div className="text-lg font-black text-slate-200">
            {formatPKR(summary?.unbilledBacklogPKR || 0)}
          </div>
          <div className="text-[10px] text-slate-500 font-semibold">
            Sprint Milestones
          </div>
        </div>

        {/* MRR Run-Rate */}
        <div className="bg-slate-900 border border-purple-500/30 p-4 rounded-2xl space-y-1">
          <span className="text-[10px] font-bold uppercase tracking-wider text-purple-400">
            Monthly Retainers (MRR)
          </span>
          <div className="text-lg font-black text-purple-400">
            {formatPKR(summary?.mrrPKR || 0)}
            <span className="text-[10px] text-slate-400 font-normal">/mo</span>
          </div>
          <div className="text-[10px] text-purple-300/80 font-semibold">
            ARR: {formatPKR(summary?.arrPKR || 0)}
          </div>
        </div>

        {/* Pass-Through Ad Spends */}
        <div className="bg-slate-900 border border-slate-800 p-4 rounded-2xl space-y-1">
          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
            Ad Media Pass-Through
          </span>
          <div className="text-lg font-black text-slate-300">
            {formatPKR(summary?.passThroughMediaBudgetPKR || 0)}
          </div>
          <div className="text-[10px] text-slate-500 font-semibold">
            Google / Meta Direct
          </div>
        </div>
      </div>

      {/* TAB 1: FINANCIAL OVERVIEW */}
      {activeTab === "overview" && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Realization Funnel & Net Revenue Breakdown (7 Cols) */}
            <div className="lg:col-span-7 bg-slate-900 p-6 rounded-3xl border border-slate-800 space-y-5">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-sm font-bold text-white uppercase tracking-wider">
                    Commercial Realization Waterfall
                  </h3>
                  <p className="text-xs text-slate-400">Contract value conversion into verified bank receipts</p>
                </div>
                <span className="text-xs font-mono font-bold text-emerald-400 bg-emerald-500/10 px-2.5 py-1 rounded-lg border border-emerald-500/20">
                  {summary?.totalDealsCount || 0} Deals Active
                </span>
              </div>

              <div className="space-y-4 pt-2">
                {/* Gross Contract */}
                <div className="space-y-1.5">
                  <div className="flex justify-between text-xs">
                    <span className="font-semibold text-slate-300">Total Agreed Contract Volume</span>
                    <span className="font-mono font-bold text-white">{formatPKR(summary?.grossContractValuePKR || 0)} (100%)</span>
                  </div>
                  <div className="w-full h-3 rounded-full bg-slate-800 overflow-hidden">
                    <div className="h-full rounded-full bg-blue-600" style={{ width: "100%" }} />
                  </div>
                </div>

                {/* Net Agency Revenue */}
                <div className="space-y-1.5">
                  <div className="flex justify-between text-xs">
                    <span className="font-semibold text-slate-300">Agency Net Production Revenue</span>
                    <span className="font-mono font-bold text-purple-400">
                      {formatPKR(summary?.netAgencyRevenuePKR || 0)}
                    </span>
                  </div>
                  <div className="w-full h-3 rounded-full bg-slate-800 overflow-hidden">
                    <div
                      className="h-full rounded-full bg-purple-600"
                      style={{
                        width: `${summary?.grossContractValuePKR ? Math.round((summary.netAgencyRevenuePKR / summary.grossContractValuePKR) * 100) : 0}%`,
                      }}
                    />
                  </div>
                </div>

                {/* Realized Cash */}
                <div className="space-y-1.5">
                  <div className="flex justify-between text-xs">
                    <span className="font-semibold text-slate-300">Bank Realized Cash (Paid Milestones)</span>
                    <span className="font-mono font-bold text-emerald-400">
                      {formatPKR(summary?.realizedCashPKR || 0)} ({summary?.cashRealizationRate || 0}%)
                    </span>
                  </div>
                  <div className="w-full h-3 rounded-full bg-slate-800 overflow-hidden">
                    <div
                      className="h-full rounded-full bg-emerald-500"
                      style={{ width: `${summary?.cashRealizationRate || 0}%` }}
                    />
                  </div>
                </div>

                {/* Accounts Receivable */}
                <div className="space-y-1.5">
                  <div className="flex justify-between text-xs">
                    <span className="font-semibold text-slate-300">Awaiting Client Wire (Invoiced AR)</span>
                    <span className="font-mono font-bold text-amber-400">
                      {formatPKR(summary?.outstandingARPKR || 0)}
                    </span>
                  </div>
                  <div className="w-full h-3 rounded-full bg-slate-800 overflow-hidden">
                    <div
                      className="h-full rounded-full bg-amber-500"
                      style={{
                        width: `${summary?.grossContractValuePKR ? Math.round((summary.outstandingARPKR / summary.grossContractValuePKR) * 100) : 0}%`,
                      }}
                    />
                  </div>
                </div>
              </div>

              <div className="p-3.5 rounded-2xl bg-slate-950 border border-slate-800 flex items-center justify-between text-xs">
                <span className="text-slate-400">Average Contract Size:</span>
                <span className="font-mono font-bold text-white">{formatPKR(summary?.averageDealValuePKR || 0)}</span>
              </div>
            </div>

            {/* Quick Audit & Health Checks (5 Cols) */}
            <div className="lg:col-span-5 bg-slate-900 p-6 rounded-3xl border border-slate-800 space-y-4 flex flex-col justify-between">
              <div>
                <h3 className="text-sm font-bold text-white uppercase tracking-wider">
                  Financial Health & Operational Risk
                </h3>
                <p className="text-xs text-slate-400">Audit trail compliance and risk indicators</p>

                <div className="space-y-3 pt-4 text-xs">
                  <div className="p-3 rounded-xl bg-slate-950 border border-slate-800 flex items-start gap-2.5">
                    <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                    <div>
                      <span className="font-bold text-white">Zero Debt / Zero Third-Party Liability</span>
                      <p className="text-[11px] text-slate-400 mt-0.5">
                        Client ad spends are paid prior to campaign launch, removing agency liquidity exposure.
                      </p>
                    </div>
                  </div>

                  <div className="p-3 rounded-xl bg-slate-950 border border-slate-800 flex items-start gap-2.5">
                    <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                    <div>
                      <span className="font-bold text-white">Verified Transaction Trail</span>
                      <p className="text-[11px] text-slate-400 mt-0.5">
                        100% of realized milestones carry verified HBL/Raast settlement reference IDs.
                      </p>
                    </div>
                  </div>

                  <div className="p-3 rounded-xl bg-slate-950 border border-slate-800 flex items-start gap-2.5">
                    <Sparkles className="w-4 h-4 text-purple-400 shrink-0 mt-0.5" />
                    <div>
                      <span className="font-bold text-white">Recurring Retainer Predictability</span>
                      <p className="text-[11px] text-slate-400 mt-0.5">
                        {formatPKR(summary?.mrrPKR || 0)} monthly base covers engineering server infrastructure and team overhead.
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              <div className="pt-4 border-t border-slate-800">
                <Link
                  href="/admin/projects"
                  className="w-full py-2.5 px-3 rounded-xl bg-slate-950 hover:bg-slate-800 text-slate-200 text-xs font-bold text-center border border-slate-800 transition-colors flex items-center justify-center gap-1.5"
                >
                  <Briefcase className="w-3.5 h-3.5" />
                  <span>Manage Delivery Sprints</span>
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: CASH FLOW LEDGER */}
      {activeTab === "cashflow" && (
        <div className="bg-slate-900 rounded-3xl border border-slate-800 overflow-hidden">
          <div className="p-6 border-b border-slate-800 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
            <div>
              <h3 className="text-sm font-bold text-white uppercase tracking-wider">
                Authoritative Commercial Milestone Ledger
              </h3>
              <p className="text-xs text-slate-400">
                Granular audit trail of received cash, outstanding invoices, and contractually scheduled milestones.
              </p>
            </div>
            <span className="text-xs font-mono text-emerald-400 font-bold bg-emerald-500/10 px-3 py-1.5 rounded-xl border border-emerald-500/20">
              {cashFlow.length} Total Milestones
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-950/80 text-slate-400 uppercase tracking-wider text-[10px] border-b border-slate-800">
                <tr>
                  <th className="py-3 px-4">Project Ref</th>
                  <th className="py-3 px-4">Client / Company</th>
                  <th className="py-3 px-4">Milestone Title</th>
                  <th className="py-3 px-4">Amount (PKR)</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4">Reference ID / Channel</th>
                  <th className="py-3 px-4">Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60 font-mono">
                {cashFlow.map((cf) => (
                  <tr key={cf.id} className="hover:bg-slate-800/40 transition-colors">
                    <td className="py-3.5 px-4 font-bold text-blue-400">{cf.projectNumber}</td>
                    <td className="py-3.5 px-4 font-sans font-semibold text-slate-200">
                      <div>{cf.companyName}</div>
                      <div className="text-[10px] text-slate-400 font-normal">{cf.clientName}</div>
                    </td>
                    <td className="py-3.5 px-4 font-sans text-slate-300 max-w-xs truncate">{cf.milestoneTitle}</td>
                    <td className="py-3.5 px-4 font-bold text-white">{formatPKR(cf.amountPKR)}</td>
                    <td className="py-3.5 px-4">
                      {cf.status === "realized" && (
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                          Paid & Verified
                        </span>
                      )}
                      {cf.status === "invoiced" && (
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-500/10 text-amber-400 border border-amber-500/20">
                          Invoiced / Awaiting
                        </span>
                      )}
                      {cf.status === "scheduled" && (
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-slate-800 text-slate-400 border border-slate-700">
                          Scheduled Backlog
                        </span>
                      )}
                    </td>
                    <td className="py-3.5 px-4 text-slate-400 text-[11px]">
                      {cf.paymentReference ? (
                        <span className="text-emerald-400 font-bold">{cf.paymentReference}</span>
                      ) : (
                        <span className="text-slate-500 font-sans">{cf.method}</span>
                      )}
                    </td>
                    <td className="py-3.5 px-4 text-slate-400 text-[11px]">
                      {new Date(cf.date).toLocaleDateString("en-PK", { month: "short", day: "numeric", year: "numeric" })}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 3: SECTOR DISTRIBUTION */}
      {activeTab === "sectors" && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {sectors.map((sec) => (
              <div key={sec.sector} className="bg-slate-900 border border-slate-800 p-5 rounded-3xl space-y-3">
                <div className="flex items-center justify-between">
                  <span className="w-3 h-3 rounded-full" style={{ backgroundColor: sec.colorHex }} />
                  <span className="text-xs font-mono font-bold text-slate-400">{sec.dealCount} Projects</span>
                </div>
                <div>
                  <h4 className="text-xs font-bold text-slate-300 uppercase tracking-wider">{sec.label}</h4>
                  <div className="text-xl font-black text-white mt-1">{formatPKR(sec.revenuePKR)}</div>
                </div>
                <div className="w-full h-2 rounded-full bg-slate-800 overflow-hidden">
                  <div className="h-full rounded-full" style={{ width: `${sec.percentage}%`, backgroundColor: sec.colorHex }} />
                </div>
                <div className="text-[11px] text-slate-400 flex justify-between">
                  <span>Share of Total:</span>
                  <span className="font-mono font-bold text-white">{sec.percentage}%</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 4: CLIENT LTV LEADERBOARD */}
      {activeTab === "ltv" && (
        <div className="bg-slate-900 rounded-3xl border border-slate-800 overflow-hidden">
          <div className="p-6 border-b border-slate-800 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
            <div>
              <h3 className="text-sm font-bold text-white uppercase tracking-wider">
                Enterprise Client Lifetime Value (LTV) Leaderboard
              </h3>
              <p className="text-xs text-slate-400">
                Categorization of key growth partners by contracted value, cash collected, and recurring retainers.
              </p>
            </div>
            <span className="text-xs font-mono text-emerald-400 font-bold bg-emerald-500/10 px-3 py-1.5 rounded-xl border border-emerald-500/20">
              {clientLTV.length} Accounts
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-950/80 text-slate-400 uppercase tracking-wider text-[10px] border-b border-slate-800">
                <tr>
                  <th className="py-3 px-4">Client / Company</th>
                  <th className="py-3 px-4">Sector Focus</th>
                  <th className="py-3 px-4">Account Tier</th>
                  <th className="py-3 px-4">Total Contracted</th>
                  <th className="py-3 px-4">Realized Paid</th>
                  <th className="py-3 px-4">Monthly Retainer</th>
                  <th className="py-3 px-4">Active Projects</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60 font-mono">
                {clientLTV.map((cl) => (
                  <tr key={cl.clientId} className="hover:bg-slate-800/40 transition-colors">
                    <td className="py-3.5 px-4 font-sans font-semibold text-slate-200">
                      <div className="text-sm font-bold text-white">{cl.companyName}</div>
                      <div className="text-[11px] text-slate-400">{cl.clientName}</div>
                    </td>
                    <td className="py-3.5 px-4 font-sans text-slate-300">{cl.category}</td>
                    <td className="py-3.5 px-4">
                      {cl.tier.includes("VIP") ? (
                        <span className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-purple-500/10 text-purple-400 border border-purple-500/20">
                          {cl.tier}
                        </span>
                      ) : cl.tier.includes("Growth") ? (
                        <span className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-blue-500/10 text-blue-400 border border-blue-500/20">
                          {cl.tier}
                        </span>
                      ) : (
                        <span className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-slate-800 text-slate-400 border border-slate-700">
                          {cl.tier}
                        </span>
                      )}
                    </td>
                    <td className="py-3.5 px-4 font-bold text-white">{formatPKR(cl.totalContractedPKR)}</td>
                    <td className="py-3.5 px-4 font-bold text-emerald-400">{formatPKR(cl.realizedPaidPKR)}</td>
                    <td className="py-3.5 px-4 text-purple-400 font-bold">
                      {cl.monthlyRetainerPKR > 0 ? `${formatPKR(cl.monthlyRetainerPKR)}/mo` : "None"}
                    </td>
                    <td className="py-3.5 px-4 text-center font-bold text-slate-300">{cl.activeProjectsCount}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 5: MULTI-QUARTER REVENUE FORECAST */}
      {activeTab === "forecast" && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {forecasts.map((f, i) => (
              <div key={f.periodLabel} className="bg-slate-900 border border-slate-800 p-6 rounded-3xl space-y-4">
                <div className="flex items-center justify-between">
                  <span className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-blue-500/10 text-blue-400 border border-blue-500/20">
                    Forecast #{i + 1}
                  </span>
                  <TrendingUp className="w-4 h-4 text-emerald-400" />
                </div>
                <div>
                  <h4 className="text-sm font-bold text-white">{f.periodLabel}</h4>
                  <div className="text-2xl font-black text-emerald-400 mt-2">
                    {formatPKR(f.projectedRevenuePKR)}
                  </div>
                  <span className="text-[11px] text-slate-400">Total Projected Gross Pipeline</span>
                </div>

                <div className="p-3 rounded-2xl bg-slate-950 border border-slate-800 space-y-2 text-xs">
                  <div className="flex justify-between">
                    <span className="text-slate-400">Realized to Date:</span>
                    <span className="font-mono font-bold text-white">{formatPKR(f.realizedRevenuePKR)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">Probability-Weighted:</span>
                    <span className="font-mono font-bold text-purple-400">
                      {formatPKR(f.pipelineProbabilityWeightedPKR)}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 6: OPERATIONAL CATALOG (PRESERVED) */}
      {activeTab === "catalog" && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Catalog Distribution (7 cols) */}
          <div className="lg:col-span-7 bg-slate-900 p-6 rounded-3xl border border-slate-800 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-sm font-bold text-white uppercase tracking-wider">
                  Ecosystem Catalog Distribution
                </h3>
                <p className="text-xs text-slate-400">Live products and listings available for buyers</p>
              </div>
              <span className="text-xs font-mono text-emerald-400 font-bold">158 Items</span>
            </div>

            <div className="space-y-4 pt-2">
              {catalogMetrics.map((cat) => {
                const Icon = cat.icon;
                return (
                  <div key={cat.name} className="space-y-1.5">
                    <div className="flex justify-between items-center text-xs">
                      <span className="font-semibold text-slate-200 flex items-center gap-2">
                        <Icon className="w-4 h-4" style={{ color: cat.color }} />
                        <span>{cat.name}</span>
                      </span>
                      <span className="font-mono text-slate-300 font-bold">
                        {cat.count} listings ({cat.percent}%)
                      </span>
                    </div>
                    <div className="w-full h-2 rounded-full bg-slate-800 overflow-hidden">
                      <div
                        className="h-full rounded-full"
                        style={{ width: `${cat.percent}%`, backgroundColor: cat.color }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="p-3 rounded-xl bg-slate-950 border border-slate-800 text-xs text-slate-400 flex items-center justify-between">
              <span>Price Display Policy:</span>
              <span className="font-bold text-emerald-400">Quotation on Request (Transparent)</span>
            </div>
          </div>

          {/* Lead Channels (5 cols) */}
          <div className="lg:col-span-5 bg-slate-900 p-6 rounded-3xl border border-slate-800 space-y-4 flex flex-col justify-between">
            <div>
              <h3 className="text-sm font-bold text-white uppercase tracking-wider">
                Customer Lead Channels
              </h3>
              <p className="text-xs text-slate-400">Where clients discover and contact WATECH</p>

              <div className="space-y-3.5 pt-4">
                {leadChannels.map((item) => (
                  <div key={item.channel} className="space-y-1">
                    <div className="flex justify-between text-xs">
                      <span className="font-medium text-slate-300">{item.channel}</span>
                      <span className="font-mono text-emerald-400 font-bold">{item.percent}%</span>
                    </div>
                    <div className="w-full h-2 rounded-full bg-slate-800 overflow-hidden">
                      <div
                        className="h-full rounded-full bg-emerald-500"
                        style={{ width: `${item.percent}%` }}
                      />
                    </div>
                    <span className="text-[10px] text-slate-500 block">{item.note}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="pt-4 border-t border-slate-800">
              <Link
                href="/admin/inquiries"
                className="w-full py-2.5 px-3 rounded-xl bg-slate-950 hover:bg-slate-800 text-slate-200 text-xs font-bold text-center border border-slate-800 transition-colors flex items-center justify-center gap-1.5"
              >
                <span>View Live Inquiries Stream</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
