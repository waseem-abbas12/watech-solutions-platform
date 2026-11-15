import { NextRequest, NextResponse } from "next/server";
import { processAdminAiQuery } from "@/lib/ai/ai-operations-service";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { prompt, role, contextEntityId } = body;

    if (!prompt || typeof prompt !== "string") {
      return NextResponse.json(
        { success: false, error: "Prompt string is required." },
        { status: 400 }
      );
    }

    const response = await processAdminAiQuery({
      userPrompt: prompt,
      adminRole: role || "admin",
      contextEntityId,
    });

    return NextResponse.json({
      success: true,
      data: response,
    });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "AI operations assistant error";
    return NextResponse.json({ success: false, error: message }, { status: 500 });
  }
}
