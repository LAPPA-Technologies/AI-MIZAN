// lib/adminAuth.ts
// Admin-only access gate for protected features (e.g., Chat)
// V2: Session-based auth — cookie stores opaque session token, not raw secret

const ADMIN_COOKIE_NAME = "admin_token";
const ADMIN_FLAG_COOKIE = "admin_logged_in";

/** Admin sessions last one day, both in the browser and on the server. */
export const ADMIN_SESSION_SECONDS = 24 * 3600;

async function signAdminExpiry(expiresAt: string, adminSecret: string): Promise<string> {
  const { createHmac } = await import("crypto");
  return createHmac("sha256", adminSecret)
    .update(`ai-mizan-admin-session-v2:${expiresAt}`)
    .digest("hex");
}

/**
 * Server-side: create a signed session token ("<expiry>.<hmac>").
 * The expiry is part of the signature, so a copied cookie stops working
 * after one day. No in-memory state, so it is safe on Vercel serverless.
 */
export async function createAdminSessionToken(adminSecret: string): Promise<string> {
  const expiresAt = String(Math.floor(Date.now() / 1000) + ADMIN_SESSION_SECONDS);
  return `${expiresAt}.${await signAdminExpiry(expiresAt, adminSecret)}`;
}

/** Server-side: is this token correctly signed and not expired? */
export async function verifyAdminSessionToken(
  token: string | undefined,
  adminSecret: string
): Promise<boolean> {
  const match = /^(\d{1,12})\.([0-9a-f]{64})$/.exec(token ?? "");
  if (!match) return false;
  const [, expiresAt, mac] = match;
  const { timingSafeEqual } = await import("crypto");
  const expected = await signAdminExpiry(expiresAt, adminSecret);
  if (!timingSafeEqual(Buffer.from(mac), Buffer.from(expected))) return false;
  return Number(expiresAt) * 1000 > Date.now();
}

/** Server-side: does the current request carry a valid admin session? */
export async function isAdminAuthenticated(): Promise<boolean> {
  const adminSecret = process.env.ADMIN_SECRET;
  if (!adminSecret) return false;
  const { cookies } = await import("next/headers");
  return verifyAdminSessionToken((await cookies()).get(ADMIN_COOKIE_NAME)?.value, adminSecret);
}

/**
 * Client-side: Check if admin flag cookie exists (non-httpOnly).
 */
export function isAdminClient(): boolean {
  if (typeof document === "undefined") return false;
  return document.cookie.includes(`${ADMIN_FLAG_COOKIE}=1`);
}

/**
 * Client-side: Clear admin cookies.
 */
export function clearAdminToken(): void {
  document.cookie = `${ADMIN_FLAG_COOKIE}=; path=/; max-age=0`;
  // The httpOnly cookie can only be cleared server-side via /api/admin/logout
}

export { ADMIN_COOKIE_NAME, ADMIN_FLAG_COOKIE };
