import { NextRequest, NextResponse } from "next/server";
import { verifyAdminAuth } from "@/lib/crm/auth";
import { updateMilestonePayment } from "@/lib/projects/project-service";

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const auth = verifyAdminAuth(req);
  if (!auth.isAuthorized) {
    return NextResponse.json(
      { success: false, error: { code: "UNAUTHORIZED", message: auth.reason || "Unauthorized" } },
      { status: 401 }
    );
  }

  try {
    const { id } = await params;
    const body = await req.json();
    const { milestoneId, status, paymentReference } = body;

    if (!milestoneId || !status) {
      return NextResponse.json(
        { success: false, error: { code: "MISSING_FIELDS", message: "milestoneId and status are required." } },
        { status: 400 }
      );
    }

    const milestone = updateMilestonePayment(id, milestoneId, status, paymentReference);
    if (!milestone) {
      return NextResponse.json(
        { success: false, error: { code: "NOT_FOUND", message: "Milestone or project not found." } },
        { status: 404 }
      );
    }

    return NextResponse.json({ success: true, data: { milestone } });
  } catch (error) {
    return NextResponse.json(
      {
        success: false,
        error: { code: "PAYMENT_UPDATE_FAILED", message: error instanceof Error ? error.message : "Failed to update milestone payment" },
      },
      { status: 400 }
    );
  }
}
