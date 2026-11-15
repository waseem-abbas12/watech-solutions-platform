import { NextRequest, NextResponse } from "next/server";
import {
  getAllPendingApprovals,
  resolveApprovalGate,
} from "@/lib/workflows/workflow-engine";

export async function GET() {
  try {
    const approvals = getAllPendingApprovals();
    return NextResponse.json({ success: true, count: approvals.length, approvals });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Failed to load approval gates";
    return NextResponse.json({ success: false, error: message }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { gateId, decision, reviewerName, comments } = body;

    if (!gateId || !decision) {
      return NextResponse.json(
        { success: false, error: "Missing gateId or decision ('approved' | 'rejected')." },
        { status: 400 }
      );
    }

    const result = await resolveApprovalGate(
      gateId,
      decision,
      reviewerName || "Super Administrator",
      comments
    );

    return NextResponse.json({
      success: result.success,
      message: result.message,
      job: result.job,
    });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Failed to resolve approval gate";
    return NextResponse.json({ success: false, error: message }, { status: 500 });
  }
}
