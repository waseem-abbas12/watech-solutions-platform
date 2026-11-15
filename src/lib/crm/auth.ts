import { NextRequest } from "next/server";

const ADMIN_SECRET = process.env.ADMIN_SECRET_KEY || "watech2026";
const COOKIE_NAME = "watech_admin_session";

export function verifyAdminAuth(req: NextRequest): { isAuthorized: boolean; reason?: string } {
  // 1. Check HTTP-Only Cookie
  const cookieSession = req.cookies.get(COOKIE_NAME);
  if (cookieSession && cookieSession.value.startsWith("valid_")) {
    return { isAuthorized: true };
  }

  // 2. Check Admin Secret Header
  const authHeader = req.headers.get("x-admin-key") || req.headers.get("authorization")?.replace("Bearer ", "");
  if (authHeader && authHeader === ADMIN_SECRET) {
    return { isAuthorized: true };
  }

  // 3. Fallback for Local Dev Admin Context
  const devRoleHeader = req.headers.get("x-admin-role");
  if (process.env.NODE_ENV !== "production" && (devRoleHeader === "superAdmin" || devRoleHeader === "admin")) {
    return { isAuthorized: true };
  }

  return { isAuthorized: false, reason: "Unauthorized: Active Admin session or API key required." };
}
