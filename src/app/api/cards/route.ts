import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { isAdminAuthenticated } from "@/lib/auth";
import { buildCardSlug } from "@/lib/slug";

const createCardSchema = z.object({
  campaignId: z.string().min(1),
  recipientName: z.string().min(1, "Vui lòng nhập tên người nhận"),
  initials: z.string().optional().default(""),
  salutation: z.string().optional().default("Thân gửi"),
  senderName: z.string().optional().default(""),
  wish: z.string().min(1, "Vui lòng nhập lời chúc"),
  note: z.string().optional().default(""),
  photoUrl: z.string().optional().default(""),
  musicUrl: z.string().optional().default(""),
  pin: z.string().optional().default(""),
  expiresAt: z.string().nullable().optional(),
  isActive: z.boolean().optional().default(true),
});

export async function GET(req: Request) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Chưa đăng nhập Admin." }, { status: 401 });
  }
  const { searchParams } = new URL(req.url);
  const campaignId = searchParams.get("campaignId") || undefined;

  const cards = await prisma.card.findMany({
    where: campaignId ? { campaignId } : undefined,
    orderBy: { createdAt: "desc" },
    include: {
      campaign: { select: { id: true, slug: true, title: true, occasion: true, expiresAt: true } },
    },
  });

  // Never send pinHash back to client; send boolean hasPin
  const safeCards = cards.map(({ pinHash, ...rest }) => ({
    ...rest,
    hasPin: Boolean(pinHash),
  }));

  return NextResponse.json({ cards: safeCards });
}

export async function POST(req: Request) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Chưa đăng nhập Admin." }, { status: 401 });
  }
  try {
    const body = await req.json();
    const parsed = createCardSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Dữ liệu không hợp lệ." },
        { status: 400 }
      );
    }
    const d = parsed.data;
    const campaign = await prisma.campaign.findUnique({ where: { id: d.campaignId } });
    if (!campaign) {
      return NextResponse.json({ error: "Không tìm thấy chiến dịch." }, { status: 404 });
    }

    let candidate = buildCardSlug(d.recipientName, d.initials);
    for (let attempt = 0; attempt < 5; attempt++) {
      const exists = await prisma.card.findUnique({
        where: { campaignId_slug: { campaignId: d.campaignId, slug: candidate.slug } },
      });
      if (!exists) break;
      candidate = buildCardSlug(d.recipientName, d.initials);
    }

    const pinHash = d.pin.trim() ? await bcrypt.hash(d.pin.trim(), 10) : null;
    let parsedExpiresAt: Date | null = null;
    if (d.expiresAt && d.expiresAt.trim()) {
      const dt = new Date(d.expiresAt);
      if (Number.isNaN(dt.getTime())) {
        return NextResponse.json({ error: "Ngày hết hạn không hợp lệ." }, { status: 400 });
      }
      parsedExpiresAt = dt;
    }

    const created = await prisma.card.create({
      data: {
        campaignId: d.campaignId,
        slug: candidate.slug,
        initials: candidate.initials,
        recipientName: d.recipientName.trim(),
        salutation: d.salutation.trim() || "Thân gửi",
        senderName: d.senderName.trim(),
        wish: d.wish.trim(),
        note: d.note.trim(),
        photoUrl: d.photoUrl.trim(),
        musicUrl: d.musicUrl.trim(),
        pinHash,
        expiresAt: parsedExpiresAt,
        isActive: d.isActive,
      },
      include: {
        campaign: { select: { id: true, slug: true, title: true, occasion: true, expiresAt: true } },
      },
    });

    const { pinHash: _unused, ...safe } = created;
    void _unused;
    return NextResponse.json({ card: { ...safe, hasPin: Boolean(pinHash) } }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Không thể tạo thiệp." }, { status: 500 });
  }
}
