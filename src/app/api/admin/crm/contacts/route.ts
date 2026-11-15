import { NextRequest, NextResponse } from "next/server";
import { verifyAdminAuth } from "@/lib/crm/auth";
import {
  getAllContacts,
  getContactById,
  createOrUpdateContact,
  detectDuplicateContact,
} from "@/lib/crm/crm-service";

export async function GET(req: NextRequest) {
  const auth = verifyAdminAuth(req);
  if (!auth.isAuthorized) {
    return NextResponse.json(
      { success: false, error: { code: "UNAUTHORIZED", message: auth.reason || "Unauthorized" } },
      { status: 401 }
    );
  }

  try {
    const { searchParams } = new URL(req.url);
    const search = searchParams.get("search")?.toLowerCase().trim();
    const tag = searchParams.get("tag");

    let contacts = getAllContacts();

    if (tag && tag !== "all") {
      contacts = contacts.filter((c) => c.tags.includes(tag));
    }

    if (search) {
      contacts = contacts.filter(
        (c) =>
          c.fullName.toLowerCase().includes(search) ||
          (c.companyName && c.companyName.toLowerCase().includes(search)) ||
          c.phone.includes(search) ||
          (c.email && c.email.toLowerCase().includes(search)) ||
          c.city.toLowerCase().includes(search)
      );
    }

    return NextResponse.json({
      success: true,
      data: {
        contacts,
        count: contacts.length,
      },
    });
  } catch (error) {
    return NextResponse.json(
      {
        success: false,
        error: { code: "FETCH_FAILED", message: error instanceof Error ? error.message : "Failed to load contacts" },
      },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  const auth = verifyAdminAuth(req);
  if (!auth.isAuthorized) {
    return NextResponse.json(
      { success: false, error: { code: "UNAUTHORIZED", message: auth.reason || "Unauthorized" } },
      { status: 401 }
    );
  }

  try {
    const body = await req.json();
    const { fullName, phone, email, companyName, roleOrTitle, city, tags, notes } = body;

    if (!fullName || !phone) {
      return NextResponse.json(
        {
          success: false,
          error: { code: "VALIDATION_ERROR", message: "Full name and Phone are required." },
        },
        { status: 400 }
      );
    }

    const dupCheck = detectDuplicateContact(phone, email, companyName);

    const contact = createOrUpdateContact({
      fullName,
      phone,
      email,
      companyName,
      roleOrTitle,
      city,
      tags: Array.isArray(tags) ? tags : ["Manual Contact"],
      internalNotes: notes ? [notes] : [],
    });

    return NextResponse.json(
      {
        success: true,
        data: {
          contact,
          duplicateNotice: dupCheck.hasDuplicate
            ? {
                confidenceScore: dupCheck.confidenceScore,
                matchedFields: dupCheck.matchedFields,
                existingContactId: dupCheck.existingContact?.id,
              }
            : null,
        },
      },
      { status: 201 }
    );
  } catch (error) {
    return NextResponse.json(
      {
        success: false,
        error: { code: "CREATE_FAILED", message: error instanceof Error ? error.message : "Failed to create contact" },
      },
      { status: 500 }
    );
  }
}
