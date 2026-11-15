"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ShieldCheck, Lock, Mail, ArrowRight, CheckCircle2, User, Building2 } from "lucide-react";
import { BrandMark } from "@/components/common/brand-logo";

export default function CustomerLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("tariq@almiraj.pk");
  const [password, setPassword] = useState("Client2026!");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setError(null);

    try {
      const res = await fetch("/api/portal/auth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "login", email, password }),
      });

      const data = await res.json();
      if (data.success && data.session) {
        localStorage.setItem("watech_customer_token", data.session.token);
        localStorage.setItem("watech_customer_session", JSON.stringify(data.session));
        router.push("/portal");
      } else {
        setError(data.error || "Invalid email or password.");
      }
    } catch {
      setError("Network error connecting to customer portal.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 flex flex-col justify-center items-center px-4 py-12 relative overflow-hidden">
      {/* Background Glow */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-blue-600/10 rounded-full blur-3xl pointer-events-none" />

      <div className="w-full max-w-md relative z-10 space-y-6">
        <div className="text-center space-y-2">
          <div className="inline-block">
            <BrandMark />
          </div>
          <div className="flex items-center justify-center gap-2 mt-3">
            <span className="px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold bg-blue-500/10 text-blue-400 border border-blue-500/20">
              Client Workspace
            </span>
            <span className="px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
              Authenticated Access
            </span>
          </div>
          <h1 className="text-2xl font-black text-white tracking-tight">Customer Portal Login</h1>
          <p className="text-xs text-slate-400">
            Access your active project milestones, commercial proposals, invoices, and brand document repository.
          </p>
        </div>

        {/* Demo Fast Login Pill */}
        <div className="bg-slate-900/80 border border-slate-800 p-3.5 rounded-2xl flex items-center justify-between text-xs font-mono">
          <div className="space-y-0.5">
            <span className="text-[10px] text-slate-500 uppercase tracking-wider block font-bold">Demo Client Account:</span>
            <span className="text-slate-300 font-bold">tariq@almiraj.pk</span>
          </div>
          <button
            type="button"
            onClick={() => {
              setEmail("tariq@almiraj.pk");
              setPassword("Client2026!");
            }}
            className="px-2.5 py-1 rounded-lg bg-blue-600/20 hover:bg-blue-600/30 text-blue-400 text-[10px] font-bold border border-blue-500/30 transition-colors cursor-pointer"
          >
            Auto-Fill Demo
          </button>
        </div>

        {error && (
          <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-400 text-xs font-mono">
            {error}
          </div>
        )}

        <form onSubmit={handleLogin} className="bg-slate-900 border border-slate-800 p-6 rounded-3xl space-y-4 shadow-2xl">
          <div className="space-y-1.5 text-xs">
            <label className="font-semibold text-slate-300 block">Work Email Address</label>
            <div className="relative">
              <Mail className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="client@company.com"
                className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-9 pr-3 py-2.5 text-xs text-white focus:outline-none focus:border-blue-500 font-mono"
              />
            </div>
          </div>

          <div className="space-y-1.5 text-xs">
            <label className="font-semibold text-slate-300 block">Portal Password</label>
            <div className="relative">
              <Lock className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-9 pr-3 py-2.5 text-xs text-white focus:outline-none focus:border-blue-500 font-mono"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold transition-all shadow-lg shadow-blue-600/30 flex items-center justify-center gap-1.5 cursor-pointer mt-2"
          >
            <span>{isSubmitting ? "Authenticating..." : "Sign In to Client Workspace"}</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </form>

        <div className="text-center text-[11px] text-slate-500 font-mono">
          Protected by WATECH PBKDF2/SHA-512 authentication & zero-leak session tokens.
        </div>
      </div>
    </div>
  );
}
