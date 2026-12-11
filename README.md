# Hệ thống Quản lý Hồ sơ Đăng ký Tạm trú (Mẫu CT01 - 2026) — KTX ĐH Sư phạm TP.HCM
**Phiên bản:** v2026.7 Secure AI (Cloudflare Pages `https://tamtru.ktxhcmue.com` + Tình hình tạm trú AI + OTP Email + Bảo mật Trang tính 100%)

## 1. Các nâng cấp mới nhất trong bản v2026.7
1. **Đồng bộ 100% liên kết Email sang `https://tamtru.ktxhcmue.com`:**
   - Toàn bộ nút **Ký trực tiếp ngay (Không cần đăng nhập)**, **Đăng nhập hệ thống**, **Ký thỏa thuận thay chủ hộ**, và **Cập nhật Tình hình tạm trú** trong Email đều tự động chuyển sang tên miền chính thức `https://tamtru.ktxhcmue.com` (tự động nâng cấp cả giá trị `WEB_APP_URL` cũ trong bảng `Config`).
2. **Phân hệ mới "Tình hình tạm trú" & Thư mục Drive bảo mật `TinhHinh_TamTru`:**
   - **Cổng Sinh viên:** Sinh viên bấm vào mục **Tình hình tạm trú** -> Chọn **Đã có thông tin tạm trú** hoặc **Chưa có thông tin tạm trú**.
   - Nếu chọn **Đã có thông tin tạm trú**: yêu cầu tải ảnh chụp màn hình thông tin cư trú (VNeID / Thông báo CT08) và bấm **Gửi**. Ảnh được nén sắc nét và lưu riêng tư (`PRIVATE`) vào thư mục Google Drive `TinhHinh_TamTru`.
   - **AI tự động phân tích ảnh:** Kết hợp mô hình Neural OCR tiếng Việt (`Tesseract.js vie`) ngay trên trình duyệt + thuật toán bóc tách cư trú KTX trên Server (và hỗ trợ thêm **Gemini 2.5 Flash Vision** nếu điền `GEMINI_API_KEY` trong Cài đặt) để tự động đọc, bóc tách và lưu lại **Phòng tạm trú** (ví dụ `A001`), **Ngày hết hạn tạm trú** (`dd/MM/yyyy`) và **Địa chỉ thường trú** (`PermanentAddress`) của sinh viên vào Google Sheets.
   - **Tài khoản Admin / Chuyên viên:** Có bảng thống kê **Tình hình tạm trú** với 5 thẻ KPI trực quan, bộ lọc đa tiêu chí (Đã cập nhật / Chưa cập nhật, Đã có / Chưa có tạm trú, Còn hạn / Sắp hết hạn / Đã hết hạn, Lệch phòng, Lọc theo phòng), xem ảnh minh chứng & đồng bộ sang `Data SV`, xuất Excel theo bộ lọc, và gửi **Email đề nghị cập nhật** / **Email nhắc cập nhật** từng người hoặc hàng loạt.

## 2. Hướng dẫn cập nhật lên Hệ thống đang chạy (2 bước)
### Bước 1: Cập nhật Backend `Code.gs` trên Google Apps Script (Bắt buộc)
1. Mở file Google Sheets Ký túc xá -> **Tiện ích mở rộng (Extensions)** -> **Apps Script**.
2. Dán đè toàn bộ nội dung file `Code.gs` mới trong gói `KTX_CT01_Full_Cloudflare_AppsScript.zip` (và `Index.html` nếu dùng song song).
3. Bấm **Triển khai (Deploy)** -> **Quản lý phiên bản triển khai (Manage deployments)** -> Bấm biểu tượng cây bút (Chỉnh sửa) ở bản triển khai hiện tại -> Mục Phiên bản chọn **Phiên bản mới (New version)** -> Bấm **Triển khai (Deploy)** (giữ nguyên URL `/exec` cũ).

### Bước 2: Cập nhật Frontend lên Cloudflare Pages (`https://tamtru.ktxhcmue.com`)
- Tải file `Cloudflare_Pages_QuanLyTamTru_KTX.zip` lên Cloudflare Pages (hoặc giải nén 4 file ở thư mục gốc `index.html`, `style.css`, `app.js`, `_headers` đẩy lên nhánh chính của GitHub kết nối Cloudflare Pages).

## Cập nhật mới nhất (v8.0 — Chuẩn hóa AI đọc Nơi thường trú, Admin sửa Phòng & Nơi thường trú + Tăng tốc độ hệ thống)
- **Khắc phục triệt để lỗi AI đọc dư tiền tố `Ma` & lệch dấu tiếng Việt ở Nơi thường trú**: Loại bỏ biểu tượng nút mũi tên thu gọn `(v)` bên góc phải dòng tiêu đề VNeID khi tách tuyến tính 2 cột, khóa chặt điều kiện quét ngược dòng và tự động chuẩn hóa dấu hành chính (`TỔ 07, ẤP TÂN THÀNH, Xã Tân Tập, Tỉnh Tây Ninh`).
- **Cho phép Admin chỉnh sửa trực tiếp Phòng & Nơi thường trú sau khi AI đọc**: Bấm trực tiếp vào ô **Phòng KTX**, **Phòng tạm trú (AI)**, **Địa chỉ thường trú** hoặc nút **Ảnh / Sửa phòng & ĐC** để sửa nhanh Phòng KTX hiện tại, Phòng tạm trú, Ngày hết hạn và Nơi thường trú, đồng bộ tức thì sang **Data Sinh viên**.
- **Tăng tốc chuyển Tab & cập nhật dữ liệu (0ms Instant Tab Switching & Batch RPC)**: Tích hợp `apiBatchRpc`, bộ nhớ đệm `CacheService` ở Backend và cơ chế **Stale-While-Revalidate + Background Pre-warm + Optimistic State Update** ở Frontend giúp chuyển giữa mọi Tab trong `0ms` không cần chờ tải lại.
