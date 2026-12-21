import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import {
  isAdminAuthenticated,
  updateAdminPassword,
  verifyAdminCredentials,
} from "@/lib/auth";

const changePasswordSchema = z.object({
  currentPassword: z.string().min(1, "Vui lòng nhập mật khẩu hiện tại."),
  newPassword: z.string().min(6, "Mật khẩu mới cần ít nhất 6 ký tự."),
});

export async function POST(req: Request) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Chưa đăng nhập Admin." }, { status: 401 });
  }

  try {
    const body = await req.json();
    const parsed = changePasswordSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Dữ liệu không hợp lệ." },
        { status: 400 }
      );
    }

    const dbAdmin = await prisma.adminConfig.findUnique({ where: { id: "admin" } });
    const username = dbAdmin?.username || process.env.ADMIN_USERNAME || "admin";

    const ok = await verifyAdminCredentials(username, parsed.data.currentPassword);
    if (!ok) {
      return NextResponse.json({ error: "Mật khẩu hiện tại không đúng." }, { status: 400 });
    }

    await updateAdminPassword(parsed.data.newPassword);
    return NextResponse.json({ ok: true, message: "Đã đổi mật khẩu Admin (băm bcrypt một chiều)." });
  } catch {
    return NextResponse.json({ error: "Không thể cập nhật mật khẩu." }, { status: 500 });
  }
}
