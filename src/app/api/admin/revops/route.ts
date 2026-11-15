import { NextResponse } from "next/server";
import { getRevenueOperationsSummary } from "@/lib/revops/revops-service";

export async function GET() {
  try {
    const data = getRevenueOperationsSummary();
    return NextResponse.json({
      success: true,
      timestamp: new Date().toISOString(),
      ...data,
    });
  } catch (error: any) {
    console.error("Error retrieving revenue operations summary:", error);
    return NextResponse.json(
      { success: false, error: "Failed to load revenue operations data" },
      { status: 500 }
    );
  }
}
