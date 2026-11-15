"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import {
  Plug,
  CheckCircle2,
  AlertTriangle,
  RefreshCw,
  Key,
  ShieldCheck,
  Send,
  ExternalLink,
  Lock,
  Eye,
  EyeOff,
  Power,
  RotateCw,
  MessageCircle,
  Mail,
  Share2,
  Globe,
  CreditCard,
  Workflow,
  Radio,
  Layers,
  Search,
  Check,
  X,
  Clock,
  Sparkles,
} from "lucide-react";
import { IntegrationDefinition, ProviderTestResult } from "@/types/integrations";

export default function AdminIntegrationsPage() {
  const [integrations, setIntegrations] = useState<IntegrationDefinition[]>([]);
  const [loading, setLoading] = useState(true);
  const [filterCategory, setFilterCategory] = useState<string>("all");
  const [searchQuery, setSearchQuery] = useState<string>("");

  // Testing & Modal State
  const [testingId, setTestingId] = useState<string | null>(null);
  const [testResults, setTestResults] = useState<Record<string, ProviderTestResult>>({});
  const [activeModalItem, setActiveModalItem] = useState<IntegrationDefinition | null>(null);
  const [modalMode, setModalMode] = useState<"configure" | "rotate" | null>(null);
  const [formData, setFormData] = useState<Record<string, string>>({});
  const [isSaving, setIsSaving] = useState(false);
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  const fetchIntegrations = async () => {
    try {
      setLoading(true);
      const res = await fetch("/api/admin/integrations");
      if (res.ok) {
        const data = await res.json();
        setIntegrations(data.integrations || []);
      }
    } catch (err) {
      console.error("Failed to fetch integrations", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchIntegrations();
  }, []);

  const showToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(null), 4000);
  };

  const handleTestConnection = async (id: string) => {
    try {
      setTestingId(id);
      const res = await fetch("/api/admin/integrations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "test", id }),
      });
      const data = await res.json();
      if (data.result) {
        setTestResults((prev) => ({ ...prev, [id]: data.result }));
        showToast(data.result.message);
        fetchIntegrations();
      }
    } catch {
      showToast("Network error testing integration.");
    } finally {
      setTestingId(null);
    }
  };

  const handleDisconnect = async (id: string) => {
    if (!confirm("Are you sure you want to disconnect this integration and revoke stored credentials?")) {
      return;
    }
    try {
      const res = await fetch(`/api/admin/integrations/${id}`, { method: "DELETE" });
      if (res.ok) {
        showToast("Integration disconnected and credentials purged from vault.");
        fetchIntegrations();
      }
    } catch {
      showToast("Failed to disconnect integration.");
    }
  };

  const handleSaveCredentials = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeModalItem) return;
    try {
      setIsSaving(true);
      const res = await fetch("/api/admin/integrations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "update",
          id: activeModalItem.id,
          credentials: formData,
        }),
      });
      if (res.ok) {
        showToast("Credentials encrypted with AES-256-GCM and stored in vault.");
        setActiveModalItem(null);
        setFormData({});
        fetchIntegrations();
      }
    } catch {
      showToast("Error updating credentials.");
    } finally {
      setIsSaving(false);
    }
  };

  const handleRotateKey = async (id: string, keyName: string, newToken: string) => {
    try {
      setIsSaving(true);
      const res = await fetch(`/api/admin/integrations/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "rotate", key: keyName, newToken }),
      });
      if (res.ok) {
        showToast("Token rotated and re-encrypted successfully.");
        setActiveModalItem(null);
        fetchIntegrations();
      }
    } catch {
      showToast("Failed to rotate token.");
    } finally {
      setIsSaving(false);
    }
  };

  const getIcon = (name: string) => {
    switch (name) {
      case "MessageCircle":
        return <MessageCircle className="w-5 h-5 text-emerald-400" />;
      case "Mail":
        return <Mail className="w-5 h-5 text-blue-400" />;
      case "Share2":
        return <Share2 className="w-5 h-5 text-purple-400" />;
      case "Globe":
        return <Globe className="w-5 h-5 text-amber-400" />;
      case "CreditCard":
        return <CreditCard className="w-5 h-5 text-emerald-400" />;
      case "Workflow":
        return <Workflow className="w-5 h-5 text-indigo-400" />;
      default:
        return <Plug className="w-5 h-5 text-slate-400" />;
    }
  };

  const connectedCount = integrations.filter((i) => i.status === "connected").length;
  const webhooksCount = integrations.filter((i) => i.supportsWebhooks).length;

  const filtered = integrations.filter((item) => {
    if (filterCategory !== "all" && item.category !== filterCategory) return false;
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      return (
        item.name.toLowerCase().includes(q) ||
        item.description.toLowerCase().includes(q) ||
        item.id.toLowerCase().includes(q)
      );
    }
    return true;
  });

  return (
    <div className="space-y-6">
      {/* Toast Notification */}
      {toastMsg && (
        <div className="fixed bottom-6 right-6 z-50 bg-slate-900 border border-blue-500/40 text-white px-4 py-3 rounded-2xl shadow-2xl flex items-center gap-3 font-mono text-xs">
          <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>{toastMsg}</span>
        </div>
      )}

      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold uppercase tracking-widest text-blue-400 font-mono">
              External Architecture
            </span>
            <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
              AES-256-GCM Encrypted Vault
            </span>
            <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-blue-500/10 text-blue-400 border border-blue-500/20">
              Zero Plain-Text Leak
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-black text-white tracking-tight mt-1">
            Unified Third-Party Integration Hub
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Centralized credential management, official Meta WhatsApp Cloud API, Resend email, HBL Raast, and HMAC webhook verification.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={fetchIntegrations}
            className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-900 border border-slate-800 hover:border-slate-700 text-slate-300 text-xs font-semibold cursor-pointer transition-colors"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>Sync Status</span>
          </button>
        </div>
      </div>

      {/* KPI Stats Bar */}
      <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
        <div className="bg-slate-900 border border-slate-800 p-5 rounded-2xl">
          <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Total Integrations</span>
          <div className="text-2xl font-black text-white mt-1">{integrations.length} Providers</div>
          <div className="text-[10px] text-blue-400 font-semibold mt-1">Consistent Architecture</div>
        </div>

        <div className="bg-slate-900 border border-emerald-500/30 p-5 rounded-2xl bg-gradient-to-br from-slate-900 to-emerald-950/20">
          <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-400 flex items-center gap-1">
            <CheckCircle2 className="w-3.5 h-3.5" /> Connected & Active
          </span>
          <div className="text-2xl font-black text-emerald-400 mt-1">{connectedCount} Active</div>
          <div className="text-[10px] text-emerald-500/80 font-semibold mt-1">Passing Health Checks</div>
        </div>

        <div className="bg-slate-900 border border-purple-500/30 p-5 rounded-2xl">
          <span className="text-[11px] font-bold uppercase tracking-wider text-purple-400 flex items-center gap-1">
            <Radio className="w-3.5 h-3.5" /> Webhook Pipelines
          </span>
          <div className="text-2xl font-black text-purple-400 mt-1">{webhooksCount} Endpoints</div>
          <div className="text-[10px] text-purple-300 font-semibold mt-1">HMAC-SHA256 Protected</div>
        </div>

        <div className="bg-slate-900 border border-slate-800 p-5 rounded-2xl">
          <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1">
            <Lock className="w-3.5 h-3.5" /> Security Vault
          </span>
          <div className="text-2xl font-black text-slate-200 mt-1">AES-256-GCM</div>
          <div className="text-[10px] text-slate-500 font-semibold mt-1">Zero Logging Policy</div>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
        <div className="flex items-center gap-1 overflow-x-auto w-full sm:w-auto pb-1">
          {["all", "whatsapp", "email", "meta", "google", "payment", "automation", "webhook"].map((cat) => (
            <button
              key={cat}
              onClick={() => setFilterCategory(cat)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold capitalize transition-all whitespace-nowrap ${
                filterCategory === cat
                  ? "bg-blue-600 text-white shadow-md shadow-blue-600/30"
                  : "bg-slate-900 text-slate-400 border border-slate-800 hover:text-white"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="relative w-full sm:w-64">
          <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search integrations..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-slate-900 border border-slate-800 rounded-xl pl-9 pr-3 py-1.5 text-xs text-white focus:outline-none focus:border-blue-500"
          />
        </div>
      </div>

      {/* Integrations Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {filtered.map((item) => {
          const testRes = testResults[item.id];
          const isTesting = testingId === item.id;

          return (
            <div
              key={item.id}
              className="bg-slate-900 border border-slate-800 hover:border-slate-700/80 rounded-3xl p-6 flex flex-col justify-between transition-all space-y-4"
            >
              <div className="space-y-3">
                {/* Top Row: Icon + Status */}
                <div className="flex items-start justify-between gap-3">
                  <div className="w-10 h-10 rounded-2xl bg-slate-950 border border-slate-800 flex items-center justify-center shrink-0">
                    {getIcon(item.iconName)}
                  </div>
                  <div>
                    {item.status === "connected" && (
                      <span className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 flex items-center gap-1 font-mono">
                        <CheckCircle2 className="w-3 h-3" />
                        Connected
                      </span>
                    )}
                    {item.status === "disconnected" && (
                      <span className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-slate-800 text-slate-400 border border-slate-700 font-mono">
                        Disconnected
                      </span>
                    )}
                    {item.status === "error" && (
                      <span className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-rose-500/10 text-rose-400 border border-rose-500/20 font-mono flex items-center gap-1">
                        <AlertTriangle className="w-3 h-3" />
                        Error
                      </span>
                    )}
                  </div>
                </div>

                {/* Name & Description */}
                <div>
                  <h3 className="text-sm font-bold text-white tracking-tight">{item.name}</h3>
                  <p className="text-xs text-slate-400 mt-1 leading-relaxed">{item.description}</p>
                </div>

                {/* Required Scopes */}
                <div className="space-y-1">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 font-mono">
                    Scopes / Permissions:
                  </span>
                  <div className="flex flex-wrap gap-1">
                    {item.requiredScopes.map((scope) => (
                      <span
                        key={scope}
                        className="px-2 py-0.5 rounded-md bg-slate-950 text-[10px] font-mono text-slate-300 border border-slate-800"
                      >
                        {scope}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Masked Credentials Preview */}
                <div className="p-3 rounded-2xl bg-slate-950 border border-slate-800/80 space-y-1.5 font-mono text-[11px]">
                  {item.fields.map((f) => (
                    <div key={f.key} className="flex justify-between items-center text-slate-400">
                      <span className="text-[10px] text-slate-500">{f.label}:</span>
                      <span className="text-slate-300 font-bold">
                        {f.maskedValue || (f.type === "password" ? "Not Configured" : "None")}
                      </span>
                    </div>
                  ))}
                </div>

                {/* Webhook Path if Supported */}
                {item.supportsWebhooks && item.webhookPath && (
                  <div className="text-[10px] font-mono text-slate-500 flex items-center gap-1.5 truncate">
                    <Radio className="w-3 h-3 text-purple-400 shrink-0" />
                    <span className="truncate">{item.webhookPath}</span>
                  </div>
                )}

                {/* Live Test Status Result */}
                {testRes && (
                  <div
                    className={`p-2.5 rounded-xl border text-[11px] font-mono ${
                      testRes.success
                        ? "bg-emerald-500/10 border-emerald-500/20 text-emerald-300"
                        : "bg-rose-500/10 border-rose-500/20 text-rose-300"
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-bold">{testRes.success ? "Ping OK" : "Ping Failed"}</span>
                      <span>{testRes.latencyMs}ms</span>
                    </div>
                    <div className="text-[10px] mt-0.5 text-slate-400">{testRes.message}</div>
                  </div>
                )}
              </div>

              {/* Action Buttons */}
              <div className="pt-4 border-t border-slate-800 flex items-center justify-between gap-2">
                <button
                  onClick={() => handleTestConnection(item.id)}
                  disabled={isTesting}
                  className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer"
                >
                  <Send className={`w-3 h-3 ${isTesting ? "animate-spin" : ""}`} />
                  <span>{isTesting ? "Testing..." : "Test Ping"}</span>
                </button>

                <div className="flex items-center gap-1">
                  <button
                    onClick={() => {
                      setActiveModalItem(item);
                      setModalMode("configure");
                      setFormData({});
                    }}
                    className="px-3 py-1.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold flex items-center gap-1 shadow-md shadow-blue-600/20 cursor-pointer"
                  >
                    <Key className="w-3 h-3" />
                    <span>Config</span>
                  </button>

                  {item.status === "connected" && (
                    <button
                      onClick={() => handleDisconnect(item.id)}
                      title="Disconnect & Revoke"
                      className="p-2 rounded-xl bg-slate-800 hover:bg-rose-500/20 text-slate-400 hover:text-rose-400 transition-colors cursor-pointer"
                    >
                      <Power className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Configuration & Token Rotation Modal */}
      {activeModalItem && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl max-w-lg w-full p-6 space-y-5 shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-5 h-5 text-emerald-400" />
                <div>
                  <h3 className="text-sm font-bold text-white">Configure {activeModalItem.name}</h3>
                  <span className="text-[10px] font-mono text-slate-400">Client-Side Zero Plain Text Guarantee</span>
                </div>
              </div>
              <button
                onClick={() => setActiveModalItem(null)}
                className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveCredentials} className="space-y-4">
              <div className="p-3 rounded-2xl bg-slate-950 border border-slate-800 text-[11px] text-slate-400 space-y-1 font-mono">
                <span className="text-emerald-400 font-bold">Encrypted at Rest (AES-256-GCM):</span>
                <p>
                  Tokens are never stored in plain text and are not returned in frontend payload responses. Secret values are masked automatically.
                </p>
              </div>

              {activeModalItem.fields.map((field) => (
                <div key={field.key} className="space-y-1 text-xs">
                  <label className="font-semibold text-slate-300 block">{field.label}</label>
                  {field.type === "textarea" ? (
                    <textarea
                      rows={3}
                      placeholder={field.placeholder}
                      value={formData[field.key] || ""}
                      onChange={(e) => setFormData({ ...formData, [field.key]: e.target.value })}
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-xs text-white font-mono focus:outline-none focus:border-blue-500"
                    />
                  ) : (
                    <input
                      type={field.type}
                      placeholder={field.placeholder}
                      value={formData[field.key] || ""}
                      onChange={(e) => setFormData({ ...formData, [field.key]: e.target.value })}
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white font-mono focus:outline-none focus:border-blue-500"
                    />
                  )}
                  {field.maskedValue && (
                    <span className="text-[10px] text-slate-500 font-mono block">
                      Currently stored: {field.maskedValue}
                    </span>
                  )}
                </div>
              ))}

              <div className="pt-4 border-t border-slate-800 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setActiveModalItem(null)}
                  className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSaving}
                  className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold flex items-center gap-1.5 shadow-lg shadow-blue-600/30 cursor-pointer"
                >
                  <Lock className="w-3.5 h-3.5" />
                  <span>{isSaving ? "Encrypting..." : "Encrypt & Save"}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
