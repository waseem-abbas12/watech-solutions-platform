import { NextRequest, NextResponse } from "next/server";
import {
  getAllIntegrations,
  testIntegrationConnection,
  updateIntegrationCredentials,
} from "@/lib/integrations/integration-hub";

export async function GET() {
  try {
    const integrations = getAllIntegrations();
    return NextResponse.json({
      success: true,
      count: integrations.length,
      integrations,
    });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Failed to load integrations";
    return NextResponse.json({ success: false, error: message }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { action, id, credentials } = body;

    if (!id) {
      return NextResponse.json({ success: false, error: "Integration ID required." }, { status: 400 });
    }

    if (action === "test") {
      const result = await testIntegrationConnection(id);
      return NextResponse.json({ success: true, result });
    }

    if (action === "update") {
      if (!credentials || typeof credentials !== "object") {
        return NextResponse.json({ success: false, error: "Valid credentials object required." }, { status: 400 });
      }
      const updated = updateIntegrationCredentials(id, credentials);
      return NextResponse.json({ success: updated });
    }

    return NextResponse.json({ success: false, error: "Unknown action." }, { status: 400 });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Integration operation failed";
    return NextResponse.json({ success: false, error: message }, { status: 500 });
  }
}
