// lib/reviewAuth.ts
// Personal logins for the law review tool (/admin/extraction).
// No extra dependency: scrypt password hashes and an HMAC-signed session
// cookie that holds the user id and an expiry. Roles are read from the
// database on every request, so deactivating a user takes effect at once.
import { createHmac, randomBytes, scrypt, timingSafeEqual } from "crypto";
import { promisify } from "util";
import type { User, UserRole } from "@prisma/client";

const scryptAsync = promisify(scrypt) as (pw: string, salt: Buffer, len: number) => Promise<Buffer>;

export const REVIEW_COOKIE = "mizan_review";
const SESSION_DAYS = 14;

export async function hashPassword(password: string): Promise<string> {
  const salt = randomBytes(16);
  const key = await scryptAsync(password, salt, 64);
  return `scrypt$${salt.toString("base64")}$${key.toString("base64")}`;
}

export async function verifyPassword(password: string, stored: string): Promise<boolean> {
  const [algo, saltB64, keyB64] = stored.split("$");
  if (algo !== "scrypt" || !saltB64 || !keyB64) return false;
  const expected = Buffer.from(keyB64, "base64");
  const key = await scryptAsync(password, Buffer.from(saltB64, "base64"), expected.length);
  return timingSafeEqual(key, expected);
}

function secret(): string {
  const s = process.env.REVIEW_SESSION_SECRET || process.env.ADMIN_SECRET;
  if (!s) throw new Error("REVIEW_SESSION_SECRET (or ADMIN_SECRET) is not set");
  return s;
}

function sign(payload: string): string {
  return createHmac("sha256", secret()).update(`review-session-v1:${payload}`).digest("base64url");
}

export function createSessionToken(userId: string): { token: string; maxAge: number } {
  const maxAge = SESSION_DAYS * 24 * 3600;
  const payload = `${userId}.${Math.floor(Date.now() / 1000) + maxAge}`;
  return { token: `${payload}.${sign(payload)}`, maxAge };
}

function readSessionToken(token: string | undefined): string | null {
  if (!token) return null;
  const parts = token.split(".");
  if (parts.length !== 3) return null;
  const [userId, exp, mac] = parts;
  const expected = sign(`${userId}.${exp}`);
  if (mac.length !== expected.length || !timingSafeEqual(Buffer.from(mac), Buffer.from(expected))) return null;
  if (Number(exp) * 1000 < Date.now()) return null;
  return userId;
}

/** The signed-in reviewer, or null. Server components and route handlers only. */
export async function getReviewUser(): Promise<User | null> {
  const { cookies } = await import("next/headers");
  const { prisma } = await import("./prisma");
  const userId = readSessionToken((await cookies()).get(REVIEW_COOKIE)?.value);
  if (!userId) return null;
  const user = await prisma.user.findUnique({ where: { id: userId } });
  return user?.active ? user : null;
}

/** What each role may do. Admin can do everything. */
export const can = {
  edit: (r: UserRole) => r === "EDITOR" || r === "ADMIN",
  check: (r: UserRole) => r === "EDITOR" || r === "ADMIN",
  approve: (r: UserRole) => r === "REVIEWER" || r === "ADMIN",
  signOff: (r: UserRole) => r === "REVIEWER" || r === "ADMIN",
  publish: (r: UserRole) => r === "ADMIN",
};
