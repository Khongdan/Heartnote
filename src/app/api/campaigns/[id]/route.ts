import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { isAdminAuthenticated } from "@/lib/auth";
import { generateShareToken, slugify } from "@/lib/slug";

const patchSchema = z.object({
  title: z.string().min(1).optional(),
  slug: z.string().optional(),
  subtitle: z.string().optional(),
  occasion: z.enum(["noel", "tet", "birthday", "custom"]).optional(),
  customTemplateId: z.string().nullable().optional(),
  primaryColor: z.string().optional(),
  secondaryColor: z.string().optional(),
  bgColor: z.string().optional(),
  bgImageUrl: z.string().optional(),
  musicUrl: z.string().optional(),
  effectsJson: z.string().optional(),
  expiresAt: z.string().nullable().optional(),
  regenerateShareToken: z.boolean().optional(),
  isActive: z.boolean().optional(),
});

export async function GET(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Chưa đăng nhập Admin." }, { status: 401 });
  }
  const { id } = await context.params;
  const campaign = await prisma.campaign.findUnique({
    where: { id },
    include: {
      customTemplate: true,
      cards: { orderBy: { createdAt: "desc" } },
    },
  });
  if (!campaign) {
    return NextResponse.json({ error: "Không tìm thấy chiến dịch." }, { status: 404 });
  }
  return NextResponse.json({ campaign });
}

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
    const parsed = patchSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Dữ liệu không hợp lệ." }, { status: 400 });
    }
    const d = parsed.data;
    const data: Record<string, unknown> = {};
    if (d.title !== undefined) data.title = d.title.trim();
    if (d.slug !== undefined) {
      const cleanSlug = slugify(d.slug);
      if (!cleanSlug) {
        return NextResponse.json({ error: "Đường dẫn (slug) không hợp lệ." }, { status: 400 });
      }
      const conflict = await prisma.campaign.findFirst({
        where: { slug: cleanSlug, id: { not: id } },
        select: { id: true },
      });
      if (conflict) {
        return NextResponse.json(
          { error: `Đường dẫn "/${cleanSlug}" đã tồn tại (không thể tái sử dụng slug sự kiện khác).` },
          { status: 409 }
        );
      }
      data.slug = cleanSlug;
    }
    if (d.subtitle !== undefined) data.subtitle = d.subtitle.trim();
    if (d.occasion !== undefined) data.occasion = d.occasion;
    if (d.customTemplateId !== undefined) data.customTemplateId = d.customTemplateId;
    if (d.primaryColor !== undefined) data.primaryColor = d.primaryColor;
    if (d.secondaryColor !== undefined) data.secondaryColor = d.secondaryColor;
    if (d.bgColor !== undefined) data.bgColor = d.bgColor;
    if (d.bgImageUrl !== undefined) data.bgImageUrl = d.bgImageUrl.trim();
    if (d.musicUrl !== undefined) data.musicUrl = d.musicUrl.trim();
    if (d.effectsJson !== undefined) data.effectsJson = d.effectsJson;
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
    if (d.regenerateShareToken) {
      data.shareToken = generateShareToken();
    }
    if (d.isActive !== undefined) data.isActive = d.isActive;

    const campaign = await prisma.campaign.update({
      where: { id },
      data,
      include: {
        customTemplate: { select: { id: true, name: true, slug: true } },
        _count: { select: { cards: true } },
      },
    });
    return NextResponse.json({ campaign });
  } catch {
    return NextResponse.json({ error: "Không thể cập nhật chiến dịch." }, { status: 500 });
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
    await prisma.campaign.delete({ where: { id } });
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: "Không thể xóa chiến dịch." }, { status: 500 });
  }
}
