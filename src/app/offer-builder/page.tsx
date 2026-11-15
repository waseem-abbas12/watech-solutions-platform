import { Metadata } from "next";
import { OfferBuilderRoot } from "@/components/offer-builder/OfferBuilderRoot";

export const metadata: Metadata = {
  title: "Interactive Offer Builder | WATECH Solutions",
  description:
    "Configure your custom business growth engine. Select verified Meta ads, high-speed Next.js websites, WhatsApp AI bots, and sales CRM pipelines with 100% transparent pricing.",
  alternates: {
    canonical: "https://www.waseemabbas.online/offer-builder",
  },
};

interface OfferBuilderPageProps {
  searchParams: Promise<{
    package?: string;
    problem?: string;
    pathway?: "packages" | "custom" | "diagnostic";
  }>;
}

export default async function OfferBuilderPage({ searchParams }: OfferBuilderPageProps) {
  const resolvedSearchParams = await searchParams;
  const initialPackage = resolvedSearchParams?.package;
  const initialProblem = resolvedSearchParams?.problem;
  const initialPathway = resolvedSearchParams?.pathway;

  return (
    <main className="min-h-screen bg-slate-950 text-slate-100 pt-24 pb-20 selection:bg-blue-600 selection:text-white">
      <OfferBuilderRoot
        initialPackageSlug={initialPackage}
        initialProblemSlug={initialProblem}
        initialPathway={initialPathway}
      />
    </main>
  );
}
