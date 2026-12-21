import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Heartnote — Gửi lời chúc ý nghĩa",
  description:
    "Nền tảng tạo và gửi thiệp chúc mừng điện tử kèm hiệu ứng Noel, Tết, Sinh nhật và mẫu HTML/ZIP tùy chỉnh.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="vi"
      style={
        {
          "--font-sans": '"Be Vietnam Pro"',
          "--font-script": '"Dancing Script"',
        } as React.CSSProperties
      }
    >
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Be+Vietnam+Pro:wght@300;400;500;600;700&family=Dancing+Script:wght@600;700&display=swap"
        />
      </head>
      <body className="font-sans bg-[#020617] text-slate-100 antialiased">
        {children}
      </body>
    </html>
  );
}
