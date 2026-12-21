# Ý tưởng dự án: Heartnote — Web gửi thiệp mừng & thư điện tử động

Mình ghi lại toàn bộ những gì muốn làm cho trang web này để cứ theo từng ý mà triển khai cho gọn, không bị rối giữa chừng.

---

## 1. Mục tiêu chính
- Làm một trang web động để tạo và gửi những bức thư, thiệp chúc mừng đẹp cho các dịp lễ (Noel, Tết, Sinh nhật, v.v.) hoặc làm theo yêu cầu riêng của từng người.
- Người nhận chỉ cần bấm vào link là xem được thiệp lung linh, có nhạc và hiệu ứng động ngay trên trình duyệt (điện thoại hay máy tính đều đẹp).
- Toàn bộ việc quản lý, chỉnh sửa, tạo chiến dịch và nhập danh sách chỉ có **tài khoản Admin** (mình) mới có quyền làm.

## 2. Cách chia link & quyền riêng tư
- Mỗi thiệp khi tạo ra sẽ có link riêng dạng:
  `https://domain.com/<dịp>/<tên-viết-tắt>-<mã-ngẫu-nhiên>`
  Ví dụ: `https://domain.com/noel/nva-4f9`
  - Tự lấy chữ cái đầu của họ tên (bỏ dấu tiếng Việt) để làm tên viết tắt cho thân thiện.
  - Gắn thêm mã ngắn ngẫu nhiên phía sau để không bị trùng khi 2 người trùng tên viết tắt, đồng thời tránh việc người này đoán mò ra link người kia.
- **Quyền riêng tư**:
  - Bình thường mở link là xem được thiệp ngay.
  - Với những thiệp riêng tư (gửi người yêu, bạn gái, người đặc biệt...) thì có thể bật **mật khẩu / mã PIN riêng** cho từng thiệp.
- Theo dõi cơ bản trong Admin: xem thiệp đã được mở chưa, mở bao nhiêu lần, lúc nào mở lần đầu, và có nút bật/tắt (ẩn) thiệp bất kỳ lúc nào.

## 3. Giao diện & hiệu ứng các dịp lễ (MVP)
Mỗi thiệp có **màn hình mở phong bì** tương tác trước khi vào nội dung chính, kèm **nhạc nền** (có nút bật/tắt tiếng). Bắt đầu trước với 3 mẫu dựng sẵn:
1. **Noel**: Cây thông Noel lung linh đèn nhấp nháy, tuyết rơi nhẹ, tông đỏ – xanh rêu – vàng ấm.
2. **Tết**: Hoa mai/hoa đào rơi, pháo hoa nổ nền trời, bao lì xì mở lời chúc, tông đỏ – vàng truyền thống.
3. **Sinh nhật / Mẫu chung**: Bóng bay bay lên, pháo giấy (confetti) khi mở thiệp, tông sáng hiện đại.

Trong Admin có thể tùy biến cho từng chiến dịch/mẫu:
- Tiêu đề, màu sắc chủ đạo, ảnh nền, nhạc nền.
- Bật/tắt các hiệu ứng đi kèm.

## 4. Nhập mẫu thiệp từ bên ngoài (tùy biến không giới hạn)
Nếu sau này muốn một mẫu thật đặc biệt (tự thiết kế, mua, lấy từ CodePen hay tạo bằng AI) mà không muốn sửa code của web:
- Admin có thể **upload 1 file `.html`** (hoặc **file `.zip`** gồm `index.html`, CSS, JS, ảnh/nhạc đi kèm).
- Trong file mẫu chỉ cần đặt sẵn các biến:
  - `{{recipientName}}` – tên người nhận
  - `{{senderName}}` – tên người gửi
  - `{{salutation}}` – cách xưng hô (Thân gửi, Chúc mừng, Gửi em...)
  - `{{wish}}` – lời chúc
  - `{{note}}` – ghi chú thêm
  - `{{photoUrl}}` – ảnh đính kèm
  - `{{musicUrl}}` – nhạc nền
- An toàn & cách ly:
  - Hệ thống kiểm tra dung lượng, giải nén an toàn, chặn đường dẫn lạ.
  - Tự động escape dữ liệu trước khi chèn vào mẫu để chống lỗi bảo mật.
  - Render mẫu ngoài bên trong `<iframe sandbox="allow-scripts">` (không bật `allow-same-origin`) để hiệu ứng chạy thoải mái nhưng không chạm được vào phiên đăng nhập của Admin.
- Có sẵn nút tải về **file `.html` mẫu khởi đầu** và xem trước (preview) với dữ liệu giả ngay trong Admin.

## 5. Nhập & xuất danh sách hàng loạt (Excel / JSON)
Để gửi cho cả lớp, cả công ty hay nhiều bạn bè cho nhanh thay vì ngồi gõ từng người:
- Hỗ trợ nhập danh sách bằng file **`.xlsx`** hoặc **`.json`**.
- Các cột thông tin cơ bản:
  - Tên người nhận (bắt buộc)
  - Tên viết tắt (tùy chọn – bỏ trống hệ thống tự tạo)
  - Người gửi
  - Xưng hô
  - Lời chúc
  - Ảnh đính kèm / URL ảnh
  - Ghi chú
  - Mật khẩu / PIN (tùy chọn)
- Có nút **tải file mẫu `.xlsx` và `.json`** ngay trong Admin để nhập đúng định dạng.
- Sau khi import xong, có nút **xuất ngược lại file Excel** đã gắn sẵn cột **Link thiệp** tương ứng với từng người để copy đi gửi cho nhanh.

## 6. Ảnh đính kèm & nhạc nền
- Hỗ trợ cả 2 cách:
  - **Upload trực tiếp** lên server (lưu local trong lúc phát triển, sau này dễ chuyển sang cloud storage như R2/S3/Cloudinary).
  - **Dán URL ngoài** nếu đã có sẵn link ảnh/nhạc.

## 7. Hướng kỹ thuật lựa chọn
- **Framework**: Next.js (App Router, Full-stack) + TypeScript + Tailwind CSS — gom gọn frontend và backend trong 1 project, dễ deploy lên Vercel hoặc VPS.
- **Database**: SQLite (dùng Prisma ORM) lúc làm và test tại máy; khi đưa lên production chỉ cần đổi cấu hình sang PostgreSQL.
- **Chia sẻ đẹp trên mạng xã hội**: Tận dụng **Open Graph metadata động** của Next.js để khi gửi link qua Zalo/Messenger sẽ hiện đúng tiêu đề & tên người nhận.
- **Đăng nhập Admin**: Tài khoản Admin duy nhất (cấu hình trong `.env` và mã hóa mật khẩu an toàn), dùng cookie HTTP-only để bảo vệ các trang và API quản trị.

## 8. Thứ tự triển khai dự kiến
1. Dựng bộ khung Next.js, Tailwind, Prisma + SQLite, và đăng nhập Admin.
2. Xây dựng API & giao diện quản lý chiến dịch, tạo/sửa/ẩn/xóa thiệp, upload media.
3. Làm 3 mẫu dựng sẵn (Noel, Tết, Sinh nhật/Chung) + màn hình mở phong bì + nhập PIN + nhạc nền.
4. Làm chức năng import mẫu ngoài (`.html` / `.zip`) chạy trong `iframe sandbox` + preview trong Admin.
5. Làm chức năng import/export `.xlsx` và `.json`, tải file mẫu.
6. Hoàn thiện Open Graph động, kiểm tra giao diện mobile/desktop, chạy thử và rà soát toàn bộ luồng.
