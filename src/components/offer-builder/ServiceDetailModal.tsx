"use client";

import React from "react";
import { Service } from "@/types/offer-builder";
import { X, CheckCircle2, Clock, ShieldCheck, Sparkles, AlertCircle } from "lucide-react";

interface ServiceDetailModalProps {
  service: Service | null;
  onClose: () => void;
  onSelectService: (serviceSlug: string) => void;
  isSelected: boolean;
}

export function ServiceDetailModal({
  service,
  onClose,
  onSelectService,
  isSelected,
}: ServiceDetailModalProps) {
  if (!service) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="relative w-full max-w-2xl bg-slate-900 border border-slate-800 rounded-3xl p-6 sm:p-8 max-h-[90vh] overflow-y-auto shadow-2xl text-left">
        {/* Close Button */}
        <button
          type="button"
          onClick={onClose}
          className="absolute top-5 right-5 p-2 rounded-full text-slate-400 hover:text-white bg-slate-800/80 hover:bg-slate-700 transition-colors cursor-pointer"
          aria-label="Close details"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Header */}
        <div className="mb-6 pr-8">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-500/10 border border-blue-500/30 text-blue-400 text-xs font-bold uppercase tracking-wider mb-2">
            <span>{service.categorySlug.replace("-", " ")}</span>
          </div>
          <h2 className="text-xl sm:text-2xl font-black text-white tracking-tight">
            {service.name}
          </h2>
          <p className="text-sm text-slate-400 mt-1 leading-relaxed">
            {service.shortTagline}
          </p>
        </div>

        {/* Full Description */}
        <div className="bg-slate-950/60 p-4 rounded-2xl border border-slate-800 mb-6">
          <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
            {service.fullDescription}
          </p>
        </div>

        {/* Deliverables List */}
        <div className="mb-6">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-3">
            What Is Included in This Service
          </h3>
          <div className="space-y-2.5">
            {service.deliverables.map((del) => (
              <div
                key={del.id}
                className="p-3 rounded-xl bg-slate-950/40 border border-slate-800/80 flex items-start gap-3"
              >
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                <div>
                  <div className="text-xs sm:text-sm font-bold text-white">
                    {del.title}
                  </div>
                  <div className="text-xs text-slate-400 mt-0.5">
                    {del.description}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Third-Party Expenses Disclosure */}
        {service.thirdPartyPassThroughDescription && (
          <div className="p-3.5 rounded-2xl bg-amber-500/10 border border-amber-500/30 mb-6 flex items-start gap-3">
            <AlertCircle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
            <div className="text-xs text-amber-200/90 leading-relaxed">
              <span className="font-bold">Third-Party Pass-Through:</span>{" "}
              {service.thirdPartyPassThroughDescription}
            </div>
          </div>
        )}

        {/* Target Audience */}
        {service.targetAudienceTags.length > 0 && (
          <div className="mb-8">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-2">
              Ideal For
            </h3>
            <div className="flex flex-wrap gap-2">
              {service.targetAudienceTags.map((tag, i) => (
                <span
                  key={i}
                  className="px-2.5 py-1 rounded-lg bg-slate-800 text-[11px] font-semibold text-slate-300"
                >
                  {tag}
                </span>
              ))}
            </div>
          </div>
        )}

        {/* Action Row */}
        <div className="pt-4 border-t border-slate-800 flex items-center justify-between gap-4">
          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2.5 rounded-full text-xs font-semibold text-slate-400 hover:text-white bg-slate-800 transition-colors cursor-pointer"
          >
            Close
          </button>

          <button
            type="button"
            onClick={() => {
              onSelectService(service.slug);
              onClose();
            }}
            className={`px-6 py-2.5 rounded-full text-xs font-bold transition-all cursor-pointer ${
              isSelected
                ? "bg-rose-900/60 hover:bg-rose-900 text-rose-200 border border-rose-700"
                : "bg-blue-600 hover:bg-blue-500 text-white shadow-lg shadow-blue-600/30"
            }`}
          >
            {isSelected ? "Remove From Offer" : "Add to Offer +"}
          </button>
        </div>
      </div>
    </div>
  );
}
