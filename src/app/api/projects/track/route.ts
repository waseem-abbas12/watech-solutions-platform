import { NextRequest, NextResponse } from "next/server";
import { getPublicClientProjectView } from "@/lib/projects/project-service";

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const ref = searchParams.get("ref") || searchParams.get("projectNumber");

    if (!ref || typeof ref !== "string" || ref.trim().length === 0) {
      return NextResponse.json(
        {
          success: false,
          error: {
            code: "MISSING_PROJECT_REF",
            message: "Project reference number is required (e.g., ?ref=PRJ-2026-0089).",
          },
        },
        { status: 400 }
      );
    }

    const publicView = getPublicClientProjectView(ref.trim());
    if (!publicView) {
      return NextResponse.json(
        {
          success: false,
          error: {
            code: "PROJECT_NOT_FOUND",
            message: `No active project found with reference '${ref.trim()}'.`,
          },
        },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      data: publicView,
      meta: {
        timestamp: new Date().toISOString(),
        security: "CLIENT_SHIELDED_PROJECT_VIEW",
      },
    });
  } catch (error) {
    return NextResponse.json(
      {
        success: false,
        error: {
          code: "LOOKUP_FAILED",
          message: error instanceof Error ? error.message : "Internal project tracking error",
        },
      },
      { status: 500 }
    );
  }
}
