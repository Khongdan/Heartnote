import fs from "fs";
import path from "path";
import { NextResponse } from "next/server";
import JSZip from "jszip";
import { prisma } from "@/lib/prisma";
import { isAdminAuthenticated } from "@/lib/auth";
import { randomCode, slugify } from "@/lib/slug";
import { ensureDir, TEMPLATES_DIR } from "@/lib/storage";
import { isSafeRelativeZipPath } from "@/lib/template-engine";

const MAX_UPLOAD_BYTES = 15 * 1024 * 1024; // 15 MB
const MAX_TOTAL_EXTRACTED_BYTES = 30 * 1024 * 1024; // 30 MB (zip bomb protection)
const MAX_ZIP_ENTRIES = 120;

export async function GET() {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Chưa đăng nhập Admin." }, { status: 401 });
  }
  const templates = await prisma.customTemplate.findMany({
    orderBy: { createdAt: "desc" },
    include: { _count: { select: { campaigns: true } } },
  });
  return NextResponse.json({ templates });
}

export async function POST(req: Request) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Chưa đăng nhập Admin." }, { status: 401 });
  }

  try {
    const formData = await req.formData();
    const name = String(formData.get("name") || "").trim();
    const description = String(formData.get("description") || "").trim();
    const file = formData.get("file");

    if (!name) {
      return NextResponse.json({ error: "Vui lòng nhập tên mẫu thiệp." }, { status: 400 });
    }
    if (!(file instanceof File)) {
      return NextResponse.json(
        { error: "Vui lòng chọn file .html hoặc .zip." },
        { status: 400 }
      );
    }
    if (file.size > MAX_UPLOAD_BYTES) {
      return NextResponse.json(
        { error: "File quá lớn (tối đa 15MB)." },
        { status: 400 }
      );
    }

    const fileName = file.name.toLowerCase();
    const buffer = Buffer.from(await file.arrayBuffer());
    let slug = slugify(name) || "mau-ngoai";
    const exists = await prisma.customTemplate.findUnique({ where: { slug } });
    if (exists) {
      slug = `${slug}-${randomCode(3)}`;
    }

    if (fileName.endsWith(".html") || fileName.endsWith(".htm")) {
      const htmlContent = buffer.toString("utf8");
      const template = await prisma.customTemplate.create({
        data: {
          name,
          slug,
          description,
          htmlContent,
          assetDir: "",
          hasZipAssets: false,
        },
        include: { _count: { select: { campaigns: true } } },
      });
      return NextResponse.json({ template }, { status: 201 });
    }

    if (fileName.endsWith(".zip")) {
      const zip = await JSZip.loadAsync(buffer);
      const entryNames = Object.keys(zip.files).filter((k) => !zip.files[k].dir);
      if (entryNames.length === 0) {
        return NextResponse.json({ error: "File ZIP rỗng." }, { status: 400 });
      }
      if (entryNames.length > MAX_ZIP_ENTRIES) {
        return NextResponse.json(
          { error: `File ZIP có quá nhiều tệp (tối đa ${MAX_ZIP_ENTRIES}).` },
          { status: 400 }
        );
      }

      // Find index.html (prefer root, else shallowest)
      const htmlCandidates = entryNames
        .filter((e) => e.toLowerCase().endsWith("index.html"))
        .sort((a, b) => a.split("/").length - b.split("/").length);

      const fallbackHtml = entryNames
        .filter((e) => e.toLowerCase().endsWith(".html") || e.toLowerCase().endsWith(".htm"))
        .sort((a, b) => a.split("/").length - b.split("/").length);

      const entryHtmlName = htmlCandidates[0] || fallbackHtml[0];
      if (!entryHtmlName) {
        return NextResponse.json(
          { error: "File ZIP phải chứa ít nhất một file index.html." },
          { status: 400 }
        );
      }

      // Strip common root folder prefix if everything is nested inside one folder
      const entryPrefix = entryHtmlName.includes("/")
        ? entryHtmlName.slice(0, entryHtmlName.lastIndexOf("/") + 1)
        : "";

      const folderName = `${slug}-${randomCode(4)}`;
      const targetDir = path.join(TEMPLATES_DIR, folderName);
      ensureDir(targetDir);

      let htmlContent = "";
      let totalExtractedBytes = 0;
      for (const rawName of entryNames) {
        if (!isSafeRelativeZipPath(rawName)) {
          fs.rmSync(targetDir, { recursive: true, force: true });
          return NextResponse.json(
            { error: "File ZIP chứa đường dẫn không an toàn." },
            { status: 400 }
          );
        }
        const relName =
          entryPrefix && rawName.startsWith(entryPrefix)
            ? rawName.slice(entryPrefix.length)
            : rawName;
        if (!isSafeRelativeZipPath(relName)) continue;

        const fileData = await zip.files[rawName].async("nodebuffer");
        totalExtractedBytes += fileData.length;
        if (totalExtractedBytes > MAX_TOTAL_EXTRACTED_BYTES) {
          fs.rmSync(targetDir, { recursive: true, force: true });
          return NextResponse.json(
            { error: "Tổng dung lượng sau khi giải nén vượt quá 30MB." },
            { status: 400 }
          );
        }
        const outPath = path.resolve(targetDir, relName);
        if (!outPath.startsWith(path.resolve(targetDir) + path.sep)) {
          continue;
        }
        ensureDir(path.dirname(outPath));
        fs.writeFileSync(outPath, fileData);

        if (rawName === entryHtmlName) {
          htmlContent = fileData.toString("utf8");
        }
      }

      const template = await prisma.customTemplate.create({
        data: {
          name,
          slug,
          description,
          htmlContent,
          assetDir: folderName,
          hasZipAssets: true,
        },
        include: { _count: { select: { campaigns: true } } },
      });

      return NextResponse.json({ template }, { status: 201 });
    }

    return NextResponse.json(
      { error: "Chỉ hỗ trợ file .html hoặc .zip." },
      { status: 400 }
    );
  } catch (err) {
    console.error("Template upload error:", err);
    return NextResponse.json(
      { error: "Không thể tải mẫu thiệp lên." },
      { status: 500 }
    );
  }
}
