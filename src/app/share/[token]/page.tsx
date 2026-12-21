import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import ClientPortalView from "@/components/ClientPortalView";
import ExpiredCardView from "@/components/ExpiredCardView";

export const dynamic = "force-dynamic";

interface PageProps {
  params: Promise<{ token: string }>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { token } = await params;
  const campaign = await prisma.campaign.findUnique({
    where: { shareToken: token },
    select: { title: true, isActive: true, expiresAt: true },
  });
  if (!campaign || !campaign.isActive) {
    return { title: "Không tìm thấy danh sách thiệp" };
  }
  if (campaign.expiresAt && campaign.expiresAt.getTime() < Date.now()) {
    return { title: `${campaign.title} — Link đã hết hạn` };
  }
  return {
    title: `Danh sách link gửi khách — ${campaign.title}`,
    description: "Trang copy nhanh link thiệp theo từng tên người nhận.",
  };
}

export default async function ClientPortalPage({ params }: PageProps) {
  const { token } = await params;
  const campaign = await prisma.campaign.findUnique({
    where: { shareToken: token },
    include: {
      cards: {
        where: { isActive: true },
        orderBy: { createdAt: "asc" },
        select: {
          id: true,
          slug: true,
          recipientName: true,
          salutation: true,
          senderName: true,
          pinHash: true,
          viewCount: true,
          expiresAt: true,
        },
      },
    },
  });

  if (!campaign || !campaign.isActive) {
    notFound();
  }

  const now = Date.now();
  if (campaign.expiresAt && campaign.expiresAt.getTime() < now) {
    return (
      <ExpiredCardView
        campaignTitle={campaign.title}
        expiredAt={campaign.expiresAt}
        primaryColor={campaign.primaryColor}
        secondaryColor={campaign.secondaryColor}
        bgColor={campaign.bgColor}
      />
    );
  }

  const expiresAtLabel = campaign.expiresAt
    ? campaign.expiresAt.toLocaleString("vi-VN", {
        hour: "2-digit",
        minute: "2-digit",
        day: "2-digit",
        month: "2-digit",
        year: "numeric",
      })
    : null;

  const cards = campaign.cards.map(({ pinHash, expiresAt, ...rest }) => ({
    ...rest,
    hasPin: Boolean(pinHash),
    isExpired: Boolean(expiresAt && expiresAt.getTime() < now),
  }));

  return (
    <ClientPortalView
      campaignTitle={campaign.title}
      campaignSubtitle={campaign.subtitle}
      campaignSlug={campaign.slug}
      primaryColor={campaign.primaryColor}
      secondaryColor={campaign.secondaryColor}
      expiresAtLabel={expiresAtLabel}
      cards={cards}
    />
  );
}
