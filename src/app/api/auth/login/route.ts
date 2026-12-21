import { NextResponse } from "next/server";
import { z } from "zod";
import {
  ADMIN_COOKIE_NAME,
  createSessionToken,
  getAdminCookieOptions,
  verifyAdminCredentials,
} from "@/lib/auth";
import {
  checkRateLimit,
  clearRateLimit,
  getClientIp,
  recordFailedAttempt,
} from "@/lib/rate-limit";

const MAX_LOGIN_ATTEMPTS = 8;
const WINDOW_MS = 15 * 60 * 1000; // 15 minutes

const loginSchema = z.object({
  username: z.string().min(1),
  password: z.string().min(1),
});

export async function POST(req: Request) {
  const ip = getClientIp(req);
  const limitKey = `admin-login:${ip}`;

  const rl = checkRateLimit(limitKey, MAX_LOGIN_ATTEMPTS, WINDOW_MS);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: `Quá nhiều lần đăng nhập sai. Vui lòng thử lại sau ${rl.retryAfterSec} giây.` },
      { status: 429, headers: { "Retry-After": String(rl.retryAfterSec) } }
    );
  }

  try {
    const body = await req.json();
    const parsed = loginSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Vui lòng nhập tài khoản và mật khẩu." }, { status: 400 });
    }

    if (!(await verifyAdminCredentials(parsed.data.username, parsed.data.password))) {
      recordFailedAttempt(limitKey, WINDOW_MS);
      return NextResponse.json({ error: "Sai tài khoản hoặc mật khẩu Admin." }, { status: 401 });
    }

    clearRateLimit(limitKey);
    const token = createSessionToken("admin");
    const res = NextResponse.json({ ok: true });
    res.cookies.set(ADMIN_COOKIE_NAME, token, getAdminCookieOptions());
    return res;
  } catch {
    return NextResponse.json({ error: "Yêu cầu không hợp lệ." }, { status: 400 });
  }
}
