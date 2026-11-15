import { NextRequest, NextResponse } from "next/server";
import { calculateAuthoritativePricingEngine } from "@/lib/pricing-engine";
import { ConfiguredItemSelection, CurrencyCode, BillingCycle } from "@/types/offer-builder";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { items, targetMonthlyAdSpend, currency, billingCycle, originPackageSlug } = body;

    if (!items || !Array.isArray(items)) {
      return NextResponse.json(
        {
          success: false,
          error: {
            code: "INVALID_PAYLOAD",
            message: "Request must include an array of selected items.",
          },
          meta: {
            timestamp: new Date().toISOString(),
            requestId: crypto.randomUUID(),
          },
        },
        { status: 400 }
      );
    }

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

    // Authoritative Server-Authoritative Calculation (Zero trust in client-supplied prices)
    const result = calculateAuthoritativePricingEngine(sanitizedSelections, {
      currency: (currency as CurrencyCode) || "PKR",
      billingCycle: (billingCycle as BillingCycle) || "monthly",
      targetAdSpend: typeof targetMonthlyAdSpend === "number" ? targetMonthlyAdSpend : 150000,
      originPackageSlug: typeof originPackageSlug === "string" ? originPackageSlug : undefined,
    });

    return NextResponse.json({
      success: true,
      data: result,
      meta: {
        timestamp: new Date().toISOString(),
        itemCount: result.lineItems.length,
        version: "2.0-authoritative",
      },
    });
  } catch (error) {
    return NextResponse.json(
      {
        success: false,
        error: {
          code: "CALCULATION_FAILED",
          message: error instanceof Error ? error.message : "Internal calculation error",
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
