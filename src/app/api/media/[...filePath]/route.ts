import fs from "fs";
import { NextResponse } from "next/server";
import { getMimeType, resolveSafeSubpath, UPLOADS_DIR } from "@/lib/storage";

export async function GET(
  _req: Request,
  context: { params: Promise<{ filePath: string[] }> }
) {
  const { filePath } = await context.params;
  const resolved = resolveSafeSubpath(UPLOADS_DIR, filePath);
  if (!resolved || !fs.existsSync(resolved) || fs.statSync(resolved).isDirectory()) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  const data = fs.readFileSync(resolved);
  return new NextResponse(new Uint8Array(data), {
    status: 200,
    headers: {
      "Content-Type": getMimeType(resolved),
      "Cache-Control": "public, max-age=86400",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
