import path from "path";

export interface TemplateCardData {
  recipientName: string;
  senderName: string;
  salutation: string;
  wish: string;
  note: string;
  photoUrl: string;
  musicUrl: string;
  campaignTitle?: string;
}

export function escapeHtml(input: string): string {
  return input
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

export function sanitizeUrl(url: string): string {
  const trimmed = url.trim();
  if (!trimmed) return "";
  if (trimmed.startsWith("/") && !trimmed.startsWith("//")) return trimmed;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === "http:" || parsed.protocol === "https:") {
      return parsed.toString();
    }
    return "";
  } catch {
    return "";
  }
}

export function renderCustomTemplateHtml(
  htmlTemplate: string,
  data: TemplateCardData,
  assetBaseUrl?: string
): string {
  let html = htmlTemplate;

  // Rewrite relative asset references when the template came from a .zip bundle
  if (assetBaseUrl) {
    const baseTag = `<base href="${escapeHtml(assetBaseUrl)}">`;
    if (/<head[^>]*>/i.test(html)) {
      html = html.replace(/<head[^>]*>/i, (match) => `${match}\n${baseTag}`);
    } else {
      html = `${baseTag}\n${html}`;
    }
  }

  const replacements: Record<string, string> = {
    recipientName: escapeHtml(data.recipientName),
    senderName: escapeHtml(data.senderName),
    salutation: escapeHtml(data.salutation),
    wish: escapeHtml(data.wish).replace(/\r?\n/g, "<br/>"),
    note: escapeHtml(data.note).replace(/\r?\n/g, "<br/>"),
    photoUrl: escapeHtml(sanitizeUrl(data.photoUrl)),
    musicUrl: escapeHtml(sanitizeUrl(data.musicUrl)),
    campaignTitle: escapeHtml(data.campaignTitle || ""),
  };

  html = html.replace(/\{\{\s*([a-zA-Z0-9_]+)\s*\}\}/g, (full, key: string) => {
    if (key in replacements) return replacements[key];
    return full;
  });

  // Also inject a read-only JSON payload so advanced custom JS templates can access raw escaped strings
  const safeJson = JSON.stringify({
    recipientName: data.recipientName,
    senderName: data.senderName,
    salutation: data.salutation,
    wish: data.wish,
    note: data.note,
    photoUrl: sanitizeUrl(data.photoUrl),
    musicUrl: sanitizeUrl(data.musicUrl),
    campaignTitle: data.campaignTitle || "",
  }).replace(/</g, "\\u003c");

  const dataScript = `<script>window.__CARD_DATA__ = ${safeJson};</script>`;
  if (/<head[^>]*>/i.test(html)) {
    html = html.replace(/<head[^>]*>/i, (match) => `${match}\n${dataScript}`);
  } else {
    html = `${dataScript}\n${html}`;
  }

  return html;
}

export function isSafeRelativeZipPath(entryPath: string): boolean {
  const normalized = path.posix.normalize(entryPath.replace(/\\/g, "/"));
  if (!normalized || normalized === "." || normalized === "..") return false;
  if (normalized.startsWith("/") || normalized.startsWith("..") || normalized.includes("../")) {
    return false;
  }
  if (/^[a-zA-Z]:/.test(normalized)) return false;
  return true;
}

export const STARTER_CUSTOM_HTML = `<!DOCTYPE html>
<html lang="vi">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Thiệp gửi {{recipientName}}</title>
  <style>
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body {
      min-height: 100vh;
      display: flex;
      align-items: center;
      justify-content: center;
      font-family: system-ui, -apple-system, "Segoe UI", sans-serif;
      background: radial-gradient(circle at top, #312e81, #0f172a 70%);
      color: #f8fafc;
      padding: 24px;
      overflow: hidden;
    }
    .card {
      position: relative;
      z-index: 2;
      max-width: 560px;
      width: 100%;
      background: rgba(255, 255, 255, 0.08);
      border: 1px solid rgba(255, 255, 255, 0.2);
      backdrop-filter: blur(12px);
      border-radius: 24px;
      padding: 36px 28px;
      text-align: center;
      box-shadow: 0 25px 60px rgba(0, 0, 0, 0.45);
    }
    .salutation {
      font-size: 14px;
      letter-spacing: 0.12em;
      text-transform: uppercase;
      color: #fcd34d;
      margin-bottom: 8px;
    }
    h1 {
      font-size: clamp(28px, 5vw, 40px);
      margin-bottom: 18px;
      color: #fff;
    }
    .photo {
      width: 120px;
      height: 120px;
      object-fit: cover;
      border-radius: 50%;
      border: 3px solid #fcd34d;
      margin: 0 auto 18px;
      display: block;
    }
    .wish {
      font-size: 17px;
      line-height: 1.75;
      color: #e2e8f0;
      margin-bottom: 20px;
    }
    .note {
      font-size: 14px;
      color: #cbd5e1;
      font-style: italic;
      margin-bottom: 18px;
    }
    .sender {
      font-weight: 600;
      color: #fde68a;
    }
    .sparkle {
      position: fixed;
      width: 6px;
      height: 6px;
      border-radius: 50%;
      background: rgba(253, 224, 71, 0.8);
      animation: float 6s linear infinite;
      pointer-events: none;
    }
    @keyframes float {
      from { transform: translateY(105vh) scale(0.5); opacity: 0; }
      20% { opacity: 1; }
      to { transform: translateY(-10vh) scale(1.1); opacity: 0; }
    }
  </style>
</head>
<body>
  <div class="card">
    <div class="salutation">{{salutation}}</div>
    <h1>{{recipientName}}</h1>
    <img id="photo" class="photo" src="{{photoUrl}}" alt="{{recipientName}}" />
    <div class="wish">{{wish}}</div>
    <div id="note" class="note">{{note}}</div>
    <div class="sender">— {{senderName}}</div>
  </div>
  <script>
    const d = window.__CARD_DATA__ || {};
    if (!d.photoUrl) document.getElementById('photo').style.display = 'none';
    if (!d.note) document.getElementById('note').style.display = 'none';
    for (let i = 0; i < 28; i++) {
      const s = document.createElement('div');
      s.className = 'sparkle';
      s.style.left = Math.random() * 100 + 'vw';
      s.style.animationDelay = Math.random() * 6 + 's';
      s.style.animationDuration = (4 + Math.random() * 5) + 's';
      document.body.appendChild(s);
    }
  </script>
</body>
</html>
`;
