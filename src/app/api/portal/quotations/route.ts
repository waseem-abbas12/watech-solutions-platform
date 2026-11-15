import { NextRequest, NextResponse } from "next/server";
import {
  validateSession,
  getCustomerQuotations,
  acceptCustomerQuotation,
  requestQuotationRevision,
} from "@/lib/portal/customer-service";

export async function GET(req: NextRequest) {
  const authHeader = req.headers.get("authorization") || "";
  const token = authHeader.replace(/^Bearer\s+/i, "").trim() || req.nextUrl.searchParams.get("token") || "";

  const customer = validateSession(token);
  if (!customer) {
    return NextResponse.json({ success: false, error: "Unauthorized." }, { status: 401 });
  }

  const quotations = getCustomerQuotations(customer.id);
  return NextResponse.json({ success: true, quotations });
}

export async function POST(req: NextRequest) {
  try {
    const authHeader = req.headers.get("authorization") || "";
    const token = authHeader.replace(/^Bearer\s+/i, "").trim();

    const customer = validateSession(token);
    if (!customer) {
      return NextResponse.json({ success: false, error: "Unauthorized." }, { status: 401 });
    }

    const body = await req.json();
    const { action, quotationId, revisionNotes } = body;

    if (action === "accept") {
      const updated = acceptCustomerQuotation(customer.id, quotationId, customer.name);
      if (!updated) {
        return NextResponse.json({ success: false, error: "Quotation not found or unauthorized." }, { status: 404 });
      }
      return NextResponse.json({ success: true, quotation: updated });
    }

    if (action === "request_revision") {
      const updated = requestQuotationRevision(customer.id, quotationId, revisionNotes || "Revision requested by client.");
      if (!updated) {
        return NextResponse.json({ success: false, error: "Quotation not found or unauthorized." }, { status: 404 });
      }
      return NextResponse.json({ success: true, quotation: updated });
    }

    return NextResponse.json({ success: false, error: "Invalid action." }, { status: 400 });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Quotation processing error";
    return NextResponse.json({ success: false, error: message }, { status: 500 });
  }
}
