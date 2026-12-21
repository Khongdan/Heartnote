import { ImageResponse } from "next/og";
import { prisma } from "@/lib/prisma";

export const runtime = "nodejs";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function Image({
  params,
}: {
  params: Promise<{ campaignSlug: string; cardSlug: string }>;
}) {
  const { campaignSlug, cardSlug } = await params;

  const campaign = await prisma.campaign.findUnique({
    where: { slug: campaignSlug },
  });
  const card = campaign
    ? await prisma.card.findUnique({
        where: { campaignId_slug: { campaignId: campaign.id, slug: cardSlug } },
      })
    : null;

  const effectiveExpiresAt = card?.expiresAt ?? campaign?.expiresAt ?? null;
  const isExpired = Boolean(effectiveExpiresAt && effectiveExpiresAt.getTime() < Date.now());

  const title = campaign?.title || "Heartnote";
  const recipient = isExpired ? "Link đã hết hạn" : card?.recipientName || "Bạn thân mến";
  const salutation = isExpired ? "Thông báo" : card?.salutation || "Thân gửi";
  const sender = isExpired ? "" : card?.senderName || "";
  const primary = campaign?.primaryColor || "#be123c";
  const secondary = campaign?.secondaryColor || "#f5c542";
  const bg = campaign?.bgColor || "#0f172a";

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          background: `radial-gradient(circle at 50% 15%, ${primary}, ${bg} 72%)`,
          color: "#ffffff",
          padding: 64,
          textAlign: "center",
          fontFamily: "sans-serif",
        }}
      >
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            width: "100%",
            height: "100%",
            border: `3px solid ${secondary}66`,
            borderRadius: 36,
            backgroundColor: "rgba(9, 13, 22, 0.55)",
            padding: 48,
          }}
        >
          <div
            style={{
              fontSize: 26,
              letterSpacing: 6,
              textTransform: "uppercase",
              color: "#e2e8f0",
              marginBottom: 24,
            }}
          >
            {title}
          </div>
          <div
            style={{
              fontSize: 24,
              letterSpacing: 4,
              textTransform: "uppercase",
              color: secondary,
              marginBottom: 14,
            }}
          >
            {salutation}
          </div>
          <div
            style={{
              fontSize: 72,
              fontWeight: 700,
              color: "#ffffff",
              marginBottom: 28,
            }}
          >
            {recipient}
          </div>
          {card?.pinHash ? (
            <div
              style={{
                fontSize: 24,
                color: secondary,
                border: `2px solid ${secondary}55`,
                borderRadius: 999,
                padding: "10px 28px",
              }}
            >
              Thiệp riêng tư — Mở link để nhập mã PIN
            </div>
          ) : sender ? (
            <div style={{ fontSize: 26, color: "#cbd5e1" }}>
              Một lời chúc đặc biệt từ {sender}
            </div>
          ) : null}
        </div>
      </div>
    ),
    { ...size }
  );
}
