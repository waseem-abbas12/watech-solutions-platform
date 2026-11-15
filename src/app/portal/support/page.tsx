"use client";

import React, { useState, useEffect } from "react";
import {
  LifeBuoy,
  Plus,
  Send,
  MessageSquare,
  BookOpen,
  Search,
  CheckCircle2,
  Clock,
  AlertCircle,
  HelpCircle,
  ChevronRight,
  ExternalLink,
  ShieldCheck,
  X
} from "lucide-react";
import { SupportTicket, TicketMessage, KnowledgeBaseArticle } from "@/types/support";

export default function PortalSupportPage() {
  const [tickets, setTickets] = useState<SupportTicket[]>([]);
  const [selectedTicket, setSelectedTicket] = useState<SupportTicket | null>(null);
  const [loading, setLoading] = useState(true);

  // New Ticket State
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [newTicketForm, setNewTicketForm] = useState({
    subject: "",
    category: "technical" as const,
    priority: "normal" as const,
    message: ""
  });
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Reply State
  const [replyText, setReplyText] = useState("");
  const [isReplying, setIsReplying] = useState(false);

  // Knowledge Base State
  const [activeTab, setActiveTab] = useState<"tickets" | "kb">("tickets");
  const [kbArticles, setKbArticles] = useState<KnowledgeBaseArticle[]>([]);
  const [kbQuery, setKbQuery] = useState("");
  const [selectedArticle, setSelectedArticle] = useState<KnowledgeBaseArticle | null>(null);

  useEffect(() => {
    fetchTickets();
    fetchKB();
  }, []);

  const fetchTickets = async () => {
    try {
      const token = localStorage.getItem("watech_customer_token");
      const stored = localStorage.getItem("watech_customer_session");
      let customerId = "";
      if (stored) {
        try {
          customerId = JSON.parse(stored).customerId;
        } catch {}
      }

      const res = await fetch(`/api/portal/support?customerId=${customerId || "cust-tariq-miraj"}`, {
        headers: token ? { Authorization: `Bearer ${token}` } : {}
      });
      const data = await res.json();
      if (data.success) {
        setTickets(data.data);
        if (data.data.length > 0 && !selectedTicket) {
          setSelectedTicket(data.data[0]);
        }
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const fetchKB = async (q?: string) => {
    try {
      const url = q ? `/api/support/knowledge-base?q=${encodeURIComponent(q)}` : `/api/support/knowledge-base`;
      const res = await fetch(url);
      const data = await res.json();
      if (data.success) {
        setKbArticles(data.data);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleCreateTicket = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      const stored = localStorage.getItem("watech_customer_session");
      let customerSession = {
        customerId: "cust-tariq-miraj",
        customerName: "Tariq Miraj",
        companyName: "Al-Miraj Wood Crafts Chiniot",
        customerEmail: "tariq@almiraj.pk"
      };
      if (stored) {
        try {
          customerSession = JSON.parse(stored);
        } catch {}
      }

      const res = await fetch("/api/portal/support", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "create",
          customerId: customerSession.customerId,
          customerName: customerSession.customerName,
          customerCompany: customerSession.companyName,
          customerEmail: customerSession.customerEmail,
          subject: newTicketForm.subject,
          category: newTicketForm.category,
          priority: newTicketForm.priority,
          message: newTicketForm.message
        })
      });

      const data = await res.json();
      if (data.success) {
        setShowCreateModal(false);
        setNewTicketForm({ subject: "", category: "technical", priority: "normal", message: "" });
        await fetchTickets();
        setSelectedTicket(data.data);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSendReply = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedTicket || !replyText.trim()) return;
    setIsReplying(true);

    try {
      const stored = localStorage.getItem("watech_customer_session");
      let custName = "Customer";
      let custId = selectedTicket.customerId;
      if (stored) {
        try {
          const s = JSON.parse(stored);
          custName = s.customerName;
          custId = s.customerId;
        } catch {}
      }

      const res = await fetch("/api/portal/support", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "reply",
          ticketId: selectedTicket.id,
          customerId: custId,
          customerName: custName,
          content: replyText
        })
      });

      const data = await res.json();
      if (data.success) {
        const updatedTicket = {
          ...selectedTicket,
          messages: [...selectedTicket.messages, data.data]
        };
        setSelectedTicket(updatedTicket);
        setTickets(tickets.map(t => t.id === updatedTicket.id ? updatedTicket : t));
        setReplyText("");
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsReplying(false);
    }
  };

  const getStatusBadge = (status: SupportTicket["status"]) => {
    switch (status) {
      case "open":
        return <span className="px-2 py-0.5 rounded text-[10px] font-mono bg-blue-500/10 text-blue-400 border border-blue-500/20">Open</span>;
      case "assigned":
      case "in_progress":
        return <span className="px-2 py-0.5 rounded text-[10px] font-mono bg-amber-500/10 text-amber-400 border border-amber-500/20">In Progress</span>;
      case "waiting_for_customer":
        return <span className="px-2 py-0.5 rounded text-[10px] font-mono bg-purple-500/10 text-purple-400 border border-purple-500/20">Awaiting Reply</span>;
      case "resolved":
      case "closed":
        return <span className="px-2 py-0.5 rounded text-[10px] font-mono bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">Resolved</span>;
      default:
        return null;
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight flex items-center gap-2.5">
            <LifeBuoy className="w-7 h-7 text-blue-500" /> Support & Communication Desk
          </h1>
          <p className="text-sm text-slate-400 mt-1">
            Direct dedicated engineering and campaign assistance with SLA-backed response guarantees.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <div className="bg-slate-900 border border-slate-800 p-1 rounded-xl flex items-center text-xs">
            <button
              onClick={() => setActiveTab("tickets")}
              className={`px-3 py-1.5 rounded-lg font-semibold transition-colors cursor-pointer ${
                activeTab === "tickets" ? "bg-blue-600 text-white" : "text-slate-400 hover:text-white"
              }`}
            >
              Support Tickets
            </button>
            <button
              onClick={() => setActiveTab("kb")}
              className={`px-3 py-1.5 rounded-lg font-semibold transition-colors cursor-pointer ${
                activeTab === "kb" ? "bg-blue-600 text-white" : "text-slate-400 hover:text-white"
              }`}
            >
              Knowledge Base
            </button>
          </div>

          <button
            onClick={() => setShowCreateModal(true)}
            className="px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold transition-all shadow-md shadow-blue-600/20 flex items-center gap-1.5 cursor-pointer"
          >
            <Plus className="w-4 h-4" /> Open New Ticket
          </button>
        </div>
      </div>

      {activeTab === "tickets" ? (
        loading ? (
          <div className="p-12 text-center text-slate-400">Loading support workspace...</div>
        ) : tickets.length === 0 ? (
          <div className="p-12 text-center bg-slate-900 border border-slate-800 rounded-2xl text-slate-400">
            You do not have any active support requests. Need assistance with Meta Ads or DNS? Open a new ticket above.
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Ticket List */}
            <div className="lg:col-span-5 space-y-3">
              <h2 className="text-xs font-mono uppercase tracking-wider text-slate-400 font-bold px-1">
                Your Tickets ({tickets.length})
              </h2>
              {tickets.map((t) => {
                const isSelected = selectedTicket?.id === t.id;
                return (
                  <div
                    key={t.id}
                    onClick={() => setSelectedTicket(t)}
                    className={`p-4 rounded-2xl border transition-all cursor-pointer ${
                      isSelected
                        ? "bg-slate-900 border-blue-500/60 shadow-lg shadow-blue-500/10"
                        : "bg-slate-900/60 border-slate-800 hover:border-slate-700 hover:bg-slate-900"
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-xs font-bold text-blue-400">{t.ticketNumber}</span>
                      {getStatusBadge(t.status)}
                    </div>
                    <h3 className="font-semibold text-white text-sm mt-1.5 line-clamp-1">{t.subject}</h3>
                    <div className="flex items-center justify-between text-[11px] text-slate-400 mt-2 pt-2 border-t border-slate-800/80">
                      <span className="capitalize">{t.category.replace("_", " ")}</span>
                      <span>{t.messages.length} messages</span>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Ticket Conversation Viewer */}
            <div className="lg:col-span-7">
              {selectedTicket ? (
                <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 flex flex-col h-[650px]">
                  {/* Top Header */}
                  <div className="pb-4 border-b border-slate-800 flex items-center justify-between">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-xs font-bold text-blue-400">{selectedTicket.ticketNumber}</span>
                        {getStatusBadge(selectedTicket.status)}
                      </div>
                      <h2 className="text-base font-bold text-white mt-1">{selectedTicket.subject}</h2>
                      <p className="text-[11px] text-slate-400">
                        Assigned: {selectedTicket.assignedTo || "WATECH Operations Desk"} • SLA: {selectedTicket.slaTargetHours}h
                      </p>
                    </div>
                  </div>

                  {/* Message Stream */}
                  <div className="flex-1 overflow-y-auto py-4 space-y-4 pr-1">
                    {selectedTicket.messages.map((m) => {
                      const isClient = m.authorRole === "customer";
                      return (
                        <div
                          key={m.id}
                          className={`flex flex-col ${isClient ? "items-end" : "items-start"}`}
                        >
                          <div className="flex items-center gap-2 mb-1 text-[10px] text-slate-400">
                            <span className="font-semibold text-slate-300">{m.authorName}</span>
                            <span>•</span>
                            <span>{new Date(m.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                          </div>
                          <div
                            className={`max-w-[85%] rounded-2xl p-4 text-xs leading-relaxed ${
                              isClient
                                ? "bg-blue-600 text-white rounded-tr-none shadow-md shadow-blue-600/10"
                                : "bg-slate-800/80 text-slate-200 border border-slate-700/60 rounded-tl-none"
                            }`}
                          >
                            {m.content}
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  {/* Reply Input Box */}
                  <form onSubmit={handleSendReply} className="pt-3 border-t border-slate-800">
                    <div className="relative">
                      <textarea
                        rows={2}
                        required
                        placeholder="Type your message to the support engineering team..."
                        value={replyText}
                        onChange={(e) => setReplyText(e.target.value)}
                        className="w-full px-4 py-2.5 rounded-2xl bg-slate-950 border border-slate-700 text-white text-xs focus:border-blue-500 focus:outline-none pr-24 resize-none"
                      />
                      <button
                        type="submit"
                        disabled={isReplying || !replyText.trim()}
                        className="absolute right-2 bottom-3 px-3 py-1.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold shadow transition-all disabled:opacity-50 flex items-center gap-1 cursor-pointer"
                      >
                        <Send className="w-3 h-3" /> {isReplying ? "..." : "Send"}
                      </button>
                    </div>
                  </form>
                </div>
              ) : null}
            </div>
          </div>
        )
      ) : (
        /* Knowledge Base View */
        <div className="space-y-6">
          <div className="max-w-xl mx-auto relative">
            <Search className="w-4 h-4 absolute left-3.5 top-3.5 text-slate-400" />
            <input
              type="text"
              placeholder="Search guides on Meta Ads delegation, DNS setup, billing..."
              value={kbQuery}
              onChange={(e) => {
                setKbQuery(e.target.value);
                fetchKB(e.target.value);
              }}
              className="w-full pl-10 pr-4 py-3 rounded-2xl bg-slate-900 border border-slate-800 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-blue-500"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {kbArticles.map((art) => (
              <div
                key={art.id}
                onClick={() => setSelectedArticle(art)}
                className="p-5 rounded-2xl bg-slate-900 border border-slate-800 hover:border-slate-700 hover:bg-slate-900/80 transition-all cursor-pointer flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center gap-1.5 text-blue-400 text-xs font-bold mb-2">
                    <BookOpen className="w-4 h-4" /> {art.category.replace(/_/g, " ").toUpperCase()}
                  </div>
                  <h3 className="font-bold text-white text-sm mb-2">{art.title}</h3>
                  <p className="text-xs text-slate-400 leading-relaxed">{art.summary}</p>
                </div>
                <div className="mt-4 pt-3 border-t border-slate-800 flex items-center justify-between text-[11px] text-slate-500">
                  <span>{art.helpfulCount} clients found this helpful</span>
                  <ChevronRight className="w-4 h-4 text-slate-400" />
                </div>
              </div>
            ))}
          </div>

          {/* Article Modal */}
          {selectedArticle && (
            <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
              <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 sm:p-8 max-w-2xl w-full space-y-4 shadow-2xl max-h-[85vh] overflow-y-auto">
                <div className="flex items-center justify-between pb-3 border-b border-slate-800">
                  <span className="text-xs font-mono uppercase text-blue-400 font-bold">
                    {selectedArticle.category.replace(/_/g, " ")}
                  </span>
                  <button onClick={() => setSelectedArticle(null)} className="text-slate-400 hover:text-white">
                    <X className="w-5 h-5" />
                  </button>
                </div>
                <h2 className="text-xl font-bold text-white">{selectedArticle.title}</h2>
                <div className="prose prose-invert text-xs text-slate-300 leading-relaxed whitespace-pre-line font-sans">
                  {selectedArticle.content}
                </div>
                <div className="pt-4 border-t border-slate-800 flex items-center justify-between">
                  <span className="text-xs text-slate-400">Was this article helpful?</span>
                  <button
                    onClick={() => setSelectedArticle(null)}
                    className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold cursor-pointer"
                  >
                    Done
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* New Ticket Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 max-w-lg w-full space-y-4 shadow-2xl">
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <h3 className="text-sm font-bold text-white flex items-center gap-2">
                <LifeBuoy className="w-4 h-4 text-blue-500" /> Open New Support Request
              </h3>
              <button onClick={() => setShowCreateModal(false)} className="text-slate-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateTicket} className="space-y-3.5 text-xs">
              <div>
                <label className="block text-slate-300 mb-1 font-semibold">Subject / Brief Description *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Inquire regarding Meta Conversion API or DNS pointing..."
                  value={newTicketForm.subject}
                  onChange={(e) => setNewTicketForm({ ...newTicketForm, subject: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-white focus:border-blue-500 focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-300 mb-1 font-semibold">Category</label>
                  <select
                    value={newTicketForm.category}
                    onChange={(e) => setNewTicketForm({ ...newTicketForm, category: e.target.value as any })}
                    className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-white focus:border-blue-500 focus:outline-none"
                  >
                    <option value="technical">Technical Support</option>
                    <option value="marketing_campaign">Marketing & Ads Ops</option>
                    <option value="billing">Billing & Invoices</option>
                    <option value="project_scope">Scope & Features</option>
                    <option value="general_inquiry">General Inquiry</option>
                  </select>
                </div>
                <div>
                  <label className="block text-slate-300 mb-1 font-semibold">Priority</label>
                  <select
                    value={newTicketForm.priority}
                    onChange={(e) => setNewTicketForm({ ...newTicketForm, priority: e.target.value as any })}
                    className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-white focus:border-blue-500 focus:outline-none"
                  >
                    <option value="low">Low (Standard)</option>
                    <option value="normal">Normal (Within 24h)</option>
                    <option value="high">High (Within 8h)</option>
                    <option value="urgent">Urgent (Within 2h)</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-slate-300 mb-1 font-semibold">Detailed Message *</label>
                <textarea
                  rows={4}
                  required
                  placeholder="Please provide full details so our team can resolve it efficiently..."
                  value={newTicketForm.message}
                  onChange={(e) => setNewTicketForm({ ...newTicketForm, message: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-white focus:border-blue-500 focus:outline-none resize-none"
                />
              </div>

              <div className="pt-2 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setShowCreateModal(false)}
                  className="px-4 py-2 rounded-xl bg-slate-800 text-slate-300 hover:bg-slate-700 text-xs font-semibold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="px-5 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold shadow-md shadow-blue-600/20 disabled:opacity-50 cursor-pointer"
                >
                  {isSubmitting ? "Submitting..." : "Submit Ticket"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
