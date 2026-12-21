"use client";

import { useState } from "react";
import {
  Check,
  Clock,
  Copy,
  ExternalLink,
  Lock,
  Search,
  Sparkles,
} from "lucide-react";

export interface PortalCardItem {
  id: string;
  slug: string;
  recipientName: string;
  salutation: string;
  senderName: string;
  hasPin: boolean;
  viewCount: number;
  isExpired: boolean;
}

interface ClientPortalViewProps {
  campaignTitle: string;
  campaignSubtitle: string;
  campaignSlug: string;
  primaryColor: string;
  secondaryColor: string;
  expiresAtLabel: string | null;
  cards: PortalCardItem[];
}

export default function ClientPortalView({
  campaignTitle,
  campaignSubtitle,
  campaignSlug,
  primaryColor,
  secondaryColor,
  expiresAtLabel,
  cards,
}: ClientPortalViewProps) {
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<"all" | "opened" | "unopened" | "pin">("all");
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [copiedAll, setCopiedAll] = useState(false);

  const openedCount = cards.filter((c) => c.viewCount > 0).length;
  const pinCount = cards.filter((c) => c.hasPin).length;

  const filtered = cards.filter((c) => {
    if (filter === "opened" && c.viewCount <= 0) return false;
    if (filter === "unopened" && c.viewCount > 0) return false;
    if (filter === "pin" && !c.hasPin) return false;
    if (!search.trim()) return true;
    const q = search.toLowerCase();
    return (
      c.recipientName.toLowerCase().includes(q) ||
      c.slug.toLowerCase().includes(q) ||
      c.senderName.toLowerCase().includes(q)
    );
  });

  const buildUrl = (slug: string) => `${window.location.origin}/${campaignSlug}/${slug}`;

  const copyOne = async (card: PortalCardItem) => {
    await navigator.clipboard.writeText(buildUrl(card.slug));
    setCopiedId(card.id);
    window.setTimeout(() => setCopiedId((curr) => (curr === card.id ? null : curr)), 2000);
  };

  const copyAll = async () => {
    if (filtered.length === 0) return;
    const text = filtered
      .map((c) => `${c.recipientName}: ${buildUrl(c.slug)}`)
      .join("\n");
    await navigator.clipboard.writeText(text);
    setCopiedAll(true);
    window.setTimeout(() => setCopiedAll(false), 2200);
  };

  return (
    <div className="relative min-h-screen bg-[#020617] text-slate-100">
      <div
        className="pointer-events-none fixed inset-0 -z-10"
        style={{
          background: `radial-gradient(ellipse 60% 40% at 50% -10%, ${primaryColor}38, transparent 65%), radial-gradient(ellipse 40% 35% at 85% 20%, ${secondaryColor}14, transparent 60%)`,
        }}
      />

      <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6 sm:py-12">
        {/* Header card */}
        <header className="relative overflow-hidden rounded-3xl border border-slate-700/70 bg-[#0e1223]/90 p-6 shadow-2xl backdrop-blur-md sm:p-8">
          <div
            className="absolute inset-x-0 top-0 h-1"
            style={{ background: `linear-gradient(90deg, ${primaryColor}, ${secondaryColor})` }}
          />
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <div className="inline-flex items-center gap-1.5 rounded-full border border-amber-400/30 bg-amber-400/10 px-3 py-1 text-[11px] font-medium text-amber-200">
                <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                Trang danh sách link gửi khách
              </div>
              <h1 className="mt-3 text-2xl font-bold text-white sm:text-3xl">
                {campaignTitle}
              </h1>
              {campaignSubtitle && (
                <p className="mt-1 text-sm text-slate-400">{campaignSubtitle}</p>
              )}
            </div>

            <button
              type="button"
              onClick={copyAll}
              disabled={filtered.length === 0}
              className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-amber-400 px-4 py-2.5 text-sm font-semibold text-slate-950 shadow-lg transition duration-200 hover:bg-amber-300 disabled:opacity-50"
            >
              {copiedAll ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
              {copiedAll ? "Đã copy tất cả!" : `Copy tất cả (${filtered.length})`}
            </button>
          </div>

          <div className="mt-5 flex flex-wrap items-center gap-4 border-t border-slate-700/60 pt-4 text-xs text-slate-300 tabular-nums">
            <span>
              Tổng cộng: <strong className="text-white">{cards.length}</strong> thiệp
            </span>
            <span>
              Đã mở: <strong className="text-emerald-400">{openedCount}</strong>
            </span>
            <span>
              Chưa mở: <strong className="text-slate-300">{cards.length - openedCount}</strong>
            </span>
            {pinCount > 0 && (
              <span className="inline-flex items-center gap-1 text-amber-300">
                <Lock className="h-3.5 w-3.5" aria-hidden="true" />
                {pinCount} thiệp có PIN
              </span>
            )}
            {expiresAtLabel && (
              <span className="inline-flex items-center gap-1 text-slate-400">
                <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                Hạn dùng: {expiresAtLabel}
              </span>
            )}
          </div>
        </header>

        {/* Search & Filter */}
        <section className="mt-6 flex flex-wrap items-center justify-between gap-3">
          <div className="relative flex-1 min-w-[220px]">
            <Search
              className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
              aria-hidden="true"
            />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Tìm theo tên người nhận..."
              className="w-full rounded-xl border border-slate-700 bg-[#0e1223] py-2.5 pl-10 pr-4 text-sm text-white placeholder:text-slate-400 focus:border-amber-400 focus:outline-none"
            />
          </div>

          <div className="flex flex-wrap gap-1.5">
            {[
              { key: "all" as const, label: "Tất cả", count: cards.length },
              { key: "unopened" as const, label: "Chưa mở", count: cards.length - openedCount },
              { key: "opened" as const, label: "Đã mở", count: openedCount },
              { key: "pin" as const, label: "Có PIN", count: pinCount },
            ].map((item) => (
              <button
                key={item.key}
                type="button"
                onClick={() => setFilter(item.key)}
                className={`cursor-pointer rounded-full px-3 py-1.5 text-xs font-medium tabular-nums transition duration-200 ${
                  filter === item.key
                    ? "border border-amber-400/50 bg-amber-400/15 text-amber-200"
                    : "border border-slate-700/70 bg-[#0e1223] text-slate-400 hover:text-white"
                }`}
              >
                {item.label} ({item.count})
              </button>
            ))}
          </div>
        </section>

        {/* Card list */}
        <section className="mt-5 space-y-2.5">
          {filtered.length === 0 ? (
            <div className="rounded-2xl border border-slate-700/70 bg-[#0e1223]/70 px-6 py-12 text-center text-sm text-slate-400">
              Không tìm thấy thiệp phù hợp.
            </div>
          ) : (
            filtered.map((card) => (
              <div
                key={card.id}
                className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-700/70 bg-[#0e1223]/85 px-4 py-3.5 transition duration-200 hover:border-slate-500 sm:px-5"
              >
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="truncate text-base font-semibold text-white">
                      {card.recipientName}
                    </span>
                    {card.hasPin && (
                      <span className="inline-flex items-center gap-1 rounded-full border border-amber-400/30 bg-amber-400/10 px-2 py-0.5 text-[11px] text-amber-200">
                        <Lock className="h-3 w-3" aria-hidden="true" />
                        PIN
                      </span>
                    )}
                    {card.viewCount > 0 ? (
                      <span className="rounded-full border border-emerald-400/25 bg-emerald-500/10 px-2 py-0.5 text-[11px] font-medium tabular-nums text-emerald-300">
                        Đã mở ({card.viewCount})
                      </span>
                    ) : (
                      <span className="rounded-full border border-slate-700 bg-slate-800/70 px-2 py-0.5 text-[11px] text-slate-400">
                        Chưa mở
                      </span>
                    )}
                    {card.isExpired && (
                      <span className="rounded-full border border-rose-400/30 bg-rose-500/10 px-2 py-0.5 text-[11px] text-rose-200">
                        Hết hạn
                      </span>
                    )}
                  </div>
                  <p className="mt-1 truncate font-mono text-xs text-slate-400">
                    /{campaignSlug}/{card.slug}
                  </p>
                </div>

                <div className="flex shrink-0 items-center gap-2">
                  <a
                    href={`/${campaignSlug}/${card.slug}`}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-800/60 px-3 py-2 text-xs font-medium text-slate-200 transition duration-200 hover:bg-slate-700"
                  >
                    <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                    Xem
                  </a>
                  <button
                    type="button"
                    onClick={() => copyOne(card)}
                    className={`inline-flex cursor-pointer items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold transition duration-200 ${
                      copiedId === card.id
                        ? "bg-emerald-500 text-slate-950"
                        : "bg-amber-400 text-slate-950 hover:bg-amber-300"
                    }`}
                  >
                    {copiedId === card.id ? (
                      <>
                        <Check className="h-3.5 w-3.5" aria-hidden="true" />
                        Đã copy
                      </>
                    ) : (
                      <>
                        <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                        Copy link
                      </>
                    )}
                  </button>
                </div>
              </div>
            ))
          )}
        </section>

        <footer className="mt-10 text-center text-xs text-slate-500">
          Trang chỉ dùng để lấy đường dẫn gửi khách • Không có quyền chỉnh sửa dữ liệu
        </footer>
      </div>
    </div>
  );
}
