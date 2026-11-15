import { NextRequest, NextResponse } from "next/server";
import {
  loginCustomer,
  registerCustomer,
  validateSession,
  revokeSession,
} from "@/lib/portal/customer-service";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { action, email, password, name, phone, companyName, token } = body;

    if (action === "login") {
      if (!email || !password) {
        return NextResponse.json({ success: false, error: "Email and password are required." }, { status: 400 });
      }
      const session = loginCustomer(email, password);
      if (!session) {
        return NextResponse.json({ success: false, error: "Invalid email or password." }, { status: 401 });
      }
      return NextResponse.json({ success: true, session });
    }

    if (action === "register") {
      if (!email || !name || !phone || !companyName) {
        return NextResponse.json({ success: false, error: "All profile fields are required." }, { status: 400 });
      }
      const { customer, session } = registerCustomer({ name, email, phone, companyName, password });
      return NextResponse.json({ success: true, session });
    }

    if (action === "logout") {
      if (token) revokeSession(token);
      return NextResponse.json({ success: true, message: "Logged out successfully." });
    }

    return NextResponse.json({ success: false, error: "Invalid action." }, { status: 400 });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Authentication failed";
    return NextResponse.json({ success: false, error: message }, { status: 500 });
  }
}

export async function GET(req: NextRequest) {
  const authHeader = req.headers.get("authorization") || "";
  const token = authHeader.replace(/^Bearer\s+/i, "").trim() || req.nextUrl.searchParams.get("token") || "";

  if (!token) {
    return NextResponse.json({ success: false, error: "Missing authorization token." }, { status: 401 });
  }

  const customer = validateSession(token);
  if (!customer) {
    return NextResponse.json({ success: false, error: "Session expired or invalid." }, { status: 401 });
  }

  const { hashedPassword, salt, ...safeCustomer } = customer;
  return NextResponse.json({ success: true, customer: safeCustomer });
}
