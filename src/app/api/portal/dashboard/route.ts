import { NextRequest, NextResponse } from "next/server";
import { validateSession, getCustomerDashboardOverview } from "@/lib/portal/customer-service";

export async function GET(req: NextRequest) {
  try {
    const authHeader = req.headers.get("authorization") || "";
    const token = authHeader.replace(/^Bearer\s+/i, "").trim() || req.nextUrl.searchParams.get("token") || "";

    if (!token) {
      return NextResponse.json({ success: false, error: "Unauthorized: Missing portal token." }, { status: 401 });
    }

    const customer = validateSession(token);
    if (!customer) {
      return NextResponse.json({ success: false, error: "Unauthorized: Session expired." }, { status: 401 });
    }

    const dashboard = getCustomerDashboardOverview(customer);
    return NextResponse.json({ success: true, dashboard });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Dashboard retrieval error";
    return NextResponse.json({ success: false, error: message }, { status: 500 });
  }
}
