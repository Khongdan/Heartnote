import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { isAdminAuthenticated } from "@/lib/auth";

const patchCardSchema = z.object({
  recipientName: z.string().min(1).optional(),
  salutation: z.string().optional(),
  senderName: z.string().optional(),
  wish: z.string().min(1).optional(),
  note: z.string().optional(),
  photoUrl: z.string().optional(),
  musicUrl: z.string().optional(),
  pin: z.string().optional(), // "" clears PIN if clearPin=true, non-empty updates PIN
  clearPin: z.boolean().optional(),
  expiresAt: z.string().nullable().optional(),
  isActive: z.boolean().optional(),
});

export async function PATCH(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Chưa đăng nhập Admin." }, { status: 401 });
  }
  const { id } = await context.params;
  try {
    const body = await req.json();
    const parsed = patchCardSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Dữ liệu không hợp lệ." }, { status: 400 });
    }
    const d = parsed.data;
    const data: Record<string, unknown> = {};
    if (d.recipientName !== undefined) data.recipientName = d.recipientName.trim();
    if (d.salutation !== undefined) data.salutation = d.salutation.trim();
    if (d.senderName !== undefined) data.senderName = d.senderName.trim();
    if (d.wish !== undefined) data.wish = d.wish.trim();
    if (d.note !== undefined) data.note = d.note.trim();
    if (d.photoUrl !== undefined) data.photoUrl = d.photoUrl.trim();
    if (d.musicUrl !== undefined) data.musicUrl = d.musicUrl.trim();
    if (d.isActive !== undefined) data.isActive = d.isActive;
    if (d.clearPin) {
      data.pinHash = null;
    } else if (d.pin && d.pin.trim()) {
      data.pinHash = await bcrypt.hash(d.pin.trim(), 10);
    }
    if (d.expiresAt !== undefined) {
      if (!d.expiresAt || !d.expiresAt.trim()) {
        data.expiresAt = null;
      } else {
        const dt = new Date(d.expiresAt);
        if (Number.isNaN(dt.getTime())) {
          return NextResponse.json({ error: "Ngày hết hạn không hợp lệ." }, { status: 400 });
        }
        data.expiresAt = dt;
      }
    }

    const updated = await prisma.card.update({
      where: { id },
      data,
      include: {
        campaign: { select: { id: true, slug: true, title: true, occasion: true, expiresAt: true } },
      },
    });
    const { pinHash, ...safe } = updated;
    return NextResponse.json({ card: { ...safe, hasPin: Boolean(pinHash) } });
  } catch {
    return NextResponse.json({ error: "Không thể cập nhật thiệp." }, { status: 500 });
  }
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
    await prisma.card.delete({ where: { id } });
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: "Không thể xóa thiệp." }, { status: 500 });
  }
}
