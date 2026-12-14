# Quản Lý Phí Dịch Vụ & Bãi Xe KTX HCMUE (`dichvu.ktxhcmue.com` — V5.9)

## Lưu Link API (`/exec`) MỘT LẦN DUY NHẤT Khi Triển Khai Web (Áp dụng cho mọi trình duyệt & thiết bị)

Để **mọi máy tính, điện thoại và trình duyệt khác** đều tự kết nối thẳng vào Google Sheets mà **không bao giờ phải nhập lại Link API**, bạn chọn **1 trong 2 cách** sau khi triển khai:

### Cách 1 (Khuyên dùng số 1 — Lưu trên Cloudflare Workers, không bao giờ bị ghi đè khi cập nhật code GitHub)
1. Mở **Cloudflare Dashboard** -> **Workers & Pages** -> chọn **`dichvu`** -> tab **Settings**.
2. Tại mục **Variables and Secrets**, bấm **+ Add**:
   - **Variable name**: `GAS_API_URL`
   - **Value**: Dán link Web App Google Apps Script (`https://script.google.com/macros/s/.../exec`)
3. Bấm **Deploy**. Từ lúc này, `worker.js` sẽ cấp phát tự động cho **100% trình duyệt** và những lần bạn cập nhật code mới lên GitHub sau này cũng **không bao giờ làm mất Link API** (nhờ `"keep_vars": true` trong `wrangler.jsonc`).

### Cách 2 (Lưu trực tiếp trong tệp `config.js` trên GitHub)
- Mở tệp **`config.js`** trên GitHub `tungnthanhcmue/dichvu`, dán link `https://script.google.com/macros/s/.../exec` vào dòng `GAS_API_URL: '...'` rồi bấm **Commit changes** (hoặc tải tệp `config.js` từ **Tab 5 -> Mục 0** rồi tải đè lên GitHub 1 lần).
