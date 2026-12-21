import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { isAdminAuthenticated } from "@/lib/auth";
import { generateShareToken, randomCode, slugify } from "@/lib/slug";
import {
  DEFAULT_COLORS_BY_OCCASION,
  DEFAULT_EFFECTS_BY_OCCASION,
  type OccasionType,
} from "@/lib/effects";

const campaignSchema = z.object({
  title: z.string().min(1, "Vui lòng nhập tên chiến dịch"),
  slug: z.string().optional(),
  subtitle: z.string().optional().default(""),
  occasion: z.enum(["noel", "tet", "birthday", "custom"]).default("noel"),
  customTemplateId: z.string().nullable().optional(),
  primaryColor: z.string().optional(),
  secondaryColor: z.string().optional(),
  bgColor: z.string().optional(),
  bgImageUrl: z.string().optional().default(""),
  musicUrl: z.string().optional().default(""),
  effectsJson: z.string().optional(),
  expiresAt: z.string().nullable().optional(),
  autoUniqueSlug: z.boolean().optional().default(true),
  isActive: z.boolean().optional().default(true),
});

export async function GET() {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Chưa đăng nhập Admin." }, { status: 401 });
  }

  const campaigns = await prisma.campaign.findMany({
    orderBy: { createdAt: "desc" },
    include: {
      customTemplate: { select: { id: true, name: true, slug: true } },
      _count: { select: { cards: true } },
    },
  });
  return NextResponse.json({ campaigns });
}

export async function POST(req: Request) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Chưa đăng nhập Admin." }, { status: 401 });
  }

  try {
    const body = await req.json();
    const parsed = campaignSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Dữ liệu không hợp lệ." },
        { status: 400 }
      );
    }

    const d = parsed.data;
    const occ = d.occasion as OccasionType;
    const defaults = DEFAULT_COLORS_BY_OCCASION[occ];
    const baseSlug = slugify(d.slug || d.title) || occ;
    let finalSlug = baseSlug;

    if (d.autoUniqueSlug) {
      for (let attempt = 0; attempt < 6; attempt++) {
        const candidate = `${baseSlug}-${randomCode(3)}`;
        const exists = await prisma.campaign.findUnique({ where: { slug: candidate } });
        if (!exists) {
          finalSlug = candidate;
          break;
        }
      }
    } else {
      const existing = await prisma.campaign.findUnique({ where: { slug: baseSlug } });
      if (existing) {
        return NextResponse.json(
          { error: `Đường dẫn "/${baseSlug}" đã tồn tại (kể cả sự kiện cũ đã hết hạn cũng không tái sử dụng). Hãy chọn slug khác.` },
          { status: 409 }
        );
      }
    }

    let parsedExpiresAt: Date | null = null;
    if (d.expiresAt && d.expiresAt.trim()) {
      const dt = new Date(d.expiresAt);
      if (Number.isNaN(dt.getTime())) {
        return NextResponse.json({ error: "Ngày hết hạn không hợp lệ." }, { status: 400 });
      }
      parsedExpiresAt = dt;
    }

    const campaign = await prisma.campaign.create({
      data: {
        slug: finalSlug,
        title: d.title.trim(),
        subtitle: d.subtitle?.trim() || "",
        occasion: d.occasion,
        customTemplateId: d.occasion === "custom" ? d.customTemplateId || null : null,
        primaryColor: d.primaryColor || defaults.primaryColor,
        secondaryColor: d.secondaryColor || defaults.secondaryColor,
        bgColor: d.bgColor || defaults.bgColor,
        bgImageUrl: d.bgImageUrl?.trim() || "",
        musicUrl: d.musicUrl?.trim() || "",
        effectsJson: d.effectsJson || JSON.stringify(DEFAULT_EFFECTS_BY_OCCASION[occ]),
        expiresAt: parsedExpiresAt,
        shareToken: generateShareToken(),
        isActive: d.isActive ?? true,
      },
      include: {
        customTemplate: { select: { id: true, name: true, slug: true } },
        _count: { select: { cards: true } },
      },
    });

    return NextResponse.json({ campaign }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Không thể tạo chiến dịch." }, { status: 500 });
  }
}
