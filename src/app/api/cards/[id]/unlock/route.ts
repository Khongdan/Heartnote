import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { createCardPinToken, getAdminCookieOptions, PIN_COOKIE_PREFIX } from "@/lib/auth";
import {
  checkRateLimit,
  clearRateLimit,
  getClientIp,
  recordFailedAttempt,
} from "@/lib/rate-limit";

const MAX_PIN_ATTEMPTS = 6;
const WINDOW_MS = 15 * 60 * 1000; // 15 minutes

export async function POST(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const ip = getClientIp(req);
  const limitKey = `pin:${ip}:${id}`;

  const rl = checkRateLimit(limitKey, MAX_PIN_ATTEMPTS, WINDOW_MS);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: `Bạn đã thử sai quá nhiều lần. Vui lòng thử lại sau ${rl.retryAfterSec} giây.` },
      { status: 429, headers: { "Retry-After": String(rl.retryAfterSec) } }
    );
  }

  try {
    const body = (await req.json()) as { pin?: string };
    const pin = (body.pin || "").trim();
    if (!pin) {
      return NextResponse.json({ error: "Vui lòng nhập mật khẩu." }, { status: 400 });
    }

    const card = await prisma.card.findUnique({
      where: { id },
      include: { campaign: { select: { isActive: true, expiresAt: true } } },
    });
    if (!card || !card.isActive || !card.campaign.isActive) {
      return NextResponse.json({ error: "Không tìm thấy thiệp." }, { status: 404 });
    }

    const effectiveExpiresAt = card.expiresAt ?? card.campaign.expiresAt;
    if (effectiveExpiresAt && effectiveExpiresAt.getTime() < Date.now()) {
      return NextResponse.json({ error: "Đường dẫn thiệp đã hết hạn." }, { status: 410 });
    }

    if (!card.pinHash) {
      return NextResponse.json({ ok: true });
    }

    const match = await bcrypt.compare(pin, card.pinHash);
    if (!match) {
      recordFailedAttempt(limitKey, WINDOW_MS);
      return NextResponse.json({ error: "Mật khẩu chưa đúng." }, { status: 401 });
    }

    clearRateLimit(limitKey);
    const token = createCardPinToken(card.id);
    const res = NextResponse.json({ ok: true });
    res.cookies.set(`${PIN_COOKIE_PREFIX}${card.id}`, token, {
      ...getAdminCookieOptions(),
      maxAge: 60 * 60 * 24, // 24h
    });
    return res;
  } catch {
    return NextResponse.json({ error: "Không thể kiểm tra mật khẩu." }, { status: 500 });
  }
}
