/* ============================================================================
 * LƯU LINK API 1 LẦN KHI TRIỂN KHAI WEB (ÁP DỤNG CHO MỌI TRÌNH DUYỆT & THIẾT BỊ)
 * - Cách 1 (Khuyên dùng trên Cloudflare, không bao giờ bị ghi đè khi cập nhật GitHub):
 *   Vào Cloudflare -> Workers & Pages -> dichvu -> Settings -> Variables and Secrets
 *   -> Add -> Tên biến: GAS_API_URL | Giá trị: https://script.google.com/macros/s/.../exec -> Deploy.
 * - Cách 2 (Ngay trong tệp này trên GitHub):
 *   Dán link .../exec vào giữa cặp nháy đơn ở dòng GAS_API_URL bên dưới rồi Commit lên GitHub.
 * ============================================================================ */
window.KTX_CONFIG = {
  GAS_API_URL: '',
  SOURCE: 'CONFIG_JS'
};
