"use client";

import { useState } from "react";
import { Sparkles } from "lucide-react";

interface EnvelopeOpenerProps {
  campaignTitle: string;
  occasion: string;
  primaryColor: string;
  secondaryColor: string;
  recipientName: string;
  salutation: string;
  senderName: string;
  onOpenComplete: () => void;
}

function getOccasionEmoji(occasion: string): string {
  if (occasion === "noel") return "🎄";
  if (occasion === "tet") return "🧧";
  if (occasion === "birthday") return "🎂";
  return "✨";
}

function getSealText(recipientName: string, occasion: string): string {
  const parts = recipientName.trim().split(/\s+/).filter(Boolean);
  if (parts.length > 0) {
    return parts[parts.length - 1].charAt(0).toUpperCase();
  }
  return getOccasionEmoji(occasion);
}

export default function EnvelopeOpener({
  campaignTitle,
  occasion,
  primaryColor,
  secondaryColor,
  recipientName,
  salutation,
  senderName,
  onOpenComplete,
}: EnvelopeOpenerProps) {
  const [opening, setOpening] = useState(false);

  const handleClick = () => {
    if (opening) return;
    setOpening(true);
    window.setTimeout(() => {
      onOpenComplete();
    }, 480);
  };

  return (
    <main className="relative z-20 flex min-h-screen flex-col items-center justify-center px-5 py-12 text-center">
      <div className="mb-8 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-1.5 text-xs font-medium uppercase tracking-[0.18em] text-white/95 backdrop-blur-md">
        <span>{getOccasionEmoji(occasion)}</span>
        <span>{campaignTitle}</span>
      </div>

      {/* 3D Interactive Envelope */}
      <button
        type="button"
        onClick={handleClick}
        aria-label="Chạm để mở phong bì"
        className={`envelope-perspective group relative my-4 cursor-pointer focus:outline-none ${
          opening ? "" : "animate-envelope-bounce"
        }`}
      >
        <div className="relative h-52 w-80 sm:h-56 sm:w-[360px]">
          {/* Soft ambient shadow */}
          <div
            className="absolute inset-x-8 -bottom-4 h-8 rounded-full opacity-45 blur-xl"
            style={{ backgroundColor: primaryColor }}
          />

          {/* Envelope back body */}
          <div
            className="relative h-full w-full overflow-visible rounded-2xl border shadow-[0_28px_70px_rgba(0,0,0,0.55)]"
            style={{
              background: `linear-gradient(155deg, ${primaryColor}, #1a1019)`,
              borderColor: `${secondaryColor}77`,
            }}
          >
            {/* Inner letter peeking up on open */}
            <div
              className={`absolute inset-x-5 top-4 bottom-4 flex flex-col items-center justify-center rounded-xl border border-amber-200/40 bg-gradient-to-b from-[#fffaf0] to-[#f8ecd4] px-4 text-center shadow-lg transition-all ${
                opening ? "envelope-letter-open z-20" : "z-10 opacity-90"
              }`}
            >
              <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-amber-800/80">
                {salutation}
              </p>
              <p
                className="mt-1 truncate text-2xl font-bold text-slate-900"
                style={{ fontFamily: "var(--font-script), cursive" }}
              >
                {recipientName}
              </p>
              <div
                className="mt-2 h-0.5 w-12 rounded-full"
                style={{ backgroundColor: primaryColor }}
              />
            </div>

            {/* Bottom front pocket triangles */}
            <div
              className="pointer-events-none absolute inset-0 z-30 rounded-2xl"
              style={{
                background: `linear-gradient(180deg, transparent 20%, rgba(0,0,0,0.26) 100%)`,
                clipPath: "polygon(0 100%, 50% 42%, 100% 100%)",
              }}
            />
            <div
              className="pointer-events-none absolute inset-0 z-30 rounded-2xl opacity-95"
              style={{
                background: `linear-gradient(135deg, ${primaryColor}ee, ${primaryColor}cc)`,
                clipPath: "polygon(0 0, 0 100%, 52% 52%)",
              }}
            />
            <div
              className="pointer-events-none absolute inset-0 z-30 rounded-2xl opacity-95"
              style={{
                background: `linear-gradient(225deg, ${primaryColor}ee, ${primaryColor}bb)`,
                clipPath: "polygon(100% 0, 100% 100%, 48% 52%)",
              }}
            />
            <div
              className="pointer-events-none absolute inset-0 z-30 rounded-2xl border-t border-white/10"
              style={{
                background: `linear-gradient(180deg, ${primaryColor}, #1e1019)`,
                clipPath: "polygon(0 100%, 50% 48%, 100% 100%)",
              }}
            />

            {/* Top hinged flap */}
            <div
              className={`envelope-flap pointer-events-none absolute inset-x-0 top-0 h-[58%] origin-top ${
                opening ? "envelope-flap-open z-10" : "z-40"
              }`}
            >
              <div
                className="h-full w-full rounded-t-2xl shadow-lg"
                style={{
                  background: `linear-gradient(180deg, ${primaryColor}, #2b101b)`,
                  clipPath: "polygon(0 0, 100% 0, 50% 100%)",
                  borderTop: `1px solid ${secondaryColor}99`,
                }}
              />
            </div>

            {/* Wax seal button */}
            <div
              className={`absolute left-1/2 top-[48%] z-50 flex h-16 w-16 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border-2 text-xl font-bold transition-all duration-300 ${
                opening
                  ? "scale-75 opacity-0"
                  : "animate-seal-pulse group-hover:scale-110"
              }`}
              style={{
                background: `radial-gradient(circle at 30% 30%, #fef08a, ${secondaryColor} 65%, #b45309)`,
                borderColor: "rgba(255,255,255,0.65)",
                color: "#2b101b",
              }}
            >
              <span style={{ fontFamily: "var(--font-script), cursive" }} className="text-2xl">
                {getSealText(recipientName, occasion)}
              </span>
            </div>
          </div>
        </div>
      </button>

      {/* Recipient name & prompt */}
      <div className="mt-8 space-y-2">
        <p className="text-xs font-semibold uppercase tracking-[0.26em] text-white/70">
          {salutation}
        </p>
        <h1
          className="text-4xl font-bold drop-shadow-sm sm:text-5xl"
          style={{ fontFamily: "var(--font-script), cursive", color: secondaryColor }}
        >
          {recipientName}
        </h1>
        {senderName && (
          <p className="pt-1 text-sm text-white/75">
            Một lời chúc đặc biệt từ <strong className="text-white">{senderName}</strong>
          </p>
        )}
        <div className="flex flex-wrap items-center justify-center gap-2 pt-4">
          <button
            type="button"
            onClick={handleClick}
            className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-white/25 bg-white/10 px-5 py-2.5 text-xs font-semibold tracking-wide text-white backdrop-blur-md transition duration-200 hover:bg-white/20"
          >
            <Sparkles className="h-3.5 w-3.5" style={{ color: secondaryColor }} aria-hidden="true" />
            {opening ? "Đang mở bức thư..." : "Chạm vào phong bì để mở thiệp"}
          </button>
          {!opening && (
            <button
              type="button"
              onClick={onOpenComplete}
              className="cursor-pointer rounded-full border border-white/15 bg-black/25 px-3.5 py-2.5 text-xs font-medium text-white/75 backdrop-blur-md transition duration-200 hover:bg-black/45 hover:text-white"
            >
              Mở ngay
            </button>
          )}
        </div>
      </div>
    </main>
  );
}
