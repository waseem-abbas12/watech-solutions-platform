"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  FolderKanban,
  Building2,
  Sofa,
  UtensilsCrossed,
  ArrowRight,
  Sparkles,
  ExternalLink,
  CheckCircle2,
  Code2,
  Layers,
  ShieldCheck
} from "lucide-react";

export default function PortfolioPage() {
  const [filter, setFilter] = useState<string>("all");

  const caseStudies = [
    {
      id: "cs-almiraj",
      client: "Al-Miraj Wood Crafts Chiniot",
      industry: "Handcrafted Luxury Furniture",
      category: "furniture",
      headline: "Connecting Chinioti Artisanal Heritage with Global Overseas Inbound Buyers",
      challenge:
        "Al-Miraj had a 40-year generational reputation for carving pure seasoned Sheesham and Walnut furniture in Chiniot. However, overseas Pakistanis in the UK, UAE, and USA had no reliable, transparent digital portal to inspect carved suites, customize polishes, and calculate international freight, resulting in reliance on local intermediaries.",
      solution:
        "WATECH engineered a modern Next.js 16 interactive luxury showcase with zoomable 4K carved woodwork details, dynamic WhatsApp inquiry routing per product SKU, and a Meta performance ad strategy targeting diaspora homeowners in London, Dubai, and New York.",
      techStack: ["Next.js 16", "Tailwind CSS 4", "Meta Conversions API (CAPI)", "WhatsApp Cloud API", "Cloudflare CDN"],
      deliverables: [
        "High-performance luxury furniture showcase portal",
        "SKU-level dynamic WhatsApp consultation deep-links",
        "Meta Ads creative suite targeting overseas homeowners",
        "Zero-password partner delegation via Meta Business Manager"
      ],
      portalLink: "/furniture"
    },
    {
      id: "cs-urbanliving",
      client: "Urban Living Real Estate",
      industry: "Real Estate & PropTech",
      category: "real_estate",
      headline: "Replacing Unqualified Form Junk with Pre-Screened High-Ticket Investor Inquiries",
      challenge:
        "Urban Living was running standard Facebook lead forms for 1-Kanal luxury villas and commercial plots in Islamabad and Rawalpindi. Over 75% of submissions were accidental taps, wrong phone numbers, or low-budget browsers that burned out sales agents with pointless cold calls.",
      solution:
        "WATECH built a multi-step property qualification landing page with an interactive PropTech ROI calculator. Prospects were required to specify budget brackets, investment timeframes, and verify their phone via WhatsApp before triggering a qualified lead event via Server-Side CAPI.",
      techStack: ["Next.js 16", "TypeScript Strict", "Interactive ROI Engine", "Meta Server-Side CAPI", "CRM Pipeline"],
      deliverables: [
        "Two-step investor qualification landing funnel",
        "Dynamic Real Estate ROI & Installment Calculator",
        "Server-Side CAPI preventing browser ad-blocker drop-offs",
        "Automated CRM lead distribution to certified consultants"
      ],
      portalLink: "/real-estate"
    },
    {
      id: "cs-royalpalace",
      client: "Royal Palace Banquets & Catering",
      industry: "Events, Hospitality & Marquees",
      category: "events",
      headline: "Digitizing Wedding Hall Reservations and Menu Package Quotations",
      challenge:
        "During peak winter wedding seasons in Lahore and Faisalabad, banquet management relied on paper registers. Inquiries from families asking for per-head menu rates, hall availability, and decor charges took hours to calculate manually, causing brides and families to book rival venues.",
      solution:
        "WATECH architected an instant event booking and per-head menu calculator. Families can select hall size, customize wedding buffet courses (Biryani, Mutton Qorma, Continental), calculate exact sales tax, and receive an instant PDF estimate via WhatsApp.",
      techStack: ["Next.js 16", "App Router", "Menu Costing Engine", "Automated PDF Generator", "WhatsApp Cloud API"],
      deliverables: [
        "Interactive hall capacity & date availability checker",
        "Dynamic per-head catering cost and tax calculator",
        "Instant WhatsApp automated quotation dispatch",
        "Operations desk tracking pending deposits and tasting dates"
      ],
      portalLink: "/events"
    }
  ];

  const filtered = filter === "all" ? caseStudies : caseStudies.filter((cs) => cs.category === filter);

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 font-sans">
      {/* Hero Header */}
      <section className="relative pt-24 pb-16 px-4 sm:px-6 lg:px-8 border-b border-slate-800/80 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-b from-blue-600/10 via-slate-950 to-slate-950 pointer-events-none" />
        <div className="max-w-4xl mx-auto text-center relative z-10 space-y-4">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-mono font-bold bg-blue-500/10 text-blue-400 border border-blue-500/20">
            <Sparkles className="w-3.5 h-3.5" /> Commercial Case Studies
          </div>
          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-black text-white tracking-tight">
            Proven Systems. Real Deliverables.
          </h1>
          <p className="text-base sm:text-lg text-slate-400 max-w-2xl mx-auto leading-relaxed">
            We don&apos;t invent fake testimonials or vanity screenshots. Explore real, functional systems engineered by WATECH across Pakistan&apos;s key commercial sectors.
          </p>

          {/* Filter Pills */}
          <div className="flex flex-wrap items-center justify-center gap-2 pt-4">
            {[
              { id: "all", label: "All Case Studies" },
              { id: "furniture", label: "Furniture & Woodcraft" },
              { id: "real_estate", label: "Real Estate & PropTech" },
              { id: "events", label: "Events & Hospitality" },
            ].map((f) => (
              <button
                key={f.id}
                onClick={() => setFilter(f.id)}
                className={`px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                  filter === f.id
                    ? "bg-blue-600 text-white shadow-md shadow-blue-600/20"
                    : "bg-slate-900 text-slate-400 hover:text-white border border-slate-800"
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Case Studies List */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 max-w-6xl mx-auto space-y-12">
        {filtered.map((cs) => (
          <div
            key={cs.id}
            className="p-8 sm:p-10 rounded-3xl bg-slate-900/60 border border-slate-800 space-y-6 hover:border-slate-700 transition-all shadow-xl"
          >
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-800/80">
              <div>
                <span className="text-[11px] font-mono uppercase tracking-wider text-blue-400 font-bold block mb-1">
                  {cs.industry}
                </span>
                <h2 className="text-2xl sm:text-3xl font-black text-white">{cs.client}</h2>
              </div>
              <Link
                href={cs.portalLink}
                className="px-4 py-2 rounded-xl bg-slate-950 border border-slate-800 hover:border-blue-500/60 text-xs font-bold text-slate-300 hover:text-white transition-all flex items-center gap-1.5 self-start sm:self-auto"
              >
                Inspect Sector Portal <ExternalLink className="w-3.5 h-3.5" />
              </Link>
            </div>

            <p className="text-base font-bold text-slate-200 leading-snug">{cs.headline}</p>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 text-xs leading-relaxed">
              <div className="space-y-2">
                <span className="font-mono uppercase text-rose-400 font-bold text-[11px] block">
                  The Business Challenge:
                </span>
                <p className="text-slate-400">{cs.challenge}</p>
              </div>

              <div className="space-y-2">
                <span className="font-mono uppercase text-emerald-400 font-bold text-[11px] block">
                  The WATECH Solution:
                </span>
                <p className="text-slate-400">{cs.solution}</p>
              </div>
            </div>

            {/* Deliverables List */}
            <div className="pt-2">
              <span className="text-[11px] font-mono uppercase tracking-wider text-slate-400 font-bold block mb-3">
                Architectural Deliverables
              </span>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {cs.deliverables.map((item, dIdx) => (
                  <div
                    key={dIdx}
                    className="p-3 rounded-xl bg-slate-950 border border-slate-800/80 text-xs text-slate-200 flex items-start gap-2"
                  >
                    <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                    <span>{item}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Tech Stack Badges */}
            <div className="pt-4 border-t border-slate-800/60 flex flex-wrap items-center gap-2">
              <span className="text-[11px] font-mono text-slate-500 mr-2">Verified Stack:</span>
              {cs.techStack.map((tech, tIdx) => (
                <span
                  key={tIdx}
                  className="px-2.5 py-1 rounded-lg text-[10px] font-mono bg-slate-950 border border-slate-800 text-slate-300"
                >
                  {tech}
                </span>
              ))}
            </div>
          </div>
        ))}
      </section>

      {/* Bottom CTA */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 border-t border-slate-800 bg-gradient-to-t from-blue-950/20 to-slate-950 text-center space-y-4">
        <h2 className="text-3xl font-black text-white">Need a Solution Engineered for Your Sector?</h2>
        <p className="text-sm text-slate-400 max-w-lg mx-auto">
          Talk directly with our technical leadership to audit your existing pipeline and craft a customized growth strategy.
        </p>
        <div className="pt-2 flex flex-wrap items-center justify-center gap-4">
          <Link
            href="/contact"
            className="px-6 py-3.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs shadow-lg shadow-blue-600/20 transition-all inline-flex items-center gap-2"
          >
            Book Free Diagnostic Consultation <ArrowRight className="w-4 h-4" />
          </Link>
          <Link
            href="/offer-builder"
            className="px-6 py-3.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-slate-300 font-bold text-xs border border-slate-700 transition-all"
          >
            Build Custom Offer
          </Link>
        </div>
      </section>
    </div>
  );
}
