import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

const STARRY_LOVE_HTML = `<!DOCTYPE html>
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
      align-items: center;
      justify-content: center;
      padding: 24px;
      font-family: system-ui, -apple-system, "Segoe UI", sans-serif;
      background: radial-gradient(ellipse at top, #4c1d95, #1e1b4b 55%, #090d16 100%);
      color: #f8fafc;
      overflow: hidden;
    }
    .card {
      position: relative;
      z-index: 2;
      max-width: 540px;
      width: 100%;
      padding: 40px 30px;
      border-radius: 28px;
      text-align: center;
      background: rgba(255, 255, 255, 0.08);
      border: 1px solid rgba(253, 224, 71, 0.35);
      backdrop-filter: blur(12px);
      box-shadow: 0 30px 70px rgba(0, 0, 0, 0.5);
    }
    .badge {
      display: inline-block;
      font-size: 12px;
      letter-spacing: 0.16em;
      text-transform: uppercase;
      color: #fde68a;
      margin-bottom: 10px;
    }
    h1 { font-size: clamp(28px, 6vw, 42px); color: #ffffff; margin-bottom: 18px; }
    .heart { font-size: 38px; margin-bottom: 12px; }
    .wish { font-size: 16px; line-height: 1.8; color: #e2e8f0; margin-bottom: 18px; }
    .note { font-size: 14px; font-style: italic; color: #cbd5e1; margin-bottom: 18px; }
    .sender { font-weight: 700; color: #fbbf24; font-size: 18px; }
    .star {
      position: fixed;
      width: 4px; height: 4px;
      border-radius: 50%;
      background: #fef08a;
      opacity: 0.8;
      animation: twinkle 3s ease-in-out infinite;
      pointer-events: none;
    }
    @keyframes twinkle {
      0%, 100% { opacity: 0.25; transform: scale(0.8); }
      50% { opacity: 1; transform: scale(1.4); }
    }
  </style>
</head>
<body>
  <div class="card">
    <div class="heart">💜</div>
    <div class="badge">{{salutation}}</div>
    <h1>{{recipientName}}</h1>
    <div class="wish">{{wish}}</div>
    <div id="note" class="note">{{note}}</div>
    <div class="sender">— {{senderName}}</div>
  </div>
  <script>
    const d = window.__CARD_DATA__ || {};
    if (!d.note) document.getElementById('note').style.display = 'none';
    for (let i = 0; i < 36; i++) {
      const s = document.createElement('div');
      s.className = 'star';
      s.style.left = Math.random() * 100 + 'vw';
      s.style.top = Math.random() * 100 + 'vh';
      s.style.animationDelay = Math.random() * 3 + 's';
      document.body.appendChild(s);
    }
  </script>
</body>
</html>`;

const MINIMAL_PAPER_HTML = `<!DOCTYPE html>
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
      padding: 24px;
      font-family: Georgia, "Times New Roman", serif;
      background: linear-gradient(135deg, #f8f1e7, #efe2cf);
      color: #2c241e;
    }
    .paper {
      max-width: 560px;
      width: 100%;
      background: #fffdf9;
      border: 1px solid #d6c3a5;
      border-radius: 16px;
      padding: 44px 36px;
      text-align: center;
      box-shadow: 0 24px 60px rgba(84, 61, 32, 0.14);
    }
    .line { width: 64px; height: 2px; background: #b45309; margin: 0 auto 22px; }
    .salutation { font-size: 13px; letter-spacing: 0.2em; text-transform: uppercase; color: #92400e; }
    h1 { font-size: clamp(28px, 5vw, 38px); margin: 10px 0 22px; color: #1c1917; }
    .wish { font-size: 17px; line-height: 1.9; color: #44403c; margin-bottom: 20px; }
    .note { font-size: 14px; font-style: italic; color: #78716c; margin-bottom: 24px; }
    .sender { font-size: 18px; font-weight: 700; color: #92400e; }
  </style>
</head>
<body>
  <div class="paper">
    <div class="line"></div>
    <div class="salutation">{{salutation}}</div>
    <h1>{{recipientName}}</h1>
    <div class="wish">{{wish}}</div>
    <div id="note" class="note">{{note}}</div>
    <div class="sender">{{senderName}}</div>
  </div>
  <script>
    const d = window.__CARD_DATA__ || {};
    if (!d.note) document.getElementById('note').style.display = 'none';
  </script>
</body>
</html>`;

const VINTAGE_LETTER_HTML = `<!DOCTYPE html>
<html lang="vi">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Thư gửi {{recipientName}}</title>
  <style>
    @import url('https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,500;0,600;0,700;1,400;1,600&family=Playfair+Display:ital,wght@0,600;0,700;1,500&display=swap');

    * { box-sizing: border-box; margin: 0; padding: 0; }

    body {
      min-height: 100vh;
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 28px 16px;
      font-family: "Cormorant Garamond", Georgia, "Times New Roman", serif;
      background:
        radial-gradient(circle at 20% 15%, rgba(255, 200, 112, 0.16), transparent 45%),
        radial-gradient(circle at 80% 85%, rgba(160, 90, 42, 0.22), transparent 50%),
        linear-gradient(155deg, #2b1d14 0%, #1c120c 55%, #120b07 100%);
      color: #3a2618;
      overflow-x: hidden;
      transition: background 0.6s ease;
    }

    body.candle-mode {
      background:
        radial-gradient(circle at 50% 42%, rgba(255, 184, 77, 0.26), transparent 58%),
        linear-gradient(160deg, #1b110b 0%, #0f0905 100%);
    }

    /* Ambient floating dust motes */
    .mote {
      position: fixed;
      border-radius: 50%;
      background: rgba(255, 224, 163, 0.45);
      pointer-events: none;
      animation: drift linear infinite;
      z-index: 1;
    }
    @keyframes drift {
      0% { transform: translateY(105vh) translateX(0); opacity: 0; }
      15% { opacity: 0.7; }
      85% { opacity: 0.5; }
      100% { transform: translateY(-10vh) translateX(28px); opacity: 0; }
    }

    .sheet-wrap {
      position: relative;
      z-index: 2;
      width: 100%;
      max-width: 650px;
      animation: sheetEnter 0.9s cubic-bezier(0.16, 1, 0.3, 1) forwards;
    }
    @keyframes sheetEnter {
      from { opacity: 0; transform: translateY(28px) rotate(-1deg) scale(0.97); }
      to { opacity: 1; transform: translateY(0) rotate(0deg) scale(1); }
    }

    .letter {
      position: relative;
      background:
        radial-gradient(circle at top left, rgba(255, 250, 238, 0.75), transparent 52%),
        radial-gradient(circle at bottom right, rgba(196, 160, 108, 0.32), transparent 58%),
        linear-gradient(165deg, #f9f0dc 0%, #efe0c1 52%, #e4cfa3 100%);
      border: 1px solid #b59262;
      border-radius: 6px;
      padding: 52px 42px 46px;
      box-shadow:
        0 32px 80px rgba(0, 0, 0, 0.62),
        0 2px 0 rgba(255, 248, 230, 0.5) inset,
        0 0 60px rgba(139, 94, 52, 0.25) inset;
      overflow: hidden;
    }

    /* Double antique inner frame */
    .letter::before {
      content: "";
      position: absolute;
      inset: 14px;
      border: 1.5px solid rgba(120, 82, 46, 0.42);
      pointer-events: none;
    }
    .letter::after {
      content: "";
      position: absolute;
      inset: 20px;
      border: 1px dashed rgba(120, 82, 46, 0.28);
      pointer-events: none;
    }

    /* Ruled paper lines */
    .wish-area {
      position: relative;
      margin: 26px 0 22px;
      padding: 14px 4px;
      font-size: 20px;
      line-height: 1.95;
      color: #362216;
      text-align: left;
      white-space: pre-line;
      background-image: repeating-linear-gradient(
        to bottom,
        transparent,
        transparent 38px,
        rgba(120, 82, 46, 0.14) 39px
      );
    }

    /* Header row with vintage postage stamp */
    .header {
      position: relative;
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      gap: 16px;
      margin-bottom: 18px;
    }

    .airmail {
      display: inline-block;
      font-size: 11px;
      font-weight: 700;
      letter-spacing: 0.24em;
      text-transform: uppercase;
      color: #7c2d12;
      border: 1.5px solid #9a3412;
      padding: 3px 10px;
      margin-bottom: 10px;
      opacity: 0.85;
    }

    .campaign {
      font-family: "Playfair Display", Georgia, serif;
      font-size: 13px;
      letter-spacing: 0.14em;
      text-transform: uppercase;
      color: #6b492c;
    }

    /* Postage stamp */
    .stamp-group {
      position: relative;
      flex-shrink: 0;
      width: 78px;
      height: 92px;
    }
    .stamp {
      width: 74px;
      height: 88px;
      background: #f5e6ca;
      border: 2px dotted #8f6840;
      outline: 3px solid #f5e6ca;
      box-shadow: 0 4px 10px rgba(58, 38, 24, 0.22);
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      padding: 6px;
      text-align: center;
      transform: rotate(3deg);
    }
    .stamp-inner {
      width: 100%;
      height: 100%;
      border: 1px solid #9a3412;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      background: linear-gradient(160deg, #9a3412 0%, #6b1f0b 100%);
      color: #fde68a;
    }
    .stamp-icon { font-size: 22px; line-height: 1; }
    .stamp-txt { font-size: 8px; letter-spacing: 0.14em; margin-top: 5px; font-weight: 700; }

    /* Circular postmark */
    .postmark {
      position: absolute;
      left: -34px;
      bottom: -4px;
      width: 68px;
      height: 68px;
      border: 1.5px solid rgba(58, 38, 24, 0.48);
      border-radius: 50%;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 8px;
      font-weight: 700;
      letter-spacing: 0.08em;
      text-align: center;
      color: rgba(58, 38, 24, 0.56);
      transform: rotate(-16deg);
      pointer-events: none;
    }

    .salutation {
      font-style: italic;
      font-size: 19px;
      color: #7c4a24;
      margin-top: 6px;
    }
    h1 {
      font-family: "Playfair Display", Georgia, serif;
      font-size: clamp(28px, 5vw, 40px);
      font-weight: 700;
      color: #2c1a0e;
      margin-top: 2px;
      line-height: 1.2;
    }

    /* Optional vintage taped photo */
    .photo-frame {
      position: relative;
      width: 176px;
      margin: 22px auto 8px;
      padding: 8px 8px 22px;
      background: #fdf6e7;
      border: 1px solid #c7ad83;
      box-shadow: 0 10px 22px rgba(58, 38, 24, 0.22);
      transform: rotate(-2deg);
      transition: transform 0.3s ease;
    }
    .photo-frame:hover { transform: rotate(0deg) scale(1.02); }
    .tape {
      position: absolute;
      top: -10px;
      left: 50%;
      transform: translateX(-50%) rotate(2deg);
      width: 58px;
      height: 18px;
      background: rgba(235, 214, 174, 0.78);
      border: 1px solid rgba(155, 122, 76, 0.35);
      box-shadow: 0 2px 4px rgba(0,0,0,0.08);
    }
    .photo-frame img {
      width: 100%;
      aspect-ratio: 1 / 1;
      object-fit: cover;
      display: block;
      filter: sepia(0.28) contrast(1.04);
    }

    .note {
      margin-top: 10px;
      padding-top: 12px;
      border-top: 1px dotted rgba(120, 82, 46, 0.35);
      font-size: 16px;
      font-style: italic;
      color: #6b492c;
      text-align: left;
    }

    .footer {
      margin-top: 28px;
      display: flex;
      justify-content: space-between;
      align-items: flex-end;
      gap: 16px;
    }

    .wax-seal {
      width: 56px;
      height: 56px;
      border-radius: 50%;
      background: radial-gradient(circle at 30% 30%, #c2410c, #8c1d18 65%, #5c1010);
      border: 2px solid rgba(253, 224, 71, 0.45);
      box-shadow: 0 6px 14px rgba(92, 16, 16, 0.45), inset 0 2px 5px rgba(255,255,255,0.2);
      display: flex;
      align-items: center;
      justify-content: center;
      color: #fde68a;
      font-family: "Playfair Display", Georgia, serif;
      font-size: 22px;
      font-style: italic;
      font-weight: 700;
      flex-shrink: 0;
    }

    .signature-block { text-align: right; }
    .closing {
      font-size: 14px;
      font-style: italic;
      color: #7c4a24;
    }
    .sender {
      font-family: "Playfair Display", Georgia, serif;
      font-style: italic;
      font-size: 26px;
      font-weight: 700;
      color: #4a2511;
      margin-top: 2px;
    }

    .mood-btn {
      position: fixed;
      top: 16px;
      left: 16px;
      z-index: 10;
      cursor: pointer;
      border: 1px solid rgba(253, 224, 71, 0.35);
      background: rgba(28, 18, 12, 0.72);
      color: #fde68a;
      padding: 7px 14px;
      border-radius: 999px;
      font-size: 12px;
      font-family: system-ui, sans-serif;
      backdrop-filter: blur(6px);
      transition: background 0.2s;
    }
    .mood-btn:hover { background: rgba(68, 42, 24, 0.85); }

    @media (max-width: 520px) {
      .letter { padding: 42px 26px 36px; }
      .wish-area { font-size: 18px; line-height: 1.85; }
      .postmark { left: -24px; width: 58px; height: 58px; }
      .sender { font-size: 22px; }
    }
  </style>
</head>
<body>
  <button id="moodBtn" class="mood-btn" type="button">🕯️ Ánh nến</button>

  <div class="sheet-wrap">
    <article class="letter">
      <div class="header">
        <div>
          <span class="airmail">Bưu phẩm đặc biệt</span>
          <div class="campaign">{{campaignTitle}}</div>
          <div class="salutation">{{salutation}},</div>
          <h1>{{recipientName}}</h1>
        </div>
        <div class="stamp-group">
          <div class="stamp">
            <div class="stamp-inner">
              <span class="stamp-icon">❦</span>
              <span class="stamp-txt">THƯ TAY</span>
            </div>
          </div>
          <div class="postmark">BƯU<br/>CHÍNH<br/>★</div>
        </div>
      </div>

      <div id="photoWrap" class="photo-frame">
        <div class="tape"></div>
        <img id="photo" src="{{photoUrl}}" alt="{{recipientName}}" />
      </div>

      <div class="wish-area">{{wish}}</div>

      <div id="note" class="note">P.S. {{note}}</div>

      <div class="footer">
        <div id="seal" class="wax-seal">❦</div>
        <div class="signature-block">
          <div class="closing">Thân ái ký tên,</div>
          <div class="sender">{{senderName}}</div>
        </div>
      </div>
    </article>
  </div>

  <script>
    const d = window.__CARD_DATA__ || {};
    if (!d.photoUrl) document.getElementById('photoWrap').style.display = 'none';
    if (!d.note) document.getElementById('note').style.display = 'none';
    if (d.senderName) {
      const initial = d.senderName.trim().charAt(0).toUpperCase();
      if (initial) document.getElementById('seal').textContent = initial;
    }

    const moodBtn = document.getElementById('moodBtn');
    moodBtn.addEventListener('click', () => {
      const on = document.body.classList.toggle('candle-mode');
      moodBtn.textContent = on ? '☀️ Ánh sáng ấm' : '🕯️ Ánh nến';
    });

    // Subtle floating golden dust motes
    for (let i = 0; i < 20; i++) {
      const m = document.createElement('div');
      m.className = 'mote';
      const sz = 2 + Math.random() * 3.5;
      m.style.width = sz + 'px';
      m.style.height = sz + 'px';
      m.style.left = Math.random() * 100 + 'vw';
      m.style.animationDuration = (9 + Math.random() * 9) + 's';
      m.style.animationDelay = (-Math.random() * 12) + 's';
      document.body.appendChild(m);
    }
  </script>
</body>
</html>`;

async function main() {
  // 0. Default Admin account (one-way bcrypt hash of "admin123")
  const defaultAdminHash = await bcrypt.hash("admin123", 10);
  await prisma.adminConfig.upsert({
    where: { id: "admin" },
    update: {},
    create: {
      id: "admin",
      username: "admin",
      passwordHash: defaultAdminHash,
    },
  });

  // 1. Custom HTML Templates
  const starryTpl = await prisma.customTemplate.upsert({
    where: { slug: "thu-tinh-dem-sao" },
    update: {},
    create: {
      name: "Thư tình đêm sao",
      slug: "thu-tinh-dem-sao",
      description: "Mẫu HTML nền trời sao tím mộng mơ dành cho Valentine / kỷ niệm.",
      htmlContent: STARRY_LOVE_HTML,
      hasZipAssets: false,
    },
  });

  await prisma.customTemplate.upsert({
    where: { slug: "toi-gian-thanh-lich" },
    update: {},
    create: {
      name: "Giấy thư tối giản thanh lịch",
      slug: "toi-gian-thanh-lich",
      description: "Mẫu HTML tông kem – vàng đồng nhẹ nhàng, phù hợp cảm ơn & chúc mừng trang trọng.",
      htmlContent: MINIMAL_PAPER_HTML,
      hasZipAssets: false,
    },
  });

  const vintageTpl = await prisma.customTemplate.upsert({
    where: { slug: "thu-co-dien" },
    update: { htmlContent: VINTAGE_LETTER_HTML },
    create: {
      name: "Bức thư cổ điển",
      slug: "thu-co-dien",
      description: "Phong cách giấy da ố vàng, dòng kẻ thư tay, tem bưu chính, dấu mộc, con dấu sáp đỏ và chế độ ánh nến.",
      htmlContent: VINTAGE_LETTER_HTML,
      hasZipAssets: false,
    },
  });

  // 2. Campaigns
  const noel = await prisma.campaign.upsert({
    where: { slug: "noel" },
    update: {},
    create: {
      slug: "noel",
      title: "Giáng Sinh An Lành 2026",
      subtitle: "Gửi tặng bạn một chút ấm áp mùa đông",
      occasion: "noel",
      primaryColor: "#c41e3a",
      secondaryColor: "#f5c542",
      bgColor: "#0a1f1c",
      effectsJson: JSON.stringify({
        snow: true,
        fireworks: false,
        confetti: false,
        petals: false,
        balloons: false,
      }),
      isActive: true,
    },
  });

  const tet = await prisma.campaign.upsert({
    where: { slug: "tet" },
    update: {},
    create: {
      slug: "tet",
      title: "Chúc Mừng Năm Mới 2027",
      subtitle: "An Khang Thịnh Vượng — Vạn Sự Như Ý",
      occasion: "tet",
      primaryColor: "#c8102e",
      secondaryColor: "#ffd166",
      bgColor: "#3b0a0a",
      effectsJson: JSON.stringify({
        snow: false,
        fireworks: true,
        confetti: false,
        petals: true,
        balloons: false,
      }),
      isActive: true,
    },
  });

  const birthday = await prisma.campaign.upsert({
    where: { slug: "sinh-nhat" },
    update: {},
    create: {
      slug: "sinh-nhat",
      title: "Chúc Mừng Sinh Nhật",
      subtitle: "Một tuổi mới rực rỡ và thật nhiều niềm vui!",
      occasion: "birthday",
      primaryColor: "#db2777",
      secondaryColor: "#fbbf24",
      bgColor: "#1e1b4b",
      effectsJson: JSON.stringify({
        snow: false,
        fireworks: false,
        confetti: true,
        petals: false,
        balloons: true,
      }),
      isActive: true,
    },
  });

  const valentine = await prisma.campaign.upsert({
    where: { slug: "valentine-2027" },
    update: {},
    create: {
      slug: "valentine-2027",
      title: "Valentine Ngọt Ngào 2027",
      subtitle: "Bức thư riêng dùng mẫu HTML tùy chỉnh",
      occasion: "custom",
      customTemplateId: starryTpl.id,
      primaryColor: "#7c3aed",
      secondaryColor: "#fde047",
      bgColor: "#0f172a",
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

  const graduation = await prisma.campaign.upsert({
    where: { slug: "tot-nghiep-2026" },
    update: {},
    create: {
      slug: "tot-nghiep-2026",
      title: "Chúc Mừng Tốt Nghiệp 2026",
      subtitle: "Chiến dịch nháp đang tạm ẩn để test trạng thái",
      occasion: "birthday",
      primaryColor: "#0f766e",
      secondaryColor: "#fbbf24",
      bgColor: "#0c192c",
      effectsJson: JSON.stringify({
        snow: false,
        fireworks: false,
        confetti: true,
        petals: false,
        balloons: false,
      }),
      isActive: false,
    },
  });

  const vintageCamp = await prisma.campaign.upsert({
    where: { slug: "thu-co-dien" },
    update: { customTemplateId: vintageTpl.id, isActive: true },
    create: {
      slug: "thu-co-dien",
      title: "Những Lá Thư Tay Xưa",
      subtitle: "Mẫu thiệp phong cách bức thư cổ điển trên giấy da ấm",
      occasion: "custom",
      customTemplateId: vintageTpl.id,
      primaryColor: "#8c1d18",
      secondaryColor: "#e6c07b",
      bgColor: "#1c120c",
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

  // 3. Helper timestamps
  const hoursAgo = (h) => new Date(Date.now() - h * 60 * 60 * 1000);
  const pin1234 = await bcrypt.hash("1234", 10);
  const pin2027 = await bcrypt.hash("2027", 10);

  const cards = [
    // Noel
    {
      campaignId: noel.id,
      slug: "nva-demo",
      recipientName: "Nguyễn Văn An",
      initials: "nva",
      salutation: "Thân gửi",
      senderName: "KhongDan",
      wish: "Chúc bạn một mùa Giáng Sinh thật ấm áp, an lành bên gia đình và những người thương yêu.\nMong mọi điều tốt đẹp nhất sẽ đến với bạn trong năm mới!",
      note: "Hẹn gặp nhau ly sô-cô-la nóng tối Noel nhé ☕",
      isActive: true,
      viewCount: 5,
      firstViewedAt: hoursAgo(48),
      lastViewedAt: hoursAgo(2),
    },
    {
      campaignId: noel.id,
      slug: "tm-vip",
      recipientName: "Trần Minh",
      initials: "tm",
      salutation: "Gửi người đặc biệt",
      senderName: "KhongDan",
      wish: "Cảm ơn em đã luôn ở bên cạnh anh suốt một năm vừa qua. Chúc em mùa Noel thật lung linh và hạnh phúc!",
      note: "Mật khẩu demo là: 1234",
      pinHash: pin1234,
      isActive: true,
      viewCount: 2,
      firstViewedAt: hoursAgo(20),
      lastViewedAt: hoursAgo(6),
    },
    {
      campaignId: noel.id,
      slug: "htl-8b2",
      recipientName: "Hoàng Thảo Linh",
      initials: "htl",
      salutation: "Thân mến",
      senderName: "KhongDan",
      wish: "Giáng Sinh vui vẻ nhé Linh! Chúc bạn luôn rạng rỡ, công việc suôn sẻ và gặp thật nhiều may mắn trong năm 2027.",
      note: "",
      isActive: true,
      viewCount: 0,
      firstViewedAt: null,
      lastViewedAt: null,
    },
    {
      campaignId: noel.id,
      slug: "dqh-3c1",
      recipientName: "Đặng Quang Huy",
      initials: "dqh",
      salutation: "Chào bạn",
      senderName: "Team Web",
      wish: "Cảm ơn Huy đã hỗ trợ cả nhóm hết mình trong năm qua. Chúc bạn một mùa Noel nghỉ ngơi thật đã nhé!",
      note: "Thiệp đang tạm ẩn để test nút bật/tắt",
      isActive: false,
      viewCount: 1,
      firstViewedAt: hoursAgo(72),
      lastViewedAt: hoursAgo(72),
    },
    // Tết
    {
      campaignId: tet.id,
      slug: "lth-demo",
      recipientName: "Lê Thu Hà",
      initials: "lth",
      salutation: "Kính chúc",
      senderName: "KhongDan",
      wish: "Năm mới kính chúc bạn và gia đình sức khỏe dồi dào, tài lộc đầy nhà, công việc hanh thông và luôn ngập tràn tiếng cười!",
      note: "Mở bao lì xì để nhận lời chúc may mắn nhé 🧧",
      isActive: true,
      viewCount: 8,
      firstViewedAt: hoursAgo(36),
      lastViewedAt: hoursAgo(1),
    },
    {
      campaignId: tet.id,
      slug: "ndn-7f4",
      recipientName: "Nguyễn Đức Nam",
      initials: "ndn",
      salutation: "Chúc mừng năm mới",
      senderName: "KhongDan",
      wish: "Chúc Nam năm mới vạn sự như ý, mã đáo thành công, tiền vào như nước!",
      note: "",
      isActive: true,
      viewCount: 0,
      firstViewedAt: null,
      lastViewedAt: null,
    },
    {
      campaignId: tet.id,
      slug: "vtm-5a9",
      recipientName: "Vũ Tuyết Mai",
      initials: "vtm",
      salutation: "Kính tặng",
      senderName: "KhongDan",
      wish: "Kính chúc cô Mai và gia đình một năm mới an khang thịnh vượng, bình an và thật nhiều sức khỏe.",
      note: "Mã PIN demo: 2027",
      pinHash: pin2027,
      isActive: true,
      viewCount: 3,
      firstViewedAt: hoursAgo(15),
      lastViewedAt: hoursAgo(4),
    },
    {
      campaignId: tet.id,
      slug: "bkt-9d2",
      recipientName: "Bùi Khánh Toàn",
      initials: "bkt",
      salutation: "Chào anh",
      senderName: "Nhóm Bạn",
      wish: "Tết đến xuân về, chúc anh Toàn luôn vui khỏe, công việc thăng tiến và sớm đạt mọi mục tiêu đã đặt ra!",
      note: "Mùng 2 tụ họp cà phê đầu năm nhé!",
      isActive: true,
      viewCount: 4,
      firstViewedAt: hoursAgo(28),
      lastViewedAt: hoursAgo(12),
    },
    // Sinh nhật
    {
      campaignId: birthday.id,
      slug: "pma-demo",
      recipientName: "Phạm Minh Anh",
      initials: "pma",
      salutation: "Happy Birthday",
      senderName: "Hội bạn thân",
      wish: "Chúc mừng sinh nhật tuổi mới thật bùng nổ! Chúc bạn luôn xinh đẹp, tự tin, chạm tới mọi ước mơ và có thật nhiều kỷ niệm đáng nhớ.",
      note: "Tối nay đi ăn mừng nha 🎂",
      isActive: true,
      viewCount: 6,
      firstViewedAt: hoursAgo(24),
      lastViewedAt: hoursAgo(3),
    },
    {
      campaignId: birthday.id,
      slug: "ttk-6e1",
      recipientName: "Trương Tuấn Kiệt",
      initials: "ttk",
      salutation: "Chúc mừng sinh nhật",
      senderName: "KhongDan",
      wish: "Tuổi mới chúc Kiệt sức khỏe dẻo dai, luôn giữ ngọn lửa nhiệt huyết và sớm đạt được mọi dự định!",
      note: "",
      isActive: true,
      viewCount: 0,
      firstViewedAt: null,
      lastViewedAt: null,
    },
    // Valentine (Custom HTML Template)
    {
      campaignId: valentine.id,
      slug: "ltp-val",
      recipientName: "Lan Phương",
      initials: "ltp",
      salutation: "Gửi em",
      senderName: "KhongDan",
      wish: "Cảm ơn em vì đã biến những ngày bình thường trở nên thật đặc biệt. Chúc chúng ta luôn bên nhau thật lâu và thật vui nhé.",
      note: "Mã PIN demo: 1234",
      pinHash: pin1234,
      isActive: true,
      viewCount: 3,
      firstViewedAt: hoursAgo(10),
      lastViewedAt: hoursAgo(1),
    },
    {
      campaignId: valentine.id,
      slug: "nqa-val",
      recipientName: "Ngọc Quỳnh Anh",
      initials: "nqa",
      salutation: "Thương gửi",
      senderName: "Người bí mật",
      wish: "Chúc em một ngày Lễ Tình Nhân tràn ngập nụ cười, hoa hồng và những điều ngọt ngào nhất!",
      note: "",
      isActive: true,
      viewCount: 0,
      firstViewedAt: null,
      lastViewedAt: null,
    },
    // Tốt nghiệp (Inactive campaign)
    {
      campaignId: graduation.id,
      slug: "dmt-grad",
      recipientName: "Đỗ Minh Tuấn",
      initials: "dmt",
      salutation: "Chúc mừng",
      senderName: "CLB Tin Học",
      wish: "Chúc mừng tân cử nhân! Mong chặng đường mới phía trước của Tuấn luôn rộng mở và rực rỡ thành công.",
      note: "Thiệp nằm trong chiến dịch đang tạm ẩn",
      isActive: true,
      viewCount: 0,
      firstViewedAt: null,
      lastViewedAt: null,
    },
    // Bức thư cổ điển (Vintage letter custom HTML)
    {
      campaignId: vintageCamp.id,
      slug: "lta-thu",
      recipientName: "Lê Tú Anh",
      initials: "lta",
      salutation: "Gửi bạn hiền",
      senderName: "KhongDan",
      wish: "Lâu rồi mới ngồi xuống viết đôi dòng chậm rãi như thế này. Giữa những ngày hối hả, mình chỉ muốn gửi đến bạn một chút bình yên trên trang giấy cũ.\n\nCảm ơn vì đã luôn ở đó, lắng nghe và đồng hành qua bao mùa nắng mưa. Mong rằng những chặng đường sắp tới của bạn sẽ thật êm đềm, đủ nắng ấm và ngập tràn niềm vui giản dị.",
      note: "Khi nào rảnh ghé quán quen uống ly trà nóng nhé.",
      isActive: true,
      viewCount: 1,
      firstViewedAt: hoursAgo(2),
      lastViewedAt: hoursAgo(2),
    },
  ];

  for (const c of cards) {
    await prisma.card.upsert({
      where: { campaignId_slug: { campaignId: c.campaignId, slug: c.slug } },
      update: {},
      create: c,
    });
  }

  console.log(
    `Seed completed! Templates: 3, Campaigns: 6, Cards: ${cards.length}`
  );
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
