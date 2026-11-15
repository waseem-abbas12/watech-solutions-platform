import { NextRequest, NextResponse } from "next/server";
import {
  getIntegrationById,
  disconnectIntegration,
  rotateIntegrationToken,
  testIntegrationConnection,
} from "@/lib/integrations/integration-hub";

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const integration = getIntegrationById(id);

  if (!integration) {
    return NextResponse.json({ success: false, error: "Integration not found." }, { status: 404 });
  }

  return NextResponse.json({ success: true, integration });
}

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await req.json();
    const { action, key, newToken } = body;

    if (action === "rotate") {
      if (!key || !newToken) {
        return NextResponse.json(
          { success: false, error: "Both 'key' and 'newToken' are required for token rotation." },
          { status: 400 }
        );
      }
      const rotated = rotateIntegrationToken(id, key, newToken);
      return NextResponse.json({ success: rotated, message: "Credential token rotated successfully." });
    }

    if (action === "test") {
      const result = await testIntegrationConnection(id);
      return NextResponse.json({ success: true, result });
    }

    return NextResponse.json({ success: false, error: "Invalid action." }, { status: 400 });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Failed to patch integration";
    return NextResponse.json({ success: false, error: message }, { status: 500 });
  }
}

export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const disconnected = disconnectIntegration(id);

  if (!disconnected) {
    return NextResponse.json({ success: false, error: "Failed to disconnect integration." }, { status: 400 });
  }

  return NextResponse.json({ success: true, message: "Integration disconnected and credentials revoked." });
}
