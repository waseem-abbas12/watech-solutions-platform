"use client";

import React, { useState, useEffect, useMemo, useRef } from "react";
import {
  Service,
  ServiceCategory,
  Package,
  DependencyRule,
  ConfiguredItemSelection,
  CalculatedOfferPricing,
} from "@/types/offer-builder";
import {
  calculateAuthoritativePricing,
  SERVICES,
  SERVICE_CATEGORIES,
  PACKAGES,
  DEPENDENCY_RULES,
} from "@/lib/catalogue-data";
import { PackageSelector } from "./PackageSelector";
import { CategoryFilterTabs } from "./CategoryFilterTabs";
import { ServiceCard } from "./ServiceCard";
import { ServiceDetailModal } from "./ServiceDetailModal";
import { DependencyAdvisoryModal } from "./DependencyAdvisoryModal";
import { StickyPricingDock } from "./StickyPricingDock";
import { OfferReviewModal } from "./OfferReviewModal";
import { DiagnosticWizard } from "./DiagnosticWizard";
import { Sparkles, Layers, Sliders, CheckCircle2, Target, X } from "lucide-react";
import { PROBLEM_PATHWAYS, ProblemPathway } from "@/components/funnel/ProblemDiscoveryGateway";
import { trackFunnelEvent } from "@/lib/funnel-analytics";

const STORAGE_KEY = "watech_offer_builder_draft_v1";

interface OfferBuilderRootProps {
  initialPackageSlug?: string;
  initialProblemSlug?: string;
  initialPathway?: "packages" | "custom" | "diagnostic";
}

export function OfferBuilderRoot({
  initialPackageSlug,
  initialProblemSlug,
  initialPathway,
}: OfferBuilderRootProps) {
  // 1. Core Selection State
  const [selections, setSelections] = useState<ConfiguredItemSelection[]>([]);
  const [activePackageSlug, setActivePackageSlug] = useState<string | null>(
    initialPackageSlug || null
  );
  const [pathway, setPathway] = useState<"packages" | "custom" | "diagnostic">(
    initialPathway || (initialPackageSlug ? "packages" : "custom")
  );
  const [loadedProblem, setLoadedProblem] = useState<ProblemPathway | null>(null);

  // 2. UI Filtering & Search State
  const [activeCategorySlug, setActiveCategorySlug] = useState<string>("all");
  const [searchQuery, setSearchQuery] = useState<string>("");

  // 3. Modals & Drawer State
  const [selectedDetailService, setSelectedDetailService] = useState<Service | null>(null);
  const [activeAdvisoryRule, setActiveAdvisoryRule] = useState<DependencyRule | null>(null);
  const [dismissedRuleCodes, setDismissedRuleCodes] = useState<Set<string>>(new Set());
  const [userAnswers, setUserAnswers] = useState<Record<string, string>>({});
  const [isReviewModalOpen, setIsReviewModalOpen] = useState<boolean>(false);
  const [isDraftSaved, setIsDraftSaved] = useState<boolean>(false);

  // Lookup map for fast retrieval
  const servicesMap = useMemo(() => {
    return new Map(SERVICES.map((s) => [s.slug, s]));
  }, []);

  // 4. Rehydrate Draft or Preload Problem/Package on Mount
  useEffect(() => {
    try {
      if (initialProblemSlug) {
        const foundProb = PROBLEM_PATHWAYS.find((p) => p.id === initialProblemSlug);
        if (foundProb) {
          setLoadedProblem(foundProb);
          setPathway("custom");
          const preloaded: ConfiguredItemSelection[] = foundProb.serviceSlugs.map((slug) => {
            const s = servicesMap.get(slug);
            return {
              serviceSlug: slug,
              selectedOptionId: s?.options[0]?.id || "default",
              quantity: 1,
              selectedDeliverableIds: [],
              selectedAddOnIds: [],
            };
          });
          setSelections(preloaded);
          setActivePackageSlug(null);
          trackFunnelEvent("funnel_problem_selected", {
            problemId: foundProb.id,
            itemCount: preloaded.length,
          });
          return;
        }
      }

      if (initialPackageSlug) {
        const pkg = PACKAGES.find((p) => p.slug === initialPackageSlug);
        if (pkg) {
          loadPackage(pkg);
          setPathway("packages");
          return;
        }
      }

      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed.selections) && parsed.selections.length > 0) {
          setSelections(parsed.selections);
          setActivePackageSlug(parsed.activePackageSlug || null);
          setIsDraftSaved(true);
        }
      }
    } catch (e) {
      console.warn("Failed to rehydrate offer builder draft", e);
    }
  }, [initialPackageSlug, initialProblemSlug, servicesMap]);

  // 5. Debounced LocalStorage Auto-Save
  useEffect(() => {
    const timer = setTimeout(() => {
      if (selections.length > 0) {
        try {
          localStorage.setItem(
            STORAGE_KEY,
            JSON.stringify({
              selections,
              activePackageSlug,
              timestamp: Date.now(),
            })
          );
          setIsDraftSaved(true);
        } catch (e) {
          console.warn("Autosave storage full or disabled", e);
        }
      } else {
        localStorage.removeItem(STORAGE_KEY);
        setIsDraftSaved(false);
      }
    }, 600);

    return () => clearTimeout(timer);
  }, [selections, activePackageSlug]);

  // 6. Authoritative Pricing Calculation
  const pricingSummary: CalculatedOfferPricing = useMemo(() => {
    return calculateAuthoritativePricing(selections);
  }, [selections]);

  // 7. Dynamic Dependency Rule Evaluation
  useEffect(() => {
    const selectedSlugs = new Set(selections.map((s) => s.serviceSlug));

    for (const rule of DEPENDENCY_RULES) {
      if (!rule.isActive || dismissedRuleCodes.has(rule.ruleCode)) continue;

      if (selectedSlugs.has(rule.triggerServiceSlug)) {
        if (rule.conditionOperator === "NOT_CONTAINS") {
          const hasTarget = rule.targetConditionServiceSlugs.some((target) =>
            selectedSlugs.has(target)
          );
          if (!hasTarget) {
            setActiveAdvisoryRule(rule);
            break;
          }
        }
      }
    }
  }, [selections, dismissedRuleCodes]);

  // 8. Package Loading Logic
  const loadPackage = (pkg: Package) => {
    const newSelections: ConfiguredItemSelection[] = pkg.items.map((item) => ({
      serviceSlug: item.serviceSlug,
      selectedOptionId: item.selectedOptionId,
      quantity: 1,
      selectedDeliverableIds: [],
      selectedAddOnIds: [],
      isLockedFromRemoval: !item.isRemovableByCustomer,
    }));

    setSelections(newSelections);
    setActivePackageSlug(pkg.slug);
  };

  // 9. Reset to Blank Canvas
  const resetBlankCanvas = () => {
    setSelections([]);
    setActivePackageSlug(null);
    localStorage.removeItem(STORAGE_KEY);
    setIsDraftSaved(false);
  };

  // 10. Toggle Service Selection
  const handleToggleSelect = (serviceSlug: string) => {
    setSelections((prev) => {
      const exists = prev.find((s) => s.serviceSlug === serviceSlug);
      if (exists) {
        // Remove item
        return prev.filter((s) => s.serviceSlug !== serviceSlug);
      } else {
        // Add item with default option
        const service = servicesMap.get(serviceSlug);
        const defaultOptionId = service?.options[0]?.id || "default";
        return [
          ...prev,
          {
            serviceSlug,
            selectedOptionId: defaultOptionId,
            quantity: 1,
            selectedDeliverableIds: [],
            selectedAddOnIds: [],
          },
        ];
      }
    });
  };

  // 11. Update Option
  const handleUpdateOption = (serviceSlug: string, optionId: string) => {
    setSelections((prev) =>
      prev.map((item) =>
        item.serviceSlug === serviceSlug
          ? { ...item, selectedOptionId: optionId }
          : item
      )
    );
  };

  // 12. Update Quantity
  const handleUpdateQuantity = (serviceSlug: string, quantity: number) => {
    setSelections((prev) =>
      prev.map((item) =>
        item.serviceSlug === serviceSlug
          ? { ...item, quantity: Math.max(1, quantity) }
          : item
      )
    );
  };

  // 13. Toggle AddOn
  const handleToggleAddOn = (serviceSlug: string, addOnId: string) => {
    setSelections((prev) =>
      prev.map((item) => {
        if (item.serviceSlug !== serviceSlug) return item;
        const exists = item.selectedAddOnIds.includes(addOnId);
        const newAddOns = exists
          ? item.selectedAddOnIds.filter((id) => id !== addOnId)
          : [...item.selectedAddOnIds, addOnId];
        return { ...item, selectedAddOnIds: newAddOns };
      })
    );
  };

  // 14. Filtered Services List
  const filteredServices = useMemo(() => {
    return SERVICES.filter((service) => {
      const matchesCategory =
        activeCategorySlug === "all" || service.categorySlug === activeCategorySlug;
      const matchesSearch =
        searchQuery === "" ||
        service.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        service.shortTagline.toLowerCase().includes(searchQuery.toLowerCase()) ||
        service.targetAudienceTags.some((tag) =>
          tag.toLowerCase().includes(searchQuery.toLowerCase())
        );
      return matchesCategory && matchesSearch;
    });
  }, [activeCategorySlug, searchQuery]);

  // 15. Count of selections per category
  const categorySelectionCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const sel of selections) {
      const s = servicesMap.get(sel.serviceSlug);
      if (s) {
        counts[s.categorySlug] = (counts[s.categorySlug] || 0) + 1;
      }
    }
    return counts;
  }, [selections, servicesMap]);

  return (
    <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 py-10">
      {/* Top Breadcrumb & Heading */}
      <div className="text-center max-w-3xl mx-auto mb-10">
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-blue-500/10 border border-blue-500/30 text-blue-400 text-xs font-bold uppercase tracking-wider mb-3">
          <Sliders className="w-3.5 h-3.5" />
          <span>Interactive Growth Offer Builder</span>
        </div>
        <h1 className="text-3xl sm:text-5xl font-black text-white tracking-tight leading-tight">
          Configure Your Custom Business Growth Engine
        </h1>
        <p className="text-sm sm:text-base text-slate-400 mt-3 max-w-2xl mx-auto leading-relaxed">
          Select the exact services your company needs, customize deliverables, view 100% transparent pricing, and receive a tailored proposal directly on WhatsApp.
        </p>
      </div>

      {/* 3 Customer Entry Pathways Switcher */}
      <div className="flex flex-wrap items-center justify-center gap-2 max-w-2xl mx-auto mb-8 bg-slate-900/80 p-1.5 rounded-2xl border border-slate-800 text-xs font-semibold">
        <button
          type="button"
          onClick={() => {
            setPathway("packages");
            trackFunnelEvent("funnel_pathway_chosen", { pathway: "packages" });
          }}
          className={`px-4 py-2 rounded-xl transition-all flex items-center gap-1.5 cursor-pointer ${
            pathway === "packages" ? "bg-blue-600 text-white shadow" : "text-slate-400 hover:text-white"
          }`}
        >
          <Layers className="w-3.5 h-3.5" /> Ready-Made Packages (5 Tiers)
        </button>
        <button
          type="button"
          onClick={() => {
            setPathway("custom");
            trackFunnelEvent("funnel_pathway_chosen", { pathway: "custom" });
          }}
          className={`px-4 py-2 rounded-xl transition-all flex items-center gap-1.5 cursor-pointer ${
            pathway === "custom" ? "bg-blue-600 text-white shadow" : "text-slate-400 hover:text-white"
          }`}
        >
          <Sliders className="w-3.5 h-3.5" /> Make Your Own Offer
        </button>
        <button
          type="button"
          onClick={() => {
            setPathway("diagnostic");
            trackFunnelEvent("funnel_pathway_chosen", { pathway: "diagnostic" });
            trackFunnelEvent("funnel_diagnostic_started");
          }}
          className={`px-4 py-2 rounded-xl transition-all flex items-center gap-1.5 cursor-pointer ${
            pathway === "diagnostic" ? "bg-emerald-600 text-white shadow" : "text-emerald-400 hover:text-emerald-300"
          }`}
        >
          <Sparkles className="w-3.5 h-3.5" /> Help Me Choose (Diagnostic)
        </button>
      </div>

      {/* Pre-Loaded Problem Solution Banner */}
      {loadedProblem && (
        <div className="max-w-4xl mx-auto mb-8 p-4 rounded-2xl bg-gradient-to-r from-blue-900/40 via-slate-900 to-indigo-950/40 border border-blue-500/40 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 animate-in fade-in">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-blue-500/20 text-blue-300 uppercase">
                Problem Pre-Configuration
              </span>
              <span className="text-xs font-bold text-white">
                Fixing: {loadedProblem.problemQuestion}
              </span>
            </div>
            <p className="text-xs text-slate-300">
              We pre-selected {selections.length} core services to resolve this bottleneck. You can customize, swap options, or add further modules below.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setLoadedProblem(null)}
            className="text-xs text-slate-400 hover:text-white shrink-0 underline cursor-pointer"
          >
            Dismiss Notice
          </button>
        </div>
      )}

      {pathway === "diagnostic" ? (
        <DiagnosticWizard
          onApplyRecommendation={(pkgSlug, recSelections) => {
            setSelections(recSelections);
            setActivePackageSlug(pkgSlug);
            setPathway("custom");
          }}
          onCancel={() => setPathway("custom")}
        />
      ) : (
        <>
          {/* Package Starter Templates */}
          <PackageSelector
            packages={PACKAGES}
            activePackageSlug={activePackageSlug}
            onSelectPackage={loadPackage}
            onResetBlankCanvas={resetBlankCanvas}
          />

          {/* Category Tabs & Search Bar */}
          <CategoryFilterTabs
            categories={SERVICE_CATEGORIES}
            activeCategorySlug={activeCategorySlug}
            onSelectCategory={setActiveCategorySlug}
            searchQuery={searchQuery}
            onSearchChange={setSearchQuery}
            categorySelectionCounts={categorySelectionCounts}
          />

      {/* Main 2-Column Responsive Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Column (Services Grid - 8 Cols) */}
        <div className="lg:col-span-8">
          {filteredServices.length === 0 ? (
            <div className="p-12 text-center bg-slate-900 border border-slate-800 rounded-3xl text-slate-400">
              <p className="text-base font-semibold text-white">No services match your search.</p>
              <p className="text-xs text-slate-500 mt-1">Try clearing your search query or selecting a different category.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6">
              {filteredServices.map((service) => {
                const selection = selections.find((s) => s.serviceSlug === service.slug);
                return (
                  <ServiceCard
                    key={service.slug}
                    service={service}
                    selection={selection}
                    onToggleSelect={handleToggleSelect}
                    onUpdateOption={handleUpdateOption}
                    onUpdateQuantity={handleUpdateQuantity}
                    onToggleAddOn={handleToggleAddOn}
                    onViewDetails={setSelectedDetailService}
                  />
                );
              })}
            </div>
          )}
        </div>

        {/* Right Column (Sticky Pricing Dock - 4 Cols) */}
        <div className="lg:col-span-4">
          <StickyPricingDock
            pricing={pricingSummary}
            itemCount={selections.length}
            onProceedToReview={() => setIsReviewModalOpen(true)}
            onSaveDraft={() => setIsDraftSaved(true)}
            isDraftSaved={isDraftSaved}
            isLoading={false}
          />
        </div>
      </div>
      </>
      )}

      {/* Service Detail Modal */}
      <ServiceDetailModal
        service={selectedDetailService}
        onClose={() => setSelectedDetailService(null)}
        onSelectService={handleToggleSelect}
        isSelected={
          !!selections.find((s) => s.serviceSlug === selectedDetailService?.slug)
        }
      />

      {/* Contextual Dependency Advisory Modal */}
      <DependencyAdvisoryModal
        rule={activeAdvisoryRule}
        onDismiss={() => {
          if (activeAdvisoryRule) {
            setDismissedRuleCodes((prev) => new Set([...prev, activeAdvisoryRule.ruleCode]));
          }
          setActiveAdvisoryRule(null);
        }}
        onAcceptRecommendation={(serviceSlug, optionId) => {
          handleToggleSelect(serviceSlug);
          if (optionId) {
            handleUpdateOption(serviceSlug, optionId);
          }
        }}
        onRecordAnswer={(ruleCode, answerText) => {
          setUserAnswers((prev) => ({ ...prev, [ruleCode]: answerText }));
        }}
      />

      {/* Final Review & WhatsApp Dispatch Modal */}
      <OfferReviewModal
        isOpen={isReviewModalOpen}
        onClose={() => setIsReviewModalOpen(false)}
        selections={selections}
        servicesMap={servicesMap}
        pricing={pricingSummary}
        originPackageSlug={activePackageSlug || undefined}
        onClearOffer={resetBlankCanvas}
      />
    </div>
  );
}
