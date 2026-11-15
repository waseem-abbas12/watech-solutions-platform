"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  Globe,
  Bot,
  BarChart3,
  CheckCircle2,
  ArrowRight,
  Send,
  Sparkles,
  TrendingUp,
  Target,
  Megaphone,
  MessageCircle,
  Search,
  ShieldCheck,
  Compass,
  Palette,
  Video,
  Layers,
  Cpu,
  HelpCircle,
  FileCheck2
} from "lucide-react";
import { SERVICE_CATEGORIES, SERVICES, PACKAGES } from "@/lib/catalogue-data";
import { createLead } from "@/lib/services/leads";

export default function ServicesPage() {
  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [formData, setFormData] = useState({
    businessName: "",
    ownerName: "",
    whatsappNumber: "",
    city: "Lahore",
    businessCategory: "Real Estate",
    requiredService: "Social Media Marketing",
    monthlyBudget: "PKR 50,000 - 150,000",
    message: "",
  });

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submittedLeadId, setSubmittedLeadId] = useState<string | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.businessName || !formData.ownerName || !formData.whatsappNumber) return;

    setIsSubmitting(true);
    try {
      const notesContent = `Inquiry via Services Catalogue | Business: ${formData.businessName} (${formData.businessCategory}) | Owner: ${formData.ownerName} | City: ${formData.city} | Required: ${formData.requiredService} | Budget: ${formData.monthlyBudget} | Message: ${formData.message || "Consultation requested"}`;

      const leadRes = await createLead({
        customerName: `${formData.ownerName} (${formData.businessName})`,
        phone: formData.whatsappNumber,
        whatsapp: formData.whatsappNumber,
        city: formData.city,
        category: formData.businessCategory.toLowerCase().includes("estate")
          ? "real_estate"
          : formData.businessCategory.toLowerCase().includes("furniture")
          ? "furniture"
          : "digital_services",
        source: "website_inquiry",
        notes: notesContent,
      });

      if (leadRes && leadRes.success) {
        setSubmittedLeadId(leadRes.leadId);
        setToastMessage("Inquiry received! An engineering strategist will reach out on WhatsApp shortly.");
      }
    } catch {
      setToastMessage("Network error. Please message directly on WhatsApp.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const filteredServices = SERVICES.filter((srv) => {
    const matchesCategory = selectedCategory === "all" || srv.categoryId === selectedCategory;
    const matchesSearch =
      srv.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      srv.shortTagline.toLowerCase().includes(searchQuery.toLowerCase()) ||
      srv.fullDescription.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 font-sans">
      {/* Hero Header */}
      <section className="relative pt-24 pb-16 px-4 sm:px-6 lg:px-8 border-b border-slate-800/80 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-b from-blue-600/10 via-slate-950 to-slate-950 pointer-events-none" />
        <div className="max-w-4xl mx-auto text-center relative z-10 space-y-4">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-mono font-bold bg-blue-500/10 text-blue-400 border border-blue-500/20">
            <Sparkles className="w-3.5 h-3.5" /> 11 Specialized Growth Categories
          </div>
          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-black text-white tracking-tight">
            Centralized Service Catalogue
          </h1>
          <p className="text-base sm:text-lg text-slate-400 max-w-2xl mx-auto leading-relaxed">
            Every service is engineered with explicit deliverables, zero hidden fees, and transparent 3-bucket pricing. Explore standalone capabilities or bundle them into custom growth packages.
          </p>

          <div className="flex flex-wrap items-center justify-center gap-4 pt-4">
            <Link
              href="/packages"
              className="px-6 py-3 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs shadow-lg shadow-blue-600/20 transition-all flex items-center gap-2"
            >
              Explore 5 Ready-Made Packages <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              href="/offer-builder"
              className="px-6 py-3 rounded-xl bg-slate-900 hover:bg-slate-800 text-slate-300 font-bold text-xs border border-slate-700 transition-all"
            >
              Custom Offer Builder
            </Link>
          </div>
        </div>
      </section>

      {/* Filter & Category Pills Bar */}
      <section className="sticky top-20 z-30 bg-slate-950/90 backdrop-blur-md border-b border-slate-800 py-4 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
          {/* Search Box */}
          <div className="relative w-full md:w-72 shrink-0">
            <Search className="w-4 h-4 absolute left-3 top-3 text-slate-400" />
            <input
              type="text"
              placeholder="Search services (e.g. CAPI, SEO, CRM)..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-4 py-2 rounded-xl bg-slate-900 border border-slate-700 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-blue-500"
            />
          </div>

          {/* Category Chips Scroll */}
          <div className="flex items-center gap-1.5 overflow-x-auto w-full pb-2 md:pb-0 scrollbar-none">
            <button
              onClick={() => setSelectedCategory("all")}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold shrink-0 transition-colors cursor-pointer ${
                selectedCategory === "all"
                  ? "bg-blue-600 text-white"
                  : "bg-slate-900 text-slate-400 hover:text-white border border-slate-800"
              }`}
            >
              All Categories ({SERVICES.length})
            </button>
            {SERVICE_CATEGORIES.map((cat) => (
              <button
                key={cat.id}
                onClick={() => setSelectedCategory(cat.id)}
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold shrink-0 transition-colors cursor-pointer ${
                  selectedCategory === cat.id
                    ? "bg-blue-600 text-white"
                    : "bg-slate-900 text-slate-400 hover:text-white border border-slate-800"
                }`}
              >
                {cat.name}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Services Grid */}
      <section className="py-16 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredServices.map((srv) => (
            <div
              key={srv.id}
              className="p-6 rounded-3xl bg-slate-900/60 border border-slate-800 hover:border-slate-700 flex flex-col justify-between transition-all group hover:bg-slate-900 shadow-xl"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="px-2.5 py-0.5 rounded text-[10px] font-mono font-bold bg-blue-500/10 text-blue-400 border border-blue-500/20 capitalize">
                    {srv.categorySlug.replace(/-/g, " ")}
                  </span>
                  <span className="text-[10px] font-mono text-emerald-400 font-semibold">
                    In-House Certified
                  </span>
                </div>

                <h3 className="text-lg font-bold text-white group-hover:text-blue-400 transition-colors">
                  {srv.name}
                </h3>
                <p className="text-xs text-slate-300 font-medium leading-relaxed">
                  {srv.shortTagline}
                </p>
                <p className="text-[11px] text-slate-400 leading-relaxed line-clamp-3">
                  {srv.fullDescription}
                </p>
              </div>

              {/* Pricing & CTA */}
              <div className="pt-6 mt-6 border-t border-slate-800/80 space-y-3">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-slate-400">Model:</span>
                  <span className="font-mono font-bold text-white capitalize">
                    {srv.pricingModelType.replace(/_/g, " ")}
                  </span>
                </div>

                {srv.baseOneTimePrice && (
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-slate-400">One-Time Setup:</span>
                    <span className="font-mono font-bold text-emerald-400">
                      PKR {srv.baseOneTimePrice.toLocaleString()}
                    </span>
                  </div>
                )}

                {srv.baseMonthlyPrice && (
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-slate-400">Monthly Retainer:</span>
                    <span className="font-mono font-bold text-blue-400">
                      PKR {srv.baseMonthlyPrice.toLocaleString()}/mo
                    </span>
                  </div>
                )}

                <div className="pt-2 flex items-center gap-2">
                  <Link
                    href={`/offer-builder?service=${srv.slug}`}
                    className="flex-1 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs text-center transition-all shadow-md shadow-blue-600/10"
                  >
                    Select in Builder
                  </Link>
                  <Link
                    href={`/services/${srv.slug}`}
                    className="p-2.5 rounded-xl bg-slate-950 border border-slate-800 text-slate-400 hover:text-white transition-colors"
                    title="View service details"
                  >
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Discovery Consultation Section */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 border-t border-slate-800 bg-slate-900/40">
        <div className="max-w-4xl mx-auto bg-slate-900 border border-slate-800 rounded-3xl p-8 sm:p-12 shadow-2xl">
          <div className="text-center space-y-2 mb-8">
            <h2 className="text-2xl sm:text-3xl font-black text-white">Unsure Which Capability Fits Your Stage?</h2>
            <p className="text-xs text-slate-400 max-w-md mx-auto">
              Schedule a technical diagnostic session with our operations desk. We audit your existing stack and suggest exact services without forced upsells.
            </p>
          </div>

          {toastMessage && (
            <div className="mb-6 p-4 rounded-xl bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 text-xs text-center">
              {toastMessage}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4 text-xs">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-slate-300 mb-1 font-semibold">Business Name *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Al-Miraj Furniture"
                  value={formData.businessName}
                  onChange={(e) => setFormData({ ...formData, businessName: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-white focus:border-blue-500 focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-slate-300 mb-1 font-semibold">Your Name *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Tariq Miraj"
                  value={formData.ownerName}
                  onChange={(e) => setFormData({ ...formData, ownerName: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-white focus:border-blue-500 focus:outline-none"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-slate-300 mb-1 font-semibold">WhatsApp Number *</label>
                <input
                  type="tel"
                  required
                  placeholder="+92 300 1234567"
                  value={formData.whatsappNumber}
                  onChange={(e) => setFormData({ ...formData, whatsappNumber: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-white font-mono focus:border-blue-500 focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-slate-300 mb-1 font-semibold">Industry</label>
                <select
                  value={formData.businessCategory}
                  onChange={(e) => setFormData({ ...formData, businessCategory: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-white focus:border-blue-500 focus:outline-none"
                >
                  <option value="Real Estate">Real Estate & PropTech</option>
                  <option value="Furniture">Chinioti Wood Furniture</option>
                  <option value="Events">Banquets & Hospitality</option>
                  <option value="Other">B2B / Technology</option>
                </select>
              </div>
              <div>
                <label className="block text-slate-300 mb-1 font-semibold">Target City</label>
                <input
                  type="text"
                  value={formData.city}
                  onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-white focus:border-blue-500 focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="block text-slate-300 mb-1 font-semibold">Specific Question or Required Service</label>
              <textarea
                rows={3}
                placeholder="Briefly describe what you are looking to achieve..."
                value={formData.message}
                onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                className="w-full px-4 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-white focus:border-blue-500 focus:outline-none resize-none"
              />
            </div>

            <div className="pt-2 flex flex-col sm:flex-row items-center justify-between gap-4">
              <a
                href="https://wa.me/923270831470"
                target="_blank"
                rel="noopener noreferrer"
                className="text-emerald-400 hover:text-emerald-300 text-xs font-semibold flex items-center gap-1.5"
              >
                <MessageCircle className="w-4 h-4" /> Or message directly on WhatsApp
              </a>

              <button
                type="submit"
                disabled={isSubmitting}
                className="px-6 py-3 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs shadow-md shadow-blue-600/20 disabled:opacity-50 transition-all cursor-pointer flex items-center gap-2"
              >
                <Send className="w-3.5 h-3.5" />
                {isSubmitting ? "Submitting..." : "Submit Technical Inquiry"}
              </button>
            </div>
          </form>
        </div>
      </section>
    </div>
  );
}
