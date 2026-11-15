import { NextRequest, NextResponse } from "next/server";
import { verifyAdminAuth } from "@/lib/crm/auth";
import {
  getAllDeals,
  getDealById,
  createDeal,
  updateDealStage,
  getPipelineSummary,
  detectDuplicateContact,
} from "@/lib/crm/crm-service";
import { CrmStage, CrmPriority, IndustryCategory, CrmSource } from "@/types/crm";

export async function GET(req: NextRequest) {
  const auth = verifyAdminAuth(req);
  if (!auth.isAuthorized) {
    return NextResponse.json(
      { success: false, error: { code: "UNAUTHORIZED", message: auth.reason || "Unauthorized" } },
      { status: 401 }
    );
  }

  try {
    const { searchParams } = new URL(req.url);
    const stage = searchParams.get("stage");
    const search = searchParams.get("search")?.toLowerCase().trim();
    const industry = searchParams.get("industry");
    const priority = searchParams.get("priority");
    const source = searchParams.get("source");

    let deals = getAllDeals();

    if (stage && stage !== "all") {
      deals = deals.filter((d) => d.stage === stage);
    }
    if (industry && industry !== "all") {
      deals = deals.filter((d) => d.industry === industry);
    }
    if (priority && priority !== "all") {
      deals = deals.filter((d) => d.priority === priority);
    }
    if (source && source !== "all") {
      deals = deals.filter((d) => d.source === source);
    }
    if (search) {
      deals = deals.filter(
        (d) =>
          d.title.toLowerCase().includes(search) ||
          d.contactName.toLowerCase().includes(search) ||
          d.companyName.toLowerCase().includes(search) ||
          d.phone.includes(search) ||
          d.dealNumber.toLowerCase().includes(search)
      );
    }

    const summary = getPipelineSummary();

    return NextResponse.json({
      success: true,
      data: {
        deals,
        summary,
        count: deals.length,
      },
    });
  } catch (error) {
    return NextResponse.json(
      {
        success: false,
        error: { code: "FETCH_FAILED", message: error instanceof Error ? error.message : "Failed to load deals" },
      },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  const auth = verifyAdminAuth(req);
  if (!auth.isAuthorized) {
    return NextResponse.json(
      { success: false, error: { code: "UNAUTHORIZED", message: auth.reason || "Unauthorized" } },
      { status: 401 }
    );
  }

  try {
    const body = await req.json();
    const {
      title,
      contactName,
      phone,
      email,
      companyName,
      city,
      stage,
      priority,
      source,
      industry,
      dealValueOneTime,
      dealValueMonthlyRetainer,
      expectedCloseDays,
      assignedOwner,
      tags,
      nextAction,
    } = body;

    if (!title || !contactName || !phone) {
      return NextResponse.json(
        {
          success: false,
          error: { code: "VALIDATION_ERROR", message: "Title, Contact Name, and Phone number are required." },
        },
        { status: 400 }
      );
    }

    // Check for existing duplicates
    const duplicateCheck = detectDuplicateContact(phone, email, companyName);

    const deal = createDeal({
      title: title.trim(),
      contactName: contactName.trim(),
      phone,
      email,
      companyName: companyName ? companyName.trim() : "Individual Client",
      city: city ? city.trim() : "Lahore",
      stage: (stage as CrmStage) || "new_lead",
      priority: (priority as CrmPriority) || "medium",
      source: (source as CrmSource) || "manual_admin",
      industry: (industry as IndustryCategory) || "real_estate",
      dealValueOneTime: Number(dealValueOneTime) || 0,
      dealValueMonthlyRetainer: Number(dealValueMonthlyRetainer) || 0,
      expectedCloseDays: Number(expectedCloseDays) || 21,
      assignedOwner: assignedOwner ? assignedOwner.trim() : "Waseem Abbas",
      tags: Array.isArray(tags) ? tags : ["Manual Lead"],
      nextAction,
    });

    return NextResponse.json(
      {
        success: true,
        data: {
          deal,
          duplicateNotice: duplicateCheck.hasDuplicate
            ? {
                message: `Matched existing contact '${duplicateCheck.existingContact?.fullName}' (${duplicateCheck.confidenceScore}% confidence).`,
                matchedFields: duplicateCheck.matchedFields,
              }
            : null,
        },
      },
      { status: 201 }
    );
  } catch (error) {
    return NextResponse.json(
      {
        success: false,
        error: { code: "CREATE_FAILED", message: error instanceof Error ? error.message : "Failed to create deal" },
      },
      { status: 500 }
    );
  }
}

export async function PATCH(req: NextRequest) {
  const auth = verifyAdminAuth(req);
  if (!auth.isAuthorized) {
    return NextResponse.json(
      { success: false, error: { code: "UNAUTHORIZED", message: auth.reason || "Unauthorized" } },
      { status: 401 }
    );
  }

  try {
    const body = await req.json();
    const { dealId, stage, lostReason } = body;

    if (!dealId || !stage) {
      return NextResponse.json(
        { success: false, error: { code: "MISSING_FIELDS", message: "dealId and stage are required." } },
        { status: 400 }
      );
    }

    const updated = updateDealStage(dealId, stage as CrmStage, lostReason);
    if (!updated) {
      return NextResponse.json(
        { success: false, error: { code: "NOT_FOUND", message: `Deal with ID '${dealId}' not found.` } },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      data: {
        deal: updated,
        summary: getPipelineSummary(),
      },
    });
  } catch (error) {
    return NextResponse.json(
      {
        success: false,
        error: { code: "UPDATE_FAILED", message: error instanceof Error ? error.message : "Failed to update deal" },
      },
      { status: 500 }
    );
  }
}
