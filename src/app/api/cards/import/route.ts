import { NextResponse } from "next/server";
import * as XLSX from "xlsx";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { isAdminAuthenticated } from "@/lib/auth";
import { buildCardSlug, getSiteUrl } from "@/lib/slug";

type RawRow = Record<string, unknown>;

function pickField(row: RawRow, keys: string[]): string {
  const normalizedMap = new Map<string, unknown>();
  for (const [k, v] of Object.entries(row)) {
    normalizedMap.set(k.trim().toLowerCase(), v);
  }
  for (const key of keys) {
    const val = normalizedMap.get(key.toLowerCase());
    if (val !== undefined && val !== null && String(val).trim() !== "") {
      return String(val).trim();
    }
  }
  return "";
}

export async function POST(req: Request) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Chưa đăng nhập Admin." }, { status: 401 });
  }

  try {
    const formData = await req.formData();
    const campaignId = String(formData.get("campaignId") || "").trim();
    const file = formData.get("file");

    if (!campaignId) {
      return NextResponse.json({ error: "Vui lòng chọn chiến dịch." }, { status: 400 });
    }
    if (!(file instanceof File)) {
      return NextResponse.json({ error: "Vui lòng chọn file .xlsx hoặc .json." }, { status: 400 });
    }

    const campaign = await prisma.campaign.findUnique({ where: { id: campaignId } });
    if (!campaign) {
      return NextResponse.json({ error: "Chiến dịch không tồn tại." }, { status: 404 });
    }

    const fileName = file.name.toLowerCase();
    const buffer = Buffer.from(await file.arrayBuffer());
    let rows: RawRow[] = [];

    if (fileName.endsWith(".json")) {
      const parsed = JSON.parse(buffer.toString("utf8")) as unknown;
      if (!Array.isArray(parsed)) {
        return NextResponse.json(
          { error: "File JSON phải là một mảng danh sách các thiệp [...]." },
          { status: 400 }
        );
      }
      rows = parsed as RawRow[];
    } else if (fileName.endsWith(".xlsx") || fileName.endsWith(".xls") || fileName.endsWith(".csv")) {
      const workbook = XLSX.read(buffer, { type: "buffer" });
      const firstSheet = workbook.SheetNames[0];
      if (!firstSheet) {
        return NextResponse.json({ error: "File Excel không có sheet nào." }, { status: 400 });
      }
      rows = XLSX.utils.sheet_to_json<RawRow>(workbook.Sheets[firstSheet], { defval: "" });
    } else {
      return NextResponse.json(
        { error: "Chỉ hỗ trợ định dạng .xlsx, .xls, .csv hoặc .json." },
        { status: 400 }
      );
    }

    if (rows.length === 0) {
      return NextResponse.json({ error: "File không có dữ liệu." }, { status: 400 });
    }

    const origin = new URL(req.url).origin;
    const siteUrl = getSiteUrl(origin);
    const created: Array<{ recipientName: string; slug: string; url: string }> = [];
    const skipped: Array<{ row: number; reason: string }> = [];

    for (let i = 0; i < rows.length; i++) {
      const row = rows[i];
      const recipientName = pickField(row, [
        "recipientName",
        "tennguoinhan",
        "ten_nguoi_nhan",
        "tên người nhận",
        "người nhận",
        "name",
        "họ tên",
        "ho ten",
      ]);
      const wish = pickField(row, [
        "wish",
        "loichuc",
        "loi_chuc",
        "lời chúc",
        "message",
        "nội dung",
        "noi dung",
      ]);

      if (!recipientName || !wish) {
        skipped.push({
          row: i + 1,
          reason: "Thiếu tên người nhận hoặc lời chúc",
        });
        continue;
      }

      const initialsInput = pickField(row, [
        "initials",
        "tenviettat",
        "ten_viet_tat",
        "tên viết tắt",
        "viết tắt",
      ]);
      const salutation =
        pickField(row, ["salutation", "xungho", "xung_ho", "xưng hô"]) || "Thân gửi";
      const senderName = pickField(row, [
        "senderName",
        "nguoigui",
        "nguoi_gui",
        "người gửi",
        "sender",
      ]);
      const note = pickField(row, ["note", "ghichu", "ghi_chu", "ghi chú"]);
      const photoUrl = pickField(row, [
        "photoUrl",
        "anh",
        "ảnh",
        "ảnh đính kèm",
        "url ảnh",
        "photo",
        "image",
      ]);
      const musicUrl = pickField(row, ["musicUrl", "nhac", "nhạc nền", "music"]);
      const pin = pickField(row, ["pin", "password", "matkhau", "mật khẩu", "mã pin"]);

      let candidate = buildCardSlug(recipientName, initialsInput);
      for (let attempt = 0; attempt < 5; attempt++) {
        const exists = await prisma.card.findUnique({
          where: { campaignId_slug: { campaignId: campaign.id, slug: candidate.slug } },
        });
        if (!exists) break;
        candidate = buildCardSlug(recipientName, initialsInput);
      }

      const pinHash = pin ? await bcrypt.hash(pin, 10) : null;

      await prisma.card.create({
        data: {
          campaignId: campaign.id,
          slug: candidate.slug,
          initials: candidate.initials,
          recipientName,
          salutation,
          senderName,
          wish,
          note,
          photoUrl,
          musicUrl,
          pinHash,
          isActive: true,
        },
      });

      created.push({
        recipientName,
        slug: candidate.slug,
        url: `${siteUrl}/${campaign.slug}/${candidate.slug}`,
      });
    }

    return NextResponse.json({
      ok: true,
      importedCount: created.length,
      skippedCount: skipped.length,
      created,
      skipped,
    });
  } catch (err) {
    console.error("Import error:", err);
    return NextResponse.json(
      { error: "Lỗi khi đọc file. Vui lòng kiểm tra lại định dạng .xlsx hoặc .json." },
      { status: 500 }
    );
  }
}
