import crypto from "crypto";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

const PINK_ENVELOPE_HTML = `<!DOCTYPE html>
<html lang="vi">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Thư gửi {{recipientName}}</title>
  <style>
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body {
      min-height: 100vh;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      padding: 24px 16px;
      font-family: system-ui, -apple-system, "Segoe UI", sans-serif;
      background: radial-gradient(circle at top, #ffe4ec, #fbcfe8 60%, #f9a8d4 100%);
      color: #4a154b;
      overflow-x: hidden;
    }
    .scene {
      position: relative;
      display: flex;
      flex-direction: column;
      align-items: center;
      margin-top: 90px;
    }
    .envelope-wrap {
      position: relative;
      width: 320px;
      height: 210px;
      cursor: pointer;
      perspective: 900px;
      transition: transform 0.3s ease;
    }
    .envelope-wrap:hover { transform: translateY(-4px); }
    .env-back {
      position: absolute;
      inset: 0;
      background: #e11d48;
      border-radius: 12px;
      box-shadow: 0 24px 50px rgba(136, 19, 55, 0.28);
    }
    .letter {
      position: absolute;
      left: 14px;
      right: 14px;
      bottom: 12px;
      height: 186px;
      background: linear-gradient(180deg, #ffffff 0%, #fff1f5 100%);
      border: 1px solid #fecdd3;
      border-radius: 10px;
      padding: 18px 18px 16px;
      z-index: 2;
      box-shadow: 0 8px 24px rgba(0, 0, 0, 0.12);
      transition: transform 0.65s cubic-bezier(0.22, 1, 0.36, 1), height 0.65s ease;
      overflow-y: auto;
      display: flex;
      flex-direction: column;
      justify-content: flex-start;
    }
    .envelope-wrap.open .letter {
      transform: translateY(-150px);
      height: 270px;
      z-index: 5;
      box-shadow: 0 20px 44px rgba(136, 19, 55, 0.22);
    }
    .salutation {
      font-size: 11px;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 0.16em;
      color: #be123c;
    }
    .recipient {
      font-size: 20px;
      font-weight: 800;
      color: #881337;
      margin: 4px 0 10px;
    }
    .wish {
      font-size: 14px;
      line-height: 1.65;
      color: #4c0519;
      white-space: pre-line;
    }
    .note {
      margin-top: 10px;
      font-size: 12px;
      font-style: italic;
      color: #9f1239;
    }
    .sender {
      margin-top: 12px;
      font-size: 13px;
      font-weight: 700;
      color: #be123c;
      text-align: right;
    }
    .photo {
      width: 72px;
      height: 72px;
      object-fit: cover;
      border-radius: 50%;
      border: 2px solid #fda4af;
      margin: 0 auto 8px;
      display: block;
    }
    .pocket {
      position: absolute;
      inset: 0;
      z-index: 3;
      pointer-events: none;
      border-radius: 12px;
      overflow: hidden;
    }
    .pocket::before {
      content: "";
      position: absolute;
      inset: 0;
      background: linear-gradient(145deg, #f43f5e, #e11d48);
      clip-path: polygon(0 0, 50% 54%, 0 100%);
    }
    .pocket::after {
      content: "";
      position: absolute;
      inset: 0;
      background: linear-gradient(215deg, #fb7185, #e11d48);
      clip-path: polygon(100% 0, 100% 100%, 50% 54%);
    }
    .pocket-bottom {
      position: absolute;
      inset: 0;
      z-index: 4;
      pointer-events: none;
      background: linear-gradient(180deg, #f43f5e, #be123c);
      clip-path: polygon(0 100%, 50% 48%, 100% 100%);
      border-radius: 0 0 12px 12px;
    }
    .flap {
      position: absolute;
      inset: 0 0 auto 0;
      height: 58%;
      z-index: 6;
      background: linear-gradient(180deg, #fb7185, #e11d48);
      clip-path: polygon(0 0, 100% 0, 50% 100%);
      transform-origin: top center;
      transition: transform 0.5s cubic-bezier(0.4, 0, 0.2, 1), z-index 0.5s;
      border-radius: 12px 12px 0 0;
    }
    .envelope-wrap.open .flap {
      transform: rotateX(175deg);
      z-index: 1;
    }
    .seal {
      position: absolute;
      top: 52%;
      left: 50%;
      transform: translate(-50%, -50%);
      width: 48px;
      height: 48px;
      border-radius: 50%;
      z-index: 7;
      background: radial-gradient(circle at 30% 30%, #fef08a, #f59e0b 65%, #b45309);
      border: 2px solid rgba(255,255,255,0.85);
      box-shadow: 0 6px 16px rgba(136, 19, 55, 0.35);
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 20px;
      transition: opacity 0.25s ease, transform 0.25s ease;
    }
    .envelope-wrap.open .seal {
      opacity: 0;
      transform: translate(-50%, -50%) scale(0.7);
      pointer-events: none;
    }
    .hint {
      margin-top: 28px;
      padding: 9px 20px;
      border-radius: 999px;
      border: 1px solid rgba(190, 18, 60, 0.25);
      background: rgba(255, 255, 255, 0.72);
      color: #9f1239;
      font-size: 13px;
      font-weight: 600;
      cursor: pointer;
      backdrop-filter: blur(6px);
      transition: background 0.2s;
    }
    .hint:hover { background: rgba(255, 255, 255, 0.95); }
    @media (min-width: 480px) {
      .envelope-wrap { width: 380px; height: 245px; }
      .envelope-wrap.open .letter { transform: translateY(-165px); height: 300px; }
    }
  </style>
</head>
<body>
  <div class="scene">
    <div id="env" class="envelope-wrap" role="button" tabindex="0" aria-label="Mở hoặc đóng phong bì">
      <div class="env-back"></div>
      <div class="letter">
        <img id="photo" class="photo" src="{{photoUrl}}" alt="{{recipientName}}" />
        <div class="salutation">{{salutation}}</div>
        <div class="recipient">{{recipientName}}</div>
        <div class="wish">{{wish}}</div>
        <div id="note" class="note">{{note}}</div>
        <div id="sender" class="sender">— {{senderName}}</div>
      </div>
      <div class="pocket"></div>
      <div class="pocket-bottom"></div>
      <div class="flap"></div>
      <div class="seal">❤</div>
    </div>
    <button id="toggleBtn" type="button" class="hint">Chạm vào phong bì để rút lá thư ra</button>
  </div>
  <script>
    const d = window.__CARD_DATA__ || {};
    if (!d.photoUrl) document.getElementById('photo').style.display = 'none';
    if (!d.note) document.getElementById('note').style.display = 'none';
    if (!d.senderName) document.getElementById('sender').style.display = 'none';

    const env = document.getElementById('env');
    const btn = document.getElementById('toggleBtn');
    const toggle = () => {
      const open = env.classList.toggle('open');
      btn.textContent = open ? 'Đóng phong bì lại' : 'Chạm vào phong bì để rút lá thư ra';
    };
    env.addEventListener('click', toggle);
    env.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); toggle(); }
    });
    btn.addEventListener('click', toggle);
  </script>
</body>
</html>`;

const KRAFT_ENVELOPE_HTML = `<!DOCTYPE html>
<html lang="vi">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Thư gửi {{recipientName}}</title>
  <style>
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body {
      min-height: 100vh;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      padding: 28px 16px;
      font-family: Georgia, "Times New Roman", serif;
      background:
        radial-gradient(circle at 25% 15%, rgba(245, 208, 138, 0.14), transparent 50%),
        linear-gradient(155deg, #2b1f16, #1a120c 60%, #120c08);
      color: #2f1f14;
      overflow-x: hidden;
    }
    .scene {
      display: flex;
      flex-direction: column;
      align-items: center;
      margin-top: 86px;
    }
    .envelope-wrap {
      position: relative;
      width: 324px;
      height: 214px;
      cursor: pointer;
      perspective: 1000px;
      transition: transform 0.3s ease;
    }
    .envelope-wrap:hover { transform: translateY(-4px); }
    .env-back {
      position: absolute;
      inset: 0;
      border-radius: 6px;
      background: linear-gradient(160deg, #b88b58, #91673c);
      box-shadow: 0 28px 64px rgba(0, 0, 0, 0.58);
      border: 1px solid #754e28;
    }
    /* Inner parchment paper */
    .letter {
      position: absolute;
      left: 14px;
      right: 14px;
      bottom: 12px;
      height: 186px;
      padding: 20px 20px 18px;
      z-index: 2;
      border-radius: 4px;
      border: 1px solid #cbb084;
      background:
        linear-gradient(180deg, #fdf6e3 0%, #f3e4c3 100%);
      background-image:
        repeating-linear-gradient(to bottom, transparent, transparent 26px, rgba(139, 94, 52, 0.14) 27px),
        linear-gradient(180deg, #fdf6e3 0%, #f3e4c3 100%);
      box-shadow: 0 8px 20px rgba(0, 0, 0, 0.22);
      transition: transform 0.65s cubic-bezier(0.22, 1, 0.36, 1), height 0.65s ease;
      overflow-y: auto;
    }
    .envelope-wrap.open .letter {
      transform: translateY(-155px);
      height: 280px;
      z-index: 5;
      box-shadow: 0 22px 48px rgba(0, 0, 0, 0.38);
    }
    .badge {
      display: inline-block;
      font-family: system-ui, sans-serif;
      font-size: 9px;
      font-weight: 700;
      letter-spacing: 0.2em;
      text-transform: uppercase;
      color: #8c1d18;
      border: 1px solid rgba(140, 29, 24, 0.55);
      padding: 2px 7px;
      margin-bottom: 8px;
    }
    .recipient {
      font-size: 20px;
      font-weight: 700;
      color: #2c1a0e;
      margin-bottom: 10px;
    }
    .wish {
      font-size: 14px;
      line-height: 1.85;
      color: #3d2817;
      white-space: pre-line;
    }
    .note {
      margin-top: 10px;
      font-size: 12px;
      font-style: italic;
      color: #6b492c;
    }
    .sender {
      margin-top: 14px;
      text-align: right;
      font-size: 14px;
      font-style: italic;
      font-weight: 700;
      color: #7c2d12;
    }
    .pocket {
      position: absolute;
      inset: 0;
      z-index: 3;
      pointer-events: none;
      border-radius: 6px;
      overflow: hidden;
    }
    .pocket::before {
      content: "";
      position: absolute;
      inset: 0;
      background: linear-gradient(145deg, #c69a68, #a67847);
      clip-path: polygon(0 0, 50% 54%, 0 100%);
    }
    .pocket::after {
      content: "";
      position: absolute;
      inset: 0;
      background: linear-gradient(215deg, #d1a774, #a67847);
      clip-path: polygon(100% 0, 100% 100%, 50% 54%);
    }
    .pocket-bottom {
      position: absolute;
      inset: 0;
      z-index: 4;
      pointer-events: none;
      background: linear-gradient(180deg, #b88b58, #8c6239);
      clip-path: polygon(0 100%, 50% 48%, 100% 100%);
      border-radius: 0 0 6px 6px;
    }
    .flap {
      position: absolute;
      inset: 0 0 auto 0;
      height: 58%;
      z-index: 6;
      background: linear-gradient(180deg, #d1a774, #9e7143);
      clip-path: polygon(0 0, 100% 0, 50% 100%);
      transform-origin: top center;
      transition: transform 0.55s cubic-bezier(0.4, 0, 0.2, 1), z-index 0.55s;
      border-radius: 6px 6px 0 0;
    }
    .envelope-wrap.open .flap {
      transform: rotateX(175deg);
      z-index: 1;
    }
    .seal {
      position: absolute;
      top: 52%;
      left: 50%;
      transform: translate(-50%, -50%);
      width: 52px;
      height: 52px;
      border-radius: 50%;
      z-index: 7;
      background: radial-gradient(circle at 32% 32%, #b91c1c, #7f1d1d 68%, #450a0a);
      border: 2px solid rgba(253, 224, 71, 0.55);
      box-shadow: 0 6px 16px rgba(0, 0, 0, 0.45);
      color: #fde68a;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 20px;
      font-style: italic;
      font-weight: 700;
      transition: opacity 0.25s ease, transform 0.25s ease;
    }
    .envelope-wrap.open .seal {
      opacity: 0;
      transform: translate(-50%, -50%) scale(0.7);
      pointer-events: none;
    }
    .hint {
      margin-top: 28px;
      padding: 9px 22px;
      border-radius: 999px;
      border: 1px solid rgba(253, 224, 71, 0.35);
      background: rgba(255, 248, 230, 0.1);
      color: #fde68a;
      font-family: system-ui, sans-serif;
      font-size: 13px;
      font-weight: 600;
      cursor: pointer;
      transition: background 0.2s;
    }
    .hint:hover { background: rgba(255, 248, 230, 0.2); }
    @media (min-width: 480px) {
      .envelope-wrap { width: 390px; height: 252px; }
      .envelope-wrap.open .letter { transform: translateY(-170px); height: 310px; }
    }
  </style>
</head>
<body>
  <div class="scene">
    <div id="env" class="envelope-wrap" role="button" tabindex="0" aria-label="Mở hoặc đóng phong bì kraft">
      <div class="env-back"></div>
      <div class="letter">
        <div class="badge">{{salutation}}</div>
        <div class="recipient">{{recipientName}}</div>
        <div class="wish">{{wish}}</div>
        <div id="note" class="note">P.S. {{note}}</div>
        <div id="sender" class="sender">— {{senderName}}</div>
      </div>
      <div class="pocket"></div>
      <div class="pocket-bottom"></div>
      <div class="flap"></div>
      <div id="seal" class="seal">❦</div>
    </div>
    <button id="toggleBtn" type="button" class="hint">Phá dấu sáp để rút giấy thư</button>
  </div>
  <script>
    const d = window.__CARD_DATA__ || {};
    if (!d.note) document.getElementById('note').style.display = 'none';
    if (!d.senderName) document.getElementById('sender').style.display = 'none';
    if (d.senderName) {
      const ch = d.senderName.trim().charAt(0).toUpperCase();
      if (ch) document.getElementById('seal').textContent = ch;
    }
    const env = document.getElementById('env');
    const btn = document.getElementById('toggleBtn');
    const toggle = () => {
      const open = env.classList.toggle('open');
      btn.textContent = open ? 'Gấp thư cất vào bao bì' : 'Phá dấu sáp để rút giấy thư';
    };
    env.addEventListener('click', toggle);
    env.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); toggle(); }
    });
    btn.addEventListener('click', toggle);
  </script>
</body>
</html>`;

async function main() {
  const pinkTpl = await prisma.customTemplate.upsert({
    where: { slug: "phong-bi-hong-tinh-yeu" },
    update: { htmlContent: PINK_ENVELOPE_HTML },
    create: {
      name: "Phong bì hồng mở thư tình",
      slug: "phong-bi-hong-tinh-yeu",
      description:
        "Bao bì hồng pastel có nắp gập, dấu sáp trái tim; chạm vào là giấy thư trắng bên trong trượt mượt ra ngoài (cảm hứng từ Interactive Envelope HTML/CSS).",
      htmlContent: PINK_ENVELOPE_HTML,
      hasZipAssets: false,
    },
  });

  const kraftTpl = await prisma.customTemplate.upsert({
    where: { slug: "phong-bi-kraft-co-dien" },
    update: { htmlContent: KRAFT_ENVELOPE_HTML },
    create: {
      name: "Phong bì giấy Kraft cổ điển",
      slug: "phong-bi-kraft-co-dien",
      description:
        "Bao bì giấy Kraft nâu ấm có dấu sáp đỏ; chạm để mở nắp và rút lá thư giấy da kẻ dòng bên trong ra đọc.",
      htmlContent: KRAFT_ENVELOPE_HTML,
      hasZipAssets: false,
    },
  });

  const token1 = crypto.randomBytes(12).toString("base64url");
  const pinkCamp = await prisma.campaign.upsert({
    where: { slug: "mau-phong-bi-hong" },
    update: { customTemplateId: pinkTpl.id, isActive: true },
    create: {
      slug: "mau-phong-bi-hong",
      title: "Phong Bì Hồng Mở Thư",
      subtitle: "Mẫu bao bì bên ngoài + giấy trắng trượt ra bên trong",
      occasion: "custom",
      customTemplateId: pinkTpl.id,
      primaryColor: "#e11d48",
      secondaryColor: "#fbbf24",
      bgColor: "#2d0a1e",
      shareToken: token1,
      effectsJson: JSON.stringify({
        snow: false,
        fireworks: false,
        confetti: false,
        petals: false,
        balloons: false,
      }),
      isActive: true,
    },
  });

  const token2 = crypto.randomBytes(12).toString("base64url");
  const kraftCamp = await prisma.campaign.upsert({
    where: { slug: "mau-phong-bi-kraft" },
    update: { customTemplateId: kraftTpl.id, isActive: true },
    create: {
      slug: "mau-phong-bi-kraft",
      title: "Phong Bì Giấy Kraft Xưa",
      subtitle: "Mẫu bao bì Kraft cổ điển + giấy thư kẻ dòng trượt ra",
      occasion: "custom",
      customTemplateId: kraftTpl.id,
      primaryColor: "#91673c",
      secondaryColor: "#fde68a",
      bgColor: "#1a120c",
      shareToken: token2,
      effectsJson: JSON.stringify({
        snow: false,
        fireworks: false,
        confetti: false,
        petals: false,
        balloons: false,
      }),
      isActive: true,
    },
  });

  await prisma.card.upsert({
    where: { campaignId_slug: { campaignId: pinkCamp.id, slug: "demo-hong" } },
    update: {},
    create: {
      campaignId: pinkCamp.id,
      slug: "demo-hong",
      recipientName: "Minh Thư",
      initials: "mt",
      salutation: "Gửi người thương",
      senderName: "KhongDan",
      wish: "Chúc em một ngày thật dịu dàng và nhiều nụ cười. Cảm ơn em đã luôn là điều ngọt ngào nhất trong mỗi ngày bình thường của anh.",
      note: "Chạm lại vào phong bì để đóng/mở bất kỳ lúc nào nhé!",
      isActive: true,
    },
  });

  await prisma.card.upsert({
    where: { campaignId_slug: { campaignId: kraftCamp.id, slug: "demo-kraft" } },
    update: {},
    create: {
      campaignId: kraftCamp.id,
      slug: "demo-kraft",
      recipientName: "Quang Anh",
      initials: "qa",
      salutation: "Thân gửi",
      senderName: "KhongDan",
      wish: "Mở chiếc bao bì giấy Kraft này ra là một lời chúc bình an thật chậm rãi. Mong mọi dự định sắp tới của bạn đều thuận lợi và rực rỡ.",
      note: "Hẹn sớm gặp lại nhé!",
      isActive: true,
    },
  });

  console.log("Seeded 2 envelope-and-letter templates & demos successfully!");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
