/* ==========================================================================
 * CLOUDFLARE WORKER V6.0 — PHÂN TÁCH CỔNG NỘI Bộ (thudichvu) & LINK PHỤ TRA CỨU
 * - Nếu gắn thêm Custom Domain phụ (VD: tracuu.ktxhcmue.com, thanhtoan.ktxhcmue.com, hoadon.ktxhcmue.com)
 *   vào cùng Worker này: hệ thống CHỈ phục vụ trang Tra cứu Hóa đơn (tracuu.html) và CHẶN hoàn toàn
 *   trang Quản trị (index.html / app.js) trên link phụ!
 * - Đồng thời cấp phát biến GAS_API_URL cho cả 2 cổng từ Cloudflare Variables & Secrets.
 * ========================================================================== */
function isSecondaryLookupHost(hostname) {
  const h = String(hostname || '').toLowerCase();
  return h.startsWith('tracuu') || h.startsWith('tra-cuu') || h.startsWith('thanhtoan') || h.startsWith('hoadon') || h.startsWith('sv.');
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const isLookupOnlyDomain = isSecondaryLookupHost(url.hostname);
    const rawEnvUrl = String((env && (env.GAS_API_URL || env.API_URL || env.VITE_GAS_API_URL)) || '').trim();
    const cleanEnvUrl = (rawEnvUrl && !/DÁN_LINK|THAY_URL|PASTE_YOUR/i.test(rawEnvUrl))
      ? rawEnvUrl.split('?')[0]
      : '';

    if (url.pathname === '/api-config.json') {
      return new Response(JSON.stringify({
        ok: true,
        gasApiUrl: cleanEnvUrl,
        source: cleanEnvUrl ? 'CLOUDFLARE_ENV' : 'STATIC_FILES'
      }), {
        status: 200,
        headers: {
          'Content-Type': 'application/json; charset=utf-8',
          'Cache-Control': 'no-store, max-age=0, must-revalidate'
        }
      });
    }

    if (url.pathname === '/config.js') {
      if (cleanEnvUrl) {
        const js =
          'window.KTX_CONFIG = {\n' +
          '  GAS_API_URL: ' + JSON.stringify(cleanEnvUrl) + ',\n' +
          '  SOURCE: "CLOUDFLARE_ENV"\n' +
          '};\n';
        return new Response(js, {
          status: 200,
          headers: {
            'Content-Type': 'application/javascript; charset=utf-8',
            'Cache-Control': 'no-store, max-age=0, must-revalidate'
          }
        });
      }
      if (env && env.ASSETS) {
        const resp = await env.ASSETS.fetch(request);
        const headers = new Headers(resp.headers);
        headers.set('Cache-Control', 'no-store, max-age=0, must-revalidate');
        return new Response(resp.body, { status: resp.status, headers });
      }
    }

    // Nếu truy cập từ tên miền phụ dành cho Sinh viên (VD: tracuu.ktxhcmue.com):
    // Khóa hoàn toàn trang Quản trị nội bộ, chỉ mở trang Tra cứu Hóa đơn!
    if (isLookupOnlyDomain) {
      if (url.pathname === '/index.html' || url.pathname === '/app.js' || url.pathname === '/style.css') {
        return new Response('Not Found', { status: 404 });
      }
      if (url.pathname === '/' || url.pathname === '/tracuu' || url.pathname === '/tracuu/') {
        const rewritten = new URL(request.url);
        rewritten.pathname = '/tracuu.html';
        return env.ASSETS.fetch(new Request(rewritten.toString(), request));
      }
    }

    // Đường dẫn phụ /tracuu nếu mở trực tiếp
    if (url.pathname === '/tracuu' || url.pathname === '/tracuu/') {
      const rewritten = new URL(request.url);
      rewritten.pathname = '/tracuu.html';
      return env.ASSETS.fetch(new Request(rewritten.toString(), request));
    }

    if (env && env.ASSETS) {
      return env.ASSETS.fetch(request);
    }
    return new Response('Not Found', { status: 404 });
  }
};
