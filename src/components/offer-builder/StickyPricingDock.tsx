"use client";

import React, { useState } from "react";
import { CalculatedOfferPricing } from "@/types/offer-builder";
import {
  Calculator,
  ArrowRight,
  ShieldCheck,
  AlertCircle,
  ChevronUp,
  ChevronDown,
  BookmarkCheck,
  Check,
} from "lucide-react";

interface StickyPricingDockProps {
  pricing: CalculatedOfferPricing;
  itemCount: number;
  onProceedToReview: () => void;
  onSaveDraft: () => void;
  isDraftSaved: boolean;
  isLoading: boolean;
}

export function StickyPricingDock({
  pricing,
  itemCount,
  onProceedToReview,
  onSaveDraft,
  isDraftSaved,
  isLoading,
}: StickyPricingDockProps) {
  const [isMobileDrawerOpen, setIsMobileDrawerOpen] = useState(false);

  return (
    <>
      {/* ================= DESKTOP STICKY DOCK (Right Column) ================= */}
      <div className="hidden lg:block sticky top-24 w-full bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-2xl text-left">
        <div className="flex items-center justify-between pb-4 border-b border-slate-800 mb-5">
          <div className="flex items-center gap-2">
            <Calculator className="w-4 h-4 text-blue-400" />
            <h3 className="text-sm font-bold uppercase tracking-wider text-white">
              Transparent Offer Breakdown
            </h3>
          </div>
          <span className="px-2.5 py-0.5 rounded-full bg-blue-500/20 text-blue-400 font-mono font-bold text-xs">
            {itemCount} {itemCount === 1 ? "Item" : "Items"}
          </span>
        </div>

        {itemCount === 0 ? (
          <div className="py-8 text-center text-slate-500 text-xs leading-relaxed">
            <p>Your custom offer is empty.</p>
            <p className="mt-1 text-slate-400">
              Select services from the left canvas or choose a Ready-Made Package.
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {/* Bucket 1: One-Time */}
            <div className="bg-slate-950/60 p-3.5 rounded-2xl border border-slate-800/80">
              <span className="text-[10px] font-mono uppercase tracking-wider text-slate-400 block mb-1">
                Bucket 1 · One-Time Architecture
              </span>
              <div className="text-xl font-black font-mono text-emerald-400">
                {pricing.oneTimeSetupTotal > 0
                  ? `PKR ${pricing.oneTimeSetupTotal.toLocaleString()}`
                  : "PKR 0"}
              </div>
              <span className="text-[11px] text-slate-500 mt-0.5 block">
                Brand, Web engineering & setup
              </span>
            </div>

            {/* Bucket 2: Monthly Retainer */}
            <div className="bg-slate-950/60 p-3.5 rounded-2xl border border-slate-800/80">
              <span className="text-[10px] font-mono uppercase tracking-wider text-slate-400 block mb-1">
                Bucket 2 · Monthly Agency Retainer
              </span>
              <div className="text-xl font-black font-mono text-blue-400">
                {pricing.monthlyRetainerTotal > 0
                  ? `PKR ${pricing.monthlyRetainerTotal.toLocaleString()}/mo`
                  : pricing.requiresDiscoveryQuote
                  ? "Custom Quote"
                  : "PKR 0"}
              </div>
              <span className="text-[11px] text-slate-500 mt-0.5 block">
                Paid ads, optimization & bots
              </span>
            </div>

            {/* Bucket 3: Third-Party Pass-Through */}
            <div className="p-3 rounded-2xl bg-amber-500/10 border border-amber-500/25 text-[11px] text-amber-200/90 leading-relaxed">
              <span className="font-bold block text-amber-300 mb-0.5">
                Bucket 3 · Third-Party Pass-Through:
              </span>
              Media ad spend (~PKR {pricing.thirdPartyExpenses.estimatedMediaAdSpend.toLocaleString()}/mo) is paid directly by you to Meta/Google.
            </div>

            {/* Primary Action Button */}
            <button
              type="button"
              onClick={onProceedToReview}
              disabled={isLoading || itemCount === 0}
              className="w-full py-4 px-6 rounded-2xl bg-blue-600 hover:bg-blue-500 disabled:opacity-50 text-white font-bold text-sm shadow-xl shadow-blue-600/30 transition-all flex items-center justify-center gap-2 cursor-pointer mt-4"
            >
              <span>Review & Confirm Offer Blueprint</span>
              <ArrowRight className="w-4 h-4" />
            </button>

            {/* Save Draft Button */}
            <button
              type="button"
              onClick={onSaveDraft}
              className="w-full py-2.5 px-4 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white text-xs font-semibold transition-colors flex items-center justify-center gap-2 cursor-pointer"
            >
              {isDraftSaved ? (
                <>
                  <Check className="w-3.5 h-3.5 text-emerald-400" />
                  <span className="text-emerald-400">Draft Saved Locally</span>
                </>
              ) : (
                <>
                  <BookmarkCheck className="w-3.5 h-3.5" />
                  <span>Save Progress to Device</span>
                </>
              )}
            </button>
          </div>
        )}
      </div>

      {/* ================= MOBILE BOTTOM STICKY BAR / DRAWER ================= */}
      <div className="lg:hidden fixed bottom-14 left-0 right-0 z-40 bg-slate-900 border-t border-slate-800 shadow-2xl p-4">
        <div className="max-w-md mx-auto flex items-center justify-between gap-3">
          <div
            onClick={() => setIsMobileDrawerOpen(!isMobileDrawerOpen)}
            className="flex flex-col cursor-pointer"
          >
            <div className="flex items-center gap-1.5 text-[11px] font-bold text-slate-400">
              <span>{itemCount} Items</span>
              {isMobileDrawerOpen ? (
                <ChevronDown className="w-3.5 h-3.5" />
              ) : (
                <ChevronUp className="w-3.5 h-3.5" />
              )}
            </div>
            <div className="font-mono font-black text-sm text-white">
              {pricing.monthlyRetainerTotal > 0
                ? `PKR ${pricing.monthlyRetainerTotal.toLocaleString()}/mo`
                : pricing.oneTimeSetupTotal > 0
                ? `PKR ${pricing.oneTimeSetupTotal.toLocaleString()}`
                : "Select Services"}
            </div>
          </div>

          <button
            type="button"
            onClick={onProceedToReview}
            disabled={itemCount === 0}
            className="py-3 px-5 rounded-full bg-blue-600 hover:bg-blue-500 disabled:opacity-50 text-white font-bold text-xs shadow-lg shadow-blue-600/30 transition-all flex items-center gap-1.5 cursor-pointer shrink-0"
          >
            <span>Review Offer</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Mobile Expanded Drawer Sheet */}
        {isMobileDrawerOpen && (
          <div className="mt-3 pt-3 border-t border-slate-800 text-left text-xs space-y-2 animate-in slide-in-from-bottom-2 duration-150">
            <div className="flex justify-between text-slate-300">
              <span>One-Time Setup:</span>
              <span className="font-mono font-bold text-emerald-400">
                PKR {pricing.oneTimeSetupTotal.toLocaleString()}
              </span>
            </div>
            <div className="flex justify-between text-slate-300">
              <span>Monthly Retainer:</span>
              <span className="font-mono font-bold text-blue-400">
                PKR {pricing.monthlyRetainerTotal.toLocaleString()}/mo
              </span>
            </div>
            <div className="text-[10px] text-amber-300 bg-amber-500/10 p-2 rounded-lg">
              Media spend is paid directly to Meta/Google by your card.
            </div>
          </div>
        )}
      </div>
    </>
  );
}
