// Checks the admin session token: valid, expired, altered and old-format cookies.
// Run: npx tsx scripts/test-admin-session.ts
import assert from "node:assert/strict";
import { ADMIN_SESSION_SECONDS, createAdminSessionToken, verifyAdminSessionToken } from "../lib/adminAuth";

async function main() {
  const secret = "test-secret";
  const token = await createAdminSessionToken(secret);
  const [expiresAt, mac] = token.split(".");

  assert.equal(await verifyAdminSessionToken(token, secret), true, "fresh token");
  assert.equal(await verifyAdminSessionToken(token, "other-secret"), false, "wrong secret");
  assert.equal(await verifyAdminSessionToken(`${Number(expiresAt) + 60}.${mac}`, secret), false, "extended expiry");
  assert.equal(await verifyAdminSessionToken("a".repeat(64), secret), false, "old cookie format");
  assert.equal(await verifyAdminSessionToken(undefined, secret), false, "no cookie");

  const realNow = Date.now;
  Date.now = () => realNow() + (ADMIN_SESSION_SECONDS + 1) * 1000;
  assert.equal(await verifyAdminSessionToken(token, secret), false, "expired token");
  Date.now = realNow;
  console.log("admin session: all checks passed");
}

main().catch((e) => { console.error(e); process.exit(1); });
