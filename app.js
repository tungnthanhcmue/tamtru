/* ==========================================================================
 * KẾT NỐI TRỰC TIẾP API GOOGLE APPS SCRIPT (V5.5 DIRECT TURBO — KHÔNG CHẶN)
 * Cách 1: Dán link Web App (.../exec) vào DEFAULT_GAS_API_URL ở dòng 6 bên dưới (hoặc trong config.js).
 * Cách 2: Đăng nhập Admin -> vào Tab 5 Cài đặt -> Mục 0 để dán link & xuất tệp app.js.
 * ========================================================================== */
const DEFAULT_GAS_API_URL = 'https://script.google.com/macros/s/DÁN_LINK_WEB_APP_EXEC_CỦA_BẠN_VÀO_ĐÂY/exec';

const TOKEN_KEY = 'KTX_HCMUE_FEE_SESSION_V52';
    const IDLE_TIMEOUT_MS = 30 * 60 * 1000; // Tự động khóa phiên sau 30 phút không thao tác
    const ROLE_NAMES = { admin: 'Admin', nguoi_thanh_toan: 'Người bấm thanh toán', ke_toan: 'Kế toán', chuyen_vien: 'Chuyên viên', nhan_vien: 'Nhân viên' };

    const SERVICE_NAMES = {
      XE_NOI_TRU_T: 'Xe nội trú - Thẻ chữ T',
      XE_NOI_TRU_S: 'Xe nội trú - Thẻ chữ S',
      XE_NOI_TRU_NAM: 'Xe nội trú - Thẻ chữ T',
      XE_NOI_TRU_NU: 'Xe nội trú - Thẻ chữ S',
      XE_NOI_TRU: 'Xe nội trú',
      SAC_DIEN: '⚡ Sạc xe điện (Tháng)',
      XE_NGOAI_1: 'Xe ngoài - Loại 1',
      XE_NGOAI_2: 'Xe ngoài - Loại 2',
      XE_NGOAI_3: 'Xe ngoài - Loại 3',
      XE_NGOAI_4: 'Xe ngoài - Loại 4 (Sacombank)',
      XE_NGOAI: 'Xe ngoài (Loại 1)',
      XE_KHACH_AV: 'Xe khách Tiếng Anh (AV)',
      XE_KHACH_TA: 'Xe khách Tiếng Anh (TA)',
      TU_LANH: 'Tiền tủ lạnh',
      HS_MOI: 'Hồ sơ SV mới',
      MAY_GIAT: 'Tiền máy giặt',
      XE_LUOT: 'Tiền xe lượt'
    };

    const VEHICLE_TYPE_NAMES = {
      XE_NOI_TRU_T: 'Thẻ chữ T - Bãi trước (T001–T399)',
      XE_NOI_TRU_S: 'Thẻ chữ S - Bãi sau (S001–S999)',
      XE_NOI_TRU_NAM: 'Thẻ chữ T - Bãi trước (T001–T399)',
      XE_NOI_TRU_NU: 'Thẻ chữ S - Bãi sau (S001–S999)',
      XE_NGOAI_1: 'Xe ngoài - Loại 1 (T401–T599)',
      XE_NGOAI_2: 'Xe ngoài - Loại 2 (T401–T599)',
      XE_NGOAI_3: 'Xe ngoài - Loại 3 (T401–T599)',
      XE_NGOAI_4: 'Xe ngoài - Loại 4 - Sacombank (T401–T599)',
      XE_KHACH_AV: 'Xe khách Tiếng Anh - AV (Miễn phí)',
      XE_KHACH_TA: 'Xe khách Tiếng Anh - TA (Miễn phí)'
    };

    const MODE_SHORT = {
      MOT_THANG: '1 tháng', NHIEU_THANG: 'Nhiều tháng', HOC_KY: 'Học kỳ', LE: 'Theo lượt/HS'
    };

    const SETTING_KEYS = [
      'TIEU_DE_DANG_NHAP', 'MO_TA_DANG_NHAP',
      'HAN_CUOI_DOT_THU', 'TU_DONG_TAO_PHIEU_XE_MOI', 'TU_DONG_GUI_MAIL_XE_MOI',
      'GIA_XE_NOI_TRU', 'GIA_SAC_DIEN', 'GIA_XE_NGOAI_1', 'GIA_XE_NGOAI_2', 'GIA_XE_NGOAI_3', 'GIA_XE_NGOAI_4',
      'GIA_XE_LUOT', 'GIA_TU_LANH', 'GIA_HS_MOI', 'GIA_MAY_GIAT',
      'THE_NAM_TIEN_TO', 'THE_NAM_TU', 'THE_NAM_DEN',
      'THE_NU_TIEN_TO', 'THE_NU_TU', 'THE_NU_DEN',
      'THE_NGOAI_TIEN_TO', 'THE_NGOAI_TU', 'THE_NGOAI_DEN',
      'THE_AV_TIEN_TO', 'THE_AV_TU', 'THE_AV_DEN',
      'THE_TA_TIEN_TO', 'THE_TA_TU', 'THE_TA_DEN',
      'HK1_TEN', 'HK1_TU_NGAY', 'HK1_DEN_NGAY', 'HK1_SO_THANG',
      'HK2_TEN', 'HK2_TU_NGAY', 'HK2_DEN_NGAY', 'HK2_SO_THANG',
      'HKHE_TEN', 'HKHE_TU_NGAY', 'HKHE_DEN_NGAY', 'HKHE_SO_THANG',
      'LINK_THANH_TOAN', 'TEN_NGUOI_GUI_MAIL', 'TIEU_DE_MAIL_THANH_TOAN', 'NOI_DUNG_MAIL_THANH_TOAN',
      'QUYEN_BAM_THANH_TOAN', 'DS_USER_BAM_THANH_TOAN',
      'BANKOPENAPI_ENABLED', 'BANKOPENAPI_BASE_URL', 'BANKOPENAPI_BANK_ACCOUNT_ID',
      'NGAN_HANG_BIN', 'NGAN_HANG_TEN', 'NGAN_HANG_STK', 'NGAN_HANG_CHU_TK',
      'TIEU_DE_MAIL_XE', 'NOI_DUNG_MAIL_XE'
    ];

    function safeStorageGet(k) {
      try { return localStorage.getItem(k) || ''; } catch (e) { return ''; }
    }
    function safeStorageSet(k, v) {
      try { localStorage.setItem(k, v); } catch (e) {}
    }
    function safeStorageRemove(k) {
      try { localStorage.removeItem(k); } catch (e) {}
      try { sessionStorage.removeItem(k); } catch (e) {}
    }

    let STATE = {
      token: safeStorageGet(TOKEN_KEY),
      todayStr: '',
      user: null,
      settings: {},
      rooms: [],
      students: [],
      vehicles: [],
      transactions: [],
      paymentHistory: [],
      webAppUrl: '',
      webhookUrl: '',
      bankOpenApiMeta: {},
      securityMeta: null,
      securityAuditLogs: [],
      users: [],
      mailQuota: 0,
      syncReport: null,
      oldVehSyncReport: null,
      dataSvPreview: [],
      apiXePreview: [],
      apiXeSyncReport: null,
      billingMode: 'MOT_THANG'
    };

    let _confirmResolver = null;
    function openConfirmModal(msg) {
      document.getElementById('confirmModalMsg').textContent = msg;
      $cls('confirmModal').add('show');
      return new Promise(resolve => { _confirmResolver = resolve; });
    }
    function resolveConfirmModal(ok) {
      $cls('confirmModal').remove('show');
      if (_confirmResolver) {
        const fn = _confirmResolver;
        _confirmResolver = null;
        fn(ok);
      }
    }
    function $cls(id) {
      const el = document.getElementById(id);
      return el ? el.classList : { add(){}, remove(){}, toggle(){}, contains(){ return false; } };
    }
    let _LAST_LOGIN_CREDS = null;
    function closeModal(id) {
      $cls(id).remove('show');
    }

    function isGasEnv() {
      return typeof google !== 'undefined' && google && google.script && google.script.run;
    }

    function isSameOriginGatewayEnv() {
      if (isGasEnv()) return false;
      try {
        const proto = (window.location && window.location.protocol) || '';
        const host = (window.location && window.location.hostname) || '';
        if ((proto === 'https:' || proto === 'http:') && host && host !== 'localhost' && host !== '127.0.0.1') {
          return true;
        }
      } catch (e) {}
      return false;
    }

    let _idleTimer = null;
    function resetIdleWatchdog() {}

    ['mousemove', 'keydown', 'click', 'touchstart'].forEach(evtName => {
      window.addEventListener(evtName, () => { if (STATE.token) resetIdleWatchdog(); }, { passive: true });
    });

    const LOGIN_BRANDING_CACHE_KEY = 'KTX_LOGIN_BRANDING_V61';
    const DEFAULT_LOGIN_TITLE = 'KÝ TÚC XÁ HCMUE';
    const DEFAULT_LOGIN_SUBTITLE = 'Hệ Thống Quản Lý Phí Dịch Vụ & Bãi Xe';

    function getSavedLoginBranding() {
      let title = (window.KTX_CONFIG && window.KTX_CONFIG.LOGIN_TITLE) ? String(window.KTX_CONFIG.LOGIN_TITLE).trim() : '';
      let subtitle = (window.KTX_CONFIG && window.KTX_CONFIG.LOGIN_SUBTITLE !== undefined && window.KTX_CONFIG.LOGIN_SUBTITLE !== '')
        ? String(window.KTX_CONFIG.LOGIN_SUBTITLE).trim()
        : '';
      if (STATE && STATE.settings) {
        if (STATE.settings.TIEU_DE_DANG_NHAP) title = String(STATE.settings.TIEU_DE_DANG_NHAP).trim();
        if (STATE.settings.MO_TA_DANG_NHAP !== undefined && STATE.settings.MO_TA_DANG_NHAP !== '') {
          subtitle = String(STATE.settings.MO_TA_DANG_NHAP).trim();
        }
      }
      if (!title || !subtitle) {
        try {
          const raw = localStorage.getItem(LOGIN_BRANDING_CACHE_KEY);
          if (raw) {
            const parsed = JSON.parse(raw);
            if (!title && parsed && parsed.title) title = String(parsed.title).trim();
            if (!subtitle && parsed && parsed.subtitle !== undefined) subtitle = String(parsed.subtitle).trim();
          }
        } catch (e) {}
      }
      return {
        title: title || DEFAULT_LOGIN_TITLE,
        subtitle: subtitle || DEFAULT_LOGIN_SUBTITLE
      };
    }

    function applyLoginScreenBranding(customTitle, customSubtitle, persistLocal = false) {
      const cur = getSavedLoginBranding();
      const finalTitle = (customTitle !== undefined && String(customTitle).trim() !== '') ? String(customTitle).trim() : cur.title;
      const finalSub = (customSubtitle !== undefined && customSubtitle !== null && String(customSubtitle).trim() !== '')
        ? String(customSubtitle).trim()
        : (customSubtitle === '' ? '' : cur.subtitle);
      const h1 = document.getElementById('uiLoginTitle');
      const p = document.getElementById('uiLoginSubtitle');
      if (h1) h1.textContent = finalTitle;
      if (p) {
        p.textContent = finalSub;
        p.classList.toggle('hidden', !finalSub);
      }
      if (finalTitle) {
        document.title = finalTitle + (finalSub ? (' - ' + finalSub) : '');
      }
      if (persistLocal) {
        try {
          localStorage.setItem(LOGIN_BRANDING_CACHE_KEY, JSON.stringify({ title: finalTitle, subtitle: finalSub }));
        } catch (e) {}
      }
    }

    async function loadPublicLoginBrandingFromServer() {
      try {
        await ensureGlobalGasConfigLoaded();
        if (!isGasEnv() && !getEffectiveGasApiUrl()) return;
        const res = await apiCall('ping', {});
        if (res && res.ok && (res.loginTitle || res.loginSubtitle)) {
          applyLoginScreenBranding(res.loginTitle, res.loginSubtitle, true);
        }
      } catch (e) {}
    }

    window.addEventListener('DOMContentLoaded', () => {
      applyLoginScreenBranding();

      if (!isGasEnv() && !isSameOriginGatewayEnv()) {
        const demoBox = document.getElementById('previewDemoBox');
        if (demoBox) demoBox.classList.remove('hidden');
      }

      if (STATE.token) {
        resetIdleWatchdog();
        refreshAllData(true);
      } else {
        loadPublicLoginBrandingFromServer();
      }
    });

    function openChangePasswordModal() {
      document.getElementById('inpCurPass').value = '';
      document.getElementById('inpNewPass').value = '';
      document.getElementById('inpNewPassConfirm').value = '';
      $cls('changePasswordModal').add('show');
    }

    async function submitChangeMyPassword() {
      const currentPassword = document.getElementById('inpCurPass').value;
      const newPassword = document.getElementById('inpNewPass').value;
      const confirmPw = document.getElementById('inpNewPassConfirm').value;
      if (!currentPassword || !newPassword) {
        showToast('Vui lòng nhập mật khẩu hiện tại và mật khẩu mới.');
        return;
      }
      if (newPassword.length < 4) {
        showToast('Mật khẩu mới phải từ 4 ký tự trở lên.');
        return;
      }
      if (newPassword !== confirmPw) {
        showToast('Xác nhận mật khẩu mới không khớp.');
        return;
      }
      try {
        const res = await apiCall('changeMyPassword', { currentPassword, newPassword });
        showToast(res.message);
        if (res.ok) {
          if (res.newToken) {
            STATE.token = res.newToken;
            safeStorageSet(TOKEN_KEY, res.newToken);
          }
          closeModal('changePasswordModal');
        }
      } catch (err) {
        showToast('Lỗi đổi mật khẩu: ' + (err.message || err));
      }
    }

    async function adminUnlockBruteForceUi() {
      try {
        const res = await apiCall('unlockLoginLocks', {});
        showToast(res.message);
      } catch (err) {
        showToast('Lỗi mở khóa: ' + (err.message || err));
      }
    }

    async function forceRotateSessionSecret() {
      const ok = await openConfirmModal('Xoay vòng khóa bí mật phiên sẽ đăng xuất bắt buộc NGAY LẬP TỨC mọi thiết bị khác đang đăng nhập vào hệ thống. Bạn chắc chắn muốn thực hiện?');
      if (!ok) return;
      try {
        const res = await apiCall('rotateSessionSecret', {});
        showToast(res.message);
        if (res.ok && res.newToken) {
          STATE.token = res.newToken;
          safeStorageSet(TOKEN_KEY, res.newToken);
          await refreshAllData(true);
        }
      } catch (err) {
        showToast('Lỗi xoay khóa phiên: ' + (err.message || err));
      }
    }

    function showToast(msg) {
      const el = document.getElementById('toast');
      el.textContent = msg;
      el.style.display = 'block';
      clearTimeout(window._t);
      window._t = setTimeout(() => { el.style.display = 'none'; }, 3800);
    }



    function isFreeGuestType(code) {
      const c = String(code || '').trim().toUpperCase();
      return c === 'XE_KHACH_AV' || c === 'XE_KHACH_TA';
    }

    window.__EXPORT_SELF_APP_JS__ = async function(newExecUrl) {
      try {
        const r = await fetch('./app.js?bust=' + Date.now(), { cache: 'no-store' });
        let src = await r.text();
        src = src.replace(/const\s+DEFAULT_GAS_API_URL\s*=\s*'[^']*'\s*;/, `const DEFAULT_GAS_API_URL = '${newExecUrl}';`);
        const blob = new Blob([src], { type: 'application/javascript;charset=utf-8' });
        const a = document.createElement('a');
        a.href = URL.createObjectURL(blob);
        a.download = 'app.js';
        a.click();
        showToast('Đã tải xuống tệp app.js nhúng sẵn Link API — Bạn chỉ cần tải đè tệp app.js này lên GitHub!');
      } catch (e) {
        copyTextValue(`const DEFAULT_GAS_API_URL = '${newExecUrl}';`, 'DEFAULT_GAS_API_URL');
      }
    };

    async function apiCall(action, payload = {}) {
      if (isGasEnv()) {
        return new Promise((resolve, reject) => {
          google.script.run
            .withSuccessHandler(res => resolve(res))
            .withFailureHandler(err => reject(err))
            .callApi({ action, payload, token: STATE.token });
        });
      }

      if (!getEffectiveGasApiUrl()) {
        await ensureGlobalGasConfigLoaded();
      }
      const activeGasUrl = getEffectiveGasApiUrl();

      if (!activeGasUrl) {
        if (action === 'loginPassword') {
          const em = String((payload && payload.email) || '').trim().toLowerCase();
          if (em.indexOf('admin') === -1) {
            return { ok: false, message: 'Web chưa được gắn cố định Link API khi triển khai. Admin hãy gắn biến GAS_API_URL trên Cloudflare (hoặc dán link vào config.js trên GitHub) 1 lần để mọi trình duyệt tự kết nối.' };
          }
          const adminUser = { email: em, hoTen: 'Admin (Cấu hình kết nối API)', vaiTro: 'admin', canConfirmPayment: true };
          return {
            ok: true,
            token: 'BOOTSTRAP_ADMIN_LOCAL',
            user: adminUser,
            bootstrapNeedsApiUrl: true,
            initialData: {
              ok: true,
              todayStr: isoToVn(todayIso()),
              user: adminUser,
              settings: { QUYEN_BAM_THANH_TOAN: 'admin,ke_toan,nguoi_thanh_toan', NGAN_HANG_BIN: '970403' },
              rooms: [], students: [], vehicles: [], transactions: [], paymentHistory: [], users: [adminUser], mailQuota: 0
            }
          };
        }
        return { ok: false, message: 'Vui lòng gắn link Web App (/exec) tại Tab 5 -> Mục 0 (hoặc dòng 6 tệp app.js / config.js).' };
      }

      const controller = typeof AbortController !== 'undefined' ? new AbortController() : null;
      const timer = controller ? setTimeout(() => controller.abort(), 45000) : null;
      try {
        const resp = await fetch(activeGasUrl, {
          method: 'POST',
          mode: 'cors',
          redirect: 'follow',
          headers: { 'Content-Type': 'text/plain;charset=utf-8' },
          body: JSON.stringify({ action, payload, token: STATE.token }),
          signal: controller ? controller.signal : undefined
        });
        if (timer) clearTimeout(timer);
        const rawText = await resp.text();
        let parsed;
        try {
          parsed = JSON.parse(rawText);
        } catch (parseErr) {
          throw new Error('Google Apps Script chưa trả về JSON. Hãy kiểm tra bản triển khai Web App đã chọn "Ai có quyền truy cập: Bất kỳ ai (Anyone)".');
        }
        return parsed;
      } catch (err) {
        if (timer) clearTimeout(timer);
        if (err && err.name === 'AbortError') {
          throw new Error('Kết nối tới Google Apps Script quá thời gian chờ (45 giây). Vui lòng thử lại.');
        }
        throw err;
      }
    }

    /* ================= TIỆN ÍCH NGÀY THÁNG & CHUẨN HÓA DẢI THẺ T001-T399 / S001-S999 / T401-T599 ================= */
    function vnToIso(vn) {
      if (!vn) return '';
      const m = String(vn).trim().match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/);
      if (!m) return '';
      return `${m[3]}-${m[2].padStart(2, '0')}-${m[1].padStart(2, '0')}`;
    }

    function isoToVn(iso) {
      if (!iso) return '';
      const m = String(iso).trim().match(/^(\d{4})-(\d{2})-(\d{2})$/);
      if (!m) return iso;
      return `${m[3]}/${m[2]}/${m[1]}`;
    }

    function vnDateToTs(vn) {
      const m = String(vn || '').trim().match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/);
      if (!m) return null;
      return new Date(Number(m[3]), Number(m[2]) - 1, Number(m[1]), 0, 0, 0, 0).getTime();
    }

    function todayIso() {
      const d = new Date();
      return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
    }

    function nextDayAfterVn(vnDate) {
      const iso = vnToIso(vnDate);
      if (!iso) return todayIso();
      const [y, m, d] = iso.split('-').map(Number);
      const dt = new Date(y, m - 1, d + 1);
      return `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, '0')}-${String(dt.getDate()).padStart(2, '0')}`;
    }

    function addMonthsInclusiveIso(startIso, monthsCount) {
      if (!startIso) return '';
      const [y, m, d] = startIso.split('-').map(Number);
      const mCount = Math.max(1, Number(monthsCount) || 1);
      if (d === 1) {
        const endDt = new Date(y, (m - 1) + mCount, 0);
        return `${endDt.getFullYear()}-${String(endDt.getMonth() + 1).padStart(2, '0')}-${String(endDt.getDate()).padStart(2, '0')}`;
      }
      const targetMonthIdx = (m - 1) + mCount;
      const maxDayInTarget = new Date(y, targetMonthIdx + 1, 0).getDate();
      const clampedDay = Math.min(d, maxDayInTarget);
      const endDt = new Date(y, targetMonthIdx, clampedDay - 1);
      return `${endDt.getFullYear()}-${String(endDt.getMonth() + 1).padStart(2, '0')}-${String(endDt.getDate()).padStart(2, '0')}`;
    }

    function normPlate(s) {
      return String(s || '').toUpperCase().replace(/[^A-Z0-9Đ]/g, '');
    }

    function stripAccentsClient(s) {
      return String(s || '')
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .replace(/đ/g, 'd')
        .replace(/Đ/g, 'D')
        .toLowerCase();
    }

    function isPlaceholderPlateClient(s) {
      const raw = stripAccentsClient(s).replace(/[^a-z0-9]/g, '');
      if (!raw) return true;
      return ['khong', 'ko', 'chuaco', 'khongco', 'khongbienso', 'xedap', 'xedapdien', 'xedien', 'none', 'na', 'null'].includes(raw);
    }

    function uniquePlateClient(s) {
      if (isPlaceholderPlateClient(s)) return '';
      return normPlate(s);
    }

    function parseMonthQtyClient(val, fallback = 1) {
      if (val === null || val === undefined || val === '') return fallback;
      const n = Number(String(val).trim().replace(',', '.'));
      if (isNaN(n) || n <= 0) return fallback;
      return Math.max(0.5, Math.round(n * 100) / 100);
    }

    function formatMonthsVnClient(num) {
      const n = Math.round((Number(num) || 0) * 100) / 100;
      return String(n).replace('.', ',');
    }

    function addCalendarMonthsVnClient(vnDate, months) {
      const m = String(vnDate || '').trim().match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/);
      if (!m) return '';
      const day = Number(m[1]);
      const mon = Number(m[2]);
      const yr = Number(m[3]);
      const qty = parseMonthQtyClient(months, 0);
      if (qty <= 0) return String(vnDate).trim();
      const wholeMonths = Math.floor(qty);
      const hasHalf = (qty - wholeMonths) >= 0.49;
      const lastDayOrig = new Date(yr, mon, 0).getDate();
      const isEndOfMonth = (day === lastDayOrig);
      const targetMonthIdx = (mon - 1) + wholeMonths;
      const lastDayTarget = new Date(yr, targetMonthIdx + 1, 0);
      let resDate = isEndOfMonth
        ? lastDayTarget
        : new Date(yr, targetMonthIdx, Math.min(day, lastDayTarget.getDate()));
      if (hasHalf) {
        resDate = new Date(resDate.getFullYear(), resDate.getMonth(), resDate.getDate() + 15);
      }
      return `${String(resDate.getDate()).padStart(2, '0')}/${String(resDate.getMonth() + 1).padStart(2, '0')}/${resDate.getFullYear()}`;
    }

    /**
     * Tính số tháng thu cho Danh sách xe mới (chưa thu phí lần đầu):
     * - Tính theo tháng từ Ngày đăng ký xe (dd/MM/yyyy) đến Hạn cuối đợt thu (dd/MM/yyyy), không tính lẻ ngày.
     * - Số tháng tròn theo lịch: fullMonths = (endYear - regYear)*12 + (endMonth - regMonth) + 1
     * - Nếu đăng ký trước ngày 16 (regDay < 16, tức ngày 01..15): tính đủ tháng -> fullMonths
     *   (VD: 10/09/2026 -> 31/01/2027 = 5 tháng; 15/09/2026 -> 31/01/2027 = 5 tháng)
     * - Nếu đăng ký sau/từ ngày 16 (regDay >= 16, tức ngày 16..31): tháng đăng ký tính 0,5 tháng -> fullMonths - 0.5
     *   (VD: 17/09/2026 -> 31/01/2027 = 4,5 tháng)
     */
    function calcNewVehicleMonthsClient(regDateVn, endDateVn) {
      const mReg = String(regDateVn || '').trim().match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/);
      const mEnd = String(endDateVn || '').trim().match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/);
      if (!mReg || !mEnd) return { valid: false, months: 0, reason: 'Thiếu Ngày ĐK' };

      const regD = Number(mReg[1]);
      const regM = Number(mReg[2]);
      const regY = Number(mReg[3]);
      const endD = Number(mEnd[1]);
      const endM = Number(mEnd[2]);
      const endY = Number(mEnd[3]);

      const regTs = new Date(regY, regM - 1, regD, 0, 0, 0, 0).getTime();
      const endTs = new Date(endY, endM - 1, endD, 0, 0, 0, 0).getTime();
      if (isNaN(regTs) || isNaN(endTs)) return { valid: false, months: 0, reason: 'Sai ngày' };
      if (regTs > endTs) return { valid: false, months: 0, reason: 'Ngày ĐK > Hạn cuối' };

      const fullMonths = (endY - regY) * 12 + (endM - regM) + 1;
      const months = regD < 16 ? fullMonths : Math.max(0.5, fullMonths - 0.5);
      return {
        valid: true,
        months: Math.round(months * 100) / 100,
        regDay: regD,
        isHalfFirstMonth: regD >= 16
      };
    }

    function isParkingServiceClient(code) {
      return ['XE_NOI_TRU', 'XE_NOI_TRU_T', 'XE_NOI_TRU_S', 'XE_NOI_TRU_NAM', 'XE_NOI_TRU_NU', 'XE_NGOAI_1', 'XE_NGOAI_2', 'XE_NGOAI_3', 'XE_NGOAI_4', 'XE_NGOAI'].includes(String(code || ''));
    }

    function checkMaxExpiryErrorClient(loaiDichVu, soTheXe, bienSoXe, mssv, targetDenVn, customVehs, customStudents, customTxs) {
      const vehs = customVehs || STATE.vehicles || [];
      const students = customStudents || STATE.students || [];
      const txs = customTxs || STATE.transactions || [];
      const c = normCard(soTheXe);
      const uP = uniquePlateClient(bienSoXe);
      const mLow = String(mssv || '').trim().toLowerCase();
      const targetTs = vnDateToTs(targetDenVn);

      if (isParkingServiceClient(loaiDichVu)) {
        const veh = vehs.find(v => v.trangThaiXe !== 'DA_HUY' && ((c && normCard(v.soTheXe) === c) || (uP && uniquePlateClient(v.bienSoXe) === uP) || (!c && !uP && mLow && v.mssv && v.mssv.toLowerCase() === mLow)));
        const curPaidVn = veh ? (veh.thuDenNgay || '') : '';
        const curPaidTs = vnDateToTs(curPaidVn);
        if (curPaidTs !== null && (targetTs === null || targetTs <= curPaidTs)) {
          return `Bạn đã đạt hạn tối đa trong học kỳ nên không thể tạo phiếu thu mới (Hạn hiện tại: ${curPaidVn}).`;
        }
        const vCard = c || (veh ? normCard(veh.soTheXe) : '');
        const pend = txs.find(t =>
          t.trangThai === 'CHO_THANH_TOAN' &&
          isParkingServiceClient(t.loaiDichVu) &&
          ((vCard && normCard(t.soTheXe) === vCard) || (uP && uniquePlateClient(t.bienSoXe) === uP))
        );
        if (pend) {
          const pendTs = vnDateToTs(pend.denNgay);
          if (pendTs === null || targetTs === null || targetTs <= pendTs) {
            return `Bạn đã đạt hạn tối đa trong học kỳ nên không thể tạo phiếu thu mới (Đang có phiếu chờ thanh toán ${pend.maGD}${pend.denNgay ? ' đến hạn ' + pend.denNgay : ''}).`;
          }
        }
      } else if (loaiDichVu === 'SAC_DIEN') {
        const veh = vehs.find(v => v.trangThaiXe !== 'DA_HUY' && ((c && normCard(v.soTheXe) === c) || (uP && uniquePlateClient(v.bienSoXe) === uP) || (mLow && v.mssv && v.mssv.toLowerCase() === mLow)));
        const curSacVn = veh ? (veh.sacDenNgay || '') : '';
        const curSacTs = vnDateToTs(curSacVn);
        if (curSacTs !== null && (targetTs === null || targetTs <= curSacTs)) {
          return `Bạn đã đạt hạn tối đa trong học kỳ nên không thể tạo phiếu thu mới (Hạn sạc hiện tại: ${curSacVn}).`;
        }
        const vCard = c || (veh ? normCard(veh.soTheXe) : '');
        const pendSac = txs.find(t => t.trangThai === 'CHO_THANH_TOAN' && t.loaiDichVu === 'SAC_DIEN' && vCard && normCard(t.soTheXe) === vCard);
        if (pendSac) {
          const pendSacTs = vnDateToTs(pendSac.denNgay);
          if (pendSacTs === null || targetTs === null || targetTs <= pendSacTs) {
            return `Bạn đã đạt hạn tối đa trong học kỳ nên không thể tạo phiếu thu mới (Đang có phiếu sạc chờ thanh toán ${pendSac.maGD}).`;
          }
        }
      } else if (loaiDichVu === 'TU_LANH') {
        const sv = students.find(s => mLow && s.mssv && s.mssv.toLowerCase() === mLow);
        const curFridgeVn = sv ? (sv.hanTuLanh || '') : '';
        const curFridgeTs = vnDateToTs(curFridgeVn);
        if (curFridgeTs !== null && (targetTs === null || targetTs <= curFridgeTs)) {
          return `Bạn đã đạt hạn tối đa trong học kỳ nên không thể tạo phiếu thu mới (Hạn tủ lạnh hiện tại: ${curFridgeVn}).`;
        }
      }
      return '';
    }

    function normCard(s) {
      const raw = String(s || '').trim().toUpperCase().replace(/\s+/g, '');
      if (!raw) return '';
      const m = raw.match(/^([A-Z]+)(\d{1,3})$/);
      if (m) return m[1] + String(parseInt(m[2], 10)).padStart(3, '0');
      return raw;
    }

    function normRoom(s) {
      return String(s || '').trim().toUpperCase().replace(/\s+/g, '');
    }

    function canonVehCat(code) {
      if (code === 'XE_NOI_TRU_NAM') return 'XE_NOI_TRU_T';
      if (code === 'XE_NOI_TRU_NU') return 'XE_NOI_TRU_S';
      if (code === 'XE_NGOAI') return 'XE_NGOAI_1';
      return code;
    }

    function getRoomCardInfo(phong) {
      const ph = normRoom(phong);
      const defLetter = (STATE.settings && STATE.settings.PHONG_MAC_DINH_THE === 'S') ? 'S' : 'T';
      if (!ph) return { letter: defLetter, configured: false };
      if (_ROOM_MAP_CACHE.size > 0) {
        return _ROOM_MAP_CACHE.get(ph) || { letter: defLetter, configured: false };
      }
      const hit = (STATE.rooms || []).find(r => normRoom(r.phong) === ph);
      if (hit) return { letter: hit.kyHieuThe === 'S' ? 'S' : 'T', configured: true, ghiChu: hit.ghiChu };
      return { letter: defLetter, configured: false };
    }

    function getRoomCardCategory(phong) {
      const info = getRoomCardInfo(phong);
      return info.letter === 'S' ? 'XE_NOI_TRU_S' : 'XE_NOI_TRU_T';
    }

    function getCardRangeRuleClient(phanLoaiXe, customSettings) {
      const st = customSettings || STATE.settings || {};
      const cat = canonVehCat(phanLoaiXe);
      if (cat === 'XE_KHACH_AV') {
        return {
          prefix: (st.THE_AV_TIEN_TO || 'AV').toUpperCase(),
          min: Number(st.THE_AV_TU) || 1,
          max: Number(st.THE_AV_DEN) || 999,
          label: 'Xe khách học Tiếng Anh (AV)'
        };
      }
      if (cat === 'XE_KHACH_TA') {
        return {
          prefix: (st.THE_TA_TIEN_TO || 'TA').toUpperCase(),
          min: Number(st.THE_TA_TU) || 1,
          max: Number(st.THE_TA_DEN) || 999,
          label: 'Xe khách học Tiếng Anh (TA)'
        };
      }
      if (cat === 'XE_NOI_TRU_S') {
        return {
          prefix: (st.THE_NU_TIEN_TO || 'S').toUpperCase(),
          min: Number(st.THE_NU_TU) || 1,
          max: Number(st.THE_NU_DEN) || 999,
          label: 'Chữ S - Bãi sau'
        };
      }
      if (['XE_NGOAI_1', 'XE_NGOAI_2', 'XE_NGOAI_3', 'XE_NGOAI_4', 'XE_NGOAI'].includes(cat)) {
        return {
          prefix: (st.THE_NGOAI_TIEN_TO || 'T').toUpperCase(),
          min: Number(st.THE_NGOAI_TU) || 401,
          max: Number(st.THE_NGOAI_DEN) || 599,
          label: 'Xe ngoài (Loại 1, 2, 3, 4 - Sacombank)'
        };
      }
      return {
        prefix: (st.THE_NAM_TIEN_TO || 'T').toUpperCase(),
        min: Number(st.THE_NAM_TU) || 1,
        max: Number(st.THE_NAM_DEN) || 399,
        label: 'Chữ T - Bãi trước'
      };
    }

    function formatRangeText(phanLoaiXe) {
      const r = getCardRangeRuleClient(phanLoaiXe);
      return `${r.prefix}${String(r.min).padStart(3, '0')} – ${r.prefix}${String(r.max).padStart(3, '0')}`;
    }

    function validateCardClient(phanLoaiXe, soTheXe, customSettings) {
      const r = getCardRangeRuleClient(phanLoaiXe, customSettings);
      const code = normCard(soTheXe);
      const escP = r.prefix.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const m = code.match(new RegExp('^' + escP + '(\\d+)$', 'i'));
      const rStr = `${r.prefix}${String(r.min).padStart(3, '0')} - ${r.prefix}${String(r.max).padStart(3, '0')}`;
      if (!m) return `Số thẻ "${code}" không đúng định dạng của ${r.label} (${rStr}).`;
      const n = parseInt(m[1], 10);
      if (n < r.min || n > r.max) return `Số thẻ "${code}" vượt ngoài dải ${rStr} của ${r.label}.`;
      return '';
    }

    function computeNextCardCodeClient(phanLoaiXe, customVehicles, customSettings) {
      const r = getCardRangeRuleClient(phanLoaiXe, customSettings);
      const vehs = customVehicles || STATE.vehicles || [];
      const escP = r.prefix.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const regex = new RegExp('^' + escP + '(\\d+)$', 'i');
      const used = {};
      vehs.forEach(v => {
        if (v.trangThaiXe === 'DA_HUY' || v.trangThaiXe === 'NGUNG_GUI') return;
        const m = String(v.soTheXe || '').match(regex);
        if (m) {
          const n = parseInt(m[1], 10);
          if (n >= r.min && n <= r.max) used[n] = true;
        }
      });
      for (let num = r.min; num <= r.max; num++) {
        if (!used[num]) return r.prefix + String(num).padStart(3, '0');
      }
      return '';
    }

    function getDefaultPriceForType(code) {
      const st = STATE.settings || {};
      const c = canonVehCat(code);
      if (isFreeGuestType(c)) return 0;
      if (c === 'XE_NOI_TRU' || c === 'XE_NOI_TRU_T' || c === 'XE_NOI_TRU_S') return Number(st.GIA_XE_NOI_TRU || 90000);
      if (c === 'SAC_DIEN') return Number(st.GIA_SAC_DIEN || 100000);
      if (c === 'XE_NGOAI_1') return Number(st.GIA_XE_NGOAI_1 || st.GIA_XE_NGOAI || 150000);
      if (c === 'XE_NGOAI_2') return Number(st.GIA_XE_NGOAI_2 || 200000);
      if (c === 'XE_NGOAI_3') return Number(st.GIA_XE_NGOAI_3 || 250000);
      if (c === 'XE_NGOAI_4') return Number(st.GIA_XE_NGOAI_4 || 200000);
      return Number(st['GIA_' + c] || 0);
    }

    function cardTagHtml(code, isCancelled = false) {
      if (!code) return '-';
      const c = normCard(code);
      let cls = 'card-code-tag';
      if (isCancelled) cls += ' tag-cancelled';
      else if (/^(AV|TA)\d+$/i.test(c)) cls += ' tag-av';
      else if (/^S\d+$/i.test(c)) cls += ' tag-s';
      else {
        const m = c.match(/^T(\d+)$/i);
        if (m && parseInt(m[1], 10) >= 401) cls += ' tag-ext';
      }
      return `<span class="${cls}">${esc(c)}</span>`;
    }

    function vehicleZoneBadgeHtml(phanLoaiXe) {
      const c = canonVehCat(phanLoaiXe);
      if (c === 'XE_KHACH_AV') return '<span class="badge badge-av">Xe khách Tiếng Anh (AV)</span>';
      if (c === 'XE_KHACH_TA') return '<span class="badge badge-av">Xe khách Tiếng Anh (TA)</span>';
      if (c === 'XE_NOI_TRU_S') return '<span class="badge badge-nu">Nội trú - Thẻ S (Bãi sau)</span>';
      if (c === 'XE_NOI_TRU_T') return '<span class="badge badge-nam">Nội trú - Thẻ T (Bãi trước)</span>';
      if (c === 'XE_NGOAI_4') return '<span class="badge badge-ngoai" style="background:#e0f2fe;color:#0369a1;border:1px solid #7dd3fc;">🏦 Xe ngoài - Loại 4 (Sacombank)</span>';
      if (c === 'XE_NGOAI_2') return '<span class="badge badge-ngoai">Xe ngoài - Loại 2</span>';
      if (c === 'XE_NGOAI_3') return '<span class="badge badge-ngoai">Xe ngoài - Loại 3</span>';
      if (c === 'XE_NGOAI_1') return '<span class="badge badge-ngoai">Xe ngoài - Loại 1</span>';
      return `<span class="badge badge-service">${esc(phanLoaiXe)}</span>`;
    }

    /* ================= BỘ CHỈ MỤC BĂM O(1) & TĂNG TỐC RENDER TURBO V5.4 ================= */
    let _ROOM_MAP_CACHE = new Map();
    let _STUDENT_EMAIL_MAP = new Map();
    let _STUDENT_OBJ_MAP = new Map();
    let _ACTIVE_TAB_ID = 'tabCollect';
    const _DIRTY_TABS = new Set();
    const _TABLE_SHOW_ALL = { tx: false, payHist: false, veh: false, sv: false };
    const _DEBOUNCE_TIMERS = {};
    const SNAPSHOT_CACHE_KEY = 'KTX_DASHBOARD_SNAPSHOT_V54';
    const ADMIN_GAS_URL_KEY = 'KTX_ADMIN_BOUND_GAS_URL_V54';

    function rebuildFastIndexes() {
      _ROOM_MAP_CACHE = new Map();
      (STATE.rooms || []).forEach(r => {
        const ph = normRoom(r.phong);
        if (ph) _ROOM_MAP_CACHE.set(ph, { letter: r.kyHieuThe === 'S' ? 'S' : 'T', configured: true, ghiChu: r.ghiChu });
      });
      _STUDENT_EMAIL_MAP = new Map();
      _STUDENT_OBJ_MAP = new Map();
      (STATE.students || []).forEach(s => {
        const k = String(s.mssv || '').toLowerCase();
        if (k) {
          _STUDENT_OBJ_MAP.set(k, s);
          if (s.email) _STUDENT_EMAIL_MAP.set(k, s.email);
        }
        s._q = [s.mssv, s.hoTen, s.phong, s.khoa, s.email, s.soDienThoai].join(' ').toLowerCase();
      });
      (STATE.vehicles || []).forEach(v => {
        v._q = [v.soTheXe, v.bienSoXe, v.hoTen, v.mssv, v.phong, v.tenXe, v.ngayHuy, v.ngayDangKy].join(' ').toLowerCase();
      });
      (STATE.transactions || []).forEach(t => {
        t._q = [t.maGD, t.soTheXe, t.bienSoXe, t.mssv, t.hoTen, t.phong, t.kyMoTa, t.nguoiBamThanhToan].join(' ').toLowerCase();
      });
    }

    function debouncedRender(kind) {
      _TABLE_SHOW_ALL[kind] = false;
      if (_DEBOUNCE_TIMERS[kind]) clearTimeout(_DEBOUNCE_TIMERS[kind]);
      _DEBOUNCE_TIMERS[kind] = setTimeout(() => {
        if (kind === 'tx') renderTransactions();
        else if (kind === 'payHist') renderPaymentHistory();
        else if (kind === 'veh') renderVehicles();
        else if (kind === 'sv') renderStudents();
      }, 120);
    }

    function expandFullTableRows(kind) {
      _TABLE_SHOW_ALL[kind] = true;
      if (kind === 'tx') renderTransactions();
      else if (kind === 'payHist') renderPaymentHistory();
      else if (kind === 'veh') renderVehicles();
      else if (kind === 'sv') renderStudents();
    }

    function lookupStudentEmailByMssv(mssv) {
      if (!mssv) return '';
      if (_STUDENT_EMAIL_MAP.size > 0) {
        return _STUDENT_EMAIL_MAP.get(String(mssv).toLowerCase()) || '';
      }
      const hit = (STATE.students || []).find(s => s.mssv.toLowerCase() === String(mssv).toLowerCase());
      return hit ? (hit.email || '') : '';
    }

    /* ================= ĐĂNG NHẬP ================= */
    function switchLoginMode(mode) {
      $cls('tabModePass').toggle('active', mode === 'pass');
      $cls('tabModeOtp').toggle('active', mode === 'otp');
      $cls('passGroup').toggle('hidden', mode !== 'pass');
      $cls('otpGroup').toggle('hidden', mode !== 'otp');
    }

    function applyInitialDataPayload(res, saveCache = true) {
      STATE.todayStr = res.todayStr || STATE.todayStr || isoToVn(todayIso());
      STATE.user = res.user || STATE.user;
      STATE.settings = res.settings || {};
      STATE.rooms = res.rooms || [];
      STATE.students = res.students || [];
      STATE.vehicles = res.vehicles || [];
      STATE.transactions = res.transactions || [];
      STATE.paymentHistory = res.paymentHistory || [];
      STATE.webAppUrl = res.webAppUrl || '';
      STATE.webhookUrl = res.webhookUrl || '';
      STATE.bankOpenApiMeta = res.bankOpenApiMeta || {};
      STATE.securityMeta = res.securityMeta || null;
      STATE.securityAuditLogs = res.securityAuditLogs || [];
      STATE.users = res.users || [];
      STATE.mailQuota = res.mailQuota || 0;
      if (res.syncReport) STATE.syncReport = res.syncReport;
      if (res.apiXeSyncReport) STATE.apiXeSyncReport = res.apiXeSyncReport;
      if (Array.isArray(res.dataSvPreview) && res.dataSvPreview.length) STATE.dataSvPreview = res.dataSvPreview;
      if (Array.isArray(res.apiXePreview) && res.apiXePreview.length) STATE.apiXePreview = res.apiXePreview;

      rebuildFastIndexes();

      $cls('loginScreen').add('hidden');
      $cls('mainApp').remove('hidden');

      if (STATE.settings && (STATE.settings.TIEU_DE_DANG_NHAP || STATE.settings.MO_TA_DANG_NHAP)) {
        applyLoginScreenBranding(STATE.settings.TIEU_DE_DANG_NHAP, STATE.settings.MO_TA_DANG_NHAP, true);
      }
      applyRoleUI();
      rebuildDatalists();
      onServiceTypeChange();
      updateAdminApiCardUi();

      // Lazy Render: Chỉ vẽ ngay tab đang mở trên màn hình (< 8ms), các tab ẩn chỉ vẽ khi bấm sang!
      ['tabCollect', 'tabBatchCollect', 'tabPaymentHistory', 'tabVehicles', 'tabStudents', 'tabRooms', 'tabReport', 'tabSettings', 'tabUsers'].forEach(t => {
        _DIRTY_TABS.add(t);
      });
      renderTabIfDirty(_ACTIVE_TAB_ID || 'tabCollect');

      if (saveCache) {
        try {
          sessionStorage.setItem(SNAPSHOT_CACHE_KEY, JSON.stringify({
            todayStr: STATE.todayStr, user: STATE.user, settings: STATE.settings,
            rooms: STATE.rooms, students: STATE.students, vehicles: STATE.vehicles,
            transactions: STATE.transactions, paymentHistory: STATE.paymentHistory,
            webhookUrl: STATE.webhookUrl, bankOpenApiMeta: STATE.bankOpenApiMeta,
            securityMeta: STATE.securityMeta, securityAuditLogs: STATE.securityAuditLogs,
            users: STATE.users, mailQuota: STATE.mailQuota
          }));
        } catch (e) {}
      }
    }

    function renderTabIfDirty(tabId) {
      if (!_DIRTY_TABS.has(tabId)) return;
      _DIRTY_TABS.delete(tabId);
      if (tabId === 'tabCollect') {
        renderTransactions();
      } else if (tabId === 'tabPaymentHistory') {
        renderPaymentHistory();
      } else if (tabId === 'tabVehicles') {
        renderZoneCapacityStats();
        renderVehicles();
        renderApiXeSyncBanner();
        updateQuickAutoMailButtonUi();
      } else if (tabId === 'tabStudents') {
        renderStudents();
        renderDataSvSyncBanner();
      } else if (tabId === 'tabRooms') {
        renderRoomsTab();
      } else if (tabId === 'tabReport') {
        renderReportStats();
      } else if (tabId === 'tabSettings') {
        populateSettingsForm();
        updateAdminApiCardUi();
      } else if (tabId === 'tabBatchCollect') {
        initBatchDefaultsIfEmpty();
      } else if (tabId === 'tabUsers') {
        renderUsers();
      }
    }

    async function doLoginPassword() {
      const email = document.getElementById('loginEmail').value.trim();
      const password = document.getElementById('loginPass').value.trim();
      if (!email || !password) return showToast('Vui lòng nhập Email và Mật khẩu.');
      const btn = document.getElementById('btnLoginPass');
      const origTxt = btn ? btn.textContent : 'Đăng nhập';
      if (btn) { btn.disabled = true; btn.textContent = '⏳ Đang đăng nhập...'; }
      _LAST_LOGIN_CREDS = { email, password };
      try {
        const res = await apiCall('loginPassword', { email, password });
        if (!res.ok) return showToast(res.message);
        STATE.token = res.token;
        safeStorageSet(TOKEN_KEY, res.token);
        resetIdleWatchdog();
        // Tận dụng dữ liệu gộp 1-Round-Trip từ loginPassword để mở thẳng giao diện trong < 0.8s!
        if (res.initialData && res.initialData.ok) {
          applyInitialDataPayload(res.initialData, true);
          if (res.bootstrapNeedsApiUrl) {
            switchTab('tabSettings');
            showToast('Đăng nhập Admin thành công! Hãy dán link Web App (/exec) vào Mục 0 để kết nối dữ liệu Google Sheets.');
          }
        } else {
          await refreshAllData(true);
        }
      } catch (err) {
        showToast('Lỗi đăng nhập: ' + (err.message || err));
      } finally {
        if (btn) { btn.disabled = false; btn.textContent = origTxt; }
      }
    }

    async function doRequestOtp() {
      const email = document.getElementById('loginEmail').value.trim();
      if (!email) return showToast('Nhập Email để nhận mã OTP.');
      const btn = document.getElementById('btnSendOtp');
      if (btn) btn.disabled = true;
      try {
        const res = await apiCall('requestOtp', { email });
        showToast(res.message);
      } catch (err) {
        showToast('Lỗi gửi OTP: ' + (err.message || err));
      } finally {
        if (btn) btn.disabled = false;
      }
    }

    async function doVerifyOtp() {
      const email = document.getElementById('loginEmail').value.trim();
      const otp = document.getElementById('loginOtp').value.trim();
      if (!email || !otp) return showToast('Nhập đủ Email và mã 6 số OTP.');
      try {
        const res = await apiCall('verifyOtp', { email, otp });
        if (!res.ok) return showToast(res.message);
        STATE.token = res.token;
        safeStorageSet(TOKEN_KEY, res.token);
        resetIdleWatchdog();
        if (res.initialData && res.initialData.ok) {
          applyInitialDataPayload(res.initialData, true);
        } else {
          await refreshAllData(true);
        }
      } catch (err) {
        showToast('Lỗi xác thực OTP: ' + (err.message || err));
      }
    }

    async function logout(skipServerCall = false) {
      const oldTok = STATE.token;
      if (_idleTimer) clearTimeout(_idleTimer);
      safeStorageRemove(TOKEN_KEY);
      try { sessionStorage.removeItem(SNAPSHOT_CACHE_KEY); } catch (e) {}
      $cls('mainApp').add('hidden');
      $cls('loginScreen').remove('hidden');
      if (oldTok && !skipServerCall && oldTok !== 'BOOTSTRAP_ADMIN_LOCAL') {
        try {
          await apiCall('logoutSession', {});
        } catch (e) {}
      }
      STATE.token = '';
      STATE.user = null;
    }

    async function refreshAllData(silent = false) {
      // Phục hồi giao diện tức thì (< 25ms) từ bộ nhớ phiên nếu có, sau đó mới làm tươi ngầm từ máy chủ
      if (silent) {
        try {
          const cachedSnap = sessionStorage.getItem(SNAPSHOT_CACHE_KEY);
          if (cachedSnap) {
            const parsedSnap = JSON.parse(cachedSnap);
            if (parsedSnap && parsedSnap.user) {
              applyInitialDataPayload(parsedSnap, false);
            }
          }
        } catch (e) {}
      } else {
        showToast('⚡ Đang làm mới dữ liệu nhanh...');
      }
      try {
        const res = await apiCall('getInitialData');
        if (!res.ok) {
          logout(true);
          if (!silent) showToast(res.message);
          return;
        }
        applyInitialDataPayload(res, true);
        if (!silent) showToast('Đã cập nhật dữ liệu mới nhất!');
      } catch (err) {
        if (!silent) showToast('Lỗi kết nối: ' + (err.message || err));
      }
    }

    function applyRoleUI() {
      const role = STATE.user.vaiTro;
      const setTxt = (id, v) => { const el = document.getElementById(id); if (el) el.textContent = v; };
      setTxt('uiUserName', STATE.user.hoTen);
      setTxt('uiUserEmail', STATE.user.email);
      setTxt('uiUserRole', ROLE_NAMES[role] || role);
      setTxt('uiMailQuota', STATE.mailQuota);
      setTxt('uiTodayStr', STATE.todayStr);

      const isLimitedStaff = role === 'nhan_vien' || role === 'nguoi_thanh_toan';
      const isAdmin = role === 'admin';
      const isKeToan = role === 'ke_toan';
      const canPay = canCurrentUserConfirmPayment();

      $cls('navRooms').toggle('hidden', isLimitedStaff);
      $cls('navReport').toggle('hidden', role === 'nhan_vien');
      $cls('navSettings').toggle('hidden', !isAdmin);
      $cls('navUsers').toggle('hidden', !isAdmin);

      $cls('btnAddVehicle').toggle('hidden', isLimitedStaff);
      $cls('btnSendReminders').toggle('hidden', isLimitedStaff);
      $cls('btnAddStudent').toggle('hidden', isLimitedStaff);
      $cls('btnInstallSyncTrigger').toggle('hidden', isLimitedStaff);
      $cls('btnRestoreDeletedSv').toggle('hidden', !(isAdmin || isKeToan));
      $cls('btnExportTx').toggle('hidden', role === 'nhan_vien');

      const btnPayBatch = document.getElementById('btnBatchConfirmPay');
      if (btnPayBatch) btnPayBatch.classList.toggle('hidden', !canPay);
      const btnMailPayBatch = document.getElementById('btnBatchSendPayMail');
      if (btnMailPayBatch) btnMailPayBatch.classList.toggle('hidden', !isAdmin);
      const btnDelBatch = document.getElementById('btnBatchDeleteTx');
      if (btnDelBatch) btnDelBatch.classList.toggle('hidden', !isAdmin);
      const btnDelHistBatch = document.getElementById('btnBatchDeletePayHist');
      if (btnDelHistBatch) btnDelHistBatch.classList.toggle('hidden', !isAdmin);
      const chkAllHist = document.getElementById('chkAllPayHist');
      if (chkAllHist) chkAllHist.disabled = !isAdmin;
    }

    function rebuildDatalists() {
      rebuildFastIndexes();
      document.getElementById('dlStudents').innerHTML = (STATE.students || []).slice(0, 250).map(s => {
        const rInfo = getRoomCardInfo(s.phong);
        return `<option value="${esc(s.mssv)}">${esc(s.hoTen)} - Phòng ${esc(s.phong)} (Thẻ chữ ${rInfo.letter})</option>`;
      }).join('');
      const dlR = document.getElementById('dlRooms');
      if (dlR) {
        dlR.innerHTML = (STATE.rooms || []).slice(0, 250).map(r =>
          `<option value="${esc(r.phong)}">Chữ bắt đầu thẻ xe: ${esc(r.kyHieuThe)} ${r.ghiChu ? '• ' + esc(r.ghiChu) : ''}</option>`
        ).join('');
      }
      const activeVehList = (STATE.vehicles || []).filter(v => v.trangThaiXe !== 'DA_HUY').slice(0, 250);
      document.getElementById('dlVehiclesCard').innerHTML = activeVehList.map(v =>
        `<option value="${esc(v.soTheXe)}">${isFreeGuestType(v.phanLoaiXe) ? '[Miễn phí AV/TA] ' : (v.laXeDien ? '⚡ Xe điện • ' : '')}Biển số: ${esc(v.bienSoXe)} - ${esc(v.hoTen)} (${esc(v.phong)})</option>`
      ).join('');
      document.getElementById('dlVehiclesPlate').innerHTML = activeVehList.map(v =>
        `<option value="${esc(v.bienSoXe)}">Thẻ ${esc(v.soTheXe)} - ${esc(v.hoTen)} - ${v.thuDenNgay === 'KHONG_HET_HAN' ? 'Không hết hạn' : ('Hạn gửi: ' + esc(v.thuDenNgay || 'Chưa đóng'))}</option>`
      ).join('');
    }

    function switchTab(tabId) {
      _ACTIVE_TAB_ID = tabId;
      document.querySelectorAll('.tab-pane').forEach(el => el.classList.add('hidden'));
      $cls(tabId).remove('hidden');
      document.querySelectorAll('.nav-btn').forEach(b => b.classList.toggle('active', b.dataset.tab === tabId));
      renderTabIfDirty(tabId);
    }

    /* ================= CHẾ ĐỘ THU: TỪNG THÁNG / NHIỀU THÁNG / HỌC KỲ / LƯỢT ================= */
    function getActiveParkingCategoryInTx() {
      const loai = document.getElementById('txLoai').value;
      if (loai === 'XE_NOI_TRU') return document.getElementById('txBaiNoiTru').value;
      if (['XE_NGOAI_1', 'XE_NGOAI_2', 'XE_NGOAI_3', 'XE_NGOAI_4'].includes(loai)) return loai;
      return '';
    }

    function onServiceTypeChange() {
      const loai = document.getElementById('txLoai').value;
      const isNoiTru = loai === 'XE_NOI_TRU';
      const isNgoai = ['XE_NGOAI_1', 'XE_NGOAI_2', 'XE_NGOAI_3', 'XE_NGOAI_4'].includes(loai);
      const isCharging = loai === 'SAC_DIEN';
      const isMonthlyVehicleOrEv = isNoiTru || isNgoai || isCharging;
      const isAnyVehicle = isMonthlyVehicleOrEv || loai === 'XE_LUOT';

      $cls('grpBaiNoiTru').toggle('hidden', !isNoiTru);
      $cls('grpSoTheXe').toggle('hidden', !isMonthlyVehicleOrEv);
      $cls('grpBienSo').toggle('hidden', !isAnyVehicle);
      $cls('btnAutoCardTx').toggle('hidden', isCharging);

      // Hộp thu kèm sạc xe điện chỉ hiện khi đang lập phiếu gửi xe nội trú
      $cls('evAddonWrap').toggle('hidden', !isNoiTru);
      if (!isNoiTru) {
        document.getElementById('chkThuKemSac').checked = false;
        $cls('evAddonFields').add('hidden');
      }

      const defaultPrice = getDefaultPriceForType(isNoiTru ? document.getElementById('txBaiNoiTru').value : loai);
      document.getElementById('txDonGia').value = defaultPrice;
      document.getElementById('txDonGiaSac').value = getDefaultPriceForType('SAC_DIEN');

      if (isNoiTru) {
        const zone = document.getElementById('txBaiNoiTru').value;
        document.getElementById('lblSoTheXe').textContent = `Số thẻ xe (${formatRangeText(zone)}) *`;
      } else if (isNgoai) {
        document.getElementById('lblSoTheXe').textContent = `Số thẻ xe ngoài (${formatRangeText(loai)}) *`;
      } else if (isCharging) {
        document.getElementById('lblSoTheXe').textContent = 'Số thẻ xe điện (T001–T399 / S001–S999) *';
      }
      document.getElementById('lblBienSo').textContent = isCharging ? 'Biển số / Mã xe điện' : 'Biển số xe *';

      document.getElementById('quickPriceHint').textContent =
        'Đơn giá chuẩn: ' + defaultPrice.toLocaleString('vi-VN') + ' VNĐ' +
        (isCharging ? '/tháng (Sạc xe điện)' : (isNoiTru || isNgoai || loai === 'TU_LANH' ? '/tháng' : ''));

      const isPeriod = isNoiTru || isNgoai || isCharging || loai === 'TU_LANH';
      document.querySelectorAll('.mode-pill').forEach(btn => {
        const m = btn.dataset.mode;
        btn.classList.toggle('hidden', isPeriod ? (m === 'LE') : (m !== 'LE'));
      });

      if (isCharging) {
        // Sạc điện mặc định thu theo tháng
        setBillingMode('MOT_THANG');
      } else if (isPeriod) {
        if (STATE.billingMode === 'LE') STATE.billingMode = 'MOT_THANG';
        setBillingMode(STATE.billingMode);
      } else {
        setBillingMode('LE');
      }

      // Tự động gợi ý mã thẻ nếu đang thêm mới xe ngoài mà ô số thẻ chưa thuộc dải T401-T599
      if (isNgoai) {
        const curCard = normCard(document.getElementById('txSoTheXe').value);
        const existingVeh = curCard ? STATE.vehicles.find(v => v.trangThaiXe !== 'DA_HUY' && normCard(v.soTheXe) === curCard) : null;
        if (!existingVeh && (!curCard || validateCardClient(loai, curCard))) {
          suggestNextCardInTx();
        }
      }

      refreshInlineEntityLookup();
    }

    function onNoiTruZoneChange() {
      const zone = document.getElementById('txBaiNoiTru').value;
      document.getElementById('lblSoTheXe').textContent = `Số thẻ xe (${formatRangeText(zone)}) *`;
      const curCard = normCard(document.getElementById('txSoTheXe').value);
      const existingVeh = curCard ? STATE.vehicles.find(v => v.trangThaiXe !== 'DA_HUY' && normCard(v.soTheXe) === curCard) : null;
      if (!existingVeh && (!curCard || validateCardClient(zone, curCard))) {
        suggestNextCardInTx();
      }
      refreshInlineEntityLookup();
    }

    function suggestNextCardInTx() {
      const cat = getActiveParkingCategoryInTx();
      if (!cat) return;
      const nextCode = computeNextCardCodeClient(cat);
      if (!nextCode) {
        showToast('Dải thẻ ' + formatRangeText(cat) + ' đã đầy!');
        return;
      }
      document.getElementById('txSoTheXe').value = nextCode;
      refreshInlineEntityLookup();
    }

    function setBillingMode(mode) {
      STATE.billingMode = mode;
      document.querySelectorAll('.mode-pill').forEach(b => b.classList.toggle('active', b.dataset.mode === mode));

      const isPeriod = mode !== 'LE';
      $cls('grpTuNgay').toggle('hidden', !isPeriod);
      $cls('grpDenNgay').toggle('hidden', !isPeriod);
      $cls('grpHocKy').toggle('hidden', mode !== 'HOC_KY');

      const slInput = document.getElementById('txSoLuong');
      const lblSl = document.getElementById('lblSoLuong');

      if (mode === 'MOT_THANG') {
        lblSl.textContent = 'Số tháng (Cố định 1 tháng)';
        slInput.value = 1;
        slInput.readOnly = true;
        if (!document.getElementById('txTuNgay').value) document.getElementById('txTuNgay').value = todayIso();
        recalcEndDateFromMonths();
      } else if (mode === 'NHIEU_THANG') {
        lblSl.textContent = 'Số tháng muốn đóng gộp *';
        if (Number(slInput.value) < 2) slInput.value = 3;
        slInput.readOnly = false;
        if (!document.getElementById('txTuNgay').value) document.getElementById('txTuNgay').value = todayIso();
        recalcEndDateFromMonths();
      } else if (mode === 'HOC_KY') {
        lblSl.textContent = 'Số tháng quy đổi của Học kỳ';
        slInput.readOnly = false;
        applySemesterPreset();
      } else {
        lblSl.textContent = 'Số lượng (Hồ sơ / Lượt giặt / Lượt xe)';
        slInput.value = 1;
        slInput.readOnly = false;
        document.getElementById('txTuNgay').value = '';
        document.getElementById('txDenNgay').value = '';
        document.getElementById('txKyMoTa').value = 'Thu theo lượt / hồ sơ';
      }
      calcTxTotal();
    }

    function applySemesterPreset() {
      const hk = document.getElementById('txHocKySelect').value;
      if (hk === 'CUSTOM') {
        updateKyMoTaText();
        return;
      }
      const ten = STATE.settings[hk + '_TEN'] || hk;
      const tu = vnToIso(STATE.settings[hk + '_TU_NGAY']);
      const den = vnToIso(STATE.settings[hk + '_DEN_NGAY']);
      const thang = Number(STATE.settings[hk + '_SO_THANG'] || 5);

      if (tu) document.getElementById('txTuNgay').value = tu;
      if (den) document.getElementById('txDenNgay').value = den;
      document.getElementById('txSoLuong').value = thang;
      document.getElementById('txKyMoTa').value = `${ten} (${isoToVn(tu)} - ${isoToVn(den)})`;
      calcTxTotal();
    }

    function onStartDateChange() {
      if (STATE.billingMode === 'MOT_THANG' || STATE.billingMode === 'NHIEU_THANG') {
        recalcEndDateFromMonths();
      } else {
        updateKyMoTaText();
      }
    }

    function onMonthsOrQtyChange() {
      if (STATE.billingMode === 'MOT_THANG' || STATE.billingMode === 'NHIEU_THANG') {
        recalcEndDateFromMonths();
      } else if (STATE.billingMode === 'HOC_KY') {
        updateKyMoTaText();
      }
      calcTxTotal();
    }

    function recalcEndDateFromMonths() {
      const startIso = document.getElementById('txTuNgay').value || todayIso();
      document.getElementById('txTuNgay').value = startIso;
      const months = Math.max(1, Number(document.getElementById('txSoLuong').value) || 1);
      const endIso = addMonthsInclusiveIso(startIso, months);
      document.getElementById('txDenNgay').value = endIso;
      updateKyMoTaText();
      calcTxTotal();
    }

    function updateKyMoTaText() {
      const mode = STATE.billingMode;
      const loai = document.getElementById('txLoai').value;
      const prefix = loai === 'SAC_DIEN' ? 'Sạc điện ' : '';
      const tuVn = isoToVn(document.getElementById('txTuNgay').value);
      const denVn = isoToVn(document.getElementById('txDenNgay').value);
      const sl = document.getElementById('txSoLuong').value;

      if (mode === 'MOT_THANG') {
        document.getElementById('txKyMoTa').value = `${prefix}1 tháng (${tuVn} - ${denVn})`;
      } else if (mode === 'NHIEU_THANG') {
        document.getElementById('txKyMoTa').value = `${prefix}${sl} tháng (${tuVn} - ${denVn})`;
      } else if (mode === 'HOC_KY') {
        const hk = document.getElementById('txHocKySelect').value;
        const ten = hk === 'CUSTOM' ? 'Theo học kỳ' : (STATE.settings[hk + '_TEN'] || 'Học kỳ');
        document.getElementById('txKyMoTa').value = `${prefix}${ten} (${tuVn} - ${denVn})`;
      }
    }

    function onToggleBundledCharging() {
      const checked = document.getElementById('chkThuKemSac').checked;
      $cls('evAddonFields').toggle('hidden', !checked);
      if (checked) {
        if (!document.getElementById('txSacTuNgay').value) {
          document.getElementById('txSacTuNgay').value = todayIso();
        }
        if (!document.getElementById('txDonGiaSac').value || Number(document.getElementById('txDonGiaSac').value) <= 0) {
          document.getElementById('txDonGiaSac').value = getDefaultPriceForType('SAC_DIEN');
        }
        recalcBundledChargingDates();
      }
      calcTxTotal();
    }

    function recalcBundledChargingDates() {
      const startIso = document.getElementById('txSacTuNgay').value || todayIso();
      document.getElementById('txSacTuNgay').value = startIso;
      const months = Math.max(1, Number(document.getElementById('txSoThangSac').value) || 1);
      document.getElementById('txSacDenNgay').value = addMonthsInclusiveIso(startIso, months);
      calcTxTotal();
    }

    function calcTxTotal() {
      const sl = parseMonthQtyClient(document.getElementById('txSoLuong').value, 1);
      const dg = Math.max(0, Number(document.getElementById('txDonGia').value) || 0);
      let total = Math.round(sl * dg);

      const bundledSac = !$cls('evAddonWrap').contains('hidden') && document.getElementById('chkThuKemSac').checked;
      if (bundledSac) {
        const slSac = parseMonthQtyClient(document.getElementById('txSoThangSac').value, 1);
        const dgSac = Math.max(0, Number(document.getElementById('txDonGiaSac').value) || 0);
        total += Math.round(slSac * dgSac);
        document.getElementById('txThanhTien').value = `${total.toLocaleString('vi-VN')} đ (Xe + Sạc điện)`;
      } else {
        document.getElementById('txThanhTien').value = total.toLocaleString('vi-VN') + ' đ';
      }
    }

    /* ================= TRA CỨU ĐỒNG BỘ 2 CHIỀU & TỰ ĐỘNG PHÂN BÃI T/S ================= */
    function applyMatchedVehicleToForm(veh, sourceField) {
      if (!veh) return;
      const curLoai = document.getElementById('txLoai').value;

      if (curLoai === 'SAC_DIEN') {
        // Giữ nguyên dịch vụ Sạc xe điện, nạp thông tin xe và hạn sạc điện
        if (sourceField !== 'CARD') document.getElementById('txSoTheXe').value = veh.soTheXe;
        if (sourceField !== 'PLATE') document.getElementById('txBienSo').value = veh.bienSoXe;
        if (sourceField !== 'MSSV') document.getElementById('txMssv').value = veh.mssv;
        document.getElementById('txHoTen').value = veh.hoTen;
        document.getElementById('txPhong').value = veh.phong;
        document.getElementById('txEmail').value = lookupStudentEmailByMssv(veh.mssv);
        document.getElementById('txDonGia').value = veh.mucPhiSacThang || getDefaultPriceForType('SAC_DIEN');
        const nextSacIso = veh.sacDenNgay ? nextDayAfterVn(veh.sacDenNgay) : todayIso();
        if (STATE.billingMode === 'MOT_THANG' || STATE.billingMode === 'NHIEU_THANG') {
          document.getElementById('txTuNgay').value = nextSacIso;
          recalcEndDateFromMonths();
        }
      } else {
        const vCat = canonVehCat(veh.phanLoaiXe);
        if (vCat === 'XE_NOI_TRU_T' || vCat === 'XE_NOI_TRU_S') {
          document.getElementById('txLoai').value = 'XE_NOI_TRU';
          $cls('grpBaiNoiTru').remove('hidden');
          $cls('evAddonWrap').remove('hidden');
          document.getElementById('txBaiNoiTru').value = vCat;
          document.getElementById('lblSoTheXe').textContent = `Số thẻ xe (${formatRangeText(vCat)}) *`;
        } else if (['XE_NGOAI_1', 'XE_NGOAI_2', 'XE_NGOAI_3', 'XE_NGOAI_4'].includes(canonVehCat(veh.phanLoaiXe))) {
          document.getElementById('txLoai').value = veh.phanLoaiXe;
          $cls('grpBaiNoiTru').add('hidden');
          $cls('evAddonWrap').add('hidden');
          document.getElementById('lblSoTheXe').textContent = `Số thẻ xe ngoài (${formatRangeText(veh.phanLoaiXe)}) *`;
        }

        if (sourceField !== 'CARD') document.getElementById('txSoTheXe').value = veh.soTheXe;
        if (sourceField !== 'PLATE') document.getElementById('txBienSo').value = veh.bienSoXe;
        if (sourceField !== 'MSSV') document.getElementById('txMssv').value = veh.mssv;
        document.getElementById('txHoTen').value = veh.hoTen;
        document.getElementById('txPhong').value = veh.phong;
        document.getElementById('txEmail').value = lookupStudentEmailByMssv(veh.mssv);
        document.getElementById('txDonGia').value = veh.mucPhiThang || getDefaultPriceForType(veh.phanLoaiXe);

        if (veh.thuDenNgay && (STATE.billingMode === 'MOT_THANG' || STATE.billingMode === 'NHIEU_THANG')) {
          document.getElementById('txTuNgay').value = nextDayAfterVn(veh.thuDenNgay);
          recalcEndDateFromMonths();
        }

        // Cập nhật thông tin ngày sạc tiếp theo nếu là xe điện
        if (veh.laXeDien) {
          document.getElementById('txDonGiaSac').value = veh.mucPhiSacThang || getDefaultPriceForType('SAC_DIEN');
          document.getElementById('txSacTuNgay').value = veh.sacDenNgay ? nextDayAfterVn(veh.sacDenNgay) : todayIso();
          recalcBundledChargingDates();
        }
      }
      calcTxTotal();
    }

    function onCardCodeInput() {
      const rawVal = document.getElementById('txSoTheXe').value;
      const cNorm = normCard(rawVal);
      if (cNorm) {
        const veh = STATE.vehicles.find(v => v.trangThaiXe !== 'DA_HUY' && normCard(v.soTheXe) === cNorm);
        if (veh) {
          applyMatchedVehicleToForm(veh, 'CARD');
        } else {
          // Nhận diện tự động bãi theo ký hiệu thẻ đang gõ (S -> Bãi sau Nữ, T001-T399 -> Bãi trước Nam, T401-T599 -> Xe ngoài)
          const loai = document.getElementById('txLoai').value;
          if (/^S\d+$/i.test(cNorm) && loai === 'XE_NOI_TRU') {
            document.getElementById('txBaiNoiTru').value = 'XE_NOI_TRU_S';
            document.getElementById('lblSoTheXe').textContent = `Số thẻ xe (${formatRangeText('XE_NOI_TRU_S')}) *`;
          } else {
            const mT = cNorm.match(/^T(\d+)$/i);
            if (mT) {
              const num = parseInt(mT[1], 10);
              if (num >= 1 && num <= 399 && loai === 'XE_NOI_TRU') {
                document.getElementById('txBaiNoiTru').value = 'XE_NOI_TRU_T';
                document.getElementById('lblSoTheXe').textContent = `Số thẻ xe (${formatRangeText('XE_NOI_TRU_T')}) *`;
              } else if (num >= 401 && num <= 599 && loai === 'XE_NOI_TRU') {
                document.getElementById('txLoai').value = 'XE_NGOAI_1';
                onServiceTypeChange();
                document.getElementById('txSoTheXe').value = rawVal;
              }
            }
          }
        }
      }
      refreshInlineEntityLookup();
    }

    function onPlateInput() {
      const pKey = uniquePlateClient(document.getElementById('txBienSo').value);
      if (pKey) {
        const veh = STATE.vehicles.find(v => v.trangThaiXe !== 'DA_HUY' && uniquePlateClient(v.bienSoXe) === pKey);
        if (veh) applyMatchedVehicleToForm(veh, 'PLATE');
      }
      refreshInlineEntityLookup();
    }

    function onMssvInput() {
      const mssv = document.getElementById('txMssv').value.trim().toLowerCase();
      if (!mssv) {
        refreshInlineEntityLookup();
        return;
      }
      const sv = STATE.students.find(s => s.mssv.toLowerCase() === mssv);
      const svVeh = STATE.vehicles.find(v => v.trangThaiXe !== 'DA_HUY' && v.mssv && v.mssv.toLowerCase() === mssv);

      if (sv || svVeh) {
        const loai = document.getElementById('txLoai').value;
        if (svVeh && (loai === 'XE_NOI_TRU' || loai === 'SAC_DIEN' || ['XE_NGOAI_1', 'XE_NGOAI_2', 'XE_NGOAI_3', 'XE_NGOAI_4'].includes(loai))) {
          applyMatchedVehicleToForm(svVeh, 'MSSV');
          // Bổ sung chéo thông tin Phòng / Họ tên / Email từ DataSinhVien nếu DataXe còn thiếu
          if (sv) {
            if (sv.hoTen && !document.getElementById('txHoTen').value) document.getElementById('txHoTen').value = sv.hoTen;
            if (sv.phong) document.getElementById('txPhong').value = sv.phong;
            if (sv.email) document.getElementById('txEmail').value = sv.email;
          }
        } else if (sv) {
          document.getElementById('txHoTen').value = sv.hoTen;
          document.getElementById('txPhong').value = sv.phong;
          document.getElementById('txEmail').value = sv.email;

          if (loai === 'XE_NOI_TRU') {
            const autoZone = getRoomCardCategory(sv.phong);
            document.getElementById('txBaiNoiTru').value = autoZone;
            document.getElementById('lblSoTheXe').textContent = `Số thẻ xe (${formatRangeText(autoZone)}) *`;
            document.getElementById('txBienSo').value = '';
            suggestNextCardInTx();
          } else if (loai === 'TU_LANH' && sv.hanTuLanh && (STATE.billingMode === 'MOT_THANG' || STATE.billingMode === 'NHIEU_THANG')) {
            document.getElementById('txTuNgay').value = nextDayAfterVn(sv.hanTuLanh);
            recalcEndDateFromMonths();
          }
        }
        calcTxTotal();
      }
      refreshInlineEntityLookup();
    }

    function onTxPhongInput() {
      const loai = document.getElementById('txLoai').value;
      if (loai !== 'XE_NOI_TRU') return;
      const phong = document.getElementById('txPhong').value;
      const curCard = normCard(document.getElementById('txSoTheXe').value);
      const existingVeh = curCard ? STATE.vehicles.find(v => v.trangThaiXe !== 'DA_HUY' && normCard(v.soTheXe) === curCard) : null;
      if (!existingVeh && normRoom(phong)) {
        const autoZone = getRoomCardCategory(phong);
        document.getElementById('txBaiNoiTru').value = autoZone;
        document.getElementById('lblSoTheXe').textContent = `Số thẻ xe (${formatRangeText(autoZone)}) *`;
        suggestNextCardInTx();
      }
      refreshInlineEntityLookup();
    }

    function refreshInlineEntityLookup() {
      const loai = document.getElementById('txLoai').value;
      const cardNorm = normCard(document.getElementById('txSoTheXe').value);
      const plateNorm = normPlate(document.getElementById('txBienSo').value);
      const mssv = document.getElementById('txMssv').value.trim().toLowerCase();

      const banner = document.getElementById('entityPaidBanner');
      const histBox = document.getElementById('inlineHistoryBox');
      if (banner) banner.classList.add('hidden');
      if (histBox) histBox.classList.add('hidden');

      let matchedTxs = [];
      const isVehOrSac = ['XE_NOI_TRU', 'SAC_DIEN', 'XE_NGOAI_1', 'XE_NGOAI_2', 'XE_NGOAI_3', 'XE_NGOAI_4'].includes(loai);

      if (isVehOrSac && (plateNorm || cardNorm)) {
        const veh = STATE.vehicles.find(v =>
          v.trangThaiXe !== 'DA_HUY' && (
            (cardNorm && normCard(v.soTheXe) === cardNorm) ||
            (plateNorm && normPlate(v.bienSoXe) === plateNorm)
          )
        );
        if (veh) {
          if (banner) banner.classList.remove('hidden');
          const isFree = isFreeGuestType(veh.phanLoaiXe);
          const hanText = isFree ? 'Không hết hạn (Miễn phí 0đ)' : (veh.thuDenNgay || 'Chưa đóng');
          const evPart = veh.laXeDien
            ? ` • <span class="badge badge-ev">⚡ Xe điện</span> Sạc đến: <strong style="color:${veh.conHanSac ? 'var(--success)' : 'var(--danger)'}">${esc(veh.sacDenNgay || 'Chưa đóng sạc')}</strong>`
            : '';
          banner.innerHTML = `
            <div>
              Số thẻ: ${cardTagHtml(veh.soTheXe)} ${vehicleZoneBadgeHtml(veh.phanLoaiXe)} •
              Biển số: <strong>${esc(veh.bienSoXe)}</strong> (${esc(veh.hoTen)} - ${esc(veh.phong)}) •
              Hạn gửi xe: <strong style="color:${veh.conHan ? 'var(--success)' : 'var(--danger)'}">${esc(hanText)}</strong>
              ${evPart}
            </div>
            <span class="badge ${(isFree || (loai === 'SAC_DIEN' ? veh.conHanSac : veh.conHan)) ? 'badge-paid' : 'badge-unpaid'}">
              ${isFree ? 'Xe khách Tiếng Anh • Miễn phí' : (loai === 'SAC_DIEN'
                ? (veh.laXeDien && veh.conHanSac ? 'Còn hạn sạc điện' : 'Cần đóng phí sạc tháng')
                : (veh.conHan ? 'Còn hạn gửi xe' : 'Quá hạn / Cần thu tiếp'))}
            </span>
          `;
        }
        matchedTxs = STATE.transactions.filter(t =>
          (cardNorm && normCard(t.soTheXe) === cardNorm) ||
          (plateNorm && normPlate(t.bienSoXe) === plateNorm)
        );
      } else if (mssv) {
        const sv = STATE.students.find(s => s.mssv.toLowerCase() === mssv);
        if (sv) {
          if (banner) banner.classList.remove('hidden');
          const rInfo = getRoomCardInfo(sv.phong);
          banner.innerHTML = `
            <div>
              Sinh viên: <strong>${esc(sv.hoTen)}</strong> •
              Phòng: <strong>${esc(sv.phong)}</strong> &rarr; Cấu hình thẻ xe: <span class="badge ${rInfo.letter === 'S' ? 'badge-nu' : 'badge-nam'}">Chữ ${rInfo.letter} (${rInfo.letter === 'S' ? 'S001–S999' : 'T001–T399'})</span>
              ${loai === 'TU_LANH' ? ` • Hạn tủ lạnh: <strong>${esc(sv.hanTuLanh || 'Chưa đóng')}</strong>` : ''}
            </div>
          `;
        }
        matchedTxs = STATE.transactions.filter(t => t.mssv.toLowerCase() === mssv);
      }

      if (matchedTxs.length > 0) {
        if (histBox) histBox.classList.remove('hidden');
        document.getElementById('inlineHistoryTitle').textContent = `Lịch sử phiếu thu gần đây (${matchedTxs.length} phiếu)`;
        document.getElementById('inlineHistoryBody').innerHTML = matchedTxs.slice(0, 8).map(t => {
          const isPending = t.trangThai === 'CHO_THANH_TOAN';
          return `
          <tr>
            <td><strong>${esc(t.maGD)}</strong></td>
            <td>${esc(t.ngayThu)}</td>
            <td><span class="badge ${t.loaiDichVu === 'SAC_DIEN' ? 'badge-ev' : 'badge-service'}">${esc(SERVICE_NAMES[t.loaiDichVu] || t.loaiDichVu)}</span></td>
            <td>${t.soTheXe ? cardTagHtml(t.soTheXe) + ' ' : ''}${esc(t.bienSoXe || '')}</td>
            <td><span class="badge badge-mode">${esc(MODE_SHORT[t.cheDoThu] || t.cheDoThu)}</span> ${esc(t.kyMoTa)}</td>
            <td>${esc(t.tuNgay || '-')}</td>
            <td><strong style="color:${isPending ? '#b45309' : 'var(--primary)'};">${esc(t.denNgay || '-')}</strong></td>
            <td>${isPending ? '<span class="badge badge-unpaid">⏳ Chờ TT</span>' : '<span class="badge badge-paid">✅ Đã TT</span>'}</td>
            <td style="font-weight:700;">${Number(t.thanhTien).toLocaleString('vi-VN')} đ</td>
          </tr>
        `;
        }).join('');
      }
    }

    function resetTxForm() {
      ['txSoTheXe', 'txBienSo', 'txMssv', 'txHoTen', 'txPhong', 'txEmail', 'txGhiChu'].forEach(id => {
        document.getElementById(id).value = '';
      });
      document.getElementById('chkThuKemSac').checked = false;
      $cls('evAddonFields').add('hidden');
      document.getElementById('txTuNgay').value = todayIso();
      onServiceTypeChange();
    }

    async function submitTransaction() {
      const rawLoai = document.getElementById('txLoai').value;
      const phanLoaiXe = rawLoai === 'XE_NOI_TRU' ? document.getElementById('txBaiNoiTru').value : rawLoai;
      const effectiveLoai = rawLoai === 'XE_NOI_TRU' ? phanLoaiXe : rawLoai;
      const hoTen = document.getElementById('txHoTen').value.trim();
      const mssv = document.getElementById('txMssv').value.trim();
      const soTheXe = normCard(document.getElementById('txSoTheXe').value);
      const bienSoXe = document.getElementById('txBienSo').value.trim();
      const denNgayVn = isoToVn(document.getElementById('txDenNgay').value);
      const isParking = ['XE_NOI_TRU', 'XE_NGOAI_1', 'XE_NGOAI_2', 'XE_NGOAI_3', 'XE_NGOAI_4'].includes(rawLoai);

      if (rawLoai !== 'XE_LUOT' && !hoTen) return showToast('Vui lòng nhập Họ và tên người nộp.');
      if (isParking && !bienSoXe && !soTheXe && !mssv) return showToast('Vui lòng nhập Biển số xe (hoặc ghi KHÔNG).');
      if (rawLoai === 'SAC_DIEN' && !soTheXe && !bienSoXe && !mssv) {
        return showToast('Vui lòng nhập Số thẻ xe (VD: T001, S001), Biển số xe hoặc MSSV để thu tiền sạc điện.');
      }
      if (isParking && soTheXe) {
        const rangeErr = validateCardClient(phanLoaiXe, soTheXe);
        if (rangeErr) return showToast(rangeErr);
      }

      // Chặn lập phiếu khi Hạn mới <= Hạn cũ (không thể tăng hạn trong học kỳ)
      if (isParking || rawLoai === 'SAC_DIEN' || rawLoai === 'TU_LANH') {
        const maxErr = checkMaxExpiryErrorClient(effectiveLoai, soTheXe, bienSoXe, mssv, denNgayVn);
        if (maxErr) return showToast(maxErr);
      }

      const thuKemSacDien = rawLoai === 'XE_NOI_TRU' && document.getElementById('chkThuKemSac').checked;
      const sacDenVn = isoToVn(document.getElementById('txSacDenNgay').value);
      if (thuKemSacDien) {
        const sacErr = checkMaxExpiryErrorClient('SAC_DIEN', soTheXe, bienSoXe, mssv, sacDenVn || denNgayVn);
        if (sacErr) return showToast(sacErr);
      }

      const btn = document.getElementById('btnSubmitTx');
      btn.disabled = true;
      try {
        const res = await apiCall('createTransaction', {
          loaiDichVu: effectiveLoai,
          phanLoaiXe,
          cheDoThu: STATE.billingMode,
          kyMoTa: document.getElementById('txKyMoTa').value.trim(),
          tuNgay: isoToVn(document.getElementById('txTuNgay').value),
          denNgay: denNgayVn,
          mssv,
          hoTen,
          phong: document.getElementById('txPhong').value.trim(),
          email: document.getElementById('txEmail').value.trim(),
          soTheXe,
          bienSoXe: bienSoXe || 'KHÔNG',
          soLuong: document.getElementById('txSoLuong').value,
          donGia: document.getElementById('txDonGia').value,
          phuongThuc: document.getElementById('txPhuongThuc').value,
          ghiChu: document.getElementById('txGhiChu').value.trim(),
          thuKemSacDien,
          soThangSac: document.getElementById('txSoThangSac').value,
          donGiaSac: document.getElementById('txDonGiaSac').value,
          sacTuNgay: isoToVn(document.getElementById('txSacTuNgay').value),
          sacDenNgay: sacDenVn
        });
        showToast(res.message);
        if (res.ok) {
          STATE.transactions = res.transactions;
          STATE.vehicles = res.vehicles;
          STATE.students = res.students;
          rebuildDatalists();
          refreshInlineEntityLookup();
          renderTransactions();
          renderZoneCapacityStats();
          renderVehicles();
          renderStudents();
          renderReportStats();
        }
      } catch (err) {
        showToast('Lỗi lập phiếu: ' + (err.message || err));
      } finally {
        btn.disabled = false;
      }
    }

    let SELECTED_PENDING_TX_IDS = new Set();

    let SELECTED_PAY_HIST_MAGDS = new Set();

    function updatePendingPaymentBarStats() {
      const isAdmin = STATE.user && STATE.user.vaiTro === 'admin';
      const allTx = STATE.transactions || [];
      const allTxMap = {};
      const validPendingMap = {};
      let pendingCount = 0;
      let pendingSum = 0;

      allTx.forEach(t => {
        const amt = Number(t.thanhTien) || 0;
        allTxMap[t.maGD] = t;
        if (t.trangThai === 'CHO_THANH_TOAN') {
          pendingCount++;
          validPendingMap[t.maGD] = amt;
          pendingSum += amt;
        }
      });

      // Admin có thể tích chọn cả phiếu Đã thanh toán & Chờ thanh toán để xóa hàng loạt; User khác chỉ tích phiếu Chờ thanh toán
      Array.from(SELECTED_PENDING_TX_IDS).forEach(id => {
        if (!allTxMap[id]) SELECTED_PENDING_TX_IDS.delete(id);
        else if (!isAdmin && validPendingMap[id] === undefined) SELECTED_PENDING_TX_IDS.delete(id);
      });

      let selCount = 0;
      let selMoney = 0;
      SELECTED_PENDING_TX_IDS.forEach(id => {
        if (allTxMap[id]) {
          selCount++;
          selMoney += Number(allTxMap[id].thanhTien) || 0;
        }
      });

      const elPCount = document.getElementById('txStatPendingCount');
      const elPMoney = document.getElementById('txStatPendingMoney');
      const elSCount = document.getElementById('txStatSelectedCount');
      const elSMoney = document.getElementById('txStatSelectedMoney');
      if (elPCount) elPCount.textContent = pendingCount;
      if (elPMoney) elPMoney.textContent = pendingSum.toLocaleString('vi-VN') + ' đ';
      if (elSCount) elSCount.textContent = selCount;
      if (elSMoney) elSMoney.textContent = selMoney.toLocaleString('vi-VN') + ' đ';
      const btnDel = document.getElementById('btnBatchDeleteTx');
      if (btnDel && isAdmin) {
        btnDel.textContent = selCount > 0 ? `🗑️ Xóa ${selCount} phiếu đã chọn` : '🗑️ Xóa hàng loạt phiếu đã chọn';
      }
    }

    function onToggleSinglePendingTx(maGD, checked) {
      if (checked) SELECTED_PENDING_TX_IDS.add(maGD);
      else SELECTED_PENDING_TX_IDS.delete(maGD);
      updatePendingPaymentBarStats();
    }

    function toggleAllPendingTxCheckboxes(checked) {
      document.querySelectorAll('.tx-pay-chk:not(:disabled)').forEach(cb => {
        cb.checked = Boolean(checked);
        if (checked) SELECTED_PENDING_TX_IDS.add(cb.value);
        else SELECTED_PENDING_TX_IDS.delete(cb.value);
      });
      updatePendingPaymentBarStats();
    }

    function selectAllPendingTransactions() {
      const statusEl = document.getElementById('filterTxStatus');
      if (statusEl && statusEl.value === 'DA_THU') statusEl.value = 'CHO_THANH_TOAN';
      (STATE.transactions || []).forEach(t => {
        if (t.trangThai === 'CHO_THANH_TOAN') SELECTED_PENDING_TX_IDS.add(t.maGD);
      });
      renderTransactions();
      const chkAll = document.getElementById('chkAllPendingTx');
      if (chkAll) chkAll.checked = SELECTED_PENDING_TX_IDS.size > 0;
      if (!SELECTED_PENDING_TX_IDS.size) {
        showToast('Hiện không có phiếu thu nào đang chờ thanh toán.');
      } else {
        showToast(`Đã tích chọn ${SELECTED_PENDING_TX_IDS.size} phiếu chờ thanh toán.`);
      }
    }

    async function confirmSingleTransactionPayment(maGD) {
      const tx = (STATE.transactions || []).find(t => t.maGD === maGD);
      if (!tx) return;
      const ok = await openConfirmModal(
        `Xác nhận khách đã thanh toán phiếu ${tx.maGD} (${tx.soTheXe ? 'Thẻ ' + tx.soTheXe + ' - ' : ''}${tx.hoTen || ''} — ${Number(tx.thanhTien).toLocaleString('vi-VN')} VNĐ)${tx.denNgay ? ' và cập nhật hạn mới đến ' + tx.denNgay : ''}?`
      );
      if (!ok) return;
      await executeConfirmTransactionsPayment([maGD]);
    }

    async function confirmSelectedTransactionsPayment() {
      const pendingSet = new Set((STATE.transactions || []).filter(t => t.trangThai === 'CHO_THANH_TOAN').map(t => t.maGD));
      const ids = Array.from(SELECTED_PENDING_TX_IDS).filter(id => pendingSet.has(id));
      if (!ids.length) {
        return showToast('Vui lòng tích chọn ít nhất 1 phiếu đang ở trạng thái "Chờ thanh toán" để xác nhận thanh toán.');
      }
      let sum = 0;
      (STATE.transactions || []).forEach(t => {
        if (SELECTED_PENDING_TX_IDS.has(t.maGD) && t.trangThai === 'CHO_THANH_TOAN') {
          sum += Number(t.thanhTien) || 0;
        }
      });
      const ok = await openConfirmModal(
        `Xác nhận thanh toán hàng loạt cho ${ids.length} phiếu thu đã chọn (Tổng tiền: ${sum.toLocaleString('vi-VN')} VNĐ) và cập nhật ngày hạn mới vào DataXe / DataSinhVien?`
      );
      if (!ok) return;
      await executeConfirmTransactionsPayment(ids);
    }

    async function executeConfirmTransactionsPayment(maGDs) {
      const btn = document.getElementById('btnBatchConfirmPay');
      if (btn) btn.disabled = true;
      try {
        const res = await apiCall('confirmTransactionsPayment', { maGDs });
        showToast(res.message);
        if (res.ok) {
          maGDs.forEach(id => SELECTED_PENDING_TX_IDS.delete(id));
          STATE.transactions = res.transactions;
          if (res.paymentHistory) STATE.paymentHistory = res.paymentHistory;
          STATE.vehicles = res.vehicles;
          STATE.students = res.students;
          const chkAll = document.getElementById('chkAllPendingTx');
          if (chkAll) chkAll.checked = false;
          refreshInlineEntityLookup();
          renderTransactions();
          renderPaymentHistory();
          renderZoneCapacityStats();
          renderVehicles();
          renderStudents();
          renderReportStats();
        }
      } catch (err) {
        showToast('Lỗi xác nhận thanh toán: ' + (err.message || err));
      } finally {
        if (btn) btn.disabled = false;
      }
    }

    async function executeBatchDeleteTransactionsByIds(maGDs, btnId) {
      if (!STATE.user || STATE.user.vaiTro !== 'admin') {
        return showToast('Chỉ tài khoản Admin mới có quyền xóa phiếu hàng loạt.');
      }
      if (!maGDs || !maGDs.length) {
        return showToast('Vui lòng tích chọn ít nhất 1 phiếu cần xóa.');
      }
      const selectedTxs = (STATE.transactions || []).filter(t => maGDs.includes(t.maGD));
      const paidCnt = selectedTxs.filter(t => t.trangThai !== 'CHO_THANH_TOAN').length;
      const pendCnt = selectedTxs.length - paidCnt;
      const totalAmt = selectedTxs.reduce((s, t) => s + (Number(t.thanhTien) || 0), 0);

      const detailNote = paidCnt > 0
        ? ` (gồm ${pendCnt} phiếu chờ thanh toán và ${paidCnt} phiếu ĐÃ THANH TOÁN — hệ thống sẽ xóa khỏi Lịch sử thanh toán và tự động tính lại hạn đóng phí của xe/sinh viên)`
        : ` (${pendCnt} phiếu chờ thanh toán)`;

      const ok = await openConfirmModal(
        `⚠️ Admin xác nhận XÓA VĨNH VIỄN ${maGDs.length} phiếu đã tích chọn${detailNote}, tổng số tiền ${totalAmt.toLocaleString('vi-VN')} VNĐ?`
      );
      if (!ok) return;

      const btn = btnId ? document.getElementById(btnId) : null;
      if (btn) btn.disabled = true;
      try {
        const res = await apiCall('deleteBatchTransactions', { maGDs });
        showToast(res.message);
        if (res.ok) {
          maGDs.forEach(id => {
            SELECTED_PENDING_TX_IDS.delete(id);
            SELECTED_PAY_HIST_MAGDS.delete(id);
          });
          if (res.transactions) STATE.transactions = res.transactions;
          if (res.paymentHistory) STATE.paymentHistory = res.paymentHistory;
          if (res.vehicles) STATE.vehicles = res.vehicles;
          if (res.students) STATE.students = res.students;
          const chk1 = document.getElementById('chkAllPendingTx');
          if (chk1) chk1.checked = false;
          const chk2 = document.getElementById('chkAllPayHist');
          if (chk2) chk2.checked = false;
          rebuildFastIndexes();
          refreshInlineEntityLookup();
          renderTransactions();
          renderPaymentHistory();
          renderZoneCapacityStats();
          renderVehicles();
          renderStudents();
          renderReportStats();
        }
      } catch (err) {
        showToast('Lỗi xóa phiếu hàng loạt: ' + (err.message || err));
      } finally {
        if (btn) btn.disabled = false;
      }
    }

    async function deleteSelectedTransactionsBatch() {
      const ids = Array.from(SELECTED_PENDING_TX_IDS);
      await executeBatchDeleteTransactionsByIds(ids, 'btnBatchDeleteTx');
    }

    function onToggleSinglePayHist(maGD, checked) {
      if (!maGD) return;
      if (checked) SELECTED_PAY_HIST_MAGDS.add(maGD);
      else SELECTED_PAY_HIST_MAGDS.delete(maGD);
      updatePayHistDeleteBtnLabel();
    }

    function toggleAllPayHistCheckboxes(checked) {
      document.querySelectorAll('.pay-hist-chk:not(:disabled)').forEach(cb => {
        cb.checked = Boolean(checked);
        if (checked && cb.value) SELECTED_PAY_HIST_MAGDS.add(cb.value);
        else SELECTED_PAY_HIST_MAGDS.delete(cb.value);
      });
      updatePayHistDeleteBtnLabel();
    }

    function updatePayHistDeleteBtnLabel() {
      const isAdmin = STATE.user && STATE.user.vaiTro === 'admin';
      const btn = document.getElementById('btnBatchDeletePayHist');
      if (btn && isAdmin) {
        const n = SELECTED_PAY_HIST_MAGDS.size;
        btn.textContent = n > 0 ? `🗑️ Xóa ${n} phiếu thanh toán đã chọn` : '🗑️ Xóa hàng loạt phiếu đã chọn';
      }
    }

    async function deleteSelectedPayHistBatch() {
      const ids = Array.from(SELECTED_PAY_HIST_MAGDS);
      await executeBatchDeleteTransactionsByIds(ids, 'btnBatchDeletePayHist');
    }

    function jumpToPendingPaymentsLedger() {
      switchTab('tabCollect');
      const statusEl = document.getElementById('filterTxStatus');
      if (statusEl) statusEl.value = 'CHO_THANH_TOAN';
      renderTransactions();
      const ledgerEl = document.getElementById('ledgerCardSection');
      if (ledgerEl) ledgerEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }

    function renderTransactions() {
      const q = document.getElementById('filterTxSearch').value.trim().toLowerCase();
      const statusFilterEl = document.getElementById('filterTxStatus');
      const statusFilter = statusFilterEl ? statusFilterEl.value : 'ALL';
      const type = document.getElementById('filterTxType').value;
      const mode = document.getElementById('filterTxMode').value;
      const canDelete = ['admin', 'ke_toan'].includes(STATE.user.vaiTro);

      updatePendingPaymentBarStats();

      const filtered = STATE.transactions.filter(t => {
        const tStatus = t.trangThai === 'CHO_THANH_TOAN' ? 'CHO_THANH_TOAN' : 'DA_THU';
        if (statusFilter !== 'ALL' && tStatus !== statusFilter) return false;
        if (type !== 'ALL') {
          if (canonVehCat(t.loaiDichVu) !== canonVehCat(type)) {
            return false;
          }
        }
        if (mode !== 'ALL' && t.cheDoThu !== mode) return false;
        if (q) {
          const hay = [t.maGD, t.soTheXe, t.bienSoXe, t.mssv, t.hoTen, t.phong, t.kyMoTa, t.ghiChu].join(' ').toLowerCase();
          if (!hay.includes(q)) return false;
        }
        return true;
      });

      const tbody = document.getElementById('txTableBody');
      if (!filtered.length) {
        tbody.innerHTML = '<tr><td colspan="13" style="text-align:center;color:var(--muted);padding:18px;">Chưa có phiếu thu nào khớp bộ lọc.</td></tr>';
        return;
      }

      tbody.innerHTML = filtered.slice(0, 250).map(t => {
        const isPending = t.trangThai === 'CHO_THANH_TOAN';
        const isAdminUser = STATE.user && STATE.user.vaiTro === 'admin';
        const canTickRow = isPending || isAdminUser;
        const isChecked = canTickRow && SELECTED_PENDING_TX_IDS.has(t.maGD);

        const dateColHtml = t.denNgay
          ? (isPending
              ? `<div style="font-size:11.5px;color:#b45309;">Khi TT lên hạn:</div><strong style="color:#b45309;">${esc(t.denNgay)}</strong>`
              : `<span style="font-size:12px;">${t.tuNgay ? esc(t.tuNgay) + ' &rarr; ' : 'Đến '}<strong style="color:var(--primary);">${esc(t.denNgay)}</strong></span>`)
          : '<span style="color:var(--muted);font-size:12px;">-</span>';

        const isAdminRole = STATE.user && STATE.user.vaiTro === 'admin';
        const canConfirmPay = canCurrentUserConfirmPayment();
        const statusBadgeHtml = isPending
          ? `<span class="badge badge-unpaid">⏳ Chờ thanh toán</span>
             <div style="font-size:11px;color:#b45309;margin-top:2px;">${t.lanGuiMailTT ? ('Đã gửi mail: ' + esc(t.lanGuiMailTT)) : 'Chưa cấp hạn mới'}</div>`
          : `<span class="badge badge-paid">✅ Đã thanh toán</span>
             <div style="font-size:11px;color:var(--success);margin-top:2px;" title="${esc(t.nguoiBamThanhToan || '')}">${esc(t.nguoiBamThanhToan ? ('Bởi: ' + t.nguoiBamThanhToan) : 'Đã cập nhật hạn')}</div>`;

        return `
        <tr style="${isPending ? 'background:#fffbeb;' : ''}">
          <td>
            <input type="checkbox" class="tx-pay-chk" value="${esc(t.maGD)}"
              ${isChecked ? 'checked' : ''}
              ${!canTickRow ? 'disabled' : ''}
              onchange="onToggleSinglePendingTx('${esc(t.maGD)}', this.checked)">
          </td>
          <td><strong>${esc(t.maGD)}</strong></td>
          <td style="font-size:12px;">${esc(t.ngayThu)}</td>
          <td><span class="badge ${t.loaiDichVu === 'SAC_DIEN' ? 'badge-ev' : 'badge-service'}">${esc(SERVICE_NAMES[t.loaiDichVu] || t.loaiDichVu)}</span></td>
          <td>
            <span class="badge badge-mode">${esc(MODE_SHORT[t.cheDoThu] || t.cheDoThu)}</span>
            <div style="font-size:11.5px;color:var(--muted);margin-top:2px;">${esc(t.kyMoTa)}</div>
          </td>
          <td>${dateColHtml}</td>
          <td>
            <div style="font-weight:600;">${esc(t.hoTen)}</div>
            <div style="font-size:11px;color:var(--muted);">${esc(t.mssv)}</div>
          </td>
          <td>${esc(t.phong || '-')}</td>
          <td>
            ${t.soTheXe ? cardTagHtml(t.soTheXe) + ' ' : ''}
            ${t.bienSoXe ? `<strong>${esc(t.bienSoXe)}</strong>` : '-'}
          </td>
          <td>${formatMonthsVnClient(t.soLuong)}</td>
          <td style="font-weight:700;color:var(--primary);white-space:nowrap;">${Number(t.thanhTien).toLocaleString('vi-VN')} đ</td>
          <td>${statusBadgeHtml}</td>
          <td style="white-space:nowrap;">
            ${isPending ? `<button type="button" class="btn btn-outline btn-sm" onclick="openAdminInvoiceQrModal('${esc(t.maGD)}')" title="Xem mã VietQR của phiếu này">📱 QR</button> ` : ''}
            ${(isPending && isAdminRole) ? `<button type="button" class="btn btn-warning btn-sm" onclick="sendSinglePaymentEmail('${esc(t.maGD)}')" title="Admin gửi email đề nghị thanh toán kèm link QR">📧 Mail TT</button> ` : ''}
            ${(isPending && canConfirmPay) ? `<button type="button" class="btn btn-success btn-sm" onclick="confirmSingleTransactionPayment('${esc(t.maGD)}')">💳 Thanh toán</button> ` : ''}
            ${canDelete ? `<button type="button" class="btn btn-danger btn-sm" onclick="removeTx('${esc(t.maGD)}')">Xóa</button>` : ''}
          </td>
        </tr>
      `;
      }).join('');
    }

    async function removeTx(maGD) {
      const ok = await openConfirmModal('Xóa phiếu thu ' + maGD + '? Hệ thống sẽ tự tính lại hạn gửi xe / hạn sạc điện gần nhất.');
      if (!ok) return;
      const res = await apiCall('deleteTransaction', { maGD });
      showToast(res.message);
      if (res.ok) {
        STATE.transactions = res.transactions;
        STATE.vehicles = res.vehicles;
        renderTransactions();
        renderZoneCapacityStats();
        renderVehicles();
        renderReportStats();
        refreshInlineEntityLookup();
      }
    }

    /* ================= TAB 2: DATA XE (2 BÃI TỰ ĐỘNG + 4 LOẠI XE NGOÀI (GỒM LOẠI 4 SACOMBANK) + XE ĐIỆN) ================= */
    function renderZoneCapacityStats() {
      const rNam = getCardRangeRuleClient('XE_NOI_TRU_T');
      const rNu = getCardRangeRuleClient('XE_NOI_TRU_S');
      const rExt = getCardRangeRuleClient('XE_NGOAI_1');

      const capNam = rNam.max - rNam.min + 1;
      const capNu = rNu.max - rNu.min + 1;
      const capExt = rExt.max - rExt.min + 1;

      const activeVehs = STATE.vehicles.filter(v => v.trangThaiXe !== 'DA_HUY');
      const cancelledCount = STATE.vehicles.filter(v => v.trangThaiXe === 'DA_HUY').length;
      const countNam = activeVehs.filter(v => canonVehCat(v.phanLoaiXe) === 'XE_NOI_TRU_T').length;
      const countNu = activeVehs.filter(v => canonVehCat(v.phanLoaiXe) === 'XE_NOI_TRU_S').length;
      const countExt = activeVehs.filter(v => ['XE_NGOAI_1', 'XE_NGOAI_2', 'XE_NGOAI_3', 'XE_NGOAI_4', 'XE_NGOAI'].includes(v.phanLoaiXe)).length;
      const countAvTa = activeVehs.filter(v => isFreeGuestType(v.phanLoaiXe)).length;

      const evVehs = activeVehs.filter(v => v.laXeDien);
      const evOverdue = evVehs.filter(v => !v.conHanSac).length;

      const nextNam = computeNextCardCodeClient('XE_NOI_TRU_T') || 'Đầy';
      const nextNu = computeNextCardCodeClient('XE_NOI_TRU_S') || 'Đầy';
      const nextExt = computeNextCardCodeClient('XE_NGOAI_1') || 'Đầy';
      const nextAv = computeNextCardCodeClient('XE_KHACH_AV') || 'Đầy';
      const nextTa = computeNextCardCodeClient('XE_KHACH_TA') || 'Đầy';

      document.getElementById('zoneCapacityGrid').innerHTML = `
        <div class="zone-card" style="border-left:4px solid #1d4ed8;">
          <div class="zone-card-title">
            <span>THẺ CHỮ T (${formatRangeText('XE_NOI_TRU_T')})</span>
            <span class="badge badge-nam">Kế: ${esc(nextNam)}</span>
          </div>
          <div class="zone-card-num">${countNam} / ${capNam} xe</div>
          <div class="zone-card-sub">Theo phòng cài chữ T (Trống ${Math.max(0, capNam - countNam)})</div>
        </div>
        <div class="zone-card" style="border-left:4px solid #be185d;">
          <div class="zone-card-title">
            <span>THẺ CHỮ S (${formatRangeText('XE_NOI_TRU_S')})</span>
            <span class="badge badge-nu">Kế: ${esc(nextNu)}</span>
          </div>
          <div class="zone-card-num" style="color:#9d174d;">${countNu} / ${capNu} xe</div>
          <div class="zone-card-sub">Theo phòng cài chữ S (Trống ${Math.max(0, capNu - countNu)})</div>
        </div>
        <div class="zone-card" style="border-left:4px solid #c2410c;">
          <div class="zone-card-title">
            <span>XE NGOÀI L1–L4 (${formatRangeText('XE_NGOAI_1')})</span>
            <span class="badge badge-ngoai">Kế: ${esc(nextExt)}</span>
          </div>
          <div class="zone-card-num" style="color:#b45309;">${countExt} / ${capExt} xe</div>
          <div class="zone-card-sub">Còn trống ${Math.max(0, capExt - countExt)} thẻ xe ngoài</div>
        </div>
        <div class="zone-card" style="border-left:4px solid #6d28d9;">
          <div class="zone-card-title">
            <span>XE KHÁCH TIẾNG ANH (AV &amp; TA)</span>
            <span class="badge badge-av">${esc(nextAv)} • ${esc(nextTa)}</span>
          </div>
          <div class="zone-card-num" style="color:#5b21b6;">${countAvTa} xe</div>
          <div class="zone-card-sub">0 đ (Miễn phí) • Không hết hạn</div>
        </div>
        <div class="zone-card" style="border-left:4px solid #0d9488;">
          <div class="zone-card-title">
            <span>⚡ XE ĐIỆN &amp; LỊCH SỬ HỦY</span>
            <span class="badge badge-ev">Quá hạn sạc: ${evOverdue}</span>
          </div>
          <div class="zone-card-num" style="color:#0f766e;">${evVehs.length} xe điện</div>
          <div class="zone-card-sub">Xe đã hủy (có lưu ngày): <strong>${cancelledCount}</strong></div>
        </div>
      `;
    }

    function renderVehicles() {
      const q = document.getElementById('filterVehSearch').value.trim().toLowerCase();
      const type = document.getElementById('filterVehType').value;
      const paid = document.getElementById('filterVehPaid').value;
      const role = STATE.user.vaiTro;
      const isAdmin = role === 'admin';
      const canEdit = ['admin', 'ke_toan', 'chuyen_vien'].includes(role);

      const filtered = STATE.vehicles.filter(v => {
        const isCancelled = v.trangThaiXe === 'DA_HUY';
        const isFree = isFreeGuestType(v.phanLoaiXe);

        // Lọc theo trạng thái Đang gửi / Đã hủy
        if (paid === 'DA_HUY') {
          if (!isCancelled) return false;
        } else if (paid !== 'ALL_WITH_CANCELLED') {
          if (isCancelled) return false;
        }

        if (type === 'ONLY_EV') {
          if (!v.laXeDien) return false;
        } else if (type !== 'ALL' && canonVehCat(v.phanLoaiXe) !== canonVehCat(type)) {
          return false;
        }

        if (paid === 'DA_XOA_APIXE' && !v.daXoaKhoiApiXe && (!v.ghiChuHeThong || !v.ghiChuHeThong.includes('Đã xóa khỏi hệ thống'))) return false;
        if (paid === 'XE_MOI_CHUA_THU' && (isFree || Boolean(v.thuDenNgay))) return false;
        if (paid === 'HET_HAN_DA_THU' && (isFree || !v.thuDenNgay || v.conHan)) return false;
        if (paid === 'QUA_HAN_GUI' && (isFree || v.conHan)) return false;
        if (paid === 'CON_HAN_GUI' && !v.conHan) return false;
        if (paid === 'QUA_HAN_SAC' && (!v.laXeDien || v.conHanSac)) return false;
        if (paid === 'CON_HAN_SAC' && (!v.laXeDien || !v.conHanSac)) return false;

        if (q) {
          const hay = [v.soTheXe, v.bienSoXe, v.hoTen, v.mssv, v.phong, v.tenXe, v.ngayHuy, v.ghiChu, v.ghiChuHeThong].join(' ').toLowerCase();
          if (!hay.includes(q)) return false;
        }
        return true;
      });

      const tbody = document.getElementById('vehTableBody');
      if (!filtered.length) {
        tbody.innerHTML = '<tr><td colspan="12" style="text-align:center;color:var(--muted);padding:18px;">Không có phương tiện nào khớp bộ lọc.</td></tr>';
        return;
      }

      const limitVeh = _TABLE_SHOW_ALL.veh ? filtered.length : 150;
      const moreVehHtml = filtered.length > limitVeh
        ? `<tr><td colspan="12" style="text-align:center;padding:10px;background:#f8fafc;"><button type="button" class="btn btn-outline btn-sm" onclick="expandFullTableRows('veh')">⚡ Đang hiển thị ${limitVeh} / ${filtered.length} xe để tối ưu tốc độ — Bấm xem toàn bộ ${filtered.length} xe</button></td></tr>`
        : '';
      tbody.innerHTML = filtered.slice(0, limitVeh).map(v => {
        const isCancelled = v.trangThaiXe === 'DA_HUY';
        const isFree = isFreeGuestType(v.phanLoaiXe);
        const anyOverdue = !isCancelled && ((!isFree && !v.conHan) || (v.laXeDien && !v.conHanSac));
        const hasEmailInSv = Boolean(lookupStudentEmailByMssv(v.mssv));

        const priceHtml = isFree
          ? '<span class="badge badge-av">0 đ (Miễn phí)</span>'
          : `<span style="font-weight:600;">${Number(v.mucPhiThang).toLocaleString('vi-VN')} đ</span>`;

        const expiryHtml = isFree
          ? `<div>${v.thuDenNgay ? `<strong>${esc(v.thuDenNgay)}</strong>` : '<span style="color:var(--muted);font-size:12px;">(Trống)</span>'}</div>
             <span class="badge badge-paid">Không hết hạn</span>`
          : (!v.thuDenNgay
              ? `<div><span style="color:var(--muted);font-size:12px;">(Chưa thu lần đầu)</span></div>
                 <span class="badge badge-mode">Xe mới • ĐK: ${esc(v.ngayDangKy || 'Chưa rõ')}</span>`
              : `<div><strong>${esc(v.thuDenNgay)}</strong></div>
                 <span class="badge ${v.conHan ? 'badge-paid' : 'badge-unpaid'}">${v.conHan ? 'Còn hạn' : 'Đã hết hạn'}</span>`);

        const evColHtml = v.laXeDien
          ? `<div><span class="badge badge-ev">⚡ ${Number(v.mucPhiSacThang || getDefaultPriceForType('SAC_DIEN')).toLocaleString('vi-VN')} đ/th</span></div>
             <div style="font-size:11.5px;margin-top:3px;">Đến: <strong>${esc(v.sacDenNgay || 'Chưa đóng')}</strong>
             <span class="badge ${v.conHanSac ? 'badge-paid' : 'badge-unpaid'}" style="margin-left:3px;">${v.conHanSac ? 'Còn hạn' : 'Quá hạn'}</span></div>`
          : '<span style="color:var(--muted);font-size:12px;">Không sạc</span>';

        const isDeletedInApiXe = Boolean(v.daXoaKhoiApiXe || (v.ghiChuHeThong && v.ghiChuHeThong.includes('Đã xóa khỏi hệ thống')));
        const apiXeNoteHtml = isDeletedInApiXe
          ? `<div style="margin-top:3px;"><span class="badge badge-unpaid" title="Cột R DataXe">⚠️ Đã xóa khỏi hệ thống</span></div>`
          : (v.ghiChuHeThong ? `<div style="font-size:11px;color:var(--muted);margin-top:2px;">Cột R: ${esc(v.ghiChuHeThong)}</div>` : '');
        const statusColHtml = isCancelled
          ? `<div><span class="badge badge-unpaid">Đã hủy xe</span></div>
             <div style="font-size:11.5px;font-weight:700;color:var(--danger);margin-top:3px;">Ngày hủy: ${esc(v.ngayHuy || '-')}</div>${apiXeNoteHtml}`
          : `<div><span class="badge badge-paid">Đang gửi</span></div>${apiXeNoteHtml}
             ${v.lanNhacCuoi ? `<div style="font-size:11px;color:var(--muted);margin-top:2px;">Nhắc: ${esc(v.lanNhacCuoi)}</div>` : ''}`;

        return `
        <tr style="${isCancelled ? 'opacity:0.74;background:#f8fafc;' : ''}">
          <td><input type="checkbox" class="veh-chk" value="${esc(v.soTheXe)}" ${!anyOverdue ? 'disabled' : ''}></td>
          <td>${cardTagHtml(v.soTheXe, isCancelled)}</td>
          <td>
            <div style="font-weight:700;color:var(--primary);">${esc(v.bienSoXe || "(Chưa có biển số)")}</div>
            <div style="font-size:11px;color:var(--muted);">${esc(v.tenXe || v.ghiChu)}</div>
          </td>
          <td>${vehicleZoneBadgeHtml(v.phanLoaiXe)}</td>
          <td>
            <div style="font-weight:600;">${esc(v.hoTen)}</div>
            <div style="font-size:11px;color:var(--muted);">${esc(v.mssv || '-')}</div>
          </td>
          <td><strong>${esc(v.phong || '')}</strong></td>
          <td style="font-size:12px;">${esc(v.ngayDangKy || '-')}</td>
          <td>${priceHtml}</td>
          <td>${expiryHtml}</td>
          <td>${evColHtml}</td>
          <td>${statusColHtml}</td>
          <td style="white-space:nowrap;">
            ${(!isCancelled && !isFree) ? `<button type="button" class="btn btn-success btn-sm" onclick="jumpToCollectVehicle('${esc(v.soTheXe)}', 'PARKING')">Thu xe</button>` : ''}
            ${(!isCancelled && (!isFree || v.laXeDien)) ? `<button type="button" class="btn btn-ev btn-sm" onclick="jumpToCollectVehicle('${esc(v.soTheXe)}', 'CHARGING')" title="Thu tiền sạc xe điện theo tháng">⚡ Thu sạc</button>` : ''}
            <button type="button" class="btn btn-outline btn-sm" onclick="openEntityHistoryModal('XE', '${esc(v.bienSoXe)}', '${esc(v.soTheXe)}')">Lịch sử</button>
            ${(!isCancelled && !isFree && !v.thuDenNgay && canEdit) ? `<button type="button" class="btn btn-ev btn-sm" onclick="remindSingleNewVehicle('${esc(v.soTheXe)}')" title="Tạo phiếu xe mới (nếu chưa có) & gửi mail đề nghị đóng tiền">📧 Nhắc xe mới</button>` : ((anyOverdue && canEdit && hasEmailInSv) ? `<button type="button" class="btn btn-warning btn-sm" onclick="remindSingleVehicle('${esc(v.soTheXe)}')">Nhắc mail</button>` : '')}
            ${(!isCancelled && canEdit) ? `<button type="button" class="btn btn-outline btn-sm" onclick="editVehicle('${esc(v.soTheXe)}')">Sửa</button>` : ''}
            ${(!isCancelled && isAdmin) ? `<button type="button" class="btn btn-danger btn-sm" onclick="openCancelVehicleModal('${esc(v.soTheXe)}', '${esc(v.bienSoXe)}', '${esc(v.hoTen)}')">Hủy xe</button>` : ''}
            ${(isCancelled && isAdmin) ? `<button type="button" class="btn btn-outline btn-sm" onclick="restoreCancelledVehicle('${esc(v.soTheXe)}', '${esc(v.bienSoXe)}')">Khôi phục</button>` : ''}
          </td>
        </tr>
      `}).join('') + moreVehHtml;
    }

    function jumpToCollectVehicle(soTheXe, collectKind) {
      const v = STATE.vehicles.find(x => x.trangThaiXe !== 'DA_HUY' && normCard(x.soTheXe) === normCard(soTheXe));
      if (!v) return;
      if (collectKind === 'PARKING' && isFreeGuestType(v.phanLoaiXe)) {
        return showToast('Xe khách học Tiếng Anh (AV / TA) miễn phí và không hết hạn.');
      }
      switchTab('tabCollect');

      if (collectKind === 'CHARGING') {
        document.getElementById('txLoai').value = 'SAC_DIEN';
        onServiceTypeChange();
        document.getElementById('txSoTheXe').value = v.soTheXe;
        document.getElementById('txBienSo').value = v.bienSoXe;
        applyMatchedVehicleToForm(v, 'CARD');
        refreshInlineEntityLookup();
      } else {
        const vCat = canonVehCat(v.phanLoaiXe);
        if (vCat === 'XE_NOI_TRU_T' || vCat === 'XE_NOI_TRU_S') {
          document.getElementById('txLoai').value = 'XE_NOI_TRU';
          onServiceTypeChange();
          document.getElementById('txBaiNoiTru').value = vCat;
        } else {
          document.getElementById('txLoai').value = vCat;
          onServiceTypeChange();
        }
        document.getElementById('txSoTheXe').value = v.soTheXe;
        document.getElementById('txBienSo').value = v.bienSoXe;
        applyMatchedVehicleToForm(v, 'CARD');
        refreshInlineEntityLookup();
      }
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }

    function openEntityHistoryModal(kind, key, cardCode = '') {
      let list = [];
      if (kind === 'XE') {
        const p = normPlate(key);
        const c = normCard(cardCode);
        list = STATE.transactions.filter(t =>
          (p && normPlate(t.bienSoXe) === p) ||
          (c && normCard(t.soTheXe) === c)
        );
        document.getElementById('histModalTitle').textContent = `Lịch sử đóng tiền gửi xe & sạc điện — Số thẻ: ${cardCode || 'N/A'} • Biển số: ${key}`;
      } else {
        const m = key.toLowerCase();
        list = STATE.transactions.filter(t => t.mssv.toLowerCase() === m);
        document.getElementById('histModalTitle').textContent = 'Lịch sử đóng phí dịch vụ của MSSV: ' + key;
      }

      const tbody = document.getElementById('histModalBody');
      if (!list.length) {
        tbody.innerHTML = '<tr><td colspan="9" style="text-align:center;padding:18px;color:var(--muted);">Chưa có lịch sử thu trước đó.</td></tr>';
      } else {
        tbody.innerHTML = list.map(t => `
          <tr>
            <td><strong>${esc(t.maGD)}</strong></td>
            <td>${esc(t.ngayThu)}</td>
            <td><span class="badge ${t.loaiDichVu === 'SAC_DIEN' ? 'badge-ev' : 'badge-service'}">${esc(SERVICE_NAMES[t.loaiDichVu] || t.loaiDichVu)}</span></td>
            <td>${t.soTheXe ? cardTagHtml(t.soTheXe) + ' ' : ''}${esc(t.bienSoXe || '-')}</td>
            <td>${esc(t.kyMoTa)}</td>
            <td>${esc(t.tuNgay || '-')}</td>
            <td><strong style="color:var(--primary);">${esc(t.denNgay || '-')}</strong></td>
            <td style="font-weight:700;">${Number(t.thanhTien).toLocaleString('vi-VN')} đ</td>
            <td style="font-size:11.5px;">${esc(t.nguoiThu)}</td>
          </tr>
        `).join('');
      }
      $cls('historyModal').add('show');
    }

    function toggleAllVehCheckboxes(checked) {
      document.querySelectorAll('.veh-chk:not(:disabled)').forEach(cb => { cb.checked = checked; });
    }

    function selectAllOverdueVehicles() {
      document.getElementById('filterVehPaid').value = 'ALL';
      renderVehicles();
      toggleAllVehCheckboxes(true);
    }

    async function remindSingleVehicle(soTheXe) {
      const res = await apiCall('sendParkingReminders', { vehicleIds: [soTheXe] });
      showToast(res.message);
      if (res.ok) {
        STATE.vehicles = res.vehicles;
        STATE.mailQuota = res.mailQuota;
        document.getElementById('uiMailQuota').textContent = STATE.mailQuota;
        renderVehicles();
      }
    }

    async function sendSelectedReminders() {
      const ids = Array.from(document.querySelectorAll('.veh-chk:checked')).map(cb => cb.value);
      if (!ids.length) return showToast('Vui lòng tích chọn các xe đã quá hạn gửi xe hoặc quá hạn sạc điện.');
      const ok = await openConfirmModal('Gửi email nhắc gia hạn phí (tra cứu qua Email sinh viên trong DataSinhVien) cho ' + ids.length + ' phương tiện đã chọn?');
      if (!ok) return;

      const btn = document.getElementById('btnSendReminders');
      btn.disabled = true;
      try {
        const res = await apiCall('sendParkingReminders', { vehicleIds: ids });
        showToast(res.message);
        if (res.ok) {
          STATE.vehicles = res.vehicles;
          STATE.mailQuota = res.mailQuota;
          document.getElementById('uiMailQuota').textContent = STATE.mailQuota;
          renderVehicles();
        }
      } finally {
        btn.disabled = false;
      }
    }

    function toggleVehModalEvFields() {
      const isEv = document.getElementById('vehLaXeDien').checked;
      $cls('vehEvFieldsWrap').toggle('hidden', !isEv);
      if (isEv && (!document.getElementById('vehMucPhiSac').value || Number(document.getElementById('vehMucPhiSac').value) <= 0)) {
        document.getElementById('vehMucPhiSac').value = getDefaultPriceForType('SAC_DIEN');
      }
    }

    function openVehicleModal() {
      document.getElementById('vehModalTitle').textContent = 'Cấp Số Thẻ Xe & Thêm Vào DataXe';
      document.getElementById('vehOrigSoTheXe').value = '';
      document.getElementById('vehPhanLoai').value = getRoomCardCategory('');
      ['vehBienSo', 'vehTenXe', 'vehMssv', 'vehHoTen', 'vehPhong', 'vehThuDenNgay', 'vehGhiChu', 'vehSacDenNgay'].forEach(id => {
        document.getElementById(id).value = '';
      });
      document.getElementById('vehNgayDangKy').value = todayIso();
      document.getElementById('vehLaXeDien').checked = false;
      document.getElementById('vehMucPhiSac').value = getDefaultPriceForType('SAC_DIEN');
      toggleVehModalEvFields();
      onVehTypeModalChange();
      suggestNextCardInModal();
      $cls('vehicleModal').add('show');
    }

    function suggestNextCardInModal() {
      const loai = document.getElementById('vehPhanLoai').value;
      const nextCode = computeNextCardCodeClient(loai);
      if (!nextCode) {
        showToast('Dải thẻ ' + formatRangeText(loai) + ' đã hết chỗ trống!');
        return;
      }
      document.getElementById('vehSoTheXe').value = nextCode;
    }

    function onVehTypeModalChange() {
      const loai = document.getElementById('vehPhanLoai').value;
      const isFree = isFreeGuestType(loai);
      const mucPhiEl = document.getElementById('vehMucPhi');
      const thuDenEl = document.getElementById('vehThuDenNgay');

      mucPhiEl.value = getDefaultPriceForType(loai);
      mucPhiEl.readOnly = isFree;
      thuDenEl.disabled = false;

      document.getElementById('lblVehMucPhi').textContent = isFree
        ? 'Đơn giá (Xe khách AV/TA: Miễn phí 0đ)'
        : 'Đơn giá gửi xe / tháng (Cột H - VNĐ)';
      document.getElementById('lblVehThuDen').textContent = isFree
        ? 'Thu đến ngày (Cột I - AV/TA không hết hạn, Admin điền tay nếu cần)'
        : 'Thu đến ngày (Cột I - Admin điền tay / tự cập nhật khi thu)';
      document.getElementById('lblVehModalCard').textContent = `Số thẻ xe (${formatRangeText(loai)}) *`;

      if (!document.getElementById('vehOrigSoTheXe').value) {
        suggestNextCardInModal();
      }
    }

    function fillVehicleModalFromStudent() {
      const m = document.getElementById('vehMssv').value.trim().toLowerCase();
      const sv = STATE.students.find(s => s.mssv.toLowerCase() === m);
      if (sv) {
        document.getElementById('vehHoTen').value = sv.hoTen;
        document.getElementById('vehPhong').value = sv.phong;

        if (!document.getElementById('vehOrigSoTheXe').value) {
          const curType = document.getElementById('vehPhanLoai').value;
          if (!isFreeGuestType(curType) && !['XE_NGOAI_1', 'XE_NGOAI_2', 'XE_NGOAI_3', 'XE_NGOAI_4'].includes(curType)) {
            document.getElementById('vehPhanLoai').value = getRoomCardCategory(sv.phong);
            onVehTypeModalChange();
          }
        }
      }
    }

    function onVehModalPhongInput() {
      if (document.getElementById('vehOrigSoTheXe').value) return;
      const curType = document.getElementById('vehPhanLoai').value;
      if (isFreeGuestType(curType) || ['XE_NGOAI_1', 'XE_NGOAI_2', 'XE_NGOAI_3', 'XE_NGOAI_4'].includes(curType)) return;
      const ph = document.getElementById('vehPhong').value;
      if (normRoom(ph)) {
        document.getElementById('vehPhanLoai').value = getRoomCardCategory(ph);
        onVehTypeModalChange();
      }
    }

    function editVehicle(soTheXe) {
      const v = STATE.vehicles.find(x => x.trangThaiXe !== 'DA_HUY' && normCard(x.soTheXe) === normCard(soTheXe));
      if (!v) return;
      const vCat = canonVehCat(v.phanLoaiXe);
      const isFree = isFreeGuestType(vCat);

      document.getElementById('vehModalTitle').textContent = `Sửa hồ sơ xe — Số thẻ ${v.soTheXe} (${v.bienSoXe})`;
      document.getElementById('vehOrigSoTheXe').value = v.soTheXe;
      document.getElementById('vehPhanLoai').value = vCat;
      onVehTypeModalChange();
      document.getElementById('vehSoTheXe').value = v.soTheXe;
      document.getElementById('vehBienSo').value = v.bienSoXe;
      document.getElementById('vehTenXe').value = v.tenXe;
      document.getElementById('vehMssv').value = v.mssv;
      document.getElementById('vehHoTen').value = v.hoTen;
      document.getElementById('vehPhong').value = v.phong;
      document.getElementById('vehMucPhi').value = isFree ? 0 : v.mucPhiThang;
      document.getElementById('vehThuDenNgay').value = vnToIso(v.thuDenNgay);
      document.getElementById('vehNgayDangKy').value = vnToIso(v.ngayDangKy);
      document.getElementById('vehGhiChu').value = v.ghiChu || '';
      document.getElementById('vehLaXeDien').checked = Boolean(v.laXeDien);
      document.getElementById('vehMucPhiSac').value = v.mucPhiSacThang || getDefaultPriceForType('SAC_DIEN');
      document.getElementById('vehSacDenNgay').value = vnToIso(v.sacDenNgay);
      toggleVehModalEvFields();
      $cls('vehicleModal').add('show');
    }

    async function submitVehicleModal() {
      const phanLoaiXe = document.getElementById('vehPhanLoai').value;
      const isFree = isFreeGuestType(phanLoaiXe);
      const soTheXe = normCard(document.getElementById('vehSoTheXe').value);
      if (soTheXe) {
        const rangeErr = validateCardClient(phanLoaiXe, soTheXe);
        if (rangeErr) return showToast(rangeErr);
      }

      const laXeDien = document.getElementById('vehLaXeDien').checked;
      const res = await apiCall('saveVehicle', {
        origSoTheXe: document.getElementById('vehOrigSoTheXe').value,
        soTheXe,
        phanLoaiXe,
        bienSoXe: document.getElementById('vehBienSo').value.trim(),
        tenXe: document.getElementById('vehTenXe').value.trim(),
        mssv: document.getElementById('vehMssv').value.trim(),
        hoTen: document.getElementById('vehHoTen').value.trim(),
        phong: document.getElementById('vehPhong').value.trim(),
        mucPhiThang: isFree ? 0 : document.getElementById('vehMucPhi').value,
        thuDenNgay: isoToVn(document.getElementById('vehThuDenNgay').value),
        ngayDangKy: isoToVn(document.getElementById('vehNgayDangKy').value),
        ghiChu: document.getElementById('vehGhiChu').value.trim(),
        laXeDien: laXeDien ? 'CO' : 'KHONG',
        mucPhiSacThang: laXeDien ? document.getElementById('vehMucPhiSac').value : 0,
        sacDenNgay: laXeDien ? isoToVn(document.getElementById('vehSacDenNgay').value) : ''
      });
      showToast(res.message);
      if (res.ok) {
        STATE.vehicles = res.vehicles;
        rebuildDatalists();
        closeModal('vehicleModal');
        renderZoneCapacityStats();
        renderVehicles();
        renderRoomsTab();
      }
    }

    /* ----- LỆNH HỦY XE CỦA ADMIN (GHI NHẬN NGÀY HỦY) & ĐỒNG BỘ DS XE CŨ ----- */
    function openCancelVehicleModal(soTheXe, bienSoXe, hoTen) {
      document.getElementById('cancelSoTheXe').value = soTheXe;
      document.getElementById('cancelBienSoXe').value = bienSoXe;
      document.getElementById('cancelNgayHuy').value = todayIso();
      document.getElementById('cancelLyDo').value = '';
      document.getElementById('cancelVehInfoText').textContent =
        `Xác nhận hủy xe Số thẻ ${soTheXe} — Biển số ${bienSoXe} (${hoTen || 'Chủ xe'}). Xe sẽ chuyển sang trạng thái Đã hủy, lưu lại Ngày hủy và được lưu rõ Ngày hủy trong DataXe.`;
      $cls('cancelVehicleModal').add('show');
    }

    async function submitCancelVehicle() {
      const soTheXe = document.getElementById('cancelSoTheXe').value;
      const bienSoXe = document.getElementById('cancelBienSoXe').value;
      const ngayHuyIso = document.getElementById('cancelNgayHuy').value;
      const lyDo = document.getElementById('cancelLyDo').value.trim();

      if (!ngayHuyIso) return showToast('Vui lòng chọn Ngày hủy xe.');
      const res = await apiCall('cancelVehicle', {
        soTheXe,
        bienSoXe,
        ngayHuy: isoToVn(ngayHuyIso),
        lyDo
      });
      showToast(res.message);
      if (res.ok) {
        STATE.vehicles = res.vehicles;
        if (res.apiXePreview) STATE.apiXePreview = res.apiXePreview;
        closeModal('cancelVehicleModal');
        rebuildDatalists();
        renderZoneCapacityStats();
        renderVehicles();
        renderRoomsTab();
      }
    }

    async function restoreCancelledVehicle(soTheXe, bienSoXe) {
      const ok = await openConfirmModal(`Khôi phục trạng thái Đang gửi cho xe thẻ ${soTheXe} (${bienSoXe})?`);
      if (!ok) return;
      const res = await apiCall('restoreVehicle', { soTheXe, bienSoXe });
      showToast(res.message);
      if (res.ok) {
        STATE.vehicles = res.vehicles;
        if (res.apiXePreview) STATE.apiXePreview = res.apiXePreview;
        rebuildDatalists();
        renderZoneCapacityStats();
        renderVehicles();
        renderRoomsTab();
      }
    }

    function inferCatFromCardAndRoomClient(card, phong) {
      const c = normCard(card);
      if (/^AV\d+$/i.test(c)) return 'XE_KHACH_AV';
      if (/^TA\d+$/i.test(c)) return 'XE_KHACH_TA';
      if (/^S\d+$/i.test(c)) return 'XE_NOI_TRU_S';
      const mT = c.match(/^T(\d+)$/i);
      if (mT) {
        const n = parseInt(mT[1], 10);
        if (n >= 401 && n <= 599) return 'XE_NGOAI_1';
        return 'XE_NOI_TRU_T';
      }
      return getRoomCardCategory(phong);
    }

    function isAutoMailNewVehEnabled() {
      return String((STATE.settings && STATE.settings.TU_DONG_GUI_MAIL_XE_MOI) || 'CO').toUpperCase() !== 'KHONG';
    }

    function updateQuickAutoMailButtonUi() {
      const sel = document.getElementById('set_TU_DONG_GUI_MAIL_XE_MOI');
      const enabled = sel && sel.value ? (sel.value.toUpperCase() !== 'KHONG') : isAutoMailNewVehEnabled();
      const btn = document.getElementById('btnQuickToggleAutoMail');
      if (btn) {
        btn.textContent = enabled ? '🟢 Gửi mail tự động xe mới: ĐANG BẬT' : '⚪ Gửi mail tự động xe mới: ĐANG TẮT';
        btn.style.borderColor = enabled ? '#16a34a' : '#94a3b8';
        btn.style.color = enabled ? '#15803d' : '#475569';
      }
    }

    async function quickToggleAutoMailNewVeh() {
      if (!STATE.user || STATE.user.vaiTro !== 'admin') {
        return showToast('Chỉ Admin mới có quyền bật / tắt tự động gửi Email xe mới.');
      }
      const nextEnabled = !isAutoMailNewVehEnabled();
      const res = await apiCall('setAutoMailNewVehicle', { enabled: nextEnabled ? 'CO' : 'KHONG' });
      showToast(res.message);
      if (res.ok) {
        if (res.settings) STATE.settings = res.settings;
        else STATE.settings.TU_DONG_GUI_MAIL_XE_MOI = nextEnabled ? 'CO' : 'KHONG';
        const sel = document.getElementById('set_TU_DONG_GUI_MAIL_XE_MOI');
        if (sel) sel.value = nextEnabled ? 'CO' : 'KHONG';
        updateQuickAutoMailButtonUi();
      }
    }

    function renderApiXeSyncBanner() {
      updateQuickAutoMailButtonUi();
      const rep = STATE.apiXeSyncReport;
      if (!rep) return;
      const el = document.getElementById('uiApiXeSyncText');
      const b = document.getElementById('uiApiXeSyncBadge');
      if (el) {
        el.textContent =
          `Nguồn APIXE: ${rep.apiTotal || 0} MSSV • Thêm xe mới: +${rep.addedCount || 0} • Ghi Cột R "Đã xóa khỏi hệ thống": ${rep.markedDeletedCount || 0} • Tự lập phiếu xe mới: ${rep.createdInvoicesCount || 0} (Hạn đợt thu: ${rep.cutoffDateVn || getConfiguredCutoffDateVn()}) • Đã gửi mail: ${rep.sentEmailsCount || 0}.`;
      }
      if (b) b.textContent = 'Đồng bộ lúc ' + (rep.lastSyncAt || 'vừa xong');
    }

    async function runSyncApiXeNow() {
      showToast('🔄 Đang quét sheet APIXE -> DataXe & kiểm tra tạo phiếu thu xe mới...');
      const res = await apiCall('syncFromApiXe', {});
      showToast(res.message);
      if (res.ok) {
        STATE.apiXeSyncReport = res.apiXeSyncReport;
        if (res.vehicles) STATE.vehicles = res.vehicles;
        if (res.transactions) STATE.transactions = res.transactions;
        if (res.apiXePreview) STATE.apiXePreview = res.apiXePreview;
        if (res.mailQuota !== undefined) {
          STATE.mailQuota = res.mailQuota;
          const qEl = document.getElementById('uiMailQuota');
          if (qEl) qEl.textContent = STATE.mailQuota;
        }
        rebuildDatalists();
        renderZoneCapacityStats();
        renderVehicles();
        renderTransactions();
        renderApiXeSyncBanner();
        renderApiXeModalTable();
      }
    }

    async function remindSingleNewVehicle(soTheXe) {
      const ok = await openConfirmModal(`Tạo phiếu thu xe mới (nếu chưa có, hạn đợt thu ${getConfiguredCutoffDateVn()}) và gửi Email đề nghị đóng tiền cho xe thẻ ${soTheXe}?`);
      if (!ok) return;
      const res = await apiCall('remindUnpaidNewVehicles', { vehicleIds: [soTheXe] });
      showToast(res.message);
      if (res.ok) {
        if (res.vehicles) STATE.vehicles = res.vehicles;
        if (res.transactions) STATE.transactions = res.transactions;
        if (res.mailQuota !== undefined) {
          STATE.mailQuota = res.mailQuota;
          const qEl = document.getElementById('uiMailQuota');
          if (qEl) qEl.textContent = STATE.mailQuota;
        }
        rebuildFastIndexes();
        renderVehicles();
        renderTransactions();
      }
    }

    async function sendManualRemindNewVehicles() {
      const checkedCards = Array.from(document.querySelectorAll('.veh-chk:checked')).map(cb => cb.value);
      const unpaidNewAll = (STATE.vehicles || []).filter(v =>
        v.trangThaiXe !== 'DA_HUY' &&
        !isFreeGuestType(v.phanLoaiXe) &&
        !v.thuDenNgay &&
        !(v.daXoaKhoiApiXe || (v.ghiChuHeThong && v.ghiChuHeThong.includes('Đã xóa khỏi hệ thống')))
      );
      const targetIds = checkedCards.length > 0 ? checkedCards : null;
      const countDesc = targetIds ? `${targetIds.length} xe đang tích chọn` : `tất cả ${unpaidNewAll.length} xe mới chưa đóng tiền lần đầu`;
      const ok = await openConfirmModal(`Hệ thống sẽ tạo phiếu thu xe mới (theo hạn cuối đợt thu ${getConfiguredCutoffDateVn()} nếu chưa có phiếu) và gửi Email đề nghị đóng tiền kèm link VietQR cho ${countDesc}. Tiếp tục?`);
      if (!ok) return;
      const res = await apiCall('remindUnpaidNewVehicles', { vehicleIds: targetIds });
      showToast(res.message);
      if (res.ok) {
        if (res.vehicles) STATE.vehicles = res.vehicles;
        if (res.transactions) STATE.transactions = res.transactions;
        if (res.mailQuota !== undefined) {
          STATE.mailQuota = res.mailQuota;
          const qEl = document.getElementById('uiMailQuota');
          if (qEl) qEl.textContent = STATE.mailQuota;
        }
        rebuildFastIndexes();
        renderVehicles();
        renderTransactions();
      }
    }

    async function sendTestNewVehicleEmailUi() {
      const inp = document.getElementById('inpTestNewVehEmail');
      const testEmail = ((inp && inp.value.trim()) || (STATE.user && STATE.user.email) || '').trim();
      if (!testEmail || !testEmail.includes('@')) {
        return showToast('Vui lòng nhập Email nhận thử (Test) ở ô bên cạnh.');
      }
      if (inp && !inp.value) inp.value = testEmail;
      showToast('📨 Đang gửi Email Test đề nghị đóng tiền xe mới tới ' + testEmail + '...');
      const res = await apiCall('sendTestNewVehicleEmail', { testEmail });
      showToast(res.message);
      if (res.ok && res.mailQuota !== undefined) {
        STATE.mailQuota = res.mailQuota;
        const qEl = document.getElementById('uiMailQuota');
        if (qEl) qEl.textContent = STATE.mailQuota;
      }
    }

    async function openApiXeModal() {
      $cls('apiXeModal').add('show');
      renderApiXeModalTable();
      try {
        const res = await apiCall('getSyncSourcePreviews', { source: 'APIXE' });
        if (res.ok && Array.isArray(res.apiXePreview)) {
          STATE.apiXePreview = res.apiXePreview;
          renderApiXeModalTable();
        }
      } catch (e) {}
    }

    function renderApiXeModalTable() {
      const list = STATE.apiXePreview || [];
      const lbl = document.getElementById('apiXeCountLabel');
      if (lbl) lbl.textContent = `Số dòng MSSV hợp lệ trên sheet "APIXE": ${list.length} xe`;
      const tbody = document.getElementById('apiXeModalBody');
      if (!tbody) return;
      if (!list.length) {
        tbody.innerHTML = '<tr><td colspan="9" style="text-align:center;padding:18px;color:var(--muted);">Chưa có dòng dữ liệu trên sheet "APIXE" — Các xe đã có trong DataXe vẫn được giữ nguyên (nếu bị xóa khỏi APIXE sẽ ghi Cột R "Đã xóa khỏi hệ thống").</td></tr>';
        return;
      }
      tbody.innerHTML = list.map(r => {
        const stHtml = r.syncState === 'NEW_TO_SYNC'
          ? '<span class="badge badge-service">🆕 MSSV mới &rarr; Sẽ đồng bộ &amp; tạo phiếu</span>'
          : `<span class="badge badge-paid">✅ Đã có trong DataXe ${r.thuDenNgay ? ('(Hạn: ' + esc(r.thuDenNgay) + ')') : '(Xe mới chưa thu)'}</span>`;
        return `
          <tr>
            <td>${r.soTheXe && !r.soTheXe.startsWith('(') ? cardTagHtml(r.soTheXe) : `<span style="font-size:11.5px;color:var(--muted);">${esc(r.soTheXe)}</span>`}</td>
            <td>${vehicleZoneBadgeHtml(r.phanLoaiXe)}</td>
            <td><strong>${esc(r.mssv)}</strong></td>
            <td style="font-weight:600;">${esc(r.hoTen || '-')}</td>
            <td><strong>${esc(r.phong || '')}</strong></td>
            <td>${esc(r.tenXe || '')}</td>
            <td>${esc(r.ngayDangKy || '-')}</td>
            <td>${Number(r.mucPhiThang || 0).toLocaleString('vi-VN')} đ</td>
            <td>${stHtml}</td>
          </tr>
        `;
      }).join('');
    }

    /* ================= TAB 3: DATA SINH VIÊN ================= */
    function renderStudents() {
      const q = document.getElementById('filterSvSearch').value.trim().toLowerCase();
      const gtFilter = document.getElementById('filterSvGender').value;
      const role = STATE.user.vaiTro;
      const canEdit = ['admin', 'ke_toan', 'chuyen_vien'].includes(role);
      const canDelete = ['admin', 'ke_toan'].includes(role);

      const filtered = STATE.students.filter(s => {
        const rInfo = getRoomCardInfo(s.phong);
        if (gtFilter !== 'ALL' && rInfo.letter !== gtFilter) return false;
        if (!q) return true;
        return [s.mssv, s.hoTen, s.phong, s.khoa, s.email, s.soDienThoai].join(' ').toLowerCase().includes(q);
      });

      const tbody = document.getElementById('svTableBody');
      if (!filtered.length) {
        tbody.innerHTML = '<tr><td colspan="10" style="text-align:center;padding:18px;color:var(--muted);">Chưa có sinh viên khớp tìm kiếm.</td></tr>';
        return;
      }

      const limitSv = _TABLE_SHOW_ALL.sv ? filtered.length : 150;
      const moreSvHtml = filtered.length > limitSv
        ? `<tr><td colspan="10" style="text-align:center;padding:10px;background:#f8fafc;"><button type="button" class="btn btn-outline btn-sm" onclick="expandFullTableRows('sv')">⚡ Đang hiển thị ${limitSv} / ${filtered.length} sinh viên để tối ưu tốc độ — Bấm xem toàn bộ ${filtered.length} sinh viên</button></td></tr>`
        : '';
      tbody.innerHTML = filtered.slice(0, limitSv).map(s => {
        const rInfo = getRoomCardInfo(s.phong);
        return `
        <tr>
          <td><strong>${esc(s.mssv)}</strong></td>
          <td style="font-weight:600;">${esc(s.hoTen)}</td>
          <td><strong>${esc(s.phong || '-')}</strong></td>
          <td>
            <span class="badge ${rInfo.letter === 'S' ? 'badge-nu' : 'badge-nam'}" style="cursor:pointer;" onclick="jumpToConfigRoom('${esc(s.phong)}')" title="Bấm để cài đặt chữ thẻ cho phòng này">
              Chữ ${rInfo.letter} (${rInfo.letter === 'S' ? 'S001–S999' : 'T001–T399'})${rInfo.configured ? '' : ' *'}
            </span>
          </td>
          <td>${esc(s.khoa)}</td>
          <td style="font-size:12px;">${esc(s.email)}</td>
          <td>${esc(s.soDienThoai)}</td>
          <td><strong>${esc(s.hanTuLanh || '-')}</strong></td>
          <td><span class="badge ${s.trangThaiO === 'DANG_O' ? 'badge-paid' : 'badge-unpaid'}">${s.trangThaiO === 'DANG_O' ? 'Đang ở' : 'Đã rút'}</span></td>
          <td style="white-space:nowrap;">
            <button type="button" class="btn btn-success btn-sm" onclick="jumpToCollectStudent('${esc(s.mssv)}')">Thu phí</button>
            <button type="button" class="btn btn-outline btn-sm" onclick="openEntityHistoryModal('SV', '${esc(s.mssv)}')">Lịch sử</button>
            ${canEdit ? `<button type="button" class="btn btn-outline btn-sm" onclick="editStudent('${esc(s.mssv)}')">Sửa</button>` : ''}
            ${canDelete ? `<button type="button" class="btn btn-danger btn-sm" onclick="removeStudent('${esc(s.mssv)}')">Xóa</button>` : ''}
          </td>
        </tr>
      `}).join('') + moreSvHtml;
    }

    function jumpToCollectStudent(mssv) {
      switchTab('tabCollect');
      document.getElementById('txMssv').value = mssv;
      onMssvInput();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }

    function openStudentModal() {
      ['svMssv', 'svHoTen', 'svPhong', 'svKhoa', 'svEmail', 'svSdt', 'svHanTuLanh', 'svGhiChu'].forEach(id => {
        document.getElementById(id).value = '';
      });
      document.getElementById('svGioiTinh').value = 'NAM';
      document.getElementById('svTrangThaiO').value = 'DANG_O';
      $cls('studentModal').add('show');
    }

    function editStudent(mssv) {
      const s = STATE.students.find(x => x.mssv === mssv);
      if (!s) return;
      document.getElementById('svMssv').value = s.mssv;
      document.getElementById('svHoTen').value = s.hoTen;
      document.getElementById('svGioiTinh').value = s.gioiTinh === 'NU' ? 'NU' : 'NAM';
      document.getElementById('svPhong').value = s.phong;
      document.getElementById('svKhoa').value = s.khoa;
      document.getElementById('svEmail').value = s.email;
      document.getElementById('svSdt').value = s.soDienThoai;
      document.getElementById('svHanTuLanh').value = vnToIso(s.hanTuLanh);
      document.getElementById('svTrangThaiO').value = s.trangThaiO;
      document.getElementById('svGhiChu').value = s.ghiChu || '';
      $cls('studentModal').add('show');
    }

    async function submitStudentModal() {
      const res = await apiCall('saveStudent', {
        mssv: document.getElementById('svMssv').value.trim(),
        hoTen: document.getElementById('svHoTen').value.trim(),
        gioiTinh: document.getElementById('svGioiTinh').value,
        phong: document.getElementById('svPhong').value.trim(),
        khoa: document.getElementById('svKhoa').value.trim(),
        email: document.getElementById('svEmail').value.trim(),
        soDienThoai: document.getElementById('svSdt').value.trim(),
        hanTuLanh: isoToVn(document.getElementById('svHanTuLanh').value),
        trangThaiO: document.getElementById('svTrangThaiO').value,
        ghiChu: document.getElementById('svGhiChu').value.trim()
      });
      showToast(res.message);
      if (res.ok) {
        STATE.students = res.students;
        if (res.dataSvPreview) STATE.dataSvPreview = res.dataSvPreview;
        rebuildDatalists();
        closeModal('studentModal');
        renderStudents();
      }
    }

    async function removeStudent(mssv) {
      const ok = await openConfirmModal('Xóa sinh viên ' + mssv + ' khỏi DataSinhVien?');
      if (!ok) return;
      const res = await apiCall('deleteStudent', { mssv });
      showToast(res.message);
      if (res.ok) {
        STATE.students = res.students;
        if (res.dataSvPreview) STATE.dataSvPreview = res.dataSvPreview;
        rebuildDatalists();
        renderStudents();
        renderDataSvSyncBanner();
      }
    }

    /* ================= BÁO CÁO, CẤU HÌNH & PHÂN QUYỀN ================= */
    function renderReportStats() {
      const reportBuckets = [
        { key: 'XE_NOI_TRU_T', label: 'XE NỘI TRÚ - THẺ CHỮ T (T001–T399)', color: '#1d4ed8' },
        { key: 'XE_NOI_TRU_S', label: 'XE NỘI TRÚ - THẺ CHỮ S (S001–S999)', color: '#be185d' },
        { key: 'SAC_DIEN', label: '⚡ TIỀN SẠC XE ĐIỆN (THÁNG)', color: '#0d9488' },
        { key: 'XE_NGOAI_1', label: 'XE NGOÀI - LOẠI 1 (T401–T599)', color: '#c2410c' },
        { key: 'XE_NGOAI_2', label: 'XE NGOÀI - LOẠI 2 (T401–T599)', color: '#ea580c' },
        { key: 'XE_NGOAI_3', label: 'XE NGOÀI - LOẠI 3 (T401–T599)', color: '#9a3412' },
        { key: 'XE_NGOAI_4', label: '🏦 XE NGOÀI - LOẠI 4 - SACOMBANK (T401–T599)', color: '#0369a1' },
        { key: 'TU_LANH', label: 'TIỀN TỦ LẠNH', color: '#0f4c81' },
        { key: 'HS_MOI', label: 'HỒ SƠ SINH VIÊN MỚI', color: '#0f4c81' },
        { key: 'MAY_GIAT', label: 'TIỀN MÁY GIẶT', color: '#0f4c81' },
        { key: 'XE_LUOT', label: 'TIỀN XE LƯỢT', color: '#0f4c81' }
      ];

      const sums = {};
      const counts = {};
      reportBuckets.forEach(b => { sums[b.key] = 0; counts[b.key] = 0; });
      let total = 0;
      let pendingTotal = 0;
      let pendingCount = 0;

      STATE.transactions.forEach(t => {
        const val = Number(t.thanhTien) || 0;
        if (t.trangThai === 'CHO_THANH_TOAN') {
          pendingTotal += val;
          pendingCount += 1;
          return;
        }
        let k = canonVehCat(t.loaiDichVu);
        if (k === 'XE_NOI_TRU') k = /^S\d+$/i.test(t.soTheXe) ? 'XE_NOI_TRU_S' : 'XE_NOI_TRU_T';
        total += val;
        if (sums[k] !== undefined) {
          sums[k] += val;
          counts[k] += 1;
        }
      });

      const overdueParking = STATE.vehicles.filter(v => v.trangThaiXe !== 'DA_HUY' && !isFreeGuestType(v.phanLoaiXe) && !v.conHan).length;
      const overdueCharging = STATE.vehicles.filter(v => v.trangThaiXe !== 'DA_HUY' && v.laXeDien && !v.conHanSac).length;

      let html = `
        <div class="stat-box" style="border-left-color:var(--success);">
          <div class="label">TỔNG THỰC THU (ĐÃ THANH TOÁN)</div>
          <div class="val" style="color:var(--success);">${total.toLocaleString('vi-VN')} đ</div>
          <div class="sub">Quá hạn xe: ${overdueParking} • Quá hạn sạc: ${overdueCharging}</div>
        </div>
        <div class="stat-box" style="border-left-color:#d97706;">
          <div class="label">⏳ PHIẾU CHỜ THANH TOÁN (CHƯA LÊN HẠN)</div>
          <div class="val" style="color:#b45309;">${pendingTotal.toLocaleString('vi-VN')} đ</div>
          <div class="sub">${pendingCount} phiếu đang chờ khách nộp tiền</div>
        </div>
      `;
      reportBuckets.forEach(b => {
        html += `
          <div class="stat-box" style="border-left-color:${b.color};">
            <div class="label">${b.label}</div>
            <div class="val">${sums[b.key].toLocaleString('vi-VN')} đ</div>
            <div class="sub">${counts[b.key]} phiếu thu</div>
          </div>
        `;
      });
      document.getElementById('reportCards').innerHTML = html;
    }

    function exportTransactionsCsv() {
      const headers = ['Mã PT', 'Ngày lập', 'Trạng thái TT', 'Dịch vụ', 'Chế độ thu', 'Kỳ mô tả', 'Từ ngày', 'Hạn dự kiến / Hạn mới', 'MSSV', 'Họ tên', 'Phòng', 'Email', 'Số thẻ xe', 'Biển số xe', 'Số lượng/Tháng', 'Đơn giá', 'Thành tiền', 'HTTT', 'Ghi chú', 'Người thu'];
      const rows = STATE.transactions.map(t => [
        t.maGD, t.ngayThu, t.trangThai === 'CHO_THANH_TOAN' ? 'Chờ thanh toán' : 'Đã thanh toán',
        SERVICE_NAMES[t.loaiDichVu] || t.loaiDichVu, MODE_SHORT[t.cheDoThu] || t.cheDoThu,
        t.kyMoTa, t.tuNgay, t.denNgay, t.mssv, t.hoTen, t.phong, t.email, t.soTheXe, t.bienSoXe,
        t.soLuong, t.donGia, t.thanhTien, t.phuongThuc, t.ghiChu, t.nguoiThu
      ]);
      const csv = '\uFEFF' + [headers, ...rows].map(r => r.map(c => `"${String(c ?? '').replace(/"/g, '""')}"`).join(',')).join('\n');
      const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = 'So_Cai_Dich_Vu_Va_Sac_Xe_Dien_KTX_HCMUE.csv';
      a.click();
    }

    function populateSettingsForm() {
      SETTING_KEYS.forEach(k => {
        const el = document.getElementById('set_' + k);
        if (el) {
          let val = STATE.settings[k];
          if ((val === undefined || val === '') && k === 'GIA_XE_NGOAI_1') val = STATE.settings.GIA_XE_NGOAI || '150000';
          if ((val === undefined || val === '') && k === 'QUYEN_BAM_THANH_TOAN') val = 'admin,ke_toan,nguoi_thanh_toan';
          if ((val === undefined || val === '') && k === 'BANKOPENAPI_BASE_URL') val = 'https://app.bankopenapi.com/api/v1';
          if ((val === undefined || val === '') && k === 'NGAN_HANG_BIN') val = '970403';
          if ((val === undefined || val === '') && k === 'TIEU_DE_DANG_NHAP') val = getSavedLoginBranding().title;
          if ((val === undefined || val === '') && k === 'MO_TA_DANG_NHAP') val = getSavedLoginBranding().subtitle;
          if ((val === undefined || val === '') && k === 'HAN_CUOI_DOT_THU') val = getConfiguredCutoffDateVn();
          if ((val === undefined || val === '') && k === 'TU_DONG_TAO_PHIEU_XE_MOI') val = 'CO';
          if ((val === undefined || val === '') && k === 'TU_DONG_GUI_MAIL_XE_MOI') val = 'CO';
          if ((val === undefined || val === '') && k === 'TEN_NGUOI_GUI_MAIL') val = 'Tổ QLSV KTX HCMUE';
          if ((val === undefined || val === '') && k === 'TIEU_DE_MAIL_THANH_TOAN') val = 'Ký túc xá đề nghị thanh toán khoản phí';
          if (k === 'LINK_THANH_TOAN' && (!val || String(val).includes('script.google.com') || /^https?:\/\/(thudichvu|dichvu|tracuu)\.ktxhcmue\.com\/?$/i.test(String(val).trim()))) val = 'https://tracuuhd.ktxhcmue.com';
          el.value = val ?? '';
        }
      });
      const whEl = document.getElementById('uiBoaWebhookUrl');
      if (whEl) {
        whEl.value = STATE.webhookUrl || '';
      }
      renderSecurityCenterPanel();
      const badgeEl = document.getElementById('boaKeyStatusBadge');
      if (badgeEl) {
        if (STATE.bankOpenApiMeta && STATE.bankOpenApiMeta.hasApiKey) {
          badgeEl.textContent = `Đã lưu khóa: ${STATE.bankOpenApiMeta.maskedApiKey} (${STATE.bankOpenApiMeta.isSandboxKey ? 'Sandbox' : 'Live'})`;
          badgeEl.style.color = 'var(--success)';
        } else {
          badgeEl.textContent = 'Chưa lưu API Key';
          badgeEl.style.color = '#b45309';
        }
      }
      const cutoffVn = getConfiguredCutoffDateVn();
      const cutIsoEl = document.getElementById('inpSettingCutoffIso');
      if (cutIsoEl) cutIsoEl.value = vnToIso(cutoffVn);
      const hidCutEl = document.getElementById('set_HAN_CUOI_DOT_THU');
      if (hidCutEl) hidCutEl.value = cutoffVn;
      const testMailEl = document.getElementById('inpTestNewVehEmail');
      if (testMailEl && !testMailEl.value && STATE.user && STATE.user.email) {
        testMailEl.value = STATE.user.email;
      }
      syncBatchNewCutoffDisplay();
      updateQuickAutoMailButtonUi();

      const keyIn = document.getElementById('boaApiKeyInput');
      const secIn = document.getElementById('boaWebhookSecretInput');
      if (keyIn) keyIn.value = '';
      if (secIn) secIn.value = '';
    }

    function getConfiguredCutoffDateVn() {
      const fromSet = (STATE.settings && STATE.settings.HAN_CUOI_DOT_THU) ? String(STATE.settings.HAN_CUOI_DOT_THU).trim() : '';
      if (/^\d{1,2}\/\d{1,2}\/\d{4}$/.test(fromSet)) return fromSet;
      const hk1 = (STATE.settings && STATE.settings.HK1_DEN_NGAY) ? String(STATE.settings.HK1_DEN_NGAY).trim() : '';
      if (/^\d{1,2}\/\d{1,2}\/\d{4}$/.test(hk1)) return hk1;
      return '31/01/2027';
    }

    function onSettingCutoffDateChange() {
      const isoEl = document.getElementById('inpSettingCutoffIso');
      const hidEl = document.getElementById('set_HAN_CUOI_DOT_THU');
      if (isoEl && isoEl.value && hidEl) {
        hidEl.value = isoToVn(isoEl.value);
      }
    }

    function setSettingCutoffPreset(which) {
      let vn = '31/01/2027';
      if (which === 'HK1') vn = (STATE.settings && STATE.settings.HK1_DEN_NGAY) || '31/01/2027';
      else if (which === 'HK2') vn = (STATE.settings && STATE.settings.HK2_DEN_NGAY) || '30/06/2027';
      else if (which === 'HE') vn = (STATE.settings && STATE.settings.HKHE_DEN_NGAY) || '31/08/2027';
      const isoEl = document.getElementById('inpSettingCutoffIso');
      const hidEl = document.getElementById('set_HAN_CUOI_DOT_THU');
      if (isoEl) isoEl.value = vnToIso(vn);
      if (hidEl) hidEl.value = vn;
      showToast('Đã chọn mốc hạn cuối đợt thu: ' + vn + ' (Bấm Lưu cài đặt để áp dụng)');
    }

    function syncBatchNewCutoffDisplay() {
      const vn = getConfiguredCutoffDateVn();
      const iso = vnToIso(vn);
      const hidBatch = document.getElementById('batchNewEndDate');
      if (hidBatch) hidBatch.value = iso;
      const lbl = document.getElementById('uiBatchCutoffFromSettings');
      if (lbl) lbl.textContent = vn;
    }

    function fillCurrentWebAppPaymentLink() {
      const link = 'https://tracuuhd.ktxhcmue.com';
      const el = document.getElementById('set_LINK_THANH_TOAN');
      if (el) el.value = link;
      showToast('Đã đặt đường link cổng thanh toán mới: ' + link + ' (Bấm Lưu toàn bộ cấu hình để áp dụng)');
    }

    function onSelectBankBinChange() {
      const sel = document.getElementById('set_NGAN_HANG_BIN');
      const opt = sel.options[sel.selectedIndex];
      if (opt && opt.dataset.name) {
        document.getElementById('set_NGAN_HANG_TEN').value = opt.dataset.name;
      }
    }

    async function testBankOpenApiConnectionUi() {
      const apiKey = document.getElementById('boaApiKeyInput').value.trim();
      const baseUrl = document.getElementById('set_BANKOPENAPI_BASE_URL').value.trim();
      try {
        const res = await apiCall('testBankOpenApiConnection', { apiKey, baseUrl });
        showToast(res.message);
        if (res.ok && Array.isArray(res.bankAccounts)) {
          const dl = document.getElementById('dlBoaBankAccounts');
          if (dl) {
            dl.innerHTML = res.bankAccounts.map(b => `<option value="${esc(b.id)}">${esc(b.label || ((b.bank && b.bank.name) + ' ' + b.accountNumber))}</option>`).join('');
          }
          if (res.bankAccounts.length > 0 && !document.getElementById('set_BANKOPENAPI_BANK_ACCOUNT_ID').value) {
            document.getElementById('set_BANKOPENAPI_BANK_ACCOUNT_ID').value = res.bankAccounts[0].id;
          }
        }
      } catch (err) {
        showToast('Lỗi kiểm tra BankOpenAPI: ' + (err.message || err));
      }
    }

    async function saveAppSettings() {
      const inpApi = document.getElementById('inpAdminGasExecUrl');
      if (inpApi && isDirectGasUrlBroad(inpApi.value)) {
        persistGasUrlLocally(inpApi.value.trim().split('?')[0]);
        if (STATE.token === 'BOOTSTRAP_ADMIN_LOCAL') {
          return await adminSaveAndTestGasUrl();
        }
      }
      onSettingCutoffDateChange();
      const payload = {};
      SETTING_KEYS.forEach(k => {
        const el = document.getElementById('set_' + k);
        if (el) payload[k] = el.value;
      });
      if (payload.TIEU_DE_DANG_NHAP !== undefined || payload.MO_TA_DANG_NHAP !== undefined) {
        applyLoginScreenBranding(payload.TIEU_DE_DANG_NHAP, payload.MO_TA_DANG_NHAP, true);
      }
      const apiKeyIn = document.getElementById('boaApiKeyInput').value.trim();
      const whSecIn = document.getElementById('boaWebhookSecretInput').value.trim();
      if (apiKeyIn) payload.BANKOPENAPI_API_KEY_INPUT = apiKeyIn;
      if (whSecIn) payload.BANKOPENAPI_WEBHOOK_SECRET_INPUT = whSecIn;

      const res = await apiCall('saveSettings', payload);
      showToast(res.message);
      if (res.ok) {
        STATE.settings = res.settings;
        if (res.webhookUrl) STATE.webhookUrl = res.webhookUrl;
        if (res.bankOpenApiMeta) STATE.bankOpenApiMeta = res.bankOpenApiMeta;
        if (res.securityMeta) STATE.securityMeta = res.securityMeta;
        if (res.securityAuditLogs) STATE.securityAuditLogs = res.securityAuditLogs;
        if (res.canConfirmPayment !== undefined && STATE.user) STATE.user.canConfirmPayment = res.canConfirmPayment;
        populateSettingsForm();
        applyRoleUI();
        onServiceTypeChange();
        renderTransactions();
        renderZoneCapacityStats();
        renderVehicles();
      }
    }

    /* ================= PHÂN QUYỀN BẤM THANH TOÁN, GỬI MAIL ĐỀ NGHỊ TT, LỊCH SỬ TT & TRA CỨU QR BANKOPENAPI ================= */
    function canCurrentUserConfirmPayment() {
      if (!STATE.user) return false;
      const role = String(STATE.user.vaiTro || '').toLowerCase();
      if (role === 'admin') return true;
      if (STATE.user.canConfirmPayment === true) return true;
      const rolesRaw = String((STATE.settings && STATE.settings.QUYEN_BAM_THANH_TOAN) || 'admin,ke_toan,nguoi_thanh_toan').toLowerCase();
      if (rolesRaw.split(/[,;\s]+/).includes(role)) return true;
      const emailsRaw = String((STATE.settings && STATE.settings.DS_USER_BAM_THANH_TOAN) || '').toLowerCase();
      if (emailsRaw && emailsRaw.split(/[,;\s\n]+/).map(s => s.trim()).includes(String(STATE.user.email || '').toLowerCase())) return true;
      return false;
    }

    async function sendSinglePaymentEmail(maGD) {
      const tx = (STATE.transactions || []).find(t => t.maGD === maGD);
      if (!tx) return;
      const ok = await openConfirmModal(
        `Gửi email đề nghị thanh toán (kèm nút bấm mở link mã VietQR) cho phiếu ${tx.maGD} — ${tx.hoTen || tx.mssv} (${Number(tx.thanhTien).toLocaleString('vi-VN')} VNĐ)?`
      );
      if (!ok) return;
      const res = await apiCall('sendPaymentRequestEmails', { maGDs: [maGD] });
      showToast(res.message);
      if (res.ok) {
        STATE.transactions = res.transactions;
        if (res.mailQuota !== undefined) {
          STATE.mailQuota = res.mailQuota;
          document.getElementById('uiMailQuota').textContent = STATE.mailQuota;
        }
        renderTransactions();
      }
    }

    async function sendSelectedPaymentEmails() {
      const pendingSet = new Set((STATE.transactions || []).filter(t => t.trangThai === 'CHO_THANH_TOAN').map(t => t.maGD));
      const ids = Array.from(SELECTED_PENDING_TX_IDS).filter(id => pendingSet.has(id));
      if (!ids.length) return showToast('Vui lòng tích chọn ít nhất 1 phiếu đang "Chờ thanh toán" để gửi email đề nghị thanh toán.');
      const ok = await openConfirmModal(
        `Admin xác nhận gửi email đề nghị thanh toán (kèm đường link thanh toán VietQR đã cài đặt) cho ${ids.length} phiếu đang chọn?`
      );
      if (!ok) return;
      const btn = document.getElementById('btnBatchSendPayMail');
      if (btn) btn.disabled = true;
      try {
        const res = await apiCall('sendPaymentRequestEmails', { maGDs: ids });
        showToast(res.message);
        if (res.ok) {
          STATE.transactions = res.transactions;
          if (res.mailQuota !== undefined) {
            STATE.mailQuota = res.mailQuota;
            document.getElementById('uiMailQuota').textContent = STATE.mailQuota;
          }
          renderTransactions();
        }
      } catch (err) {
        showToast('Lỗi gửi mail đề nghị thanh toán: ' + (err.message || err));
      } finally {
        if (btn) btn.disabled = false;
      }
    }

    async function runManualBankOpenApiSync() {
      try {
        const res = await apiCall('syncBankOpenApiPayments', {});
        showToast(res.message);
        if (res.ok) {
          if (res.transactions) STATE.transactions = res.transactions;
          if (res.paymentHistory) STATE.paymentHistory = res.paymentHistory;
          if (res.vehicles) STATE.vehicles = res.vehicles;
          if (res.students) STATE.students = res.students;
          renderTransactions();
          renderPaymentHistory();
          renderZoneCapacityStats();
          renderVehicles();
          renderStudents();
          renderReportStats();
        }
      } catch (err) {
        showToast('Lỗi đối soát BankOpenAPI: ' + (err.message || err));
      }
    }

    /* ----- TAB 1C: LỊCH SỬ THANH TOÁN & THỐNG KÊ THEO USER NGƯỜI BẤM THANH TOÁN ----- */
    function renderPaymentHistory() {
      const list = STATE.paymentHistory || [];
      const actorSel = document.getElementById('filterPayHistActor');
      if (actorSel) {
        const curVal = actorSel.value || 'ALL';
        const actors = Array.from(new Set(list.map(x => x.tenNguoiBamThanhToan).filter(Boolean)));
        actorSel.innerHTML = '<option value="ALL">-- Tất cả User bấm thanh toán &amp; Tự động --</option>' +
          actors.map(a => `<option value="${esc(a)}" ${a === curVal ? 'selected' : ''}>${esc(a)}</option>`).join('');
      }

      const q = (document.getElementById('filterPayHistSearch')?.value || '').trim().toLowerCase();
      const actorFilter = actorSel ? actorSel.value : 'ALL';
      const channelFilter = document.getElementById('filterPayHistChannel')?.value || 'ALL';

      let sumAll = 0, countAuto = 0, sumAuto = 0, countManual = 0, sumManual = 0;
      list.forEach(item => {
        const amt = Number(item.soTien) || 0;
        sumAll += amt;
        if (String(item.kenhGachNo || '').startsWith('BANKOPENAPI')) {
          countAuto++;
          sumAuto += amt;
        } else {
          countManual++;
          sumManual += amt;
        }
      });

      const statsGrid = document.getElementById('payHistStatsGrid');
      if (statsGrid) {
        statsGrid.innerHTML = `
          <div class="zone-card" style="border-left:4px solid var(--success);">
            <div class="zone-card-title"><span>TỔNG ĐÃ THANH TOÁN</span><span class="badge badge-paid">${list.length} lượt</span></div>
            <div class="zone-card-num" style="color:var(--success);">${sumAll.toLocaleString('vi-VN')} đ</div>
            <div class="zone-card-sub">Toàn bộ hóa đơn đã gạch nợ &amp; nâng hạn</div>
          </div>
          <div class="zone-card" style="border-left:4px solid #1d4ed8;">
            <div class="zone-card-title"><span>👤 USER BẤM THANH TOÁN</span><span class="badge badge-nam">${countManual} lượt</span></div>
            <div class="zone-card-num">${sumManual.toLocaleString('vi-VN')} đ</div>
            <div class="zone-card-sub">Thu ngân / Kế toán / Admin xác nhận</div>
          </div>
          <div class="zone-card" style="border-left:4px solid #0d9488;">
            <div class="zone-card-title"><span>⚡ GẠCH NỢ TỰ ĐỘNG BANKOPENAPI</span><span class="badge badge-ev">${countAuto} lượt</span></div>
            <div class="zone-card-num" style="color:#0f766e;">${sumAuto.toLocaleString('vi-VN')} đ</div>
            <div class="zone-card-sub">Khớp mã VietQR tự động 24/7</div>
          </div>
        `;
      }

      const filtered = list.filter(x => {
        if (actorFilter !== 'ALL' && x.tenNguoiBamThanhToan !== actorFilter) return false;
        const isBoa = String(x.kenhGachNo || '').startsWith('BANKOPENAPI');
        if (channelFilter === 'BANKOPENAPI' && !isBoa) return false;
        if (channelFilter === 'THU_CONG' && isBoa) return false;
        if (q) {
          const hay = [x.maLichSu, x.maGD, x.soTheXe, x.bienSoXe, x.mssv, x.hoTen, x.phong, x.tenNguoiBamThanhToan, x.maThamChieuNH].join(' ').toLowerCase();
          if (!hay.includes(q)) return false;
        }
        return true;
      });

      const tbody = document.getElementById('payHistTableBody');
      if (!tbody) return;
      const validHistMaGDSet = new Set(list.map(x => x.maGD).filter(Boolean));
      Array.from(SELECTED_PAY_HIST_MAGDS).forEach(id => {
        if (!validHistMaGDSet.has(id)) SELECTED_PAY_HIST_MAGDS.delete(id);
      });
      updatePayHistDeleteBtnLabel();

      if (!filtered.length) {
        tbody.innerHTML = '<tr><td colspan="12" style="text-align:center;padding:20px;color:var(--muted);">Chưa có lịch sử thanh toán khớp bộ lọc.</td></tr>';
        return;
      }

      const isAdminHist = STATE.user && STATE.user.vaiTro === 'admin';
      tbody.innerHTML = filtered.slice(0, 300).map(x => {
        const isBoa = String(x.kenhGachNo || '').startsWith('BANKOPENAPI');
        const channelBadge = isBoa
          ? '<span class="badge badge-ev">⚡ BankOpenAPI Auto</span>'
          : '<span class="badge badge-nam">👤 User bấm TT</span>';
        const isChk = isAdminHist && x.maGD && SELECTED_PAY_HIST_MAGDS.has(x.maGD);

        return `
          <tr>
            <td>
              <input type="checkbox" class="pay-hist-chk" value="${esc(x.maGD || '')}"
                ${isChk ? 'checked' : ''}
                ${(!isAdminHist || !x.maGD) ? 'disabled' : ''}
                onchange="onToggleSinglePayHist('${esc(x.maGD || '')}', this.checked)">
            </td>
            <td><strong>${esc(x.maLichSu)}</strong></td>
            <td style="font-size:12px;">${esc(x.thoiGianThanhToan)}</td>
            <td><strong style="color:var(--primary);">${esc(x.maGD)}</strong></td>
            <td>
              <div style="font-weight:600;">${esc(x.hoTen)}</div>
              <div style="font-size:11px;color:var(--muted);">${esc(x.mssv || '-')}</div>
            </td>
            <td>${esc(x.phong || '-')}</td>
            <td>
              <div><span class="badge badge-service">${esc(SERVICE_NAMES[x.loaiDichVu] || x.loaiDichVu)}</span></div>
              <div style="margin-top:3px;">${x.soTheXe ? cardTagHtml(x.soTheXe) + ' ' : ''}${esc(x.bienSoXe || '')}</div>
            </td>
            <td style="font-size:12px;">
              <span style="color:var(--muted);">${esc(x.hanCu || '-')}</span> &rarr;
              <strong style="color:var(--success);">${esc(x.hanMoi || '-')}</strong>
            </td>
            <td style="font-weight:700;color:var(--success);white-space:nowrap;">${Number(x.soTien || 0).toLocaleString('vi-VN')} đ</td>
            <td>${channelBadge}</td>
            <td style="font-weight:600;font-size:12px;">${esc(x.tenNguoiBamThanhToan || '-')}</td>
            <td style="font-size:12px;color:var(--muted);">${esc(x.maThamChieuNH || '-')}</td>
          </tr>
        `;
      }).join('');
    }

    function exportPaymentHistoryExcel() {
      const list = STATE.paymentHistory || [];
      if (!list.length) return showToast('Chưa có lịch sử thanh toán để xuất Excel.');
      let total = 0;
      const rowsHtml = list.map((x, idx) => {
        const amt = Number(x.soTien) || 0;
        total += amt;
        return `<tr>
          <td style="text-align:center;">${idx + 1}</td>
          <td style="mso-number-format:'\\@';">${esc(x.maLichSu)}</td>
          <td style="mso-number-format:'\\@';">${esc(x.thoiGianThanhToan)}</td>
          <td style="mso-number-format:'\\@';font-weight:bold;">${esc(x.maGD)}</td>
          <td>${esc(x.hoTen)}</td>
          <td style="mso-number-format:'\\@';">${esc(x.mssv)}</td>
          <td style="mso-number-format:'\\@';">${esc(x.phong)}</td>
          <td>${esc(SERVICE_NAMES[x.loaiDichVu] || x.loaiDichVu)}</td>
          <td style="mso-number-format:'\\@';">${esc(x.soTheXe)}</td>
          <td style="mso-number-format:'\\@';">${esc(x.hanCu)} -> ${esc(x.hanMoi)}</td>
          <td style="text-align:right;font-weight:bold;mso-number-format:'#,##0';">${amt}</td>
          <td>${String(x.kenhGachNo).startsWith('BANKOPENAPI') ? 'BankOpenAPI Tự động' : 'User bấm thủ công'}</td>
          <td>${esc(x.tenNguoiBamThanhToan)}</td>
          <td style="mso-number-format:'\\@';">${esc(x.maThamChieuNH)}</td>
        </tr>`;
      }).join('');

      const doc = `<html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:x="urn:schemas-microsoft-com:office:excel" xmlns="http://www.w3.org/TR/REC-html40">
        <head><meta charset="UTF-8"><style>table{border-collapse:collapse;}th,td{border:1px solid #334155;padding:5px 8px;font-family:Arial;font-size:10.5pt;}th{background:#dcfce7;font-weight:bold;}</style></head>
        <body><table>
          <tr><td colspan="14" style="font-size:13pt;font-weight:bold;text-align:center;border:none;padding:8px;">LỊCH SỬ THANH TOÁN &amp; GẠCH NỢ HÓA ĐƠN — KTX ĐHSP TP.HCM</td></tr>
          <thead><tr><th>STT</th><th>Mã LS</th><th>Thời gian TT</th><th>Mã phiếu thu</th><th>Họ và tên</th><th>MSSV</th><th>Phòng</th><th>Dịch vụ</th><th>Số thẻ</th><th>Hạn cũ -> Hạn mới</th><th>Số tiền (VNĐ)</th><th>Kênh gạch nợ</th><th>User người bấm TT</th><th>Mã tham chiếu NH</th></tr></thead>
          <tbody>${rowsHtml}<tr style="font-weight:bold;background:#f1f5f9;"><td colspan="10" style="text-align:right;">TỔNG CỘNG:</td><td style="text-align:right;mso-number-format:'#,##0';">${total}</td><td colspan="3"></td></tr></tbody>
        </table></body></html>`;

      const blob = new Blob(['\uFEFF' + doc], { type: 'application/vnd.ms-excel;charset=utf-8;' });
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = `Lich_Su_Thanh_Toan_KTX_${todayIso()}.xls`;
      a.click();
    }

    /* ----- CHUẨN VIETQR EMVCo NAPAS + VẼ MÃ QR VECTOR SVG & CỔNG TRA CỨU SINH VIÊN ----- */
    function getInitialUrlQueryParams() {
      if (window.__GAS_BOOT_PARAMS__ && (window.__GAS_BOOT_PARAMS__.pay || window.__GAS_BOOT_PARAMS__.mssv)) {
        return window.__GAS_BOOT_PARAMS__;
      }
      try {
        const sp = new URLSearchParams(window.location.search || '');
        return { pay: sp.get('pay') || sp.get('maGD') || '', mssv: sp.get('mssv') || sp.get('q') || '' };
      } catch (e) {
        return { pay: '', mssv: '' };
      }
    }

    function tlvClient(id, val) {
      const s = String(val || '');
      return id + String(s.length).padStart(2, '0') + s;
    }

    function crc16Client(str) {
      let crc = 0xffff;
      for (let i = 0; i < str.length; i++) {
        crc ^= str.charCodeAt(i) << 8;
        for (let j = 0; j < 8; j++) {
          crc = (crc & 0x8000) ? (((crc << 1) ^ 0x1021) & 0xffff) : ((crc << 1) & 0xffff);
        }
      }
      return crc.toString(16).toUpperCase().padStart(4, '0');
    }

    function buildEmvVietQrClient(bankBin, accountNumber, amount, content) {
      const bin = String(bankBin || '970403').trim();
      const acc = String(accountNumber || '').replace(/\s+/g, '');
      const amt = Math.max(0, Math.round(Number(amount) || 0));
      const cleanContent = stripAccentsClient(content || '').toUpperCase().replace(/[^A-Z0-9 ]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 25);
      const merchant = tlvClient('00', 'A000000727') + tlvClient('01', tlvClient('00', bin) + tlvClient('01', acc)) + tlvClient('02', 'QRIBFTTA');
      const payload =
        tlvClient('00', '01') +
        tlvClient('01', amt > 0 ? '12' : '11') +
        tlvClient('38', merchant) +
        tlvClient('53', '704') +
        (amt > 0 ? tlvClient('54', String(amt)) : '') +
        tlvClient('58', 'VN') +
        (cleanContent ? tlvClient('62', tlvClient('08', cleanContent)) : '') +
        '6304';
      return payload + crc16Client(payload);
    }

    function renderQrSvgFromPayload(payloadStr) {
      if (!payloadStr) return '<div style="padding:20px;color:var(--danger);">Thiếu dữ liệu VietQR</div>';
      if (typeof qrcode === 'function') {
        const qr = qrcode(0, 'M');
        qr.addData(payloadStr);
        qr.make();
        return qr.createSvgTag({ cellSize: 4, margin: 2, scalable: true });
      }
      return `<div style="padding:18px;font-size:12px;color:var(--primary);max-width:210px;word-break:break-all;">Mã EMVCo VietQR:<br><code>${esc(payloadStr)}</code></div>`;
    }

    function copyTextValue(val, label) {
      const text = String(val || '').trim();
      if (!text) return;
      const done = () => showToast(`Đã sao chép ${label}: ${text}`);
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(done).catch(() => fallbackCopyExec(text, done));
      } else {
        fallbackCopyExec(text, done);
      }
    }

    function fallbackCopyExec(text, cb) {
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.style.position = 'fixed';
      ta.style.left = '-9999px';
      document.body.appendChild(ta);
      ta.select();
      try { document.execCommand('copy'); if (cb) cb(); } catch (e) {}
      document.body.removeChild(ta);
    }

    let _qrPollTimer = null;
    function stopQrPolling() {
      if (_qrPollTimer) {
        clearInterval(_qrPollTimer);
        _qrPollTimer = null;
      }
    }

    function buildQrPaymentCardHtml(qrData, containerId) {
      const svgHtml = renderQrSvgFromPayload(qrData.qrPayload);
      const isBoa = qrData.provider === 'BANKOPENAPI';
      return `
        <div style="text-align:center;">
          <div style="font-size:13px;font-weight:700;color:var(--primary);margin-bottom:4px;">
            QUÉT MÃ VIETQR THANH TOÁN HÓA ĐƠN ${esc(qrData.maGD)}
          </div>
          <div style="font-size:11.5px;color:var(--muted);margin-bottom:8px;">
            ${isBoa ? '<span class="badge badge-ev">⚡ Tự động gạch nợ qua BankOpenAPI.com</span>' : '<span class="badge badge-mode">Mã chuẩn NAPAS VietQR 24/7</span>'}
          </div>
          <div class="qr-svg-wrap">${svgHtml}</div>
        </div>
        <div style="margin-top:12px;background:#fff;border:1px solid #e2e8f0;border-radius:8px;padding:8px 12px;">
          <div class="copy-row">
            <span>Ngân hàng: <strong>${esc(qrData.bankName)}</strong></span>
          </div>
          <div class="copy-row">
            <span>Số tài khoản: <strong style="color:var(--primary);">${esc(qrData.accountNumber)}</strong></span>
            <button type="button" class="btn btn-outline btn-sm" style="padding:2px 8px;font-size:11px;" onclick="copyTextValue('${esc(qrData.accountNumber)}', 'Số tài khoản')">Chép</button>
          </div>
          <div class="copy-row">
            <span>Chủ TK: <strong>${esc(qrData.accountName)}</strong></span>
          </div>
          <div class="copy-row">
            <span>Số tiền: <strong style="color:#b91c1c;font-size:14px;">${Number(qrData.amount).toLocaleString('vi-VN')} VNĐ</strong></span>
            <button type="button" class="btn btn-outline btn-sm" style="padding:2px 8px;font-size:11px;" onclick="copyTextValue('${qrData.amount}', 'Số tiền')">Chép</button>
          </div>
          <div class="copy-row">
            <span>Nội dung CK: <strong style="color:#0f766e;background:#ccfbf1;padding:2px 6px;border-radius:4px;">${esc(qrData.transferContent)}</strong></span>
            <button type="button" class="btn btn-outline btn-sm" style="padding:2px 8px;font-size:11px;" onclick="copyTextValue('${esc(qrData.transferContent)}', 'Nội dung chuyển khoản')">Chép</button>
          </div>
        </div>
        <div style="font-size:11.5px;color:#b45309;margin-top:8px;text-align:center;font-weight:600;">
          ⚠️ Giữ nguyên nội dung chuyển khoản <code>${esc(qrData.transferContent)}</code> và đúng số tiền để hệ thống tự động gạch nợ &amp; nâng hạn đến <strong>${esc(qrData.hanMoi)}</strong>.
        </div>
        <div style="display:flex;flex-direction:column;gap:6px;margin-top:10px;">
          ${qrData.hostedUrl ? `<a href="${esc(qrData.hostedUrl)}" target="_blank" rel="noopener" class="btn btn-outline btn-sm" style="justify-content:center;text-decoration:none;">🔗 Mở trang thanh toán BankOpenAPI (Mở App Ngân hàng)</a>` : ''}
          <button type="button" class="btn btn-success btn-sm" style="justify-content:center;" onclick="checkInvoiceAutoPaidNow('${esc(qrData.maGD)}', '${containerId}')">
            🔄 Tôi đã chuyển khoản — Kiểm tra gạch nợ ngay
          </button>
          ${((!isGasEnv() && !isSameOriginGatewayEnv()) || (qrData.isSandbox && STATE.token && STATE.user && STATE.user.vaiTro === 'admin')) ? `
            <button type="button" class="btn btn-ev btn-sm" style="justify-content:center;" onclick="simulateSandboxAutoPayUi('${esc(qrData.maGD)}', '${containerId}')">
              🧪 Giả lập khách vừa chuyển khoản qua BankOpenAPI (Test gạch nợ tự động)
            </button>` : ''}
        </div>
      `;
    }

    async function loadStudentInvoiceQr(maGD, containerId) {
      stopQrPolling();
      const box = document.getElementById(containerId);
      if (!box) return;
      box.classList.remove('hidden');
      box.innerHTML = '<div style="padding:16px;text-align:center;font-size:13px;color:var(--muted);">Đang khởi tạo mã VietQR thanh toán...</div>';

      try {
        const res = await apiCall('publicGetInvoiceQr', { maGD });
        if (!res.ok) {
          box.innerHTML = `<div style="padding:12px;color:var(--danger);">${esc(res.message)}</div>`;
          return;
        }
        if (res.alreadyPaid) {
          box.innerHTML = `<div style="padding:14px;background:#f0fdf4;border:1px solid #86efac;border-radius:8px;color:#166534;font-weight:700;text-align:center;">✅ ${esc(res.message)} (Hạn mới: ${esc(res.hanMoi || '-')})</div>`;
          return;
        }
        box.innerHTML = buildQrPaymentCardHtml(res, containerId);

        // Tự động kiểm tra trạng thái gạch nợ mỗi 10 giây khi đang mở mã QR
        _qrPollTimer = setInterval(() => {
          checkInvoiceAutoPaidNow(maGD, containerId, true);
        }, 10000);
      } catch (err) {
        box.innerHTML = `<div style="padding:12px;color:var(--danger);">Lỗi tạo QR: ${esc(err.message || err)}</div>`;
      }
    }

    async function checkInvoiceAutoPaidNow(maGD, containerId, silent = false) {
      try {
        const res = await apiCall('publicCheckInvoicePaid', { maGD });
        if (res.ok && res.paid) {
          stopQrPolling();
          const box = document.getElementById(containerId);
          if (box) {
            box.innerHTML = `
              <div style="padding:16px;background:#ecfdf5;border:2px solid #10b981;border-radius:10px;text-align:center;">
                <div style="font-size:16px;font-weight:800;color:#047857;margin-bottom:6px;">✅ ĐÃ GẠCH NỢ TỰ ĐỘNG THÀNH CÔNG!</div>
                <div style="font-size:13px;color:#065f46;">Mã hóa đơn <strong>${esc(res.maGD)}</strong> đã chuyển sang trạng thái <strong>Đã thanh toán</strong>.</div>
                <div style="font-size:13.5px;color:#047857;margin-top:4px;">Hạn mới đã cập nhật: <strong>${esc(res.hanMoi || 'Thành công')}</strong></div>
              </div>`;
          }
          if (STATE.token) {
            await refreshAllData(true);
          }
          showToast(res.message);
        } else if (!silent) {
          showToast(res.message || 'Chưa ghi nhận giao dịch mới, vui lòng chờ vài giây sau khi chuyển khoản.');
        }
      } catch (e) {}
    }

    async function simulateSandboxAutoPayUi(maGD, containerId) {
      try {
        const res = await apiCall('simulateBankOpenApiSandboxPay', { maGD });
        if (res.ok) {
          if (res.transactions) STATE.transactions = res.transactions;
          if (res.paymentHistory) STATE.paymentHistory = res.paymentHistory;
          if (res.vehicles) STATE.vehicles = res.vehicles;
          if (res.students) STATE.students = res.students;
          await checkInvoiceAutoPaidNow(maGD, containerId, false);
        } else {
          showToast(res.message || 'Không giả lập được giao dịch.');
        }
      } catch (err) {
        showToast('Lỗi giả lập Sandbox: ' + (err.message || err));
      }
    }

    function openAdminInvoiceQrModal(maGD) {
      document.getElementById('qrModalTitle').textContent = 'Mã VietQR Hóa Đơn ' + maGD;
      $cls('invoiceQrModal').add('show');
      loadStudentInvoiceQr(maGD, 'qrModalBody');
    }

    function closeInvoiceQrModal() {
      stopQrPolling();
      closeModal('invoiceQrModal');
    }

    function renderUsers() {
      if (STATE.user.vaiTro !== 'admin') return;
      document.getElementById('usersTableBody').innerHTML = STATE.users.map(u => `
        <tr>
          <td><strong>${esc(u.email)}</strong></td>
          <td>${esc(u.hoTen)}</td>
          <td><span class="badge badge-service">${esc(ROLE_NAMES[u.vaiTro] || u.vaiTro)}</span></td>
          <td><span class="badge ${u.trangThai === 'HOAT_DONG' ? 'badge-paid' : 'badge-unpaid'}">${u.trangThai === 'HOAT_DONG' ? 'Hoạt động' : 'Khóa'}</span></td>
          <td>${esc(u.ngayTao)}</td>
          <td>
            <button type="button" class="btn btn-outline btn-sm" onclick="fillUserForm('${esc(u.email)}')">Sửa</button>
            <button type="button" class="btn btn-danger btn-sm" onclick="removeUser('${esc(u.email)}')">Xóa</button>
          </td>
        </tr>
      `).join('');
    }

    function fillUserForm(email) {
      const u = STATE.users.find(x => x.email === email);
      if (!u) return;
      document.getElementById('usrEmail').value = u.email;
      document.getElementById('usrHoTen').value = u.hoTen;
      document.getElementById('usrVaiTro').value = u.vaiTro;
      document.getElementById('usrTrangThai').value = u.trangThai;
      document.getElementById('usrMatKhau').value = '';
    }

    function clearUserForm() {
      ['usrEmail', 'usrHoTen', 'usrMatKhau'].forEach(id => { document.getElementById(id).value = ''; });
    }

    async function saveUserAccount() {
      const res = await apiCall('saveUser', {
        email: document.getElementById('usrEmail').value.trim(),
        hoTen: document.getElementById('usrHoTen').value.trim(),
        vaiTro: document.getElementById('usrVaiTro').value,
        matKhau: document.getElementById('usrMatKhau').value.trim(),
        trangThai: document.getElementById('usrTrangThai').value
      });
      showToast(res.message);
      if (res.ok) {
        STATE.users = res.users;
        clearUserForm();
        renderUsers();
      }
    }

    async function removeUser(email) {
      const ok = await openConfirmModal('Xóa quyền truy cập của ' + email + '?');
      if (!ok) return;
      const res = await apiCall('deleteUser', { email });
      showToast(res.message);
      if (res.ok) {
        STATE.users = res.users;
        renderUsers();
      }
    }

    /* ================= NGHIỆP VỤ LẬP PHIẾU THU TIỀN XE HÀNG LOẠT (3 CHẾ ĐỘ V4.7) ================= */
    let BATCH_ROWS = [];
    let BATCH_ROW_SEQ = 1;
    let BATCH_ACTIVE_SOURCE = 'EXCEL'; // 'EXCEL' | 'OVERDUE' | 'NEW'

    function getDefaultNewVehicleEndDateIso() {
      return vnToIso(getConfiguredCutoffDateVn()) || '2027-01-31';
    }

    function initBatchDefaultsIfEmpty() {
      const defTu = document.getElementById('batchDefaultTuNgay');
      if (defTu && !defTu.value) defTu.value = todayIso();
      const asOf = document.getElementById('batchOverdueAsOf');
      if (asOf && !asOf.value) asOf.value = todayIso();
      syncBatchNewCutoffDisplay();
    }

    function openBatchFromVehiclesTab() {
      switchTab('tabBatchCollect');
      const unpaidNewCount = (STATE.vehicles || []).filter(v => v.trangThaiXe !== 'DA_HUY' && !isFreeGuestType(v.phanLoaiXe) && !v.thuDenNgay).length;
      if (unpaidNewCount > 0) {
        switchBatchSource('NEW');
      } else {
        switchBatchSource('OVERDUE');
        loadOverdueToBatchStaging();
      }
    }

    function switchBatchSource(src) {
      BATCH_ACTIVE_SOURCE = src;
      $cls('btnSrcExcel').toggle('active', src === 'EXCEL');
      $cls('btnSrcOverdue').toggle('active', src === 'OVERDUE');
      $cls('btnSrcNew').toggle('active', src === 'NEW');

      $cls('panelBatchExcel').toggle('hidden', src !== 'EXCEL');
      $cls('panelBatchOverdue').toggle('hidden', src !== 'OVERDUE');
      $cls('panelBatchNew').toggle('hidden', src !== 'NEW');

      // Cập nhật gợi ý Bước 1 tùy theo chế độ
      const hintEl = document.getElementById('batchStep1ModeHint');
      const cheDoWrap = document.getElementById('grpBatchCheDoWrap');
      const soThangWrap = document.getElementById('grpBatchSoThangWrap');
      const btnApply = document.getElementById('btnApplyBatchPeriod');
      const advWrap = document.getElementById('lblBatchAdvanceExpiry');

      if (src === 'NEW') {
        if (hintEl) {
          hintEl.textContent = 'Đang thu Danh sách xe mới: Số tháng tính từ Ngày ĐK đến Hạn cuối (<16: đủ tháng, ≥16: 0,5 tháng)';
          hintEl.className = 'badge badge-paid';
        }
        if (cheDoWrap) cheDoWrap.style.opacity = '0.5';
        if (soThangWrap) soThangWrap.style.opacity = '0.5';
        if (btnApply) btnApply.classList.add('hidden');
        if (advWrap) advWrap.classList.add('hidden');

        initBatchDefaultsIfEmpty();
        // Nếu bảng đang trống hoặc đang chứa dữ liệu của nguồn khác thì tự nạp danh sách xe mới chưa thu lần đầu
        if (!BATCH_ROWS.length || BATCH_ROWS.some(r => r.rowMode !== 'NEW')) {
          loadUnpaidNewVehiclesFromDataXe(true);
          return;
        }
      } else {
        if (hintEl) {
          hintEl.textContent = src === 'OVERDUE'
            ? 'Chế độ Xe hết hạn: Thành tiền = Đơn giá × Số tháng mặc định (Không tính lẻ từ ngày–đến ngày)'
            : 'Chế độ Dán Excel: Dán MSSV tự tra cứu SV & Xe, Thành tiền = Đơn giá × Số tháng mặc định';
          hintEl.className = 'badge badge-mode';
        }
        if (cheDoWrap) cheDoWrap.style.opacity = '1';
        if (soThangWrap) soThangWrap.style.opacity = '1';
        if (btnApply) btnApply.classList.remove('hidden');
        if (advWrap) advWrap.classList.remove('hidden');
      }

      renderBatchStagingTable();
    }

    function getBatchPeriodConfig() {
      const cheDo = document.getElementById('batchCheDo').value;
      let soThang = parseMonthQtyClient(document.getElementById('batchSoThang').value, 1);
      let hkDenVn = '';
      let hkTen = '';

      if (cheDo === 'MOT_THANG') {
        soThang = 1;
      } else if (cheDo === 'HOC_KY') {
        const hk = document.getElementById('batchHocKy').value;
        hkTen = STATE.settings[hk + '_TEN'] || hk;
        hkDenVn = STATE.settings[hk + '_DEN_NGAY'] || '';
        soThang = parseMonthQtyClient(STATE.settings[hk + '_SO_THANG'], 5);
      }
      return { cheDo, soThang, hkDenVn, hkTen };
    }

    function onBatchPeriodConfigChange() {
      const cheDo = document.getElementById('batchCheDo').value;
      $cls('grpBatchHocKy').toggle('hidden', cheDo !== 'HOC_KY');
      const slEl = document.getElementById('batchSoThang');

      if (cheDo === 'MOT_THANG') {
        slEl.value = 1;
        slEl.readOnly = true;
      } else if (cheDo === 'NHIEU_THANG') {
        if (Number(slEl.value) <= 1) slEl.value = 3;
        slEl.readOnly = false;
      } else if (cheDo === 'HOC_KY') {
        const hk = document.getElementById('batchHocKy').value;
        slEl.value = parseMonthQtyClient(STATE.settings[hk + '_SO_THANG'], 5);
        slEl.readOnly = false;
      }

      // Nếu đang ở chế độ Dán Excel hoặc Xe hết hạn và có dữ liệu trên bảng thì tự động cập nhật Số tháng luôn
      if (BATCH_ACTIVE_SOURCE !== 'NEW' && BATCH_ROWS.length > 0) {
        const cfg = getBatchPeriodConfig();
        BATCH_ROWS.forEach(r => {
          if (r.selected && r.rowMode !== 'NEW') {
            r.soLuong = cfg.soThang;
          }
        });
        renderBatchStagingTable();
      }
    }

    function applyBatchPeriodToStaging() {
      if (!BATCH_ROWS.length) return showToast('Bảng xem trước đang trống.');
      if (BATCH_ACTIVE_SOURCE === 'NEW') {
        onNewBatchEndDateChange();
        return;
      }
      const cfg = getBatchPeriodConfig();
      BATCH_ROWS.forEach(r => {
        if (!r.selected) return;
        r.soLuong = cfg.soThang;
        r.tuNgayIso = '';
        r.denNgayIso = cfg.cheDo === 'HOC_KY' && cfg.hkDenVn ? vnToIso(cfg.hkDenVn) : '';
      });
      renderBatchStagingTable();
      showToast(`Đã áp dụng ${formatMonthsVnClient(cfg.soThang)} tháng (Đơn giá × Số tháng) cho các dòng được chọn.`);
    }

    /* ----- TRA CỨU CHÉO MSSV TỪ DataSinhVien & DataXe ----- */
    function lookupEntitiesByMssvOrToken(rawToken) {
      const token = String(rawToken || '').trim();
      if (!token) return { sv: null, vehicles: [] };
      const low = token.toLowerCase();
      const cNorm = normCard(token);
      const uPlate = uniquePlateClient(token);

      const sv = (STATE.students || []).find(s => s.mssv && s.mssv.toLowerCase() === low) || null;
      let vehicles = (STATE.vehicles || []).filter(v =>
        v.trangThaiXe !== 'DA_HUY' &&
        v.trangThaiXe !== 'NGUNG_GUI' &&
        !isFreeGuestType(v.phanLoaiXe) &&
        v.mssv &&
        v.mssv.toLowerCase() === low
      );

      // Nếu người dùng dán Mã thẻ xe (VD: T464 cho xe ngoài hoặc T032) hoặc Biển số thật
      if (!vehicles.length && cNorm) {
        const byCard = (STATE.vehicles || []).filter(v =>
          v.trangThaiXe !== 'DA_HUY' && v.trangThaiXe !== 'NGUNG_GUI' && !isFreeGuestType(v.phanLoaiXe) && normCard(v.soTheXe) === cNorm
        );
        if (byCard.length) vehicles = byCard;
      }
      if (!vehicles.length && !sv && uPlate) {
        const byPlate = (STATE.vehicles || []).filter(v =>
          v.trangThaiXe !== 'DA_HUY' && v.trangThaiXe !== 'NGUNG_GUI' && !isFreeGuestType(v.phanLoaiXe) && uniquePlateClient(v.bienSoXe) === uPlate
        );
        if (byPlate.length) vehicles = byPlate;
      }

      return { sv, vehicles };
    }

    /* ----- NGUỒN 1: PHÂN TÍCH DANH SÁCH DÁN TỪ EXCEL (CHỈ CẦN NHẬP MSSV TỰ TRA DataSinhVien & DataXe) ----- */
    function parseCategoryAliasFromExcel(rawStr, cardCode, phong) {
      const s = String(rawStr || '').trim().toUpperCase();
      if (s === 'SAC' || s === 'SAC_DIEN' || s.includes('SẠC')) return 'SAC_DIEN';
      if (s === 'NGOAI4' || s === 'XE_NGOAI_4' || s === 'L4' || s.includes('LOẠI 4') || s.includes('LOAI 4') || s.includes('SACOMBANK')) return 'XE_NGOAI_4';
      if (s === 'NGOAI3' || s === 'XE_NGOAI_3' || s === 'L3' || s.includes('LOẠI 3') || s.includes('LOAI 3')) return 'XE_NGOAI_3';
      if (s === 'NGOAI2' || s === 'XE_NGOAI_2' || s === 'L2' || s.includes('LOẠI 2') || s.includes('LOAI 2')) return 'XE_NGOAI_2';
      if (s === 'NGOAI1' || s === 'XE_NGOAI_1' || s === 'L1' || s.includes('NGOÀI') || s.includes('NGOAI')) return 'XE_NGOAI_1';
      if (s === 'S' || s === 'XE_NOI_TRU_S' || s === 'NU' || s === 'NỮ' || s === 'XE_NOI_TRU_NU' || s.includes('BÃI SAU')) return 'XE_NOI_TRU_S';
      if (s === 'T' || s === 'XE_NOI_TRU_T' || s === 'NAM' || s === 'XE_NOI_TRU_NAM' || s.includes('BÃI TRƯỚC')) return 'XE_NOI_TRU_T';

      const c = normCard(cardCode);
      if (/^S\d+$/i.test(c)) return 'XE_NOI_TRU_S';
      const mT = c.match(/^T(\d+)$/i);
      if (mT) {
        const n = parseInt(mT[1], 10);
        if (n >= 401 && n <= 599) return 'XE_NGOAI_1';
        return 'XE_NOI_TRU_T';
      }
      return getRoomCardCategory(phong);
    }

    function fillSampleExcelPaste() {
      const sample = [
        '49.01.104.001',
        '49.01.601.025',
        '49.01.104.099',
        '50.01.101.088'
      ].join('\n');
      document.getElementById('batchExcelText').value = sample;
      showToast('Đã điền mẫu 4 MSSV — Bấm "Phân tích & Đưa vào bảng xem trước" để hệ thống tự tra DataSinhVien & DataXe.');
    }

    function downloadBatchExcelTemplate() {
      const headers = ['MSSV', 'SoThang_DeTrongLayMacDinh', 'GhiChu'];
      const sampleRows = [
        ['49.01.104.001', '', 'Tự tra Họ tên, Phòng, Số thẻ, Biển số từ DataSinhVien & DataXe'],
        ['49.01.601.025', '', ''],
        ['49.01.104.099', '3', 'Có thể ghi riêng số tháng nếu khác mặc định']
      ];
      const csv = '\uFEFF' + [headers, ...sampleRows].map(r => r.map(c => `"${c}"`).join(',')).join('\n');
      const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = 'Mau_Dan_MSSV_Thu_Tien_Xe_KTX.csv';
      a.click();
    }

    function isLikelyMonthNumberToken(str) {
      const s = String(str || '').trim().replace(',', '.');
      if (!s) return false;
      if (!/^\d{1,2}(\.5)?$/.test(s)) return false;
      const n = Number(s);
      return n >= 0.5 && n <= 24;
    }

    function parseExcelToBatchStaging(appendMode) {
      const raw = document.getElementById('batchExcelText').value.trim();
      if (!raw) return showToast('Vui lòng dán danh sách MSSV từ Excel vào ô nhập liệu.');

      const lines = raw.split(/\r?\n/).map(l => l.trim()).filter(Boolean);
      const parsedRows = [];
      const cfg = getBatchPeriodConfig();
      const autoBundleEv = document.getElementById('batchAutoBundleEv').checked;

      for (let i = 0; i < lines.length; i++) {
        const line = lines[i];
        let cols = line.includes('\t')
          ? line.split('\t')
          : (line.includes(';') ? line.split(';') : (line.includes('|') ? line.split('|') : line.split(',')));
        cols = cols.map(c => c.trim().replace(/^"|"$/g, ''));

        // Bỏ qua dòng tiêu đề Excel
        const firstLow = stripAccentsClient(cols[0] || '');
        const secondLow = stripAccentsClient(cols[1] || '');
        if (i === 0 && (
          firstLow === 'mssv' || firstLow.includes('ma sv') || firstLow.includes('ma nv') || firstLow.includes('ma sinh vien') ||
          firstLow.includes('so the') || firstLow.includes('sothexe') || firstLow === 'stt' ||
          firstLow.includes('bien so') || secondLow === 'mssv' || secondLow.includes('bien so') || secondLow.includes('biensoxe')
        )) {
          continue;
        }

        // Nếu cột đầu là cột STT (1, 2, 3...) từ bảng Excel và cột kế tiếp là MSSV / Mã thẻ
        if (
          cols.length >= 2 &&
          /^\d{1,4}$/.test(cols[0]) &&
          !isLikelyMonthNumberToken(cols[1]) &&
          !(STATE.students || []).some(s => s.mssv === cols[0])
        ) {
          cols = cols.slice(1);
        }

        const firstToken = cols[0] || '';
        if (!firstToken) continue;

        // Trường hợp phổ biến nhất: Dán 1 cột MSSV, hoặc 2 cột [MSSV | Số tháng], hoặc bảng có cột đầu là MSSV
        const lookupFirst = lookupEntitiesByMssvOrToken(firstToken);
        const isFirstColMssvOrQuickLookup =
          cols.length <= 2 ||
          Boolean(lookupFirst.sv) ||
          (lookupFirst.vehicles.length > 0 && lookupFirst.vehicles.some(v => v.mssv && v.mssv.toLowerCase() === firstToken.toLowerCase())) ||
          /^\d{2}\.\d{2}\./.test(firstToken) ||
          /^QPAN/i.test(firstToken);

        if (isFirstColMssvOrQuickLookup) {
          let customMonths = cfg.soThang;
          if (cols.length >= 2 && isLikelyMonthNumberToken(cols[1])) {
            customMonths = parseMonthQtyClient(cols[1], cfg.soThang);
          }

          const { sv, vehicles } = lookupFirst;
          if (vehicles.length > 0) {
            // Đã tìm thấy xe trong DataXe (bổ sung chéo Phòng/Email/Họ tên từ DataSinhVien)
            vehicles.forEach(v => {
              const cat = canonVehCat(v.phanLoaiXe);
              const svMatch = sv || (v.mssv ? (STATE.students || []).find(s => s.mssv.toLowerCase() === v.mssv.toLowerCase()) : null);
              const isEv = Boolean(v.laXeDien);
              parsedRows.push({
                id: BATCH_ROW_SEQ++,
                rowMode: 'EXCEL',
                selected: true,
                isExistingVeh: true,
                lookupFailed: false,
                baseOldUntilVn: v.thuDenNgay || '',
                ngayDangKyVn: v.ngayDangKy || '',
                loaiDichVu: cat,
                phanLoaiXe: cat,
                soTheXe: v.soTheXe,
                bienSoXe: v.bienSoXe || 'KHÔNG',
                mssv: v.mssv || (svMatch ? svMatch.mssv : ''),
                hoTen: v.hoTen || (svMatch ? svMatch.hoTen : ''),
                phong: (svMatch && svMatch.phong ? svMatch.phong : '') || v.phong || '',
                email: (svMatch ? svMatch.email : '') || lookupStudentEmailByMssv(v.mssv),
                soLuong: customMonths,
                donGia: v.mucPhiThang || getDefaultPriceForType(cat),
                tuNgayIso: '',
                denNgayIso: cfg.cheDo === 'HOC_KY' && cfg.hkDenVn ? vnToIso(cfg.hkDenVn) : '',
                laXeDien: isEv,
                thuKemSacDien: Boolean(autoBundleEv && isEv)
              });
            });
          } else if (sv) {
            // Sinh viên có trong DataSinhVien nhưng chưa có xe trong DataXe -> tự lấy Phòng, Họ tên, chữ thẻ T/S và cấp mã thẻ mới
            const targetCat = getRoomCardCategory(sv.phong);
            parsedRows.push({
              id: BATCH_ROW_SEQ++,
              rowMode: 'EXCEL',
              selected: true,
              isExistingVeh: false,
              lookupFailed: false,
              baseOldUntilVn: '',
              ngayDangKyVn: isoToVn(todayIso()),
              loaiDichVu: targetCat,
              phanLoaiXe: targetCat,
              soTheXe: '',
              bienSoXe: cols.length >= 3 && !isLikelyMonthNumberToken(cols[2]) ? cols[2].toUpperCase() : 'KHÔNG',
              mssv: sv.mssv,
              hoTen: sv.hoTen,
              phong: sv.phong || '',
              email: sv.email || '',
              soLuong: customMonths,
              donGia: getDefaultPriceForType(targetCat),
              tuNgayIso: '',
              denNgayIso: cfg.cheDo === 'HOC_KY' && cfg.hkDenVn ? vnToIso(cfg.hkDenVn) : '',
              laXeDien: false,
              thuKemSacDien: false
            });
          } else {
            // Không khớp MSSV nào trong DataSinhVien & DataXe -> đưa lên bảng và báo cảnh báo để Admin kiểm tra lại mã vừa dán
            parsedRows.push({
              id: BATCH_ROW_SEQ++,
              rowMode: 'EXCEL',
              selected: true,
              isExistingVeh: false,
              lookupFailed: true,
              baseOldUntilVn: '',
              ngayDangKyVn: '',
              loaiDichVu: 'XE_NOI_TRU_T',
              phanLoaiXe: 'XE_NOI_TRU_T',
              soTheXe: /^[TS]\d{1,3}$/i.test(firstToken) ? normCard(firstToken) : '',
              bienSoXe: '',
              mssv: /^[TS]\d{1,3}$/i.test(firstToken) ? '' : firstToken,
              hoTen: cols[1] && !isLikelyMonthNumberToken(cols[1]) ? cols[1] : '',
              phong: cols[2] || '',
              email: '',
              soLuong: customMonths,
              donGia: getDefaultPriceForType('XE_NOI_TRU_T'),
              tuNgayIso: '',
              denNgayIso: cfg.cheDo === 'HOC_KY' && cfg.hkDenVn ? vnToIso(cfg.hkDenVn) : '',
              laXeDien: false,
              thuKemSacDien: false
            });
          }
          continue;
        }

        // Hỗ trợ tương thích ngược nếu dán bảng đầy đủ 6-8 cột: SoTheXe | BienSo | MSSV | HoTen | Phong | PhanLoai | SoThang | KemSacDien
        const [cCard, cPlate, cMssv, cName, cPhong, cTypeRaw, cMonths, cEvRaw] = cols;
        const normC = normCard(cCard);
        const uPlate = uniquePlateClient(cPlate);
        const matchedVeh = (STATE.vehicles || []).find(v =>
          v.trangThaiXe !== 'DA_HUY' && (
            (normC && normCard(v.soTheXe) === normC) ||
            (uPlate && uniquePlateClient(v.bienSoXe) === uPlate) ||
            (cMssv && v.mssv && v.mssv.toLowerCase() === cMssv.toLowerCase())
          )
        );
        const matchedSv = cMssv
          ? (STATE.students || []).find(s => s.mssv.toLowerCase() === cMssv.toLowerCase())
          : (matchedVeh && matchedVeh.mssv ? (STATE.students || []).find(s => s.mssv.toLowerCase() === matchedVeh.mssv.toLowerCase()) : null);

        const resolvedPhong = cPhong || (matchedSv ? matchedSv.phong : '') || (matchedVeh ? matchedVeh.phong : '');
        const loaiDichVu = cTypeRaw
          ? parseCategoryAliasFromExcel(cTypeRaw, normC || (matchedVeh ? matchedVeh.soTheXe : ''), resolvedPhong)
          : (matchedVeh ? canonVehCat(matchedVeh.phanLoaiXe) : parseCategoryAliasFromExcel('', normC, resolvedPhong));

        const oldUntilVn = loaiDichVu === 'SAC_DIEN'
          ? (matchedVeh ? matchedVeh.sacDenNgay : '')
          : (matchedVeh ? matchedVeh.thuDenNgay : '');

        const finalMonths = isLikelyMonthNumberToken(cMonths) ? parseMonthQtyClient(cMonths, cfg.soThang) : cfg.soThang;
        const evExplicit = ['CO', 'CÓ', '1', 'TRUE', 'YES', 'EV', 'X'].includes(String(cEvRaw || '').trim().toUpperCase());
        const isVehEv = Boolean(evExplicit || (matchedVeh && matchedVeh.laXeDien));
        const thuKemSac = loaiDichVu !== 'SAC_DIEN' && (evExplicit || (autoBundleEv && isVehEv));

        const donGia = loaiDichVu === 'SAC_DIEN'
          ? (matchedVeh && matchedVeh.mucPhiSacThang ? matchedVeh.mucPhiSacThang : getDefaultPriceForType('SAC_DIEN'))
          : (matchedVeh && canonVehCat(matchedVeh.phanLoaiXe) === loaiDichVu && matchedVeh.mucPhiThang
              ? matchedVeh.mucPhiThang
              : getDefaultPriceForType(loaiDichVu));

        parsedRows.push({
          id: BATCH_ROW_SEQ++,
          rowMode: 'EXCEL',
          selected: true,
          isExistingVeh: Boolean(matchedVeh),
          lookupFailed: false,
          baseOldUntilVn: oldUntilVn,
          ngayDangKyVn: matchedVeh ? (matchedVeh.ngayDangKy || '') : isoToVn(todayIso()),
          loaiDichVu,
          phanLoaiXe: loaiDichVu === 'SAC_DIEN' ? (matchedVeh ? canonVehCat(matchedVeh.phanLoaiXe) : getRoomCardCategory(resolvedPhong)) : loaiDichVu,
          soTheXe: normC || (matchedVeh ? matchedVeh.soTheXe : ''),
          bienSoXe: (cPlate || (matchedVeh ? matchedVeh.bienSoXe : 'KHÔNG')).toUpperCase(),
          mssv: cMssv || (matchedVeh ? matchedVeh.mssv : '') || (matchedSv ? matchedSv.mssv : ''),
          hoTen: cName || (matchedVeh ? matchedVeh.hoTen : '') || (matchedSv ? matchedSv.hoTen : ''),
          phong: resolvedPhong,
          email: (matchedSv ? matchedSv.email : '') || (matchedVeh ? lookupStudentEmailByMssv(matchedVeh.mssv) : ''),
          soLuong: finalMonths,
          donGia,
          tuNgayIso: '',
          denNgayIso: cfg.cheDo === 'HOC_KY' && cfg.hkDenVn ? vnToIso(cfg.hkDenVn) : '',
          laXeDien: isVehEv,
          thuKemSacDien: thuKemSac
        });
      }

      if (!parsedRows.length) return showToast('Không đọc được dòng MSSV / dữ liệu hợp lệ nào.');
      BATCH_ACTIVE_SOURCE = 'EXCEL';
      BATCH_ROWS = appendMode ? BATCH_ROWS.concat(parsedRows) : parsedRows;
      autoAssignCardsInStaging(true);
      renderBatchStagingTable();
      showToast(`Đã tra cứu chéo DataSinhVien & DataXe cho ${parsedRows.length} dòng.`);
    }

    /* ----- NGUỒN 2: NẠP DANH SÁCH XE HẾT HẠN (THU THEO SỐ THÁNG MẶC ĐỊNH × ĐƠN GIÁ, KHÔNG TÍNH TỪ NGÀY ĐẾN NGÀY) ----- */
    function loadOverdueToBatchStaging() {
      const kind = document.getElementById('batchOverdueKind').value;
      const zone = document.getElementById('batchOverdueZone').value;
      const asOfIso = document.getElementById('batchOverdueAsOf').value || todayIso();
      const asOfTs = vnDateToTs(isoToVn(asOfIso));
      const autoBundleEv = document.getElementById('batchAutoBundleEv').checked;
      const cfg = getBatchPeriodConfig();

      const list = [];
      (STATE.vehicles || []).forEach(v => {
        if (v.trangThaiXe === 'DA_HUY' || v.trangThaiXe === 'NGUNG_GUI' || isFreeGuestType(v.phanLoaiXe)) return;
        if (zone !== 'ALL' && canonVehCat(v.phanLoaiXe) !== canonVehCat(zone)) return;

        // Xe hết hạn là xe ĐÃ CÓ thuDenNgay trước đó và nay đã quá hạn (< asOfTs).
        // Các xe chưa thu phí lần đầu (!v.thuDenNgay) thuộc Danh sách xe mới (Nguồn 3).
        const guiTs = vnDateToTs(v.thuDenNgay);
        const guiOverdue = Boolean(v.thuDenNgay) && guiTs !== null && asOfTs !== null && guiTs < asOfTs;

        const sacTs = vnDateToTs(v.sacDenNgay);
        const sacOverdue = v.laXeDien && Boolean(v.sacDenNgay) && sacTs !== null && asOfTs !== null && sacTs < asOfTs;

        if (kind === 'PARKING_OVERDUE' && !guiOverdue) return;
        if (kind === 'CHARGING_OVERDUE' && !sacOverdue) return;
        if (kind === 'BOTH_OVERDUE' && !guiOverdue && !sacOverdue) return;
        // Khi chọn ALL_ACTIVE_GROUP (VD: Thu gộp toàn bộ Xe ngoài Loại 4 - Sacombank thanh toán chung) -> lấy toàn bộ xe đang gửi thuộc nhóm lọc

        const collectOnlySac = (kind === 'CHARGING_OVERDUE') || (kind === 'BOTH_OVERDUE' && !guiOverdue && sacOverdue);
        const loaiDichVu = collectOnlySac ? 'SAC_DIEN' : canonVehCat(v.phanLoaiXe);
        const oldUntilVn = collectOnlySac ? v.sacDenNgay : v.thuDenNgay;
        const donGia = collectOnlySac
          ? (v.mucPhiSacThang || getDefaultPriceForType('SAC_DIEN'))
          : (v.mucPhiThang || getDefaultPriceForType(v.phanLoaiXe));

        const svMatch = v.mssv ? (STATE.students || []).find(s => s.mssv.toLowerCase() === v.mssv.toLowerCase()) : null;
        const bundleSac = !collectOnlySac && v.laXeDien && ((kind === 'BOTH_OVERDUE' && sacOverdue) || autoBundleEv);

        list.push({
          id: BATCH_ROW_SEQ++,
          rowMode: 'OVERDUE',
          selected: true,
          isExistingVeh: true,
          lookupFailed: false,
          baseOldUntilVn: oldUntilVn,
          ngayDangKyVn: v.ngayDangKy || '',
          loaiDichVu,
          phanLoaiXe: canonVehCat(v.phanLoaiXe),
          soTheXe: v.soTheXe,
          bienSoXe: v.bienSoXe || 'KHÔNG',
          mssv: v.mssv,
          hoTen: v.hoTen || (svMatch ? svMatch.hoTen : ''),
          phong: (svMatch && svMatch.phong ? svMatch.phong : '') || v.phong || '',
          email: (svMatch ? svMatch.email : '') || lookupStudentEmailByMssv(v.mssv),
          soLuong: cfg.soThang,
          donGia,
          tuNgayIso: '',
          denNgayIso: cfg.cheDo === 'HOC_KY' && cfg.hkDenVn ? vnToIso(cfg.hkDenVn) : '',
          laXeDien: Boolean(v.laXeDien),
          thuKemSacDien: bundleSac
        });
      });

      BATCH_ACTIVE_SOURCE = 'OVERDUE';
      BATCH_ROWS = list;
      renderBatchStagingTable();
      if (!list.length) {
        showToast(kind === 'ALL_ACTIVE_GROUP'
          ? 'Không có phương tiện đang gửi nào thuộc nhóm phân loại đã chọn.'
          : 'Không có xe nào đã hết hạn theo mốc ngày lọc (Các xe chưa thu phí lần đầu nằm ở mục "3. Theo danh sách xe mới").');
      } else {
        showToast(`Đã nạp ${list.length} xe — Thu theo cấu hình: ${formatMonthsVnClient(cfg.soThang)} tháng × Đơn giá.`);
      }
    }

    function quickLoadSacombankBatch() {
      document.getElementById('batchOverdueKind').value = 'ALL_ACTIVE_GROUP';
      document.getElementById('batchOverdueZone').value = 'XE_NGOAI_4';
      const noteEl = document.getElementById('batchGhiChuChung');
      if (noteEl && !noteEl.value.trim()) {
        noteEl.value = 'Sacombank thanh toán chung phí gửi xe (Loại 4)';
      }
      loadOverdueToBatchStaging();
    }

    /* ----- NGUỒN 3: DANH SÁCH XE MỚI (CHƯA THU LẦN ĐẦU -> TÍNH TỪ NGÀY ĐĂNG KÝ ĐẾN HẠN CUỐI ĐỢT THU) ----- */
    function setNewBatchEndDatePreset(isoVal) {
      const el = document.getElementById('batchNewEndDate');
      if (el) {
        el.value = isoVal;
        onNewBatchEndDateChange();
      }
    }

    function onNewBatchEndDateChange() {
      const endIso = document.getElementById('batchNewEndDate').value;
      const endVn = isoToVn(endIso);
      if (!endVn) return;

      BATCH_ROWS.forEach(r => {
        if (r.rowMode === 'NEW') {
          r.denNgayIso = endIso;
          const calc = calcNewVehicleMonthsClient(r.ngayDangKyVn, endVn);
          if (calc.valid) {
            r.soLuong = calc.months;
            r.monthCalcNote = calc.isHalfFirstMonth ? 'ĐK ≥16 (-0,5 th)' : 'ĐK <16 (đủ th)';
            r.monthCalcErr = '';
          } else {
            r.monthCalcErr = calc.reason || 'Kiểm tra Ngày ĐK';
          }
        }
      });
      renderBatchStagingTable();
    }

    function loadUnpaidNewVehiclesFromDataXe(silentIfEmpty = false) {
      initBatchDefaultsIfEmpty();
      const endIso = document.getElementById('batchNewEndDate').value || getDefaultNewVehicleEndDateIso();
      document.getElementById('batchNewEndDate').value = endIso;
      const endVn = isoToVn(endIso);
      const zoneEl = document.getElementById('batchNewZone');
      const zone = zoneEl ? zoneEl.value : 'ALL';
      const autoBundleEv = document.getElementById('batchAutoBundleEv').checked;

      const newVehs = (STATE.vehicles || []).filter(v => {
        if (v.trangThaiXe === 'DA_HUY' || v.trangThaiXe === 'NGUNG_GUI' || isFreeGuestType(v.phanLoaiXe)) return false;
        if (Boolean(v.thuDenNgay)) return false; // Chỉ lấy xe chưa thu phí lần đầu (Cột I trống)
        if (zone !== 'ALL' && canonVehCat(v.phanLoaiXe) !== canonVehCat(zone)) return false;
        return true;
      });

      if (!newVehs.length) {
        BATCH_ROWS = [];
        renderBatchStagingTable();
        if (!silentIfEmpty) {
          showToast('Hiện không có xe mới nào chưa thu phí lần đầu theo bộ lọc.');
        }
        return;
      }

      const added = newVehs.map(v => {
        const cat = canonVehCat(v.phanLoaiXe);
        const svMatch = v.mssv ? (STATE.students || []).find(s => s.mssv.toLowerCase() === v.mssv.toLowerCase()) : null;
        const regVn = v.ngayDangKy || '';
        const calc = calcNewVehicleMonthsClient(regVn, endVn);

        return {
          id: BATCH_ROW_SEQ++,
          rowMode: 'NEW',
          selected: true,
          isExistingVeh: true,
          lookupFailed: false,
          baseOldUntilVn: '',
          ngayDangKyVn: regVn,
          monthCalcNote: calc.valid ? (calc.isHalfFirstMonth ? 'ĐK ≥16 (-0,5 th)' : 'ĐK <16 (đủ th)') : '',
          monthCalcErr: calc.valid ? '' : (calc.reason || 'Thiếu Ngày ĐK'),
          loaiDichVu: cat,
          phanLoaiXe: cat,
          soTheXe: v.soTheXe,
          bienSoXe: v.bienSoXe || 'KHÔNG',
          mssv: v.mssv,
          hoTen: v.hoTen || (svMatch ? svMatch.hoTen : ''),
          phong: (svMatch && svMatch.phong ? svMatch.phong : '') || v.phong || '',
          email: (svMatch ? svMatch.email : '') || lookupStudentEmailByMssv(v.mssv),
          soLuong: calc.valid ? calc.months : 1,
          donGia: v.mucPhiThang || getDefaultPriceForType(cat),
          tuNgayIso: vnToIso(regVn),
          denNgayIso: endIso,
          laXeDien: Boolean(v.laXeDien),
          thuKemSacDien: Boolean(v.laXeDien && autoBundleEv)
        };
      });

      BATCH_ACTIVE_SOURCE = 'NEW';
      BATCH_ROWS = added;
      autoAssignCardsInStaging(true);
      renderBatchStagingTable();
      showToast(`Đã nạp ${added.length} xe mới chưa thu phí lần đầu (Tính từ Ngày đăng ký đến ${endVn}).`);
    }

    function addBlankNewVehiclesToStaging(count) {
      initBatchDefaultsIfEmpty();
      const endIso = document.getElementById('batchNewEndDate').value || getDefaultNewVehicleEndDateIso();
      const endVn = isoToVn(endIso);
      const regVn = isoToVn(todayIso());
      const calc = calcNewVehicleMonthsClient(regVn, endVn);

      if (BATCH_ROWS.some(r => r.rowMode !== 'NEW')) {
        BATCH_ROWS = [];
      }
      BATCH_ACTIVE_SOURCE = 'NEW';

      for (let i = 0; i < count; i++) {
        BATCH_ROWS.push({
          id: BATCH_ROW_SEQ++,
          rowMode: 'NEW',
          selected: true,
          isExistingVeh: false,
          lookupFailed: false,
          baseOldUntilVn: '',
          ngayDangKyVn: regVn,
          monthCalcNote: calc.valid ? (calc.isHalfFirstMonth ? 'ĐK ≥16 (-0,5 th)' : 'ĐK <16 (đủ th)') : '',
          monthCalcErr: calc.valid ? '' : (calc.reason || ''),
          loaiDichVu: 'XE_NOI_TRU_T',
          phanLoaiXe: 'XE_NOI_TRU_T',
          soTheXe: '',
          bienSoXe: '',
          mssv: '',
          hoTen: '',
          phong: '',
          email: '',
          soLuong: calc.valid ? calc.months : 1,
          donGia: getDefaultPriceForType('XE_NOI_TRU_T'),
          tuNgayIso: vnToIso(regVn),
          denNgayIso: endIso,
          laXeDien: false,
          thuKemSacDien: false
        });
      }
      autoAssignCardsInStaging(true);
      renderBatchStagingTable();
    }

    /* ----- XUẤT DANH SÁCH EXCEL THU TIỀN (.XLS CHUẨN FONT TIẾNG VIỆT & ĐỊNH DẠNG SỐ) ----- */
    function exportBatchCollectionExcel() {
      const selected = BATCH_ROWS.filter(r => r.selected);
      if (!selected.length) {
        return showToast('Bảng danh sách thu tiền đang trống hoặc chưa chọn dòng nào để xuất Excel.');
      }

      const isNewMode = BATCH_ACTIVE_SOURCE === 'NEW';
      const endVnNew = isoToVn(document.getElementById('batchNewEndDate').value || getDefaultNewVehicleEndDateIso());
      const donGiaSacDefault = getDefaultPriceForType('SAC_DIEN');
      const modeTitle = isNewMode
        ? `DANH SÁCH THU TIỀN XE MỚI ĐĂNG KÝ LẦN ĐẦU (TÍNH ĐẾN HẠN CUỐI ${endVnNew})`
        : (BATCH_ACTIVE_SOURCE === 'OVERDUE'
            ? 'DANH SÁCH THU TIỀN XE ĐÃ HẾT HẠN (ĐƠN GIÁ × SỐ THÁNG)'
            : 'DANH SÁCH THU TIỀN XE THEO LÔ TRA CỨU TỪ EXCEL');

      let grandTotal = 0;
      let totalMonthsSum = 0;

      const rowsHtml = selected.map((r, idx) => {
        const isCharging = r.loaiDichVu === 'SAC_DIEN';
        const sl = parseMonthQtyClient(r.soLuong, 1);
        const dg = Math.max(0, Number(r.donGia) || 0);
        const mainAmt = Math.round(sl * dg);
        const sacAmt = (!isCharging && r.thuKemSacDien) ? Math.round(sl * donGiaSacDefault) : 0;
        const sumAmt = mainAmt + sacAmt;
        grandTotal += sumAmt;
        totalMonthsSum += sl;

        const catLabel = SERVICE_NAMES[r.loaiDichVu] || r.loaiDichVu;
        const hanInfoCol1 = isNewMode ? (r.ngayDangKyVn || '') : (r.baseOldUntilVn || 'Chưa thu lần đầu');
        const hanInfoCol2 = isNewMode ? (isoToVn(r.denNgayIso) || endVnNew) : (r.denNgayIso ? isoToVn(r.denNgayIso) : 'Theo số tháng cấu hình');
        const noteRule = isNewMode
          ? (r.monthCalcNote || '') + (sacAmt > 0 ? ' + Kèm sạc điện' : '')
          : (sacAmt > 0 ? 'Thu kèm sạc xe điện' : '');

        return `
          <tr>
            <td style="text-align:center;">${idx + 1}</td>
            <td style="mso-number-format:'\\@';font-weight:bold;text-align:center;">${esc(r.soTheXe)}</td>
            <td style="mso-number-format:'\\@';">${esc(r.bienSoXe || 'KHÔNG')}</td>
            <td style="mso-number-format:'\\@';">${esc(r.mssv || '')}</td>
            <td>${esc(r.hoTen || '')}</td>
            <td style="mso-number-format:'\\@';text-align:center;">${esc(r.phong || '')}</td>
            <td>${esc(catLabel)}</td>
            <td style="mso-number-format:'\\@';text-align:center;">${esc(hanInfoCol1)}</td>
            <td style="mso-number-format:'\\@';text-align:center;">${esc(hanInfoCol2)}</td>
            <td style="text-align:center;mso-number-format:'0.#';">${sl}</td>
            <td style="text-align:right;mso-number-format:'#,##0';">${dg}</td>
            <td style="text-align:right;mso-number-format:'#,##0';">${sacAmt}</td>
            <td style="text-align:right;font-weight:bold;mso-number-format:'#,##0';">${sumAmt}</td>
            <td>${esc(noteRule)}</td>
          </tr>`;
      }).join('');

      const col8Header = isNewMode ? 'Ngày đăng ký (Cột Q)' : 'Hạn cũ (Cột I)';
      const col9Header = isNewMode ? 'Thu đến hạn cuối' : 'Kỳ áp dụng';

      const excelDoc = `
        <html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:x="urn:schemas-microsoft-com:office:excel" xmlns="http://www.w3.org/TR/REC-html40">
        <head>
          <meta charset="UTF-8">
          <style>
            body, table, td, th { font-family: 'Times New Roman', Arial, sans-serif; font-size: 11pt; }
            table { border-collapse: collapse; width: 100%; }
            th, td { border: 1px solid #334155; padding: 5px 8px; }
            th { background-color: #dbeafe; color: #1e3a8a; font-weight: bold; text-align: center; }
          </style>
        </head>
        <body>
          <table>
            <tr>
              <td colspan="14" style="border:none;font-size:14pt;font-weight:bold;text-align:center;color:#1e3a8a;padding:8px;">
                KÝ TÚC XÁ TRƯỜNG ĐẠI HỌC SƯ PHẠM TP.HCM — ${esc(modeTitle)}
              </td>
            </tr>
            <tr>
              <td colspan="14" style="border:none;font-size:10.5pt;text-align:center;padding-bottom:10px;">
                Ngày xuất danh sách: ${esc(STATE.todayStr || isoToVn(todayIso()))} • Tổng số phương tiện: ${selected.length} xe • Tổng thành tiền: ${grandTotal.toLocaleString('vi-VN')} VNĐ
              </td>
            </tr>
            <thead>
              <tr>
                <th>STT</th>
                <th>Số thẻ xe</th>
                <th>Biển số xe</th>
                <th>MSSV</th>
                <th>Họ và tên</th>
                <th>Phòng</th>
                <th>Phân loại xe</th>
                <th>${col8Header}</th>
                <th>${col9Header}</th>
                <th>Số tháng</th>
                <th>Đơn giá (VNĐ)</th>
                <th>Tiền sạc điện</th>
                <th>Thành tiền (VNĐ)</th>
                <th>Ghi chú</th>
              </tr>
            </thead>
            <tbody>
              ${rowsHtml}
              <tr style="background-color:#f1f5f9;font-weight:bold;">
                <td colspan="9" style="text-align:right;">TỔNG CỘNG (${selected.length} phương tiện):</td>
                <td style="text-align:center;mso-number-format:'0.#';">${Math.round(totalMonthsSum * 100) / 100}</td>
                <td></td>
                <td></td>
                <td style="text-align:right;color:#15803d;mso-number-format:'#,##0';">${grandTotal}</td>
                <td></td>
              </tr>
            </tbody>
          </table>
        </body>
        </html>`;

      const blob = new Blob(['\uFEFF' + excelDoc], { type: 'application/vnd.ms-excel;charset=utf-8;' });
      const a = document.createElement('a');
      const fileTag = isNewMode ? 'DS_Thu_Tien_Xe_Moi' : (BATCH_ACTIVE_SOURCE === 'OVERDUE' ? 'DS_Thu_Tien_Xe_Het_Han' : 'DS_Thu_Tien_Xe_Excel');
      a.href = URL.createObjectURL(blob);
      a.download = `${fileTag}_${todayIso()}.xls`;
      a.click();
      showToast(`Đã xuất file Excel (${selected.length} dòng — Tổng ${grandTotal.toLocaleString('vi-VN')} đ).`);
    }

    /* ----- CẤP MÃ THẺ TUẦN TỰ KHÔNG TRÙNG TRONG BẢNG TẠM ----- */
    function autoAssignCardsInStaging(silent = false) {
      const used = {};
      (STATE.vehicles || []).forEach(v => {
        if ((v.trangThaiXe !== 'DA_HUY' && v.trangThaiXe !== 'NGUNG_GUI') && v.soTheXe) used[normCard(v.soTheXe)] = v.bienSoXe;
      });
      BATCH_ROWS.forEach(r => {
        if (r.soTheXe) {
          const c = normCard(r.soTheXe);
          const cat = r.loaiDichVu === 'SAC_DIEN' ? r.phanLoaiXe : r.loaiDichVu;
          if (!validateCardClient(cat, c)) {
            used[c] = true;
          }
        }
      });

      const allocForCat = (cat) => {
        const rule = getCardRangeRuleClient(cat);
        for (let n = rule.min; n <= rule.max; n++) {
          const code = rule.prefix + String(n).padStart(3, '0');
          if (!used[code]) {
            used[code] = true;
            return code;
          }
        }
        return '';
      };

      BATCH_ROWS.forEach(r => {
        if (r.loaiDichVu === 'SAC_DIEN') return;
        const cur = normCard(r.soTheXe);
        if (!cur || (!r.isExistingVeh && validateCardClient(r.loaiDichVu, cur))) {
          r.soTheXe = allocForCat(r.loaiDichVu);
        }
      });

      renderBatchStagingTable();
      if (!silent) showToast('Đã tự động cấp số thẻ tuần tự đúng bãi (T001–T399 / S001–S999 / T401–T599).');
    }

    function validateBatchRow(r, cardCountsInBatch) {
      const isCharging = r.loaiDichVu === 'SAC_DIEN';
      const cat = isCharging ? (r.phanLoaiXe || 'XE_NOI_TRU_T') : r.loaiDichVu;
      const c = normCard(r.soTheXe);
      const rawPlate = String(r.bienSoXe || '').trim();
      const uPlate = uniquePlateClient(rawPlate);

      if (r.lookupFailed && (!r.hoTen || !r.hoTen.trim())) return 'Không tìm thấy MSSV';
      if (!r.hoTen || !r.hoTen.trim()) return 'Thiếu Họ tên';
      if (!isCharging && !rawPlate && !c && !r.laXeDien && !r.thuKemSacDien) return 'Thiếu Biển số';
      if (isCharging && !c && !rawPlate) return 'Thiếu Số thẻ/Biển số';

      if (!isCharging) {
        if (!c) return 'Chưa có Số thẻ';
        const rangeErr = validateCardClient(cat, c);
        if (rangeErr) return 'Sai dải thẻ (' + formatRangeText(cat) + ')';
        if ((cardCountsInBatch[c] || 0) > 1) return 'Trùng thẻ trong lô';

        const dbOwner = (STATE.vehicles || []).find(v => (v.trangThaiXe !== 'DA_HUY' && v.trangThaiXe !== 'NGUNG_GUI') && normCard(v.soTheXe) === c);
        if (dbOwner && uPlate && uniquePlateClient(dbOwner.bienSoXe) && uniquePlateClient(dbOwner.bienSoXe) !== uPlate) {
          return 'Thẻ đã cấp cho ' + dbOwner.bienSoXe;
        }
      }

      const sl = parseMonthQtyClient(r.soLuong, 0);
      if (sl < 0.5) return 'Số tháng < 0,5';

      if (r.rowMode === 'NEW') {
        if (!r.ngayDangKyVn) return 'Thiếu Ngày ĐK (Cột Q)';
        if (!r.denNgayIso) return 'Thiếu Hạn cuối';
        if (r.monthCalcErr) return r.monthCalcErr;
      }

      // Tính hạn dự kiến cấp mới sau thanh toán & Chặn tạo phiếu khi Hạn mới <= Hạn cũ (Đã đạt hạn tối đa trong học kỳ)
      const targetDenVn = resolveBatchRowTargetDenVn(r);
      const maxErr = checkMaxExpiryErrorClient(r.loaiDichVu, c, rawPlate, r.mssv, targetDenVn);
      if (maxErr) {
        return maxErr.includes('chờ thanh toán') ? 'Đang có phiếu chờ TT' : 'Đã đạt hạn tối đa trong HK';
      }
      if (!isCharging && r.thuKemSacDien) {
        const sacErr = checkMaxExpiryErrorClient('SAC_DIEN', c, rawPlate, r.mssv, targetDenVn);
        if (sacErr) return 'Đã đạt hạn sạc tối đa HK';
      }
      return '';
    }

    function resolveBatchRowTargetDenVn(r) {
      const sl = parseMonthQtyClient(r.soLuong, 1);
      if (r.rowMode === 'NEW') {
        const endVnNew = isoToVn(document.getElementById('batchNewEndDate').value || getDefaultNewVehicleEndDateIso());
        return isoToVn(r.denNgayIso) || endVnNew;
      }
      const cfg = getBatchPeriodConfig();
      if (cfg.cheDo === 'HOC_KY' && cfg.hkDenVn) {
        return cfg.hkDenVn;
      }
      const advEl = document.getElementById('batchAdvanceExistingExpiry');
      const advanceExisting = advEl ? advEl.checked : true;
      if (r.baseOldUntilVn) {
        return advanceExisting ? addCalendarMonthsVnClient(r.baseOldUntilVn, sl) : r.baseOldUntilVn;
      }
      const baseStart = r.ngayDangKyVn || isoToVn(todayIso());
      return addCalendarMonthsVnClient(baseStart, sl);
    }

    function unselectInvalidBatchRows() {
      if (!BATCH_ROWS.length) return showToast('Bảng xem trước đang trống.');
      const cardCounts = {};
      BATCH_ROWS.forEach(r => {
        if (!r.selected || r.loaiDichVu === 'SAC_DIEN') return;
        const c = normCard(r.soTheXe);
        if (c) cardCounts[c] = (cardCounts[c] || 0) + 1;
      });
      let skipped = 0;
      BATCH_ROWS.forEach(r => {
        if (!r.selected) return;
        const err = validateBatchRow(r, cardCounts);
        if (err) {
          r.selected = false;
          skipped++;
        }
      });
      renderBatchStagingTable();
      showToast(skipped ? `Đã bỏ tích ${skipped} dòng đã đạt hạn tối đa học kỳ / có lỗi.` : 'Tất cả các dòng đang chọn đều hợp lệ.');
    }

    function renderBatchStagingTable() {
      const thead = document.getElementById('batchStagingHead');
      const tbody = document.getElementById('batchStagingBody');
      const isNewMode = BATCH_ACTIVE_SOURCE === 'NEW';

      if (thead) {
        thead.innerHTML = isNewMode
          ? `<tr>
              <th style="width:32px;"><input type="checkbox" id="chkAllBatch" checked onchange="toggleAllBatchRows(this.checked)"></th>
              <th style="width:36px;">#</th>
              <th style="min-width:170px;">Dịch vụ / Bãi xe</th>
              <th style="min-width:90px;">Số thẻ xe</th>
              <th style="min-width:120px;">Biển số xe</th>
              <th style="min-width:125px;">MSSV (Tự tra SV &amp; Xe)</th>
              <th style="min-width:150px;">Họ và tên *</th>
              <th style="min-width:74px;">Phòng</th>
              <th style="min-width:132px;">Ngày đăng ký (Cột Q)</th>
              <th style="min-width:110px;">Hạn cuối đợt thu</th>
              <th style="width:88px;">Số tháng</th>
              <th style="min-width:100px;">Đơn giá</th>
              <th style="min-width:95px;">⚡ Kèm sạc</th>
              <th style="min-width:112px;">Thành tiền</th>
              <th style="min-width:130px;">Kiểm tra</th>
              <th style="width:40px;">Xóa</th>
            </tr>`
          : `<tr>
              <th style="width:32px;"><input type="checkbox" id="chkAllBatch" checked onchange="toggleAllBatchRows(this.checked)"></th>
              <th style="width:36px;">#</th>
              <th style="min-width:170px;">Dịch vụ / Bãi xe</th>
              <th style="min-width:90px;">Số thẻ xe</th>
              <th style="min-width:120px;">Biển số xe</th>
              <th style="min-width:125px;">MSSV (Tự tra SV &amp; Xe)</th>
              <th style="min-width:150px;">Họ và tên *</th>
              <th style="min-width:74px;">Phòng</th>
              <th style="min-width:118px;">Hạn cũ (Cột I)</th>
              <th style="width:88px;">Số tháng</th>
              <th style="min-width:102px;">Đơn giá</th>
              <th style="min-width:95px;">⚡ Kèm sạc</th>
              <th style="min-width:112px;">Thành tiền</th>
              <th style="min-width:130px;">Kiểm tra</th>
              <th style="width:40px;">Xóa</th>
            </tr>`;
      }

      const colSpanCount = isNewMode ? 16 : 15;
      if (!BATCH_ROWS.length) {
        tbody.innerHTML = `<tr><td colspan="${colSpanCount}" style="text-align:center;color:var(--muted);padding:22px;">Chọn 1 trong 3 nguồn phía trên (1. Dán MSSV từ Excel, 2. Danh sách xe hết hạn, hoặc 3. Danh sách xe mới) để nạp danh sách thu tiền.</td></tr>`;
        updateBatchSummaryCounters();
        return;
      }

      const cardCounts = {};
      BATCH_ROWS.forEach(r => {
        if (!r.selected || r.loaiDichVu === 'SAC_DIEN') return;
        const c = normCard(r.soTheXe);
        if (c) cardCounts[c] = (cardCounts[c] || 0) + 1;
      });

      const donGiaSacDefault = getDefaultPriceForType('SAC_DIEN');
      const endVnNew = isoToVn(document.getElementById('batchNewEndDate').value || getDefaultNewVehicleEndDateIso());

      tbody.innerHTML = BATCH_ROWS.map((r, idx) => {
        const err = r.selected ? validateBatchRow(r, cardCounts) : '';
        const isCharging = r.loaiDichVu === 'SAC_DIEN';
        const sl = parseMonthQtyClient(r.soLuong, 1);
        const dg = Math.max(0, Number(r.donGia) || 0);
        const rowMainTotal = Math.round(sl * dg);
        const rowSacTotal = (!isCharging && r.thuKemSacDien) ? Math.round(sl * donGiaSacDefault) : 0;
        const rowSum = rowMainTotal + rowSacTotal;

        const statusBadge = !r.selected
          ? '<span class="badge" style="background:#e2e8f0;color:#475569;">Bỏ qua</span>'
          : (err
              ? `<span class="badge badge-unpaid">${esc(err)}</span>`
              : (isNewMode
                  ? `<span class="badge badge-paid">Hợp lệ • ${esc(r.monthCalcNote || (formatMonthsVnClient(sl) + ' th'))}</span>`
                  : (r.isExistingVeh
                      ? `<span class="badge badge-paid">Hợp lệ • ${formatMonthsVnClient(sl)} tháng</span>`
                      : '<span class="badge badge-service">Hợp lệ • Cấp thẻ mới</span>')));

        const periodColsHtml = isNewMode
          ? `<td>
               <input type="date" class="cell-input" value="${esc(vnToIso(r.ngayDangKyVn))}" onchange="onBatchCellChange(${r.id}, 'ngayDangKyIso', this.value)">
             </td>
             <td style="font-size:12px;font-weight:700;color:var(--primary);white-space:nowrap;">
               ${esc(isoToVn(r.denNgayIso) || endVnNew)}
             </td>`
          : `<td style="font-size:12px;color:${r.baseOldUntilVn ? '#b91c1c' : 'var(--muted)'};font-weight:${r.baseOldUntilVn ? '700' : '400'};">
               ${esc(r.baseOldUntilVn || 'Chưa thu lần đầu')}
             </td>`;

        return `
          <tr class="${err ? 'row-invalid' : ''}">
            <td><input type="checkbox" ${r.selected ? 'checked' : ''} onchange="onBatchCellChange(${r.id}, 'selected', this.checked)"></td>
            <td style="font-weight:700;color:var(--muted);">${idx + 1}</td>
            <td>
              <select class="cell-input" onchange="onBatchCellChange(${r.id}, 'loaiDichVu', this.value)">
                <option value="XE_NOI_TRU_T" ${canonVehCat(r.loaiDichVu) === 'XE_NOI_TRU_T' ? 'selected' : ''}>Nội trú - Chữ T (T001–T399)</option>
                <option value="XE_NOI_TRU_S" ${canonVehCat(r.loaiDichVu) === 'XE_NOI_TRU_S' ? 'selected' : ''}>Nội trú - Chữ S (S001–S999)</option>
                <option value="XE_NGOAI_1" ${r.loaiDichVu === 'XE_NGOAI_1' ? 'selected' : ''}>Xe ngoài - Loại 1 (T401+)</option>
                <option value="XE_NGOAI_2" ${r.loaiDichVu === 'XE_NGOAI_2' ? 'selected' : ''}>Xe ngoài - Loại 2 (T401+)</option>
                <option value="XE_NGOAI_3" ${r.loaiDichVu === 'XE_NGOAI_3' ? 'selected' : ''}>Xe ngoài - Loại 3 (T401+)</option>
                <option value="XE_NGOAI_4" ${r.loaiDichVu === 'XE_NGOAI_4' ? 'selected' : ''}>Xe ngoài - Loại 4 - Sacombank (T401+)</option>
                <option value="SAC_DIEN" ${r.loaiDichVu === 'SAC_DIEN' ? 'selected' : ''}>⚡ Chỉ thu Sạc xe điện</option>
              </select>
            </td>
            <td>
              <input type="text" class="cell-input" style="font-weight:800;" value="${esc(r.soTheXe)}" placeholder="Tự cấp" onchange="onBatchCellChange(${r.id}, 'soTheXe', this.value)">
            </td>
            <td>
              <input type="text" class="cell-input" value="${esc(r.bienSoXe)}" placeholder="Biển số / KHÔNG" onchange="onBatchCellChange(${r.id}, 'bienSoXe', this.value)">
            </td>
            <td>
              <input type="text" class="cell-input" list="dlStudents" value="${esc(r.mssv)}" placeholder="Nhập MSSV..." onchange="onBatchCellChange(${r.id}, 'mssv', this.value)">
            </td>
            <td>
              <input type="text" class="cell-input" value="${esc(r.hoTen)}" placeholder="Họ tên *" onchange="onBatchCellChange(${r.id}, 'hoTen', this.value)">
            </td>
            <td>
              <input type="text" class="cell-input" value="${esc(r.phong)}" placeholder="Phòng" onchange="onBatchCellChange(${r.id}, 'phong', this.value)">
            </td>
            ${periodColsHtml}
            <td>
              <input type="number" class="cell-input" min="0.5" step="0.5" value="${sl}" onchange="onBatchCellChange(${r.id}, 'soLuong', this.value)">
            </td>
            <td>
              <input type="number" class="cell-input" min="0" value="${dg}" onchange="onBatchCellChange(${r.id}, 'donGia', this.value)">
            </td>
            <td style="text-align:center;">
              ${isCharging
                ? '<span class="badge badge-ev">Phiếu sạc</span>'
                : `<label style="font-size:11.5px;display:inline-flex;align-items:center;gap:4px;cursor:pointer;">
                     <input type="checkbox" ${r.thuKemSacDien ? 'checked' : ''} onchange="onBatchCellChange(${r.id}, 'thuKemSacDien', this.checked)">
                     <span>+${(donGiaSacDefault / 1000)}k/th</span>
                   </label>`}
            </td>
            <td style="font-weight:700;color:var(--primary);white-space:nowrap;">${rowSum.toLocaleString('vi-VN')} đ</td>
            <td>${statusBadge}</td>
            <td><button type="button" class="btn btn-danger btn-sm" onclick="removeBatchRow(${r.id})">&times;</button></td>
          </tr>
        `;
      }).join('');

      updateBatchSummaryCounters(cardCounts);
    }

    function updateBatchSummaryCounters(precomputedCardCounts) {
      const cardCounts = precomputedCardCounts || {};
      if (!precomputedCardCounts) {
        BATCH_ROWS.forEach(r => {
          if (!r.selected || r.loaiDichVu === 'SAC_DIEN') return;
          const c = normCard(r.soTheXe);
          if (c) cardCounts[c] = (cardCounts[c] || 0) + 1;
        });
      }

      let sel = 0, receipts = 0, newVeh = 0, errs = 0, money = 0;
      const donGiaSacDefault = getDefaultPriceForType('SAC_DIEN');

      BATCH_ROWS.forEach(r => {
        if (!r.selected) return;
        sel++;
        const isCharging = r.loaiDichVu === 'SAC_DIEN';
        receipts += 1 + (!isCharging && r.thuKemSacDien ? 1 : 0);
        if (!r.isExistingVeh) newVeh++;
        const err = validateBatchRow(r, cardCounts);
        if (err) errs++;
        const sl = parseMonthQtyClient(r.soLuong, 1);
        money += Math.round(sl * Math.max(0, Number(r.donGia) || 0));
        if (!isCharging && r.thuKemSacDien) money += Math.round(sl * donGiaSacDefault);
      });

      document.getElementById('batchStatSelected').textContent = sel;
      document.getElementById('batchStatReceipts').textContent = receipts;
      document.getElementById('batchStatNewVeh').textContent = newVeh;
      document.getElementById('batchStatErrors').textContent = errs;
      document.getElementById('batchStatTotalMoney').textContent = money.toLocaleString('vi-VN') + ' đ';
    }

    function recalcSingleNewRowMonths(r) {
      const endIso = document.getElementById('batchNewEndDate').value || getDefaultNewVehicleEndDateIso();
      r.denNgayIso = endIso;
      const calc = calcNewVehicleMonthsClient(r.ngayDangKyVn, isoToVn(endIso));
      if (calc.valid) {
        r.soLuong = calc.months;
        r.monthCalcNote = calc.isHalfFirstMonth ? 'ĐK ≥16 (-0,5 th)' : 'ĐK <16 (đủ th)';
        r.monthCalcErr = '';
      } else {
        r.monthCalcNote = '';
        r.monthCalcErr = calc.reason || 'Thiếu Ngày ĐK';
      }
    }

    function onBatchCellChange(rowId, field, val) {
      const r = BATCH_ROWS.find(x => x.id === rowId);
      if (!r) return;

      if (field === 'selected') {
        r.selected = Boolean(val);
      } else if (field === 'thuKemSacDien') {
        r.thuKemSacDien = Boolean(val);
        if (r.thuKemSacDien) r.laXeDien = true;
      } else if (field === 'loaiDichVu') {
        r.loaiDichVu = val;
        if (val !== 'SAC_DIEN') r.phanLoaiXe = val;
        r.donGia = getDefaultPriceForType(val);
        if (!r.isExistingVeh && val !== 'SAC_DIEN') {
          r.soTheXe = '';
          autoAssignCardsInStaging(true);
          return;
        }
      } else if (field === 'soTheXe') {
        r.soTheXe = normCard(val);
        const hit = r.soTheXe ? (STATE.vehicles || []).find(v => v.trangThaiXe !== 'DA_HUY' && normCard(v.soTheXe) === r.soTheXe) : null;
        if (hit) {
          const svMatch = hit.mssv ? (STATE.students || []).find(s => s.mssv.toLowerCase() === hit.mssv.toLowerCase()) : null;
          r.isExistingVeh = true;
          r.lookupFailed = false;
          r.bienSoXe = hit.bienSoXe || 'KHÔNG';
          r.mssv = hit.mssv;
          r.hoTen = hit.hoTen || (svMatch ? svMatch.hoTen : '');
          r.phong = (svMatch && svMatch.phong ? svMatch.phong : '') || hit.phong || '';
          r.email = (svMatch ? svMatch.email : '') || lookupStudentEmailByMssv(hit.mssv);
          r.ngayDangKyVn = hit.ngayDangKy || r.ngayDangKyVn;
          if (r.loaiDichVu !== 'SAC_DIEN') {
            const cat = canonVehCat(hit.phanLoaiXe);
            r.loaiDichVu = cat;
            r.phanLoaiXe = cat;
            r.donGia = hit.mucPhiThang || getDefaultPriceForType(cat);
          }
          r.baseOldUntilVn = r.loaiDichVu === 'SAC_DIEN' ? hit.sacDenNgay : hit.thuDenNgay;
          if (r.rowMode === 'NEW') recalcSingleNewRowMonths(r);
        }
      } else if (field === 'bienSoXe') {
        r.bienSoXe = String(val || '').trim().toUpperCase();
        const uPlate = uniquePlateClient(r.bienSoXe);
        const hit = uPlate ? (STATE.vehicles || []).find(v => v.trangThaiXe !== 'DA_HUY' && uniquePlateClient(v.bienSoXe) === uPlate) : null;
        if (hit) {
          const svMatch = hit.mssv ? (STATE.students || []).find(s => s.mssv.toLowerCase() === hit.mssv.toLowerCase()) : null;
          r.isExistingVeh = true;
          r.lookupFailed = false;
          r.soTheXe = hit.soTheXe;
          r.mssv = hit.mssv;
          r.hoTen = hit.hoTen || (svMatch ? svMatch.hoTen : '');
          r.phong = (svMatch && svMatch.phong ? svMatch.phong : '') || hit.phong || '';
          r.email = (svMatch ? svMatch.email : '') || lookupStudentEmailByMssv(hit.mssv);
          r.ngayDangKyVn = hit.ngayDangKy || r.ngayDangKyVn;
          if (r.loaiDichVu !== 'SAC_DIEN') {
            const cat = canonVehCat(hit.phanLoaiXe);
            r.loaiDichVu = cat;
            r.phanLoaiXe = cat;
            r.donGia = hit.mucPhiThang || getDefaultPriceForType(cat);
          }
          r.baseOldUntilVn = r.loaiDichVu === 'SAC_DIEN' ? hit.sacDenNgay : hit.thuDenNgay;
          if (r.rowMode === 'NEW') recalcSingleNewRowMonths(r);
        }
      } else if (field === 'mssv') {
        r.mssv = String(val || '').trim();
        const { sv, vehicles } = lookupEntitiesByMssvOrToken(r.mssv);
        const svVeh = vehicles[0] || null;
        if (svVeh) {
          r.isExistingVeh = true;
          r.lookupFailed = false;
          r.soTheXe = svVeh.soTheXe;
          r.bienSoXe = svVeh.bienSoXe || 'KHÔNG';
          r.hoTen = svVeh.hoTen || (sv ? sv.hoTen : '');
          r.phong = (sv && sv.phong ? sv.phong : '') || svVeh.phong || '';
          r.email = (sv ? sv.email : '') || lookupStudentEmailByMssv(svVeh.mssv);
          r.ngayDangKyVn = svVeh.ngayDangKy || r.ngayDangKyVn;
          r.baseOldUntilVn = svVeh.thuDenNgay || '';
          if (r.loaiDichVu !== 'SAC_DIEN') {
            const cat = canonVehCat(svVeh.phanLoaiXe);
            r.loaiDichVu = cat;
            r.phanLoaiXe = cat;
            r.donGia = svVeh.mucPhiThang || getDefaultPriceForType(cat);
          }
          if (r.rowMode === 'NEW') recalcSingleNewRowMonths(r);
        } else if (sv) {
          r.isExistingVeh = false;
          r.lookupFailed = false;
          r.hoTen = sv.hoTen;
          r.phong = sv.phong;
          r.email = sv.email;
          if (!r.bienSoXe) r.bienSoXe = 'KHÔNG';
          const targetZone = getRoomCardCategory(sv.phong);
          if (r.loaiDichVu !== 'SAC_DIEN') {
            r.loaiDichVu = targetZone;
            r.phanLoaiXe = targetZone;
            r.donGia = getDefaultPriceForType(targetZone);
            r.soTheXe = '';
            autoAssignCardsInStaging(true);
            return;
          }
        }
      } else if (field === 'phong') {
        r.phong = String(val || '').trim();
        if (!r.isExistingVeh && ['XE_NOI_TRU_T', 'XE_NOI_TRU_S', 'XE_NOI_TRU_NAM', 'XE_NOI_TRU_NU'].includes(r.loaiDichVu) && normRoom(r.phong)) {
          const targetZone = getRoomCardCategory(r.phong);
          r.loaiDichVu = targetZone;
          r.phanLoaiXe = targetZone;
          r.soTheXe = '';
          autoAssignCardsInStaging(true);
          return;
        }
      } else if (field === 'ngayDangKyIso') {
        r.ngayDangKyVn = isoToVn(val);
        r.tuNgayIso = val;
        r.updateNgayDangKy = true;
        if (r.rowMode === 'NEW') {
          recalcSingleNewRowMonths(r);
        }
      } else if (field === 'soLuong') {
        r.soLuong = parseMonthQtyClient(val, 0.5);
        if (r.rowMode === 'NEW') {
          r.monthCalcNote = `${formatMonthsVnClient(r.soLuong)} tháng (Sửa tay)`;
          r.monthCalcErr = '';
        }
      } else if (field === 'donGia') {
        r.donGia = Math.max(0, Number(val) || 0);
      } else {
        r[field] = val;
      }

      renderBatchStagingTable();
    }

    function toggleAllBatchRows(checked) {
      BATCH_ROWS.forEach(r => { r.selected = Boolean(checked); });
      renderBatchStagingTable();
    }

    function removeBatchRow(rowId) {
      BATCH_ROWS = BATCH_ROWS.filter(r => r.id !== rowId);
      renderBatchStagingTable();
    }

    function clearBatchStaging() {
      BATCH_ROWS = [];
      renderBatchStagingTable();
    }

    async function submitBatchTransactions() {
      const selected = BATCH_ROWS.filter(r => r.selected);
      if (!selected.length) return showToast('Vui lòng chọn ít nhất 1 dòng trong bảng để lập phiếu thu hàng loạt.');

      const cardCounts = {};
      selected.forEach(r => {
        if (r.loaiDichVu === 'SAC_DIEN') return;
        const c = normCard(r.soTheXe);
        if (c) cardCounts[c] = (cardCounts[c] || 0) + 1;
      });

      for (let i = 0; i < selected.length; i++) {
        const r = selected[i];
        const targetDenVn = resolveBatchRowTargetDenVn(r);
        const fullMaxErr = checkMaxExpiryErrorClient(r.loaiDichVu, normCard(r.soTheXe), r.bienSoXe, r.mssv, targetDenVn);
        if (fullMaxErr) {
          return showToast(`Dòng "${r.soTheXe || r.mssv || ('#' + (i + 1))}": ${fullMaxErr}`);
        }
        const err = validateBatchRow(r, cardCounts);
        if (err) {
          return showToast(`Vui lòng kiểm tra lại dòng "${r.soTheXe || r.mssv || ('#' + (i + 1))}": ${err}`);
        }
      }

      const cfg = getBatchPeriodConfig();
      const isNewMode = BATCH_ACTIVE_SOURCE === 'NEW';
      const endVnNew = isoToVn(document.getElementById('batchNewEndDate').value || getDefaultNewVehicleEndDateIso());
      const advanceExistingExpiry = document.getElementById('batchAdvanceExistingExpiry')
        ? document.getElementById('batchAdvanceExistingExpiry').checked
        : true;
      const donGiaSacDefault = getDefaultPriceForType('SAC_DIEN');

      let totalReceipts = 0;
      let totalMoney = 0;
      selected.forEach(r => {
        const sl = parseMonthQtyClient(r.soLuong, 1);
        totalReceipts += 1 + (r.loaiDichVu !== 'SAC_DIEN' && r.thuKemSacDien ? 1 : 0);
        totalMoney += Math.round(sl * Math.max(0, Number(r.donGia) || 0)) +
          (r.loaiDichVu !== 'SAC_DIEN' && r.thuKemSacDien ? Math.round(sl * donGiaSacDefault) : 0);
      });

      const confirmDesc = isNewMode
        ? `Tạo ${totalReceipts} phiếu thu (Trạng thái: Chờ thanh toán) cho ${selected.length} xe mới — Tổng cộng: ${totalMoney.toLocaleString('vi-VN')} VNĐ? (Chỉ khi xác nhận Thanh toán ở mục Phiếu thu mới cập nhật hạn ${endVnNew} vào DataXe)`
        : `Tạo hàng loạt ${totalReceipts} phiếu thu (Trạng thái: Chờ thanh toán) cho ${selected.length} phương tiện — Tổng cộng: ${totalMoney.toLocaleString('vi-VN')} VNĐ? (Chỉ khi xác nhận Thanh toán mới cập nhật ngày hạn mới)`;

      const ok = await openConfirmModal(confirmDesc);
      if (!ok) return;

      const itemsPayload = selected.map(r => {
        const sl = parseMonthQtyClient(r.soLuong, 1);
        const slTxt = formatMonthsVnClient(sl);
        let tuVn = '';
        let denVn = resolveBatchRowTargetDenVn(r);
        let cheDo = 'NHIEU_THANG';
        let kyMoTa = '';

        if (r.rowMode === 'NEW') {
          tuVn = r.ngayDangKyVn || '';
          cheDo = sl > 1 ? 'NHIEU_THANG' : 'MOT_THANG';
          kyMoTa = `${r.loaiDichVu === 'SAC_DIEN' ? 'Sạc điện ' : ''}Xe mới: ${slTxt} tháng (ĐK ${tuVn} - Đến ${denVn})`;
        } else {
          // Chế độ 1 (Dán MSSV Excel) & Chế độ 2 (Xe hết hạn): Thu theo Đơn giá × Số tháng, lưu hạn mới dự kiến khi thanh toán
          tuVn = '';
          cheDo = cfg.cheDo === 'HOC_KY' ? 'HOC_KY' : (sl > 1 ? 'NHIEU_THANG' : 'MOT_THANG');
          kyMoTa = cfg.cheDo === 'HOC_KY' && cfg.hkTen
            ? `${r.loaiDichVu === 'SAC_DIEN' ? 'Sạc điện ' : ''}${cfg.hkTen} (${slTxt} tháng)`
            : `${r.loaiDichVu === 'SAC_DIEN' ? 'Sạc điện ' : ''}Thu ${slTxt} tháng (Đơn giá × Số tháng)`;
        }

        return {
          batchSource: r.rowMode || BATCH_ACTIVE_SOURCE,
          loaiDichVu: r.loaiDichVu,
          phanLoaiXe: r.phanLoaiXe || r.loaiDichVu,
          cheDoThu: cheDo,
          kyMoTa,
          tuNgay: tuVn,
          denNgay: denVn,
          ngayDangKy: r.ngayDangKyVn || '',
          updateNgayDangKy: Boolean(r.updateNgayDangKy),
          mssv: r.mssv,
          hoTen: r.hoTen,
          phong: r.phong,
          email: r.email,
          soTheXe: normCard(r.soTheXe),
          bienSoXe: r.bienSoXe || 'KHÔNG',
          soLuong: sl,
          donGia: r.donGia,
          laXeDien: Boolean(r.laXeDien || r.thuKemSacDien || r.loaiDichVu === 'SAC_DIEN'),
          thuKemSacDien: Boolean(r.loaiDichVu !== 'SAC_DIEN' && r.thuKemSacDien),
          soThangSac: sl,
          donGiaSac: donGiaSacDefault,
          sacTuNgay: tuVn,
          sacDenNgay: denVn
        };
      });

      const btn = document.getElementById('btnSubmitBatch');
      btn.disabled = true;
      try {
        const res = await apiCall('createBatchTransactions', {
          phuongThuc: document.getElementById('batchPhuongThuc').value,
          ghiChuChung: document.getElementById('batchGhiChuChung').value.trim(),
          advanceExistingExpiry,
          items: itemsPayload
        });
        showToast(res.message);
        if (res.ok) {
          STATE.transactions = res.transactions;
          STATE.vehicles = res.vehicles;
          STATE.students = res.students;
          BATCH_ROWS = [];
          rebuildDatalists();
          renderBatchStagingTable();
          renderTransactions();
          renderZoneCapacityStats();
          renderVehicles();
          renderStudents();
          renderReportStats();
        }
      } catch (err) {
        showToast('Lỗi lập hàng loạt: ' + (err.message || err));
      } finally {
        btn.disabled = false;
      }
    }

    /* ================= ĐỒNG BỘ TỰ ĐỘNG 1 CHIỀU DataSV (CỘT A MÃ NV = MSSV) -> DataSinhVien ================= */
    function renderDataSvSyncBanner() {
      const rep = STATE.syncReport;
      if (!rep) return;
      const sumEl = document.getElementById('uiSyncSummaryText');
      const badgeEl = document.getElementById('uiSyncMetaBadge');
      if (sumEl) {
        sumEl.textContent =
          `Nguồn DataSV hiện có ${rep.dataSvTotal} mã NV • Mới bổ sung: +${rep.addedCount} SV • Cập nhật đổi phòng: ${rep.updatedRoomCount} SV • Đã xóa khỏi DataSinhVien (giữ ở DataSV, không thêm lại): ${rep.skippedRemovedCount} SV.`;
      }
      if (badgeEl) {
        badgeEl.textContent = 'Đồng bộ lúc ' + (rep.lastSyncAt || 'vừa xong');
      }
    }

    async function runSyncDataSvNow(restoreDeleted = false, repairColumns = false) {
      const res = await apiCall('syncFromDataSV', { restoreDeleted, repairColumns });
      showToast(res.message);
      if (res.ok) {
        STATE.syncReport = res.syncReport;
        STATE.students = res.students || STATE.students;
        STATE.vehicles = res.vehicles || STATE.vehicles;
        STATE.dataSvPreview = res.dataSvPreview || [];
        rebuildDatalists();
        renderStudents();
        renderVehicles();
        renderDataSvSyncBanner();
        renderDataSvModalTable();
      }
    }

    async function confirmRestoreDeletedFromDataSV() {
      const ok = await openConfirmModal('Khôi phục lại vào DataSinhVien các sinh viên từng bị xóa nhưng vẫn còn từ hàng 4 DataSV?');
      if (!ok) return;
      await runSyncDataSvNow(true, true);
    }

    async function enableAutoSyncTrigger() {
      const res = await apiCall('installAutoSyncTrigger');
      showToast(res.message);
    }

    async function openDataSvModal() {
      $cls('dataSvModal').add('show');
      renderDataSvModalTable();
      if (!STATE.dataSvPreview || !STATE.dataSvPreview.length) {
        try {
          const res = await apiCall('getSyncSourcePreviews', { source: 'DATASV' });
          if (res.ok && Array.isArray(res.dataSvPreview)) {
            STATE.dataSvPreview = res.dataSvPreview;
            renderDataSvModalTable();
          }
        } catch (e) {}
      }
    }

    function renderDataSvModalTable() {
      const list = STATE.dataSvPreview || [];
      const lbl = document.getElementById('dataSvModalCountLabel');
      if (lbl) lbl.textContent = `Đọc từ hàng thứ 4 trở đi của sheet DataSV: ${list.length} sinh viên`;

      const tbody = document.getElementById('dataSvModalBody');
      if (!tbody) return;
      if (!list.length) {
        tbody.innerHTML = '<tr><td colspan="9" style="text-align:center;padding:18px;color:var(--muted);">Chưa có dữ liệu từ hàng thứ 4 trên sheet DataSV.</td></tr>';
        return;
      }

      tbody.innerHTML = list.map(r => {
        let badgeHtml = `<span class="badge badge-paid">Khớp (Phòng ${esc(r.targetPhong || '-')})</span>`;
        if (r.syncState === 'ROOM_DIFF') {
          badgeHtml = `<span class="badge badge-mode">Đổi phòng (${esc(r.targetPhong)} &rarr; ${esc(r.phong)})</span>`;
        } else if (r.syncState === 'NEW') {
          badgeHtml = '<span class="badge badge-service">SV mới &rarr; Sẽ bổ sung</span>';
        } else if (r.syncState === 'REMOVED_IN_TARGET') {
          badgeHtml = '<span class="badge badge-unpaid">Đã xóa ở DataSinhVien (Không thêm lại)</span>';
        }
        return `
          <tr>
            <td style="color:var(--muted);font-weight:700;">Hàng ${r.rowNum || ''}</td>
            <td><strong>${esc(r.mssv)}</strong></td>
            <td style="font-weight:600;">${esc(r.hoTen)}</td>
            <td><strong style="color:var(--primary);">${esc(r.phong || '-')}</strong></td>
            <td style="font-size:12px;">${esc(r.email || '-')}</td>
            <td>${esc(r.soDienThoai || '-')}</td>
            <td>${esc(r.khoa || '-')}</td>
            <td style="font-size:12px;color:var(--muted);">${esc(r.ghiChu || '-')}</td>
            <td>${badgeHtml}</td>
          </tr>
        `;
      }).join('');
    }

    /* ================= TAB PHÒNG: CẤU HÌNH CHỮ BẮT ĐẦU THẺ XE (T / S) THEO PHÒNG Ở ================= */
    function jumpToConfigRoom(phong) {
      switchTab('tabRooms');
      if (phong) {
        const ph = normRoom(phong);
        const hit = (STATE.rooms || []).find(r => normRoom(r.phong) === ph);
        document.getElementById('rmPhongInput').value = ph;
        document.getElementById('rmKyHieuSelect').value = hit ? hit.kyHieuThe : getRoomCardInfo(ph).letter;
        document.getElementById('rmGhiChuInput').value = hit ? (hit.ghiChu || '') : '';
        document.getElementById('rmPhongInput').focus();
      }
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }

    function renderRoomsTab() {
      const defSelect = document.getElementById('rmDefaultPrefix');
      if (defSelect) {
        defSelect.value = (STATE.settings && STATE.settings.PHONG_MAC_DINH_THE === 'S') ? 'S' : 'T';
      }

      // Đếm số SV và số xe theo từng phòng
      const svCountByRoom = {};
      const allStudentRooms = {};
      (STATE.students || []).forEach(s => {
        const ph = normRoom(s.phong);
        if (ph) {
          svCountByRoom[ph] = (svCountByRoom[ph] || 0) + 1;
          allStudentRooms[ph] = true;
        }
      });

      const vehCountByRoom = {};
      (STATE.vehicles || []).forEach(v => {
        if (v.trangThaiXe === 'DA_HUY' || v.trangThaiXe === 'NGUNG_GUI') return;
        const ph = normRoom(v.phong);
        if (ph) vehCountByRoom[ph] = (vehCountByRoom[ph] || 0) + 1;
      });

      const cfgMap = {};
      (STATE.rooms || []).forEach(r => { cfgMap[normRoom(r.phong)] = r; });

      const unconfiguredRooms = Object.keys(allStudentRooms).filter(ph => !cfgMap[ph]).sort((a, b) => a.localeCompare(b, 'vi'));
      const countT = (STATE.rooms || []).filter(r => r.kyHieuThe === 'T').length;
      const countS = (STATE.rooms || []).filter(r => r.kyHieuThe === 'S').length;

      const statsEl = document.getElementById('roomStatsGrid');
      if (statsEl) {
        statsEl.innerHTML = `
          <div class="zone-card" style="border-left:4px solid var(--primary);">
            <div class="zone-card-title"><span>TỔNG PHÒNG ĐÃ CẤU HÌNH</span></div>
            <div class="zone-card-num">${(STATE.rooms || []).length} phòng</div>
            <div class="zone-card-sub">Tự động gán chữ thẻ xe theo phòng</div>
          </div>
          <div class="zone-card" style="border-left:4px solid #1d4ed8;">
            <div class="zone-card-title"><span>PHÒNG CÀI CHỮ T (BÃI TRƯỚC)</span><span class="badge badge-nam">T001–T399</span></div>
            <div class="zone-card-num">${countT} phòng</div>
            <div class="zone-card-sub">VD: A202 &rarr; Chữ T</div>
          </div>
          <div class="zone-card" style="border-left:4px solid #be185d;">
            <div class="zone-card-title"><span>PHÒNG CÀI CHỮ S (BÃI SAU)</span><span class="badge badge-nu">S001–S999</span></div>
            <div class="zone-card-num" style="color:#9d174d;">${countS} phòng</div>
            <div class="zone-card-sub">VD: A002 &rarr; Chữ S</div>
          </div>
          <div class="zone-card" style="border-left:4px solid ${unconfiguredRooms.length ? 'var(--warning)' : 'var(--success)'};">
            <div class="zone-card-title"><span>PHÒNG CÓ SV CHƯA CÀI ĐẶT</span></div>
            <div class="zone-card-num" style="color:${unconfiguredRooms.length ? 'var(--warning)' : 'var(--success)'};">${unconfiguredRooms.length} phòng</div>
            <div class="zone-card-sub">${unconfiguredRooms.length ? 'Bấm "Lấy danh sách phòng từ DataSinhVien" để nạp' : '100% phòng có SV đã được cài chữ thẻ'}</div>
          </div>
        `;
      }

      const q = (document.getElementById('filterRoomSearch') ? document.getElementById('filterRoomSearch').value : '').trim().toLowerCase();
      const letterFilter = document.getElementById('filterRoomLetter') ? document.getElementById('filterRoomLetter').value : 'ALL';

      let rowsToRender = [];
      if (letterFilter === 'UNCONFIGURED') {
        rowsToRender = unconfiguredRooms.map(ph => ({
          phong: ph,
          kyHieuThe: (STATE.settings && STATE.settings.PHONG_MAC_DINH_THE === 'S') ? 'S' : 'T',
          ghiChu: '(Chưa lưu cấu hình riêng)',
          capNhatCuoi: '-',
          isUnconfigured: true
        }));
      } else {
        rowsToRender = (STATE.rooms || []).slice();
        if (letterFilter === 'T' || letterFilter === 'S') {
          rowsToRender = rowsToRender.filter(r => r.kyHieuThe === letterFilter);
        }
      }

      if (q) {
        rowsToRender = rowsToRender.filter(r => [r.phong, r.kyHieuThe, r.ghiChu].join(' ').toLowerCase().includes(q));
      }

      const tbody = document.getElementById('roomsTableBody');
      if (!tbody) return;
      if (!rowsToRender.length) {
        tbody.innerHTML = '<tr><td colspan="9" style="text-align:center;padding:20px;color:var(--muted);">Không có phòng nào khớp bộ lọc.</td></tr>';
        return;
      }

      const canDelete = STATE.user && ['admin', 'ke_toan'].includes(STATE.user.vaiTro);

      tbody.innerHTML = rowsToRender.map(r => {
        const ph = normRoom(r.phong);
        const isS = r.kyHieuThe === 'S';
        const nextLetter = isS ? 'T' : 'S';
        return `
          <tr>
            <td><input type="checkbox" class="room-chk" value="${esc(ph)}"></td>
            <td><strong style="font-size:14px;color:var(--primary);">${esc(ph)}</strong></td>
            <td>
              <span class="badge ${isS ? 'badge-nu' : 'badge-nam'}" style="font-size:12px;">
                Chữ ${esc(r.kyHieuThe)} — ${isS ? 'Bãi sau (S001–S999)' : 'Bãi trước (T001–T399)'}
              </span>
              ${r.isUnconfigured ? '<span class="badge badge-mode" style="margin-left:4px;">Mặc định</span>' : ''}
            </td>
            <td>
              <button type="button" class="btn btn-outline btn-sm" onclick="quickFlipRoomPrefix('${esc(ph)}', '${nextLetter}', '${esc(r.isUnconfigured ? '' : (r.ghiChu || ''))}')">
                Đổi sang chữ <strong>${nextLetter}</strong>
              </button>
            </td>
            <td><strong>${svCountByRoom[ph] || 0}</strong> SV</td>
            <td><strong>${vehCountByRoom[ph] || 0}</strong> xe</td>
            <td style="font-size:12px;color:var(--muted);">${esc(r.ghiChu || '-')}</td>
            <td style="font-size:11.5px;color:var(--muted);">${esc(r.capNhatCuoi || '-')}</td>
            <td style="white-space:nowrap;">
              <button type="button" class="btn btn-outline btn-sm" onclick="fillRoomConfigForm('${esc(ph)}')">Sửa</button>
              ${(!r.isUnconfigured && canDelete) ? `<button type="button" class="btn btn-danger btn-sm" onclick="removeRoomConfig('${esc(ph)}')">Xóa</button>` : ''}
            </td>
          </tr>
        `;
      }).join('');
    }

    function fillRoomConfigForm(phong) {
      const ph = normRoom(phong);
      const hit = (STATE.rooms || []).find(r => normRoom(r.phong) === ph);
      document.getElementById('rmPhongInput').value = ph;
      document.getElementById('rmKyHieuSelect').value = hit ? hit.kyHieuThe : getRoomCardInfo(ph).letter;
      document.getElementById('rmGhiChuInput').value = hit ? (hit.ghiChu || '') : '';
      document.getElementById('rmPhongInput').focus();
    }

    function clearRoomConfigForm() {
      document.getElementById('rmPhongInput').value = '';
      document.getElementById('rmGhiChuInput').value = '';
    }

    async function saveSingleRoomConfig() {
      const phong = normRoom(document.getElementById('rmPhongInput').value);
      if (!phong) return showToast('Vui lòng nhập Mã phòng (VD: A002, A202).');
      const kyHieuThe = document.getElementById('rmKyHieuSelect').value;
      const ghiChu = document.getElementById('rmGhiChuInput').value.trim();

      const res = await apiCall('saveRoomConfig', { phong, kyHieuThe, ghiChu });
      showToast(res.message);
      if (res.ok) {
        STATE.rooms = res.rooms;
        clearRoomConfigForm();
        rebuildDatalists();
        renderRoomsTab();
        renderStudents();
      }
    }

    async function quickFlipRoomPrefix(phong, nextLetter, ghiChu) {
      const res = await apiCall('saveRoomConfig', { phong, kyHieuThe: nextLetter, ghiChu });
      showToast(res.message);
      if (res.ok) {
        STATE.rooms = res.rooms;
        rebuildDatalists();
        renderRoomsTab();
        renderStudents();
      }
    }

    async function removeRoomConfig(phong) {
      const ok = await openConfirmModal('Xóa cấu hình riêng của phòng ' + phong + '?');
      if (!ok) return;
      const res = await apiCall('deleteRoomConfig', { phong });
      showToast(res.message);
      if (res.ok) {
        STATE.rooms = res.rooms;
        rebuildDatalists();
        renderRoomsTab();
        renderStudents();
      }
    }

    function toggleAllRoomCheckboxes(checked) {
      document.querySelectorAll('.room-chk').forEach(cb => { cb.checked = Boolean(checked); });
    }

    async function bulkSetSelectedRoomsPrefix(letter) {
      const phongs = Array.from(document.querySelectorAll('.room-chk:checked')).map(cb => cb.value);
      if (!phongs.length) return showToast('Vui lòng tích chọn các phòng trong bảng trước khi gán chữ ' + letter + '.');
      const items = phongs.map(ph => ({ phong: ph, kyHieuThe: letter }));
      const res = await apiCall('saveBatchRoomConfigs', { items });
      showToast(res.message);
      if (res.ok) {
        STATE.rooms = res.rooms;
        rebuildDatalists();
        renderRoomsTab();
        renderStudents();
      }
    }

    async function syncRoomsFromStudents() {
      const defPrefix = document.getElementById('rmDefaultPrefix').value;
      const res = await apiCall('saveBatchRoomConfigs', { items: [], syncFromStudents: true, defaultPrefix: defPrefix });
      showToast(res.message);
      if (res.ok) {
        STATE.rooms = res.rooms;
        if (res.settings) STATE.settings = res.settings;
        rebuildDatalists();
        renderRoomsTab();
        renderStudents();
      }
    }

    async function saveDefaultRoomPrefix() {
      const defPrefix = document.getElementById('rmDefaultPrefix').value;
      const res = await apiCall('saveBatchRoomConfigs', { items: [], defaultPrefix: defPrefix });
      showToast('Đã lưu chữ mặc định "' + defPrefix + '" cho các phòng mới chưa cài đặt.');
      if (res.ok && res.settings) {
        STATE.settings = res.settings;
        renderRoomsTab();
        renderStudents();
      }
    }

    function toggleRoomExcelBox() {
      $cls('roomExcelPasteBox').toggle('hidden');
    }

    function fillSampleRoomExcel() {
      document.getElementById('roomExcelTextarea').value = [
        'A002\tS\tTầng trệt khu A - Bãi sau chữ S',
        'A003\tS\tTầng trệt khu A - Bãi sau chữ S',
        'A202\tT\tTầng 2 khu A - Bãi trước chữ T',
        'A203\tT\tTầng 2 khu A - Bãi trước chữ T'
      ].join('\n');
    }

    async function submitRoomExcelPaste() {
      const raw = document.getElementById('roomExcelTextarea').value.trim();
      if (!raw) return showToast('Vui lòng dán danh sách Phòng và Chữ thẻ (T hoặc S).');
      const lines = raw.split(/\r?\n/).map(l => l.trim()).filter(Boolean);
      const items = [];
      lines.forEach((line, idx) => {
        const cols = line.includes('\t') ? line.split('\t') : line.split(/[,;|]/);
        const ph = normRoom(cols[0]);
        const khRaw = String(cols[1] || '').trim().toUpperCase();
        if (idx === 0 && (ph === 'PHONG' || ph === 'PHÒNG' || ph === 'MAPHONG')) return;
        if (!ph) return;
        const kh = khRaw.startsWith('S') ? 'S' : 'T';
        items.push({ phong: ph, kyHieuThe: kh, ghiChu: String(cols[2] || '').trim() });
      });
      if (!items.length) return showToast('Không đọc được dòng cấu hình phòng hợp lệ nào.');
      const res = await apiCall('saveBatchRoomConfigs', { items });
      showToast(res.message);
      if (res.ok) {
        STATE.rooms = res.rooms;
        document.getElementById('roomExcelTextarea').value = '';
        $cls('roomExcelPasteBox').add('hidden');
        rebuildDatalists();
        renderRoomsTab();
        renderStudents();
      }
    }

    function isDirectGasExecUrl(u) {
      const s = String(u || '').trim();
      if (!s || s === '__FORCE_DEMO__' || /DÁN_LINK|THAY_URL|PASTE_YOUR/i.test(s)) return false;
      return isDirectGasUrlBroad(s);
    }

    let _RUNTIME_SERVER_GAS_URL = '';
    let _RUNTIME_CONFIG_PROBED = false;
    let _ADMIN_SESSION_OVERRIDE_URL = '';

    function normalizeGasPublicEndpoint(u) {
      return String(u || '').trim().split('?')[0]
        .replace(/^https:\/\/script\.google\.com\/a\/macros\/[^/]+\/s\//i, 'https://script.google.com/macros/s/')
        .replace(/^https:\/\/script\.google\.com\/a\/[^/]+\/macros\/s\//i, 'https://script.google.com/macros/s/');
    }

    function getGlobalDeployedGasApiUrl() {
      if (window.KTX_CONFIG && isDirectGasExecUrl(window.KTX_CONFIG.GAS_API_URL)) {
        return normalizeGasPublicEndpoint(window.KTX_CONFIG.GAS_API_URL);
      }
      if (isDirectGasExecUrl(_RUNTIME_SERVER_GAS_URL)) {
        return _RUNTIME_SERVER_GAS_URL.split('?')[0];
      }
      if (typeof DEFAULT_GAS_API_URL !== 'undefined' && isDirectGasExecUrl(DEFAULT_GAS_API_URL)) {
        return String(DEFAULT_GAS_API_URL).trim().split('?')[0];
      }
      return '';
    }

    function getBrowserLocalGasApiUrl() {
      try {
        const s1 = (localStorage.getItem(ADMIN_GAS_URL_KEY) || '').trim();
        if (isDirectGasExecUrl(s1)) return s1.split('?')[0];
        const s2 = (localStorage.getItem('KTX_HCMUE_FEE_GAS_API_URL_V5') || '').trim();
        if (isDirectGasExecUrl(s2)) return s2.split('?')[0];
      } catch (e) {}
      return '';
    }

    function getEffectiveGasApiUrl() {
      if (isDirectGasExecUrl(_ADMIN_SESSION_OVERRIDE_URL)) {
        return _ADMIN_SESSION_OVERRIDE_URL.split('?')[0];
      }
      const globalUrl = getGlobalDeployedGasApiUrl();
      if (globalUrl) return globalUrl;
      return getBrowserLocalGasApiUrl();
    }

    async function ensureGlobalGasConfigLoaded() {
      if (_RUNTIME_CONFIG_PROBED || getGlobalDeployedGasApiUrl() || isGasEnv()) return;
      _RUNTIME_CONFIG_PROBED = true;
      if (!isSameOriginGatewayEnv()) return;
      try {
        const resp = await fetch(window.location.origin + '/api-config.json?t=' + Date.now(), { cache: 'no-store' });
        if (resp && resp.ok) {
          const data = await resp.json();
          if (data && isDirectGasExecUrl(data.gasApiUrl)) {
            _RUNTIME_SERVER_GAS_URL = String(data.gasApiUrl).trim().split('?')[0];
            if (!window.KTX_CONFIG) window.KTX_CONFIG = {};
            window.KTX_CONFIG.GAS_API_URL = _RUNTIME_SERVER_GAS_URL;
            window.KTX_CONFIG.SOURCE = data.source || 'CLOUDFLARE_ENV';
          }
        }
      } catch (e) {}
    }

    function updateAdminApiCardUi() {
      const card = document.getElementById('adminBackendApiCard');
      if (!card) return;
      const isAdmin = STATE.user && STATE.user.vaiTro === 'admin';
      card.classList.toggle('hidden', !isAdmin);
      if (!isAdmin) return;
      const globalUrl = getGlobalDeployedGasApiUrl();
      const curUrl = getEffectiveGasApiUrl();
      const inp = document.getElementById('inpAdminGasExecUrl');
      if (inp && !inp.value) inp.value = curUrl;
      const badge = document.getElementById('uiAdminApiBadge');
      if (badge) {
        if (isGasEnv()) {
          badge.className = 'badge badge-paid';
          badge.textContent = '🟢 Chạy trực tiếp trên Google Apps Script';
        } else if (globalUrl) {
          badge.className = 'badge badge-paid';
          const src = (window.KTX_CONFIG && window.KTX_CONFIG.SOURCE === 'CLOUDFLARE_ENV') ? 'Biến GAS_API_URL Cloudflare' : 'Tệp cấu hình Web';
          badge.textContent = '🟢 Đã lưu cố định toàn Web (' + src + ' • Mọi trình duyệt tự kết nối)';
        } else if (curUrl) {
          badge.className = 'badge badge-unpaid';
          badge.textContent = '🟡 Mới lưu tạm trên trình duyệt này (Hãy gắn GAS_API_URL trên Cloudflare hoặc tải config.js lên GitHub!)';
        } else {
          badge.className = 'badge badge-unpaid';
          badge.textContent = '🟠 Chưa gắn link /exec';
        }
      }
    }

    function isDirectGasUrlBroad(u) {
      const s = String(u || '').trim();
      if (!s || s === '__FORCE_DEMO__' || /DÁN_LINK|THAY_URL|PASTE_YOUR/i.test(s)) return false;
      return /^https:\/\/script\.google\.com\/(?:a\/macros\/[^/]+\/|a\/[^/]+\/macros\/|macros\/)s\/[A-Za-z0-9_-]{15,}\/(?:exec|dev)(?:\?.*)?$/i.test(s);
    }

    function persistGasUrlLocally(cleanUrl) {
      _ADMIN_SESSION_OVERRIDE_URL = cleanUrl;
      try {
        localStorage.setItem(ADMIN_GAS_URL_KEY, cleanUrl);
        localStorage.setItem('KTX_HCMUE_FEE_GAS_API_URL_V5', cleanUrl);
      } catch (e) {}
    }

    function adminDownloadConfigJs() {
      const inp = document.getElementById('inpAdminGasExecUrl');
      const targetUrl = ((inp && inp.value.trim()) || getEffectiveGasApiUrl()).split('?')[0];
      if (!isDirectGasUrlBroad(targetUrl)) {
        return showToast('Hãy dán link Web App (/exec) hợp lệ vào ô bên trên trước khi tải config.js.');
      }
      const br = getSavedLoginBranding();
      const cfgText = `/* Cấu hình cố định URL Google Apps Script & Tiêu đề trang đăng nhập cho toàn bộ trình duyệt */\nwindow.KTX_CONFIG = {\n  GAS_API_URL: ${JSON.stringify(targetUrl)},\n  LOGIN_TITLE: ${JSON.stringify(br.title)},\n  LOGIN_SUBTITLE: ${JSON.stringify(br.subtitle)},\n  SOURCE: 'CONFIG_JS'\n};\n`;
      const blob = new Blob([cfgText], { type: 'application/javascript;charset=utf-8' });
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = 'config.js';
      a.click();
      showToast('Đã tải tệp config.js! Hãy tải đè tệp config.js này lên GitHub để cố định vĩnh viễn cho mọi máy.');
    }

    async function adminSaveAndTestGasUrl() {
      if (!STATE.user || STATE.user.vaiTro !== 'admin') return;
      const inp = document.getElementById('inpAdminGasExecUrl');
      const msg = document.getElementById('uiAdminApiLatencyMsg');
      const btn = document.getElementById('btnAdminSaveGasUrl');
      const raw = (inp ? inp.value : '').trim().split('?')[0];
      if (!isDirectGasUrlBroad(raw)) {
        showToast('Đường dẫn không hợp lệ. Hãy dán đúng link Web App kết thúc bằng /exec');
        if (msg) { msg.style.color = 'var(--danger)'; msg.textContent = 'URL phải có dạng https://script.google.com/macros/s/.../exec'; }
        return;
      }
      if (btn) btn.disabled = true;
      const t0 = Date.now();
      if (msg) { msg.style.color = 'var(--primary)'; msg.textContent = '⚡ Đang kết nối và đồng bộ dữ liệu Google Sheets...'; }
      try {
        persistGasUrlLocally(raw);
        updateAdminApiCardUi();

        // Nếu đang ở phiên cấu hình lần đầu (BOOTSTRAP_ADMIN_LOCAL), tự động đăng nhập thật luôn bằng mật khẩu vừa nhập mà KHÔNG bắt đăng xuất!
        if (STATE.token === 'BOOTSTRAP_ADMIN_LOCAL' && _LAST_LOGIN_CREDS && _LAST_LOGIN_CREDS.email && _LAST_LOGIN_CREDS.password) {
          const authRes = await apiCall('loginPassword', _LAST_LOGIN_CREDS);
          const ms = Date.now() - t0;
          if (authRes && authRes.ok) {
            STATE.token = authRes.token;
            safeStorageSet(TOKEN_KEY, authRes.token);
            if (authRes.initialData && authRes.initialData.ok) {
              applyInitialDataPayload(authRes.initialData, true);
            } else {
              await refreshAllData(true);
            }
            switchTab('tabCollect');
            showToast(`✅ Đã kết nối & tải dữ liệu Google Sheets thành công (${ms} ms)! Hãy tải tệp config.js đẩy lên GitHub để lưu vĩnh viễn cho mọi máy.`);
            return;
          } else {
            if (msg) {
              msg.style.color = 'var(--warning)';
              msg.textContent = 'Đã lưu URL API trên trình duyệt này, nhưng mật khẩu vừa nhập chưa khớp sheet Users: ' + ((authRes && authRes.message) || '');
            }
            showToast('Đã lưu URL API! Vui lòng đăng nhập lại đúng mật khẩu trong sheet Users.');
            setTimeout(() => logout(true), 1200);
            return;
          }
        }

        const pingRes = await apiCall('ping', {});
        const ms = Date.now() - t0;
        if (pingRes && pingRes.ok) {
          if (msg) {
            msg.style.color = 'var(--success)';
            msg.textContent = `✅ Đã lưu trên trình duyệt này (${pingRes.version || 'OK'} • ${ms} ms). Muốn lưu vĩnh viễn cho mọi máy/trình duyệt khác, hãy bấm "📥 Tải config.js" rồi đẩy đè lên GitHub!`;
          }
          showToast(`Đã lưu & kết nối API thành công (${ms} ms)!`);
          if (STATE.token === 'BOOTSTRAP_ADMIN_LOCAL') {
            setTimeout(() => logout(true), 1000);
          } else {
            await refreshAllData(true);
          }
        } else {
          throw new Error((pingRes && pingRes.message) || 'Phản hồi chưa hợp lệ.');
        }
      } catch (err) {
        if (msg) { msg.style.color = 'var(--danger)'; msg.textContent = '❌ Lỗi kết nối: ' + (err.message || err); }
      } finally {
        if (btn) btn.disabled = false;
      }
    }

    function adminDownloadEmbeddedAppJs() {
      if (!STATE.user || STATE.user.vaiTro !== 'admin') return;
      const inp = document.getElementById('inpAdminGasExecUrl');
      const targetUrl = ((inp && inp.value.trim()) || getEffectiveGasApiUrl()).split('?')[0];
      if (!isDirectGasUrlBroad(targetUrl)) {
        return showToast('Hãy dán link Web App (/exec) hợp lệ vào ô bên trên trước khi xuất tệp app.js.');
      }
      if (typeof window.__EXPORT_SELF_APP_JS__ === 'function') {
        window.__EXPORT_SELF_APP_JS__(targetUrl);
      } else {
        copyTextValue(`const DEFAULT_GAS_API_URL = '${targetUrl}';`, 'Dòng cấu hình DEFAULT_GAS_API_URL');
      }
    }

    function renderSecurityCenterPanel() {
      const tb = document.getElementById('tbSecurityAuditLogs');
      if (!tb) return;
      const logs = STATE.securityAuditLogs || [];
      if (!logs.length) {
        tb.innerHTML = '<tr><td colspan="5" style="text-align:center;color:var(--muted);">Chưa ghi nhận sự kiện an ninh nào.</td></tr>';
        return;
      }
      tb.innerHTML = logs.map(r => {
        const isWarn = /FAIL|LOCK|BLOCK|REJECT|DESTROY|ROTATE/i.test(r.suKien || '');
        const badgeStyle = isWarn
          ? 'background:#fee2e2;color:#991b1b;padding:2px 7px;border-radius:6px;font-weight:700;font-size:11px;'
          : 'background:#dcfce7;color:#166534;padding:2px 7px;border-radius:6px;font-weight:600;font-size:11px;';
        return `<tr>
          <td style="white-space:nowrap;font-size:12px;">${esc(r.thoiGian)}</td>
          <td><span style="${badgeStyle}">${esc(r.suKien)}</span></td>
          <td style="font-size:12px;">${esc(r.taiKhoan || '-')}</td>
          <td style="font-size:12px;font-family:monospace;">${esc(r.diaChiIp || '-')}</td>
          <td style="font-size:12px;">${esc(r.chiTiet)}</td>
        </tr>`;
      }).join('');
    }

    function safeExternalHttpsUrl(u) {
      const s = String(u || '').trim();
      if (/^https:\/\/[a-zA-Z0-9.-]+(\/[^\s"<>`]*)?$/i.test(s)) return s;
      return '';
    }

    function esc(s) {
      return String(s ?? '').replace(/[&<>"'`]/g, c => ({
        '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;', '`': '&#96;'
      }[c]));
    }
