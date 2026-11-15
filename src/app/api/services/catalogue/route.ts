import { NextResponse } from "next/server";
import { SERVICE_CATEGORIES, SERVICES, READY_MADE_PACKAGES } from "@/lib/catalogue-data";

export async function GET() {
  try {
    return NextResponse.json(
      {
        success: true,
        data: {
          categories: SERVICE_CATEGORIES,
          services: SERVICES.filter((s) => s.isActive),
          packages: READY_MADE_PACKAGES.filter((p) => p.isActive),
        },
        meta: {
          timestamp: new Date().toISOString(),
          categoryCount: SERVICE_CATEGORIES.length,
          activeServiceCount: SERVICES.filter((s) => s.isActive).length,
          packageCount: READY_MADE_PACKAGES.filter((p) => p.isActive).length,
        },
      },
      {
        status: 200,
        headers: {
          "Cache-Control": "public, s-maxage=3600, stale-while-revalidate=86400",
        },
      }
    );
  } catch (error) {
    return NextResponse.json(
      {
        success: false,
        error: {
          code: "CATALOGUE_FETCH_FAILED",
          message: error instanceof Error ? error.message : "Internal error fetching catalogue",
        },
      },
      { status: 500 }
    );
  }
}
