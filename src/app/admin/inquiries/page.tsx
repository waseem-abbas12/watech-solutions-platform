"use client";

import React, { useState, useMemo, useEffect } from "react";
import {
  MessageSquare,
  Search,
  Filter,
  CheckCircle2,
  X,
  UserCheck,
  ArrowRight,
  ShoppingBag,
  Clock,
  Phone,
  Building2,
  Armchair,
  Cake,
  Download,
  Printer,
  CheckSquare,
  Square,
  Send,
  FileText,
  Check,
  Tag,
  ShieldCheck,
  AlertCircle,
  RefreshCw,
  Calendar,
  DollarSign,
  Percent,
} from "lucide-react";
import { INITIAL_INQUIRIES, InquiryItem } from "@/lib/firebase/admin-service";
import { formatDate } from "@/lib/utils/formatters";
import { exportToCSV, printOrExportPDF } from "@/lib/utils/export";
import { getLocalCachedLeads } from "@/lib/services/leads";
import { db } from "@/lib/firebase/client";
import { collection, getDocs } from "firebase/firestore";
import { OfferRecord, OfferStatus } from "@/types/offer-builder";

export default function AdminInquiriesAndQuotationsPage() {
  const [activeTab, setActiveTab] = useState<"quotations" | "inquiries">("quotations");

  // Inquiries State
  const [inquiries, setInquiries] = useState<InquiryItem[]>(INITIAL_INQUIRIES);

  // Offers & Quotations State
  const [offers, setOffers] = useState<OfferRecord[]>([]);
  const [isLoadingOffers, setIsLoadingOffers] = useState(true);
  const [selectedOffer, setSelectedOffer] = useState<OfferRecord | null>(null);
  const [isUpdatingOffer, setIsUpdatingOffer] = useState(false);
  const [offerUpdateSuccess, setOfferUpdateSuccess] = useState<string | null>(null);

  // Offer Edit Drawer Form State
  const [editStatus, setEditStatus] = useState<OfferStatus>("submitted");
  const [editAdmin, setEditAdmin] = useState<string>("Operations Admin");
  const [newStaffNote, setNewStaffNote] = useState<string>("");
  const [editValidityDate, setEditValidityDate] = useState<string>("");
  const [discountPercent, setDiscountPercent] = useState<number>(0);
  const [discountReason, setDiscountReason] = useState<string>("");

  // Printable Quotation Modal
  const [printableOffer, setPrintableOffer] = useState<OfferRecord | null>(null);

  // Sync inquiries from website submissions (Server API + local cache + Firestore)
  useEffect(() => {
    fetch("/api/inquiries")
      .then((r) => r.json())
      .then((data) => {
        if (data.success && Array.isArray(data.inquiries) && data.inquiries.length > 0) {
          setInquiries(data.inquiries);
        }
      })
      .catch(() => {});

    const cached = getLocalCachedLeads();
    if (cached.length > 0) {
      const mappedCached: InquiryItem[] = cached.map((l) => ({
        id: l.id,
        client: l.customerName,
        phone: l.phone,
        email: l.email || "N/A",
        category:
          l.category === "real_estate"
            ? "Property"
            : l.category === "furniture"
            ? "Furniture"
            : l.category === "events"
            ? "Event"
            : "Service",
        itemTitle: l.listingTitle || l.requiredService || "General Website Inquiry",
        message: l.notes || "Inquiry from website",
        status: "New",
        assignedTo: "Operations Admin",
        date: l.createdAt ? l.createdAt.substring(0, 10) : new Date().toISOString().substring(0, 10),
      }));

      setInquiries((prev) => {
        const existingIds = new Set(prev.map((i) => i.id));
        const newItems = mappedCached.filter((i) => !existingIds.has(i.id));
        return [...newItems, ...prev];
      });
    }

    if (db) {
      getDocs(collection(db, "inquiries"))
        .then((snapshot) => {
          if (!snapshot.empty) {
            const firestoreInquiries: InquiryItem[] = snapshot.docs.map((dDoc) => {
              const d = dDoc.data();
              return {
                id: dDoc.id,
                client: d.customerName || "Website Lead",
                phone: d.customerPhone || "N/A",
                email: d.customerEmail || "N/A",
                category:
                  d.category === "property"
                    ? "Property"
                    : d.category === "furniture"
                    ? "Furniture"
                    : d.category === "event"
                    ? "Event"
                    : "Service",
                itemTitle: d.serviceRequired || "Marketplace Inquiry",
                message: d.message || "",
                status: "New",
                assignedTo: "Operations Admin",
                date: new Date().toISOString().substring(0, 10),
              };
            });
            setInquiries((prev) => {
              const ids = new Set(firestoreInquiries.map((i) => i.id));
              return [...firestoreInquiries, ...prev.filter((i) => !ids.has(i.id))];
            });
          }
        })
        .catch(() => {});
    }
  }, []);

  // Sync Offers from Admin API
  const fetchOffers = () => {
    setIsLoadingOffers(true);
    fetch("/api/admin/offers")
      .then((r) => r.json())
      .then((data) => {
        if (data.success && Array.isArray(data.offers)) {
          setOffers(data.offers);
        }
      })
      .catch(() => {})
      .finally(() => setIsLoadingOffers(false));
  };

  useEffect(() => {
    fetchOffers();
  }, []);

  // When selecting an offer to inspect, sync local drawer form state
  const handleSelectOffer = (offer: OfferRecord) => {
    setSelectedOffer(offer);
    setEditStatus(offer.status || "submitted");
    setEditAdmin(offer.assignedAdmin || "Operations Admin");
    setEditValidityDate(offer.expiresAt ? offer.expiresAt.substring(0, 10) : "");
    setDiscountPercent(offer.adjustedPricing?.discountPercentage || 0);
    setDiscountReason(offer.adjustedPricing?.discountReason || "");
    setNewStaffNote("");
    setOfferUpdateSuccess(null);
  };

  // Save changes to offer
  const handleSaveOfferChanges = async () => {
    if (!selectedOffer) return;
    setIsUpdatingOffer(true);
    try {
      const payload: Record<string, unknown> = {
        offerId: selectedOffer.offerId,
        status: editStatus,
        assignedAdmin: editAdmin,
      };

      if (newStaffNote.trim()) {
        payload.newNote = newStaffNote.trim();
      }

      if (editValidityDate) {
        payload.expiresAt = new Date(editValidityDate).toISOString();
      }

      if (discountPercent > 0) {
        const baseSetup = selectedOffer.pricingSnapshot.oneTimeSetupTotal || 0;
        const discountAmt = Math.round((baseSetup * discountPercent) / 100);
        payload.adjustedPricing = {
          discountPercentage: discountPercent,
          discountAmount: discountAmt,
          discountReason: discountReason || "Operational approval discount",
          finalOneTimeSetup: Math.max(0, baseSetup - discountAmt),
          finalMonthlyRetainer: selectedOffer.pricingSnapshot.monthlyRetainerTotal,
        };
      }

      const res = await fetch("/api/admin/offers", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      if (data.success && data.offer) {
        const updated = data.offer as OfferRecord;
        setSelectedOffer(updated);
        setOffers((prev) => prev.map((o) => (o.offerId === updated.offerId ? updated : o)));
        setNewStaffNote("");
        setOfferUpdateSuccess("Offer details and status successfully updated!");
        setTimeout(() => setOfferUpdateSuccess(null), 3000);
      }
    } catch (err) {
      console.error("Failed to update offer:", err);
    } finally {
      setIsUpdatingOffer(false);
    }
  };

  // Search & Filters - Inquiries
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const [selectedStatus, setSelectedStatus] = useState<string>("all");
  const [selectedAdmin, setSelectedAdmin] = useState<string>("all");

  // Selection for Bulk Actions (Inquiries)
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [selectedInquiry, setSelectedInquiry] = useState<InquiryItem | null>(null);
  const [orderConvertSuccess, setOrderConvertSuccess] = useState<string | null>(null);

  // Search & Filters - Offers
  const [offerSearch, setOfferSearch] = useState("");
  const [offerStatusFilter, setOfferStatusFilter] = useState<string>("all");

  const adminAssignees = [
    "Operations Admin",
    "Growth Strategist",
    "Principal Architect",
    "Floor Manager",
    "Support Desk",
  ];

  // Filtered Inquiries
  const filteredInquiries = useMemo(() => {
    return inquiries.filter((inq) => {
      const matchesSearch =
        !searchQuery ||
        inq.client.toLowerCase().includes(searchQuery.toLowerCase()) ||
        inq.phone.includes(searchQuery) ||
        inq.itemTitle.toLowerCase().includes(searchQuery.toLowerCase()) ||
        inq.message.toLowerCase().includes(searchQuery.toLowerCase());

      const matchesCat =
        selectedCategory === "all" || inq.category.toLowerCase() === selectedCategory.toLowerCase();

      const matchesStatus =
        selectedStatus === "all" || inq.status.toLowerCase() === selectedStatus.toLowerCase();

      const matchesAdmin =
        selectedAdmin === "all" || inq.assignedTo.toLowerCase() === selectedAdmin.toLowerCase();

      return matchesSearch && matchesCat && matchesStatus && matchesAdmin;
    });
  }, [inquiries, searchQuery, selectedCategory, selectedStatus, selectedAdmin]);

  // Filtered Offers
  const filteredOffers = useMemo(() => {
    return offers.filter((o) => {
      const query = offerSearch.toLowerCase().trim();
      const matchesSearch =
        !query ||
        o.offerId.toLowerCase().includes(query) ||
        o.customer.fullName.toLowerCase().includes(query) ||
        o.customer.whatsappNumber.includes(query) ||
        o.businessProfile.businessName.toLowerCase().includes(query) ||
        o.items.some((i) => i.serviceName.toLowerCase().includes(query));

      const matchesStatus =
        offerStatusFilter === "all" || o.status.toLowerCase() === offerStatusFilter.toLowerCase();

      return matchesSearch && matchesStatus;
    });
  }, [offers, offerSearch, offerStatusFilter]);

  // Offers Pipeline Totals
  const offerStats = useMemo(() => {
    let totalSetup = 0;
    let totalRetainer = 0;
    let activeUnderReview = 0;
    let quotationsSent = 0;

    for (const o of offers) {
      totalSetup += o.pricingSnapshot.oneTimeSetupTotal || 0;
      totalRetainer += o.pricingSnapshot.monthlyRetainerTotal || 0;
      if (o.status === "under_review" || o.status === "scope_confirmed" || o.status === "submitted") {
        activeUnderReview++;
      }
      if (o.status === "quotation_sent") {
        quotationsSent++;
      }
    }

    return { totalSetup, totalRetainer, activeUnderReview, quotationsSent, totalCount: offers.length };
  }, [offers]);

  // Status badge styling helper
  const renderStatusBadge = (status: OfferStatus) => {
    const map: Record<OfferStatus, { bg: string; text: string; label: string }> = {
      draft: { bg: "bg-slate-800 text-slate-300 border-slate-700", text: "text-slate-300", label: "Draft" },
      submitted: { bg: "bg-blue-500/15 text-blue-400 border-blue-500/30 animate-pulse", text: "text-blue-400", label: "Submitted" },
      under_review: { bg: "bg-amber-500/15 text-amber-400 border-amber-500/30", text: "text-amber-400", label: "Under Review" },
      scope_confirmed: { bg: "bg-purple-500/15 text-purple-400 border-purple-500/30", text: "text-purple-400", label: "Scope Confirmed" },
      quotation_sent: { bg: "bg-cyan-500/15 text-cyan-400 border-cyan-500/30", text: "text-cyan-400", label: "Quotation Sent" },
      approved: { bg: "bg-emerald-500/15 text-emerald-400 border-emerald-500/30", text: "text-emerald-400", label: "Approved / Won" },
      payment: { bg: "bg-emerald-500/25 text-emerald-300 border-emerald-500/40", text: "text-emerald-300", label: "Payment Pending" },
      in_progress: { bg: "bg-indigo-500/15 text-indigo-400 border-indigo-500/30", text: "text-indigo-400", label: "In Sprint" },
      completed: { bg: "bg-teal-500/15 text-teal-400 border-teal-500/30", text: "text-teal-400", label: "Completed" },
      rejected: { bg: "bg-rose-500/15 text-rose-400 border-rose-500/30", text: "text-rose-400", label: "Closed / Lost" },
    };

    const cfg = map[status] || map.submitted;
    return (
      <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold border ${cfg.bg}`}>
        {cfg.label}
      </span>
    );
  };

  // Bulk Selection Handlers (Inquiries)
  const toggleSelectAll = () => {
    if (selectedIds.length === filteredInquiries.length) {
      setSelectedIds([]);
    } else {
      setSelectedIds(filteredInquiries.map((i) => i.id));
    }
  };

  const toggleSelectRow = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((i) => i !== id) : [...prev, id]
    );
  };

  const handleBulkStatusChange = (newStatus: "New" | "Contacted" | "Viewed" | "Closed" | "Converted") => {
    if (!selectedIds.length) return;
    setInquiries((prev) =>
      prev.map((inq) =>
        selectedIds.includes(inq.id) ? { ...inq, status: newStatus } : inq
      )
    );
    setSelectedIds([]);
  };

  const updateSingleStatus = (id: string, newStatus: "New" | "Contacted" | "Viewed" | "Closed" | "Converted") => {
    setInquiries((prev) =>
      prev.map((i) => (i.id === id ? { ...i, status: newStatus } : i))
    );
    if (selectedInquiry && selectedInquiry.id === id) {
      setSelectedInquiry({ ...selectedInquiry, status: newStatus });
    }
  };

  const assignSingleAdmin = (id: string, adminName: string) => {
    setInquiries((prev) =>
      prev.map((i) => (i.id === id ? { ...i, assignedTo: adminName } : i))
    );
    if (selectedInquiry && selectedInquiry.id === id) {
      setSelectedInquiry({ ...selectedInquiry, assignedTo: adminName });
    }
  };

  const handleConvertToOrder = (inq: InquiryItem) => {
    updateSingleStatus(inq.id, "Converted");
    setOrderConvertSuccess(
      `Inquiry #${inq.id} (${inq.client}) successfully converted to deal pipeline. Order drafting ready.`
    );
    setTimeout(() => {
      setOrderConvertSuccess(null);
      setSelectedInquiry(null);
    }, 2000);
  };

  const handleExportCSV = () => {
    if (activeTab === "quotations") {
      exportToCSV(
        "watech_custom_offers_quotations",
        filteredOffers.map((o) => ({
          offerId: o.offerId,
          client: o.customer.fullName,
          phone: o.customer.whatsappNumber,
          business: o.businessProfile.businessName,
          sector: o.businessProfile.industrySector,
          servicesCount: o.items.length,
          setupFeePKR: o.pricingSnapshot.oneTimeSetupTotal,
          monthlyRetainerPKR: o.pricingSnapshot.monthlyRetainerTotal,
          adBudgetEstimatedPKR: o.pricingSnapshot.thirdPartyExpenses.estimatedMediaAdSpend,
          status: o.status,
          date: o.createdAt.substring(0, 10),
        }))
      );
    } else {
      exportToCSV(
        "watech_inquiries_desk",
        filteredInquiries.map((i) => ({
          id: i.id,
          client: i.client,
          phone: i.phone,
          email: i.email,
          category: i.category,
          itemTitle: i.itemTitle,
          message: i.message,
          status: i.status,
          assignedTo: i.assignedTo,
          date: i.date,
        }))
      );
    }
  };

  return (
    <div className="space-y-6">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold uppercase tracking-widest text-blue-500 font-mono">
              Centralized Revenue & Operations Desk
            </span>
            <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-blue-500/10 text-blue-400 border border-blue-500/20">
              {activeTab === "quotations" ? `${offers.length} Custom Offers` : `${inquiries.length} Inbound Inquiries`}
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-black text-white tracking-tight mt-1">
            Quotations & Lead Operations Desk
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Manage custom client offers, quotation lifecycle, diagnostic audits, and sector inquiries in real time.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {activeTab === "quotations" && (
            <button
              onClick={fetchOffers}
              className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-900 border border-slate-800 hover:border-slate-700 text-slate-300 text-xs font-semibold transition-colors cursor-pointer"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isLoadingOffers ? "animate-spin" : ""}`} />
              <span>Refresh</span>
            </button>
          )}
          <button
            onClick={handleExportCSV}
            className="flex items-center gap-2 px-3 py-2 rounded-xl bg-slate-900 border border-slate-800 hover:border-slate-700 text-slate-300 text-xs font-semibold transition-colors cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Export CSV</span>
          </button>
          <button
            onClick={() => printOrExportPDF(activeTab === "quotations" ? "Watech Quotations Report" : "Watech Inquiries Report")}
            className="flex items-center gap-2 px-3 py-2 rounded-xl bg-slate-900 border border-slate-800 hover:border-slate-700 text-slate-300 text-xs font-semibold transition-colors cursor-pointer"
          >
            <Printer className="w-3.5 h-3.5" />
            <span>Print View</span>
          </button>
        </div>
      </div>

      {/* Primary Tab Switcher */}
      <div className="flex items-center gap-2 border-b border-slate-800/80 pb-3">
        <button
          onClick={() => setActiveTab("quotations")}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl font-bold text-xs transition-all cursor-pointer ${
            activeTab === "quotations"
              ? "bg-blue-600 text-white shadow-lg shadow-blue-600/25"
              : "bg-slate-900/60 text-slate-400 hover:text-white hover:bg-slate-800"
          }`}
        >
          <FileText className="w-4 h-4" />
          <span>Customer Quotations & Custom Offers</span>
          <span className="ml-1.5 px-1.5 py-0.5 rounded-full text-[10px] bg-black/20 text-white">
            {offers.length}
          </span>
        </button>

        <button
          onClick={() => setActiveTab("inquiries")}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl font-bold text-xs transition-all cursor-pointer ${
            activeTab === "inquiries"
              ? "bg-blue-600 text-white shadow-lg shadow-blue-600/25"
              : "bg-slate-900/60 text-slate-400 hover:text-white hover:bg-slate-800"
          }`}
        >
          <MessageSquare className="w-4 h-4" />
          <span>Sector Inquiries (Real Estate, Furniture, Events)</span>
          <span className="ml-1.5 px-1.5 py-0.5 rounded-full text-[10px] bg-black/20 text-white">
            {inquiries.length}
          </span>
        </button>
      </div>

      {/* ======================================================== */}
      {/* TAB 1: CUSTOM OFFERS & QUOTATIONS OPERATIONS DESK        */}
      {/* ======================================================== */}
      {activeTab === "quotations" && (
        <div className="space-y-6">
          {/* Revenue & Pipeline Metric Cards */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            <div className="bg-slate-900 border border-slate-800 p-4 rounded-2xl">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                Total Submitted Offers
              </span>
              <div className="text-2xl font-black text-white mt-1">{offerStats.totalCount}</div>
              <span className="text-[11px] text-blue-400 font-semibold mt-0.5 block">
                Custom proposals created
              </span>
            </div>

            <div className="bg-slate-900 border border-slate-800 p-4 rounded-2xl">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                In Review / Scope Confirmed
              </span>
              <div className="text-2xl font-black text-amber-400 mt-1">{offerStats.activeUnderReview}</div>
              <span className="text-[11px] text-slate-400 font-semibold mt-0.5 block">
                Pending formal proposal
              </span>
            </div>

            <div className="bg-slate-900 border border-slate-800 p-4 rounded-2xl">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                Pipeline Setup Value
              </span>
              <div className="text-2xl font-black text-emerald-400 mt-1">
                PKR {offerStats.totalSetup.toLocaleString()}
              </div>
              <span className="text-[11px] text-slate-400 font-semibold mt-0.5 block">
                Authoritative one-time fees
              </span>
            </div>

            <div className="bg-slate-900 border border-slate-800 p-4 rounded-2xl">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                Pipeline Monthly Retainer
              </span>
              <div className="text-2xl font-black text-cyan-400 mt-1">
                PKR {offerStats.totalRetainer.toLocaleString()}/mo
              </div>
              <span className="text-[11px] text-slate-400 font-semibold mt-0.5 block">
                Recurring revenue potential
              </span>
            </div>
          </div>

          {/* Workflow Guide Banner */}
          <div className="bg-slate-900/90 border border-blue-500/20 p-5 rounded-2xl space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="p-1 rounded-md bg-blue-500/20 text-blue-400">
                  <ShieldCheck className="w-4 h-4" />
                </span>
                <h3 className="text-xs font-bold uppercase tracking-wider text-white">
                  WATECH Quotation Lifecycle Workflow:
                </h3>
              </div>
              <span className="text-[10px] text-emerald-400 font-bold bg-emerald-500/10 px-2.5 py-0.5 rounded-full border border-emerald-500/20">
                Authoritative Server-Enforced Pricing
              </span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 text-xs text-slate-400">
              <div className="p-3 rounded-xl bg-slate-950 border border-slate-800/80 space-y-1">
                <span className="font-bold text-slate-200">1. Client Intake:</span>
                <p className="text-[11px] leading-relaxed">
                  Offer Builder ya Diagnostic submission aate hi pricing snapshot server-authoritative hash ke sath lock ho jati hai.
                </p>
              </div>
              <div className="p-3 rounded-xl bg-slate-950 border border-slate-800/80 space-y-1">
                <span className="font-bold text-slate-200">2. Review & Scope:</span>
                <p className="text-[11px] leading-relaxed">
                  Admin client requirements, dependencies, aur marketing budget check karta hai aur status ko &quot;Scope Confirmed&quot; karta hai.
                </p>
              </div>
              <div className="p-3 rounded-xl bg-slate-950 border border-slate-800/80 space-y-1">
                <span className="font-bold text-slate-200">3. Official Quotation:</span>
                <p className="text-[11px] leading-relaxed">
                  Discounts apply karein, validity extend karein, aur formal printable quotation generate kar ke direct WhatsApp par deliver karein.
                </p>
              </div>
              <div className="p-3 rounded-xl bg-slate-950 border border-slate-800/80 space-y-1">
                <span className="font-bold text-slate-200">4. Sprint Kickoff:</span>
                <p className="text-[11px] leading-relaxed">
                  Approval aur payment milestone receive hone par project &quot;In Progress&quot; sprint execution mein move ho jata hai.
                </p>
              </div>
            </div>
          </div>

          {/* Filter & Search Bar */}
          <div className="bg-slate-900 border border-slate-800 p-4 rounded-2xl flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Search by Offer ID (e.g. WTC-...), client name, business, phone, or service..."
                value={offerSearch}
                onChange={(e) => setOfferSearch(e.target.value)}
                className="w-full pl-10 pr-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-blue-500"
              />
            </div>

            <div className="w-full sm:w-64">
              <select
                value={offerStatusFilter}
                onChange={(e) => setOfferStatusFilter(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-xs text-white focus:outline-none focus:border-blue-500"
              >
                <option value="all">All Statuses ({offers.length})</option>
                <option value="submitted">Submitted</option>
                <option value="under_review">Under Review</option>
                <option value="scope_confirmed">Scope Confirmed</option>
                <option value="quotation_sent">Quotation Sent</option>
                <option value="approved">Approved</option>
                <option value="payment">Payment</option>
                <option value="in_progress">In Progress</option>
                <option value="completed">Completed</option>
                <option value="rejected">Closed / Rejected</option>
              </select>
            </div>
          </div>

          {/* Offers Table */}
          <div className="bg-slate-900 border border-slate-800 rounded-3xl overflow-hidden shadow-xl">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-950/80 text-slate-400 border-b border-slate-800 uppercase text-[10px] font-bold tracking-wider">
                  <tr>
                    <th className="p-4">Offer ID & Date</th>
                    <th className="p-4">Client & Business Profile</th>
                    <th className="p-4">Selected Services</th>
                    <th className="p-4">One-Time Setup</th>
                    <th className="p-4">Monthly Retainer</th>
                    <th className="p-4">Ad Spend Pass-Through</th>
                    <th className="p-4">Workflow Status</th>
                    <th className="p-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60">
                  {isLoadingOffers ? (
                    <tr>
                      <td colSpan={8} className="p-8 text-center text-slate-500 text-xs">
                        <RefreshCw className="w-5 h-5 animate-spin mx-auto mb-2 text-blue-500" />
                        Loading custom offers from authoritative ledger...
                      </td>
                    </tr>
                  ) : filteredOffers.length > 0 ? (
                    filteredOffers.map((offer) => {
                      const cleanPhone = offer.customer.whatsappNumber.replace(/[^0-9]/g, "");
                      return (
                        <tr
                          key={offer.offerId}
                          className="hover:bg-slate-800/40 transition-colors"
                        >
                          <td className="p-4">
                            <span className="font-mono font-bold text-blue-400 text-xs">
                              {offer.offerId}
                            </span>
                            <div className="text-[10px] text-slate-500 mt-0.5">
                              {offer.createdAt ? offer.createdAt.substring(0, 10) : "N/A"}
                            </div>
                            <span className="inline-block mt-1 text-[9px] px-1.5 py-0.5 rounded bg-slate-800 text-slate-400 font-mono">
                              {offer.submissionSource === "guided_diagnostic" ? "Diagnostic Audit" : "Offer Builder"}
                            </span>
                          </td>

                          <td className="p-4">
                            <div className="font-bold text-white text-sm">
                              {offer.customer.fullName}
                            </div>
                            <div className="text-slate-300 font-medium text-xs mt-0.5">
                              {offer.businessProfile.businessName}
                            </div>
                            <div className="flex items-center gap-2 mt-1">
                              <span className="text-[10px] text-slate-400 font-mono">
                                {offer.customer.whatsappNumber}
                              </span>
                              <a
                                href={`https://wa.me/${cleanPhone}?text=Assalam-o-Alaikum%20${encodeURIComponent(offer.customer.fullName)},%20WATECH%20Solutions%20team%20contacting%20regarding%20your%20custom%20proposal%20${offer.offerId}.`}
                                target="_blank"
                                rel="noreferrer"
                                className="text-emerald-400 hover:text-emerald-300 text-[10px] font-bold flex items-center gap-0.5"
                                title="Open WhatsApp Chat"
                              >
                                <Send className="w-2.5 h-2.5" />
                                <span>WhatsApp</span>
                              </a>
                            </div>
                          </td>

                          <td className="p-4 max-w-[200px]">
                            <div className="font-semibold text-slate-200 truncate">
                              {offer.items.map((i) => i.serviceName).join(", ") || "Custom Consultation"}
                            </div>
                            <span className="text-[10px] text-slate-400">
                              {offer.items.length} {offer.items.length === 1 ? "service" : "services"} configured
                            </span>
                          </td>

                          <td className="p-4 font-bold text-white font-mono">
                            {offer.pricingSnapshot.requiresDiscoveryQuote ? (
                              <span className="text-amber-400 text-[11px]">Quote Req.</span>
                            ) : (
                              `PKR ${(offer.pricingSnapshot.oneTimeSetupTotal || 0).toLocaleString()}`
                            )}
                          </td>

                          <td className="p-4 font-bold text-white font-mono">
                            {offer.pricingSnapshot.monthlyRetainerTotal > 0 ? (
                              `PKR ${offer.pricingSnapshot.monthlyRetainerTotal.toLocaleString()}/mo`
                            ) : (
                              <span className="text-slate-500 font-normal">None</span>
                            )}
                          </td>

                          <td className="p-4 text-xs font-mono text-slate-400">
                            {offer.pricingSnapshot.thirdPartyExpenses.estimatedMediaAdSpend > 0 ? (
                              <div>
                                <span className="text-slate-300">
                                  PKR {offer.pricingSnapshot.thirdPartyExpenses.estimatedMediaAdSpend.toLocaleString()}
                                </span>
                                <span className="block text-[9px] text-amber-500 font-sans font-semibold">
                                  Direct Pass-Through
                                </span>
                              </div>
                            ) : (
                              <span className="text-slate-500">None</span>
                            )}
                          </td>

                          <td className="p-4">
                            {renderStatusBadge(offer.status)}
                            {offer.assignedAdmin && (
                              <div className="text-[10px] text-slate-400 mt-1 flex items-center gap-1">
                                <UserCheck className="w-3 h-3 text-slate-500" />
                                <span>{offer.assignedAdmin}</span>
                              </div>
                            )}
                          </td>

                          <td className="p-4 text-right space-y-1">
                            <button
                              onClick={() => handleSelectOffer(offer)}
                              className="px-3 py-1.5 rounded-xl bg-blue-600/20 text-blue-300 hover:bg-blue-600/30 border border-blue-500/30 font-bold text-xs transition-colors cursor-pointer w-full"
                            >
                              Inspect & Manage
                            </button>
                            <button
                              onClick={() => setPrintableOffer(offer)}
                              className="px-3 py-1 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-[11px] font-semibold transition-colors cursor-pointer w-full flex items-center justify-center gap-1"
                            >
                              <Printer className="w-3 h-3" />
                              <span>Print Quotation</span>
                            </button>
                          </td>
                        </tr>
                      );
                    })
                  ) : (
                    <tr>
                      <td colSpan={8} className="p-8 text-center text-slate-500 text-xs">
                        No custom offers found matching search criteria.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* ======================================================== */}
      {/* TAB 2: SECTOR INQUIRIES DESK                             */}
      {/* ======================================================== */}
      {activeTab === "inquiries" && (
        <div className="space-y-6">
          {/* Feature Guide */}
          <div className="bg-slate-900/90 border border-cyan-500/20 p-5 rounded-2xl space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="p-1 rounded-md bg-cyan-500/20 text-cyan-400">
                  <MessageSquare className="w-4 h-4" />
                </span>
                <h3 className="text-xs font-bold uppercase tracking-wider text-white">
                  Marketplace Inquiries Intake Stream:
                </h3>
              </div>
              <span className="text-[10px] text-emerald-400 font-bold bg-emerald-500/10 px-2 py-0.5 rounded-full border border-emerald-500/20">
                Live Lead Ingestion
              </span>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs text-slate-400">
              <div className="p-3 rounded-xl bg-slate-950 border border-slate-800/80 space-y-1">
                <span className="font-bold text-slate-200">1. Automatic Capture:</span>
                <p className="text-[11px] leading-relaxed">
                  Real Estate plots, Furniture catalogue, aur Event inquiries website forms se direct yahan log ho rahi hain.
                </p>
              </div>
              <div className="p-3 rounded-xl bg-slate-950 border border-slate-800/80 space-y-1">
                <span className="font-bold text-slate-200">2. Status Follow-up:</span>
                <p className="text-[11px] leading-relaxed">
                  Lead ko &quot;Contacted&quot; mark karein aur direct WhatsApp message bhej kar requirements confirm karein.
                </p>
              </div>
              <div className="p-3 rounded-xl bg-slate-950 border border-slate-800/80 space-y-1">
                <span className="font-bold text-slate-200">3. Convert to Deal:</span>
                <p className="text-[11px] leading-relaxed">
                  &quot;Convert to Order&quot; click kar ke inquiry ko CRM pipeline aur billing invoice mein transfer karein.
                </p>
              </div>
            </div>
          </div>

          {/* Filters Bar */}
          <div className="bg-slate-900 border border-slate-800 p-4 rounded-2xl space-y-3">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              <div className="relative">
                <Search className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  placeholder="Search client, phone, item title, message..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-10 pr-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-blue-500"
                />
              </div>

              <div>
                <select
                  value={selectedCategory}
                  onChange={(e) => setSelectedCategory(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-xs text-white focus:outline-none focus:border-blue-500"
                >
                  <option value="all">All Sectors</option>
                  <option value="property">Real Estate</option>
                  <option value="furniture">Furniture</option>
                  <option value="event">Events</option>
                  <option value="service">Digital Services</option>
                </select>
              </div>

              <div>
                <select
                  value={selectedStatus}
                  onChange={(e) => setSelectedStatus(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-xs text-white focus:outline-none focus:border-blue-500"
                >
                  <option value="all">All Statuses</option>
                  <option value="new">New</option>
                  <option value="contacted">Contacted</option>
                  <option value="viewed">Viewed</option>
                  <option value="converted">Converted</option>
                  <option value="closed">Closed</option>
                </select>
              </div>

              <div>
                <select
                  value={selectedAdmin}
                  onChange={(e) => setSelectedAdmin(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-xs text-white focus:outline-none focus:border-blue-500"
                >
                  <option value="all">All Assigned Admins</option>
                  {adminAssignees.map((a) => (
                    <option key={a} value={a}>
                      {a}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Bulk Actions */}
            {selectedIds.length > 0 && (
              <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-slate-800/80 text-xs">
                <div className="flex items-center gap-2 text-blue-400 font-bold">
                  <CheckSquare className="w-4 h-4" />
                  <span>{selectedIds.length} inquiries selected</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-slate-400 text-[11px]">Set Status:</span>
                  <button
                    onClick={() => handleBulkStatusChange("Contacted")}
                    className="px-2.5 py-1 rounded-lg bg-blue-600/20 text-blue-400 border border-blue-500/30 hover:bg-blue-600/30 font-semibold cursor-pointer"
                  >
                    Mark Contacted
                  </button>
                  <button
                    onClick={() => handleBulkStatusChange("Closed")}
                    className="px-2.5 py-1 rounded-lg bg-slate-800 text-slate-400 border border-slate-700 hover:bg-slate-700 font-semibold cursor-pointer"
                  >
                    Close Selected
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Inquiries Table */}
          <div className="bg-slate-900 border border-slate-800 rounded-3xl overflow-hidden shadow-xl">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-950/80 text-slate-400 border-b border-slate-800 uppercase text-[10px] font-bold tracking-wider">
                  <tr>
                    <th className="p-4 w-10 text-center">
                      <button
                        onClick={toggleSelectAll}
                        className="text-slate-400 hover:text-white cursor-pointer"
                      >
                        {selectedIds.length === filteredInquiries.length &&
                        filteredInquiries.length > 0 ? (
                          <CheckSquare className="w-4 h-4 text-blue-400" />
                        ) : (
                          <Square className="w-4 h-4" />
                        )}
                      </button>
                    </th>
                    <th className="p-4">Inquiry ID & Client</th>
                    <th className="p-4">Sector Category</th>
                    <th className="p-4">Item of Interest</th>
                    <th className="p-4">Customer Message</th>
                    <th className="p-4">Assigned Moderator</th>
                    <th className="p-4">Status</th>
                    <th className="p-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60">
                  {filteredInquiries.length > 0 ? (
                    filteredInquiries.map((inq) => {
                      const isSelected = selectedIds.includes(inq.id);
                      return (
                        <tr
                          key={inq.id}
                          className={`hover:bg-slate-800/40 transition-colors ${
                            inq.status === "New" ? "bg-blue-950/20" : ""
                          } ${isSelected ? "bg-blue-600/10" : ""}`}
                        >
                          <td className="p-4 text-center">
                            <button
                              onClick={() => toggleSelectRow(inq.id)}
                              className="text-slate-400 hover:text-white cursor-pointer"
                            >
                              {isSelected ? (
                                <CheckSquare className="w-4 h-4 text-blue-400" />
                              ) : (
                                <Square className="w-4 h-4" />
                              )}
                            </button>
                          </td>
                          <td className="p-4">
                            <div className="font-bold text-white text-sm hover:text-blue-400 transition-colors">
                              {inq.client}
                            </div>
                            <div className="text-[10px] text-slate-400 font-mono">{inq.phone}</div>
                            <div className="text-[10px] text-slate-500">{inq.date}</div>
                          </td>
                          <td className="p-4">
                            <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-blue-600/15 text-blue-400 border border-blue-500/30">
                              {inq.category}
                            </span>
                          </td>
                          <td className="p-4 font-semibold text-slate-200 truncate max-w-[180px]">
                            {inq.itemTitle}
                          </td>
                          <td className="p-4 text-slate-400 truncate max-w-[240px]">
                            {inq.message}
                          </td>
                          <td className="p-4 text-slate-300 font-medium">
                            {inq.assignedTo}
                          </td>
                          <td className="p-4">
                            <span
                              className={`px-2.5 py-1 rounded-full text-[10px] font-bold border ${
                                inq.status === "New"
                                  ? "bg-blue-500/15 text-blue-400 border-blue-500/30 animate-pulse"
                                  : inq.status === "Contacted"
                                  ? "bg-amber-500/15 text-amber-400 border-amber-500/30"
                                  : inq.status === "Converted"
                                  ? "bg-emerald-500/15 text-emerald-400 border-emerald-500/30"
                                  : "bg-slate-800 text-slate-400 border-slate-700"
                              }`}
                            >
                              {inq.status}
                            </span>
                          </td>
                          <td className="p-4 text-right">
                            <button
                              onClick={() => setSelectedInquiry(inq)}
                              className="px-3 py-1.5 rounded-xl bg-blue-600/20 text-blue-300 hover:bg-blue-600/30 border border-blue-500/30 font-bold transition-colors cursor-pointer"
                            >
                              Manage Inquiry
                            </button>
                          </td>
                        </tr>
                      );
                    })
                  ) : (
                    <tr>
                      <td colSpan={8} className="p-8 text-center text-slate-500 text-xs">
                        No inquiries found matching criteria.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* ======================================================== */}
      {/* DETAILED OFFER INSPECTION & QUOTATION MANAGEMENT DRAWER  */}
      {/* ======================================================== */}
      {selectedOffer && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 max-w-3xl w-full max-h-[92vh] overflow-y-auto shadow-2xl space-y-6">
            {/* Drawer Header */}
            <div className="flex items-start justify-between border-b border-slate-800 pb-4">
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-[11px] font-mono font-bold text-blue-400 uppercase tracking-widest">
                    Proposal Reference #{selectedOffer.offerId}
                  </span>
                  {renderStatusBadge(selectedOffer.status)}
                </div>
                <h3 className="text-xl font-black text-white mt-1">
                  {selectedOffer.businessProfile.businessName}
                </h3>
                <p className="text-xs text-slate-400">
                  Primary Contact: <span className="text-slate-200 font-semibold">{selectedOffer.customer.fullName}</span> ({selectedOffer.customer.city})
                </p>
              </div>
              <button
                onClick={() => setSelectedOffer(null)}
                className="text-slate-400 hover:text-white p-1 rounded-xl bg-slate-800 hover:bg-slate-700 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {offerUpdateSuccess && (
              <div className="bg-emerald-950/40 border border-emerald-500/40 p-3 rounded-2xl text-xs text-emerald-300 flex items-center gap-2 animate-in fade-in">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>{offerUpdateSuccess}</span>
              </div>
            )}

            {/* Quick Contact & WhatsApp Launcher */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div className="bg-slate-950 p-4 rounded-2xl border border-slate-800 space-y-2">
                <span className="text-[10px] text-slate-500 font-bold uppercase tracking-wider block">
                  Customer Contact & Location
                </span>
                <div className="font-mono text-white font-bold text-sm">
                  {selectedOffer.customer.whatsappNumber}
                </div>
                <div className="text-slate-400 truncate">
                  {selectedOffer.customer.email || "No email provided"}
                </div>
                <a
                  href={`https://wa.me/${selectedOffer.customer.whatsappNumber.replace(/[^0-9]/g, "")}?text=Assalam-o-Alaikum%20${encodeURIComponent(selectedOffer.customer.fullName)},%20WATECH%20Solutions%20executive%20here%20regarding%20your%20custom%20quotation%20${selectedOffer.offerId}.`}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-600/20 text-emerald-400 border border-emerald-500/30 hover:bg-emerald-600/30 font-bold text-xs transition-colors"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>Launch Direct WhatsApp Chat ↗</span>
                </a>
              </div>

              <div className="bg-slate-950 p-4 rounded-2xl border border-slate-800 space-y-1">
                <span className="text-[10px] text-slate-500 font-bold uppercase tracking-wider block">
                  Business Diagnostic Profile
                </span>
                <div className="text-blue-400 font-bold text-xs uppercase">
                  Sector: {selectedOffer.businessProfile.industrySector}
                </div>
                <div className="text-slate-300 text-xs">
                  Maturity: <span className="font-semibold text-white capitalize">{selectedOffer.businessProfile.operationalMaturity}</span>
                </div>
                <div className="text-slate-400 text-[11px]">
                  Budget Comfort: <span className="text-slate-200 font-mono">{selectedOffer.businessProfile.monthlyMarketingBudgetComfort}</span>
                </div>
                {selectedOffer.businessProfile.primaryPainPoint && (
                  <div className="text-[11px] text-amber-400/90 italic pt-1">
                    &quot;{selectedOffer.businessProfile.primaryPainPoint}&quot;
                  </div>
                )}
              </div>
            </div>

            {/* Configured Line Items & Scope */}
            <div className="bg-slate-950 p-4 rounded-2xl border border-slate-800 space-y-3 text-xs">
              <div className="flex items-center justify-between">
                <span className="text-[10px] text-slate-500 font-bold uppercase tracking-wider">
                  Configured Services & Deliverable Scope
                </span>
                <span className="text-[10px] font-mono text-blue-400">
                  {selectedOffer.items.length} Modules Included
                </span>
              </div>

              <div className="space-y-2">
                {selectedOffer.items.map((item, idx) => (
                  <div
                    key={idx}
                    className="p-3 rounded-xl bg-slate-900 border border-slate-800/80 flex flex-col sm:flex-row sm:flex-row sm:items-center justify-between gap-2"
                  >
                    <div>
                      <div className="font-bold text-white text-xs">{item.serviceName}</div>
                      <div className="text-[11px] text-slate-400">
                        Tier: <span className="text-slate-300">{item.optionName}</span> (Qty: {item.quantity})
                      </div>
                      {item.selectedAddOns && item.selectedAddOns.length > 0 && (
                        <div className="text-[10px] text-cyan-400 mt-1">
                          + Add-ons: {item.selectedAddOns.join(", ")}
                        </div>
                      )}
                    </div>

                    <div className="text-right sm:shrink-0 font-mono text-xs">
                      {item.isCustomQuote ? (
                        <span className="text-amber-400 text-[11px]">Custom Quote</span>
                      ) : (
                        <div>
                          {item.totalOneTime !== null && item.totalOneTime > 0 && (
                            <div className="text-white font-bold">
                              PKR {item.totalOneTime.toLocaleString()} <span className="text-[10px] text-slate-400 font-normal">setup</span>
                            </div>
                          )}
                          {item.totalMonthly !== null && item.totalMonthly > 0 && (
                            <div className="text-cyan-400 font-bold">
                              PKR {item.totalMonthly.toLocaleString()} <span className="text-[10px] text-slate-400 font-normal">/mo</span>
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Financial Presentation (3-Bucket Pricing) */}
            <div className="bg-slate-950 p-4 rounded-2xl border border-slate-800 space-y-3">
              <span className="text-[10px] text-slate-500 font-bold uppercase tracking-wider block">
                3-Bucket Commercial Breakdown
              </span>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                <div className="p-3 rounded-xl bg-slate-900 border border-slate-800">
                  <span className="text-slate-400 text-[10px] uppercase font-bold block">1. One-Time Setup</span>
                  <div className="text-lg font-black text-white mt-1 font-mono">
                    PKR {(selectedOffer.pricingSnapshot.oneTimeSetupTotal || 0).toLocaleString()}
                  </div>
                  <span className="text-[10px] text-slate-500 block">Milestone billed</span>
                </div>

                <div className="p-3 rounded-xl bg-slate-900 border border-slate-800">
                  <span className="text-slate-400 text-[10px] uppercase font-bold block">2. Monthly Retainer</span>
                  <div className="text-lg font-black text-cyan-400 mt-1 font-mono">
                    PKR {(selectedOffer.pricingSnapshot.monthlyRetainerTotal || 0).toLocaleString()}
                  </div>
                  <span className="text-[10px] text-slate-500 block">Per month recurring</span>
                </div>

                <div className="p-3 rounded-xl bg-slate-900 border border-amber-500/20 bg-amber-500/5">
                  <span className="text-amber-400 text-[10px] uppercase font-bold block">3. Pass-Through Ad Spend</span>
                  <div className="text-lg font-black text-amber-300 mt-1 font-mono">
                    PKR {(selectedOffer.pricingSnapshot.thirdPartyExpenses.estimatedMediaAdSpend || 0).toLocaleString()}
                  </div>
                  <span className="text-[9px] text-amber-400/80 block font-semibold">
                    Direct Meta/Google bill (0% agency markup)
                  </span>
                </div>
              </div>
            </div>

            {/* Operational Management Controls Form */}
            <div className="bg-slate-950 p-5 rounded-2xl border border-slate-800 space-y-4 text-xs">
              <div className="flex items-center gap-2 text-white font-bold text-xs uppercase tracking-wider border-b border-slate-800/80 pb-2">
                <Tag className="w-4 h-4 text-blue-400" />
                <span>Administrative Actions & Quotation Controls</span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-slate-400 text-[11px] mb-1 font-semibold">
                    Quotation Workflow Status
                  </label>
                  <select
                    value={editStatus}
                    onChange={(e) => setEditStatus(e.target.value as OfferStatus)}
                    className="w-full bg-slate-900 border border-slate-800 text-white rounded-xl px-3 py-2 text-xs focus:border-blue-500 outline-none"
                  >
                    <option value="draft">Draft</option>
                    <option value="submitted">Submitted</option>
                    <option value="under_review">Under Review</option>
                    <option value="scope_confirmed">Scope Confirmed</option>
                    <option value="quotation_sent">Quotation Sent</option>
                    <option value="approved">Approved</option>
                    <option value="payment">Payment</option>
                    <option value="in_progress">In Progress</option>
                    <option value="completed">Completed</option>
                    <option value="rejected">Rejected / Lost</option>
                  </select>
                </div>

                <div>
                  <label className="block text-slate-400 text-[11px] mb-1 font-semibold">
                    Assign Administrator
                  </label>
                  <select
                    value={editAdmin}
                    onChange={(e) => setEditAdmin(e.target.value)}
                    className="w-full bg-slate-900 border border-slate-800 text-white rounded-xl px-3 py-2 text-xs focus:border-blue-500 outline-none"
                  >
                    {adminAssignees.map((a) => (
                      <option key={a} value={a}>
                        {a}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-slate-400 text-[11px] mb-1 font-semibold">
                    Quotation Validity Date
                  </label>
                  <input
                    type="date"
                    value={editValidityDate}
                    onChange={(e) => setEditValidityDate(e.target.value)}
                    className="w-full bg-slate-900 border border-slate-800 text-white rounded-xl px-3 py-2 text-xs focus:border-blue-500 outline-none"
                  />
                </div>
              </div>

              {/* Commercial Discount Application */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 border-t border-slate-800/60">
                <div>
                  <label className="block text-slate-400 text-[11px] mb-1 font-semibold">
                    Operational Discount (%)
                  </label>
                  <div className="relative">
                    <input
                      type="number"
                      min={0}
                      max={50}
                      value={discountPercent}
                      onChange={(e) => setDiscountPercent(Number(e.target.value))}
                      placeholder="e.g. 10"
                      className="w-full bg-slate-900 border border-slate-800 text-white rounded-xl px-3 py-2 text-xs pl-8 focus:border-blue-500 outline-none"
                    />
                    <Percent className="w-3.5 h-3.5 text-slate-500 absolute left-2.5 top-1/2 -translate-y-1/2" />
                  </div>
                </div>

                <div>
                  <label className="block text-slate-400 text-[11px] mb-1 font-semibold">
                    Discount Authorization Reason
                  </label>
                  <input
                    type="text"
                    value={discountReason}
                    onChange={(e) => setDiscountReason(e.target.value)}
                    placeholder="e.g. Annual upfront bundle concession"
                    className="w-full bg-slate-900 border border-slate-800 text-white rounded-xl px-3 py-2 text-xs focus:border-blue-500 outline-none"
                  />
                </div>
              </div>

              {/* Staff Internal Notes History & Input */}
              <div className="pt-2 border-t border-slate-800/60 space-y-2">
                <label className="block text-slate-400 text-[11px] font-semibold">
                  Staff Internal Notes & Audit Trail
                </label>
                {selectedOffer.adminNotes && selectedOffer.adminNotes.length > 0 && (
                  <div className="space-y-1.5 max-h-32 overflow-y-auto p-2.5 rounded-xl bg-slate-900 border border-slate-800">
                    {selectedOffer.adminNotes.map((note, nIdx) => (
                      <div key={nIdx} className="text-[11px] text-slate-300 font-mono">
                        {note}
                      </div>
                    ))}
                  </div>
                )}
                <div className="flex gap-2">
                  <input
                    type="text"
                    placeholder="Add operational note (e.g. Discussed with client on phone, scope revised)..."
                    value={newStaffNote}
                    onChange={(e) => setNewStaffNote(e.target.value)}
                    className="flex-1 bg-slate-900 border border-slate-800 text-white rounded-xl px-3 py-2 text-xs focus:border-blue-500 outline-none"
                  />
                </div>
              </div>
            </div>

            {/* Drawer Bottom Actions */}
            <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-slate-800">
              <button
                onClick={() => setPrintableOffer(selectedOffer)}
                className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold flex items-center gap-2 transition-colors cursor-pointer"
              >
                <Printer className="w-4 h-4 text-slate-400" />
                <span>View & Print Formal Quotation</span>
              </button>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => setSelectedOffer(null)}
                  className="px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-slate-400 text-xs font-semibold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  onClick={handleSaveOfferChanges}
                  disabled={isUpdatingOffer}
                  className="px-5 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs flex items-center gap-2 shadow-lg shadow-blue-600/25 transition-all cursor-pointer disabled:opacity-50"
                >
                  {isUpdatingOffer ? (
                    <>
                      <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                      <span>Saving Changes...</span>
                    </>
                  ) : (
                    <>
                      <Check className="w-3.5 h-3.5" />
                      <span>Save Changes & Sync</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ======================================================== */}
      {/* FORMAL PRINTABLE QUOTATION MODAL                         */}
      {/* ======================================================== */}
      {printableOffer && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/90 backdrop-blur-md">
          <div className="bg-white text-slate-900 rounded-3xl p-8 max-w-3xl w-full max-h-[92vh] overflow-y-auto shadow-2xl space-y-6">
            {/* Action Bar on top (hidden during print) */}
            <div className="flex items-center justify-between border-b border-slate-200 pb-4 print:hidden">
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold text-blue-600 uppercase font-mono tracking-wider">
                  Official WATECH Quotation Document
                </span>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => window.print()}
                  className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold flex items-center gap-1.5 shadow-md cursor-pointer"
                >
                  <Printer className="w-4 h-4" />
                  <span>Print Document</span>
                </button>
                <button
                  onClick={() => setPrintableOffer(null)}
                  className="p-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-600 cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Document Header */}
            <div className="flex flex-col sm:flex-row justify-between gap-4 border-b border-slate-200 pb-6">
              <div>
                <h1 className="text-2xl font-black text-slate-900 tracking-tight">
                  WATECH SOLUTIONS
                </h1>
                <p className="text-xs text-slate-600 font-medium mt-0.5">
                  360° Marketing & Business Growth Partner
                </p>
                <p className="text-[11px] text-slate-500 mt-1">
                  Website: https://waseemabbas.online/ • Islamabad / Lahore, Pakistan
                </p>
              </div>
              <div className="text-left sm:text-right font-mono text-xs">
                <div className="font-bold text-slate-900">
                  QUOTATION REF: {printableOffer.offerId}
                </div>
                <div className="text-slate-600 mt-1">
                  Date: {printableOffer.createdAt ? printableOffer.createdAt.substring(0, 10) : "N/A"}
                </div>
                <div className="text-slate-600">
                  Valid Until: {printableOffer.expiresAt ? printableOffer.expiresAt.substring(0, 10) : "14 Days"}
                </div>
              </div>
            </div>

            {/* Client Info */}
            <div className="grid grid-cols-2 gap-4 bg-slate-50 p-4 rounded-2xl border border-slate-200 text-xs">
              <div>
                <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">
                  Prepared For
                </span>
                <div className="font-bold text-slate-900 text-sm mt-0.5">
                  {printableOffer.customer.fullName}
                </div>
                <div className="text-slate-700 font-medium">
                  {printableOffer.businessProfile.businessName}
                </div>
                <div className="text-slate-500 font-mono mt-0.5">
                  {printableOffer.customer.whatsappNumber} ({printableOffer.customer.city})
                </div>
              </div>

              <div>
                <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">
                  Engagement Profile
                </span>
                <div className="text-slate-800 font-medium mt-0.5">
                  Sector: <span className="font-bold capitalize">{printableOffer.businessProfile.industrySector}</span>
                </div>
                <div className="text-slate-800 font-medium">
                  Maturity: <span className="font-bold capitalize">{printableOffer.businessProfile.operationalMaturity}</span>
                </div>
                <div className="text-slate-500">
                  Source: {printableOffer.submissionSource === "guided_diagnostic" ? "Diagnostic Audit" : "Custom Offer Builder"}
                </div>
              </div>
            </div>

            {/* Itemized Deliverables Scope */}
            <div className="space-y-3">
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-700">
                Authorized Scope & Deliverables
              </h4>
              <table className="w-full text-left text-xs border border-slate-200 rounded-xl overflow-hidden">
                <thead className="bg-slate-100 text-slate-600 font-bold uppercase text-[10px]">
                  <tr>
                    <th className="p-3">Service Module</th>
                    <th className="p-3">Tier / Spec</th>
                    <th className="p-3 text-center">Qty</th>
                    <th className="p-3 text-right">One-Time Setup</th>
                    <th className="p-3 text-right">Monthly Retainer</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {printableOffer.items.map((item, idx) => (
                    <tr key={idx}>
                      <td className="p-3 font-bold text-slate-900">
                        {item.serviceName}
                        {item.selectedAddOns && item.selectedAddOns.length > 0 && (
                          <div className="text-[10px] font-normal text-slate-500 mt-0.5">
                            Add-ons: {item.selectedAddOns.join(", ")}
                          </div>
                        )}
                      </td>
                      <td className="p-3 text-slate-600">{item.optionName}</td>
                      <td className="p-3 text-center font-mono">{item.quantity}</td>
                      <td className="p-3 text-right font-mono text-slate-900 font-semibold">
                        {item.totalOneTime !== null && item.totalOneTime > 0
                          ? `PKR ${item.totalOneTime.toLocaleString()}`
                          : "—"}
                      </td>
                      <td className="p-3 text-right font-mono text-slate-900 font-semibold">
                        {item.totalMonthly !== null && item.totalMonthly > 0
                          ? `PKR ${item.totalMonthly.toLocaleString()}/mo`
                          : "—"}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* 3-Bucket Commercial Presentation */}
            <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200 space-y-2 text-xs">
              <div className="flex justify-between items-center text-slate-700">
                <span>Total One-Time Implementation & Architecture:</span>
                <span className="font-mono font-bold text-slate-900 text-sm">
                  PKR {(printableOffer.pricingSnapshot.oneTimeSetupTotal || 0).toLocaleString()}
                </span>
              </div>

              {printableOffer.pricingSnapshot.monthlyRetainerTotal > 0 && (
                <div className="flex justify-between items-center text-slate-700">
                  <span>Recurring Monthly Retainer & Growth Operations:</span>
                  <span className="font-mono font-bold text-blue-600 text-sm">
                    PKR {printableOffer.pricingSnapshot.monthlyRetainerTotal.toLocaleString()}/month
                  </span>
                </div>
              )}

              {printableOffer.pricingSnapshot.thirdPartyExpenses.estimatedMediaAdSpend > 0 && (
                <div className="flex justify-between items-center text-slate-600 pt-2 border-t border-slate-200/80">
                  <div>
                    <span className="font-medium text-amber-700">Recommended Third-Party Ad Budget:</span>
                    <span className="block text-[10px] text-slate-400">
                      Paid directly to Meta/Google — strictly 0% agency markup.
                    </span>
                  </div>
                  <span className="font-mono font-bold text-slate-700">
                    PKR {printableOffer.pricingSnapshot.thirdPartyExpenses.estimatedMediaAdSpend.toLocaleString()}/mo
                  </span>
                </div>
              )}
            </div>

            {/* Terms & Payment Milestones */}
            <div className="text-[11px] text-slate-600 space-y-1.5 border-t border-slate-200 pt-4">
              <div className="font-bold text-slate-800 uppercase text-[10px] tracking-wider">
                Standard Commercial Terms & Milestones:
              </div>
              <ul className="list-disc pl-4 space-y-0.5 text-[10px]">
                <li>50% advance upon contract signing and milestone kickoff; 50% upon sprint delivery verification.</li>
                <li>Monthly retainers are billed in advance on the 1st of each calendar cycle.</li>
                <li>Advertising budgets are funded directly by the client into their verified Meta/Google Ads manager.</li>
                <li>This quotation is valid until the stated validity date, after which re-estimation may apply.</li>
              </ul>
            </div>

            {/* Signatures */}
            <div className="pt-8 border-t border-slate-200 grid grid-cols-2 gap-8 text-xs text-slate-500">
              <div>
                <div className="border-b border-slate-300 pb-8 mb-1"></div>
                <span className="font-bold text-slate-800">Authorized WATECH Partner</span>
                <div className="text-[10px]">Solutions Architecture & Revenue Ops</div>
              </div>

              <div>
                <div className="border-b border-slate-300 pb-8 mb-1"></div>
                <span className="font-bold text-slate-800">Client Acceptance Signature</span>
                <div className="text-[10px]">Name, Title & Company Stamp</div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Legacy Sector Inquiry Detail Modal */}
      {selectedInquiry && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 max-w-xl w-full max-h-[90vh] overflow-y-auto shadow-2xl space-y-5">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div>
                <span className="text-[10px] font-mono font-bold text-blue-400 uppercase tracking-widest">
                  Lead Ticket #{selectedInquiry.id}
                </span>
                <h3 className="font-bold text-white text-base">{selectedInquiry.client}</h3>
                <p className="text-xs text-slate-400">{selectedInquiry.date}</p>
              </div>
              <button
                onClick={() => setSelectedInquiry(null)}
                className="text-slate-400 hover:text-white p-1 rounded-lg"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {orderConvertSuccess && (
              <div className="bg-emerald-950/40 border border-emerald-500/40 p-3 rounded-2xl text-xs text-emerald-300 flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>{orderConvertSuccess}</span>
              </div>
            )}

            <div className="grid grid-cols-2 gap-3 text-xs">
              <div className="bg-slate-950 p-3 rounded-2xl border border-slate-800 space-y-1">
                <span className="text-[10px] text-slate-500 font-bold uppercase">Client Contact</span>
                <div className="font-mono text-white font-bold">{selectedInquiry.phone}</div>
                <div className="text-slate-400 truncate">{selectedInquiry.email}</div>
                <a
                  href={`https://wa.me/${selectedInquiry.phone.replace(/[^0-9]/g, "")}?text=Assalam-o-Alaikum%20${encodeURIComponent(selectedInquiry.client)},%20Watech%20Solutions%20team%20contacting%20regarding%20your%20inquiry.`}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 text-emerald-400 font-bold text-[11px] hover:underline pt-1"
                >
                  <Send className="w-3 h-3" />
                  <span>Launch WhatsApp Chat ↗</span>
                </a>
              </div>

              <div className="bg-slate-950 p-3 rounded-2xl border border-slate-800 space-y-1">
                <span className="text-[10px] text-slate-500 font-bold uppercase">Sector & Item</span>
                <div className="text-blue-400 font-bold">{selectedInquiry.category}</div>
                <div className="text-white font-medium text-[11px] truncate">
                  {selectedInquiry.itemTitle}
                </div>
              </div>
            </div>

            <div className="bg-slate-950 p-4 rounded-2xl border border-slate-800 space-y-1 text-xs">
              <span className="text-[10px] text-slate-500 font-bold uppercase">Customer Inquiry Message</span>
              <p className="text-slate-200 leading-relaxed italic">&quot;{selectedInquiry.message}&quot;</p>
            </div>

            <div className="space-y-3 pt-2 border-t border-slate-800 text-xs">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                Lead Triage & Conversion Controls
              </span>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-slate-400 text-[11px] mb-1 font-semibold">
                    Assign to Moderator
                  </label>
                  <select
                    value={selectedInquiry.assignedTo}
                    onChange={(e) => assignSingleAdmin(selectedInquiry.id, e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 text-white rounded-xl px-2.5 py-1.5"
                  >
                    {adminAssignees.map((a) => (
                      <option key={a} value={a}>
                        {a}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-slate-400 text-[11px] mb-1 font-semibold">
                    Update Pipeline Status
                  </label>
                  <select
                    value={selectedInquiry.status}
                    onChange={(e) =>
                      updateSingleStatus(
                        selectedInquiry.id,
                        e.target.value as "New" | "Contacted" | "Viewed" | "Closed" | "Converted"
                      )
                    }
                    className="w-full bg-slate-950 border border-slate-800 text-white rounded-xl px-2.5 py-1.5"
                  >
                    <option value="New">New</option>
                    <option value="Contacted">Contacted</option>
                    <option value="Viewed">Viewed</option>
                    <option value="Converted">Converted</option>
                    <option value="Closed">Closed</option>
                  </select>
                </div>
              </div>

              <div className="flex items-center justify-between gap-2 pt-3">
                <button
                  onClick={() => updateSingleStatus(selectedInquiry.id, "Contacted")}
                  className="px-3 py-2 rounded-xl bg-slate-800 text-slate-300 font-semibold hover:bg-slate-700 cursor-pointer"
                >
                  Mark as Contacted
                </button>

                <button
                  onClick={() => handleConvertToOrder(selectedInquiry)}
                  className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold flex items-center gap-1.5 shadow-lg shadow-emerald-600/20 cursor-pointer"
                >
                  <ShoppingBag className="w-3.5 h-3.5" />
                  <span>Convert to Deal Order</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
