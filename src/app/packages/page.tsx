"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  Rocket,
  ShieldCheck,
  TrendingUp,
  Layers,
  Crown,
  Check,
  ArrowRight,
  Sparkles,
  HelpCircle,
  Clock,
  CheckCircle2,
  AlertCircle
} from "lucide-react";
import { PACKAGES } from "@/lib/catalogue-data";

export default function PackagesPage() {
  const [selectedCurrency, setSelectedCurrency] = useState<"PKR" | "USD">("PKR");

  const formatPrice = (pkrAmount: number) => {
    if (selectedCurrency === "USD") {
      return `$${Math.round(pkrAmount / 280).toLocaleString()}`;
    }
    return `PKR ${pkrAmount.toLocaleString()}`;
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 font-sans">
      {/* Hero Section */}
      <section className="relative pt-24 pb-16 px-4 sm:px-6 lg:px-8 border-b border-slate-800/80 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-b from-blue-600/10 via-slate-950 to-slate-950 pointer-events-none" />
        <div className="max-w-5xl mx-auto text-center relative z-10 space-y-4">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-mono font-bold bg-blue-500/10 text-blue-400 border border-blue-500/20">
            <Sparkles className="w-3.5 h-3.5" /> 5 Approved Commercial Systems
          </div>
          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-black text-white tracking-tight">
            Engineered Growth Packages
          </h1>
          <p className="text-base sm:text-lg text-slate-400 max-w-2xl mx-auto leading-relaxed">
            Stop buying disconnected marketing tasks. WATECH packages combine strategy, digital assets, paid acquisition, and CRM automation into one unified business growth engine.
          </p>

          <div className="flex items-center justify-center gap-4 pt-4">
            <Link
              href="/offer-builder"
              className="px-6 py-3 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-bold text-sm transition-all shadow-lg shadow-blue-600/20 flex items-center gap-2"
            >
              Custom Offer Builder <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              href="/how-it-works"
              className="px-6 py-3 rounded-xl bg-slate-900 hover:bg-slate-800 text-slate-300 font-bold text-sm border border-slate-700 transition-all"
            >
              How It Works
            </Link>
          </div>
        </div>
      </section>

      {/* 5 Packages Grid */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        <div className="space-y-12">
          {PACKAGES.map((pkg, idx) => {
            const isFeatured = pkg.id === "pkg-predictable-inbound";
            return (
              <div
                key={pkg.id}
                className={`relative rounded-3xl p-6 sm:p-10 border transition-all ${
                  isFeatured
                    ? "bg-slate-900 border-blue-500 shadow-2xl shadow-blue-500/10"
                    : "bg-slate-900/60 border-slate-800 hover:border-slate-700"
                }`}
              >
                {isFeatured && (
                  <div className="absolute -top-3.5 right-8 px-4 py-1 rounded-full text-xs font-mono font-bold bg-blue-600 text-white shadow-md">
                    MOST POPULAR FOR ACQUISITION
                  </div>
                )}

                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                  {/* Package Metadata & Core Value */}
                  <div className="lg:col-span-5 space-y-4">
                    <span className="px-3 py-1 rounded-md text-[11px] font-mono font-bold bg-blue-500/10 text-blue-400 border border-blue-500/20 uppercase">
                      {pkg.badgeText}
                    </span>
                    <h2 className="text-2xl sm:text-3xl font-black text-white">{pkg.name}</h2>
                    <p className="text-sm font-semibold text-slate-300 leading-snug">{pkg.headline}</p>
                    <p className="text-xs text-slate-400 leading-relaxed">{pkg.idealCustomerProfile}</p>

                    <div className="p-4 rounded-2xl bg-slate-950/80 border border-slate-800 space-y-2">
                      <span className="text-[11px] font-mono uppercase text-rose-400 font-bold flex items-center gap-1.5">
                        <AlertCircle className="w-3.5 h-3.5" /> Core Problem Solved:
                      </span>
                      <p className="text-xs text-slate-300 leading-relaxed">{pkg.primaryProblemSolved}</p>
                    </div>

                    <div className="pt-2">
                      <Link
                        href={`/offer-builder?package=${pkg.slug}`}
                        className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs shadow-md transition-all"
                      >
                        Select & Customize Offer <ArrowRight className="w-4 h-4" />
                      </Link>
                    </div>
                  </div>

                  {/* Deliverables & Services Scope */}
                  <div className="lg:col-span-7 space-y-6 lg:border-l lg:border-slate-800 lg:pl-8">
                    <div>
                      <h3 className="text-xs font-mono uppercase tracking-wider text-slate-400 font-bold mb-3">
                        Key Deliverables & Business Outcomes
                      </h3>
                      <ul className="space-y-2.5">
                        {pkg.keyOutcomes.map((outcome, oIdx) => (
                          <li key={oIdx} className="flex items-start gap-2.5 text-xs text-slate-200">
                            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                            <span>{outcome}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    {/* Included Services */}
                    <div>
                      <h3 className="text-xs font-mono uppercase tracking-wider text-slate-400 font-bold mb-3">
                        Included Modular Services
                      </h3>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                        {pkg.items.map((item, iIdx) => (
                          <div
                            key={iIdx}
                            className="p-3 rounded-xl bg-slate-950 border border-slate-800 text-xs text-slate-300 flex items-center justify-between"
                          >
                            <span className="font-semibold text-white capitalize">
                              {item.serviceSlug.replace(/-/g, " ")}
                            </span>
                            <span className="text-[10px] font-mono text-blue-400">
                              {item.isRemovableByCustomer ? "Optional Toggle" : "Core Anchor"}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* 3-Bucket Pricing Principle Notice */}
                    <div className="p-3.5 rounded-xl bg-blue-950/30 border border-blue-500/20 text-[11px] text-slate-300 flex items-center justify-between">
                      <div>
                        <span className="text-blue-400 font-bold">Transparent 3-Bucket Accounting:</span>
                        <p className="text-slate-400 mt-0.5">
                          One-time setup fee + Monthly agency retainer. Ad budgets (Meta/Google) remain 100% pass-through.
                        </p>
                      </div>
                      <Link
                        href={`/offer-builder?package=${pkg.slug}`}
                        className="text-blue-400 hover:text-white font-mono font-bold underline shrink-0 ml-4"
                      >
                        View Live Breakdown
                      </Link>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Package Comparison Table */}
      <section className="py-16 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto border-t border-slate-800">
        <div className="text-center space-y-3 mb-12">
          <h2 className="text-2xl sm:text-3xl font-black text-white">Compare Package Scope</h2>
          <p className="text-xs text-slate-400 max-w-xl mx-auto">
            Choose the scope that matches your current business stage, operational capacity, and growth horizon.
          </p>
        </div>

        <div className="border border-slate-800 rounded-3xl overflow-hidden bg-slate-900/40">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-950 text-slate-400 font-semibold border-b border-slate-800">
                <tr>
                  <th className="p-4">Capability & Scope</th>
                  <th className="p-4 text-center">Launchpad</th>
                  <th className="p-4 text-center">Authority</th>
                  <th className="p-4 text-center text-blue-400">Inbound Growth</th>
                  <th className="p-4 text-center">OmniSync</th>
                  <th className="p-4 text-center">Enterprise</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60 font-sans">
                <tr className="hover:bg-slate-800/20">
                  <td className="p-4 font-semibold text-white">Target Business Stage</td>
                  <td className="p-4 text-center text-slate-400">Launch</td>
                  <td className="p-4 text-center text-slate-400">Credibility</td>
                  <td className="p-4 text-center font-bold text-blue-300">Acquisition</td>
                  <td className="p-4 text-center text-slate-400">Multi-Channel</td>
                  <td className="p-4 text-center text-slate-400">Monopoly</td>
                </tr>
                <tr className="hover:bg-slate-800/20">
                  <td className="p-4 font-semibold text-white">High-Speed Landing Page / Web</td>
                  <td className="p-4 text-center text-emerald-400"><Check className="w-4 h-4 mx-auto" /></td>
                  <td className="p-4 text-center text-emerald-400"><Check className="w-4 h-4 mx-auto" /></td>
                  <td className="p-4 text-center text-emerald-400"><Check className="w-4 h-4 mx-auto" /></td>
                  <td className="p-4 text-center text-emerald-400"><Check className="w-4 h-4 mx-auto" /></td>
                  <td className="p-4 text-center text-emerald-400"><Check className="w-4 h-4 mx-auto" /></td>
                </tr>
                <tr className="hover:bg-slate-800/20">
                  <td className="p-4 font-semibold text-white">Meta / Google Ads Performance</td>
                  <td className="p-4 text-center text-slate-600">—</td>
                  <td className="p-4 text-center text-slate-600">—</td>
                  <td className="p-4 text-center text-emerald-400"><Check className="w-4 h-4 mx-auto" /></td>
                  <td className="p-4 text-center text-emerald-400"><Check className="w-4 h-4 mx-auto" /></td>
                  <td className="p-4 text-center text-emerald-400"><Check className="w-4 h-4 mx-auto" /></td>
                </tr>
                <tr className="hover:bg-slate-800/20">
                  <td className="p-4 font-semibold text-white">Server-Side CAPI & Offline Tracking</td>
                  <td className="p-4 text-center text-slate-600">—</td>
                  <td className="p-4 text-center text-slate-600">—</td>
                  <td className="p-4 text-center text-emerald-400"><Check className="w-4 h-4 mx-auto" /></td>
                  <td className="p-4 text-center text-emerald-400"><Check className="w-4 h-4 mx-auto" /></td>
                  <td className="p-4 text-center text-emerald-400"><Check className="w-4 h-4 mx-auto" /></td>
                </tr>
                <tr className="hover:bg-slate-800/20">
                  <td className="p-4 font-semibold text-white">CRM Pipeline & WhatsApp Automations</td>
                  <td className="p-4 text-center text-slate-600">—</td>
                  <td className="p-4 text-center text-slate-600">—</td>
                  <td className="p-4 text-center text-slate-600">Optional</td>
                  <td className="p-4 text-center text-emerald-400"><Check className="w-4 h-4 mx-auto" /></td>
                  <td className="p-4 text-center text-emerald-400"><Check className="w-4 h-4 mx-auto" /></td>
                </tr>
                <tr className="hover:bg-slate-800/20">
                  <td className="p-4 font-semibold text-white">Dedicated Growth Engineer & SLA</td>
                  <td className="p-4 text-center text-slate-600">—</td>
                  <td className="p-4 text-center text-slate-600">—</td>
                  <td className="p-4 text-center text-slate-400">Weekly</td>
                  <td className="p-4 text-center text-emerald-400">Dedicated</td>
                  <td className="p-4 text-center text-emerald-400">VIP 2h SLA</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* Bottom CTA */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 border-t border-slate-800 bg-gradient-to-t from-blue-950/20 to-slate-950 text-center space-y-4">
        <h2 className="text-3xl font-black text-white">Need a Bespoke Combination?</h2>
        <p className="text-sm text-slate-400 max-w-lg mx-auto">
          Don&apos;t fit into a standard package? Use our interactive Custom Offer Builder to combine exact services with transparent pricing.
        </p>
        <div className="pt-2">
          <Link
            href="/offer-builder"
            className="px-8 py-3.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-bold text-sm shadow-xl shadow-blue-600/20 transition-all inline-flex items-center gap-2"
          >
            Launch Custom Offer Builder <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </section>
    </div>
  );
}
