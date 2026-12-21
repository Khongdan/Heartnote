import { NextResponse } from "next/server";
import { STARTER_CUSTOM_HTML } from "@/lib/template-engine";

export async function GET() {
  return new NextResponse(STARTER_CUSTOM_HTML, {
    status: 200,
    headers: {
      "Content-Type": "text/html; charset=utf-8",
      "Content-Disposition": 'attachment; filename="mau-thiep-khoi-dau.html"',
    },
  });
}
