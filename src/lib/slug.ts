import crypto from "crypto";

export function stripVietnamese(str: string): string {
  return str
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/g, "d")
    .replace(/Đ/g, "D");
}

export function slugify(str: string): string {
  return stripVietnamese(str)
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export function generateInitials(fullName: string): string {
  const cleaned = stripVietnamese(fullName)
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, " ")
    .trim();
  if (!cleaned) return "thiep";
  const parts = cleaned.split(/\s+/).filter(Boolean);
  if (parts.length === 1) {
    return parts[0].slice(0, 6);
  }
  return parts
    .map((p) => p[0])
    .join("")
    .slice(0, 6);
}

export function randomCode(length = 3): string {
  const alphabet = "abcdefghjkmnpqrstuvwxyz23456789"; // no ambiguous 0/o/1/l/i
  const bytes = crypto.randomBytes(length);
  let out = "";
  for (let i = 0; i < length; i++) {
    out += alphabet[bytes[i] % alphabet.length];
  }
  return out;
}

export function generateShareToken(): string {
  return crypto.randomBytes(12).toString("base64url");
}

export function buildCardSlug(recipientName: string, customInitials?: string): {
  initials: string;
  slug: string;
} {
  const rawInitials = customInitials?.trim()
    ? slugify(customInitials).replace(/-/g, "").slice(0, 10)
    : generateInitials(recipientName);
  const initials = rawInitials || "card";
  return {
    initials,
    slug: `${initials}-${randomCode(3)}`,
  };
}

export function getSiteUrl(reqOrigin?: string): string {
  const configured = process.env.NEXT_PUBLIC_SITE_URL?.trim();
  if (configured) return configured.replace(/\/+$/, "");
  if (reqOrigin) return reqOrigin.replace(/\/+$/, "");
  return "http://localhost:3000";
}
