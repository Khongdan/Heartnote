import fs from "fs";
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getMimeType, resolveSafeSubpath, TEMPLATES_DIR } from "@/lib/storage";

export async function GET(
  _req: Request,
  context: { params: Promise<{ id: string; assetPath: string[] }> }
) {
  const { id, assetPath } = await context.params;
  const template = await prisma.customTemplate.findUnique({
    where: { id },
    select: { assetDir: true, hasZipAssets: true },
  });
  if (!template || !template.hasZipAssets || !template.assetDir) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  const filePath = resolveSafeSubpath(TEMPLATES_DIR, [template.assetDir, ...assetPath]);
  if (!filePath || !fs.existsSync(filePath) || fs.statSync(filePath).isDirectory()) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  const data = fs.readFileSync(filePath);
  return new NextResponse(new Uint8Array(data), {
    status: 200,
    headers: {
      "Content-Type": getMimeType(filePath),
      "Cache-Control": "public, max-age=3600",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
