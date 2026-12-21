import { NextResponse } from "next/server";
import * as XLSX from "xlsx";
import { prisma } from "@/lib/prisma";
import { isAdminAuthenticated } from "@/lib/auth";
import { getSiteUrl } from "@/lib/slug";

export async function GET(req: Request) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Chưa đăng nhập Admin." }, { status: 401 });
  }

  const { searchParams } = new URL(req.url);
  const campaignId = searchParams.get("campaignId") || "";
  if (!campaignId) {
    return NextResponse.json({ error: "Thiếu campaignId." }, { status: 400 });
  }

  const campaign = await prisma.campaign.findUnique({
    where: { id: campaignId },
    include: { cards: { orderBy: { createdAt: "asc" } } },
  });
  if (!campaign) {
    return NextResponse.json({ error: "Không tìm thấy chiến dịch." }, { status: 404 });
  }

  const origin = new URL(req.url).origin;
  const siteUrl = getSiteUrl(origin);

  const now = Date.now();
  const exportRows = campaign.cards.map((c, idx) => {
    const effectiveExpires = c.expiresAt ?? campaign.expiresAt;
    const isExpired = Boolean(effectiveExpires && effectiveExpires.getTime() < now);
    const statusLabel = !c.isActive ? "Đang ẩn" : isExpired ? "Đã hết hạn" : "Đang mở";
    return {
      STT: idx + 1,
      "Tên người nhận": c.recipientName,
      "Tên viết tắt": c.initials,
      "Xưng hô": c.salutation,
      "Người gửi": c.senderName,
      "Lời chúc": c.wish,
      "Ghi chú": c.note,
      "Ảnh đính kèm": c.photoUrl,
      "Có mật khẩu": c.pinHash ? "Có" : "Không",
      "Lượt xem": c.viewCount,
      "Hạn sử dụng": effectiveExpires
        ? effectiveExpires.toLocaleString("vi-VN")
        : "Vĩnh viễn",
      "Trạng thái": statusLabel,
      "Link thiệp": `${siteUrl}/${campaign.slug}/${c.slug}`,
    };
  });

  const ws = XLSX.utils.json_to_sheet(exportRows);
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, "DanhSachThiep");
  const buffer = XLSX.write(wb, { type: "buffer", bookType: "xlsx" }) as Buffer;

  return new NextResponse(new Uint8Array(buffer), {
    status: 200,
    headers: {
      "Content-Type":
        "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      "Content-Disposition": `attachment; filename="thiep-${campaign.slug}.xlsx"`,
    },
  });
}
