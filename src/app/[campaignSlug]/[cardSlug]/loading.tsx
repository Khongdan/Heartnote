import { Mail } from "lucide-react";

export default function CardLoading() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-[#020617] px-6 text-center text-slate-100">
      <div className="relative flex h-20 w-20 items-center justify-center">
        <div className="absolute inset-0 animate-ping rounded-full bg-amber-400/20 motion-reduce:hidden" />
        <div className="flex h-16 w-16 items-center justify-center rounded-2xl border border-amber-400/40 bg-[#0e1223] text-amber-300 shadow-xl">
          <Mail className="h-7 w-7" aria-hidden="true" />
        </div>
      </div>
      <p className="mt-5 text-sm font-medium tracking-wide text-amber-200">
        Đang mở bức thư của bạn...
      </p>
      <p className="mt-1 text-xs text-slate-400">Chờ một chút xíu nhé</p>
    </div>
  );
}
