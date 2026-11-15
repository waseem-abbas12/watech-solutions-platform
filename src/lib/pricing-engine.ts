import crypto from "crypto";
import {
  SERVICES,
  READY_MADE_PACKAGES,
} from "@/lib/catalogue-data";
import {
  ConfiguredItemSelection,
  CurrencyCode,
  BillingCycle,
  AuthoritativeLineItem,
  AppliedDiscount,
  AuthoritativePricingResult,
  Service,
} from "@/types/offer-builder";

// Approved Fixed / Hedged Currency Conversion Matrix
export const CURRENCY_EXCHANGE_RATES: Record<CurrencyCode, number> = {
  PKR: 1,
  USD: 280,
  AED: 76.5,
  SAR: 74.5,
  GBP: 360,
};

export const PRICE_VALIDITY_DAYS = 14;

export interface PricingCalculationOptions {
  currency?: CurrencyCode;
  billingCycle?: BillingCycle;
  targetAdSpend?: number;
  originPackageSlug?: string;
  voucherCode?: string;
}

/**
 * Validates service capability and availability
 */
export function validateServiceAvailability(serviceSlug: string): {
  isAvailable: boolean;
  service?: Service;
  reason?: string;
} {
  const service = SERVICES.find((s) => s.slug === serviceSlug);
  if (!service) {
    return { isAvailable: false, reason: `Service '${serviceSlug}' does not exist in the catalogue.` };
  }
  if (!service.isActive) {
    return { isAvailable: false, service, reason: `Service '${service.name}' is currently inactive.` };
  }
  if (service.capabilityStatus === "future_capability") {
    return {
      isAvailable: false,
      service,
      reason: `Service '${service.name}' is on the future roadmap and cannot be quoted at this time.`,
    };
  }
  return { isAvailable: true, service };
}

/**
 * Authoritative Server-Side Pricing Engine
 * Zero client-side price trust. Computes exact 3-bucket totals, approved discounts,
 * pass-throughs, currency conversions, and cryptographic snapshot hash.
 */
export function calculateAuthoritativePricingEngine(
  selections: ConfiguredItemSelection[],
  options: PricingCalculationOptions = {}
): AuthoritativePricingResult {
  const currency: CurrencyCode = options.currency || "PKR";
  const billingCycle: BillingCycle = options.billingCycle || "monthly";
  const targetAdSpend = typeof options.targetAdSpend === "number" && options.targetAdSpend > 0 ? options.targetAdSpend : 150000;
  const originPackageSlug = options.originPackageSlug;

  const rate = CURRENCY_EXCHANGE_RATES[currency] || 1;

  let baseOneTimeSubtotal = 0;
  let baseMonthlySubtotal = 0;
  let requiresDiscoveryQuote = false;
  let hasPaidAds = false;
  let hasWebsite = false;
  let hasWhatsAppBot = false;

  const lineItems: AuthoritativeLineItem[] = [];

  for (const item of selections) {
    const { isAvailable, service, reason } = validateServiceAvailability(item.serviceSlug);
    if (!isAvailable || !service) {
      // Skip or note invalid service
      continue;
    }

    if (["meta-ads", "google-search-ppc", "tiktok-performance-ads"].includes(service.slug)) {
      hasPaidAds = true;
    }
    if (["nextjs-websites", "landing-pages"].includes(service.slug)) {
      hasWebsite = true;
    }
    if (service.slug === "whatsapp-ai-bot") {
      hasWhatsAppBot = true;
    }

    const selectedOption = service.options.find((o) => o.id === item.selectedOptionId) || service.options[0];
    const qty = typeof item.quantity === "number" && item.quantity > 0 ? Math.min(item.quantity, 10) : 1;

    let itemOneTimeTotal: number | null = null;
    let itemMonthlyTotal: number | null = null;
    let isItemCustomQuote = false;

    // One-Time Setup price check
    if (selectedOption?.oneTimePriceAmount === null) {
      if (service.pricingModelType === "fixed_one_time" || service.pricingModelType === "custom_quote_required") {
        isItemCustomQuote = true;
        requiresDiscoveryQuote = true;
      }
    } else if (selectedOption && typeof selectedOption.oneTimePriceAmount === "number") {
      itemOneTimeTotal = selectedOption.oneTimePriceAmount * qty;
      baseOneTimeSubtotal += itemOneTimeTotal;
    }

    // Monthly Retainer price check
    if (selectedOption?.monthlyRetainerAmount === null) {
      if (service.pricingModelType === "monthly_retainer" || service.pricingModelType === "hybrid") {
        isItemCustomQuote = true;
        requiresDiscoveryQuote = true;
      }
    } else if (selectedOption && typeof selectedOption.monthlyRetainerAmount === "number") {
      itemMonthlyTotal = selectedOption.monthlyRetainerAmount * qty;
      baseMonthlySubtotal += itemMonthlyTotal;
    }

    // Add-ons calculation
    let addOnsOneTime = 0;
    let addOnsMonthly = 0;
    const validatedAddOns: string[] = [];

    if (Array.isArray(item.selectedAddOnIds)) {
      for (const addOnId of item.selectedAddOnIds) {
        const addOn = service.addOns.find((a) => a.id === addOnId);
        if (addOn) {
          validatedAddOns.push(addOn.id);
          addOnsOneTime += addOn.oneTimePriceAmount;
          addOnsMonthly += addOn.monthlyRetainerAmount;
        }
      }
    }

    baseOneTimeSubtotal += addOnsOneTime;
    baseMonthlySubtotal += addOnsMonthly;

    lineItems.push({
      serviceSlug: service.slug,
      serviceName: service.name,
      optionId: selectedOption?.id || "default",
      optionName: selectedOption?.name || "Standard",
      quantity: qty,
      unitOneTime: selectedOption?.oneTimePriceAmount ?? null,
      unitMonthly: selectedOption?.monthlyRetainerAmount ?? null,
      totalOneTime: itemOneTimeTotal,
      totalMonthly: itemMonthlyTotal,
      addOnsTotalOneTime: addOnsOneTime,
      addOnsTotalMonthly: addOnsMonthly,
      selectedAddOns: validatedAddOns,
      isCustomQuote: isItemCustomQuote,
    });
  }

  // Approved Discount Engine
  const appliedDiscounts: AppliedDiscount[] = [];
  let oneTimeDiscountAmount = 0;
  let monthlyDiscountAmount = 0;

  // 1. Ready-Made Package Bundle Discount (10% on One-Time Setup if full package items are present)
  if (originPackageSlug) {
    const pkg = READY_MADE_PACKAGES.find((p) => p.slug === originPackageSlug);
    if (pkg) {
      const selectedSlugs = new Set(selections.map((s) => s.serviceSlug));
      const requiredSlugs = pkg.items.map((i) => i.serviceSlug);
      const isCompleteBundle = requiredSlugs.every((slug) => selectedSlugs.has(slug));

      if (isCompleteBundle && baseOneTimeSubtotal > 0) {
        const bundleDiscount = Math.round(baseOneTimeSubtotal * 0.10);
        oneTimeDiscountAmount += bundleDiscount;
        appliedDiscounts.push({
          code: "PACKAGE_BUNDLE_10",
          name: `${pkg.name} Bundle Savings`,
          percentage: 10,
          amount: bundleDiscount,
          type: "bundle",
        });
      }
    }
  }

  // 2. Billing Cycle Prepayment Discounts on Monthly Retainers
  if (billingCycle === "quarterly" && baseMonthlySubtotal > 0) {
    const quarterlyDiscount = Math.round(baseMonthlySubtotal * 0.10);
    monthlyDiscountAmount += quarterlyDiscount;
    appliedDiscounts.push({
      code: "PREPAY_QUARTERLY_10",
      name: "Quarterly Prepayment Discount (10% Off Retainer)",
      percentage: 10,
      amount: quarterlyDiscount,
      type: "quarterly_prepay",
    });
  } else if (billingCycle === "annual" && baseMonthlySubtotal > 0) {
    const annualDiscount = Math.round(baseMonthlySubtotal * 0.15);
    monthlyDiscountAmount += annualDiscount;
    appliedDiscounts.push({
      code: "PREPAY_ANNUAL_15",
      name: "Annual Prepayment Discount (15% Off Retainer)",
      percentage: 15,
      amount: annualDiscount,
      type: "annual_prepay",
    });
  }

  // Final Net Totals in Base PKR
  const finalOneTimePKR = Math.max(0, baseOneTimeSubtotal - oneTimeDiscountAmount);
  const finalMonthlyPKR = Math.max(0, baseMonthlySubtotal - monthlyDiscountAmount);

  // Currency Conversion with Integer Mathematical Rounding
  const convertedOneTime = currency === "PKR" ? finalOneTimePKR : Math.round(finalOneTimePKR / rate);
  const convertedMonthly = currency === "PKR" ? finalMonthlyPKR : Math.round(finalMonthlyPKR / rate);
  const convertedMediaAdSpend = currency === "PKR" ? (hasPaidAds ? targetAdSpend : 0) : Math.round((hasPaidAds ? targetAdSpend : 0) / rate);
  const domainFeePKR = hasWebsite ? 3500 : 0;
  const convertedDomainFees = currency === "PKR" ? domainFeePKR : Math.round(domainFeePKR / rate);

  // Timestamps
  const now = new Date();
  const calculatedAt = now.toISOString();
  const expiresAt = new Date(now.getTime() + PRICE_VALIDITY_DAYS * 24 * 60 * 60 * 1000).toISOString();

  // Cryptographic Tamper-Proof Snapshot Hash
  const hashPayload = JSON.stringify({
    items: lineItems.map((l) => ({ slug: l.serviceSlug, opt: l.optionId, q: l.quantity, add: l.selectedAddOns })),
    finalOneTimePKR,
    finalMonthlyPKR,
    calculatedAt,
    expiresAt,
  });
  const snapshotHash = crypto.createHash("sha256").update(hashPayload).digest("hex");

  return {
    oneTimeSetupTotal: convertedOneTime,
    monthlyRetainerTotal: convertedMonthly,
    baseOneTimeSubtotal: currency === "PKR" ? baseOneTimeSubtotal : Math.round(baseOneTimeSubtotal / rate),
    baseMonthlySubtotal: currency === "PKR" ? baseMonthlySubtotal : Math.round(baseMonthlySubtotal / rate),
    currency,
    exchangeRateApplied: rate,
    billingCycle,
    appliedDiscounts: appliedDiscounts.map((d) => ({
      ...d,
      amount: currency === "PKR" ? d.amount : Math.round(d.amount / rate),
    })),
    thirdPartyExpenses: {
      estimatedMediaAdSpend: convertedMediaAdSpend,
      estimatedCloudApiFees: hasWhatsAppBot
        ? "Official Meta Cloud API conversation usage direct to Meta (~$0.01/chat)"
        : "None",
      estimatedDomainFees: convertedDomainFees,
      currency,
    },
    lineItems,
    requiresDiscoveryQuote,
    priceValidityDays: PRICE_VALIDITY_DAYS,
    snapshotHash,
    calculatedAt,
    expiresAt,
  };
}
