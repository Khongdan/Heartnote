import fs from "fs";
import path from "path";
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { isAdminAuthenticated } from "@/lib/auth";
import { TEMPLATES_DIR, resolveSafeSubpath } from "@/lib/storage";

export async function GET(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Chưa đăng nhập Admin." }, { status: 401 });
  }
  const { id } = await context.params;
  const template = await prisma.customTemplate.findUnique({ where: { id } });
  if (!template) {
    return NextResponse.json({ error: "Không tìm thấy mẫu." }, { status: 404 });
  }
  return NextResponse.json({ template });
}

export async function DELETE(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Chưa đăng nhập Admin." }, { status: 401 });
  }
  const { id } = await context.params;
  try {
    const template = await prisma.customTemplate.findUnique({ where: { id } });
    if (!template) {
      return NextResponse.json({ error: "Không tìm thấy mẫu." }, { status: 404 });
    }
    if (template.assetDir) {
      const dir = resolveSafeSubpath(TEMPLATES_DIR, [path.basename(template.assetDir)]);
      if (dir && fs.existsSync(dir)) {
        fs.rmSync(dir, { recursive: true, force: true });
      }
    }
    await prisma.customTemplate.delete({ where: { id } });
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: "Không thể xóa mẫu." }, { status: 500 });
  }
}
