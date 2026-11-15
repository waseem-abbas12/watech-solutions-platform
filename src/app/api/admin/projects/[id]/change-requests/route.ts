import { NextRequest, NextResponse } from "next/server";
import { verifyAdminAuth } from "@/lib/crm/auth";
import { submitChangeRequest, reviewChangeRequest } from "@/lib/projects/project-service";

export async function POST(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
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
    const { originalScopeDescription, requestedChangeDescription, justification, costImpactPKR, timelineImpactDays, requestedBy } = body;

    if (!requestedChangeDescription) {
      return NextResponse.json(
        { success: false, error: { code: "VALIDATION_ERROR", message: "Requested change description is required." } },
        { status: 400 }
      );
    }

    const cr = submitChangeRequest(id, {
      originalScopeDescription: originalScopeDescription || "Standard Project Deliverables",
      requestedChangeDescription,
      justification: justification || "Client requested scope enhancement",
      costImpactPKR: Number(costImpactPKR) || 0,
      timelineImpactDays: Number(timelineImpactDays) || 0,
      requestedBy: requestedBy || "Client Request",
    });

    if (!cr) {
      return NextResponse.json(
        { success: false, error: { code: "NOT_FOUND", message: `Project '${id}' not found.` } },
        { status: 404 }
      );
    }

    return NextResponse.json({ success: true, data: { changeRequest: cr } }, { status: 201 });
  } catch (error) {
    return NextResponse.json(
      { success: false, error: { code: "CREATE_FAILED", message: error instanceof Error ? error.message : "Failed to submit change request" } },
      { status: 500 }
    );
  }
}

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
    const { changeRequestId, status, reviewerName } = body;

    if (!changeRequestId || !status || !["approved", "rejected"].includes(status)) {
      return NextResponse.json(
        { success: false, error: { code: "VALIDATION_ERROR", message: "changeRequestId and valid status ('approved'|'rejected') required." } },
        { status: 400 }
      );
    }

    const cr = reviewChangeRequest(id, changeRequestId, status, reviewerName || "Waseem Abbas");
    if (!cr) {
      return NextResponse.json(
        { success: false, error: { code: "NOT_FOUND", message: "Change request or project not found." } },
        { status: 404 }
      );
    }

    return NextResponse.json({ success: true, data: { changeRequest: cr } });
  } catch (error) {
    return NextResponse.json(
      { success: false, error: { code: "REVIEW_FAILED", message: error instanceof Error ? error.message : "Failed to review change request" } },
      { status: 500 }
    );
  }
}
