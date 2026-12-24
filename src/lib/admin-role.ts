import type { AdminSessionRole } from "@/lib/admin-session";

/** Same address as OWNER_EMAIL in the backend's AdminAuthService. */
const OWNER_EMAIL = "hello@cornerstonesocialcircle.com";

/** Only the owner may manage other administrators. Anyone we cannot identify is a regular admin. */
export function adminRole(administrator: { id?: number; email?: string } | null): AdminSessionRole {
  const email = administrator?.email?.trim().toLowerCase() || "";
  const owners = (process.env.GOOGLE_OWNER_EMAILS || "").split(",").map((value) => value.trim().toLowerCase()).filter(Boolean);
  return administrator?.id === 1 || email === OWNER_EMAIL || owners.includes(email) ? "owner" : "admin";
}
