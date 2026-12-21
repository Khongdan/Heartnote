import Link from "next/link";
import { Clock, Home } from "lucide-react";

interface ExpiredCardViewProps {
  campaignTitle: string;
  expiredAt: Date;
  primaryColor: string;
  secondaryColor: string;
  bgColor: string;
}

export default function ExpiredCardView({
  campaignTitle,
  expiredAt,
  primaryColor,
  secondaryColor,
  bgColor,
}: ExpiredCardViewProps) {
  const formatted = expiredAt.toLocaleString("vi-VN", {
    hour: "2-digit",
    minute: "2-digit",
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  });

  return (
    <div
      className="flex min-h-screen items-center justify-center px-5 py-12 text-white"
      style={{
        backgroundColor: bgColor,
        backgroundImage: `radial-gradient(circle at top, ${primaryColor}45, ${bgColor} 72%)`,
      }}
    >
      <div
        className="relative w-full max-w-md overflow-hidden rounded-[2rem] border bg-slate-950/70 p-8 text-center shadow-2xl backdrop-blur-md"
        style={{ borderColor: `${secondaryColor}44` }}
      >
        <div
          className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-2xl border"
          style={{
            backgroundColor: `${secondaryColor}1f`,
            borderColor: `${secondaryColor}55`,
          }}
        >
          <Clock className="h-8 w-8" style={{ color: secondaryColor }} />
        </div>

        <p className="text-xs font-medium uppercase tracking-[0.22em] text-white/65">
          {campaignTitle}
        </p>
        <h1 className="mt-2 text-2xl font-bold text-white">Đường dẫn đã hết hạn</h1>
        <p className="mt-3 text-sm leading-relaxed text-white/70">
          Liên kết thiệp của sự kiện này đã kết thúc vào lúc{" "}
          <strong className="text-white">{formatted}</strong> và không còn mở được nội dung.
        </p>
        <p className="mt-2 text-xs text-white/50">
          Vì lý do bảo mật &amp; tránh nhầm lẫn, đường dẫn này sẽ không bao giờ được tái sử dụng cho sự kiện khác.
        </p>

        <Link
          href="/"
          className="mt-6 inline-flex items-center justify-center gap-2 rounded-xl border border-white/15 bg-white/10 px-5 py-2.5 text-sm font-medium text-white transition hover:bg-white/20"
        >
          <Home className="h-4 w-4" />
          Về trang chủ
        </Link>
      </div>
    </div>
  );
}
