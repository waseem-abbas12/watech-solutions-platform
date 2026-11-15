import React from "react";
import { Metadata } from "next";
import { notFound } from "next/navigation";
import {
  DIGITAL_SERVICES,
  getDigitalServiceBySlug,
  getOtherServices,
  DigitalServiceDetail
} from "@/lib/services-data";
import { SERVICES } from "@/lib/catalogue-data";
import { ServiceDetailClient } from "./service-detail-client";

interface PageProps {
  params: Promise<{
    slug: string;
  }>;
}

function resolveService(slug: string): DigitalServiceDetail | null {
  const existing = getDigitalServiceBySlug(slug);
  if (existing) return existing;

  const catalogItem = SERVICES.find((s) => s.slug === slug);
  if (!catalogItem) return null;

  // Synthesize DigitalServiceDetail from catalogue data
  return {
    slug: catalogItem.slug,
    title: catalogItem.name,
    badge: catalogItem.categorySlug.replace(/-/g, " ").toUpperCase(),
    tagline: catalogItem.shortTagline,
    heroDescription: catalogItem.fullDescription,
    stats: [
      { label: "Deployment Velocity", value: "Sprint-Based" },
      { label: "Engineering Standard", value: "Certified In-House" },
      { label: "Pricing Transparency", value: "3-Bucket Model" }
    ],
    problem: {
      heading: `Why Most Businesses Struggle with ${catalogItem.name}`,
      description: `Without an engineered system, businesses waste budget on disjointed execution, broken tracking, and manual follow-ups that produce zero measurable deals.`,
      points: [
        "Uncalibrated targeting and lack of customer qualification",
        "Slow follow-up causing hot prospects to go cold",
        "Vanity reporting with zero clarity on actual revenue generated"
      ]
    },
    solution: {
      heading: `The WATECH System for ${catalogItem.name}`,
      description: `We engineer a reliable, scalable commercial capability designed specifically for Pakistani enterprises and overseas diaspora buyers.`,
      points: [
        "Architectural setup with full tracking integration",
        "Weekly performance sprints and transparent milestones",
        "Direct WhatsApp and CRM pipeline routing"
      ]
    },
    deliverables: [
      {
        title: "Core Technical & Campaign Architecture",
        description: catalogItem.fullDescription
      },
      {
        title: "Standard Tracking & Qualification Setup",
        description: "Meta Conversions API (CAPI), Google GTM, or CRM pipeline configuration."
      },
      {
        title: "Documentation & Ongoing Retrospective",
        description: "Transparent bi-weekly sprint reviews and net revenue performance metrics."
      }
    ],
    benefits: [
      { title: "Zero Vanity Metrics", desc: "Focus strictly on qualified buyer inquiries, phone calls, and closed deals." },
      { title: "Direct Asset Ownership", desc: "You own all ad accounts, domain DNS, and CRM data. Zero hostage holding." },
      { title: "Dedicated Engineering Support", desc: "Direct access to operations leads with guaranteed response SLAs." }
    ],
    process: [
      { step: "01", title: "Forensic Audit & Asset Inspection", desc: "We review existing digital presence, ad accounts, and conversion friction." },
      { step: "02", title: "Blueprint & Scope Formulation", desc: "We map exact deliverables, prerequisites, and transparent pricing." },
      { step: "03", title: "Sprint Execution & Testing", desc: "Our team builds, configures, and tests the end-to-end user flow." },
      { step: "04", title: "Launch & Optimization", desc: "We monitor live traffic, resolve bottlenecks, and scale winning angles." }
    ],
    targetAudience: [
      { title: "Real Estate Developers & Agencies", desc: "Developers selling residential plots, luxury villas, and commercial plazas." },
      { title: "Chinioti Furniture Showrooms", desc: "Artisans selling handcrafted bridal bedroom sets and living room suites." },
      { title: "Banquets & Event Venues", desc: "Wedding marquees and event spaces aiming for advance seasonal bookings." }
    ],
    faqs: [
      {
        question: `How quickly can WATECH launch ${catalogItem.name}?`,
        answer: "Standard execution sprints deploy within 7 to 14 business days following asset delegation and scope confirmation."
      },
      {
        question: "How does payment and ad spend work?",
        answer: "WATECH charges a transparent setup fee and monthly retainer. Advertising budgets (Meta/Google) are billed directly to your own business credit card by the ad networks."
      }
    ],
    ctaWhatsAppMessage: `Assalam o Alaikum WATECH, I am interested in learning more about ${catalogItem.name}.`
  };
}

export async function generateStaticParams() {
  const slugs = new Set<string>();
  DIGITAL_SERVICES.forEach((s) => slugs.add(s.slug));
  SERVICES.forEach((s) => slugs.add(s.slug));
  return Array.from(slugs).map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const service = resolveService(slug);

  if (!service) {
    return {
      title: "Service Not Found | Watech Digital Services",
      description: "The requested digital service could not be found.",
    };
  }

  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://www.waseemabbas.online";
  const serviceUrl = `${siteUrl}/services/${service.slug}`;

  return {
    title: `${service.title} in Pakistan | Watech Solutions`,
    description: service.heroDescription,
    keywords: [
      service.title,
      `${service.title} Pakistan`,
      `${service.title} Lahore`,
      "Real estate digital marketing",
      "Chinioti furniture marketing",
      "Watech Solutions",
    ].join(", "),
    alternates: {
      canonical: serviceUrl,
    },
    openGraph: {
      title: `${service.title} | Watech Digital Services`,
      description: service.heroDescription,
      url: serviceUrl,
      siteName: "Watech Solutions Platform",
      type: "website",
    },
  };
}

export default async function ServiceDetailPage({ params }: PageProps) {
  const { slug } = await params;
  const service = resolveService(slug);

  if (!service) {
    notFound();
  }

  const otherServices = getOtherServices(service.slug);
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://www.waseemabbas.online";
  const serviceUrl = `${siteUrl}/services/${service.slug}`;

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Service",
        "@id": `${serviceUrl}/#service`,
        name: service.title,
        description: service.heroDescription,
        provider: {
          "@type": "Organization",
          name: "WATECH Solutions",
          url: siteUrl,
        },
        areaServed: {
          "@type": "Country",
          name: "Pakistan",
        },
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          {
            "@type": "ListItem",
            position: 1,
            name: "Home",
            item: siteUrl,
          },
          {
            "@type": "ListItem",
            position: 2,
            name: "Digital Services",
            item: `${siteUrl}/services`,
          },
          {
            "@type": "ListItem",
            position: 3,
            name: service.title,
            item: serviceUrl,
          },
        ],
      },
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <ServiceDetailClient service={service} otherServices={otherServices} />
    </>
  );
}
