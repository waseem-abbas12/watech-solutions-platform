"use client";

import React from "react";
import { motion } from "framer-motion";
import {
  Building2,
  Sofa,
  Utensils,
  Bot,
  TrendingUp,
  Globe,
  Sparkles,
} from "lucide-react";

interface SectorItem {
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  category: string;
  tagColor: string;
}

const SECTOR_ITEMS: SectorItem[] = [
  {
    icon: Building2,
    label: "PropTech & Verified Real Estate",
    category: "Punjab & DHA Pipelines",
    tagColor: "bg-blue-50 text-blue-700 border-blue-200",
  },
  {
    icon: Sofa,
    label: "Authentic Chinioti Handcrafted Furniture",
    category: "Solid Seasoned Sheesham",
    tagColor: "bg-emerald-50 text-emerald-700 border-emerald-200",
  },
  {
    icon: Utensils,
    label: "Royal Banquet & Shahi Pakwan Hospitality",
    category: "Live Daig & Events",
    tagColor: "bg-amber-50 text-amber-700 border-amber-200",
  },
  {
    icon: Bot,
    label: "24/7 Automated WhatsApp CRM & AI Agents",
    category: "0s Lead Latency",
    tagColor: "bg-purple-50 text-purple-700 border-purple-200",
  },
  {
    icon: TrendingUp,
    label: "High-ROAS Meta & Performance Marketing",
    category: "Omnichannel Acquisition",
    tagColor: "bg-rose-50 text-rose-700 border-rose-200",
  },
  {
    icon: Globe,
    label: "High-Speed Next.js 16 Digital Ecosystems",
    category: "Custom Web Portals",
    tagColor: "bg-cyan-50 text-cyan-700 border-cyan-200",
  },
];

export function SectorMarquee() {
  // Duplicate array 3 times for a continuous seamless ticker
  const duplicatedItems = [...SECTOR_ITEMS, ...SECTOR_ITEMS, ...SECTOR_ITEMS];

  return (
    <div className="relative w-full border-y border-slate-200/80 bg-slate-50/70 backdrop-blur-xs overflow-hidden py-4 select-none">
      {/* Left and Right Fade Gradients */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 left-0 z-10 w-20 sm:w-32 bg-gradient-to-r from-white via-white/80 to-transparent"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 right-0 z-10 w-20 sm:w-32 bg-gradient-to-l from-white via-white/80 to-transparent"
      />

      {/* Marquee Track */}
      <div className="flex items-center">
        <div className="hidden lg:flex items-center gap-2 pl-6 pr-4 shrink-0 border-r border-slate-200">
          <Sparkles className="w-4 h-4 text-blue-600 animate-pulse" />
          <span className="font-mono text-[11px] font-bold uppercase tracking-wider text-slate-500 whitespace-nowrap">
            Core Ecosystems
          </span>
        </div>

        <motion.div
          animate={{ x: ["0%", "-33.333%"] }}
          transition={{
            duration: 25,
            ease: "linear",
            repeat: Infinity,
          }}
          className="flex items-center gap-6 sm:gap-8 whitespace-nowrap will-change-transform"
        >
          {duplicatedItems.map((item, idx) => {
            const Icon = item.icon;
            return (
              <div
                key={idx}
                className="flex items-center gap-3 px-4 py-2 rounded-xl bg-white/90 border border-slate-200/80 shadow-xs hover:border-slate-300 hover:shadow-sm transition-all shrink-0"
              >
                <div className="w-7 h-7 rounded-lg bg-slate-100 flex items-center justify-center text-slate-700 shrink-0">
                  <Icon className="w-4 h-4" />
                </div>
                <div className="flex flex-col text-left">
                  <span className="text-xs sm:text-sm font-bold text-slate-900 leading-tight">
                    {item.label}
                  </span>
                  <span className="text-[10px] text-slate-500 font-medium">
                    {item.category}
                  </span>
                </div>
              </div>
            );
          })}
        </motion.div>
      </div>
    </div>
  );
}
