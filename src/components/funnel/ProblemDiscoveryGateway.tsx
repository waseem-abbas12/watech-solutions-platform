"use client";

import React, { useState } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import {
  TrendingUp,
  Target,
  Flame,
  ShieldAlert,
  Sparkles,
  Clock,
  CheckCircle2,
  ArrowRight,
  Zap,
  BarChart3,
  Layers,
  Send,
  HelpCircle,
  Check,
  AlertCircle,
  Building2,
  Users,
} from "lucide-react";
import { trackFunnelEvent } from "@/lib/funnel-analytics";

export interface ProblemPathway {
  id: string;
  badge: string;
  problemQuestion: string;
  painSummary: string;
  rootCause: string;
  solutionStack: {
    title: string;
    description: string;
  }[];
  expectedOutcome: string;
  recommendedPackageSlug: string;
  recommendedPackageName: string;
  serviceSlugs: string[];
  accentColor: string;
  icon: React.ElementType;
}

export const PROBLEM_PATHWAYS: ProblemPathway[] = [
  {
    id: "unpredictable-leads",
    badge: "Bottleneck 01 · Inbound Flow",
    problemQuestion: "Not getting enough qualified inbound inquiries?",
    painSummary: "Relying on word-of-mouth or boosting random posts without predictable lead flow.",
    rootCause:
      "No systematic inbound acquisition architecture. Ad campaigns run without conversion-optimized landing pages or server-side tracking (Meta CAPI), causing ad networks to optimize for cheap clicks instead of high-intent paying buyers.",
    solutionStack: [
      {
        title: "Meta Ads Performance Engine",
        description: "Targeted campaigns structured around high-ticket buyers with verified audience segmentation.",
      },
      {
        title: "High-Converting Next.js Landing Pages",
        description: "Sub-second load speeds with mobile-first persuasion copy and direct WhatsApp capture.",
      },
      {
        title: "Server-Side Meta CAPI Integration",
        description: "Bypasses iOS tracking blocks to deliver 100% accurate conversion signals back to Meta.",
      },
    ],
    expectedOutcome: "Daily predictable flow of qualified phone and WhatsApp inquiries at target cost-per-lead.",
    recommendedPackageSlug: "predictable-inbound-growth",
    recommendedPackageName: "Predictable Inbound Growth™",
    serviceSlugs: ["meta-ads", "landing-pages", "meta-capi"],
    accentColor: "#2563EB",
    icon: Target,
  },
  {
    id: "low-conversion-rate",
    badge: "Bottleneck 02 · Conversion Rate",
    problemQuestion: "Getting visitors and clicks, but they don't convert into deals?",
    painSummary: "Traffic bounces before taking action or seeing your core value proposition.",
    rootCause:
      "Slow, cluttered websites loaded with generic templates where 70%+ of mobile visitors drop off within 3 seconds, combined with weak copy that fails to address customer objections or present clear commercial outcomes.",
    solutionStack: [
      {
        title: "Next.js 16 Turbo Web Platform",
        description: "Engineered for 1-second load times, instant mobile navigation, and zero layout shift.",
      },
      {
        title: "Conversion Rate Optimization (CRO)",
        description: "Heatmap tracking and active A/B testing of high-converting page elements and form fields.",
      },
      {
        title: "Direct-Response Value Proposition",
        description: "Persuasion architecture that turns casual browsers into high-intent buyers.",
      },
    ],
    expectedOutcome: "Sub-second load times and 40%+ increase in visitor-to-inquiry conversion rate.",
    recommendedPackageSlug: "digital-authority-build",
    recommendedPackageName: "Digital Authority Build™",
    serviceSlugs: ["nextjs-websites", "cro-optimization", "landing-pages"],
    accentColor: "#16A34A",
    icon: Zap,
  },
  {
    id: "unmeasurable-marketing",
    badge: "Bottleneck 03 · Attribution & ROI",
    problemQuestion: "Spending money on marketing without measurable ROI?",
    painSummary: "Burning ad budget blindly with agencies that report vanity reach instead of revenue.",
    rootCause:
      "Complete lack of end-to-end attribution. Disconnect between where ad spend goes and which specific campaigns generate actual closed revenue and cash in the bank.",
    solutionStack: [
      {
        title: "Multi-Channel Ad Attribution",
        description: "Unified Meta and Google tracking capturing lead origin, campaign ID, and cost-per-lead.",
      },
      {
        title: "Executive Business Intelligence (BI) Dashboard",
        description: "Live real-time dashboards tracking spend, inquiries, closed deals, and verified ROAS.",
      },
      {
        title: "Pass-Through Ad Management (0% Markup)",
        description: "You fund your ad account directly — zero hidden agency markups on media spend.",
      },
    ],
    expectedOutcome: "100% transparent tracking showing exact cost-per-acquisition, pipeline value, and verified ROAS.",
    recommendedPackageSlug: "predictable-inbound-growth",
    recommendedPackageName: "Predictable Inbound Growth™",
    serviceSlugs: ["meta-ads", "google-search-ppc", "bi-dashboards"],
    accentColor: "#D97706",
    icon: BarChart3,
  },
  {
    id: "weak-digital-presence",
    badge: "Bottleneck 04 · Commercial Authority",
    problemQuestion: "Weak or outdated digital presence losing credibility to competitors?",
    painSummary: "Prospective clients research you online and perceive your business as small or untrustworthy.",
    rootCause:
      "Inconsistent branding, amateur visual assets, and lack of verified social proof across Google and social channels make established businesses look second-rate, allowing competitors to win by default.",
    solutionStack: [
      {
        title: "Complete Brand Identity & Guidelines",
        description: "Modern visual language, typography, and authority tokens that command premium pricing.",
      },
      {
        title: "High-Speed Next.js Flagship Portal",
        description: "Showcases your full portfolio, certifications, team, and customer success stories.",
      },
      {
        title: "Social Authority & Video Production",
        description: "High-impact video reels and thought leadership establishing undeniable market presence.",
      },
    ],
    expectedOutcome: "Immediate commercial authority that commands premium pricing and instills instant customer confidence.",
    recommendedPackageSlug: "digital-authority-build",
    recommendedPackageName: "Digital Authority Build™",
    serviceSlugs: ["brand-identity", "nextjs-websites", "social-media-management", "ugc-creator-ads"],
    accentColor: "#9333EA",
    icon: Sparkles,
  },
  {
    id: "slow-lead-followup",
    badge: "Bottleneck 05 · Lead Latency",
    problemQuestion: "Losing hot leads because of slow, manual, or poor follow-up?",
    painSummary: "Leads go cold when sales reps take hours to reply to WhatsApp and Facebook messages.",
    rootCause:
      "Human response latency. Research proves lead conversion drops 80% after 5 minutes. Without autonomous WhatsApp systems, off-hours and weekend inquiries are permanently lost to competitors.",
    solutionStack: [
      {
        title: "24/7 WhatsApp AI Customer Qualification Bot",
        description: "Instant <30s response in Roman Urdu/English with automated catalog delivery.",
      },
      {
        title: "Visual CRM & Sales Pipeline Architecture",
        description: "Organizes leads into stages (New → Contacted → Qualified → Closed) with zero slippage.",
      },
      {
        title: "Instant Staff Alerting & Distribution",
        description: "Routes qualified buyers directly to the on-duty sales rep with full customer context.",
      },
    ],
    expectedOutcome: "Zero-latency response (<30s) 24/7 with instant qualification, rate cards, and sales rep alerting.",
    recommendedPackageSlug: "omnisync-scale",
    recommendedPackageName: "OmniSync Scale™",
    serviceSlugs: ["whatsapp-ai-bot", "crm-pipeline", "n8n-automation"],
    accentColor: "#2563EB",
    icon: Clock,
  },
  {
    id: "repetitive-operations",
    badge: "Bottleneck 06 · Operational Drag",
    problemQuestion: "Drowning in repetitive manual tasks instead of high-level scaling?",
    painSummary: "Copy-pasting data between spreadsheets, chasing unpaid invoices, and manually dispatching receipts.",
    rootCause:
      "Fragmented software silos. Information doesn't flow automatically between website, WhatsApp, billing, and accounting, forcing team members into manual data-entry bottlenecks that cause costly errors.",
    solutionStack: [
      {
        title: "n8n Autonomous Workflow Automation",
        description: "Connects web forms, WhatsApp, Google Sheets, CRM, and billing into self-operating pipelines.",
      },
      {
        title: "Automated Quotation & Invoice Engine",
        description: "Auto-generates verified PDF quotations, payment receipts, and milestone reminders.",
      },
      {
        title: "Autonomous Status Notifications",
        description: "Keeps clients updated at every project stage via automated WhatsApp notifications.",
      },
    ],
    expectedOutcome: "Saving 20+ hours per week per employee and eliminating manual human error completely.",
    recommendedPackageSlug: "omnisync-scale",
    recommendedPackageName: "OmniSync Scale™",
    serviceSlugs: ["n8n-automation", "crm-pipeline", "custom-web-apps"],
    accentColor: "#EA580C",
    icon: Layers,
  },
  {
    id: "unable-to-scale",
    badge: "Bottleneck 07 · Enterprise Scalability",
    problemQuestion: "Unable to scale existing business systems without operational chaos?",
    painSummary: "When leads or orders increase, operations break, quality slips, and customer satisfaction plunges.",
    rootCause:
      "Lack of engineered operational infrastructure. Growth requires unified architecture where customer acquisition, inventory, fulfillment, and sales tracking synchronize seamlessly without adding proportional headcount.",
    solutionStack: [
      {
        title: "Full 360° Omnichannel Marketing Engine",
        description: "Scales ad spend profitably across Meta, Google, and local search channels.",
      },
      {
        title: "Bespoke Internal Business Software",
        description: "Tailored portal for inventory tracking, field agent management, and dealer commissions.",
      },
      {
        title: "Complete CRM, Automation & Executive BI",
        description: "End-to-end operational visibility with automated SLA enforcement and pipeline forecasting.",
      },
    ],
    expectedOutcome: "A predictable, scalable enterprise operating system capable of supporting 5x-10x transaction volume.",
    recommendedPackageSlug: "market-monopoly-enterprise",
    recommendedPackageName: "Market Monopoly Enterprise™",
    serviceSlugs: ["meta-ads", "nextjs-websites", "whatsapp-ai-bot", "crm-pipeline", "custom-web-apps", "n8n-automation"],
    accentColor: "#10B981",
    icon: Building2,
  },
];

export const ProblemDiscoveryGateway: React.FC = () => {
  const [activeProblemId, setActiveProblemId] = useState<string>("unpredictable-leads");

  const currentProblem =
    PROBLEM_PATHWAYS.find((p) => p.id === activeProblemId) || PROBLEM_PATHWAYS[0];
  const IconComponent = currentProblem.icon;

  const handleSelectProblem = (problem: ProblemPathway) => {
    setActiveProblemId(problem.id);
    trackFunnelEvent("funnel_problem_selected", {
      problemId: problem.id,
      problemQuestion: problem.problemQuestion,
      recommendedPackage: problem.recommendedPackageSlug,
    });
  };

  return (
    <section id="problem-gateway" className="w-full py-16 px-4 sm:px-6 lg:px-8 bg-slate-900 border-b border-slate-800 text-white relative z-20">
      <div className="max-w-7xl mx-auto space-y-10">
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto space-y-3">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-blue-500/10 border border-blue-500/20 text-blue-400 text-xs font-mono font-bold uppercase tracking-wider">
            <HelpCircle className="w-3.5 h-3.5 text-blue-400" />
            <span>Interactive Problem Discovery Gateway</span>
          </div>
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-black text-white tracking-tight">
            Which Growth Problem Is Holding Your Business Back?
          </h2>
          <p className="text-xs sm:text-sm text-slate-400 max-w-2xl mx-auto leading-relaxed">
            We don&apos;t sell random services. Select your primary bottleneck below to discover the exact root cause, the proven WATECH solution stack, and your customized outcome pathway.
          </p>
        </div>

        {/* 7 Problem Selector Tabs */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
          {PROBLEM_PATHWAYS.map((prob, idx) => {
            const isActive = prob.id === activeProblemId;
            const ProbIcon = prob.icon;
            return (
              <button
                key={prob.id}
                onClick={() => handleSelectProblem(prob)}
                className={`p-3.5 rounded-2xl text-left transition-all duration-200 border cursor-pointer flex flex-col justify-between ${
                  isActive
                    ? "bg-slate-950 border-blue-500 shadow-xl shadow-blue-500/10 scale-[1.02]"
                    : "bg-slate-950/60 border-slate-800 hover:border-slate-700 hover:bg-slate-950/90 text-slate-400"
                } ${idx === 6 ? "sm:col-span-2 lg:col-span-2" : ""}`}
              >
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span
                      className={`text-[10px] font-mono font-bold px-1.5 py-0.5 rounded ${
                        isActive ? "bg-blue-500/20 text-blue-400" : "bg-slate-800 text-slate-400"
                      }`}
                    >
                      0{idx + 1}
                    </span>
                    <ProbIcon className={`w-4 h-4 ${isActive ? "text-blue-400" : "text-slate-500"}`} />
                  </div>
                  <h4 className={`text-xs font-bold leading-snug line-clamp-2 ${isActive ? "text-white" : "text-slate-300"}`}>
                    {prob.problemQuestion}
                  </h4>
                </div>
                <span className={`text-[10px] mt-2 font-medium ${isActive ? "text-blue-400" : "text-slate-500"}`}>
                  {prob.badge.split("·")[1]?.trim() || "Growth Bottleneck"} →
                </span>
              </button>
            );
          })}
        </div>

        {/* Detailed Solution & Outcome Card */}
        <AnimatePresence mode="wait">
          <motion.div
            key={currentProblem.id}
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -15 }}
            transition={{ duration: 0.3, ease: "easeOut" }}
            className="bg-slate-950 border border-slate-800 rounded-3xl p-6 sm:p-10 shadow-2xl space-y-8"
          >
            {/* Header: Problem Question & Pain */}
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-slate-800/80 pb-6">
              <div>
                <span className="text-[11px] font-mono font-bold text-blue-400 uppercase tracking-widest block mb-1">
                  {currentProblem.badge}
                </span>
                <h3 className="text-xl sm:text-2xl lg:text-3xl font-black text-white">
                  &ldquo;{currentProblem.problemQuestion}&rdquo;
                </h3>
                <p className="text-xs sm:text-sm text-slate-400 mt-1 italic">
                  Symptoms: {currentProblem.painSummary}
                </p>
              </div>

              <div className="shrink-0 flex flex-wrap items-center gap-2">
                <Link
                  href={`/offer-builder?problem=${currentProblem.id}&package=${currentProblem.recommendedPackageSlug}`}
                  onClick={() =>
                    trackFunnelEvent("funnel_pathway_chosen", {
                      pathway: "problem_prefilled_offer_builder",
                      problemId: currentProblem.id,
                    })
                  }
                  className="px-6 py-3 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs uppercase tracking-wider shadow-lg shadow-blue-600/25 flex items-center gap-2 transition-all cursor-pointer"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>Build Solution For This Problem</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
                <Link
                  href="/offer-builder?pathway=diagnostic"
                  className="px-4 py-3 rounded-xl bg-slate-900 hover:bg-slate-800 text-slate-300 font-bold text-xs border border-slate-800 flex items-center gap-1.5 transition-colors cursor-pointer"
                >
                  <HelpCircle className="w-3.5 h-3.5 text-slate-400" />
                  <span>Run Full Diagnostic</span>
                </Link>
              </div>
            </div>

            {/* 3-Column Diagnostic & Solution Anatomy */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {/* Col 1: Root Cause Analysis */}
              <div className="p-5 rounded-2xl bg-slate-900/80 border border-rose-500/20 space-y-3">
                <div className="flex items-center gap-2 text-rose-400 text-xs font-bold uppercase tracking-wider">
                  <ShieldAlert className="w-4 h-4" />
                  <span>The Real Root Cause</span>
                </div>
                <p className="text-xs text-slate-300 leading-relaxed">
                  {currentProblem.rootCause}
                </p>
                <div className="pt-2 border-t border-slate-800/60 text-[11px] text-slate-400">
                  <span className="font-semibold text-rose-300">Why it persists:</span> Trying to fix this with piecemeal isolated tactics burns cash without solving the systemic bottleneck.
                </div>
              </div>

              {/* Col 2: The WATECH Solution Stack */}
              <div className="p-5 rounded-2xl bg-slate-900/80 border border-blue-500/20 space-y-3">
                <div className="flex items-center gap-2 text-blue-400 text-xs font-bold uppercase tracking-wider">
                  <IconComponent className="w-4 h-4" />
                  <span>The 360° Solution Stack</span>
                </div>
                <div className="space-y-2.5">
                  {currentProblem.solutionStack.map((sol, idx) => (
                    <div key={idx} className="space-y-0.5">
                      <div className="font-bold text-white text-xs flex items-center gap-1.5">
                        <CheckCircle2 className="w-3.5 h-3.5 text-blue-400 shrink-0" />
                        <span>{sol.title}</span>
                      </div>
                      <p className="text-[11px] text-slate-400 pl-5 leading-relaxed">
                        {sol.description}
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Col 3: Concrete Outcome & Package Fit */}
              <div className="p-5 rounded-2xl bg-slate-900/80 border border-emerald-500/20 space-y-3 flex flex-col justify-between">
                <div className="space-y-3">
                  <div className="flex items-center gap-2 text-emerald-400 text-xs font-bold uppercase tracking-wider">
                    <TrendingUp className="w-4 h-4" />
                    <span>Expected Business Outcome</span>
                  </div>
                  <p className="text-xs text-slate-200 font-medium leading-relaxed">
                    {currentProblem.expectedOutcome}
                  </p>
                  <div className="p-3 rounded-xl bg-slate-950 border border-slate-800 space-y-1">
                    <span className="text-[10px] font-mono uppercase text-slate-400 block">Recommended Base Package:</span>
                    <span className="text-xs font-bold text-emerald-400 block">{currentProblem.recommendedPackageName}</span>
                  </div>
                </div>

                <Link
                  href={`/offer-builder?problem=${currentProblem.id}`}
                  className="w-full py-2.5 px-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold text-center transition-colors flex items-center justify-center gap-1.5"
                >
                  <span>Customize This Solution</span>
                  <ArrowRight className="w-3.5 h-3.5 text-slate-400" />
                </Link>
              </div>
            </div>
          </motion.div>
        </AnimatePresence>
      </div>
    </section>
  );
};
