import crypto from "crypto";
import bcrypt from "bcryptjs";
import { cookies } from "next/headers";
import { prisma } from "@/lib/prisma";

export const ADMIN_COOKIE_NAME = "heartnote_admin_session";
export const PIN_COOKIE_PREFIX = "heartnote_pin_";

const SESSION_TTL_SECONDS = 60 * 60 * 24 * 7; // 7 days

function getSecret(): string {
  return process.env.SESSION_SECRET || "fallback-dev-secret-change-me-please";
}

function sign(payload: string): string {
  return crypto.createHmac("sha256", getSecret()).update(payload).digest("base64url");
}

function safeEqual(a: string, b: string): boolean {
  const bufA = Buffer.from(a);
  const bufB = Buffer.from(b);
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

export async function hashPassword(plain: string): Promise<string> {
  return bcrypt.hash(plain, 10);
}

export async function verifyAdminCredentials(username: string, password: string): Promise<boolean> {
  const cleanUser = username.trim();

  // 1. Prefer one-way bcrypt hash stored in SQLite AdminConfig
  try {
    const dbAdmin = await prisma.adminConfig.findUnique({ where: { id: "admin" } });
    if (dbAdmin) {
      return safeEqual(cleanUser, dbAdmin.username) && (await bcrypt.compare(password, dbAdmin.passwordHash));
    }
  } catch {
    // Fall back to env if table is not yet initialized
  }

  // 2. Fallback to env variables
  const expectedUser = process.env.ADMIN_USERNAME || "admin";
  if (!safeEqual(cleanUser, expectedUser)) return false;

  const expectedHash = process.env.ADMIN_PASSWORD_HASH?.trim();
  if (expectedHash) {
    return bcrypt.compare(password, expectedHash);
  }

  const expectedPass = process.env.ADMIN_PASSWORD || "admin123";
  return safeEqual(password, expectedPass);
}

export async function updateAdminPassword(newPassword: string): Promise<void> {
  const passwordHash = await hashPassword(newPassword);
  const existing = await prisma.adminConfig.findUnique({ where: { id: "admin" } });
  const username = existing?.username || process.env.ADMIN_USERNAME || "admin";

  await prisma.adminConfig.upsert({
    where: { id: "admin" },
    update: { passwordHash },
    create: { id: "admin", username, passwordHash },
  });
}

export function createSessionToken(subject: string): string {
  const exp = Math.floor(Date.now() / 1000) + SESSION_TTL_SECONDS;
  const payload = Buffer.from(JSON.stringify({ sub: subject, exp })).toString("base64url");
  const sig = sign(payload);
  return `${payload}.${sig}`;
}

export function verifySessionToken(token: string | undefined, expectedSubject?: string): boolean {
  if (!token) return false;
  const parts = token.split(".");
  if (parts.length !== 2) return false;
  const [payload, sig] = parts;
  if (!safeEqual(sig, sign(payload))) return false;
  try {
    const data = JSON.parse(Buffer.from(payload, "base64url").toString("utf8")) as {
      sub?: string;
      exp?: number;
    };
    if (!data.exp || data.exp < Math.floor(Date.now() / 1000)) return false;
    if (expectedSubject && data.sub !== expectedSubject) return false;
    return true;
  } catch {
    return false;
  }
}

export async function isAdminAuthenticated(): Promise<boolean> {
  const store = await cookies();
  const token = store.get(ADMIN_COOKIE_NAME)?.value;
  return verifySessionToken(token, "admin");
}

export function getAdminCookieOptions() {
  return {
    httpOnly: true,
    sameSite: "lax" as const,
    secure: process.env.NODE_ENV === "production" && process.env.NEXT_PUBLIC_SITE_URL?.startsWith("https://"),
    path: "/",
    maxAge: SESSION_TTL_SECONDS,
  };
}

export async function isCardPinUnlocked(cardId: string): Promise<boolean> {
  const store = await cookies();
  const token = store.get(`${PIN_COOKIE_PREFIX}${cardId}`)?.value;
  return verifySessionToken(token, `card:${cardId}`);
}

export function createCardPinToken(cardId: string): string {
  return createSessionToken(`card:${cardId}`);
}
