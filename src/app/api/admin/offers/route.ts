import { NextRequest, NextResponse } from "next/server";
import { getAllOffers, getOfferRecord, updateOfferRecord } from "@/lib/offer-store";
import { OfferStatus } from "@/types/offer-builder";

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const offerId = searchParams.get("offerId");

    if (offerId) {
      const single = getOfferRecord(offerId);
      if (!single) {
        return NextResponse.json({ success: false, error: "Offer not found" }, { status: 404 });
      }
      return NextResponse.json({ success: true, offer: single });
    }

    const offers = getAllOffers();
    return NextResponse.json({
      success: true,
      count: offers.length,
      offers,
    });
  } catch (error) {
    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : "Failed to load offers",
      },
      { status: 500 }
    );
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const body = await req.json();
    const { offerId, status, newNote, assignedAdmin, expiresAt, adjustedPricing } = body;

    if (!offerId) {
      return NextResponse.json({ success: false, error: "offerId is required" }, { status: 400 });
    }

    const validStatuses: OfferStatus[] = [
      "draft",
      "submitted",
      "under_review",
      "scope_confirmed",
      "quotation_sent",
      "approved",
      "payment",
      "in_progress",
      "completed",
      "rejected",
    ];

    if (status && !validStatuses.includes(status)) {
      return NextResponse.json(
        { success: false, error: `Invalid status '${status}'. Must be one of: ${validStatuses.join(", ")}` },
        { status: 400 }
      );
    }

    const updated = await updateOfferRecord(offerId, {
      ...(status ? { status } : {}),
      ...(assignedAdmin ? { assignedAdmin } : {}),
      ...(expiresAt ? { expiresAt } : {}),
      ...(adjustedPricing ? { adjustedPricing } : {}),
      newNote,
    });

    if (!updated) {
      return NextResponse.json({ success: false, error: "Offer record not found" }, { status: 404 });
    }

    return NextResponse.json({
      success: true,
      offer: updated,
    });
  } catch (error) {
    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : "Failed to update offer",
      },
      { status: 500 }
    );
  }
}
