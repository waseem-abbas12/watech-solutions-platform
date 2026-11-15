import { NextRequest, NextResponse } from "next/server";
import { getPublicOfferStatus } from "@/lib/offer-store";

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const ref = searchParams.get("ref") || searchParams.get("offerId");

    if (!ref || typeof ref !== "string" || ref.trim().length === 0) {
      return NextResponse.json(
        {
          success: false,
          error: {
            code: "MISSING_OFFER_REFERENCE",
            message: "Offer reference ID is required (e.g., ?ref=WTC-OFFER-20261109-XXXX).",
          },
        },
        { status: 400 }
      );
    }

    const publicStatus = getPublicOfferStatus(ref.trim());

    if (!publicStatus) {
      return NextResponse.json(
        {
          success: false,
          error: {
            code: "OFFER_NOT_FOUND",
            message: `No proposal record found matching reference '${ref.trim()}'.`,
          },
        },
        { status: 404 }
      );
    }

    // Return non-sensitive status metadata ONLY (PII is completely shielded)
    return NextResponse.json({
      success: true,
      data: publicStatus,
      meta: {
        timestamp: new Date().toISOString(),
        security: "PII_SHIELDED_PUBLIC_STATUS",
      },
    });
  } catch (error) {
    return NextResponse.json(
      {
        success: false,
        error: {
          code: "TRACKING_LOOKUP_FAILED",
          message: error instanceof Error ? error.message : "Internal status lookup failure",
        },
      },
      { status: 500 }
    );
  }
}
