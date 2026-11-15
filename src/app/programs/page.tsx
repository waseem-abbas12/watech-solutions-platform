import { Metadata } from "next";
import Link from "next/link";
import { PACKAGES } from "@/lib/catalogue-data";
import {
  CheckCircle2,
  XCircle,
  ArrowRight,
  Sliders,
  Sparkles,
  ShieldCheck,
  Check,
  AlertCircle,
} from "lucide-react";

export const metadata: Metadata = {
  title: "Stage-of-Business Growth Programs | WATECH Solutions",
  description:
    "Explore WATECH's 5 all-inclusive digital growth programs engineered for your exact business stage. From launch foundations to predictable inbound lead generation and enterprise software.",
  alternates: {
    canonical: "https://www.waseemabbas.online/programs",
  },
};

export default function ProgramsPage() {
  return (
    <main className="min-h-screen bg-slate-950 text-slate-100 pt-24 pb-20 selection:bg-blue-600 selection:text-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        {/* Top Header */}
        <div className="text-center max-w-3xl mx-auto mb-16">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-blue-500/10 border border-blue-500/30 text-blue-400 text-xs font-bold uppercase tracking-wider mb-3">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Structured Business Growth Architecture</span>
          </div>
          <h1 className="text-3xl sm:text-5xl font-black text-white tracking-tight leading-tight">
            Stage-of-Business Growth Programs
          </h1>
          <p className="text-sm sm:text-base text-slate-400 mt-3 max-w-2xl mx-auto leading-relaxed">
            Instead of fragmented freelancers and disconnected tactics, choose an integrated growth program engineered for your exact operational stage.
          </p>

          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            <Link
              href="/offer-builder"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs shadow-lg shadow-blue-600/30 transition-all hover:scale-105"
            >
              <Sliders className="w-3.5 h-3.5" />
              <span>Or Build Your Own Custom Offer</span>
            </Link>
          </div>
        </div>

        {/* 5 Packages Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8 items-stretch">
          {PACKAGES.map((pkg) => {
            const waText = `Assalam-o-Alaikum WATECH Solutions,\nI am interested in the ${pkg.name} (${pkg.badgeText}).\nPlease share full scope details and discovery session availability.`;
            const waUrl = `https://wa.me/923270831470?text=${encodeURIComponent(waText)}`;

            return (
              <div
                key={pkg.slug}
                className={`rounded-3xl border p-6 sm:p-8 flex flex-col justify-between relative transition-all duration-200 ${
                  pkg.isFeatured
                    ? "bg-slate-900 border-blue-500 shadow-2xl shadow-blue-500/10 ring-2 ring-blue-500/30"
                    : "bg-slate-900/90 border-slate-800 hover:border-slate-700"
                }`}
              >
                {pkg.isFeatured && (
                  <span className="absolute -top-3 left-1/2 -translate-x-1/2 px-3 py-1 rounded-full bg-blue-600 text-white text-[11px] font-black uppercase tracking-wider shadow-md">
                    Most Popular Choice
                  </span>
                )}

                <div>
                  {/* Stage Badge */}
                  <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-blue-400 block mb-2">
                    {pkg.badgeText}
                  </span>

                  {/* Title & Headline */}
                  <h2 className="text-xl sm:text-2xl font-black text-white mb-2">
                    {pkg.name}
                  </h2>
                  <p className="text-xs text-slate-300 mb-6 leading-relaxed">
                    {pkg.headline}
                  </p>

                  {/* Pricing Box */}
                  <div className="bg-slate-950/70 p-4 rounded-2xl border border-slate-800/80 mb-6 font-mono">
                    <span className="text-[10px] text-slate-500 block uppercase tracking-wider mb-1">
                      Program Investment
                    </span>
                    <div className="text-2xl font-black text-white">
                      {pkg.indicativeMonthlyRetainerPrice ? (
                        <>
                          <span className="text-blue-400">
                            PKR {(pkg.indicativeMonthlyRetainerPrice / 1000).toFixed(0)}k
                          </span>
                          <span className="text-xs text-slate-400 font-sans font-normal">
                            {" "}/ month
                          </span>
                        </>
                      ) : pkg.indicativeOneTimeSetupPrice ? (
                        <>
                          <span className="text-emerald-400">
                            PKR {(pkg.indicativeOneTimeSetupPrice / 1000).toFixed(0)}k
                          </span>
                          <span className="text-xs text-slate-400 font-sans font-normal">
                            {" "}one-time
                          </span>
                        </>
                      ) : (
                        <span className="text-amber-400 text-lg">Custom Quote</span>
                      )}
                    </div>
                    {pkg.indicativeOneTimeSetupPrice && pkg.indicativeMonthlyRetainerPrice && (
                      <span className="text-[11px] text-slate-400 font-sans block mt-1">
                        + PKR {(pkg.indicativeOneTimeSetupPrice / 1000).toFixed(0)}k architecture setup
                      </span>
                    )}
                  </div>

                  {/* Key Outcomes */}
                  <div className="mb-6 space-y-2">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 block mb-1">
                      Key Business Outcomes:
                    </span>
                    {pkg.keyOutcomes.map((outcome, idx) => (
                      <div key={idx} className="flex items-start gap-2 text-xs text-slate-300">
                        <Check className="w-3.5 h-3.5 text-emerald-400 shrink-0 mt-0.5" />
                        <span>{outcome}</span>
                      </div>
                    ))}
                  </div>

                  {/* Explicit Exclusions */}
                  {pkg.explicitExclusions.length > 0 && (
                    <div className="mb-6 pt-4 border-t border-slate-800 space-y-1.5">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 block mb-1">
                        Explicit Scope Firewalls:
                      </span>
                      {pkg.explicitExclusions.map((ex, idx) => (
                        <div key={idx} className="flex items-start gap-2 text-[11px] text-slate-500">
                          <XCircle className="w-3 h-3 text-slate-600 shrink-0 mt-0.5" />
                          <span>{ex}</span>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Third Party Pass-Through */}
                  {pkg.estimatedThirdPartyPassThrough && (
                    <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/25 text-[11px] text-amber-200/90 mb-6">
                      <span className="font-bold">Third-Party Pass-Through:</span>{" "}
                      {pkg.estimatedThirdPartyPassThrough}
                    </div>
                  )}
                </div>

                {/* Action Buttons */}
                <div className="pt-4 border-t border-slate-800 space-y-2.5">
                  <a
                    href={waUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full py-3.5 px-4 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs shadow-lg shadow-blue-600/30 transition-all flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <span>Choose Program</span>
                    <ArrowRight className="w-4 h-4" />
                  </a>

                  <Link
                    href={`/offer-builder?package=${pkg.slug}`}
                    className="w-full py-2.5 px-4 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white font-semibold text-xs transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <Sliders className="w-3.5 h-3.5" />
                    <span>Customize in Builder ⚙</span>
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </main>
  );
}
