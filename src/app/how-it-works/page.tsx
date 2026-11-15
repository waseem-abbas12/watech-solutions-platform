"use client";

import React from "react";
import Link from "next/link";
import {
  Search,
  Compass,
  Zap,
  TrendingUp,
  ArrowRight,
  ShieldCheck,
  CheckCircle2,
  Clock,
  Sparkles,
  FileCheck2,
  Lock,
  BarChart3
} from "lucide-react";

export default function HowItWorksPage() {
  const steps = [
    {
      number: "01",
      title: "Diagnostic & Forensic Growth Audit",
      subtitle: "Uncovering the real reason your business is plateauing.",
      icon: Search,
      badge: "Week 1",
      description:
        "We don't guess or sell pre-packaged templates. We audit your entire business customer journey: where your prospects come from, where they drop off, how your sales team follows up, and why your paid ads or website fail to convert.",
      deliverables: [
        "Forensic Funnel & Ad Account Health Audit",
        "Competitor Market Positioning & Pricing Analysis",
        "Clear Identification of Revenue Bottlenecks",
        "Actionable Growth Roadmap with Expected Timelines"
      ]
    },
    {
      number: "02",
      title: "System Architecture & Offer Engineering",
      subtitle: "Designing a customer journey that prospects cannot ignore.",
      icon: Compass,
      badge: "Week 2",
      description:
        "Great marketing fails if your offer is generic. We help you structure irresistible commercial propositions, plan the technical tracking architecture (Meta Server-Side CAPI, Google GTM), and map the CRM pipeline.",
      deliverables: [
        "Compelling Core Offer & Value Proposition Blueprint",
        "Wireframes and High-Converting Page Layouts",
        "Tracking & Data Architecture (Server-Side Conversion API)",
        "Formal Transparent Scope with Explicit Deliverables & Exclusions"
      ]
    },
    {
      number: "03",
      title: "High-Velocity Sprint Execution",
      subtitle: "Building the digital assets, tracking, and campaigns.",
      icon: Zap,
      badge: "Weeks 3–4",
      description:
        "Our engineering and marketing team executes in focused two-week sprints. We build modern Next.js landing pages, design high-CTR performance creatives, configure automated WhatsApp CRM sequences, and connect secure zero-password partner delegations.",
      deliverables: [
        "Production Next.js 16 Web Application / Landing Funnel",
        "Full Meta / Google Performance Ad Campaign Launch",
        "WhatsApp Business CRM Auto-Responder Pipelines",
        "Zero-Password Asset Delegation (Meta Partner ID 923270831470)"
      ]
    },
    {
      number: "04",
      title: "Omnichannel Conversion & Systematic Scale",
      subtitle: "Iterating on live commercial data to drive compounding returns.",
      icon: TrendingUp,
      badge: "Ongoing / Retainer",
      description:
        "Launch is day one. Once traffic flows, we continuously monitor cost-per-acquisition (CPA), conversion rates, and sales team close rates. We eliminate underperforming creatives and double down on proven winners.",
      deliverables: [
        "Weekly Growth Sprints & Performance Reviews",
        "Transparent Reporting: Client Ad Spend Separated from Agency Fee",
        "Continuous Split Testing of Headlines, Angles, and Offers",
        "Dedicated Engineering Support with Strict SLAs"
      ]
    }
  ];

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 font-sans">
      {/* Hero Header */}
      <section className="relative pt-24 pb-16 px-4 sm:px-6 lg:px-8 border-b border-slate-800/80 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-b from-blue-600/10 via-slate-950 to-slate-950 pointer-events-none" />
        <div className="max-w-4xl mx-auto text-center relative z-10 space-y-4">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-mono font-bold bg-blue-500/10 text-blue-400 border border-blue-500/20">
            <Sparkles className="w-3.5 h-3.5" /> Engineered Methodology
          </div>
          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-black text-white tracking-tight">
            How WATECH Delivers 360° Growth
          </h1>
          <p className="text-base sm:text-lg text-slate-400 max-w-2xl mx-auto leading-relaxed">
            No secret tricks or vanity metrics. Here is the exact 4-phase engineering framework we use to turn fragmented marketing into a predictable revenue system.
          </p>
        </div>
      </section>

      {/* 4 Phases Detailed Timeline */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 max-w-5xl mx-auto">
        <div className="space-y-12">
          {steps.map((step, idx) => {
            const Icon = step.icon;
            return (
              <div
                key={step.number}
                className="p-8 sm:p-10 rounded-3xl bg-slate-900/60 border border-slate-800 relative overflow-hidden space-y-6 hover:border-slate-700 transition-all shadow-xl"
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-800/80">
                  <div className="flex items-center gap-4">
                    <span className="font-mono text-3xl sm:text-4xl font-black text-blue-500/40">
                      {step.number}
                    </span>
                    <div>
                      <span className="px-2.5 py-0.5 rounded text-[10px] font-mono font-bold bg-blue-500/10 text-blue-400 border border-blue-500/20 uppercase">
                        {step.badge}
                      </span>
                      <h2 className="text-xl sm:text-2xl font-bold text-white mt-1">{step.title}</h2>
                    </div>
                  </div>
                  <div className="p-3 rounded-2xl bg-slate-950 border border-slate-800 self-start sm:self-auto">
                    <Icon className="w-6 h-6 text-blue-400" />
                  </div>
                </div>

                <p className="text-sm font-semibold text-slate-300 leading-relaxed">{step.subtitle}</p>
                <p className="text-xs text-slate-400 leading-relaxed">{step.description}</p>

                <div className="pt-2">
                  <h3 className="text-xs font-mono uppercase tracking-wider text-slate-400 font-bold mb-3">
                    Deliverables & Milestones
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {step.deliverables.map((item, dIdx) => (
                      <div
                        key={dIdx}
                        className="p-3 rounded-xl bg-slate-950/80 border border-slate-800 text-xs text-slate-200 flex items-start gap-2"
                      >
                        <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                        <span>{item}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Core Principles */}
      <section className="py-16 px-4 sm:px-6 lg:px-8 max-w-6xl mx-auto border-t border-slate-800">
        <div className="text-center space-y-3 mb-12">
          <h2 className="text-2xl sm:text-3xl font-black text-white">Our Non-Negotiable Standards</h2>
          <p className="text-xs text-slate-400 max-w-xl mx-auto">
            What sets WATECH apart from traditional agencies that sell hours without accountability.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="p-6 rounded-2xl bg-slate-900 border border-slate-800 space-y-3">
            <ShieldCheck className="w-6 h-6 text-emerald-400" />
            <h3 className="font-bold text-white text-base">Zero Credential Sharing</h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              We never ask for your personal Facebook, Instagram, or hosting passwords. All assets are safely delegated via Meta Business Manager ID 923270831470 and standard DNS CNAMEs.
            </p>
          </div>

          <div className="p-6 rounded-2xl bg-slate-900 border border-slate-800 space-y-3">
            <BarChart3 className="w-6 h-6 text-blue-400" />
            <h3 className="font-bold text-white text-base">Pass-Through Ad Spend</h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              Your advertising budget is charged directly to your own business credit card by Meta or Google. WATECH charges only for strategy and execution, never skimming your media spend.
            </p>
          </div>

          <div className="p-6 rounded-2xl bg-slate-900 border border-slate-800 space-y-3">
            <FileCheck2 className="w-6 h-6 text-purple-400" />
            <h3 className="font-bold text-white text-base">Explicit Scope & Exclusions</h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              Every quotation explicitly lists what is included and what is excluded. No surprise add-ons, hidden hosting fees, or sudden invoice expansions mid-project.
            </p>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 border-t border-slate-800 bg-gradient-to-t from-blue-950/20 to-slate-950 text-center space-y-4">
        <h2 className="text-3xl font-black text-white">Ready to Engineer Your Growth Engine?</h2>
        <p className="text-sm text-slate-400 max-w-lg mx-auto">
          Explore our pre-configured packages or use the Custom Offer Builder to get an exact transparent quotation for your business.
        </p>
        <div className="pt-2 flex flex-wrap items-center justify-center gap-4">
          <Link
            href="/packages"
            className="px-6 py-3.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs shadow-lg shadow-blue-600/20 transition-all inline-flex items-center gap-2"
          >
            Explore 5 Packages <ArrowRight className="w-4 h-4" />
          </Link>
          <Link
            href="/offer-builder"
            className="px-6 py-3.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-slate-300 font-bold text-xs border border-slate-700 transition-all"
          >
            Custom Offer Builder
          </Link>
        </div>
      </section>
    </div>
  );
}
