"use client";

import React from "react";
import { ServiceCategory } from "@/types/offer-builder";
import { Search, Layers } from "lucide-react";

interface CategoryFilterTabsProps {
  categories: ServiceCategory[];
  activeCategorySlug: string;
  onSelectCategory: (slug: string) => void;
  searchQuery: string;
  onSearchChange: (query: string) => void;
  categorySelectionCounts: Record<string, number>;
}

export function CategoryFilterTabs({
  categories,
  activeCategorySlug,
  onSelectCategory,
  searchQuery,
  onSearchChange,
  categorySelectionCounts,
}: CategoryFilterTabsProps) {
  return (
    <div className="w-full space-y-4 mb-6">
      {/* Search Input */}
      <div className="relative w-full max-w-md">
        <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder="Search services (e.g. Meta Ads, WhatsApp Bot, Next.js, SEO)..."
          className="w-full pl-10 pr-4 py-2.5 rounded-full bg-slate-900 border border-slate-800 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-all"
        />
        {searchQuery && (
          <button
            type="button"
            onClick={() => onSearchChange("")}
            className="absolute right-3.5 top-1/2 -translate-y-1/2 text-xs font-semibold text-slate-400 hover:text-white"
          >
            Clear
          </button>
        )}
      </div>

      {/* Category Pills Strip */}
      <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none text-xs font-semibold">
        <button
          type="button"
          onClick={() => onSelectCategory("all")}
          className={`px-4 py-2 rounded-full whitespace-nowrap transition-all cursor-pointer flex items-center gap-1.5 ${
            activeCategorySlug === "all"
              ? "bg-blue-600 text-white shadow-md shadow-blue-600/30 font-bold"
              : "bg-slate-900 text-slate-400 hover:text-white hover:bg-slate-800 border border-slate-800"
          }`}
        >
          <Layers className="w-3.5 h-3.5" />
          <span>All Services</span>
        </button>

        {categories.map((cat) => {
          const isSelected = activeCategorySlug === cat.slug;
          const count = categorySelectionCounts[cat.slug] || 0;
          return (
            <button
              key={cat.slug}
              type="button"
              onClick={() => onSelectCategory(cat.slug)}
              className={`px-3.5 py-2 rounded-full whitespace-nowrap transition-all cursor-pointer flex items-center gap-1.5 ${
                isSelected
                  ? "bg-blue-600 text-white shadow-md shadow-blue-600/30 font-bold"
                  : "bg-slate-900 text-slate-400 hover:text-white hover:bg-slate-800 border border-slate-800"
              }`}
            >
              <span>{cat.name}</span>
              {count > 0 && (
                <span className="w-4 h-4 rounded-full bg-blue-500 text-white text-[10px] flex items-center justify-center font-bold">
                  {count}
                </span>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}
