import { NextRequest, NextResponse } from "next/server";
import crypto from "crypto";
import { calculateAuthoritativePricingEngine } from "@/lib/pricing-engine";
import { ConfiguredItemSelection, OfferRecord, CurrencyCode, BillingCycle } from "@/types/offer-builder";
import { createLead } from "@/lib/services/leads";
import {
  computePayloadFingerprint,
  checkDuplicateSubmission,
  saveOfferRecord,
} from "@/lib/offer-store";

// In-memory rate limiting map (IP -> timestamps)
const rateLimitMap = new Map<string, number[]>();
const RATE_LIMIT_WINDOW_MS = 10 * 60 * 1000; // 10 minutes
const MAX_SUBMISSIONS_PER_WINDOW = 5;

function isRateLimited(ip: string): boolean {
  const now = Date.now();
  const timestamps = rateLimitMap.get(ip) || [];
  const validTimestamps = timestamps.filter((t) => now - t < RATE_LIMIT_WINDOW_MS);

  if (validTimestamps.length >= MAX_SUBMISSIONS_PER_WINDOW) {
    rateLimitMap.set(ip, validTimestamps);
    return true;
  }

  validTimestamps.push(now);
  rateLimitMap.set(ip, validTimestamps);
  return false;
}

/**
 * Standardized E.164 Phone Sanitizer
 */
export function sanitizeToE164(rawPhone: string): { isValid: boolean; phone: string } {
  if (!rawPhone || typeof rawPhone !== "string") {
    return { isValid: false, phone: "" };
  }

  let cleaned = rawPhone.replace(/[^0-9+]/g, "").trim();

  // Convert Pakistani local formats (e.g. 03270831470 -> +923270831470)
  if (cleaned.startsWith("03")) {
    cleaned = "+92" + cleaned.slice(1);
  } else if (cleaned.startsWith("92") && !cleaned.startsWith("+")) {
    cleaned = "+" + cleaned;
  } else if (!cleaned.startsWith("+") && cleaned.length === 10) {
    cleaned = "+92" + cleaned;
  }

  // Must match E.164: + followed by 10 to 15 digits
  const e164Regex = /^\+[1-9]\d{9,14}$/;
  const isValid = e164Regex.test(cleaned);

  return { isValid, phone: cleaned };
}

export async function POST(req: NextRequest) {
  try {
    const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "127.0.0.1";
    const userAgent = req.headers.get("user-agent") || "unknown";

    // 1. Enforce Rate Limiting
    if (isRateLimited(ip)) {
      return NextResponse.json(
        {
          success: false,
          error: {
            code: "RATE_LIMIT_EXCEEDED",
            message: "Too many offer submissions from this network. Please wait a few minutes before submitting another proposal.",
          },
          meta: {
            timestamp: new Date().toISOString(),
            requestId: crypto.randomUUID(),
          },
        },
        { status: 429 }
      );
    }

    const body = await req.json();
    const {
      idempotencyKey,
      customer,
      businessProfile,
      items,
      answers,
      originPackageSlug,
      currency,
      billingCycle,
      targetMonthlyAdSpend,
    } = body;

    // 2. Schema Validation: Customer Contact Information
    if (!customer || typeof customer !== "object") {
      return NextResponse.json(
        {
          success: false,
          error: {
            code: "INVALID_CUSTOMER_PAYLOAD",
            message: "Customer contact profile is required.",
          },
        },
        { status: 400 }
      );
    }

    const fullName = typeof customer.fullName === "string" ? customer.fullName.trim() : "";
    if (fullName.length < 2 || fullName.length > 80) {
      return NextResponse.json(
        {
          success: false,
          error: {
            code: "INVALID_CUSTOMER_NAME",
            message: "Full name must be between 2 and 80 characters.",
            details: [{ field: "customer.fullName", issue: "Name length or format invalid" }],
          },
        },
        { status: 400 }
      );
    }

    // Phone Sanitization (E.164)
    const { isValid: isPhoneValid, phone: cleanPhone } = sanitizeToE164(customer.whatsappNumber);
    if (!isPhoneValid) {
      return NextResponse.json(
        {
          success: false,
          error: {
            code: "INVALID_PHONE_NUMBER",
            message: "Please provide a valid WhatsApp phone number in international or local format (e.g. 0327-0831470 or +923270831470).",
            details: [{ field: "customer.whatsappNumber", issue: "Failed E.164 standardization" }],
          },
        },
        { status: 400 }
      );
    }

    // Optional Email validation if supplied
    let cleanEmail: string | undefined = undefined;
    if (typeof customer.email === "string" && customer.email.trim().length > 0) {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(customer.email.trim())) {
        return NextResponse.json(
          {
            success: false,
            error: {
              code: "INVALID_EMAIL",
              message: "Provided email address format is invalid.",
              details: [{ field: "customer.email", issue: "Regex match failed" }],
            },
          },
          { status: 400 }
        );
      }
      cleanEmail = customer.email.trim().toLowerCase();
    }

    // Items array check
    if (!items || !Array.isArray(items) || items.length === 0) {
      return NextResponse.json(
        {
          success: false,
          error: {
            code: "EMPTY_OFFER",
            message: "Please select at least one service before submitting an offer.",
          },
        },
        { status: 400 }
      );
    }

    // 3. Idempotency & Duplicate Check
    const serviceSlugs = items
      .map((i: { serviceSlug?: string }) => (typeof i.serviceSlug === "string" ? i.serviceSlug.trim() : ""))
      .filter((s: string) => s.length > 0);
    const businessName = businessProfile?.businessName ? String(businessProfile.businessName).trim() : "Individual";

    const fingerprint = computePayloadFingerprint(cleanPhone, serviceSlugs, businessName);
    const existingOffer = checkDuplicateSubmission(idempotencyKey, fingerprint);

    if (existingOffer) {
      // Idempotent Return: Return existing offer without duplicating records or double-charging
      return NextResponse.json(
        {
          success: true,
          data: {
            offerId: existingOffer.offerId,
            status: existingOffer.status,
            isIdempotentReplay: true,
            pricing: existingOffer.pricingSnapshot,
            expiresAt: existingOffer.expiresAt,
            whatsappRedirectUrl: `https://wa.me/923270831470?text=${encodeURIComponent(
              `Assalam-o-Alaikum WATECH Strategy Desk,\nI am following up on my previously submitted Offer ID: ${existingOffer.offerId} for ${existingOffer.businessProfile.businessName}.`
            )}`,
          },
        },
        { status: 200 }
      );
    }

    // 4. Server-Authoritative Recalculation (Zero Client-Side Trust)
    const sanitizedSelections: ConfiguredItemSelection[] = [];
    for (const item of items) {
      if (typeof item.serviceSlug === "string" && item.serviceSlug.trim().length > 0) {
        sanitizedSelections.push({
          serviceSlug: item.serviceSlug.trim(),
          selectedOptionId: typeof item.selectedOptionId === "string" ? item.selectedOptionId.trim() : "",
          quantity: typeof item.quantity === "number" && item.quantity > 0 ? Math.min(item.quantity, 10) : 1,
          selectedDeliverableIds: Array.isArray(item.selectedDeliverableIds) ? item.selectedDeliverableIds : [],
          selectedAddOnIds: Array.isArray(item.selectedAddOnIds) ? item.selectedAddOnIds : [],
        });
      }
    }

    const pricingSnapshot = calculateAuthoritativePricingEngine(sanitizedSelections, {
      currency: (currency as CurrencyCode) || "PKR",
      billingCycle: (billingCycle as BillingCycle) || "monthly",
      targetAdSpend: typeof targetMonthlyAdSpend === "number" ? targetMonthlyAdSpend : 150000,
      originPackageSlug: typeof originPackageSlug === "string" ? originPackageSlug : undefined,
    });

    // 5. Generate Reference ID & Server Timestamps
    const now = new Date();
    const dateStr = now.toISOString().slice(0, 10).replace(/-/g, ""); // YYYYMMDD
    const randomHex = crypto.randomBytes(2).toString("hex").toUpperCase();
    const offerId = `WTC-OFFER-${dateStr}-${randomHex}`;
    const expiresAt = pricingSnapshot.expiresAt;

    // 6. Assemble Immutable Offer Record
    const offerRecord: OfferRecord = {
      offerId,
      idempotencyKey: typeof idempotencyKey === "string" ? idempotencyKey : undefined,
      customer: {
        fullName,
        whatsappNumber: cleanPhone,
        email: cleanEmail,
        city: customer.city ? String(customer.city).trim() : "Pakistan",
      },
      businessProfile: {
        businessName,
        industrySector: businessProfile?.industrySector || "General Business",
        operationalMaturity: businessProfile?.operationalMaturity || "grow",
        monthlyMarketingBudgetComfort: businessProfile?.monthlyMarketingBudgetComfort || "150k_400k",
        currentWebsiteUrl: businessProfile?.currentWebsiteUrl ? String(businessProfile.currentWebsiteUrl).trim() : undefined,
      },
      originPackageSlug: typeof originPackageSlug === "string" ? originPackageSlug : undefined,
      items: pricingSnapshot.lineItems,
      answers: answers && typeof answers === "object" ? answers : {},
      pricingSnapshot,
      status: "submitted",
      submissionSource: "web_builder",
      clientIp: ip,
      userAgent,
      createdAt: now.toISOString(),
      updatedAt: now.toISOString(),
      expiresAt,
    };

    // 7. Persist to Authoritative Server Store
    await saveOfferRecord(offerRecord, fingerprint);

    // 8. Best-Effort Sync to Existing Leads Collection
    try {
      const summaryNotes = `[Offer Builder ${offerId}] | Business: ${businessName} | Services (${pricingSnapshot.lineItems.length}): ${pricingSnapshot.lineItems.map((i) => i.serviceName).join(", ")} | Setup: ${pricingSnapshot.currency} ${pricingSnapshot.oneTimeSetupTotal.toLocaleString()} | Monthly: ${pricingSnapshot.currency} ${pricingSnapshot.monthlyRetainerTotal.toLocaleString()}/mo`;

      await createLead({
        customerName: `${fullName} (${businessName})`,
        phone: cleanPhone,
        whatsapp: cleanPhone,
        email: cleanEmail,
        category: "digital_services",
        source: "custom_offer_builder",
        requiredService: originPackageSlug || "Custom Offer Bundle",
        budget: `${pricingSnapshot.currency} ${pricingSnapshot.monthlyRetainerTotal.toLocaleString()}/mo`,
        city: offerRecord.customer.city,
        notes: summaryNotes,
      });

      // 8B. Ingest Directly into Unified CRM Pipeline
      try {
        const { createDeal } = await import("@/lib/crm/crm-service");
        const mappedIndustry = (businessProfile?.industrySector?.toLowerCase().includes("real")
          ? "real_estate"
          : businessProfile?.industrySector?.toLowerCase().includes("furn")
          ? "furniture"
          : businessProfile?.industrySector?.toLowerCase().includes("event")
          ? "events"
          : businessProfile?.industrySector?.toLowerCase().includes("tech")
          ? "tech_software"
          : "general_business") as any;

        createDeal({
          title: `${businessName} Growth Blueprint`,
          contactName: fullName,
          phone: cleanPhone,
          email: cleanEmail,
          companyName: businessName,
          city: offerRecord.customer.city,
          stage: "proposal",
          priority: "high",
          source: "offer_builder",
          sourceReferenceId: offerId,
          industry: mappedIndustry,
          dealValueOneTime: pricingSnapshot.oneTimeSetupTotal,
          dealValueMonthlyRetainer: pricingSnapshot.monthlyRetainerTotal,
          expectedCloseDays: 14,
          tags: ["Offer Builder", "Proposal Dispatched"],
          nextAction: {
            taskDescription: "Follow up on Generated WhatsApp Blueprint",
            dueDays: 2,
          },
        });
      } catch (crmErr) {
        console.warn("[Submit] Notice: CRM ingestion skipped:", crmErr);
      }
    } catch (leadSyncErr) {
      console.warn("[Submit] Notice: Firestore lead sync skipped in demo/offline mode:", leadSyncErr);
    }

    // 9. Generate Pre-Filled WhatsApp Dispatch URL
    const oneTimeFormatted =
      pricingSnapshot.oneTimeSetupTotal > 0
        ? `${pricingSnapshot.currency} ${pricingSnapshot.oneTimeSetupTotal.toLocaleString()}`
        : "Custom Quote";
    const monthlyFormatted =
      pricingSnapshot.monthlyRetainerTotal > 0
        ? `${pricingSnapshot.currency} ${pricingSnapshot.monthlyRetainerTotal.toLocaleString()}/mo`
        : "Custom Quote";

    const waText = `Assalam-o-Alaikum WATECH Strategy Desk,\nI have submitted an official Custom Growth Offer on WATECH Solutions:\n\n• Offer ID: ${offerId}\n• Client Name: ${fullName}\n• Business: ${businessName} (${offerRecord.businessProfile.industrySector})\n• City: ${offerRecord.customer.city}\n• Services Selected (${pricingSnapshot.lineItems.length}): ${pricingSnapshot.lineItems.map((i) => i.serviceName).join(", ")}\n• One-Time Setup: ${oneTimeFormatted}\n• Monthly Retainer: ${monthlyFormatted}\n• Snapshot Hash: ${pricingSnapshot.snapshotHash.slice(0, 10)}...\n\nPlease confirm discovery session availability to review my blueprint.`;

    const whatsappRedirectUrl = `https://wa.me/923270831470?text=${encodeURIComponent(waText)}`;

    return NextResponse.json(
      {
        success: true,
        data: {
          offerId,
          status: "submitted",
          pricing: pricingSnapshot,
          expiresAt,
          whatsappRedirectUrl,
          createdAt: offerRecord.createdAt,
        },
        meta: {
          timestamp: new Date().toISOString(),
          version: "2.0-authoritative",
        },
      },
      { status: 201 }
    );
  } catch (error) {
    return NextResponse.json(
      {
        success: false,
        error: {
          code: "SUBMISSION_FAILED",
          message: error instanceof Error ? error.message : "Failed to process offer submission",
        },
        meta: {
          timestamp: new Date().toISOString(),
          requestId: crypto.randomUUID(),
        },
      },
      { status: 500 }
    );
  }
}
