"use client";

import { useState } from "react";
import { ArrowRight, Eye, EyeOff, Lock } from "lucide-react";

interface Props {
  cardId: string;
  recipientName: string;
  campaignTitle: string;
  primaryColor: string;
  secondaryColor: string;
  bgColor: string;
}

export default function PinGate({
  cardId,
  recipientName,
  campaignTitle,
  primaryColor,
  secondaryColor,
  bgColor,
}: Props) {
  const [pin, setPin] = useState("");
  const [showPin, setShowPin] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    if (!pin.trim()) {
      setError("Vui lòng nhập mật khẩu hoặc mã PIN.");
      return;
    }
    setLoading(true);
    try {
      const res = await fetch(`/api/cards/${cardId}/unlock`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ pin }),
      });
      const data = (await res.json()) as { ok?: boolean; error?: string };
      if (!res.ok || !data.ok) {
        setError(data.error || "Mật khẩu chưa đúng, thử lại nhé.");
        return;
      }
      window.location.reload();
    } catch {
      setError("Không kết nối được máy chủ, vui lòng thử lại.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="flex min-h-screen items-center justify-center px-5 py-12 text-white"
      style={{
        backgroundColor: bgColor,
        backgroundImage: `radial-gradient(circle at top, ${primaryColor}5a, ${bgColor} 72%)`,
      }}
    >
      <div
        className="relative w-full max-w-md overflow-hidden rounded-[2rem] border bg-slate-950/65 p-8 text-center shadow-[0_32px_90px_rgba(0,0,0,0.6)] backdrop-blur-xl"
        style={{ borderColor: `${secondaryColor}55` }}
      >
        <div
          className="pointer-events-none absolute inset-3 rounded-[1.5rem] border opacity-25"
          style={{ borderColor: secondaryColor }}
        />

        <div
          className="relative mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-2xl shadow-lg"
          style={{
            backgroundColor: `${secondaryColor}22`,
            border: `1px solid ${secondaryColor}66`,
          }}
        >
          <Lock className="h-8 w-8" style={{ color: secondaryColor }} />
        </div>

        <p className="relative text-xs font-medium uppercase tracking-[0.22em] text-white/70">
          {campaignTitle}
        </p>
        <p className="relative mt-4 text-xs uppercase tracking-[0.2em] text-white/60">
          Thiệp riêng tư dành cho
        </p>
        <h1
          className="relative mt-1 text-3xl font-bold sm:text-4xl"
          style={{ fontFamily: "var(--font-script), cursive", color: secondaryColor }}
        >
          {recipientName}
        </h1>
        <p className="relative mt-3 text-sm leading-relaxed text-white/70">
          Bức thư này có mật khẩu bảo vệ. Nhập mã PIN / mật khẩu người gửi đã đưa cho bạn nhé.
        </p>

        <form onSubmit={handleSubmit} className="relative mt-6 space-y-4">
          <div className="relative">
            <input
              type={showPin ? "text" : "password"}
              value={pin}
              onChange={(e) => setPin(e.target.value)}
              placeholder="Nhập mật khẩu / mã PIN..."
              className="w-full rounded-xl border border-white/20 bg-white/10 px-4 py-3 pr-11 text-center text-base tracking-widest text-white placeholder:tracking-normal placeholder:text-white/40 focus:border-amber-400 focus:outline-none"
              autoFocus
            />
            <button
              type="button"
              onClick={() => setShowPin((v) => !v)}
              className="absolute right-3 top-1/2 -translate-y-1/2 cursor-pointer text-white/60 transition hover:text-white"
              aria-label={showPin ? "Ẩn mã PIN" : "Hiện mã PIN"}
            >
              {showPin ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          </div>

          {error && (
            <p className="rounded-xl border border-rose-400/30 bg-rose-500/15 px-3 py-2 text-sm text-rose-200">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl px-5 py-3 text-sm font-semibold text-slate-950 shadow-lg transition hover:brightness-105 disabled:opacity-60"
            style={{ backgroundColor: secondaryColor }}
          >
            {loading ? "Đang kiểm tra..." : "Mở khóa thiệp"}
            <ArrowRight className="h-4 w-4" />
          </button>
        </form>
      </div>
    </div>
  );
}
