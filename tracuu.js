/* ==========================================================================
 * CỔNG TRA CỨU & THANH TOÁN HÓA ĐƠN DỊCH VỤ - BÃI XE KTX HCMUE (ĐỘC LẬP 100%)
 * Tách biệt hoàn toàn khỏi trang Quản trị thudichvu.ktxhcmue.com
 * Chỉ gọi 3 hàm công khai đã che dữ liệu nhạy cảm:
 *   - publicLookupInvoices
 *   - publicGetInvoiceQr
 *   - publicCheckInvoicePaid
 * ========================================================================== */
const DEFAULT_GAS_API_URL = 'https://script.google.com/macros/s/DÁN_LINK_WEB_APP_EXEC_CỦA_BẠN_VÀO_ĐÂY/exec';

let _RUNTIME_SERVER_GAS_URL = '';
let _RUNTIME_CONFIG_PROBED = false;
let _qrPollTimer = null;
let _activeQrMaGD = '';

/* Dữ liệu mẫu chỉ dùng khi mở bản xem trước nội bộ (tự tắt 100% trên tên miền thật *.ktxhcmue.com) */
const PREVIEW_SAMPLE_INVOICES = [
  {
    maGD: 'PT202612-0018',
    ngayLap: '14/12/2026',
    loaiDichVu: 'XE_NOI_TRU_T',
    tenDichVu: 'Xe nội trú - Thẻ chữ T',
    kyMoTa: 'Học kỳ 1 (12/2026 - 03/2027)',
    hanMoi: '31/03/2027',
    mssv: '49.01.104.025',
    hoTen: 'Nguyễn Minh Khôi',
    phong: 'A204',
    soTheXe: 'T018',
    bienSoXe: '59S2-682.19',
    soLuong: 4,
    thanhTien: 400000,
    trangThai: 'CHO_THANH_TOAN',
    ngayThanhToan: ''
  },
  {
    maGD: 'PT202612-0019',
    ngayLap: '14/12/2026',
    loaiDichVu: 'TU_LANH',
    tenDichVu: 'Tiền tủ lạnh',
    kyMoTa: 'Tháng 12/2026 - 01/2027',
    hanMoi: '31/01/2027',
    mssv: '49.01.104.025',
    hoTen: 'Nguyễn Minh Khôi',
    phong: 'A204',
    soTheXe: '',
    bienSoXe: '',
    soLuong: 2,
    thanhTien: 160000,
    trangThai: 'CHO_THANH_TOAN',
    ngayThanhToan: ''
  },
  {
    maGD: 'PT202611-0092',
    ngayLap: '02/11/2026',
    loaiDichVu: 'XE_NOI_TRU_T',
    tenDichVu: 'Xe nội trú - Thẻ chữ T',
    kyMoTa: 'Tháng 11/2026',
    hanMoi: '30/11/2026',
    mssv: '49.01.104.025',
    hoTen: 'Nguyễn Minh Khôi',
    phong: 'A204',
    soTheXe: 'T018',
    bienSoXe: '59S2-682.19',
    soLuong: 1,
    thanhTien: 100000,
    trangThai: 'DA_THU',
    ngayThanhToan: '02/11/2026 09:15'
  }
];

function esc(s) {
  return String(s === undefined || s === null ? '' : s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function showToast(msg) {
  const t = document.getElementById('toast');
  if (!t) return;
  t.textContent = msg;
  t.classList.add('show');
  clearTimeout(window.__toastTimer);
  window.__toastTimer = setTimeout(() => t.classList.remove('show'), 3200);
}

function isProductionWebHost() {
  try {
    const proto = (window.location && window.location.protocol) || '';
    const host = (window.location && window.location.hostname) || '';
    if ((proto === 'https:' || proto === 'http:') && host && host !== 'localhost' && host !== '127.0.0.1' && !host.endsWith('.googleusercontent.com')) {
      return true;
    }
  } catch (e) {}
  return false;
}

function isValidGasExecUrl(u) {
  const s = String(u || '').trim();
  if (!s || /DÁN_LINK|THAY_URL|PASTE_YOUR/i.test(s)) return false;
  return /^https:\/\/script\.google\.com\/(?:a\/macros\/[^/]+\/|a\/[^/]+\/macros\/|macros\/)s\/[A-Za-z0-9_-]{15,}\/(?:exec|dev)(?:\?.*)?$/i.test(s);
}

function normalizePublicGasExecUrl(u) {
  const clean = String(u || '').trim().split('?')[0];
  // Chuẩn hóa link Google Workspace (/a/hcmue.edu.vn/macros/s/ID/exec) về link công khai (/macros/s/ID/exec) để sinh viên dùng Gmail cá nhân không bị chặn đăng nhập trường!
  return clean
    .replace(/^https:\/\/script\.google\.com\/a\/macros\/[^/]+\/s\//i, 'https://script.google.com/macros/s/')
    .replace(/^https:\/\/script\.google\.com\/a\/[^/]+\/macros\/s\//i, 'https://script.google.com/macros/s/');
}

function getEffectiveGasApiUrl() {
  if (window.KTX_CONFIG && isValidGasExecUrl(window.KTX_CONFIG.GAS_API_URL)) {
    return normalizePublicGasExecUrl(window.KTX_CONFIG.GAS_API_URL);
  }
  if (isValidGasExecUrl(_RUNTIME_SERVER_GAS_URL)) {
    return normalizePublicGasExecUrl(_RUNTIME_SERVER_GAS_URL);
  }
  if (typeof DEFAULT_GAS_API_URL !== 'undefined' && isValidGasExecUrl(DEFAULT_GAS_API_URL)) {
    return normalizePublicGasExecUrl(DEFAULT_GAS_API_URL);
  }
  return '';
}

async function ensureGlobalGasConfigLoaded() {
  if (_RUNTIME_CONFIG_PROBED || getEffectiveGasApiUrl()) return;
  _RUNTIME_CONFIG_PROBED = true;
  if (!isProductionWebHost()) return;
  try {
    const r = await fetch(window.location.origin + '/api-config.json?t=' + Date.now(), { cache: 'no-store' });
    if (r && r.ok) {
      const d = await r.json();
      if (d && isValidGasExecUrl(d.gasApiUrl)) {
        _RUNTIME_SERVER_GAS_URL = String(d.gasApiUrl).trim().split('?')[0];
        if (!window.KTX_CONFIG) window.KTX_CONFIG = {};
        window.KTX_CONFIG.GAS_API_URL = _RUNTIME_SERVER_GAS_URL;
      }
    }
  } catch (e) {}
}

function stripAccents(str) {
  return String(str || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'D');
}

function tlv(id, val) {
  const s = String(val || '');
  return id + String(s.length).padStart(2, '0') + s;
}

function crc16(str) {
  let crc = 0xffff;
  for (let i = 0; i < str.length; i++) {
    crc ^= str.charCodeAt(i) << 8;
    for (let j = 0; j < 8; j++) {
      crc = (crc & 0x8000) ? (((crc << 1) ^ 0x1021) & 0xffff) : ((crc << 1) & 0xffff);
    }
  }
  return crc.toString(16).toUpperCase().padStart(4, '0');
}

function buildEmvVietQr(bankBin, accountNumber, amount, content) {
  const bin = String(bankBin || '970403').trim();
  const acc = String(accountNumber || '060288996688').replace(/\s+/g, '');
  const amt = Math.max(0, Math.round(Number(amount) || 0));
  const cleanContent = stripAccents(content || '').toUpperCase().replace(/[^A-Z0-9 ]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 25);
  const merchant = tlv('00', 'A000000727') + tlv('01', tlv('00', bin) + tlv('01', acc)) + tlv('02', 'QRIBFTTA');
  const base =
    tlv('00', '01') +
    tlv('01', amt > 0 ? '12' : '11') +
    tlv('38', merchant) +
    tlv('53', '704') +
    (amt > 0 ? tlv('54', String(amt)) : '') +
    tlv('58', 'VN') +
    (cleanContent ? tlv('62', tlv('08', cleanContent)) : '') +
    '6304';
  return base + crc16(base);
}

async function publicApiCall(action, payload) {
  if (!getEffectiveGasApiUrl()) {
    await ensureGlobalGasConfigLoaded();
  }
  const gasUrl = getEffectiveGasApiUrl();
  if (!gasUrl) {
    if (!isProductionWebHost()) {
      return simulatePreviewApi(action, payload);
    }
    return {
      ok: false,
      message: 'Cổng tra cứu đang bảo trì kết nối máy chủ. Quản trị viên vui lòng cấu hình biến GAS_API_URL trên Cloudflare hoặc config.js.'
    };
  }

  const controller = typeof AbortController !== 'undefined' ? new AbortController() : null;
  const timer = controller ? setTimeout(() => controller.abort(), 35000) : null;
  try {
    const resp = await fetch(gasUrl, {
      method: 'POST',
      mode: 'cors',
      redirect: 'follow',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify({ action, payload, token: '' }),
      signal: controller ? controller.signal : undefined
    });
    if (timer) clearTimeout(timer);
    const txt = await resp.text();
    return JSON.parse(txt);
  } catch (err) {
    if (timer) clearTimeout(timer);
    throw new Error('Không thể kết nối máy chủ tra cứu. Vui lòng thử lại sau ít giây.');
  }
}

function simulatePreviewApi(action, payload) {
  if (action === 'publicLookupInvoices') {
    const q = String((payload && payload.query) || '').trim().toLowerCase();
    const hits = PREVIEW_SAMPLE_INVOICES.filter(x =>
      x.maGD.toLowerCase() === q ||
      x.mssv.toLowerCase() === q ||
      (x.soTheXe && x.soTheXe.toLowerCase() === q) ||
      (x.bienSoXe && x.bienSoXe.toLowerCase().replace(/[^a-z0-9]/g, '') === q.replace(/[^a-z0-9]/g, ''))
    );
    if (!hits.length) {
      return { ok: false, message: 'Không tìm thấy hóa đơn khớp với "' + payload.query + '". Hãy thử bấm mã mẫu 49.01.104.025 hoặc T018.' };
    }
    return {
      ok: true,
      unpaidInvoices: hits.filter(x => x.trangThai === 'CHO_THANH_TOAN'),
      recentPaidInvoices: hits.filter(x => x.trangThai !== 'CHO_THANH_TOAN')
    };
  }
  if (action === 'publicGetInvoiceQr') {
    const hit = PREVIEW_SAMPLE_INVOICES.find(x => x.maGD.toUpperCase() === String(payload.maGD || '').toUpperCase());
    if (!hit) return { ok: false, message: 'Không tìm thấy mã hóa đơn.' };
    if (hit.trangThai !== 'CHO_THANH_TOAN') {
      return { ok: true, alreadyPaid: true, maGD: hit.maGD, hanMoi: hit.hanMoi, message: 'Hóa đơn ' + hit.maGD + ' đã thanh toán!' };
    }
    const content = 'KTX ' + hit.maGD;
    return {
      ok: true,
      maGD: hit.maGD,
      amount: hit.thanhTien,
      hanMoi: hit.hanMoi,
      bankName: 'Sacombank (Ngân hàng TMCP Sài Gòn Thương Tín)',
      bankBin: '970403',
      accountNumber: '060288996688',
      accountName: 'KY TUC XA DHSP TPHCM',
      transferContent: content,
      provider: 'BANKOPENAPI',
      qrPayload: buildEmvVietQr('970403', '060288996688', hit.thanhTien, content),
      isPreviewSample: true
    };
  }
  if (action === 'publicCheckInvoicePaid') {
    const hit = PREVIEW_SAMPLE_INVOICES.find(x => x.maGD.toUpperCase() === String(payload.maGD || '').toUpperCase());
    const paid = hit && hit.trangThai !== 'CHO_THANH_TOAN';
    return {
      ok: true,
      paid: Boolean(paid),
      maGD: hit ? hit.maGD : payload.maGD,
      hanMoi: hit ? hit.hanMoi : '',
      message: paid ? ('Đã gạch nợ thành công hóa đơn ' + hit.maGD + '!') : 'Đang chờ ngân hàng xác nhận giao dịch...'
    };
  }
  return { ok: false, message: 'Yêu cầu không hợp lệ.' };
}

function stopQrPolling() {
  if (_qrPollTimer) {
    clearInterval(_qrPollTimer);
    _qrPollTimer = null;
  }
}

function renderQrSvg(payloadStr) {
  if (!payloadStr) return '<div style="padding:20px;color:var(--danger);">Thiếu dữ liệu mã QR</div>';
  if (typeof qrcode === 'function') {
    const qr = qrcode(0, 'M');
    qr.addData(payloadStr);
    qr.make();
    return qr.createSvgTag({ cellSize: 4, margin: 2, scalable: true });
  }
  return '<div style="padding:14px;font-size:12px;word-break:break-all;"><code>' + esc(payloadStr) + '</code></div>';
}

function copyVal(val, label) {
  const text = String(val || '').trim();
  if (!text) return;
  const done = () => showToast('Đã sao chép ' + label + ': ' + text);
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(text).then(done).catch(() => fallbackCopy(text, done));
  } else {
    fallbackCopy(text, done);
  }
}

function fallbackCopy(text, cb) {
  const ta = document.createElement('textarea');
  ta.value = text;
  ta.style.position = 'fixed';
  ta.style.left = '-9999px';
  document.body.appendChild(ta);
  ta.select();
  try { document.execCommand('copy'); if (cb) cb(); } catch (e) {}
  document.body.removeChild(ta);
}

function quickSearchSample(q) {
  const inp = document.getElementById('inpLookupQuery');
  if (inp) inp.value = q;
  runInvoiceLookup();
}

async function runInvoiceLookup(autoOpenMaGD = '') {
  stopQrPolling();
  const inp = document.getElementById('inpLookupQuery');
  const resArea = document.getElementById('lookupResultsArea');
  const qrArea = document.getElementById('qrPaymentPanel');
  const btn = document.getElementById('btnRunLookup');

  const q = (inp ? inp.value : '').trim();
  if (qrArea) {
    qrArea.classList.add('hidden');
    qrArea.innerHTML = '';
  }
  if (!q) {
    showToast('Vui lòng nhập MSSV, Số thẻ xe, Biển số xe hoặc Mã phiếu thu.');
    if (inp) inp.focus();
    return;
  }

  if (btn) { btn.disabled = true; btn.textContent = '⏳ Đang tìm...'; }
  resArea.innerHTML = '<div style="padding:18px;text-align:center;color:var(--muted);font-size:13.5px;">🔍 Đang kiểm tra hóa đơn trên hệ thống KTX...</div>';

  try {
    const res = await publicApiCall('publicLookupInvoices', { query: q });
    if (!res.ok) {
      if (autoOpenMaGD && q.toUpperCase() !== autoOpenMaGD.toUpperCase()) {
        if (inp) inp.value = autoOpenMaGD;
        return await runInvoiceLookup(autoOpenMaGD);
      }
      resArea.innerHTML =
        '<div style="margin-top:14px;padding:13px 14px;background:#fef2f2;border:1px solid #fecaca;border-radius:11px;color:#b91c1c;font-size:13px;">' +
        esc(res.message) + '</div>';
      return;
    }

    const unpaid = res.unpaidInvoices || [];
    const paid = res.recentPaidInvoices || [];
    let html = '<div style="margin-top:16px;">';

    if (unpaid.length > 0) {
      html += '<div class="section-heading" style="color:var(--warning);">⏳ Hóa đơn chờ thanh toán (' + unpaid.length + ')</div>';
      html += unpaid.map(inv => {
        return (
          '<div class="invoice-item" id="invCard_' + esc(inv.maGD) + '">' +
            '<div class="invoice-top">' +
              '<div>' +
                '<strong style="color:var(--primary);font-size:14px;">' + esc(inv.maGD) + '</strong> ' +
                '<span class="badge badge-service">' + esc(inv.tenDichVu) + '</span>' +
              '</div>' +
              '<span class="amount-tag">' + Number(inv.thanhTien || 0).toLocaleString('vi-VN') + ' VNĐ</span>' +
            '</div>' +
            '<div class="invoice-meta">' +
              'Họ tên: <strong>' + esc(inv.hoTen || '-') + '</strong>' +
              (inv.mssv ? (' • MSSV: <strong>' + esc(inv.mssv) + '</strong>') : '') +
              (inv.phong ? (' • Phòng: <strong>' + esc(inv.phong) + '</strong>') : '') +
              (inv.soTheXe ? ('<br>Số thẻ xe: <strong>' + esc(inv.soTheXe) + '</strong>') : '') +
              (inv.bienSoXe ? (' • Biển số: <strong>' + esc(inv.bienSoXe) + '</strong>') : '') +
              '<br>Kỳ thu: ' + esc(inv.kyMoTa || '-') +
              ' • Hạn mới sau thanh toán: <strong style="color:var(--success);">' + esc(inv.hanMoi || '-') + '</strong>' +
            '</div>' +
            '<div style="margin-top:10px;display:flex;justify-content:flex-end;">' +
              '<button type="button" class="btn btn-primary" onclick="openInvoiceVietQr(\'' + esc(inv.maGD) + '\')">📱 Lấy mã VietQR thanh toán</button>' +
            '</div>' +
          '</div>'
        );
      }).join('');
    } else {
      html +=
        '<div style="padding:14px;background:#f0fdf4;border:1.5px solid #86efac;border-radius:12px;color:#166534;font-size:13.5px;font-weight:700;">' +
        '✅ Bạn không còn hóa đơn nào chưa thanh toán!' +
        '</div>';
    }

    if (paid.length > 0) {
      html += '<div class="paid-history-box">';
      html += '<div class="section-heading" style="color:var(--success);font-size:12.5px;">✅ Hóa đơn đã thanh toán gần đây</div>';
      html += paid.map(p =>
        '<div class="paid-row">' +
          '<div>' +
            '<strong>' + esc(p.maGD) + '</strong> • ' + esc(p.tenDichVu) +
            (p.soTheXe ? (' (Thẻ ' + esc(p.soTheXe) + ')') : '') +
            '<div style="font-size:11.5px;color:var(--muted);">Hạn hiệu lực: <strong style="color:var(--success);">' + esc(p.hanMoi || '-') + '</strong>' +
            (p.ngayThanhToan ? (' • Thanh toán: ' + esc(p.ngayThanhToan)) : '') + '</div>' +
          '</div>' +
          '<span class="badge badge-paid">' + Number(p.thanhTien || 0).toLocaleString('vi-VN') + ' đ</span>' +
        '</div>'
      ).join('');
      html += '</div>';
    }

    html += '</div>';
    resArea.innerHTML = html;

    if (autoOpenMaGD) {
      const exactUnpaid = unpaid.find(x => x.maGD.toUpperCase() === autoOpenMaGD.toUpperCase());
      openInvoiceVietQr(exactUnpaid ? exactUnpaid.maGD : autoOpenMaGD);
    } else if (unpaid.length === 1) {
      openInvoiceVietQr(unpaid[0].maGD);
    }
  } catch (err) {
    resArea.innerHTML =
      '<div style="margin-top:14px;padding:13px;background:#fef2f2;border:1px solid #fecaca;border-radius:11px;color:#b91c1c;font-size:13px;">' +
      esc(err.message || err) + '</div>';
  } finally {
    if (btn) { btn.disabled = false; btn.textContent = '🔍 Tra cứu'; }
  }
}

async function openInvoiceVietQr(maGD) {
  stopQrPolling();
  _activeQrMaGD = maGD;
  document.querySelectorAll('.invoice-item').forEach(el => el.classList.remove('active-qr'));
  const activeCard = document.getElementById('invCard_' + maGD);
  if (activeCard) activeCard.classList.add('active-qr');

  const qrArea = document.getElementById('qrPaymentPanel');
  if (!qrArea) return;
  qrArea.classList.remove('hidden');
  qrArea.innerHTML = '<div style="padding:20px;text-align:center;color:var(--muted);font-size:13.5px;">⚡ Đang tạo mã VietQR chuẩn NAPAS 24/7...</div>';

  try {
    const res = await publicApiCall('publicGetInvoiceQr', { maGD });
    if (!res.ok) {
      qrArea.innerHTML = '<div style="padding:12px;color:var(--danger);font-size:13px;">' + esc(res.message) + '</div>';
      return;
    }
    if (res.alreadyPaid) {
      qrArea.innerHTML =
        '<div style="padding:16px;background:#ecfdf5;border:2px solid #10b981;border-radius:12px;text-align:center;color:#047857;font-weight:700;">' +
        '✅ ' + esc(res.message) + ' (Hạn mới: ' + esc(res.hanMoi || '-') + ')' +
        '</div>';
      return;
    }

    const isBoa = res.provider === 'BANKOPENAPI';
    qrArea.innerHTML =
      '<div style="text-align:center;">' +
        '<div style="font-size:14px;font-weight:800;color:var(--primary);margin-bottom:4px;">QUÉT MÃ VIETQR THANH TOÁN PHIẾU ' + esc(res.maGD) + '</div>' +
        '<div style="margin-bottom:10px;">' +
          (isBoa
            ? '<span class="badge badge-ev">⚡ Tự động gạch nợ 24/7 sau khi chuyển khoản</span>'
            : '<span class="badge badge-mode">Mã chuẩn NAPAS VietQR 24/7</span>') +
        '</div>' +
        '<div class="qr-svg-wrap">' + renderQrSvg(res.qrPayload) + '</div>' +
      '</div>' +
      '<div class="bank-table">' +
        '<div class="copy-row"><span>Ngân hàng: <strong>' + esc(res.bankName || '-') + '</strong></span></div>' +
        '<div class="copy-row">' +
          '<span>Số tài khoản: <strong style="color:var(--primary);">' + esc(res.accountNumber || '-') + '</strong></span>' +
          '<button type="button" class="btn btn-outline" onclick="copyVal(\'' + esc(res.accountNumber) + '\', \'Số tài khoản\')">Sao chép</button>' +
        '</div>' +
        '<div class="copy-row"><span>Chủ tài khoản: <strong>' + esc(res.accountName || '-') + '</strong></span></div>' +
        '<div class="copy-row">' +
          '<span>Số tiền: <strong style="color:var(--danger);font-size:15px;">' + Number(res.amount || 0).toLocaleString('vi-VN') + ' VNĐ</strong></span>' +
          '<button type="button" class="btn btn-outline" onclick="copyVal(\'' + esc(res.amount) + '\', \'Số tiền\')">Sao chép</button>' +
        '</div>' +
        '<div class="copy-row">' +
          '<span>Nội dung CK: <strong style="color:#0f766e;background:#ccfbf1;padding:3px 7px;border-radius:6px;">' + esc(res.transferContent || '-') + '</strong></span>' +
          '<button type="button" class="btn btn-outline" onclick="copyVal(\'' + esc(res.transferContent) + '\', \'Nội dung chuyển khoản\')">Sao chép</button>' +
        '</div>' +
      '</div>' +
      '<div style="font-size:12px;color:var(--warning);margin-top:10px;text-align:center;font-weight:600;line-height:1.45;">' +
        '⚠️ Mở ứng dụng Ngân hàng hoặc Ví điện tử quét mã QR để điền sẵn chính xác số tiền và nội dung <code>' + esc(res.transferContent || '') + '</code>. Sau khi thanh toán, hạn mới sẽ nâng lên <strong>' + esc(res.hanMoi || '-') + '</strong>.' +
      '</div>' +
      '<div style="display:flex;flex-direction:column;gap:8px;margin-top:12px;">' +
        (res.hostedUrl
          ? '<a href="' + esc(res.hostedUrl) + '" target="_blank" rel="noopener" class="btn btn-outline" style="padding:10px;text-decoration:none;font-size:13px;">🔗 Mở trang thanh toán trực tuyến (Mở nhanh App Ngân hàng)</a>'
          : '') +
        '<button type="button" class="btn btn-success" onclick="checkPaidStatusNow(\'' + esc(res.maGD) + '\', false)">🔄 Tôi đã chuyển khoản — Kiểm tra gạch nợ ngay</button>' +
        (res.isPreviewSample
          ? '<button type="button" class="btn btn-outline" onclick="simulatePreviewPaid(\'' + esc(res.maGD) + '\')">🧪 Giả lập ngân hàng vừa báo có (Xem thử gạch nợ tự động)</button>'
          : '') +
      '</div>';

    qrArea.scrollIntoView({ behavior: 'smooth', block: 'nearest' });

    _qrPollTimer = setInterval(() => {
      checkPaidStatusNow(res.maGD, true);
    }, 10000);
  } catch (err) {
    qrArea.innerHTML = '<div style="padding:12px;color:var(--danger);font-size:13px;">' + esc(err.message || err) + '</div>';
  }
}

function simulatePreviewPaid(maGD) {
  const hit = PREVIEW_SAMPLE_INVOICES.find(x => x.maGD.toUpperCase() === String(maGD || '').toUpperCase());
  if (hit) {
    hit.trangThai = 'DA_THU';
    hit.ngayThanhToan = '14/12/2026 16:20';
  }
  checkPaidStatusNow(maGD, false);
}

async function checkPaidStatusNow(maGD, silent) {
  try {
    const res = await publicApiCall('publicCheckInvoicePaid', { maGD });
    if (res && res.ok && res.paid) {
      stopQrPolling();
      const qrArea = document.getElementById('qrPaymentPanel');
      if (qrArea) {
        qrArea.innerHTML =
          '<div style="padding:18px;background:#ecfdf5;border:2px solid #10b981;border-radius:12px;text-align:center;">' +
            '<div style="font-size:16px;font-weight:800;color:#047857;margin-bottom:6px;">✅ ĐÃ THANH TOÁN &amp; GẠCH NỢ THÀNH CÔNG!</div>' +
            '<div style="font-size:13.5px;color:#065f46;">Phiếu thu <strong>' + esc(res.maGD) + '</strong> đã được xác nhận thanh toán.</div>' +
            '<div style="font-size:14px;color:#047857;margin-top:5px;">Hạn dịch vụ mới: <strong>' + esc(res.hanMoi || 'Đã cập nhật') + '</strong></div>' +
          '</div>';
      }
      showToast(res.message || 'Đã gạch nợ thành công!');
      const q = (document.getElementById('inpLookupQuery').value || '').trim();
      if (q) {
        const refreshed = await publicApiCall('publicLookupInvoices', { query: q });
        if (refreshed && refreshed.ok && (refreshed.unpaidInvoices || []).length === 0) {
          document.getElementById('lookupResultsArea').innerHTML =
            '<div style="margin-top:14px;padding:14px;background:#f0fdf4;border:1.5px solid #86efac;border-radius:12px;color:#166534;font-size:13.5px;font-weight:700;">' +
            '✅ Tất cả hóa đơn của bạn đã được thanh toán &amp; cập nhật hạn mới!' +
            '</div>';
        }
      }
    } else if (!silent) {
      showToast((res && res.message) || 'Hệ thống đang chờ xác nhận giao dịch từ ngân hàng...');
    }
  } catch (e) {}
}

window.addEventListener('DOMContentLoaded', () => {
  if (!isProductionWebHost()) {
    const demoBar = document.getElementById('previewSampleBar');
    if (demoBar) demoBar.classList.remove('hidden');
  }
  try {
    const sp = new URLSearchParams(window.location.search || '');
    const pay = (sp.get('pay') || sp.get('maGD') || '').trim();
    const mssv = (sp.get('mssv') || sp.get('q') || '').trim();
    if (pay || mssv) {
      const inp = document.getElementById('inpLookupQuery');
      if (inp) inp.value = mssv || pay;
      runInvoiceLookup(pay);
    }
  } catch (e) {}
});
