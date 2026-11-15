import { NextRequest, NextResponse } from "next/server";
import { verifyAdminAuth } from "@/lib/crm/auth";
import { getAllActivities, logActivity, completeTask } from "@/lib/crm/crm-service";
import { CrmActivity } from "@/types/crm";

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
    const dealId = searchParams.get("dealId") || undefined;
    const contactId = searchParams.get("contactId") || undefined;

    const activities = getAllActivities(dealId, contactId);

    return NextResponse.json({
      success: true,
      data: {
        activities,
        count: activities.length,
      },
    });
  } catch (error) {
    return NextResponse.json(
      {
        success: false,
        error: { code: "FETCH_FAILED", message: error instanceof Error ? error.message : "Failed to load activities" },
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
    const { dealId, contactId, type, title, description, performerName, dueDate } = body;

    if (!contactId || !type || !title) {
      return NextResponse.json(
        {
          success: false,
          error: { code: "VALIDATION_ERROR", message: "contactId, type, and title are required." },
        },
        { status: 400 }
      );
    }

    const activity = logActivity({
      dealId,
      contactId,
      type: type as CrmActivity["type"],
      title: title.trim(),
      description: description ? description.trim() : "",
      performerName: performerName ? performerName.trim() : "Waseem Abbas",
      dueDate,
    });

    return NextResponse.json(
      {
        success: true,
        data: { activity },
      },
      { status: 201 }
    );
  } catch (error) {
    return NextResponse.json(
      {
        success: false,
        error: { code: "LOG_FAILED", message: error instanceof Error ? error.message : "Failed to log activity" },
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
    const { activityId } = body;

    if (!activityId) {
      return NextResponse.json(
        { success: false, error: { code: "MISSING_ID", message: "activityId is required." } },
        { status: 400 }
      );
    }

    const ok = completeTask(activityId);
    if (!ok) {
      return NextResponse.json(
        { success: false, error: { code: "NOT_FOUND", message: `Activity '${activityId}' not found.` } },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      message: "Task marked as completed.",
    });
  } catch (error) {
    return NextResponse.json(
      {
        success: false,
        error: { code: "UPDATE_FAILED", message: error instanceof Error ? error.message : "Failed to update activity" },
      },
      { status: 500 }
    );
  }
}
