import { NextRequest, NextResponse } from "next/server";
import {
  validateSession,
  getCustomerDocuments,
  uploadCustomerDocument,
} from "@/lib/portal/customer-service";

export async function GET(req: NextRequest) {
  const authHeader = req.headers.get("authorization") || "";
  const token = authHeader.replace(/^Bearer\s+/i, "").trim() || req.nextUrl.searchParams.get("token") || "";

  const customer = validateSession(token);
  if (!customer) {
    return NextResponse.json({ success: false, error: "Unauthorized." }, { status: 401 });
  }

  const category = req.nextUrl.searchParams.get("category") || undefined;
  const documents = getCustomerDocuments(customer.id, category);
  return NextResponse.json({ success: true, documents });
}

export async function POST(req: NextRequest) {
  try {
    const authHeader = req.headers.get("authorization") || "";
    const token = authHeader.replace(/^Bearer\s+/i, "").trim();

    const customer = validateSession(token);
    if (!customer) {
      return NextResponse.json({ success: false, error: "Unauthorized." }, { status: 401 });
    }

    const body = await req.json();
    const { title, category, fileName, fileSizeBytes, fileType, fileUrl } = body;

    if (!title || !category || !fileName || !fileUrl) {
      return NextResponse.json({ success: false, error: "Missing required document metadata." }, { status: 400 });
    }

    const doc = uploadCustomerDocument(customer.id, {
      title,
      category,
      fileName,
      fileSizeBytes: Number(fileSizeBytes) || 1024,
      fileType: fileType || "application/pdf",
      fileUrl,
    });

    return NextResponse.json({ success: true, document: doc });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Document upload failed";
    return NextResponse.json({ success: false, error: message }, { status: 500 });
  }
}
