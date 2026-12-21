import fs from "fs";
import path from "path";
import { NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/auth";
import { randomCode, slugify } from "@/lib/slug";
import { ensureDir, UPLOADS_DIR } from "@/lib/storage";

const ALLOWED_EXTENSIONS = new Set([
  ".png",
  ".jpg",
  ".jpeg",
  ".webp",
  ".gif",
  ".mp3",
  ".wav",
  ".ogg",
  ".m4a",
]);

const MAX_BYTES = 15 * 1024 * 1024; // 15 MB

export async function POST(req: Request) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Chưa đăng nhập Admin." }, { status: 401 });
  }

  try {
    const formData = await req.formData();
    const file = formData.get("file");
    if (!(file instanceof File)) {
      return NextResponse.json({ error: "Vui lòng chọn file ảnh hoặc nhạc." }, { status: 400 });
    }
    if (file.size > MAX_BYTES) {
      return NextResponse.json({ error: "File tối đa 15MB." }, { status: 400 });
    }

    const ext = path.extname(file.name).toLowerCase();
    if (!ALLOWED_EXTENSIONS.has(ext)) {
      return NextResponse.json(
        { error: "Chỉ hỗ trợ ảnh (.png, .jpg, .webp, .gif) và nhạc (.mp3, .wav, .ogg, .m4a)." },
        { status: 400 }
      );
    }

    ensureDir(UPLOADS_DIR);
    const baseName = slugify(path.basename(file.name, ext)).slice(0, 40) || "media";
    const storedName = `${baseName}-${Date.now()}-${randomCode(4)}${ext}`;
    const fullPath = path.join(UPLOADS_DIR, storedName);

    const buffer = Buffer.from(await file.arrayBuffer());
    fs.writeFileSync(fullPath, buffer);

    return NextResponse.json({
      ok: true,
      url: `/api/media/${storedName}`,
      fileName: storedName,
    });
  } catch {
    return NextResponse.json({ error: "Không thể tải file lên." }, { status: 500 });
  }
}
