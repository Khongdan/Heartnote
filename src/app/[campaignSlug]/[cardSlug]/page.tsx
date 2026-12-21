import { cache } from "react";
import type { Metadata } from "next";
import { after } from "next/server";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { isCardPinUnlocked } from "@/lib/auth";
import { parseEffects } from "@/lib/effects";
import { renderCustomTemplateHtml } from "@/lib/template-engine";
import GreetingCardView from "@/components/GreetingCardView";
import ExpiredCardView from "@/components/ExpiredCardView";
import PinGate from "@/components/PinGate";

export const dynamic = "force-dynamic";

interface PageProps {
  params: Promise<{ campaignSlug: string; cardSlug: string }>;
}

const getCardData = cache(async (campaignSlug: string, cardSlug: string) => {
  const card = await prisma.card.findFirst({
    where: {
      slug: cardSlug,
      isActive: true,
      campaign: {
        slug: campaignSlug,
        isActive: true,
      },
    },
    include: {
      campaign: {
        include: { customTemplate: true },
      },
    },
  });

  if (!card) return null;
  return { campaign: card.campaign, card };
});

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { campaignSlug, cardSlug } = await params;
  const data = await getCardData(campaignSlug, cardSlug);
  if (!data) {
    return { title: "Không tìm thấy thiệp" };
  }
  const { campaign, card } = data;
  const effectiveExpiresAt = card.expiresAt ?? campaign.expiresAt;
  if (effectiveExpiresAt && effectiveExpiresAt.getTime() < Date.now()) {
    return {
      title: `${campaign.title} — Link đã hết hạn`,
      description: "Đường dẫn thiệp này đã hết hạn sử dụng.",
    };
  }
  const title = `${campaign.title} — Gửi ${card.recipientName}`;
  const description = card.pinHash
    ? `Bạn nhận được một bức thư riêng tư từ ${card.senderName || "người thương"}. Mở link để nhập mật khẩu xem lời chúc.`
    : `${card.salutation} ${card.recipientName}: ${card.wish.slice(0, 120)}`;

  return {
    title,
    description,
    openGraph: {
      title,
      description,
      type: "website",
      images: card.photoUrl
        ? [{ url: card.photoUrl }]
        : campaign.bgImageUrl
          ? [{ url: campaign.bgImageUrl }]
          : undefined,
    },
  };
}

export default async function CardPage({ params }: PageProps) {
  const { campaignSlug, cardSlug } = await params;
  const data = await getCardData(campaignSlug, cardSlug);
  if (!data) notFound();

  const { campaign, card } = data;

  // Check expiration before PIN or content (prevents leaking expired card content)
  const effectiveExpiresAt = card.expiresAt ?? campaign.expiresAt;
  if (effectiveExpiresAt && effectiveExpiresAt.getTime() < Date.now()) {
    return (
      <ExpiredCardView
        campaignTitle={campaign.title}
        expiredAt={effectiveExpiresAt}
        primaryColor={campaign.primaryColor}
        secondaryColor={campaign.secondaryColor}
        bgColor={campaign.bgColor}
      />
    );
  }

  // Check optional PIN protection
  if (card.pinHash) {
    const unlocked = await isCardPinUnlocked(card.id);
    if (!unlocked) {
      return (
        <PinGate
          cardId={card.id}
          recipientName={card.recipientName}
          campaignTitle={campaign.title}
          primaryColor={campaign.primaryColor}
          secondaryColor={campaign.secondaryColor}
          bgColor={campaign.bgColor}
        />
      );
    }
  }

  // Record view metrics after response is sent so SQLite write never blocks page load
  const cardId = card.id;
  const hasFirstView = Boolean(card.firstViewedAt);
  after(async () => {
    try {
      const now = new Date();
      await prisma.card.update({
        where: { id: cardId },
        data: {
          viewCount: { increment: 1 },
          ...(hasFirstView ? {} : { firstViewedAt: now }),
          lastViewedAt: now,
        },
      });
    } catch {
      // Ignore non-critical tracking errors
    }
  });

  const musicUrl = card.musicUrl || campaign.musicUrl || "";
  const effects = parseEffects(campaign.effectsJson, campaign.occasion);

  let customHtml: string | null = null;
  if (campaign.occasion === "custom" && campaign.customTemplate) {
    const assetBaseUrl = campaign.customTemplate.hasZipAssets
      ? `/api/templates/${campaign.customTemplate.id}/assets/`
      : undefined;
    customHtml = renderCustomTemplateHtml(
      campaign.customTemplate.htmlContent,
      {
        recipientName: card.recipientName,
        senderName: card.senderName,
        salutation: card.salutation,
        wish: card.wish,
        note: card.note,
        photoUrl: card.photoUrl,
        musicUrl,
        campaignTitle: campaign.title,
      },
      assetBaseUrl
    );
  }

  return (
    <GreetingCardView
      campaignTitle={campaign.title}
      campaignSubtitle={campaign.subtitle}
      occasion={campaign.occasion}
      primaryColor={campaign.primaryColor}
      secondaryColor={campaign.secondaryColor}
      bgColor={campaign.bgColor}
      bgImageUrl={campaign.bgImageUrl}
      musicUrl={musicUrl}
      effects={effects}
      recipientName={card.recipientName}
      salutation={card.salutation}
      senderName={card.senderName}
      wish={card.wish}
      note={card.note}
      photoUrl={card.photoUrl}
      customHtml={customHtml}
    />
  );
}
