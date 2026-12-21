"use client";

import { useEffect, useRef, useState } from "react";
import { RotateCcw, Sparkles, Volume2, VolumeX } from "lucide-react";
import EffectsCanvas from "@/components/EffectsCanvas";
import EnvelopeOpener from "@/components/EnvelopeOpener";
import type { CardEffects } from "@/lib/effects";

export interface GreetingCardViewProps {
  campaignTitle: string;
  campaignSubtitle: string;
  occasion: string;
  primaryColor: string;
  secondaryColor: string;
  bgColor: string;
  bgImageUrl: string;
  musicUrl: string;
  effects: CardEffects;
  recipientName: string;
  salutation: string;
  senderName: string;
  wish: string;
  note: string;
  photoUrl: string;
  customHtml?: string | null;
}

function ChristmasTree({ accent, gold }: { accent: string; gold: string }) {
  return (
    <div className="relative mx-auto flex w-56 justify-center select-none sm:w-64">
      <svg
        viewBox="0 0 240 270"
        className="h-auto w-full drop-shadow-[0_12px_32px_rgba(245,197,66,0.35)]"
      >
        <circle cx="120" cy="140" r="95" fill={gold} opacity="0.12" />
        <polygon
          points="120,10 126,28 145,28 130,39 135,57 120,46 105,57 110,39 95,28 114,28"
          fill={gold}
          className="animate-twinkle origin-center"
        />
        <polygon points="120,44 74,110 166,110" fill="#166534" />
        <polygon points="120,82 58,162 182,162" fill="#15803d" />
        <polygon points="120,126 42,216 198,216" fill="#166534" />
        <path
          d="M84,108 Q102,118 120,108 Q138,118 156,108"
          stroke="#f8fafc"
          strokeWidth="4"
          fill="none"
          strokeLinecap="round"
          opacity="0.72"
        />
        <path
          d="M68,160 Q94,172 120,160 Q146,172 172,160"
          stroke="#f8fafc"
          strokeWidth="4.5"
          fill="none"
          strokeLinecap="round"
          opacity="0.72"
        />
        <rect x="104" y="216" width="32" height="32" rx="4" fill="#713f12" />
        <path d="M90,98 Q120,116 150,98" stroke={gold} strokeWidth="2.5" fill="none" opacity="0.9" />
        <path d="M72,146 Q120,170 168,146" stroke={gold} strokeWidth="2.5" fill="none" opacity="0.9" />
        <path d="M56,196 Q120,224 184,196" stroke={gold} strokeWidth="2.5" fill="none" opacity="0.9" />
        {[
          { cx: 108, cy: 84, c: accent, d: "0s" },
          { cx: 134, cy: 96, c: gold, d: "0.4s" },
          { cx: 92, cy: 134, c: "#38bdf8", d: "0.8s" },
          { cx: 120, cy: 126, c: accent, d: "0.2s" },
          { cx: 148, cy: 140, c: gold, d: "1.1s" },
          { cx: 76, cy: 186, c: gold, d: "0.5s" },
          { cx: 104, cy: 178, c: accent, d: "0.9s" },
          { cx: 138, cy: 186, c: "#38bdf8", d: "0.3s" },
          { cx: 164, cy: 192, c: accent, d: "1.3s" },
          { cx: 120, cy: 204, c: gold, d: "0.7s" },
        ].map((l, idx) => (
          <circle
            key={idx}
            cx={l.cx}
            cy={l.cy}
            r="5.5"
            fill={l.c}
            className="animate-twinkle"
            style={{ animationDelay: l.d, transformOrigin: `${l.cx}px ${l.cy}px` }}
          />
        ))}
        <rect x="62" y="224" width="30" height="24" rx="4" fill={accent} />
        <rect x="74" y="224" width="6" height="24" fill={gold} />
        <rect x="148" y="220" width="34" height="28" rx="4" fill={gold} />
        <rect x="162" y="220" width="6" height="28" fill={accent} />
      </svg>
    </div>
  );
}

function BirthdayCake({ accent, gold }: { accent: string; gold: string }) {
  return (
    <div className="relative mx-auto flex w-44 justify-center select-none sm:w-48">
      <svg
        viewBox="0 0 200 180"
        className="h-auto w-full drop-shadow-[0_12px_28px_rgba(251,191,36,0.3)]"
      >
        {/* Plate */}
        <ellipse cx="100" cy="154" rx="76" ry="12" fill="rgba(255,255,255,0.22)" />
        {/* Bottom tier */}
        <rect x="38" y="106" width="124" height="46" rx="12" fill={accent} />
        <path
          d="M38,118 Q56,132 72,118 Q88,132 104,118 Q120,132 136,118 Q152,132 162,118 L162,106 L38,106 Z"
          fill="#fdf2f8"
          opacity="0.92"
        />
        {/* Top tier */}
        <rect x="58" y="68" width="84" height="40" rx="10" fill={gold} />
        <path
          d="M58,80 Q72,92 86,80 Q100,92 114,80 Q128,92 142,80 L142,68 L58,68 Z"
          fill="#ffffff"
          opacity="0.92"
        />
        {/* Sprinkles */}
        <circle cx="62" cy="136" r="3" fill={gold} />
        <circle cx="88" cy="142" r="3" fill="#38bdf8" />
        <circle cx="118" cy="138" r="3" fill="#fef08a" />
        <circle cx="142" cy="142" r="3" fill="#ffffff" />
        {/* Candles */}
        {[78, 100, 122].map((cx, i) => (
          <g key={cx}>
            <rect x={cx - 4} y="38" width="8" height="30" rx="3" fill={i === 1 ? "#38bdf8" : "#fb7185"} />
            <ellipse
              cx={cx}
              cy="28"
              rx="5"
              ry="9"
              fill="#fde047"
              className="animate-flame"
              style={{ animationDelay: `${i * 0.25}s`, transformOrigin: `${cx}px 36px` }}
            />
            <circle cx={cx} cy="30" r="2.5" fill="#fff7ed" />
          </g>
        ))}
      </svg>
    </div>
  );
}

function TetLanterns({ accent, gold }: { accent: string; gold: string }) {
  return (
    <div className="pointer-events-none flex justify-between px-4 select-none sm:px-10">
      {[0, 1].map((i) => (
        <div
          key={i}
          className="animate-swing flex flex-col items-center"
          style={{ animationDelay: `${i * 0.7}s` }}
        >
          <div className="h-7 w-0.5" style={{ backgroundColor: gold }} />
          <div
            className="relative flex h-16 w-12 items-center justify-center rounded-full border-2 shadow-[0_0_25px_rgba(255,209,102,0.5)]"
            style={{ backgroundColor: accent, borderColor: gold }}
          >
            <span className="text-lg font-bold" style={{ color: gold }}>
              {i === 0 ? "福" : "祿"}
            </span>
          </div>
          <div className="h-5 w-1 rounded-b-full" style={{ backgroundColor: gold }} />
        </div>
      ))}
    </div>
  );
}

export default function GreetingCardView(props: GreetingCardViewProps) {
  const {
    campaignTitle,
    campaignSubtitle,
    occasion,
    primaryColor,
    secondaryColor,
    bgColor,
    bgImageUrl,
    musicUrl,
    effects,
    recipientName,
    salutation,
    senderName,
    wish,
    note,
    photoUrl,
    customHtml,
  } = props;

  const [opened, setOpened] = useState(false);
  const [burstKey, setBurstKey] = useState(0);
  const [muted, setMuted] = useState(false);
  const [lixiOpened, setLixiOpened] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    if (!opened || !musicUrl || !audioRef.current) return;
    audioRef.current.muted = muted;
    if (!muted) {
      audioRef.current.play().catch(() => {});
    }
  }, [opened, muted, musicUrl]);

  const tryStartMusic = () => {
    if (musicUrl && audioRef.current && !muted) {
      audioRef.current.play().catch(() => {});
    }
  };

  const handleOpenComplete = () => {
    setOpened(true);
    setBurstKey((k) => k + 1);
    tryStartMusic();
  };

  const toggleMusic = () => {
    const nextMuted = !muted;
    setMuted(nextMuted);
    if (audioRef.current) {
      audioRef.current.muted = nextMuted;
      if (!nextMuted) {
        audioRef.current.play().catch(() => {});
      }
    }
  };

  // Custom HTML/ZIP template rendered inside an isolated sandboxed iframe
  if (customHtml) {
    return (
      <div
        className="relative h-screen w-screen overflow-hidden"
        style={{
          backgroundColor: bgColor,
          backgroundImage: `radial-gradient(circle at top, ${primaryColor}55, ${bgColor} 72%)`,
        }}
        onClickCapture={() => {
          if (!opened) tryStartMusic();
        }}
      >
        {musicUrl && <audio ref={audioRef} src={musicUrl} loop preload="none" />}
        {!opened ? (
          <EnvelopeOpener
            campaignTitle={campaignTitle}
            occasion={occasion}
            primaryColor={primaryColor}
            secondaryColor={secondaryColor}
            recipientName={recipientName}
            salutation={salutation}
            senderName={senderName}
            onOpenComplete={handleOpenComplete}
          />
        ) : (
          <>
            <iframe
              title={`Thiệp gửi ${recipientName}`}
              srcDoc={customHtml}
              sandbox="allow-scripts"
              className="h-full w-full border-0"
            />
            <div className="fixed bottom-4 right-4 z-30 flex items-center gap-2">
              {musicUrl && (
                <button
                  type="button"
                  onClick={toggleMusic}
                  className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-white/20 bg-slate-900/75 text-white backdrop-blur-md transition hover:bg-slate-800"
                  aria-label={muted ? "Bật nhạc" : "Tắt nhạc"}
                >
                  {muted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
                </button>
              )}
              <button
                type="button"
                onClick={() => setOpened(false)}
                className="flex h-10 cursor-pointer items-center gap-1.5 rounded-full border border-white/20 bg-slate-900/75 px-3.5 text-xs font-medium text-white backdrop-blur-md transition hover:bg-slate-800"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Xem lại phong bì
              </button>
            </div>
          </>
        )}
      </div>
    );
  }

  return (
    <div
      className="relative min-h-screen w-full overflow-x-hidden text-white"
      style={{
        backgroundColor: bgColor,
        backgroundImage: bgImageUrl
          ? `linear-gradient(to bottom, rgba(0,0,0,0.42), rgba(0,0,0,0.72)), url("${bgImageUrl}")`
          : `radial-gradient(circle at 50% 15%, ${primaryColor}58 0%, ${bgColor} 68%)`,
        backgroundSize: "cover",
        backgroundPosition: "center",
      }}
      onClickCapture={() => {
        if (!opened) tryStartMusic();
      }}
    >
      <EffectsCanvas effects={effects} burstKey={burstKey} />
      {musicUrl && <audio ref={audioRef} src={musicUrl} loop preload="none" />}

      {/* Top right floating controls */}
      {opened && (
        <div className="fixed right-4 top-4 z-30 flex items-center gap-2">
          {(effects.confetti || effects.fireworks) && (
            <button
              type="button"
              onClick={() => setBurstKey((k) => k + 1)}
              className="flex h-10 cursor-pointer items-center gap-1.5 rounded-full border border-white/20 bg-black/35 px-3 text-xs font-medium text-white backdrop-blur-md transition hover:bg-black/55"
              title="Bắn thêm hiệu ứng"
            >
              <Sparkles className="h-3.5 w-3.5" style={{ color: secondaryColor }} />
              <span className="hidden sm:inline">Hiệu ứng</span>
            </button>
          )}
          {musicUrl && (
            <button
              type="button"
              onClick={toggleMusic}
              className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-white/20 bg-black/35 text-white backdrop-blur-md transition hover:bg-black/55"
              aria-label={muted ? "Bật nhạc nền" : "Tắt nhạc nền"}
            >
              {muted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
            </button>
          )}
          <button
            type="button"
            onClick={() => {
              setOpened(false);
              setLixiOpened(false);
            }}
            className="flex h-10 cursor-pointer items-center gap-1.5 rounded-full border border-white/20 bg-black/35 px-3.5 text-xs font-medium text-white backdrop-blur-md transition hover:bg-black/55"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Xem lại phong bì</span>
          </button>
        </div>
      )}

      {!opened ? (
        <EnvelopeOpener
          campaignTitle={campaignTitle}
          occasion={occasion}
          primaryColor={primaryColor}
          secondaryColor={secondaryColor}
          recipientName={recipientName}
          salutation={salutation}
          senderName={senderName}
          onOpenComplete={handleOpenComplete}
        />
      ) : (
        /* Opened Card Content */
        <main className="animate-fade-in-up relative z-20 mx-auto flex min-h-screen max-w-2xl flex-col items-center justify-center px-4 py-14 sm:px-6">
          {occasion === "tet" && (
            <div className="mb-1 w-full">
              <TetLanterns accent={primaryColor} gold={secondaryColor} />
            </div>
          )}

          <div
            className="relative w-full overflow-hidden rounded-[2rem] border bg-slate-950/65 p-6 text-center shadow-[0_24px_70px_rgba(0,0,0,0.52)] backdrop-blur-md sm:p-10"
            style={{ borderColor: `${secondaryColor}55` }}
          >
            {/* Inner decorative corner frame */}
            <div
              className="pointer-events-none absolute inset-3 rounded-[1.5rem] border opacity-30"
              style={{ borderColor: secondaryColor }}
            />

            {/* Accent top bar */}
            <div
              className="relative mx-auto mb-6 h-1.5 w-20 rounded-full"
              style={{ backgroundColor: secondaryColor }}
            />

            {occasion === "noel" && (
              <div className="mb-4">
                <ChristmasTree accent={primaryColor} gold={secondaryColor} />
              </div>
            )}

            {occasion === "birthday" && (
              <div className="mb-3">
                <BirthdayCake accent={primaryColor} gold={secondaryColor} />
              </div>
            )}

            <p className="relative text-xs font-semibold uppercase tracking-[0.24em] text-white/75">
              {campaignTitle}
            </p>
            {campaignSubtitle && (
              <p className="relative mt-1 text-sm text-white/65">{campaignSubtitle}</p>
            )}

            <p
              className="relative mt-6 text-sm uppercase tracking-[0.22em]"
              style={{ color: secondaryColor }}
            >
              {salutation}
            </p>
            <h1
              className="relative mt-1 text-4xl font-bold text-white sm:text-5xl"
              style={{ fontFamily: "var(--font-script), cursive" }}
            >
              {recipientName}
            </h1>

            {photoUrl && (
              <div className="relative mx-auto mt-6 w-40 rotate-[-1.5deg] rounded-2xl border border-white/20 bg-white p-2 pb-4 shadow-2xl transition hover:rotate-0 sm:w-44">
                <div className="aspect-square w-full overflow-hidden rounded-xl bg-slate-200">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={photoUrl}
                    alt={recipientName}
                    className="h-full w-full object-cover"
                  />
                </div>
                <p
                  className="mt-2 truncate text-center text-sm font-bold text-slate-800"
                  style={{ fontFamily: "var(--font-script), cursive" }}
                >
                  {recipientName}
                </p>
              </div>
            )}

            {occasion === "tet" && !lixiOpened ? (
              <div className="relative mt-8">
                <button
                  type="button"
                  onClick={() => {
                    setLixiOpened(true);
                    setBurstKey((k) => k + 1);
                  }}
                  className="mx-auto flex cursor-pointer flex-col items-center gap-3 rounded-3xl border-2 px-10 py-7 shadow-2xl transition hover:scale-105 active:scale-95"
                  style={{
                    background: `linear-gradient(155deg, ${primaryColor}, #7f1d1d)`,
                    borderColor: secondaryColor,
                  }}
                >
                  <span className="animate-float-slow text-6xl">🧧</span>
                  <span className="text-sm font-semibold" style={{ color: secondaryColor }}>
                    Bấm mở bao lì xì &amp; lời chúc
                  </span>
                </button>
              </div>
            ) : (
              <div className="animate-fade-in-up relative mt-7 space-y-5">
                <div
                  className="rounded-2xl border bg-white/[0.06] px-6 py-6 text-base leading-relaxed whitespace-pre-line text-slate-100 shadow-inner sm:text-lg"
                  style={{ borderColor: `${secondaryColor}33` }}
                >
                  {wish}
                </div>

                {note && <p className="text-sm italic text-white/75">{note}</p>}

                {senderName && (
                  <div className="pt-2">
                    <p className="text-[11px] uppercase tracking-[0.22em] text-white/60">
                      Người gửi
                    </p>
                    <p
                      className="mt-1 text-2xl font-bold sm:text-3xl"
                      style={{ fontFamily: "var(--font-script), cursive", color: secondaryColor }}
                    >
                      {senderName}
                    </p>
                  </div>
                )}
              </div>
            )}
          </div>
        </main>
      )}
    </div>
  );
}
