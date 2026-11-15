import { NextRequest, NextResponse } from "next/server";
import { verifyAdminAuth } from "@/lib/crm/auth";
import { addProjectTask, completeProjectTask } from "@/lib/projects/project-service";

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
    const { title, description, priority, assignedTo, assignedRole, dueDate, milestoneId } = body;

    if (!title) {
      return NextResponse.json(
        { success: false, error: { code: "VALIDATION_ERROR", message: "Task title is required." } },
        { status: 400 }
      );
    }

    const task = addProjectTask(id, {
      title,
      description,
      priority,
      assignedTo,
      assignedRole,
      dueDate,
      milestoneId,
    });

    if (!task) {
      return NextResponse.json(
        { success: false, error: { code: "NOT_FOUND", message: `Project '${id}' not found.` } },
        { status: 404 }
      );
    }

    return NextResponse.json({ success: true, data: { task } }, { status: 201 });
  } catch (error) {
    return NextResponse.json(
      { success: false, error: { code: "CREATE_FAILED", message: error instanceof Error ? error.message : "Failed to add task" } },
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
    const { taskId } = body;

    if (!taskId) {
      return NextResponse.json(
        { success: false, error: { code: "MISSING_ID", message: "taskId is required." } },
        { status: 400 }
      );
    }

    const ok = completeProjectTask(id, taskId);
    if (!ok) {
      return NextResponse.json(
        { success: false, error: { code: "NOT_FOUND", message: "Task or project not found." } },
        { status: 404 }
      );
    }

    return NextResponse.json({ success: true, message: "Task completed successfully." });
  } catch (error) {
    return NextResponse.json(
      { success: false, error: { code: "UPDATE_FAILED", message: error instanceof Error ? error.message : "Failed to complete task" } },
      { status: 500 }
    );
  }
}
