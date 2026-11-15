"use client";

import React, { useState, useEffect } from "react";
import {
  LifeBuoy,
  Search,
  MessageSquare,
  ShieldAlert,
  Send,
  UserCheck,
  CheckCircle2,
  Clock,
  AlertTriangle,
  RefreshCw,
  Lock,
  Eye,
  EyeOff
} from "lucide-react";
import { SupportTicket, TicketStatus } from "@/types/support";

export default function AdminSupportPage() {
  const [tickets, setTickets] = useState<SupportTicket[]>([]);
  const [selectedTicket, setSelectedTicket] = useState<SupportTicket | null>(null);
  const [loading, setLoading] = useState(true);
  const [filterStatus, setFilterStatus] = useState<string>("all");
  const [searchQuery, setSearchQuery] = useState("");

  // Reply / Internal Note State
  const [messageText, setMessageText] = useState("");
  const [isInternalNote, setIsInternalNote] = useState(false);
  const [isSending, setIsSending] = useState(false);

  useEffect(() => {
    loadTickets();
  }, []);

  const loadTickets = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/support");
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

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedTicket || !messageText.trim()) return;
    setIsSending(true);

    try {
      const res = await fetch("/api/admin/support", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "reply",
          ticketId: selectedTicket.id,
          authorName: "Waseem Abbas (Operations Lead)",
          authorId: "admin-waseem",
          content: messageText,
          isInternalNote
        })
      });

      const data = await res.json();
      if (data.success) {
        const updated = {
          ...selectedTicket,
          messages: [...selectedTicket.messages, data.data]
        };
        setSelectedTicket(updated);
        setTickets(tickets.map(t => t.id === updated.id ? updated : t));
        setMessageText("");
        setIsInternalNote(false);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsSending(false);
    }
  };

  const handleUpdateStatus = async (newStatus: TicketStatus) => {
    if (!selectedTicket) return;
    try {
      const res = await fetch("/api/admin/support", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "status",
          ticketId: selectedTicket.id,
          status: newStatus,
          staffName: "Waseem Abbas"
        })
      });
      const data = await res.json();
      if (data.success) {
        const updated = { ...selectedTicket, status: newStatus };
        setSelectedTicket(updated);
        setTickets(tickets.map(t => t.id === updated.id ? updated : t));
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleAssignAgent = async (agentName: string) => {
    if (!selectedTicket) return;
    try {
      const res = await fetch("/api/admin/support", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "assign",
          ticketId: selectedTicket.id,
          agentName
        })
      });
      const data = await res.json();
      if (data.success) {
        const updated = { ...selectedTicket, assignedTo: agentName, status: "assigned" as const };
        setSelectedTicket(updated);
        setTickets(tickets.map(t => t.id === updated.id ? updated : t));
      }
    } catch (err) {
      console.error(err);
    }
  };

  const filteredTickets = tickets.filter(t => {
    const matchStatus = filterStatus === "all" || t.status === filterStatus;
    const matchQuery =
      t.ticketNumber.toLowerCase().includes(searchQuery.toLowerCase()) ||
      t.customerCompany.toLowerCase().includes(searchQuery.toLowerCase()) ||
      t.subject.toLowerCase().includes(searchQuery.toLowerCase());
    return matchStatus && matchQuery;
  });

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-6 font-sans">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black tracking-tight text-white flex items-center gap-2.5">
            <LifeBuoy className="w-6 h-6 text-blue-500" /> Customer Support Operations & SLA Queue
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Manage multi-tenant client requests, dispatch public replies, and document confidential internal staff notes.
          </p>
        </div>
        <button
          onClick={loadTickets}
          className="p-2.5 rounded-xl bg-slate-900 border border-slate-800 text-slate-400 hover:text-white transition-colors cursor-pointer self-start sm:self-auto"
          title="Refresh Queue"
        >
          <RefreshCw className="w-4 h-4" />
        </button>
      </div>

      {/* Filter and Search Bar */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4 bg-slate-900/60 p-3.5 rounded-2xl border border-slate-800">
        <div className="flex items-center gap-1.5 overflow-x-auto w-full sm:w-auto">
          {["all", "open", "assigned", "in_progress", "waiting_for_customer", "resolved"].map((st) => (
            <button
              key={st}
              onClick={() => setFilterStatus(st)}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold capitalize transition-colors cursor-pointer ${
                filterStatus === st
                  ? "bg-blue-600 text-white"
                  : "text-slate-400 hover:text-white hover:bg-slate-800"
              }`}
            >
              {st.replace(/_/g, " ")}
            </button>
          ))}
        </div>

        <div className="relative w-full sm:w-64">
          <Search className="w-3.5 h-3.5 absolute left-3 top-3 text-slate-400" />
          <input
            type="text"
            placeholder="Search ticket, company or subject..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-3 py-1.5 rounded-xl bg-slate-950 border border-slate-700 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-blue-500"
          />
        </div>
      </div>

      {/* Workspace Columns */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: Tickets Queue */}
        <div className="lg:col-span-5 space-y-3">
          <h2 className="text-xs font-mono uppercase tracking-wider text-slate-400 font-bold px-1">
            Active Support Queue ({filteredTickets.length})
          </h2>
          {filteredTickets.map((t) => {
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
                  <span className="font-mono text-xs font-bold text-white">{t.ticketNumber}</span>
                  <span className={`px-2 py-0.5 rounded text-[10px] font-mono font-bold capitalize ${
                    t.priority === "urgent" ? "bg-rose-500/10 text-rose-400 border border-rose-500/20" : "bg-blue-500/10 text-blue-400 border border-blue-500/20"
                  }`}>
                    {t.priority}
                  </span>
                </div>
                <h3 className="font-bold text-white text-xs mt-1">{t.subject}</h3>
                <p className="text-[11px] text-slate-400 font-sans mt-0.5">{t.customerCompany} • {t.customerName}</p>
                <div className="flex items-center justify-between text-[10px] text-slate-500 mt-2 pt-2 border-t border-slate-800/80">
                  <span>Assigned: {t.assignedTo || "Unassigned"}</span>
                  <span className="capitalize">{t.status.replace(/_/g, " ")}</span>
                </div>
              </div>
            );
          })}
        </div>

        {/* Right Column: Ticket Conversation & Actions */}
        <div className="lg:col-span-7">
          {selectedTicket ? (
            <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 flex flex-col h-[700px] shadow-xl">
              {/* Top Details & Controls */}
              <div className="pb-4 border-b border-slate-800 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-xs font-bold text-blue-400">{selectedTicket.ticketNumber}</span>
                      <span className="text-slate-400 text-xs">• {selectedTicket.customerCompany}</span>
                    </div>
                    <h2 className="text-base font-bold text-white mt-0.5">{selectedTicket.subject}</h2>
                  </div>

                  {/* Quick Status Dropdown */}
                  <div className="flex items-center gap-2 text-xs">
                    <span className="text-slate-400">Status:</span>
                    <select
                      value={selectedTicket.status}
                      onChange={(e) => handleUpdateStatus(e.target.value as TicketStatus)}
                      className="px-2.5 py-1 rounded-xl bg-slate-950 border border-slate-700 text-white focus:border-blue-500 focus:outline-none"
                    >
                      <option value="open">Open</option>
                      <option value="assigned">Assigned</option>
                      <option value="in_progress">In Progress</option>
                      <option value="waiting_for_customer">Waiting for Customer</option>
                      <option value="resolved">Resolved</option>
                      <option value="closed">Closed</option>
                    </select>
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-400 bg-slate-950/60 p-2.5 rounded-xl border border-slate-800">
                  <div>Customer: <strong className="text-white">{selectedTicket.customerName}</strong> ({selectedTicket.customerEmail})</div>
                  <div className="flex items-center gap-2">
                    <span>Assignee:</span>
                    <select
                      value={selectedTicket.assignedTo || ""}
                      onChange={(e) => handleAssignAgent(e.target.value)}
                      className="bg-slate-900 border border-slate-700 text-white rounded px-2 py-0.5"
                    >
                      <option value="Unassigned">Unassigned</option>
                      <option value="Hamza Farooq (Senior Ad Ops)">Hamza Farooq</option>
                      <option value="Waseem Abbas (Operations Lead)">Waseem Abbas</option>
                      <option value="Bilal Tariq (Full-Stack Engineer)">Bilal Tariq</option>
                    </select>
                  </div>
                </div>
              </div>

              {/* Message Stream */}
              <div className="flex-1 overflow-y-auto py-4 space-y-3.5 pr-1">
                {selectedTicket.messages.map((m) => {
                  if (m.isInternalNote) {
                    return (
                      <div key={m.id} className="p-3.5 rounded-2xl bg-amber-950/40 border border-amber-500/30 text-xs space-y-1">
                        <div className="flex items-center justify-between text-amber-400 font-bold text-[11px]">
                          <span className="flex items-center gap-1.5">
                            <Lock className="w-3.5 h-3.5" /> CONFIDENTIAL INTERNAL STAFF NOTE
                          </span>
                          <span className="text-[10px] text-slate-500">{m.authorName} • {m.createdAt.split("T")[1]?.slice(0, 5)}</span>
                        </div>
                        <p className="text-amber-200/90 leading-relaxed font-mono">{m.content}</p>
                        <p className="text-[10px] text-amber-500/70 italic">* Strictly invisible to customer portal</p>
                      </div>
                    );
                  }

                  const isClient = m.authorRole === "customer";
                  return (
                    <div key={m.id} className={`flex flex-col ${isClient ? "items-start" : "items-end"}`}>
                      <div className="flex items-center gap-2 mb-1 text-[10px] text-slate-400">
                        <span className="font-semibold text-slate-300">{m.authorName} ({m.authorRole})</span>
                        <span>•</span>
                        <span>{new Date(m.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                      </div>
                      <div
                        className={`max-w-[85%] rounded-2xl p-3.5 text-xs leading-relaxed ${
                          isClient
                            ? "bg-slate-800/80 text-slate-200 border border-slate-700/60 rounded-tl-none"
                            : "bg-blue-600 text-white rounded-tr-none shadow-md shadow-blue-600/10"
                        }`}
                      >
                        {m.content}
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Reply Form */}
              <form onSubmit={handleSendMessage} className="pt-3 border-t border-slate-800 space-y-2">
                <div className="flex items-center justify-between px-1">
                  <div className="flex items-center gap-2 text-xs">
                    <button
                      type="button"
                      onClick={() => setIsInternalNote(false)}
                      className={`px-3 py-1 rounded-lg font-semibold transition-colors cursor-pointer ${
                        !isInternalNote ? "bg-blue-600 text-white" : "bg-slate-800 text-slate-400 hover:text-white"
                      }`}
                    >
                      Public Client Reply
                    </button>
                    <button
                      type="button"
                      onClick={() => setIsInternalNote(true)}
                      className={`px-3 py-1 rounded-lg font-semibold flex items-center gap-1 transition-colors cursor-pointer ${
                        isInternalNote ? "bg-amber-600 text-white" : "bg-slate-800 text-slate-400 hover:text-amber-300"
                      }`}
                    >
                      <Lock className="w-3 h-3" /> Internal Staff Note
                    </button>
                  </div>

                  {isInternalNote && (
                    <span className="text-[10px] text-amber-400 font-mono">
                      Confidential: Hidden from client
                    </span>
                  )}
                </div>

                <div className="relative">
                  <textarea
                    rows={2}
                    required
                    placeholder={
                      isInternalNote
                        ? "Enter confidential engineering notes or client history..."
                        : "Type public reply to client..."
                    }
                    value={messageText}
                    onChange={(e) => setMessageText(e.target.value)}
                    className={`w-full px-4 py-2.5 rounded-2xl border text-white text-xs focus:outline-none pr-24 resize-none ${
                      isInternalNote
                        ? "bg-amber-950/20 border-amber-500/40 focus:border-amber-500"
                        : "bg-slate-950 border-slate-700 focus:border-blue-500"
                    }`}
                  />
                  <button
                    type="submit"
                    disabled={isSending || !messageText.trim()}
                    className={`absolute right-2 bottom-3 px-3.5 py-1.5 rounded-xl text-white text-xs font-semibold shadow transition-all disabled:opacity-50 flex items-center gap-1 cursor-pointer ${
                      isInternalNote ? "bg-amber-600 hover:bg-amber-500" : "bg-blue-600 hover:bg-blue-500"
                    }`}
                  >
                    <Send className="w-3 h-3" /> {isSending ? "..." : isInternalNote ? "Add Note" : "Send Reply"}
                  </button>
                </div>
              </form>
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
}
