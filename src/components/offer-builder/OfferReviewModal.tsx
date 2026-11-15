"use client";

import React, { useState } from "react";
import {
  ConfiguredItemSelection,
  CalculatedOfferPricing,
  Service,
} from "@/types/offer-builder";
import {
  X,
  Send,
  CheckCircle2,
  Phone,
  Building2,
  MapPin,
  User,
  ShieldCheck,
  AlertCircle,
  Sparkles,
} from "lucide-react";
import { trackFunnelEvent } from "@/lib/funnel-analytics";

interface OfferReviewModalProps {
  isOpen: boolean;
  onClose: () => void;
  selections: ConfiguredItemSelection[];
  servicesMap: Map<string, Service>;
  pricing: CalculatedOfferPricing;
  originPackageSlug?: string;
  onClearOffer: () => void;
}

export function OfferReviewModal({
  isOpen,
  onClose,
  selections,
  servicesMap,
  pricing,
  originPackageSlug,
  onClearOffer,
}: OfferReviewModalProps) {
  const [fullName, setFullName] = useState("");
  const [whatsappNumber, setWhatsappNumber] = useState("");
  const [businessName, setBusinessName] = useState("");
  const [city, setCity] = useState("Lahore");
  const [industrySector, setIndustrySector] = useState("Real Estate");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [submittedOfferId, setSubmittedOfferId] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    if (!fullName.trim() || !whatsappNumber.trim()) {
      setErrorMessage("Please provide your Full Name and WhatsApp phone number.");
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await fetch("/api/offers/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customer: {
            fullName,
            whatsappNumber,
            city,
          },
          businessProfile: {
            businessName,
            industrySector,
          },
          originPackageSlug,
          items: selections,
        }),
      });

      const json = await res.json();
      if (!res.ok || !json.success) {
        throw new Error(json.error?.message || "Failed to submit offer.");
      }

      setSubmittedOfferId(json.data.offerId);

      trackFunnelEvent("funnel_quotation_submitted", {
        offerId: json.data.offerId,
        setupTotal: pricing.oneTimeSetupTotal,
        retainerTotal: pricing.monthlyRetainerTotal,
        adSpendEstimate: pricing.thirdPartyExpenses.estimatedMediaAdSpend,
        itemCount: selections.length,
      });

      // Trigger instant WhatsApp window
      if (json.data.whatsappRedirectUrl) {
        window.open(json.data.whatsappRedirectUrl, "_blank");
      }
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : "Submission error occurred.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md animate-in fade-in duration-200">
      <div className="relative w-full max-w-2xl bg-slate-900 border border-slate-800 rounded-3xl p-6 sm:p-8 max-h-[90vh] overflow-y-auto shadow-2xl text-left text-white">
        {/* Close Button */}
        <button
          type="button"
          onClick={onClose}
          className="absolute top-5 right-5 p-2 rounded-full text-slate-400 hover:text-white bg-slate-800/80 hover:bg-slate-700 transition-colors cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>

        {submittedOfferId ? (
          /* ================= SUCCESS STATE ================= */
          <div className="py-8 text-center space-y-5 animate-in zoom-in-95 duration-200">
            <div className="w-16 h-16 rounded-full bg-emerald-500/20 text-emerald-400 border border-emerald-500/40 flex items-center justify-center mx-auto">
              <CheckCircle2 className="w-10 h-10" />
            </div>

            <div>
              <span className="text-xs font-mono font-bold uppercase tracking-wider text-emerald-400">
                Offer Blueprint Dispatched Successfully
              </span>
              <h2 className="text-2xl font-black text-white mt-1">
                Reference ID: {submittedOfferId}
              </h2>
              <p className="text-xs sm:text-sm text-slate-400 max-w-md mx-auto mt-2 leading-relaxed">
                Your custom offer configuration has been safely logged in our database and dispatched to CEO Waseem Abbas’s executive WhatsApp desk.
              </p>
            </div>

            <div className="p-4 rounded-2xl bg-slate-950/70 border border-slate-800 max-w-sm mx-auto text-xs text-slate-300">
              <div className="font-bold text-white mb-1">Expected Next Steps:</div>
              <p>
                Our senior strategist will review your technical scope and connect via WhatsApp within dispatch hours to confirm consultation availability.
              </p>
            </div>

            <div className="pt-4 flex items-center justify-center gap-3">
              <button
                type="button"
                onClick={() => {
                  onClearOffer();
                  onClose();
                }}
                className="px-6 py-2.5 rounded-full bg-slate-800 hover:bg-slate-700 text-white font-semibold text-xs transition-colors cursor-pointer"
              >
                Start a New Offer
              </button>
              <button
                type="button"
                onClick={onClose}
                className="px-6 py-2.5 rounded-full bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs transition-all cursor-pointer shadow-lg shadow-blue-600/30"
              >
                Close Window
              </button>
            </div>
          </div>
        ) : (
          /* ================= REVIEW & SUBMISSION FORM ================= */
          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-500/10 border border-blue-500/30 text-blue-400 text-xs font-bold uppercase tracking-wider mb-2">
                <Sparkles className="w-3.5 h-3.5" />
                <span>Final Scope & Quotation Dispatch</span>
              </div>
              <h2 className="text-xl sm:text-2xl font-black text-white tracking-tight">
                Review Your Customized Growth Blueprint
              </h2>
              <p className="text-xs text-slate-400 mt-1">
                Confirm your selected services and enter your contact details for direct WhatsApp dispatch.
              </p>
            </div>

            {/* Selected Items Summary */}
            <div className="bg-slate-950/80 p-4 rounded-2xl border border-slate-800 space-y-2.5 max-h-48 overflow-y-auto">
              <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                Selected Services ({selections.length}):
              </div>
              {selections.map((sel) => {
                const s = servicesMap.get(sel.serviceSlug);
                return (
                  <div
                    key={sel.serviceSlug}
                    className="flex items-center justify-between text-xs py-1 border-b border-slate-800/60 last:border-0"
                  >
                    <span className="font-semibold text-white">
                      {s?.name || sel.serviceSlug}
                    </span>
                    <span className="font-mono text-slate-400 text-[11px]">
                      {s?.pricingModelType === "monthly_retainer"
                        ? `PKR ${(s.baseMonthlyPrice || 0).toLocaleString()}/mo`
                        : s?.baseOneTimePrice
                        ? `PKR ${(s.baseOneTimePrice || 0).toLocaleString()} one-time`
                        : "Custom Quote"}
                    </span>
                  </div>
                );
              })}
            </div>

            {/* Price Aggregation */}
            <div className="grid grid-cols-2 gap-3 p-4 rounded-2xl bg-blue-950/20 border border-blue-900/40 font-mono">
              <div>
                <span className="text-[10px] text-slate-400 block uppercase">
                  One-Time Setup:
                </span>
                <span className="text-lg font-black text-emerald-400">
                  PKR {pricing.oneTimeSetupTotal.toLocaleString()}
                </span>
              </div>
              <div>
                <span className="text-[10px] text-slate-400 block uppercase">
                  Monthly Retainer:
                </span>
                <span className="text-lg font-black text-blue-400">
                  {pricing.monthlyRetainerTotal > 0
                    ? `PKR ${pricing.monthlyRetainerTotal.toLocaleString()}/mo`
                    : "Custom Quote"}
                </span>
              </div>
            </div>

            {/* Contact Input Fields */}
            <div className="space-y-4 pt-2">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-semibold text-slate-300 block mb-1.5">
                    Your Full Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="e.g. Waseem Abbas"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-sm text-white placeholder-slate-600 focus:outline-none focus:border-blue-500"
                  />
                </div>

                <div>
                  <label className="text-xs font-semibold text-slate-300 block mb-1.5">
                    WhatsApp Phone Number *
                  </label>
                  <input
                    type="tel"
                    required
                    value={whatsappNumber}
                    onChange={(e) => setWhatsappNumber(e.target.value)}
                    placeholder="03270831470 or +923..."
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-sm text-white placeholder-slate-600 focus:outline-none focus:border-blue-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="text-xs font-semibold text-slate-300 block mb-1.5">
                    Business / Project Name
                  </label>
                  <input
                    type="text"
                    value={businessName}
                    onChange={(e) => setBusinessName(e.target.value)}
                    placeholder="e.g. Al-Noor Developers"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-sm text-white placeholder-slate-600 focus:outline-none focus:border-blue-500"
                  />
                </div>

                <div>
                  <label className="text-xs font-semibold text-slate-300 block mb-1.5">
                    Industry Sector
                  </label>
                  <select
                    value={industrySector}
                    onChange={(e) => setIndustrySector(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-sm text-white focus:outline-none focus:border-blue-500"
                  >
                    <option value="Real Estate">Real Estate</option>
                    <option value="Furniture / Woodcraft">Furniture & Craft</option>
                    <option value="Events & Banquets">Events & Banquets</option>
                    <option value="E-Commerce Retail">E-Commerce Retail</option>
                    <option value="Professional Services">Services / Clinic</option>
                    <option value="Other">Other Enterprise</option>
                  </select>
                </div>

                <div>
                  <label className="text-xs font-semibold text-slate-300 block mb-1.5">
                    City
                  </label>
                  <input
                    type="text"
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    placeholder="Lahore / Islamabad"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-sm text-white placeholder-slate-600 focus:outline-none focus:border-blue-500"
                  />
                </div>
              </div>
            </div>

            {errorMessage && (
              <div className="p-3 rounded-xl bg-rose-500/15 border border-rose-500/30 text-rose-400 text-xs flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{errorMessage}</span>
              </div>
            )}

            {/* Submission CTA */}
            <div className="pt-3 border-t border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-4">
              <span className="text-[11px] text-slate-500">
                🔒 Direct encrypted dispatch to WhatsApp desk. Zero spam.
              </span>

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full sm:w-auto px-8 py-3.5 rounded-full bg-blue-600 hover:bg-blue-500 disabled:opacity-50 text-white font-bold text-xs shadow-xl shadow-blue-600/30 transition-all flex items-center justify-center gap-2 cursor-pointer"
              >
                {isSubmitting ? (
                  <span>Processing Blueprint...</span>
                ) : (
                  <>
                    <span>Confirm & Dispatch to WhatsApp</span>
                    <Send className="w-4 h-4" />
                  </>
                )}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
