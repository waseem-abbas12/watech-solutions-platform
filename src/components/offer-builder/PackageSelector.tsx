"use client";

import React from "react";
import { Package } from "@/types/offer-builder";
import { Sparkles, Layers, CheckCircle2, RotateCcw } from "lucide-react";

interface PackageSelectorProps {
  packages: Package[];
  activePackageSlug: string | null;
  onSelectPackage: (pkg: Package) => void;
  onResetBlankCanvas: () => void;
}

export function PackageSelector({
  packages,
  activePackageSlug,
  onSelectPackage,
  onResetBlankCanvas,
}: PackageSelectorProps) {
  return (
    <div className="w-full bg-slate-900 border border-slate-800 rounded-3xl p-5 sm:p-6 mb-8 shadow-xl">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-5 pb-4 border-b border-slate-800">
        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-500/10 border border-blue-500/30 text-blue-400 text-xs font-bold uppercase tracking-wider mb-1.5">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Ready-Made Growth Starting Points</span>
          </div>
          <h2 className="text-lg sm:text-xl font-black text-white tracking-tight">
            Start from an Approved Package or Build from Scratch
          </h2>
        </div>

        {activePackageSlug && (
          <button
            type="button"
            onClick={onResetBlankCanvas}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-semibold text-slate-400 hover:text-white bg-slate-800 hover:bg-slate-700 transition-colors cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Clear to Blank Canvas</span>
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
        {packages.map((pkg) => {
          const isSelected = activePackageSlug === pkg.slug;
          return (
            <button
              key={pkg.slug}
              type="button"
              onClick={() => onSelectPackage(pkg)}
              className={`text-left p-4 rounded-2xl border transition-all cursor-pointer relative flex flex-col justify-between ${
                isSelected
                  ? "bg-blue-600/15 border-blue-500 text-white shadow-lg shadow-blue-500/10 ring-2 ring-blue-500/30"
                  : "bg-slate-950/60 border-slate-800/90 text-slate-300 hover:border-slate-700 hover:bg-slate-950"
              }`}
            >
              {pkg.isFeatured && (
                <span className="absolute -top-2.5 right-3 px-2 py-0.5 rounded-full bg-blue-600 text-[10px] font-black uppercase tracking-wider text-white shadow-sm">
                  Popular
                </span>
              )}
              <div>
                <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-blue-400 block mb-1">
                  {pkg.stageTarget}
                </span>
                <div className="font-bold text-sm text-white leading-snug mb-1">
                  {pkg.name}
                </div>
                <div className="text-[11px] text-slate-400 line-clamp-2 leading-relaxed mb-3">
                  {pkg.headline}
                </div>
              </div>

              <div className="pt-2 border-t border-slate-800/80 flex items-center justify-between text-xs">
                <span className="font-mono font-bold text-blue-400">
                  {pkg.indicativeMonthlyRetainerPrice
                    ? `PKR ${(pkg.indicativeMonthlyRetainerPrice / 1000).toFixed(0)}k/mo`
                    : pkg.indicativeOneTimeSetupPrice
                    ? `PKR ${(pkg.indicativeOneTimeSetupPrice / 1000).toFixed(0)}k one-time`
                    : "Custom Quote"}
                </span>
                {isSelected && <CheckCircle2 className="w-4 h-4 text-blue-400" />}
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
