import { NextRequest, NextResponse } from "next/server";
import {
  getAllWorkflowDefinitions,
  triggerBusinessEvent,
  getAllExecutionJobs,
  getAllPendingApprovals,
} from "@/lib/workflows/workflow-engine";

export async function GET() {
  try {
    const definitions = getAllWorkflowDefinitions();
    const pendingApprovals = getAllPendingApprovals();
    const jobs = getAllExecutionJobs();

    return NextResponse.json({
      success: true,
      definitions,
      pendingApprovalsCount: pendingApprovals.length,
      totalExecutionsCount: jobs.length,
    });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Failed to load workflows";
    return NextResponse.json({ success: false, error: message }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { eventType, payload, idempotencyKey } = body;

    if (!eventType) {
      return NextResponse.json({ success: false, error: "Missing eventType in payload." }, { status: 400 });
    }

    const result = await triggerBusinessEvent(eventType, payload || {}, idempotencyKey);
    return NextResponse.json({
      success: true,
      message: result.message,
      jobsTriggered: result.jobsTriggered,
    });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Failed to dispatch workflow event";
    return NextResponse.json({ success: false, error: message }, { status: 500 });
  }
}
