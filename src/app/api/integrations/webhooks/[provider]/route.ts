import { NextRequest, NextResponse } from "next/server";
import { processInboundWebhook } from "@/lib/integrations/webhook-handler";

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ provider: string }> }
) {
  try {
    const { provider } = await params;
    const rawBody = await req.text();

    // Collect headers into dictionary
    const headers: Record<string, string> = {};
    req.headers.forEach((value, key) => {
      headers[key.toLowerCase()] = value;
    });

    const timestampHeader = headers["x-timestamp"] || headers["x-event-timestamp"];
    const timestamp = timestampHeader ? Number(timestampHeader) : undefined;
    const eventId = headers["x-event-id"] || headers["x-delivery"];

    const result = await processInboundWebhook({
      providerId: provider,
      rawBody,
      headers,
      timestamp,
      eventId,
    });

    return NextResponse.json(
      {
        success: result.status === 200,
        message: result.message,
        duplicate: result.duplicate,
        eventRecord: result.eventRecord,
      },
      { status: result.status }
    );
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Internal webhook error";
    return NextResponse.json({ success: false, error: message }, { status: 500 });
  }
}
