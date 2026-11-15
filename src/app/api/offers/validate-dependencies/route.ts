import { NextRequest, NextResponse } from "next/server";
import { validateOfferDependencies } from "@/lib/dependency-engine";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { selectedServiceSlugs, existingInfrastructure } = body;

    if (!Array.isArray(selectedServiceSlugs)) {
      return NextResponse.json(
        {
          success: false,
          error: {
            code: "INVALID_SERVICE_LIST",
            message: "selectedServiceSlugs must be an array of strings.",
          },
          meta: {
            timestamp: new Date().toISOString(),
            requestId: crypto.randomUUID(),
          },
        },
        { status: 400 }
      );
    }

    const result = validateOfferDependencies(selectedServiceSlugs, existingInfrastructure || {});

    return NextResponse.json({
      success: true,
      data: result,
      meta: {
        timestamp: new Date().toISOString(),
        advisoryCount: result.advisories.length,
        blockingCount: result.blockingErrors.length,
      },
    });
  } catch (error) {
    return NextResponse.json(
      {
        success: false,
        error: {
          code: "VALIDATION_FAILED",
          message: error instanceof Error ? error.message : "Dependency validation error",
        },
        meta: {
          timestamp: new Date().toISOString(),
          requestId: crypto.randomUUID(),
        },
      },
      { status: 500 }
    );
  }
}
