"use client";

import React, { useState } from "react";
import { Service, ConfiguredItemSelection } from "@/types/offer-builder";
import {
  CheckCircle2,
  Circle,
  ChevronDown,
  ChevronUp,
  Info,
  Clock,
  ShieldCheck,
  Sparkles,
  Plus,
  Minus,
  Check,
} from "lucide-react";

interface ServiceCardProps {
  service: Service;
  selection: ConfiguredItemSelection | undefined;
  onToggleSelect: (serviceSlug: string) => void;
  onUpdateOption: (serviceSlug: string, optionId: string) => void;
  onUpdateQuantity: (serviceSlug: string, quantity: number) => void;
  onToggleAddOn: (serviceSlug: string, addOnId: string) => void;
  onViewDetails: (service: Service) => void;
}

export function ServiceCard({
  service,
  selection,
  onToggleSelect,
  onUpdateOption,
  onUpdateQuantity,
  onToggleAddOn,
  onViewDetails,
}: ServiceCardProps) {
  const isSelected = !!selection;
  const [isExpanded, setIsExpanded] = useState(false);

  const selectedOption =
    service.options.find((o) => o.id === selection?.selectedOptionId) ||
    service.options[0];

  const oneTimePrice = selectedOption?.oneTimePriceAmount;
  const monthlyPrice = selectedOption?.monthlyRetainerAmount;

  return (
    <div
      className={`rounded-3xl border transition-all duration-200 p-5 sm:p-6 flex flex-col justify-between relative ${
        isSelected
          ? "bg-slate-900 border-blue-500 shadow-xl shadow-blue-500/10 ring-1 ring-blue-500"
          : "bg-slate-900/80 border-slate-800 hover:border-slate-700"
      }`}
    >
      <div>
        {/* Top Badges & Status */}
        <div className="flex items-center justify-between gap-2 mb-3">
          <div className="flex items-center gap-1.5 flex-wrap">
            {service.capabilityStatus === "active_in_house" && (
              <span className="px-2 py-0.5 rounded-full bg-blue-500/15 text-blue-400 text-[10px] font-bold uppercase tracking-wider flex items-center gap-1 border border-blue-500/30">
                <ShieldCheck className="w-3 h-3" />
                <span>Active In-House</span>
              </span>
            )}
            {service.capabilityStatus === "partner_assisted" && (
              <span className="px-2 py-0.5 rounded-full bg-amber-500/15 text-amber-400 text-[10px] font-bold uppercase tracking-wider border border-amber-500/30">
                Partner Assisted
              </span>
            )}
            {service.capabilityStatus === "future_capability" && (
              <span className="px-2 py-0.5 rounded-full bg-purple-500/15 text-purple-400 text-[10px] font-bold uppercase tracking-wider border border-purple-500/30">
                Future Capability
              </span>
            )}
          </div>

          <button
            type="button"
            onClick={() => onViewDetails(service)}
            className="text-slate-400 hover:text-blue-400 text-xs flex items-center gap-1 cursor-pointer transition-colors"
            title="View Full Scope & Deliverables"
          >
            <Info className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Details</span>
          </button>
        </div>

        {/* Title & Checkbox */}
        <div className="flex items-start gap-3 mb-2">
          <button
            type="button"
            onClick={() => onToggleSelect(service.slug)}
            className="mt-0.5 cursor-pointer text-slate-500 hover:text-blue-400 transition-colors shrink-0"
            aria-label={`Toggle ${service.name}`}
          >
            {isSelected ? (
              <CheckCircle2 className="w-6 h-6 text-blue-500 fill-blue-500/20" />
            ) : (
              <Circle className="w-6 h-6 text-slate-700 hover:text-slate-500" />
            )}
          </button>

          <div>
            <h3
              onClick={() => onToggleSelect(service.slug)}
              className="text-base sm:text-lg font-bold text-white hover:text-blue-400 transition-colors cursor-pointer leading-snug"
            >
              {service.name}
            </h3>
            <p className="text-xs text-slate-400 mt-1 leading-relaxed">
              {service.shortTagline}
            </p>
          </div>
        </div>

        {/* Options Selector (If Service has multiple options and is selected) */}
        {isSelected && service.options.length > 1 && (
          <div className="mt-4 pt-3 border-t border-slate-800">
            <label className="text-[11px] font-bold uppercase tracking-wider text-slate-400 block mb-2">
              Select Package Tier:
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {service.options.map((opt) => {
                const isOptActive = opt.id === selectedOption?.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => onUpdateOption(service.slug, opt.id)}
                    className={`text-left p-2.5 rounded-xl border text-xs cursor-pointer transition-all ${
                      isOptActive
                        ? "bg-blue-600/20 border-blue-500 text-white font-semibold"
                        : "bg-slate-950/40 border-slate-800 text-slate-400 hover:text-white"
                    }`}
                  >
                    <div className="font-bold">{opt.name}</div>
                    <div className="text-[10px] text-slate-400 line-clamp-1 mt-0.5">
                      {opt.description}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Deliverables Accordion */}
        <div className="mt-4 pt-3 border-t border-slate-800/80">
          <button
            type="button"
            onClick={() => setIsExpanded(!isExpanded)}
            className="flex items-center justify-between w-full text-xs text-slate-400 hover:text-white transition-colors cursor-pointer"
          >
            <span>Included Deliverables ({service.deliverables.length})</span>
            {isExpanded ? (
              <ChevronUp className="w-3.5 h-3.5" />
            ) : (
              <ChevronDown className="w-3.5 h-3.5" />
            )}
          </button>

          {isExpanded && (
            <div className="mt-2 space-y-1.5 pl-1">
              {service.deliverables.map((del) => (
                <div
                  key={del.id}
                  className="flex items-start gap-2 text-xs text-slate-300"
                >
                  <Check className="w-3.5 h-3.5 text-blue-400 shrink-0 mt-0.5" />
                  <span>{del.title}</span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Add-ons (If Selected and Available) */}
        {isSelected && service.addOns.length > 0 && (
          <div className="mt-3 pt-3 border-t border-slate-800">
            <label className="text-[11px] font-bold uppercase tracking-wider text-slate-400 block mb-2">
              Available Add-Ons:
            </label>
            <div className="space-y-2">
              {service.addOns.map((addon) => {
                const isAddonActive =
                  selection?.selectedAddOnIds.includes(addon.id) || false;
                return (
                  <button
                    key={addon.id}
                    type="button"
                    onClick={() => onToggleAddOn(service.slug, addon.id)}
                    className={`flex items-center justify-between w-full p-2 rounded-xl border text-xs cursor-pointer transition-all ${
                      isAddonActive
                        ? "bg-blue-600/15 border-blue-500 text-white"
                        : "bg-slate-950/50 border-slate-800 text-slate-400 hover:text-white"
                    }`}
                  >
                    <div className="flex items-center gap-2 text-left">
                      <div
                        className={`w-3.5 h-3.5 rounded-sm border flex items-center justify-center ${
                          isAddonActive
                            ? "bg-blue-500 border-blue-500 text-white"
                            : "border-slate-600"
                        }`}
                      >
                        {isAddonActive && <Check className="w-3 h-3" />}
                      </div>
                      <span>{addon.name}</span>
                    </div>
                    <span className="font-mono font-bold text-blue-400 text-[11px]">
                      +PKR {addon.oneTimePriceAmount.toLocaleString()}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* Pricing Footer */}
      <div className="mt-5 pt-3 border-t border-slate-800 flex items-center justify-between">
        <div className="flex flex-col">
          <span className="text-[10px] font-mono uppercase tracking-wider text-slate-500">
            Pricing Estimate
          </span>
          <div className="font-mono font-black text-white text-sm sm:text-base">
            {monthlyPrice !== null && monthlyPrice !== undefined ? (
              <span className="text-blue-400">
                PKR {monthlyPrice.toLocaleString()}/mo
              </span>
            ) : oneTimePrice !== null && oneTimePrice !== undefined ? (
              <span className="text-emerald-400">
                PKR {oneTimePrice.toLocaleString()} one-time
              </span>
            ) : (
              <span className="text-amber-400">Custom Quote Required</span>
            )}
          </div>
        </div>

        <button
          type="button"
          onClick={() => onToggleSelect(service.slug)}
          className={`px-3.5 py-1.5 rounded-full text-xs font-bold transition-all cursor-pointer ${
            isSelected
              ? "bg-slate-800 hover:bg-rose-950/40 text-slate-300 hover:text-rose-400 border border-slate-700"
              : "bg-blue-600 hover:bg-blue-500 text-white shadow-md shadow-blue-600/25"
          }`}
        >
          {isSelected ? "Remove Item" : "Add to Offer +"}
        </button>
      </div>
    </div>
  );
}
