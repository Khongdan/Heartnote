# Heartnote

Nền tảng web động tạo và gửi **thiệp chúc mừng & thư điện tử cá nhân hóa** theo từng dịp lễ (Noel, Tết, Sinh nhật hoặc mẫu HTML/ZIP tùy chỉnh). Người nhận mở link riêng là trải nghiệm ngay màn hình mở phong bì, hiệu ứng động, nhạc nền và tùy chọn khóa mã PIN.

## Tính năng chính

- **Link riêng từng người nhận:** Định dạng `/<chien-dich>/<ten-viet-tat>-<ma-ngau-nhien>` (ví dụ: `/noel/nva-4f9`), tự động bỏ dấu tiếng Việt và chống đoán mò link.
- **Trải nghiệm mở thiệp sống động:** Màn hình mở phong bì tương tác, nhạc nền (bật/tắt tiếng), hiệu ứng động cho Noel, Tết, Sinh nhật/Chung, và hiển thị tốt trên cả điện thoại lẫn máy tính.
- **Bảo mật & riêng tư:**
  - Tùy chọn **mã PIN riêng** cho từng thiệp (lưu hash bằng `bcryptjs`).
  - Trang quản trị `/admin` được bảo vệ bằng cookie HTTP-only ký HMAC (`heartnote_admin_session`).
  - Tùy chọn **hạn dùng (expiration)** cho cả chiến dịch lẫn từng thiệp.
- **Trang chia sẻ chiến dịch (`/share/<token>`):** Admin có thể copy một đường dẫn duy nhất cho từng chiến dịch để người khác tự tìm theo tên và copy link thiệp gửi khách (chỉ xem & copy, không có quyền chỉnh sửa). Có nút **đổi link** để thu hồi link cũ.
- **Mẫu HTML / ZIP tùy chỉnh:** Tải lên file `.html` hoặc `.zip` dùng biến `{{recipientName}}`, `{{senderName}}`, `{{salutation}}`, `{{wish}}`, `{{note}}`, `{{photoUrl}}`, `{{musicUrl}}`. Mẫu được chạy cách ly trong `<iframe sandbox="allow-scripts">`.
- **Nhập / xuất hàng loạt:** Hỗ trợ import danh sách từ `.xlsx` / `.json`, tải file mẫu ngay trong Admin, và export lại Excel kèm cột **Link thiệp**.
- **Open Graph động:** Tự động sinh ảnh xem trước và tiêu đề theo tên người nhận khi chia sẻ qua Zalo/Messenger (`opengraph-image.tsx`).

## Công nghệ sử dụng

- **Framework:** Next.js 15 (App Router) + React 19 + TypeScript
- **Styling:** Tailwind CSS v4 + Lucide Icons
- **Database:** SQLite + Prisma ORM (dễ chuyển sang PostgreSQL khi deploy)
- **Tiện ích:** `zod`, `bcryptjs`, `jszip`, `xlsx`

## Cài đặt & chạy local

### 1. Cài dependencies

```bash
npm install
```

### 2. Tạo file biến môi trường

Sao chép `.env.example` thành `.env` và chỉnh giá trị phù hợp:

```env
DATABASE_URL="file:./dev.db"

ADMIN_USERNAME="admin"
ADMIN_PASSWORD_HASH=""
ADMIN_PASSWORD="change-this-password"

SESSION_SECRET="change-this-to-a-long-random-secret-key-at-least-32-chars"
NEXT_PUBLIC_SITE_URL="http://localhost:3000"
```

### 3. Khởi tạo database & dữ liệu mẫu

```bash
npm run db:generate
npm run db:push
npm run db:seed
```

### 4. Chạy ứng dụng

```bash
npm run dev
```

Mở trình duyệt tại `http://localhost:3000`:
- Trang chủ: `/`
- Trang quản trị: `/admin`
- Trang chia sẻ danh sách link cho khách: `/share/<token>`
- Trang thiệp người nhận: `/<campaignSlug>/<cardSlug>`

## Scripts

| Lệnh | Mô tả |
| --- | --- |
| `npm run dev` | Chạy môi trường phát triển (Turbopack) |
| `npm run build` | Build production |
| `npm run start` | Chạy bản production |
| `npm run lint` | Kiểm tra ESLint |
| `npm run db:generate` | Sinh Prisma Client |
| `npm run db:push` | Đồng bộ schema vào database |
| `npm run db:seed` | Nạp dữ liệu mẫu |

## Cấu trúc thư mục chính

```text
prisma/
  schema.prisma          # Mô hình dữ liệu Prisma (SQLite)
  seed.mjs               # Dữ liệu mẫu chiến dịch, thiệp, mẫu tùy chỉnh
src/
  app/
    page.tsx             # Trang chủ hiển thị các chiến dịch đang mở
    admin/               # Trang đăng nhập & quản trị (/admin)
    share/[token]/       # Trang chia sẻ danh sách link gửi khách
    [campaignSlug]/[cardSlug]/  # Trang mở thiệp & Open Graph image động
    api/                 # API auth, campaigns, cards, templates, media
  components/            # AdminDashboard, ClientPortalView, EnvelopeOpener, GreetingCardView, PinGate...
  lib/                   # auth, prisma, effects, slug, storage, template-engine, rate-limit
```

## Lưu ý bảo mật trước khi deploy

- Không commit file `.env`, `prisma/dev.db` hoặc thư mục `storage/uploads` lên Git (đã được chặn sẵn trong `.gitignore`).
- Khi chạy production, nên dùng `ADMIN_PASSWORD_HASH` (bcrypt) và chuỗi `SESSION_SECRET` ngẫu nhiên tối thiểu 32 ký tự.
