import { NextRequest, NextResponse } from "next/server";
import { getServerInquiries, saveServerInquiry } from "@/lib/server-store";
import { INITIAL_INQUIRIES } from "@/lib/firebase/admin-service";

export async function GET(req: NextRequest) {
  try {
    const serverInquiries = getServerInquiries();
    const serverIds = new Set(serverInquiries.map((i) => i.id));
    const merged = [...serverInquiries, ...INITIAL_INQUIRIES.filter((i) => !serverIds.has(i.id))];

    return NextResponse.json({
      success: true,
      count: merged.length,
      serverInquiriesCount: serverInquiries.length,
      inquiries: merged,
    });
  } catch (error) {
    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : "Failed to retrieve inquiries",
      },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const newInquiry = saveServerInquiry({
      client: body.client || body.name || "Customer",
      phone: body.phone || "03270831470",
      email: body.email || "",
      category: body.category || "Property",
      itemTitle: body.itemTitle || body.serviceRequired || "General Inquiry",
      message: body.message || "",
      status: body.status || "New",
      assignedTo: body.assignedTo || "Operations Admin",
      source: body.source || "api_post",
    });

    // Best-effort ingestion into Unified CRM Pipeline
    try {
      const { createDeal } = await import("@/lib/crm/crm-service");
      const clientName = body.client || body.name || "Website Lead";
      const phone = body.phone || "03270831470";
      const email = body.email;
      const category = (body.category || "").toLowerCase();
      const mappedIndustry = category.includes("furn")
        ? "furniture"
        : category.includes("event")
        ? "events"
        : category.includes("prop") || category.includes("real")
        ? "real_estate"
        : "general_business";

      createDeal({
        title: `${body.itemTitle || body.serviceRequired || "General Inquiry"} - ${clientName}`,
        contactName: clientName,
        phone,
        email,
        companyName: body.companyName || `${clientName} (Inquiry)`,
        stage: "new_lead",
        priority: "medium",
        source: "website_inquiry",
        sourceReferenceId: newInquiry.id,
        industry: mappedIndustry as any,
        dealValueOneTime: 25000,
        dealValueMonthlyRetainer: 0,
        expectedCloseDays: 14,
        tags: [body.category || "Website Inquiry"],
        nextAction: {
          taskDescription: `Contact ${clientName} regarding ${body.itemTitle || "inquiry"}`,
          dueDays: 1,
        },
      });
    } catch (crmErr) {
      console.warn("[Inquiries] Notice: CRM ingestion notice:", crmErr);
    }

    return NextResponse.json({
      success: true,
      inquiry: newInquiry,
    });
  } catch (error) {
    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : "Failed to save inquiry",
      },
      { status: 500 }
    );
  }
}
