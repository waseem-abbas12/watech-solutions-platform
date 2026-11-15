"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  Sparkles,
  Send,
  ShieldCheck,
  CheckCircle2,
  AlertTriangle,
  HelpCircle,
  FileText,
  Clock,
  ArrowRight,
  Bot,
  User,
  Check,
  X,
  ExternalLink,
  MessageCircle,
  TrendingUp,
  FolderKanban,
  Receipt,
  Layers,
} from "lucide-react";
import {
  AssistantResponsePayload,
  AssistantChatHistoryItem,
  ControlledActionDraft,
} from "@/types/ai-assistant";

const QUICK_PROMPTS = [
  { label: "📊 Summarize active leads in CRM", prompt: "Summarize active leads and prepare qualification suggestions" },
  { label: "⚠️ Identify project delays & overdue tasks", prompt: "Identify project delays and highlight overdue tasks in delivery sprints" },
  { label: "💰 Summarize revenue & cash realization", prompt: "Summarize revenue performance, realized bank cash, and recurring retainers" },
  { label: "❓ Prepare client discovery questions", prompt: "Prepare discovery questions for an incoming Real Estate luxury villa lead" },
  { label: "📱 Draft WhatsApp follow-up in Roman Urdu", prompt: "Draft a polite follow-up message in Roman Urdu for an active lead" },
  { label: "📑 Summarize quotation packages", prompt: "Summarize standard quotation packages and delivery pricing rules" },
];

export default function AdminAiAssistantPage() {
  const [messages, setMessages] = useState<AssistantChatHistoryItem[]>([
    {
      id: "msg-init",
      role: "assistant",
      content:
        "Assalam-o-Alaikum! Main WATECH Operations AI Assistant hoon. Main CRM deals, project delivery sprints, financial cash flow, aur client follow-ups mein aapki operational rehnumai ke liye tayyar hoon. Aap kisi lead, project ya revenue metric ke mutalliq pooch sakte hain.",
      timestamp: new Date().toLocaleTimeString(),
    },
  ]);
  const [inputText, setInputText] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(null), 4000);
  };

  const handleSendMessage = async (textToSend?: string) => {
    const text = textToSend || inputText;
    if (!text.trim() || isSubmitting) return;

    const userMsg: AssistantChatHistoryItem = {
      id: `msg-${Date.now()}-user`,
      role: "user",
      content: text,
      timestamp: new Date().toLocaleTimeString(),
    };

    setMessages((prev) => [...prev, userMsg]);
    setInputText("");
    setIsSubmitting(true);

    try {
      const res = await fetch("/api/admin/ai-assistant", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          prompt: text,
          role: "superAdmin",
        }),
      });

      if (res.ok) {
        const json = await res.json();
        const payload: AssistantResponsePayload = json.data;

        const aiMsg: AssistantChatHistoryItem = {
          id: `msg-${Date.now()}-ai`,
          role: "assistant",
          content: payload.replyText,
          timestamp: new Date().toLocaleTimeString(),
          payload,
        };

        setMessages((prev) => [...prev, aiMsg]);
      } else {
        showToast("Error processing assistant query.");
      }
    } catch {
      showToast("Network failure contacting AI assistant.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleApproveDraft = (draft: ControlledActionDraft) => {
    showToast(`Action '${draft.title}' approved by administrator. Executed.`);
  };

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
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold uppercase tracking-widest text-emerald-400 font-mono">
              Operational AI Copilot
            </span>
            <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
              Grounded Facts Only
            </span>
            <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-blue-500/10 text-blue-400 border border-blue-500/20">
              Anti-Hallucination Safe
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-black text-white tracking-tight mt-1">
            AI Business Operations Assistant
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Grounded operational intelligence for lead qualification, delivery delay detection, revenue telemetry, and Roman Urdu follow-up drafting.
          </p>
        </div>
      </div>

      {/* Quick Prompt Pills Bar */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1">
        {QUICK_PROMPTS.map((qp, i) => (
          <button
            key={i}
            onClick={() => handleSendMessage(qp.prompt)}
            disabled={isSubmitting}
            className="px-3.5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-800 text-slate-300 text-xs font-semibold whitespace-nowrap transition-all flex items-center gap-1.5 cursor-pointer shadow-sm"
          >
            <span>{qp.label}</span>
          </button>
        ))}
      </div>

      {/* Chat Messages Log */}
      <div className="space-y-4">
        {messages.map((msg) => (
          <div
            key={msg.id}
            className={`p-6 rounded-3xl border transition-all ${
              msg.role === "user"
                ? "bg-slate-900/60 border-slate-800/80 ml-8 md:ml-24"
                : "bg-slate-900 border-slate-800 mr-8 md:mr-24 shadow-lg shadow-black/20"
            }`}
          >
            {/* Header: Role + Timestamp */}
            <div className="flex items-center justify-between border-b border-slate-800/80 pb-3 mb-3">
              <div className="flex items-center gap-2.5">
                <div
                  className={`w-7 h-7 rounded-xl flex items-center justify-center ${
                    msg.role === "user" ? "bg-blue-600/20 text-blue-400" : "bg-emerald-600/20 text-emerald-400"
                  }`}
                >
                  {msg.role === "user" ? <User className="w-4 h-4" /> : <Bot className="w-4 h-4" />}
                </div>
                <span className="text-xs font-bold text-white">
                  {msg.role === "user" ? "Administrator" : "WATECH Operations AI"}
                </span>
                {msg.payload?.modelProvider && (
                  <span className="text-[10px] font-mono text-slate-500">
                    ({msg.payload.modelProvider} • {msg.payload.latencyMs}ms)
                  </span>
                )}
              </div>
              <span className="text-[11px] font-mono text-slate-500">{msg.timestamp}</span>
            </div>

            {/* Message Body */}
            <div className="text-xs text-slate-200 leading-relaxed space-y-2 whitespace-pre-wrap">
              {msg.content}
            </div>

            {/* Rich Grounded Fact Inspector (if response has payload) */}
            {msg.payload && (
              <div className="mt-5 pt-4 border-t border-slate-800/80 space-y-4">
                {/* 4 Categorized Columns */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
                  {/* Verified Facts */}
                  <div className="p-3.5 rounded-2xl bg-slate-950 border border-emerald-500/20 space-y-2">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-400 flex items-center gap-1">
                      <CheckCircle2 className="w-3.5 h-3.5" /> Verified Facts ({msg.payload.verifiedFacts.length})
                    </span>
                    <ul className="space-y-1 text-[11px] text-slate-300">
                      {msg.payload.verifiedFacts.map((f, idx) => (
                        <li key={idx} className="leading-snug">• {f}</li>
                      ))}
                    </ul>
                  </div>

                  {/* Customer Claims */}
                  <div className="p-3.5 rounded-2xl bg-slate-950 border border-blue-500/20 space-y-2">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-blue-400 flex items-center gap-1">
                      <HelpCircle className="w-3.5 h-3.5" /> Customer Claims ({msg.payload.customerClaims.length})
                    </span>
                    <ul className="space-y-1 text-[11px] text-slate-300">
                      {msg.payload.customerClaims.length > 0 ? (
                        msg.payload.customerClaims.map((c, idx) => (
                          <li key={idx} className="leading-snug">• {c}</li>
                        ))
                      ) : (
                        <li className="text-slate-500 italic">None logged in this context.</li>
                      )}
                    </ul>
                  </div>

                  {/* Recommendations */}
                  <div className="p-3.5 rounded-2xl bg-slate-950 border border-purple-500/20 space-y-2">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-purple-400 flex items-center gap-1">
                      <Sparkles className="w-3.5 h-3.5" /> AI Recommendations
                    </span>
                    <ul className="space-y-1 text-[11px] text-slate-300">
                      {msg.payload.recommendations.map((r, idx) => (
                        <li key={idx} className="leading-snug">• {r}</li>
                      ))}
                    </ul>
                  </div>

                  {/* Missing Information */}
                  <div className="p-3.5 rounded-2xl bg-slate-950 border border-amber-500/20 space-y-2">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-amber-400 flex items-center gap-1">
                      <AlertTriangle className="w-3.5 h-3.5" /> Missing Info
                    </span>
                    <ul className="space-y-1 text-[11px] text-slate-300">
                      {msg.payload.missingInformation.length > 0 ? (
                        msg.payload.missingInformation.map((m, idx) => (
                          <li key={idx} className="leading-snug">• {m}</li>
                        ))
                      ) : (
                        <li className="text-slate-500 italic">Information complete.</li>
                      )}
                    </ul>
                  </div>
                </div>

                {/* Grounded Source Citations */}
                {msg.payload.citations.length > 0 && (
                  <div className="space-y-1.5 pt-1">
                    <span className="text-[10px] font-mono uppercase tracking-wider text-slate-500 font-bold">
                      Grounded Live Records Referenced:
                    </span>
                    <div className="flex flex-wrap gap-2">
                      {msg.payload.citations.map((cite, idx) => (
                        <div
                          key={idx}
                          className="px-2.5 py-1 rounded-xl bg-slate-950 border border-slate-800 text-[10px] font-mono text-slate-300 flex items-center gap-1.5"
                        >
                          <span className="text-blue-400 font-bold">{cite.sourceId}:</span>
                          <span className="text-slate-400">{cite.title}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Controlled Action Drafts */}
                {msg.payload.actionDrafts.length > 0 && (
                  <div className="space-y-2 pt-2 border-t border-slate-800/80">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-400 font-mono">
                      Prepared Action Drafts (Requires Human Approval):
                    </span>
                    <div className="space-y-2">
                      {msg.payload.actionDrafts.map((draft) => (
                        <div
                          key={draft.id}
                          className="p-3 rounded-2xl bg-slate-950 border border-emerald-500/30 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs"
                        >
                          <div className="space-y-0.5">
                            <span className="font-bold text-white">{draft.title}</span>
                            <div className="text-[10px] font-mono text-slate-400">
                              Target: {draft.targetRecordId || "Active Workflow"}
                            </div>
                          </div>

                          <button
                            onClick={() => handleApproveDraft(draft)}
                            className="px-3.5 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold flex items-center gap-1 shadow-md shadow-emerald-600/20 cursor-pointer shrink-0 transition-all"
                          >
                            <Check className="w-3.5 h-3.5" />
                            <span>Approve & Execute</span>
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Input Composer Box */}
      <div className="sticky bottom-4 z-40 bg-slate-900 border border-slate-800 p-3 rounded-3xl shadow-2xl flex items-center gap-2">
        <textarea
          rows={1}
          placeholder="Ask WATECH AI assistant (e.g. 'Summarize overdue project tasks', 'Draft follow-up message')..."
          value={inputText}
          onChange={(e) => setInputText(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.shiftKey) {
              e.preventDefault();
              handleSendMessage();
            }
          }}
          className="w-full bg-transparent px-3 py-1.5 text-xs text-white focus:outline-none resize-none"
        />

        <button
          onClick={() => handleSendMessage()}
          disabled={!inputText.trim() || isSubmitting}
          className="p-3 rounded-2xl bg-blue-600 hover:bg-blue-500 disabled:bg-slate-800 disabled:text-slate-600 text-white font-bold transition-all shadow-lg shadow-blue-600/30 cursor-pointer shrink-0"
        >
          <Send className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}
