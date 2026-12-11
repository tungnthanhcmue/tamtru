# Hệ thống Quản lý & Ký số Tạm trú Mẫu CT01 (2026) — KTX ĐH Sư phạm TP.HCM
**Phiên bản:** v2026.5 Secure (OTP Email Sinh viên + Bảo mật Trang tính 100%)

## 1. Điểm nâng cấp cốt lõi
1. **Đổi 100% đăng nhập Sinh viên sang OTP Email:**
   - Sinh viên không còn đăng nhập bằng mật khẩu CCCD mặc định.
   - Nhập **Email sinh viên** (hoặc **MSSV**) -> Nhận mã **OTP 6 chữ số** qua Email (băm HMAC-SHA256, hiệu lực 5 phút, dùng 1 lần, tự hủy nếu nhập sai quá 5 lần, chống spam 60 giây).
   - Bảng `Users` không còn lưu hàng ngàn mật khẩu CCCD sinh viên, chỉ lưu tài khoản nội bộ của `ADMIN` và `STAFF` (mật khẩu băm Salted HMAC-SHA256).
2. **Bảo mật dữ liệu Google Sheets 100% (Zero-Exposure):**
   - Không chứa Spreadsheet ID, không gọi Google Sheets API trực tiếp từ trình duyệt.
   - Tích hợp **Trung tâm Khóa & Kiểm toán Bảo mật Google Sheets** trong mục *Cài đặt & Bảo mật 100%*:
     - Tự động đưa quyền chia sẻ file Google Sheets và thư mục Chữ ký về `PRIVATE` (chỉ duy nhất Chủ sở hữu truy cập).
     - Tự động khóa `SheetProtection` toàn bộ 9 bảng dữ liệu lõi.
     - Tự động ẩn (`hideSheet`) 3 bảng hệ thống nhạy cảm (`Users`, `Config`, `Logs`).
     - Chống tấn công chèn công thức độc hại (`=IMPORTRANGE`, `=IMPORTXML`) trên mọi ô dữ liệu nhập vào.
     - Tách sạch dữ liệu nhạy cảm (Số ĐDCN & chữ ký BQL KTX) khỏi API công khai trước đăng nhập.
3. **Giao diện hiện đại & Tương thích kép:**
   - Giao diện Split-Hero, Sidebar thông minh trên máy tính & Drawer gọn mượt trên điện thoại, 6 ô nhập OTP tự động chuyển/dán mã, hộp thoại xác nhận nội trang sang trọng.

## 2. Hướng dẫn triển khai nhanh
### Cách A: Triển khai trực tiếp trên Google Apps Script
1. Mở file Google Sheets của Ký túc xá -> **Tiện ích mở rộng (Extensions)** -> **Apps Script**.
2. Thay toàn bộ nội dung `Code.gs` bằng file `Code.gs` trong gói này.
3. Thay toàn bộ nội dung `Index.html` bằng file `Index.html` trong gói này.
4. Bấm **Triển khai (Deploy)** -> **Quản lý phiên bản triển khai** -> Chỉnh sửa bản hiện tại -> Chọn **Phiên bản mới (New version)** ->Thực thi dưới quyền **Tôi (Me)**, Ai có quyền truy cập: **Bất kỳ ai (Anyone)** -> **Triển khai**.
5. Đăng nhập bằng tài khoản `ADMIN` -> Vào mục **Cài đặt & Bảo mật 100%** -> Bấm nút **"Kích hoạt Khóa Bảo mật 100%"**.

### Cách B: Triển khai giao diện tĩnh tốc độ cao trên GitHub Pages / Cloudflare Pages
1. Sau khi cập nhật `Code.gs` và Deploy Web App URL (`/exec`) ở bước trên, mở `cloudflare-pages/app.js` kiểm tra hằng số `DEFAULT_GAS_EXEC_URL` khớp với link `/exec` của bạn.
2. Đẩy thư mục `cloudflare-pages/` (`index.html`, `style.css`, `app.js`, `_headers`) lên GitHub / Cloudflare Pages.
