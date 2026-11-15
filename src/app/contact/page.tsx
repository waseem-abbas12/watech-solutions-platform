"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  Mail,
  Phone,
  MapPin,
  MessageCircle,
  Send,
  CheckCircle2,
  Clock,
  Sparkles,
  Building2,
  ShieldCheck,
  ArrowRight,
  HelpCircle
} from "lucide-react";

export default function ContactPage() {
  const [formData, setFormData] = useState({
    fullName: "",
    email: "",
    phone: "",
    companyName: "",
    industry: "real_estate",
    primaryChallenge: "",
    budgetBracket: "50k_to_150k"
  });
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setErrorMsg(null);

    try {
      const res = await fetch("/api/inquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: formData.fullName,
          email: formData.email,
          phone: formData.phone,
          message: `[Company: ${formData.companyName}] [Industry: ${formData.industry}] [Budget: ${formData.budgetBracket}] Challenge: ${formData.primaryChallenge}`
        })
      });

      const data = await res.json();
      if (data.success) {
        setSubmitted(true);
      } else {
        setErrorMsg(data.error || "Failed to submit consultation request. Please try WhatsApp directly.");
      }
    } catch {
      setErrorMsg("Network error. Please connect directly via WhatsApp.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 font-sans">
      {/* Header */}
      <section className="relative pt-24 pb-16 px-4 sm:px-6 lg:px-8 border-b border-slate-800/80 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-b from-blue-600/10 via-slate-950 to-slate-950 pointer-events-none" />
        <div className="max-w-4xl mx-auto text-center relative z-10 space-y-4">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-mono font-bold bg-blue-500/10 text-blue-400 border border-blue-500/20">
            <Sparkles className="w-3.5 h-3.5" /> Direct Consultation
          </div>
          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-black text-white tracking-tight">
            Speak with an Enterprise Growth Architect
          </h1>
          <p className="text-base sm:text-lg text-slate-400 max-w-2xl mx-auto leading-relaxed">
            No sales pitch. No junior account managers. Talk directly with technical leadership about your business goals, bottlenecks, and commercial strategy.
          </p>
        </div>
      </section>

      {/* Main Grid: Form & Contact Info */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
          {/* Left Column: Contact Details & Direct WhatsApp */}
          <div className="lg:col-span-5 space-y-8">
            <div className="space-y-3">
              <h2 className="text-2xl font-bold text-white">Direct Communication Channels</h2>
              <p className="text-xs text-slate-400 leading-relaxed">
                We respect your time. Whether you prefer an official diagnostic discovery session or a quick WhatsApp discussion, our team is accessible.
              </p>
            </div>

            {/* Direct WhatsApp Callout */}
            <div className="p-6 rounded-3xl bg-gradient-to-br from-emerald-950/40 via-slate-900 to-slate-900 border border-emerald-500/30 space-y-4">
              <div className="flex items-center gap-3 text-emerald-400 font-bold text-base">
                <MessageCircle className="w-6 h-6" /> Instant WhatsApp Priority Desk
              </div>
              <p className="text-xs text-slate-300 leading-relaxed">
                Need quick advice on an upcoming campaign or existing website? Connect directly with our operations desk on WhatsApp.
              </p>
              <a
                href="https://wa.me/923001234567?text=Assalam%20o%20Alaikum%20WATECH,%20I%20would%20like%20to%20discuss%20a%20business%20growth%20system."
                target="_blank"
                rel="noopener noreferrer"
                className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs shadow-lg shadow-emerald-600/20 transition-all cursor-pointer"
              >
                Start WhatsApp Chat <ArrowRight className="w-4 h-4" />
              </a>
            </div>

            {/* Regional Presence */}
            <div className="space-y-4 text-xs text-slate-300">
              <div className="flex items-start gap-3.5 p-4 rounded-2xl bg-slate-900/60 border border-slate-800">
                <MapPin className="w-5 h-5 text-blue-400 shrink-0 mt-0.5" />
                <div>
                  <strong className="text-white block mb-0.5">Islamabad & Rawalpindi HQ</strong>
                  <span className="text-slate-400">Blue Area Commercial Zone, Islamabad, Pakistan</span>
                </div>
              </div>

              <div className="flex items-start gap-3.5 p-4 rounded-2xl bg-slate-900/60 border border-slate-800">
                <Mail className="w-5 h-5 text-blue-400 shrink-0 mt-0.5" />
                <div>
                  <strong className="text-white block mb-0.5">Corporate Communications</strong>
                  <span className="text-slate-400">contact@watech.pk • billing@watech.pk</span>
                </div>
              </div>

              <div className="flex items-start gap-3.5 p-4 rounded-2xl bg-slate-900/60 border border-slate-800">
                <Clock className="w-5 h-5 text-blue-400 shrink-0 mt-0.5" />
                <div>
                  <strong className="text-white block mb-0.5">SLA Response Windows</strong>
                  <span className="text-slate-400">Monday – Saturday: 9:00 AM – 7:00 PM (PKT)</span>
                </div>
              </div>
            </div>
          </div>

          {/* Right Column: Consultation Request Form */}
          <div className="lg:col-span-7">
            <div className="bg-slate-900/80 border border-slate-800 rounded-3xl p-8 sm:p-10 shadow-2xl">
              {submitted ? (
                <div className="text-center py-12 space-y-4">
                  <div className="w-16 h-16 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 flex items-center justify-center mx-auto">
                    <CheckCircle2 className="w-8 h-8" />
                  </div>
                  <h3 className="text-2xl font-bold text-white">Consultation Request Received</h3>
                  <p className="text-xs text-slate-400 max-w-md mx-auto leading-relaxed">
                    Thank you. An engineering lead will review your submission and reach out within 4 business hours with an audit preparation checklist.
                  </p>
                  <div className="pt-4">
                    <Link
                      href="/offer-builder"
                      className="px-6 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs"
                    >
                      Explore Custom Offer Builder
                    </Link>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-5 text-xs">
                  <div>
                    <h2 className="text-xl font-bold text-white">Schedule Discovery Session</h2>
                    <p className="text-slate-400 mt-1">
                      Fill out this brief overview to help us review your business before the call.
                    </p>
                  </div>

                  {errorMsg && (
                    <div className="p-3 rounded-xl bg-rose-500/10 text-rose-400 border border-rose-500/30">
                      {errorMsg}
                    </div>
                  )}

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-slate-300 mb-1 font-semibold">Your Full Name *</label>
                      <input
                        type="text"
                        required
                        placeholder="e.g. Mian Tariq"
                        value={formData.fullName}
                        onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                        className="w-full px-4 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-white focus:border-blue-500 focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-slate-300 mb-1 font-semibold">Business Email *</label>
                      <input
                        type="email"
                        required
                        placeholder="tariq@company.pk"
                        value={formData.email}
                        onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                        className="w-full px-4 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-white focus:border-blue-500 focus:outline-none"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-slate-300 mb-1 font-semibold">WhatsApp Number *</label>
                      <input
                        type="tel"
                        required
                        placeholder="+92 300 1234567"
                        value={formData.phone}
                        onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                        className="w-full px-4 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-white font-mono focus:border-blue-500 focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-slate-300 mb-1 font-semibold">Company / Brand Name</label>
                      <input
                        type="text"
                        placeholder="e.g. Al-Miraj Wood Crafts"
                        value={formData.companyName}
                        onChange={(e) => setFormData({ ...formData, companyName: e.target.value })}
                        className="w-full px-4 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-white focus:border-blue-500 focus:outline-none"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-slate-300 mb-1 font-semibold">Industry Sector</label>
                      <select
                        value={formData.industry}
                        onChange={(e) => setFormData({ ...formData, industry: e.target.value })}
                        className="w-full px-4 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-white focus:border-blue-500 focus:outline-none"
                      >
                        <option value="real_estate">Real Estate & PropTech</option>
                        <option value="furniture">Furniture & Handcrafted Woodwork</option>
                        <option value="events">Events, Banquets & Hospitality</option>
                        <option value="b2b_services">B2B / Professional Services</option>
                        <option value="e_commerce">E-Commerce / Direct-to-Consumer</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-slate-300 mb-1 font-semibold">Expected Growth Budget</label>
                      <select
                        value={formData.budgetBracket}
                        onChange={(e) => setFormData({ ...formData, budgetBracket: e.target.value })}
                        className="w-full px-4 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-white focus:border-blue-500 focus:outline-none"
                      >
                        <option value="under_50k">PKR 50k – 100k / mo</option>
                        <option value="50k_to_150k">PKR 100k – 250k / mo</option>
                        <option value="150k_to_500k">PKR 250k – 500k / mo</option>
                        <option value="above_500k">PKR 500k+ (Enterprise Scale)</option>
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="block text-slate-300 mb-1 font-semibold">
                      What is your single biggest business bottleneck right now? *
                    </label>
                    <textarea
                      rows={3}
                      required
                      placeholder="e.g. We get clicks on Facebook ads but nobody responds on WhatsApp, or our sales team loses track of leads..."
                      value={formData.primaryChallenge}
                      onChange={(e) => setFormData({ ...formData, primaryChallenge: e.target.value })}
                      className="w-full px-4 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-white focus:border-blue-500 focus:outline-none resize-none"
                    />
                  </div>

                  <div className="pt-2">
                    <button
                      type="submit"
                      disabled={submitting}
                      className="w-full py-3.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs shadow-lg shadow-blue-600/20 disabled:opacity-50 transition-all cursor-pointer flex items-center justify-center gap-2"
                    >
                      <Send className="w-3.5 h-3.5" />
                      {submitting ? "Submitting Request..." : "Request Diagnostic Call"}
                    </button>
                  </div>
                </form>
              )}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
