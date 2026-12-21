import Link from "next/link";
import {
  ArrowRight,
  Gift,
  Lock,
  Mail,
  MailOpen,
  Shield,
  Sparkles,
  FileCode2,
  FileSpreadsheet,
} from "lucide-react";
import { prisma } from "@/lib/prisma";
import { DEFAULT_COLORS_BY_OCCASION, type OccasionType } from "@/lib/effects";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const now = new Date();
  const campaigns = await prisma.campaign.findMany({
    where: {
      isActive: true,
      OR: [{ expiresAt: null }, { expiresAt: { gt: now } }],
    },
    orderBy: { createdAt: "asc" },
    include: {
      cards: {
        where: {
          isActive: true,
          OR: [{ expiresAt: null }, { expiresAt: { gt: now } }],
        },
        orderBy: { createdAt: "asc" },
        take: 3,
      },
      _count: { select: { cards: true } },
    },
  });

  const totalCards = campaigns.reduce((acc, c) => acc + c._count.cards, 0);

  return (
    <div className="relative min-h-screen overflow-x-hidden bg-[#020617] text-slate-100">
      {/* Ambient background glow */}
      <div
        className="pointer-events-none fixed inset-0 -z-10"
        style={{
          background:
            "radial-gradient(ellipse 60% 45% at 50% -10%, rgba(190,18,60,0.28), transparent 65%), radial-gradient(ellipse 45% 40% at 85% 20%, rgba(245,197,66,0.12), transparent 60%), radial-gradient(ellipse 50% 40% at 15% 75%, rgba(15,118,110,0.14), transparent 65%)",
        }}
      />

      <div className="mx-auto max-w-6xl px-5 py-8 sm:px-8 sm:py-10">
        {/* Top bar */}
        <header className="flex items-center justify-between rounded-2xl border border-white/10 bg-slate-900/50 px-4 py-3 backdrop-blur-md sm:px-6">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-rose-600 via-rose-500 to-amber-500 shadow-lg shadow-rose-900/40">
              <Gift className="h-5 w-5 text-white" />
            </div>
            <div>
              <p className="text-base font-bold leading-none tracking-tight text-white">
                Heartnote
              </p>
              <p className="mt-1 text-xs text-slate-400">
                Gửi lời chúc &amp; thư điện tử theo từng dịp lễ
              </p>
            </div>
          </div>

          <Link
            href="/admin"
            className="inline-flex items-center gap-2 rounded-xl border border-amber-400/30 bg-amber-400/10 px-4 py-2 text-sm font-medium text-amber-200 transition hover:bg-amber-400/20"
          >
            <Shield className="h-4 w-4 text-amber-400" />
            <span className="hidden sm:inline">Trang Admin</span>
            <span className="sm:hidden">Admin</span>
          </Link>
        </header>

        {/* Hero */}
        <section className="grid items-center gap-10 py-12 lg:grid-cols-12 lg:py-16">
          <div className="text-center lg:col-span-7 lg:text-left">
            <div className="mx-auto mb-5 inline-flex items-center gap-2 rounded-full border border-amber-400/30 bg-amber-400/10 px-4 py-1.5 text-xs font-medium text-amber-200 lg:mx-0">
              <Sparkles className="h-3.5 w-3.5" />
              Noel • Tết • Sinh nhật • Mẫu HTML/ZIP tùy chỉnh
            </div>
            <h1 className="text-4xl font-bold leading-[1.15] tracking-tight text-white sm:text-5xl">
              Gửi một bức thư đẹp,{" "}
              <span
                className="block font-normal text-amber-300 sm:inline"
                style={{ fontFamily: "var(--font-script), cursive" }}
              >
                mang dấu ấn riêng
              </span>{" "}
              cho từng người
            </h1>
            <p className="mx-auto mt-5 max-w-xl text-base leading-relaxed text-slate-300/85 lg:mx-0">
              Mỗi người nhận có một đường dẫn riêng ngắn gọn dạng{" "}
              <code className="rounded-md border border-white/10 bg-white/10 px-2 py-0.5 font-mono text-sm text-amber-300">
                /noel/nva-4f9
              </code>
              . Chạm để mở phong bì 3D, kèm nhạc nền, hiệu ứng lễ hội và tùy chọn mật khẩu riêng tư.
            </p>

            {/* Quick feature pills */}
            <div className="mt-7 flex flex-wrap justify-center gap-2.5 lg:justify-start">
              {[
                { icon: Mail, text: "Phong bì 3D & dấu sáp" },
                { icon: Lock, text: "Mã PIN riêng từng thiệp" },
                { icon: FileCode2, text: "Mẫu HTML/ZIP cách ly" },
                { icon: FileSpreadsheet, text: "Nhập/xuất Excel hàng loạt" },
              ].map(({ icon: Icon, text }) => (
                <span
                  key={text}
                  className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/5 px-3 py-1.5 text-xs text-slate-300"
                >
                  <Icon className="h-3.5 w-3.5 text-amber-400" />
                  {text}
                </span>
              ))}
            </div>
          </div>

          {/* Visual envelope preview mockup */}
          <div className="flex justify-center lg:col-span-5">
            <div className="relative w-full max-w-sm">
              <div className="absolute -inset-4 rounded-3xl bg-gradient-to-br from-rose-500/20 via-amber-400/10 to-emerald-500/15 blur-2xl" />
              <div className="relative rounded-3xl border border-amber-300/25 bg-gradient-to-br from-rose-900/90 via-[#2a0f18] to-slate-950 p-7 text-center shadow-2xl">
                <div className="mx-auto mb-4 flex h-24 w-40 items-center justify-center rounded-2xl border border-amber-300/40 bg-gradient-to-br from-rose-700 to-rose-950 shadow-xl">
                  <div className="flex h-12 w-12 items-center justify-center rounded-full border-2 border-amber-200/80 bg-gradient-to-br from-amber-300 to-amber-500 text-rose-950 shadow-md">
                    <MailOpen className="h-6 w-6" aria-hidden="true" />
                  </div>
                </div>
                <p className="text-[11px] font-medium uppercase tracking-[0.22em] text-amber-200/80">
                  Thân gửi
                </p>
                <p
                  className="mt-1 text-3xl font-bold text-amber-300"
                  style={{ fontFamily: "var(--font-script), cursive" }}
                >
                  Người đặc biệt
                </p>
                <p className="mt-2 text-xs text-slate-300/85 tabular-nums">
                  {campaigns.length} chiến dịch đang mở • {totalCards} thiệp đã tạo
                </p>
                {campaigns[0]?.cards[0] && (
                  <Link
                    href={`/${campaigns[0].slug}/${campaigns[0].cards[0].slug}`}
                    className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-amber-400 to-amber-300 px-4 py-2.5 text-sm font-semibold text-slate-950 shadow-lg transition hover:brightness-105"
                  >
                    Mở thử thiệp mẫu
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                )}
              </div>
            </div>
          </div>
        </section>

        {/* Active Campaigns / Demo Cards */}
        <section className="space-y-6 pb-16">
          <div className="flex flex-wrap items-end justify-between gap-2 border-b border-white/10 pb-4">
            <div>
              <h2 className="text-xl font-bold text-white">Các dịp lễ đang mở</h2>
              <p className="mt-0.5 text-xs text-slate-400">
                Chọn một thiệp mẫu bên dưới để trải nghiệm màn hình mở phong bì &amp; hiệu ứng
              </p>
            </div>
            <span className="rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs font-medium text-slate-300">
              {campaigns.length} chiến dịch
            </span>
          </div>

          {campaigns.length === 0 ? (
            <div className="rounded-3xl border border-white/10 bg-white/5 p-12 text-center text-slate-400">
              Chưa có chiến dịch nào. Vào{" "}
              <Link href="/admin" className="font-medium text-amber-300 underline">
                trang Admin
              </Link>{" "}
              để tạo chiến dịch đầu tiên.
            </div>
          ) : (
            <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
              {campaigns.map((camp) => {
                const meta =
                  DEFAULT_COLORS_BY_OCCASION[camp.occasion as OccasionType] ??
                  DEFAULT_COLORS_BY_OCCASION.custom;
                return (
                  <div
                    key={camp.id}
                    className="group relative flex flex-col overflow-hidden rounded-3xl border border-slate-700/70 bg-[#0e1223]/90 p-5 shadow-xl backdrop-blur-sm transition duration-200 hover:border-slate-500"
                  >
                    {/* Top color accent bar */}
                    <div
                      className="absolute inset-x-0 top-0 h-1"
                      style={{
                        background: `linear-gradient(90deg, ${camp.primaryColor}, ${camp.secondaryColor})`,
                      }}
                    />

                    <div className="flex items-start justify-between pt-1">
                      <div
                        className="flex h-12 w-12 items-center justify-center rounded-2xl text-2xl shadow-inner"
                        style={{
                          backgroundColor: `${camp.primaryColor}28`,
                          border: `1px solid ${camp.secondaryColor}44`,
                        }}
                      >
                        {meta.emoji}
                      </div>
                      <span className="rounded-full border border-white/10 bg-white/5 px-2.5 py-1 font-mono text-xs text-slate-300">
                        /{camp.slug}
                      </span>
                    </div>

                    <h3 className="mt-4 text-lg font-bold text-white">{camp.title}</h3>
                    <p className="mt-1 line-clamp-2 text-sm text-slate-400">
                      {camp.subtitle || meta.label}
                    </p>

                    <div className="mt-5 flex-1 space-y-2 border-t border-white/10 pt-4">
                      <div className="flex items-center justify-between">
                        <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                          Thiệp xem thử
                        </p>
                        <span className="text-[11px] text-slate-500">
                          {camp._count.cards} thiệp
                        </span>
                      </div>
                      {camp.cards.length === 0 ? (
                        <p className="py-2 text-xs text-slate-500">Chưa có thiệp nào.</p>
                      ) : (
                        camp.cards.map((card) => (
                          <Link
                            key={card.id}
                            href={`/${camp.slug}/${card.slug}`}
                            className="flex items-center justify-between rounded-xl border border-white/10 bg-white/[0.04] px-3.5 py-2.5 text-sm text-slate-200 transition hover:border-amber-400/50 hover:bg-white/10"
                          >
                            <span className="flex items-center gap-2 truncate">
                              {card.pinHash && (
                                <Lock className="h-3.5 w-3.5 shrink-0 text-amber-400" />
                              )}
                              <span className="truncate font-medium">{card.recipientName}</span>
                            </span>
                            <ArrowRight className="h-3.5 w-3.5 shrink-0 text-slate-400 transition group-hover:translate-x-0.5" />
                          </Link>
                        ))
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>

        <footer className="border-t border-white/10 pt-6 text-center text-xs text-slate-500">
          Heartnote • Chia sẻ yêu thương qua từng đường link riêng tư
        </footer>
      </div>
    </div>
  );
}
