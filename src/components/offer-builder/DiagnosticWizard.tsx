"use client";

import React, { useState } from "react";
import {
  HelpCircle,
  Sparkles,
  CheckCircle2,
  ArrowRight,
  ArrowLeft,
  Building2,
  TrendingUp,
  Target,
  Zap,
  ShieldCheck,
  RotateCcw
} from "lucide-react";
import { Service, Package, ConfiguredItemSelection } from "@/types/offer-builder";
import { SERVICES, PACKAGES } from "@/lib/catalogue-data";

interface Props {
  onApplyRecommendation: (packageSlug: string | null, serviceSelections: ConfiguredItemSelection[]) => void;
  onCancel: () => void;
}

export function DiagnosticWizard({ onApplyRecommendation, onCancel }: Props) {
  const [step, setStep] = useState<number>(1);
  const [answers, setAnswers] = useState({
    businessType: "real_estate",
    businessStage: "growing",
    primaryObjective: "leads",
    currentChallenge: "unpredictable_leads",
    existingAssets: "social_only",
    timeframe: "immediate",
  });

  const [recommendation, setRecommendation] = useState<{
    recommendedPackage: Package | null;
    recommendedServices: { service: Service; rationale: string }[];
    summary: string;
  } | null>(null);

  const calculateRecommendation = () => {
    let pkg: Package | null = null;
    const recServices: { service: Service; rationale: string }[] = [];

    // Stage & Objective matching
    if (answers.businessStage === "launch") {
      pkg = PACKAGES.find((p) => p.slug === "launchpad-foundation") || null;
    } else if (answers.primaryObjective === "leads") {
      pkg = PACKAGES.find((p) => p.slug === "predictable-inbound-growth") || null;
    } else if (answers.primaryObjective === "automation") {
      pkg = PACKAGES.find((p) => p.slug === "omnisync-scale") || null;
    } else if (answers.businessStage === "scaling") {
      pkg = PACKAGES.find((p) => p.slug === "market-monopoly-enterprise") || null;
    } else {
      pkg = PACKAGES.find((p) => p.slug === "digital-authority-build") || null;
    }

    // Individual service rationales
    if (answers.primaryObjective === "leads" || answers.currentChallenge === "unpredictable_leads") {
      const metaService = SERVICES.find((s) => s.slug === "meta-ads");
      if (metaService) {
        recServices.push({
          service: metaService,
          rationale: "Required to establish a steady, high-intent flow of phone-verified buyer leads directly from Facebook & Instagram."
        });
      }
    }

    if (answers.existingAssets === "none" || answers.existingAssets === "social_only") {
      const lpService = SERVICES.find((s) => s.slug === "landing-pages");
      if (lpService) {
        recServices.push({
          service: lpService,
          rationale: "Your ad traffic needs a high-speed landing funnel with verified conversion tracking to prevent bounce drop-offs."
        });
      }
    }

    if (answers.currentChallenge === "slow_followups" || answers.primaryObjective === "automation") {
      const waService = SERVICES.find((s) => s.slug === "whatsapp-ai-bot");
      if (waService) {
        recServices.push({
          service: waService,
          rationale: "Automates instant <30s response, sends digital catalogs, and verifies phone numbers before passing to sales reps."
        });
      }
    }

    setRecommendation({
      recommendedPackage: pkg,
      recommendedServices: recServices,
      summary: `Based on your ${answers.businessType.replace("_", " ")} business stage (${answers.businessStage}) and objective to solve ${answers.currentChallenge.replace("_", " ")}, we recommend an integrated acquisition & qualification system.`
    });
    setStep(7);
  };

  const handleApply = () => {
    if (!recommendation) return;

    const selections: ConfiguredItemSelection[] = [];
    if (recommendation.recommendedPackage) {
      recommendation.recommendedPackage.items.forEach((item) => {
        selections.push({
          serviceSlug: item.serviceSlug,
          selectedOptionId: item.selectedOptionId,
          packageId: recommendation.recommendedPackage!.id,
          isRemovableByCustomer: item.isRemovableByCustomer
        });
      });
    }

    recommendation.recommendedServices.forEach((rec) => {
      if (!selections.some((s) => s.serviceSlug === rec.service.slug)) {
        selections.push({
          serviceSlug: rec.service.slug,
          selectedOptionId: rec.service.options[0]?.id || "opt-default",
          isRemovableByCustomer: true
        });
      }
    });

    onApplyRecommendation(recommendation.recommendedPackage?.slug || null, selections);
  };

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 sm:p-10 max-w-3xl mx-auto shadow-2xl relative overflow-hidden">
      {/* Step Header */}
      <div className="flex items-center justify-between pb-6 border-b border-slate-800 mb-8">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-blue-500/10 text-blue-400 flex items-center justify-center font-bold">
            <HelpCircle className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-white">Help Me Choose — Growth Diagnostic</h2>
            <p className="text-xs text-slate-400">Answer 6 quick questions to receive a tailored recommendation.</p>
          </div>
        </div>
        <span className="text-xs font-mono font-bold text-blue-400 bg-blue-500/10 px-3 py-1 rounded-full border border-blue-500/20">
          Step {Math.min(step, 6)} of 6
        </span>
      </div>

      {/* Step 1: Business Type */}
      {step === 1 && (
        <div className="space-y-4">
          <h3 className="text-base font-bold text-white">1. What industry or commercial sector is your business in?</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
            {[
              { id: "real_estate", label: "Real Estate & PropTech", desc: "Plots, houses, plazas, residential projects" },
              { id: "furniture", label: "Furniture & Woodcraft", desc: "Chinioti Sheesham, bridal sets, custom orders" },
              { id: "events", label: "Events, Banquets & Catering", desc: "Wedding halls, marquees, catering pakwans" },
              { id: "b2b_tech", label: "B2B / Technology Services", desc: "Software, consulting, high-ticket services" },
              { id: "e_commerce", label: "E-Commerce / Direct Retail", desc: "Online physical goods, apparel, cosmetics" },
            ].map((opt) => (
              <div
                key={opt.id}
                onClick={() => setAnswers({ ...answers, businessType: opt.id })}
                className={`p-4 rounded-2xl border cursor-pointer transition-all ${
                  answers.businessType === opt.id
                    ? "bg-blue-600/10 border-blue-500 text-white shadow-md shadow-blue-500/10"
                    : "bg-slate-950 border-slate-800 text-slate-400 hover:border-slate-700 hover:text-white"
                }`}
              >
                <span className="font-bold text-sm block mb-1 text-white">{opt.label}</span>
                <span className="text-[11px] text-slate-400">{opt.desc}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Step 2: Business Stage */}
      {step === 2 && (
        <div className="space-y-4">
          <h3 className="text-base font-bold text-white">2. What is your current business stage?</h3>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
            {[
              { id: "launch", label: "Stage 1: Launch / Startup", desc: "Establishing initial digital presence and legal credibility" },
              { id: "growing", label: "Stage 2: Growing / Active", desc: "Generating revenue, but looking for predictable inbound leads" },
              { id: "scaling", label: "Stage 3: Scaling Enterprise", desc: "Expanding multiple teams, CRM, and omnichannel marketing" },
            ].map((opt) => (
              <div
                key={opt.id}
                onClick={() => setAnswers({ ...answers, businessStage: opt.id })}
                className={`p-4 rounded-2xl border cursor-pointer transition-all flex flex-col justify-between ${
                  answers.businessStage === opt.id
                    ? "bg-blue-600/10 border-blue-500 text-white shadow-md"
                    : "bg-slate-950 border-slate-800 text-slate-400 hover:border-slate-700 hover:text-white"
                }`}
              >
                <span className="font-bold text-sm text-white mb-2">{opt.label}</span>
                <span className="text-[11px] text-slate-400">{opt.desc}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Step 3: Primary Objective */}
      {step === 3 && (
        <div className="space-y-4">
          <h3 className="text-base font-bold text-white">3. What is your #1 growth objective over the next 90 days?</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
            {[
              { id: "leads", label: "Generate Verified Buyer Leads", desc: "Phone-verified buyers contacting us via WhatsApp daily" },
              { id: "authority", label: "Build Digital Authority & Brand", desc: "Modern Next.js website, Google ranking, and creative design" },
              { id: "automation", label: "Automate Lead Response & CRM", desc: "Zero-latency WhatsApp AI bot & sales pipeline tracking" },
              { id: "scale", label: "Full Omnichannel Domination", desc: "Meta, Google, TikTok, and multi-channel performance" },
            ].map((opt) => (
              <div
                key={opt.id}
                onClick={() => setAnswers({ ...answers, primaryObjective: opt.id })}
                className={`p-4 rounded-2xl border cursor-pointer transition-all ${
                  answers.primaryObjective === opt.id
                    ? "bg-blue-600/10 border-blue-500 text-white shadow-md"
                    : "bg-slate-950 border-slate-800 text-slate-400 hover:border-slate-700 hover:text-white"
                }`}
              >
                <span className="font-bold text-sm block mb-1 text-white">{opt.label}</span>
                <span className="text-[11px] text-slate-400">{opt.desc}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Step 4: Current Bottleneck */}
      {step === 4 && (
        <div className="space-y-4">
          <h3 className="text-base font-bold text-white">4. What is your single biggest current bottleneck?</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
            {[
              { id: "unpredictable_leads", label: "Unpredictable Leads & Sales", desc: "Some months are good, other months pipeline is completely dry" },
              { id: "poor_conversion", label: "Low Conversion on Ad Spend", desc: "Spending on ads but visitors bounce without inquiring" },
              { id: "slow_followups", label: "Sales Reps Take Too Long to Reply", desc: "Leads go cold before anyone calls or messages them" },
              { id: "no_digital_presence", label: "Outdated / Cluttered Website", desc: "Slow loading WordPress site that lacks professional trust" },
            ].map((opt) => (
              <div
                key={opt.id}
                onClick={() => setAnswers({ ...answers, currentChallenge: opt.id })}
                className={`p-4 rounded-2xl border cursor-pointer transition-all ${
                  answers.currentChallenge === opt.id
                    ? "bg-blue-600/10 border-blue-500 text-white shadow-md"
                    : "bg-slate-950 border-slate-800 text-slate-400 hover:border-slate-700 hover:text-white"
                }`}
              >
                <span className="font-bold text-sm block mb-1 text-white">{opt.label}</span>
                <span className="text-[11px] text-slate-400">{opt.desc}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Step 5: Existing Assets */}
      {step === 5 && (
        <div className="space-y-4">
          <h3 className="text-base font-bold text-white">5. What digital assets do you currently have in place?</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
            {[
              { id: "none", label: "Starting From Scratch", desc: "No domain, no active website, no ad accounts" },
              { id: "social_only", label: "Social Media Pages Only", desc: "Active Facebook/Instagram page, but no dedicated website" },
              { id: "wordpress_site", label: "Existing WordPress / Old Website", desc: "Have a website, but it is slow and needs modernization" },
              { id: "running_ads", label: "Already Running Paid Ads", desc: "Running ads regularly, but need CAPI & funnel optimization" },
            ].map((opt) => (
              <div
                key={opt.id}
                onClick={() => setAnswers({ ...answers, existingAssets: opt.id })}
                className={`p-4 rounded-2xl border cursor-pointer transition-all ${
                  answers.existingAssets === opt.id
                    ? "bg-blue-600/10 border-blue-500 text-white shadow-md"
                    : "bg-slate-950 border-slate-800 text-slate-400 hover:border-slate-700 hover:text-white"
                }`}
              >
                <span className="font-bold text-sm block mb-1 text-white">{opt.label}</span>
                <span className="text-[11px] text-slate-400">{opt.desc}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Step 6: Desired Timeframe */}
      {step === 6 && (
        <div className="space-y-4">
          <h3 className="text-base font-bold text-white">6. How quickly do you want this growth system deployed?</h3>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
            {[
              { id: "immediate", label: "High-Velocity (1–2 Weeks)", desc: "Ready to delegate assets and launch immediately" },
              { id: "month", label: "Within 30 Days", desc: "Planning for the upcoming month / seasonal launch" },
              { id: "exploring", label: "Exploring Scenarios", desc: "Gathering proposals and pricing for budget approval" },
            ].map((opt) => (
              <div
                key={opt.id}
                onClick={() => setAnswers({ ...answers, timeframe: opt.id })}
                className={`p-4 rounded-2xl border cursor-pointer transition-all flex flex-col justify-between ${
                  answers.timeframe === opt.id
                    ? "bg-blue-600/10 border-blue-500 text-white shadow-md"
                    : "bg-slate-950 border-slate-800 text-slate-400 hover:border-slate-700 hover:text-white"
                }`}
              >
                <span className="font-bold text-sm text-white mb-2">{opt.label}</span>
                <span className="text-[11px] text-slate-400">{opt.desc}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Step 7: Recommendation Result */}
      {step === 7 && recommendation && (
        <div className="space-y-6">
          <div className="p-5 rounded-2xl bg-blue-950/40 border border-blue-500/30 text-xs space-y-2">
            <span className="font-mono text-blue-400 uppercase font-bold flex items-center gap-1.5 text-[11px]">
              <Sparkles className="w-3.5 h-3.5" /> Tailored Architecture Rationale
            </span>
            <p className="text-slate-200 leading-relaxed font-sans">{recommendation.summary}</p>
          </div>

          {recommendation.recommendedPackage && (
            <div className="p-6 rounded-3xl bg-slate-950 border border-slate-800 space-y-3">
              <span className="px-2.5 py-0.5 rounded text-[10px] font-mono font-bold bg-blue-500/10 text-blue-400 border border-blue-500/20 uppercase">
                Recommended Core Package
              </span>
              <h4 className="text-xl font-bold text-white">{recommendation.recommendedPackage.name}</h4>
              <p className="text-xs text-slate-400 leading-relaxed">{recommendation.recommendedPackage.headline}</p>
            </div>
          )}

          <div className="space-y-3">
            <h4 className="text-xs font-mono uppercase tracking-wider text-slate-400 font-bold">
              Specific Capabilities & Rationale
            </h4>
            <div className="space-y-2.5">
              {recommendation.recommendedServices.map((rec, idx) => (
                <div key={idx} className="p-4 rounded-2xl bg-slate-950 border border-slate-800 text-xs space-y-1">
                  <div className="font-bold text-white text-sm flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-400" /> {rec.service.name}
                  </div>
                  <p className="text-slate-400 text-[11px] leading-relaxed pl-6">
                    <strong className="text-blue-400">Why recommended:</strong> {rec.rationale}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Navigation Footer */}
      <div className="pt-8 mt-8 border-t border-slate-800 flex items-center justify-between">
        {step > 1 && step <= 6 ? (
          <button
            type="button"
            onClick={() => setStep(step - 1)}
            className="px-4 py-2 rounded-xl bg-slate-800 text-slate-300 hover:bg-slate-700 text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" /> Back
          </button>
        ) : step === 7 ? (
          <button
            type="button"
            onClick={() => setStep(1)}
            className="px-4 py-2 rounded-xl bg-slate-800 text-slate-300 hover:bg-slate-700 text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" /> Retake Diagnostic
          </button>
        ) : (
          <button
            type="button"
            onClick={onCancel}
            className="px-4 py-2 rounded-xl bg-slate-800 text-slate-300 hover:bg-slate-700 text-xs font-semibold cursor-pointer"
          >
            Cancel
          </button>
        )}

        {step < 6 ? (
          <button
            type="button"
            onClick={() => setStep(step + 1)}
            className="px-6 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs shadow-md shadow-blue-600/20 flex items-center gap-1.5 cursor-pointer"
          >
            Next Step <ArrowRight className="w-3.5 h-3.5" />
          </button>
        ) : step === 6 ? (
          <button
            type="button"
            onClick={calculateRecommendation}
            className="px-6 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs shadow-md shadow-emerald-600/20 flex items-center gap-1.5 cursor-pointer"
          >
            Generate Diagnostic Recommendations <Sparkles className="w-3.5 h-3.5" />
          </button>
        ) : (
          <button
            type="button"
            onClick={handleApply}
            className="px-6 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs shadow-md shadow-blue-600/20 flex items-center gap-1.5 cursor-pointer"
          >
            Load Into Offer Builder <ArrowRight className="w-3.5 h-3.5" />
          </button>
        )}
      </div>
    </div>
  );
}
