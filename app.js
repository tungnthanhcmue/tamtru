// =========================================================================
    // CẤU HÌNH KẾT NỐI SERVERLESS GOOGLE APPS SCRIPT & BẢO MẬT
    // =========================================================================
    const DEFAULT_GAS_EXEC_URL = 'https://script.google.com/macros/s/AKfycbyjOiDuKgZujQa2GaeKu4erGsxk0FriGNibACBQbMaSUO1VzAsOKBa9qGbVLyEEXe3b/exec';

    function safeGetStorage(key) {
      try {
        const sVal = window.sessionStorage.getItem(key);
        if (sVal) return sVal;
      } catch (e) {}
      try { return window.localStorage.getItem(key) || ''; } catch (e) { return ''; }
    }
    function safeSetStorage(key, val, persist30Days = true) {
      if (persist30Days) {
        try { window.localStorage.setItem(key, val); } catch (e) {}
        try { window.sessionStorage.removeItem(key); } catch (e) {}
      } else {
        try { window.sessionStorage.setItem(key, val); } catch (e) {}
        try { window.localStorage.removeItem(key); } catch (e) {}
      }
    }
    function safeRemoveStorage(key) {
      try { window.localStorage.removeItem(key); } catch (e) {}
      try { window.sessionStorage.removeItem(key); } catch (e) {}
    }

    const STATE = {
      token: safeGetStorage('ktx_ct01_token'),
      gasUrl: safeGetStorage('ktx_ct01_gas_url') || DEFAULT_GAS_EXEC_URL,
      isPreviewDemo: false,
      user: null,
      config: {},
      students: [],
      roomList: [],
      rooms: [],
      batches: [],
      registrations: [],
      users: [],
      selectedStudentIds: new Set(),
      selectedRoomNames: new Set(),
      pastedMatchedMssv: [],
      batchExcelRows: [],
      activeSignReg: null,
      signModalMode: 'STUDENT',
      activeSigTab: 'DRAW',
      finalSignatureDataUrl: '',
      uploadedImageObj: null,
      bqlUploadedImgObj: null,
      pendingBqlSigBase64: '',
      clearBqlSigFlag: false,
      otpChallengeId: '',
      otpIdentifier: '',
      otpTimerId: null,
      otpResendTimerId: null,
      otpRemainSec: 0,
      otpResendSec: 0,
      studentSubView: 'CT01',
      stuResChoice: 'DA_CO',
      stuResImageBase64: '',
      studentResidenceReport: null,
      adminResidenceItems: [],
      residenceFolderUrl: '',
      allRegistrations: [],
      headChanges: [],
      logs: [],
      securityStatus: null,
      _loaded: {},
      _cacheTs: {},
      _inflight: {},
      _prewarmTimer: null
    };

    const CACHE_TTL_MS = 180000; // Dữ liệu trên RAM giữ tươi 3 phút, chuyển tab 0ms tức thì & tự làm mới ngầm

    function markCacheFresh(key) {
      STATE._loaded[key] = true;
      STATE._cacheTs[key] = Date.now();
    }

    function invalidateCache(...keys) {
      keys.forEach(k => { STATE._cacheTs[k] = 0; });
    }

    function resetAllClientCaches() {
      STATE._loaded = {};
      STATE._cacheTs = {};
      STATE._inflight = {};
      if (STATE._prewarmTimer) {
        clearTimeout(STATE._prewarmTimer);
        STATE._prewarmTimer = null;
      }
    }

    function isCacheFresh(key) {
      return Boolean(STATE._loaded[key] && STATE._cacheTs[key] && (Date.now() - STATE._cacheTs[key] < CACHE_TTL_MS));
    }

    const STATUS_META = {
      CHO_KY: { label: 'Chờ sinh viên ký', cls: 'bg-slate-100 text-slate-700 border border-slate-200' },
      DA_GUI: { label: 'Đã gửi • Chờ duyệt', cls: 'bg-blue-50 text-blue-800 border border-blue-200' },
      THU_HOI: { label: 'SV đã thu hồi', cls: 'bg-amber-50 text-amber-800 border border-amber-200' },
      YEU_CAU_BO_SUNG: { label: 'Trả hồ sơ • Làm lại', cls: 'bg-rose-50 text-rose-700 border border-rose-200' },
      DU_HO_SO: { label: 'Đủ hồ sơ', cls: 'bg-emerald-50 text-emerald-800 border border-emerald-200' }
    };

    function refreshIcons() {
      try { if (window.lucide && window.lucide.createIcons) window.lucide.createIcons(); } catch (e) {}
    }

    // =========================================================================
    // HỘP THOẠI CUSTOM MODAL (THAY THẾ HOÀN TOÀN ALERT / CONFIRM / PROMPT)
    // =========================================================================
    let _uiDialogResolver = null;
    let _uiDialogMode = 'CONFIRM';

    function uiConfirm(message, title = 'Xác nhận thao tác', okText = 'Xác nhận', isDanger = false) {
      return new Promise(resolve => {
        _uiDialogResolver = resolve;
        _uiDialogMode = 'CONFIRM';
        document.getElementById('uiDialogTitle').textContent = title;
        document.getElementById('uiDialogMessage').textContent = message;
        document.getElementById('uiDialogInputWrap').classList.add('hidden');
        document.getElementById('uiDialogHeader').className = isDanger
          ? 'px-5 py-4 bg-rose-700 text-white flex items-center justify-between'
          : 'px-5 py-4 bg-slate-900 text-white flex items-center justify-between';
        const okBtn = document.getElementById('uiDialogOkBtn');
        okBtn.textContent = okText;
        okBtn.className = isDanger
          ? 'px-4 py-2 text-xs font-bold bg-rose-600 hover:bg-rose-700 text-white rounded-xl transition shadow-sm'
          : 'px-4 py-2 text-xs font-bold bg-blue-700 hover:bg-blue-800 text-white rounded-xl transition shadow-sm';
        document.getElementById('uiDialogModal').classList.remove('hidden');
      });
    }

    function uiPrompt(message, defaultValue = '', title = 'Nhập thông tin', placeholder = '') {
      return new Promise(resolve => {
        _uiDialogResolver = resolve;
        _uiDialogMode = 'PROMPT';
        document.getElementById('uiDialogTitle').textContent = title;
        document.getElementById('uiDialogMessage').textContent = message;
        const wrap = document.getElementById('uiDialogInputWrap');
        const inp = document.getElementById('uiDialogInput');
        wrap.classList.remove('hidden');
        inp.value = defaultValue || '';
        inp.placeholder = placeholder || '';
        document.getElementById('uiDialogHeader').className = 'px-5 py-4 bg-slate-900 text-white flex items-center justify-between';
        const okBtn = document.getElementById('uiDialogOkBtn');
        okBtn.textContent = 'Tiếp tục';
        okBtn.className = 'px-4 py-2 text-xs font-bold bg-blue-700 hover:bg-blue-800 text-white rounded-xl transition shadow-sm';
        document.getElementById('uiDialogModal').classList.remove('hidden');
        setTimeout(() => inp.focus(), 60);
      });
    }

    function confirmUiDialog() {
      const val = _uiDialogMode === 'PROMPT'
        ? document.getElementById('uiDialogInput').value
        : true;
      resolveUiDialog(val);
    }

    function resolveUiDialog(result) {
      document.getElementById('uiDialogModal').classList.add('hidden');
      const fn = _uiDialogResolver;
      _uiDialogResolver = null;
      if (fn) fn(_uiDialogMode === 'CONFIRM' ? Boolean(result) : result);
    }

    // =========================================================================
    // IN-MEMORY PREVIEW ENGINE (CHỈ BẬT TRONG MÔI TRƯỜNG XEM TRƯỚC ĐỘC LẬP)
    // =========================================================================
    const DEMO_DB = {
      otpCode: '268945',
      securityHardened: true,
      keyVersion: '2',
      autoSync: true,
      config: {
        APP_TITLE: 'QUẢN LÝ HỒ SƠ ĐĂNG KÝ TẠM TRÚ',
        TEN_DON_VI: 'Ký túc xá Trường Đại học Sư phạm Thành phố Hồ Chí Minh',
        LOGIN_SUBTITLE: 'Mẫu CT01 mới (Thông tư 116/2026/TT-BCA)',
        LOGIN_HINT: 'Sinh viên đăng nhập bảo mật bằng Mã xác thực OTP gửi qua Email sinh viên đã đăng ký.',
        HEADER_TITLE: 'Quản lý Hồ sơ Đăng ký Tạm trú',
        CO_QUAN_CONG_AN: 'Công An Phường Hòa Bình – Thành phố Hồ Chí Minh',
        NOI_DUNG_DE_NGHI: 'Đăng ký tạm trú tại phòng {{PHONG}} Ký túc xá Trường Đại học Sư Phạm Thành phố Hồ Chí Minh, Số 351A Lạc Long Quân, Khu phố 1, Phường Hòa Bình, TP. Hồ Chí Minh',
        DIA_DANH: 'TP. Hồ Chí Minh',
        ALLOW_STUDENT_EDIT_CONTACT: 'TRUE',
        WEB_APP_URL: 'https://tamtru.ktxhcmue.com',
        EMAIL_RES_REQUEST_SUBJECT: '[KTX ĐH Sư phạm TP.HCM] Đề nghị cập nhật thông tin Tình hình tạm trú trực tuyến',
        EMAIL_RES_REMIND_SUBJECT: '[KTX ĐH Sư phạm TP.HCM] Nhắc nhở cập nhật Tình hình tạm trú tại Ký túc xá',
        GEMINI_API_KEY: '',
        EMAIL_SENDER_NAME: 'TỔ QLSV KÝ TÚC XÁ',
        EMAIL_OTP_SUBJECT: '[KTX ĐH Sư phạm TP.HCM] Mã xác thực đăng nhập OTP Cổng Tạm trú CT01',
        EMAIL_REMIND_SUBJECT: '[KTX ĐH Sư phạm TP.HCM] Thông báo kiểm tra thông tin & ký phiếu đăng ký tạm trú CT01',
        EMAIL_SIGNED_SUBJECT: '[KTX ĐH Sư phạm TP.HCM] Xác nhận đã ký & gửi hồ sơ tạm trú thành công',
        EMAIL_APPROVED_SUBJECT: '[KTX ĐH Sư phạm TP.HCM] Hồ sơ đăng ký tạm trú đã ĐỦ HỒ SƠ',
        EMAIL_RETURNED_SUBJECT: '[KTX ĐH Sư phạm TP.HCM] Hồ sơ tạm trú cần kiểm tra & làm lại',
        EMAIL_TEMP_STATUS_SUBJECT: '[KTX ĐH Sư phạm TP.HCM] Cập nhật trạng thái tạm trú: {{TRANG_THAI}}',
        EMAIL_AGREEMENT_SIGN_SUBJECT: '[KTX ĐH Sư phạm TP.HCM] Mời ký Bản thỏa thuận thay chủ hộ phòng {{PHONG}}',
        EMAIL_HEAD_CHANGE_STATUS_SUBJECT: '[KTX ĐH Sư phạm TP.HCM] Cập nhật hồ sơ thay chủ hộ phòng {{PHONG}}: {{TRANG_THAI}}',
        GRADUATING_MSSV_PREFIX: '49',
        AUTO_EMAIL_NOTIFY: 'TRUE',
        BQL_HO_TEN: 'Hoàng Văn Cương',
        BQL_SO_DDCN: '079082001234',
        BQL_Y_KIEN: 'Đồng ý cho đăng ký tạm trú tại Ký túc xá'
      },
      roomList: [
        { RoomCode: 'A002', Area: 'Dãy A - Tầng Trệt', Note: '' },
        { RoomCode: 'A101', Area: 'Dãy A - Tầng 1', Note: '' },
        { RoomCode: 'B204', Area: 'Dãy B - Tầng 2', Note: '' },
        { RoomCode: 'E303', Area: 'Dãy E - Tầng 3', Note: '' }
      ],
      rooms: [
        { RoomId: 'PH_01', RoomName: 'A002', HeadFullName: 'Đàng Nữ Hoàng Phương', HeadDob: '18/11/2005', HeadCccd: '058305000606', HeadTempResExpiry: '30/06/2027', StudentCount: 2, Note: 'Phòng nữ Dãy A' },
        { RoomId: 'PH_02', RoomName: 'E303', HeadFullName: 'Trần Minh Khôi', HeadDob: '12/05/2004', HeadCccd: '079204005112', HeadTempResExpiry: '30/06/2027', StudentCount: 2, Note: 'Phòng nam Dãy E' }
      ],
      students: [
        { StudentId: 'SV_01', Mssv: 'SV2026001', FullName: 'Nguyễn Hồ Thảo Chi', Dob: '28/02/2006', Gender: 'Nữ', Cccd: '054306000870', Phone: '0912345678', Email: 'sinhvien01@gmail.com', Room: 'A002', TempResStatus: '', TempResExpiry: '', Note: '' },
        { StudentId: 'SV_02', Mssv: '49.01.104.018', FullName: 'Đàng Nữ Hoàng Phương', Dob: '18/11/2005', Gender: 'Nữ', Cccd: '058305000606', Phone: '0987654321', Email: 'sinhvien02@gmail.com', Room: 'A002', TempResStatus: 'Đăng ký tạm trú thành công trước đó', TempResExpiry: '30/06/2027', Note: 'Chủ hộ phòng A002' },
        { StudentId: 'SV_03', Mssv: '50.01.103.045', FullName: 'Lê Quốc Bảo', Dob: '14/09/2006', Gender: 'Nam', Cccd: '079206003421', Phone: '0908112233', Email: 'sinhvien03@gmail.com', Room: 'E303', TempResStatus: '', TempResExpiry: '', Note: '' },
        { StudentId: 'SV_04', Mssv: '49.01.105.026', FullName: 'Trần Minh Khôi', Dob: '12/05/2005', Gender: 'Nam', Cccd: '079204005112', Phone: '0933445566', Email: 'sinhvien04@gmail.com', Room: 'E303', TempResStatus: 'Đăng ký tạm trú thành công', TempResExpiry: '30/06/2027', Note: 'Chủ hộ phòng E303' }
      ],
      batches: [
        { BatchId: 'DOT_261201', BatchName: 'Đợt đăng ký tạm trú HK1 (2026-2027)', CreatedBy: 'admin', CreatedAt: '10/12/2026 08:30:00', TotalStudents: 2, Status: 'OPEN', WordUrl: '', PdfZipUrl: '', PdfFolderUrl: '', Note: 'Loại: Thành viên trong hộ', BatchMode: 'SELECTED', CvWordUrl: '', CvPdfUrl: '' }
      ],
      registrations: [
        { RegId: 'HS_261201_01', BatchId: 'DOT_261201', BatchName: 'Đợt đăng ký tạm trú HK1 (2026-2027)', StudentId: 'SV_01', Mssv: 'SV2026001', FullName: 'Nguyễn Hồ Thảo Chi', Dob: '28/02/2006', Gender: 'Nữ', Cccd: '054306000870', Phone: '0912345678', Email: 'sinhvien01@gmail.com', Room: 'A002', RegType: 'THANH_VIEN', HeadName: 'Đàng Nữ Hoàng Phương', HeadCccd: '058305000606', HeadRelation: 'Bạn', Status: 'CHO_KY', HasSignature: false, SignatureDataUrl: '', SignedAt: '', SubmittedAt: '', StaffNote: '', PdfUrl: '' },
        { RegId: 'HS_261201_02', BatchId: 'DOT_261201', BatchName: 'Đợt đăng ký tạm trú HK1 (2026-2027)', StudentId: 'SV_03', Mssv: '50.01.103.045', FullName: 'Lê Quốc Bảo', Dob: '14/09/2006', Gender: 'Nam', Cccd: '079206003421', Phone: '0908112233', Email: 'sinhvien03@gmail.com', Room: 'E303', RegType: 'THANH_VIEN', HeadName: 'Trần Minh Khôi', HeadCccd: '079204005112', HeadRelation: 'Bạn', Status: 'DA_GUI', HasSignature: true, SignatureDataUrl: '', SignedAt: '10/12/2026 09:15:00', SubmittedAt: '10/12/2026 09:15:00', StaffNote: '', PdfUrl: '' }
      ],
      headChanges: [],
      residenceReports: [
        {
          ReportId: 'TT_261200',
          StudentId: 'SV_01',
          Mssv: 'SV2026001',
          FullName: 'Nguyễn Hồ Thảo Chi',
          Cccd: '054306000870',
          Email: 'sinhvien01@gmail.com',
          CurrentRoom: 'A002',
          HasTempRes: 'DA_CO',
          DetectedRoom: 'A002',
          DetectedExpiry: '30/06/2027',
          PermanentAddress: 'TỔ 07, ẤP TÂN THÀNH, Xã Tân Tập, Tỉnh Tây Ninh',
          AiRawText: 'Thông tin cư trú VNeID - Nơi thường trú: TỔ 07, ẤP TÂN THÀNH, Xã Tân Tập, Tỉnh Tây Ninh. Nơi tạm trú: Phòng A002 KTX Trường ĐH Sư phạm TP.HCM.',
          AiSource: 'NEURAL_OCR_AI',
          ImageDataUrl: '',
          HasImage: false,
          StudentNote: 'Cùng phòng tạm trú A002',
          RemindCount: 0,
          LastRemindAt: '',
          UpdatedAt: '11/12/2026 09:10:00',
          ApprovalStatus: 'CHO_DUYET',
          ApprovedAt: ''
        },
        {
          ReportId: 'TT_261201',
          StudentId: 'SV_02',
          Mssv: '49.01.104.018',
          FullName: 'Đàng Nữ Hoàng Phương',
          Cccd: '058305000606',
          Email: 'sinhvien02@gmail.com',
          CurrentRoom: 'A002',
          HasTempRes: 'DA_CO',
          DetectedRoom: 'A002',
          DetectedExpiry: '30/06/2027',
          PermanentAddress: 'Khu phố 3, Phường Phú Thủy, Thành phố Phan Thiết, Tỉnh Bình Thuận',
          AiRawText: 'Thông tin cư trú VNeID - Nơi thường trú: Khu phố 3, Phường Phú Thủy, Thành phố Phan Thiết, Tỉnh Bình Thuận. Nơi tạm trú: Phòng A002 KTX Trường ĐH Sư phạm TP.HCM, 351A Lạc Long Quân. Thời hạn tạm trú đến ngày: 30/06/2027.',
          AiSource: 'NEURAL_OCR_AI',
          ImageDataUrl: '',
          HasImage: false,
          StudentNote: 'Đã đăng ký chủ hộ phòng A002',
          RemindCount: 0,
          LastRemindAt: '',
          UpdatedAt: '10/12/2026 14:20:00',
          ApprovalStatus: 'DA_DUYET',
          ApprovedAt: '10/12/2026 15:00:00'
        },
        {
          ReportId: 'TT_261202',
          StudentId: 'SV_03',
          Mssv: '50.01.103.045',
          FullName: 'Lê Quốc Bảo',
          Cccd: '079206003421',
          Email: 'sinhvien03@gmail.com',
          CurrentRoom: 'E303',
          HasTempRes: 'CHUA_CO',
          DetectedRoom: '',
          DetectedExpiry: '',
          PermanentAddress: 'Thôn Phan Hòa, Xã Bắc Bình, Tỉnh Lâm Đồng',
          AiRawText: 'Thông tin cư trú VNeID - Nơi thường trú: Thôn Phan Hòa, Xã Bắc Bình, Tỉnh Lâm Đồng (Mục Nơi tạm trú đang trống)',
          AiSource: '',
          ImageDataUrl: '',
          HasImage: false,
          StudentNote: 'Em mới nộp hồ sơ đợt HK1',
          RemindCount: 1,
          LastRemindAt: '10/12/2026 09:00:00',
          UpdatedAt: '10/12/2026 15:05:00',
          ApprovalStatus: 'CHO_DUYET',
          ApprovedAt: ''
        },
        {
          ReportId: 'TT_261203',
          StudentId: 'SV_04',
          Mssv: '49.01.105.026',
          FullName: 'Trần Minh Khôi',
          Cccd: '079204005112',
          Email: 'sinhvien04@gmail.com',
          CurrentRoom: 'E303',
          HasTempRes: 'DA_CO',
          DetectedRoom: 'E303',
          DetectedExpiry: '30/06/2027',
          PermanentAddress: 'Ấp Bình Hòa, Xã Bình Châu, Huyện Xuyên Mộc, Tỉnh Bà Rịa - Vũng Tàu',
          AiRawText: 'Thông tin cư trú VNeID - Nơi thường trú: Ấp Bình Hòa, Xã Bình Châu, Huyện Xuyên Mộc, Tỉnh Bà Rịa - Vũng Tàu. Nơi tạm trú: Phòng E303 KTX ĐH Sư phạm TP.HCM.',
          AiSource: 'NEURAL_OCR_AI',
          ImageDataUrl: '',
          HasImage: false,
          StudentNote: 'Chủ hộ phòng E303',
          RemindCount: 0,
          LastRemindAt: '',
          UpdatedAt: '10/12/2026 16:00:00',
          ApprovalStatus: 'DA_DUYET',
          ApprovedAt: '10/12/2026 16:30:00'
        }
      ],
      staffOtpCode: '682419',
      activeStaffUser: 'admin',
      users: [
        { Username: 'admin', FullName: 'Quản trị viên KTX Trường ĐH Sư phạm TP.HCM', Email: 'quantri.ktx@hcmue.edu.vn', Role: 'ADMIN', Status: 'ACTIVE', LastLogin: '11/12/2026 08:45:00' },
        { Username: 'chuyenvien', FullName: 'Chuyên viên Quản lý Hồ sơ KTX', Email: 'chuyenvien.ktx@hcmue.edu.vn', Role: 'STAFF', Status: 'ACTIVE', LastLogin: '10/12/2026 16:20:00' }
      ],
      logs: [
        { Timestamp: '11/12/2026 08:45:12', Username: 'admin', Role: 'ADMIN', Action: 'HARDEN_SPREADSHEET_100', Target: 'ALL_SHEETS', Detail: 'Khóa bảo vệ 9/9 sheet, ẩn 3 sheet hệ thống, bật 100% OTP Email' },
        { Timestamp: '11/12/2026 08:30:05', Username: 'SV2026001', Role: 'STUDENT', Action: 'LOGIN_EMAIL_OTP', Target: 'SV_01', Detail: 'Xác thực OTP Email si***1@gmail.com thành công' }
      ],
      activeStudentId: 'SV_01'
    };

    function isIsolatedPreviewEnvironment() {
      const hasGas = (typeof google !== 'undefined' && google.script && google.script.run);
      if (hasGas) return false;
      const proto = window.location.protocol || '';
      const host = window.location.hostname || '';
      if (proto === 'about:' || proto === 'blob:' || proto === 'file:' || !host || host.includes('googleusercontent.com') || host.includes('scf.usercontent.goog')) {
        return true;
      }
      return false;
    }

    async function runGAS(fnName, ...args) {
      // 1. Chạy trực tiếp bên trong Google Apps Script HtmlService
      if (typeof google !== 'undefined' && google.script && google.script.run) {
        return new Promise((resolve, reject) => {
          google.script.run
            .withSuccessHandler(res => resolve(res))
            .withFailureHandler(err => reject(new Error(err && err.message ? err.message : String(err))))
            [fnName](...args);
        });
      }

      // 2. Chạy trong chế độ Xem trước trực quan (Canvas / Local file)
      if (STATE.isPreviewDemo || isIsolatedPreviewEnvironment()) {
        STATE.isPreviewDemo = true;
        return demoRunGAS(fnName, ...args);
      }

      // 3. Chạy trên GitHub Pages / Cloudflare Pages gọi JSON-RPC tới Code.gs doPost(e)
      try {
        const resp = await fetch(STATE.gasUrl, {
          method: 'POST',
          headers: { 'Content-Type': 'text/plain;charset=utf-8' },
          body: JSON.stringify({ action: fnName, args: args })
        });
        const data = await resp.json();
        if (data && data.ok === false && data.error) {
          throw new Error(data.error);
        }
        return data;
      } catch (err) {
        throw new Error('Không thể kết nối máy chủ bảo mật Apps Script: ' + (err && err.message ? err.message : String(err)));
      }
    }

    function demoMaskEmail(em) {
      const idx = em.indexOf('@');
      if (idx <= 1) return '***' + em.slice(idx);
      return em.slice(0, 2) + '***' + em.charAt(idx - 1) + em.slice(idx);
    }

    function demoNow() {
      return new Date().toLocaleString('vi-VN');
    }

    function demoRunGAS(fnName, ...args) {
      return new Promise((resolve, reject) => {
        setTimeout(() => {
          try {
            if (fnName === 'apiGetPublicConfig') {
              return resolve({ ok: true, config: { ...DEMO_DB.config } });
            }
            if (fnName === 'apiRequestStudentEmailOtp') {
              const q = String(args[0] || '').trim().toLowerCase();
              const stu = DEMO_DB.students.find(s =>
                s.Email.toLowerCase() === q || s.Mssv.toLowerCase() === q || s.Cccd === q
              ) || DEMO_DB.students[0];
              DEMO_DB.activeStudentId = stu.StudentId;
              DEMO_DB.otpCode = String(Math.floor(100000 + Math.random() * 900000));
              toast('Mã OTP mô phỏng gửi tới ' + stu.Email + ' là: ' + DEMO_DB.otpCode, 'success');
              return resolve({
                ok: true,
                challengeId: 'DEMO_OTP_CHALLENGE',
                maskedEmail: demoMaskEmail(stu.Email),
                studentHint: stu.FullName + ' • Phòng ' + stu.Room,
                expiresIn: 300,
                cooldownSeconds: 60
              });
            }
            if (fnName === 'apiVerifyStudentEmailOtp') {
              const code = String(args[1] || '').trim();
              if (code !== DEMO_DB.otpCode && code !== '123456') {
                return resolve({ ok: false, message: 'Mã OTP chưa đúng. Trong bản xem trước, hãy nhập mã ' + DEMO_DB.otpCode + '.' });
              }
              const stu = DEMO_DB.students.find(s => s.StudentId === DEMO_DB.activeStudentId) || DEMO_DB.students[0];
              const user = { username: stu.Mssv, fullName: stu.FullName, role: 'STUDENT', studentId: stu.StudentId, authMethod: 'EMAIL_OTP' };
              return resolve({ ok: true, token: 'SES.DEMO_STUDENT.HMAC', user, config: { ...DEMO_DB.config } });
            }
            if (fnName === 'apiLogin') {
              const u = String(args[0] || '').trim().toLowerCase();
              const p = String(args[1] || '');
              const directQuick = Boolean(args[2] && args[2].__demoQuickBypass);
              const hit = DEMO_DB.users.find(x => x.Username.toLowerCase() === u || (x.Email && x.Email.toLowerCase() === u));
              if (hit && p) {
                if (directQuick) {
                  const user = { username: hit.Username, fullName: hit.FullName, email: hit.Email, role: hit.Role, studentId: '', trusted30d: true };
                  return resolve({ ok: true, token: 'SES.DEMO_ADMIN.HMAC', user, config: { ...DEMO_DB.config } });
                }
                if (!hit.Email || !hit.Email.includes('@')) {
                  return resolve({
                    ok: false,
                    message: 'Không thể gửi mã OTP: Tài khoản "' + hit.Username + '" chưa được điền sẵn địa chỉ Email hợp lệ tại cột Email (Cột I) trong sheet Users. Hệ thống từ chối đăng nhập để bảo mật.'
                  });
                }
                DEMO_DB.activeStaffUser = hit.Username;
                DEMO_DB.staffOtpCode = String(Math.floor(100000 + Math.random() * 900000));
                toast('Mã OTP Quản trị mô phỏng gửi tới ' + hit.Email + ' là: ' + DEMO_DB.staffOtpCode, 'success');
                return resolve({
                  ok: true,
                  requireStaffOtp: true,
                  challengeId: 'DEMO_STAFF_OTP',
                  maskedEmail: demoMaskEmail(hit.Email),
                  staffHint: hit.FullName + ' (' + hit.Role + ')',
                  expiresIn: 300,
                  cooldownSeconds: 60
                });
              }
              return resolve({ ok: false, message: 'Trong chế độ xem trước, dùng tài khoản "admin" (mật khẩu bất kỳ) hoặc bấm nút "Vào nhanh Admin".' });
            }
            if (fnName === 'apiResendStaffLoginOtp') {
              const hit = DEMO_DB.users.find(x => x.Username === DEMO_DB.activeStaffUser) || DEMO_DB.users[0];
              DEMO_DB.staffOtpCode = String(Math.floor(100000 + Math.random() * 900000));
              toast('Mã OTP Quản trị mới gửi tới ' + hit.Email + ' là: ' + DEMO_DB.staffOtpCode, 'success');
              return resolve({
                ok: true,
                requireStaffOtp: true,
                challengeId: 'DEMO_STAFF_OTP',
                maskedEmail: demoMaskEmail(hit.Email),
                staffHint: hit.FullName + ' (' + hit.Role + ')',
                expiresIn: 300,
                cooldownSeconds: 60
              });
            }
            if (fnName === 'apiVerifyStaffLoginOtp') {
              const code = String(args[1] || '').trim();
              const trust30d = args[2] !== false;
              if (code !== DEMO_DB.staffOtpCode && code !== '123456') {
                return resolve({ ok: false, message: 'Mã OTP chưa đúng. Trong bản xem trước, hãy nhập mã ' + DEMO_DB.staffOtpCode + '.' });
              }
              const hit = DEMO_DB.users.find(x => x.Username === DEMO_DB.activeStaffUser) || DEMO_DB.users[0];
              const user = { username: hit.Username, fullName: hit.FullName, email: hit.Email, role: hit.Role, studentId: '', trusted30d: trust30d };
              return resolve({ ok: true, token: 'SES.DEMO_ADMIN.HMAC', remember30d: trust30d, expiresInDays: trust30d ? 30 : 0, user, config: { ...DEMO_DB.config } });
            }
            if (fnName === 'apiGetSession') {
              const tok = String(args[0] || '');
              if (tok.includes('DEMO_ADMIN')) {
                return resolve({ ok: true, user: { username: 'admin', fullName: 'Quản trị viên KTX HCMUE', role: 'ADMIN', studentId: '' }, config: { ...DEMO_DB.config } });
              }
              if (tok.includes('DEMO_STUDENT')) {
                const stu = DEMO_DB.students[0];
                return resolve({ ok: true, user: { username: stu.Mssv, fullName: stu.FullName, role: 'STUDENT', studentId: stu.StudentId }, config: { ...DEMO_DB.config } });
              }
              return resolve({ ok: false });
            }
            if (fnName === 'apiLogout') return resolve({ ok: true });
            if (fnName === 'apiGetStudentPortal') {
              const stu = DEMO_DB.students.find(s => s.StudentId === (STATE.user && STATE.user.studentId)) || DEMO_DB.students[0];
              const regs = DEMO_DB.registrations.filter(r => r.StudentId === stu.StudentId);
              const rep = DEMO_DB.residenceReports.find(r => r.StudentId === stu.StudentId) || null;
              return resolve({ ok: true, student: stu, registrations: regs, agreements: [], residenceReport: rep, config: { ...DEMO_DB.config } });
            }
            if (fnName === 'apiGetStudentResidenceStatus') {
              const stu = DEMO_DB.students.find(s => s.StudentId === (STATE.user && STATE.user.studentId)) || DEMO_DB.students[0];
              const rep = DEMO_DB.residenceReports.find(r => r.StudentId === stu.StudentId) || null;
              return resolve({ ok: true, student: stu, report: rep });
            }
            if (fnName === 'apiStudentSubmitResidenceStatus') {
              const p = args[1] || {};
              const stu = DEMO_DB.students.find(s => s.StudentId === (STATE.user && STATE.user.studentId)) || DEMO_DB.students[0];
              const hasTemp = String(p.hasTempRes || '').toUpperCase() === 'DA_CO' ? 'DA_CO' : 'CHUA_CO';
              if (!p.imageBase64) {
                return reject(new Error(
                  hasTemp === 'DA_CO'
                    ? 'Vui lòng tải ảnh chụp thông tin tạm trú (VNeID hoặc giấy CT08) để hệ thống kiểm tra trước khi gửi.'
                    : 'Sinh viên chưa có tạm trú vẫn bắt buộc tải ảnh chụp màn hình Thông tin cư trú (VNeID) để hệ thống kiểm tra và lưu lại Địa chỉ thường trú!'
                ));
              }
              const prevRec = DEMO_DB.residenceReports.find(r => r.StudentId === stu.StudentId);
              const parsed = (p.clientParsed && typeof p.clientParsed.hasTempResInfo === 'boolean')
                ? p.clientParsed
                : parseClientResidenceOcrText(p.clientOcrText || '', stu.Dob);
              let detRoom = '', detExp = '';
              const permAddr = cleanPermanentAddressResult_(parsed.permanentAddress || (prevRec && prevRec.PermanentAddress) || '');
              const rawSum = (p.clientOcrText || '').replace(/\s+/g, ' ').trim().slice(0, 300);
              if (hasTemp === 'DA_CO') {
                if (!parsed.hasTempResInfo) {
                  return reject(new Error('Không có thông tin tạm trú trên ảnh tải lên! Bạn vui lòng chọn mục "Chưa có thông tin tạm trú" rồi bấm Gửi.'));
                }
                detRoom = parsed.room || '';
                detExp = parsed.expiry || '';
              } else if (!permAddr && String(p.clientOcrText || '').trim().length > 0) {
                return reject(new Error('Hệ thống chưa đọc thấy mục Nơi thường trú trên ảnh tải lên! Vui lòng chụp rõ màn hình Thông tin cư trú trên VNeID (có dòng Nơi thường trú).'));
              }
              const rec = {
                ReportId: 'TT_' + Date.now(),
                StudentId: stu.StudentId,
                Mssv: stu.Mssv,
                FullName: stu.FullName,
                Cccd: stu.Cccd,
                Email: stu.Email,
                CurrentRoom: stu.Room,
                HasTempRes: hasTemp,
                DetectedRoom: detRoom,
                DetectedExpiry: detExp,
                PermanentAddress: permAddr,
                AiRawText: rawSum,
                AiSource: 'NEURAL_OCR_AI',
                ImageDataUrl: p.imageBase64 || '',
                HasImage: Boolean(p.imageBase64),
                StudentNote: p.studentNote || '',
                RemindCount: 0,
                LastRemindAt: '',
                UpdatedAt: demoNow(),
                ApprovalStatus: 'CHO_DUYET',
                ApprovedAt: ''
              };
              const idx = DEMO_DB.residenceReports.findIndex(r => r.StudentId === stu.StudentId);
              if (idx >= 0) DEMO_DB.residenceReports[idx] = { ...DEMO_DB.residenceReports[idx], ...rec };
              else DEMO_DB.residenceReports.push(rec);
              return resolve({
                ok: true,
                approvalStatus: 'CHO_DUYET',
                report: rec,
                message: hasTemp === 'DA_CO'
                  ? ('Hệ thống đã ghi nhận thông tin tạm trú (Phòng ' + (detRoom || '-') + ' • Hết hạn ' + (detExp || '-') + ') và chuyển chờ Ban Quản lý duyệt.')
                  : ('Hệ thống đã ghi nhận Chưa có thông tin tạm trú' + (permAddr ? (' • Đã lưu Nơi thường trú: ' + permAddr) : '') + ' và chuyển chờ Ban Quản lý duyệt.')
              });
            }
            if (fnName === 'apiGetAdminResidenceOverview') {
              const items = DEMO_DB.students.map(s => {
                const rep = DEMO_DB.residenceReports.find(r => r.StudentId === s.StudentId) || null;
                const isUpd = Boolean(rep && rep.HasTempRes);
                const hasT = isUpd ? rep.HasTempRes : '';
                const dRoom = rep ? (rep.DetectedRoom || '') : '';
                const dExp = rep ? (rep.DetectedExpiry || '') : '';
                const expState = computeClientExpiryState(hasT, dExp);
                const mismatch = Boolean(hasT === 'DA_CO' && dRoom && s.Room && dRoom.toUpperCase() !== s.Room.toUpperCase());
                return {
                  StudentId: s.StudentId, Mssv: s.Mssv, FullName: s.FullName, Dob: s.Dob, Gender: s.Gender,
                  Cccd: s.Cccd, Phone: s.Phone, Email: s.Email, CurrentRoom: s.Room,
                  DataSvTempStatus: s.TempResStatus || '', DataSvTempExpiry: s.TempResExpiry || '',
                  IsUpdated: isUpd, HasTempRes: hasT, DetectedRoom: dRoom, DetectedExpiry: dExp,
                  RoomBlock: extractClientRoomBlock(s.Room || dRoom),
                  PermanentAddress: rep ? cleanPermanentAddressResult_(rep.PermanentAddress || '') : '',
                  ExpiryState: expState, RoomMismatch: mismatch,
                  AiRawText: rep ? (rep.AiRawText || '') : '', AiSource: rep ? (rep.AiSource || '') : '',
                  HasImage: Boolean(rep && (rep.HasImage || rep.ImageDataUrl)),
                  StudentNote: rep ? (rep.StudentNote || '') : '',
                  RemindCount: rep ? Number(rep.RemindCount || 0) : 0,
                  LastRemindAt: rep ? (rep.LastRemindAt || '') : '',
                  UpdatedAt: rep ? (rep.UpdatedAt || '') : '',
                  ApprovalStatus: isUpd ? (rep.ApprovalStatus || 'CHO_DUYET') : '',
                  ApprovedAt: rep ? (rep.ApprovedAt || '') : ''
                };
              });
              return resolve({ ok: true, folderUrl: '', remainingQuota: 1450, items });
            }
            if (fnName === 'apiGetResidenceReportImage') {
              const sid = String(args[1] || '');
              const rep = DEMO_DB.residenceReports.find(r => r.StudentId === sid);
              if (rep && rep.ImageDataUrl) return resolve({ ok: true, dataUrl: rep.ImageDataUrl, fileName: 'TamTru_' + sid + '.jpg' });
              return resolve({ ok: false, message: 'Hồ sơ mẫu này chưa đính kèm file ảnh thực tế.' });
            }
            if (fnName === 'apiAdminUpdateResidenceReport') {
              const p = args[1] || {};
              const stu = DEMO_DB.students.find(s => s.StudentId === p.studentId);
              if (!stu) return resolve({ ok: false, message: 'Không tìm thấy sinh viên.' });
              if (p.currentRoom !== undefined && String(p.currentRoom || '').trim()) {
                stu.Room = String(p.currentRoom).trim().toUpperCase();
                if (!DEMO_DB.roomList.some(r => r.RoomCode === stu.Room)) {
                  DEMO_DB.roomList.push({ RoomCode: stu.Room, Area: 'Dãy ' + extractClientRoomBlock(stu.Room), Note: '' });
                }
              }
              let rep = DEMO_DB.residenceReports.find(r => r.StudentId === stu.StudentId);
              if (!rep) {
                rep = { ReportId: 'TT_' + Date.now(), StudentId: stu.StudentId, Mssv: stu.Mssv, FullName: stu.FullName, Cccd: stu.Cccd, Email: stu.Email, CurrentRoom: stu.Room, RemindCount: 0, LastRemindAt: '' };
                DEMO_DB.residenceReports.push(rep);
              }
              rep.CurrentRoom = stu.Room;
              rep.HasTempRes = p.hasTempRes || 'DA_CO';
              rep.DetectedRoom = String(p.detectedRoom || '').toUpperCase();
              rep.DetectedExpiry = p.detectedExpiry || '';
              rep.PermanentAddress = cleanPermanentAddressResult_(p.permanentAddress || '');
              rep.UpdatedAt = demoNow();
              if (p.syncToStudent !== false) {
                rep.ApprovalStatus = 'DA_DUYET';
                rep.ApprovedAt = rep.UpdatedAt;
                const eSt = computeClientExpiryState(rep.HasTempRes, rep.DetectedExpiry);
                stu.TempResStatus = (rep.HasTempRes === 'DA_CO' && eSt !== 'HET_HAN') ? 'Đăng ký tạm trú thành công trước đó' : '';
                stu.TempResExpiry = rep.HasTempRes === 'DA_CO' ? rep.DetectedExpiry : '';
              } else if (!rep.ApprovalStatus) {
                rep.ApprovalStatus = 'CHO_DUYET';
              }
              return resolve({
                ok: true,
                updated: {
                  StudentId: stu.StudentId,
                  CurrentRoom: stu.Room,
                  HasTempRes: rep.HasTempRes,
                  DetectedRoom: rep.DetectedRoom,
                  DetectedExpiry: rep.DetectedExpiry,
                  PermanentAddress: rep.PermanentAddress,
                  DataSvTempStatus: stu.TempResStatus || '',
                  DataSvTempExpiry: stu.TempResExpiry || '',
                  UpdatedAt: rep.UpdatedAt,
                  ApprovalStatus: rep.ApprovalStatus,
                  ApprovedAt: rep.ApprovedAt || ''
                },
                message: 'Đã lưu cập nhật của ' + stu.FullName + (p.syncToStudent !== false ? ' & duyệt đồng bộ sang Data Sinh viên.' : '.')
              });
            }
            if (fnName === 'apiAdminApproveResidenceReports') {
              const p = args[1] || {};
              const ids = Array.isArray(p.studentIds) ? p.studentIds : (p.studentId ? [p.studentId] : []);
              const nowStr = demoNow();
              let approvedCount = 0, skippedCount = 0;
              const updatedItems = [];
              ids.forEach(sid => {
                const stu = DEMO_DB.students.find(s => s.StudentId === sid);
                const rep = DEMO_DB.residenceReports.find(r => r.StudentId === sid);
                if (!stu || !rep || !rep.HasTempRes) { skippedCount++; return; }
                rep.ApprovalStatus = 'DA_DUYET';
                rep.ApprovedAt = nowStr;
                const eSt = computeClientExpiryState(rep.HasTempRes, rep.DetectedExpiry);
                const nextSt = (rep.HasTempRes === 'DA_CO' && eSt !== 'HET_HAN')
                  ? 'Đăng ký tạm trú thành công trước đó'
                  : (stu.TempResStatus === 'Đã gửi dịch vụ công' && rep.HasTempRes === 'CHUA_CO' ? stu.TempResStatus : '');
                const nextExp = rep.HasTempRes === 'DA_CO' ? (rep.DetectedExpiry || '') : '';
                stu.TempResStatus = nextSt;
                stu.TempResExpiry = nextExp;
                approvedCount++;
                updatedItems.push({
                  StudentId: sid,
                  ApprovalStatus: 'DA_DUYET',
                  ApprovedAt: nowStr,
                  DataSvTempStatus: nextSt,
                  DataSvTempExpiry: nextExp
                });
              });
              if (approvedCount === 0) {
                return reject(new Error('Các sinh viên được chọn chưa gửi thông tin Tình hình tạm trú nên chưa thể duyệt.'));
              }
              return resolve({
                ok: true,
                approvedCount,
                skippedCount,
                mailSentCount: 0,
                approvedAt: nowStr,
                updatedItems,
                message: 'Đã phê duyệt & cập nhật Data Sinh viên cho ' + approvedCount + ' hồ sơ!'
              });
            }
            if (fnName === 'apiAdminResetResidenceReport') {
              const p = args[1] || {};
              const rawIds = Array.isArray(p.studentIds) ? p.studentIds : (p.studentId ? [p.studentId] : []);
              const ids = new Set(rawIds);
              const nowStr = demoNow();
              const resetStudentIds = [];
              const mailSentStudentIds = [];
              let noEmailCount = 0;

              DEMO_DB.students.forEach(s => {
                if (!ids.has(s.StudentId)) return;
                resetStudentIds.push(s.StudentId);
                const hasMail = Boolean(s.Email && s.Email.includes('@'));
                if (p.sendEmail !== false) {
                  if (hasMail) mailSentStudentIds.push(s.StudentId);
                  else noEmailCount++;
                }
                let rep = DEMO_DB.residenceReports.find(r => r.StudentId === s.StudentId);
                if (rep) {
                  rep.HasTempRes = ''; rep.DetectedRoom = ''; rep.DetectedExpiry = ''; rep.PermanentAddress = '';
                  rep.ImageDataUrl = ''; rep.HasImage = false; rep.UpdatedAt = ''; rep.ApprovalStatus = ''; rep.ApprovedAt = '';
                  if (p.sendEmail !== false && hasMail) {
                    rep.RemindCount = Number(rep.RemindCount || 0) + 1;
                    rep.LastRemindAt = nowStr;
                  }
                } else if (p.sendEmail !== false && hasMail) {
                  DEMO_DB.residenceReports.push({
                    ReportId: 'TT_' + Date.now() + '_' + s.StudentId,
                    StudentId: s.StudentId, Mssv: s.Mssv, FullName: s.FullName, Cccd: s.Cccd, Email: s.Email, CurrentRoom: s.Room,
                    HasTempRes: '', DetectedRoom: '', DetectedExpiry: '', PermanentAddress: '',
                    RemindCount: 1, LastRemindAt: nowStr, UpdatedAt: '', ApprovalStatus: '', ApprovedAt: ''
                  });
                }
                if (s.TempResStatus === 'Đăng ký tạm trú thành công trước đó' || s.TempResStatus === 'Đăng ký tạm trú thành công') {
                  s.TempResStatus = ''; s.TempResExpiry = '';
                }
              });
              const cnt = resetStudentIds.length;
              const mCnt = mailSentStudentIds.length;
              return resolve({
                ok: true,
                resetCount: cnt,
                mailSent: mCnt,
                noEmailCount,
                lastRemindAt: nowStr,
                resetStudentIds,
                mailSentStudentIds,
                message: 'Đã gỡ làm lại hồ sơ của ' + cnt + ' sinh viên' +
                  (p.sendEmail !== false ? (' và gửi ' + mCnt + ' email đề nghị cập nhật lại' + (noEmailCount > 0 ? (' (' + noEmailCount + ' SV chưa có email)') : '') + '.') : '.')
              });
            }
            if (fnName === 'apiSendResidenceUpdateEmails') {
              const p = args[1] || {};
              const ids = new Set(p.studentIds || []);
              const nowStr = demoNow();
              DEMO_DB.students.filter(s => ids.has(s.StudentId)).forEach(s => {
                let rep = DEMO_DB.residenceReports.find(r => r.StudentId === s.StudentId);
                if (!rep) {
                  rep = { ReportId: 'TT_' + Date.now(), StudentId: s.StudentId, Mssv: s.Mssv, FullName: s.FullName, Cccd: s.Cccd, Email: s.Email, CurrentRoom: s.Room, HasTempRes: '', RemindCount: 0, UpdatedAt: '' };
                  DEMO_DB.residenceReports.push(rep);
                }
                rep.RemindCount = Number(rep.RemindCount || 0) + 1;
                rep.LastRemindAt = nowStr;
              });
              const actTxt = p.mode === 'NHAC_NHO' ? 'nhắc cập nhật' : 'đề nghị cập nhật';
              return resolve({ ok: true, sent: ids.size, message: 'Đã gửi ' + ids.size + ' email ' + actTxt + ' Tình hình tạm trú (kèm link https://tamtru.ktxhcmue.com).' });
            }
            if (fnName === 'apiStudentUpdateContact') {
              const stu = DEMO_DB.students.find(s => s.StudentId === (STATE.user && STATE.user.studentId)) || DEMO_DB.students[0];
              stu.Phone = args[1]; stu.Email = args[2];
              return resolve({ ok: true, message: 'Đã cập nhật SĐT và Email nhận OTP thành công.' });
            }
            if (fnName === 'apiStudentSubmitSignature' || fnName === 'apiAdminSignForStudent') {
              const regId = args[1];
              const sig = args[2];
              const autoApp = fnName === 'apiAdminSignForStudent' ? Boolean(args[3]) : false;
              const reg = DEMO_DB.registrations.find(r => r.RegId === regId);
              if (reg) {
                reg.SignatureDataUrl = sig;
                reg.HasSignature = true;
                reg.SignedAt = demoNow();
                reg.SubmittedAt = demoNow();
                reg.Status = autoApp ? 'DU_HO_SO' : 'DA_GUI';
              }
              return resolve({ ok: true, message: 'Đã lưu chữ ký tách nền PNG & cập nhật hồ sơ thành công!' });
            }
            if (fnName === 'apiStudentRecallSubmission') {
              const reg = DEMO_DB.registrations.find(r => r.RegId === args[1]);
              if (reg) reg.Status = 'THU_HOI';
              return resolve({ ok: true, message: 'Đã thu hồi hồ sơ để ký lại.' });
            }
            if (fnName === 'apiGetRoomList') return resolve({ ok: true, roomList: [...DEMO_DB.roomList] });
            if (fnName === 'apiSaveRoomCatalogItem') {
              const it = args[1];
              if (!DEMO_DB.roomList.some(r => r.RoomCode === it.RoomCode)) DEMO_DB.roomList.push(it);
              return resolve({ ok: true, message: 'Đã thêm phòng ' + it.RoomCode + ' vào danh mục.' });
            }
            if (fnName === 'apiBulkCreateRoomList') {
              const p = args[1];
              let added = 0;
              for (let n = Number(p.startNum); n <= Number(p.endNum); n++) {
                const code = p.prefix + String(n).padStart(Number(p.padLength || 2), '0');
                if (!DEMO_DB.roomList.some(r => r.RoomCode === code)) {
                  DEMO_DB.roomList.push({ RoomCode: code, Area: p.area || '', Note: '' });
                  added++;
                }
              }
              return resolve({ ok: true, added, message: 'Đã tạo nhanh ' + added + ' phòng mới.' });
            }
            if (fnName === 'apiDeleteRoomCatalogItem') {
              DEMO_DB.roomList = DEMO_DB.roomList.filter(r => r.RoomCode !== args[1]);
              return resolve({ ok: true, message: 'Đã xóa phòng ' + args[1] });
            }
            if (fnName === 'apiGetRooms') return resolve({ ok: true, rooms: [...DEMO_DB.rooms] });
            if (fnName === 'apiSaveRoom') {
              const rm = args[1];
              const idx = DEMO_DB.rooms.findIndex(x => x.RoomId === rm.RoomId || x.RoomName === rm.RoomName);
              if (idx >= 0) DEMO_DB.rooms[idx] = { ...DEMO_DB.rooms[idx], ...rm };
              else DEMO_DB.rooms.push({ ...rm, RoomId: 'PH_' + Date.now(), StudentCount: 0 });
              return resolve({ ok: true, message: 'Đã lưu thông tin phòng & chủ hộ.' });
            }
            if (fnName === 'apiDeleteRoom') {
              DEMO_DB.rooms = DEMO_DB.rooms.filter(x => x.RoomId !== args[1]);
              return resolve({ ok: true, message: 'Đã xóa phòng.' });
            }
            if (fnName === 'apiGetStudents') {
              const ids = {}, cccds = {}, mssvs = {};
              DEMO_DB.registrations.forEach(r => { ids[r.StudentId] = true; cccds[r.Cccd] = true; if (r.Mssv) mssvs[r.Mssv.toLowerCase()] = true; });
              return resolve({ ok: true, students: [...DEMO_DB.students], registeredKeys: { ids, cccds, mssvs } });
            }
            if (fnName === 'apiSaveStudent') {
              const s = args[1];
              if (s.StudentId) {
                const idx = DEMO_DB.students.findIndex(x => x.StudentId === s.StudentId);
                if (idx >= 0) DEMO_DB.students[idx] = { ...DEMO_DB.students[idx], ...s };
              } else {
                DEMO_DB.students.push({ ...s, StudentId: 'SV_' + Date.now() });
              }
              return resolve({ ok: true, message: 'Đã lưu hồ sơ sinh viên.' });
            }
            if (fnName === 'apiDeleteStudent') {
              DEMO_DB.students = DEMO_DB.students.filter(x => x.StudentId !== args[1]);
              return resolve({ ok: true, message: 'Đã xóa sinh viên.' });
            }
            if (fnName === 'apiBatchUpdateStudentTempResStatus') {
              const set = new Set(args[1] || []);
              DEMO_DB.students.forEach(s => { if (set.has(s.StudentId)) s.TempResStatus = args[2]; });
              return resolve({ ok: true, message: 'Đã cập nhật trạng thái tạm trú cho ' + set.size + ' sinh viên.' });
            }
            if (fnName === 'apiGetDataSvSyncStatus') {
              return resolve({ ok: true, active: DEMO_DB.autoSync, lastSyncAt: '11/12/2026 08:40:00', lastSyncMsg: 'Đồng bộ an toàn' });
            }
            if (fnName === 'apiToggleDataSvAutoSync') {
              DEMO_DB.autoSync = Boolean(args[1]);
              return resolve({ ok: true, active: DEMO_DB.autoSync, message: DEMO_DB.autoSync ? 'Đã bật tự động đồng bộ 10 phút.' : 'Đã tắt tự động đồng bộ.' });
            }
            if (fnName === 'apiSyncFromDataSV') return resolve({ ok: true, message: 'Đồng bộ từ Data SV hoàn tất (không xóa hồ sơ cũ).' });
            if (fnName === 'apiGetBatches') {
              const list = DEMO_DB.batches.map(b => {
                const regs = DEMO_DB.registrations.filter(r => r.BatchId === b.BatchId);
                return {
                  ...b,
                  Stats: {
                    total: regs.length,
                    choKy: regs.filter(r => r.Status === 'CHO_KY').length,
                    daGui: regs.filter(r => r.Status === 'DA_GUI').length,
                    thuHoi: regs.filter(r => r.Status === 'THU_HOI').length,
                    boSung: regs.filter(r => r.Status === 'YEU_CAU_BO_SUNG').length,
                    duHoSo: regs.filter(r => r.Status === 'DU_HO_SO').length
                  }
                };
              });
              return resolve({ ok: true, batches: list });
            }
            if (fnName === 'apiCreateBatch') {
              const p = args[1];
              const bId = 'DOT_' + Math.floor(1000 + Math.random() * 9000);
              const bName = p.batchName || ('Đợt tạm trú ' + demoNow());
              let targets = [];
              if (p.studentIds) targets = DEMO_DB.students.filter(s => p.studentIds.includes(s.StudentId));
              else if (p.roomNames) targets = DEMO_DB.students.filter(s => p.roomNames.includes(s.Room));
              if (targets.length === 0) targets = [DEMO_DB.students[0]];
              DEMO_DB.batches.unshift({ BatchId: bId, BatchName: bName, CreatedBy: 'admin', CreatedAt: demoNow(), TotalStudents: targets.length, Status: 'OPEN', Note: p.note || '', BatchMode: p.mode });
              targets.forEach((s, i) => {
                DEMO_DB.registrations.unshift({
                  RegId: 'HS_' + Date.now() + '_' + i, BatchId: bId, BatchName: bName, StudentId: s.StudentId,
                  Mssv: s.Mssv, FullName: s.FullName, Dob: s.Dob, Gender: s.Gender, Cccd: s.Cccd, Phone: s.Phone, Email: s.Email,
                  Room: s.Room, RegType: p.regType, HeadName: 'Đàng Nữ Hoàng Phương', HeadCccd: '058305000606', HeadRelation: 'Bạn',
                  Status: 'CHO_KY', HasSignature: false, SignatureDataUrl: ''
                });
              });
              return resolve({ ok: true, message: 'Đã tạo đợt hồ sơ cho ' + targets.length + ' sinh viên & gửi mail mời ký OTP!' });
            }
            if (fnName === 'apiGetRegistrations') {
              const f = args[1] || {};
              let list = [...DEMO_DB.registrations];
              if (f.batchId && f.batchId !== 'ALL') list = list.filter(r => r.BatchId === f.batchId);
              if (f.status && f.status !== 'ALL') {
                if (f.status === 'CHUA_KY') list = list.filter(r => isRegUnsignedClient(r));
                else list = list.filter(r => r.Status === f.status);
              }
              if (f.room && f.room !== 'ALL') list = list.filter(r => r.Room === f.room);
              return resolve({ ok: true, registrations: list });
            }
            if (fnName === 'apiVerifyRegistration') {
              const p = args[1];
              const r = DEMO_DB.registrations.find(x => x.RegId === p.regId);
              if (r) { r.Status = p.decision; r.StaffNote = p.staffNote || ''; }
              return resolve({ ok: true, message: p.decision === 'DU_HO_SO' ? 'Đã tích duyệt ĐỦ HỒ SƠ.' : 'Đã trả hồ sơ kèm ghi chú.' });
            }
            if (fnName === 'apiBatchVerifyRegistrations') {
              const set = new Set(args[1] || []);
              let cnt = 0;
              DEMO_DB.registrations.forEach(r => { if (set.has(r.RegId)) { r.Status = args[2]; cnt++; } });
              return resolve({ ok: true, message: 'Đã tích duyệt ' + cnt + ' hồ sơ.' });
            }
            if (fnName === 'apiDeleteRegistration') {
              DEMO_DB.registrations = DEMO_DB.registrations.filter(r => r.RegId !== args[1]);
              return resolve({ ok: true, message: 'Đã xóa hồ sơ.' });
            }
            if (fnName === 'apiBatchDeleteRegistrations') {
              const set = new Set(args[1] || []);
              DEMO_DB.registrations = DEMO_DB.registrations.filter(r => !(set.has(r.RegId) && r.Status === 'CHO_KY'));
              return resolve({ ok: true, message: 'Đã xóa các hồ sơ chưa ký được chọn.' });
            }
            if (fnName === 'apiSendReminderEmails' || fnName === 'apiSendBatchReminderEmails') {
              return resolve({ ok: true, message: 'Đã gửi Email thông báo mời sinh viên xác thực OTP & ký hồ sơ!' });
            }
            if (fnName === 'apiGetHeadChanges') return resolve({ ok: true, items: [...DEMO_DB.headChanges] });
            if (fnName === 'apiGetUsers') return resolve({ ok: true, users: [...DEMO_DB.users] });
            if (fnName === 'apiSaveUser') {
              const u = args[1] || {};
              const idx = DEMO_DB.users.findIndex(x => x.Username.toLowerCase() === String(u.Username || '').toLowerCase());
              if (idx >= 0) {
                DEMO_DB.users[idx] = { ...DEMO_DB.users[idx], FullName: u.FullName, Email: u.Email || DEMO_DB.users[idx].Email, Role: u.Role };
              } else {
                DEMO_DB.users.push({ Username: u.Username, FullName: u.FullName, Email: u.Email || '', Role: u.Role, Status: 'ACTIVE', LastLogin: '-' });
              }
              return resolve({ ok: true, message: 'Đã lưu tài khoản nội bộ & Email nhận OTP thành công.' });
            }
            if (fnName === 'apiGetConfig') return resolve({ ok: true, config: { ...DEMO_DB.config } });
            if (fnName === 'apiSaveConfig') {
              Object.assign(DEMO_DB.config, args[1] || {});
              return resolve({ ok: true, config: { ...DEMO_DB.config }, message: 'Đã lưu toàn bộ cài đặt hệ thống.' });
            }
            if (fnName === 'apiGetLogs') return resolve({ ok: true, logs: [...DEMO_DB.logs] });
            if (fnName === 'apiGetSecurityStatus') {
              return resolve({
                ok: true,
                security: {
                  isPrivateSpreadsheet: true,
                  sharingAccess: 'PRIVATE',
                  externalEditorsCount: 0,
                  externalViewersCount: 0,
                  protectedSheetsCount: 9,
                  totalCoreSheets: 9,
                  hiddenSensitiveCount: 3,
                  studentAuthMode: 'EMAIL_OTP_ONLY',
                  legacyStudentAccountsActive: 0,
                  hmacSessionEnabled: true,
                  formulaInjectionGuard: true,
                  keyVersion: DEMO_DB.keyVersion
                }
              });
            }
            if (fnName === 'apiHardenSpreadsheetSecurity') {
              DEMO_DB.securityHardened = true;
              return resolve({
                ok: true,
                message: 'Đã kích hoạt Bảo mật Trang tính 100%: Khóa Private file Sheet, khóa bảo vệ 9/9 bảng dữ liệu, ẩn 3 bảng hệ thống và chuyển toàn bộ sinh viên sang OTP Email!'
              });
            }
            if (fnName === 'apiRotateSecurityKeys') {
              DEMO_DB.keyVersion = String(Number(DEMO_DB.keyVersion) + 1);
              return resolve({
                ok: true,
                token: STATE.token,
                message: 'Đã xoay vòng khóa ký phiên HMAC (v' + DEMO_DB.keyVersion + ') và thu hồi toàn bộ phiên cũ!'
              });
            }
            if (fnName === 'apiBatchRpc') {
              const callList = Array.isArray(args[0]) ? args[0] : [];
              Promise.all(callList.map(c => demoRunGAS(c.action, ...(Array.isArray(c.args) ? c.args : []))))
                .then(results => resolve({ ok: true, results }))
                .catch(err => reject(err));
              return;
            }
            return resolve({ ok: true, message: 'Thao tác hoàn tất (Chế độ Xem trước).' });
          } catch (e) {
            reject(e);
          }
        }, 45);
      });
    }

    /**
     * Thực thi gộp nhiều API đọc dữ liệu vào 1 HTTP Request duy nhất (tự fallback song song nếu backend cũ chưa re-deploy).
     */
    async function runBatchGAS(calls) {
      if (!Array.isArray(calls) || calls.length === 0) return [];
      if (calls.length === 1) {
        const single = await runGAS(calls[0].action, ...(calls[0].args || []));
        return [single];
      }
      try {
        const batchRes = await runGAS('apiBatchRpc', calls);
        if (batchRes && batchRes.ok && Array.isArray(batchRes.results)) {
          return batchRes.results;
        }
      } catch (e) {}
      return Promise.all(calls.map(c => runGAS(c.action, ...(c.args || []))));
    }

    // =========================================================================
    // TIỆN ÍCH GIAO DIỆN CHUNG
    // =========================================================================
    function showLoading(msg = 'Đang xử lý...') {
      document.getElementById('loadingText').textContent = msg;
      document.getElementById('globalLoading').classList.remove('hidden');
    }
    function hideLoading() {
      document.getElementById('globalLoading').classList.add('hidden');
    }

    function toast(msg, type = 'success') {
      const el = document.createElement('div');
      const colors = type === 'error'
        ? 'bg-rose-600 text-white border-rose-500'
        : (type === 'warn' ? 'bg-amber-500 text-white border-amber-400' : 'bg-slate-900 text-white border-slate-700');
      el.className = `${colors} pointer-events-auto border px-4 py-3 rounded-2xl shadow-xl text-xs sm:text-sm font-semibold transition flex items-center gap-2.5`;
      el.textContent = msg;
      document.getElementById('toastContainer').appendChild(el);
      setTimeout(() => el.remove(), 4500);
    }

    // =========================================================================
    // HÀNG ĐỢI LƯU NGẦM (OPTIMISTIC UI + BACKGROUND FIFO QUEUE)
    // Cho phép báo thành công tức thì và thao tác tiếp trong khi hệ thống tự đồng bộ ngầm
    // =========================================================================
    const BG_TASK_QUEUE = {
      items: [],
      running: false,
      activeLabel: '',
      hideTimer: null
    };

    function getBgSyncBadgeEl() {
      let el = document.getElementById('bgSyncStatusPill');
      if (!el) {
        el = document.createElement('div');
        el.id = 'bgSyncStatusPill';
        el.className = 'hidden fixed bottom-4 left-4 z-[95] pointer-events-none flex items-center gap-2.5 px-4 py-2.5 rounded-2xl shadow-xl border text-xs font-bold transition-all';
        document.body.appendChild(el);
      }
      return el;
    }

    function updateBgSyncBadge(state = 'syncing', customText = '') {
      const el = getBgSyncBadgeEl();
      if (BG_TASK_QUEUE.hideTimer) {
        clearTimeout(BG_TASK_QUEUE.hideTimer);
        BG_TASK_QUEUE.hideTimer = null;
      }
      const pendingTotal = BG_TASK_QUEUE.items.length + (BG_TASK_QUEUE.running ? 1 : 0);
      if (state === 'syncing' && pendingTotal > 0) {
        el.className = 'fixed bottom-4 left-4 z-[95] pointer-events-none flex items-center gap-2.5 px-4 py-2.5 rounded-2xl shadow-xl border bg-slate-900/95 text-white border-slate-700 text-xs font-bold transition-all';
        const label = customText || BG_TASK_QUEUE.activeLabel || 'Đang lưu dữ liệu';
        el.innerHTML = `<span class="inline-block w-3.5 h-3.5 border-2 border-blue-400 border-t-transparent rounded-full animate-spin"></span><span>Đang lưu ngầm (${pendingTotal}): ${esc(label)}</span>`;
      } else if (state === 'done') {
        el.className = 'fixed bottom-4 left-4 z-[95] pointer-events-none flex items-center gap-2 px-4 py-2.5 rounded-2xl shadow-xl border bg-emerald-600 text-white border-emerald-500 text-xs font-bold transition-all';
        el.innerHTML = `<span>✓</span><span>${esc(customText || 'Đã đồng bộ xong toàn bộ tác vụ ngầm')}</span>`;
        BG_TASK_QUEUE.hideTimer = setTimeout(() => { el.classList.add('hidden'); }, 2200);
      } else if (state === 'error') {
        el.className = 'fixed bottom-4 left-4 z-[95] pointer-events-none flex items-center gap-2 px-4 py-2.5 rounded-2xl shadow-xl border bg-rose-600 text-white border-rose-500 text-xs font-bold transition-all';
        el.innerHTML = `<span>!</span><span>${esc(customText || 'Có tác vụ lưu ngầm bị lỗi — đã hoàn tác')}</span>`;
        BG_TASK_QUEUE.hideTimer = setTimeout(() => { el.classList.add('hidden'); }, 4000);
      } else {
        el.classList.add('hidden');
      }
    }

    async function drainBgTaskQueue_() {
      if (BG_TASK_QUEUE.running) return;
      BG_TASK_QUEUE.running = true;
      let hadError = false;
      while (BG_TASK_QUEUE.items.length > 0) {
        const task = BG_TASK_QUEUE.items.shift();
        BG_TASK_QUEUE.activeLabel = task.label || 'Đang lưu';
        updateBgSyncBadge('syncing', BG_TASK_QUEUE.activeLabel);
        try {
          const res = await task.fn();
          if (typeof task.onSuccess === 'function') {
            try { task.onSuccess(res); } catch (e) {}
          }
        } catch (err) {
          hadError = true;
          if (typeof task.onError === 'function') {
            try { task.onError(err); } catch (e) {}
          }
          toast(`Lỗi lưu ngầm (${task.label || 'Tác vụ'}): ${err && err.message ? err.message : err}`, 'error');
        }
      }
      BG_TASK_QUEUE.running = false;
      BG_TASK_QUEUE.activeLabel = '';
      updateBgSyncBadge(hadError ? 'error' : 'done');
    }

    function enqueueBgTask({ label, fn, onSuccess, onError, optimisticToast }) {
      if (optimisticToast) toast(optimisticToast, 'success');
      BG_TASK_QUEUE.items.push({ label, fn, onSuccess, onError });
      updateBgSyncBadge('syncing', BG_TASK_QUEUE.activeLabel || label);
      drainBgTaskQueue_();
    }

    window.addEventListener('beforeunload', (e) => {
      if (BG_TASK_QUEUE.running || BG_TASK_QUEUE.items.length > 0) {
        e.preventDefault();
        e.returnValue = 'Hệ thống đang lưu ngầm dữ liệu. Bạn có chắc muốn rời trang?';
      }
    });

    function openModal(id) { document.getElementById(id).classList.remove('hidden'); }
    function closeModal(id) { document.getElementById(id).classList.add('hidden'); }
    function esc(s) {
      return String(s || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
    }

    function toggleMobileSidebar(open) {
      const sb = document.getElementById('appSidebar');
      const bd = document.getElementById('mobileSidebarBackdrop');
      if (!sb || !bd) return;
      if (open) {
        sb.classList.remove('-translate-x-full');
        bd.classList.remove('hidden');
      } else {
        sb.classList.add('-translate-x-full');
        bd.classList.add('hidden');
      }
    }

    function applyBrandingFromConfig(cfg) {
      const c = cfg || {};
      const legacyTitles = ['ĐĂNG KÝ TẠM TRÚ', 'ĐĂNG KÝ TẠM TRÚ KÝ TÚC XÁ'];
      const rawAppTitle = String(c.APP_TITLE || '').trim();
      const appTitle = (!rawAppTitle || legacyTitles.includes(rawAppTitle.toUpperCase()))
        ? 'QUẢN LÝ HỒ SƠ ĐĂNG KÝ TẠM TRÚ'
        : rawAppTitle;
      document.getElementById('loginTitleText').textContent = appTitle;

      if (c.TEN_DON_VI) {
        document.getElementById('loginUnitText').textContent = c.TEN_DON_VI;
        document.getElementById('headerUnitName').textContent = c.TEN_DON_VI;
      }
      if (c.LOGIN_SUBTITLE) document.getElementById('loginSubtitleText').textContent = c.LOGIN_SUBTITLE;

      const rawHint = String(c.LOGIN_HINT || '').trim();
      const hintText = (!rawHint || rawHint.includes('Số định danh cá nhân (CCCD) được cấp'))
        ? 'Sinh viên đăng nhập bảo mật bằng Mã xác thực OTP gửi qua Email sinh viên đã đăng ký.'
        : rawHint;
      document.getElementById('loginHintText').textContent = hintText;

      const rawHeader = String(c.HEADER_TITLE || '').trim();
      const headerTitle = (!rawHeader || rawHeader === 'Quản lý Phiếu Đăng ký Tạm trú (Mẫu CT01 - 2026)' || legacyTitles.includes(rawHeader.toUpperCase()))
        ? 'Quản lý Hồ sơ Đăng ký Tạm trú'
        : rawHeader;
      document.getElementById('headerTitleText').textContent = headerTitle;
      document.title = headerTitle + (c.TEN_DON_VI ? ' - ' + c.TEN_DON_VI : '');
    }

    function getInitialDirectSignPayload() {
      // 1. Ưu tiên đọc từ query URL (trên Cloudflare Pages / GitHub Pages)
      try {
        const sp = new URLSearchParams(window.location.search || '');
        if (sp.get('action') && sp.get('sigToken')) {
          return {
            action: sp.get('action') || '',
            regId: sp.get('regId') || '',
            changeId: sp.get('changeId') || '',
            cccd: sp.get('cccd') || '',
            idx: sp.get('idx') || '',
            sigToken: sp.get('sigToken') || ''
          };
        }
      } catch (e) {}
      // 2. Đọc từ tag JSON được Google Apps Script HtmlService inject
      try {
        const el = document.getElementById('gasDirectSignPayload');
        if (el && el.textContent && !el.textContent.includes('directSignJson')) {
          const parsed = JSON.parse(el.textContent);
          if (parsed && parsed.action) return parsed;
        }
      } catch (e) {}
      return null;
    }

    // =========================================================================
    // ĐĂNG NHẬP SINH VIÊN BẰNG OTP EMAIL & ĐĂNG NHẬP NỘI BỘ ADMIN/STAFF
    // =========================================================================
    function switchLoginAuthMode(mode) {
      const isStudent = mode === 'STUDENT_OTP';
      document.getElementById('studentOtpAuthPanel').classList.toggle('hidden', !isStudent);
      const staffWrap = document.getElementById('staffAuthWrap') || document.getElementById('loginForm');
      if (staffWrap) staffWrap.classList.toggle('hidden', isStudent);
      document.getElementById('authModeStudentBtn').className = isStudent
        ? 'flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl text-xs sm:text-sm font-bold transition bg-white text-blue-900 shadow-sm'
        : 'flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl text-xs sm:text-sm font-semibold transition text-slate-600 hover:text-slate-900';
      document.getElementById('authModeStaffBtn').className = !isStudent
        ? 'flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl text-xs sm:text-sm font-bold transition bg-white text-slate-900 shadow-sm'
        : 'flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl text-xs sm:text-sm font-semibold transition text-slate-600 hover:text-slate-900';
    }

    function toggleLoginPwdVisibility() {
      const inp = document.getElementById('loginPassword');
      inp.type = inp.type === 'password' ? 'text' : 'password';
    }

    function bindSixDigitOtpRow(prefix) {
      const boxes = [];
      for (let i = 0; i < 6; i++) {
        const el = document.getElementById(prefix + i);
        if (el) boxes.push(el);
      }
      boxes.forEach((box, idx) => {
        box.addEventListener('input', (e) => {
          const val = String(e.target.value || '').replace(/[^0-9]/g, '');
          e.target.value = val ? val.slice(-1) : '';
          if (e.target.value && idx < 5) boxes[idx + 1].focus();
        });
        box.addEventListener('keydown', (e) => {
          if (e.key === 'Backspace' && !box.value && idx > 0) {
            boxes[idx - 1].focus();
          }
        });
        box.addEventListener('paste', (e) => {
          e.preventDefault();
          const pasted = ((e.clipboardData || window.clipboardData).getData('text') || '').replace(/[^0-9]/g, '').slice(0, 6);
          if (!pasted) return;
          for (let k = 0; k < 6; k++) {
            boxes[k].value = pasted[k] || '';
          }
          const focusIdx = Math.min(5, pasted.length);
          boxes[focusIdx].focus();
        });
      });
    }

    function initOtpInputsBehavior() {
      bindSixDigitOtpRow('otpDigit');
      bindSixDigitOtpRow('staffOtpDigit');
    }

    function collectOtpCodeFromBoxes() {
      let code = '';
      for (let i = 0; i < 6; i++) {
        const el = document.getElementById('otpDigit' + i);
        code += String(el ? el.value : '').trim();
      }
      return code;
    }

    function clearOtpBoxes() {
      for (let i = 0; i < 6; i++) {
        const el = document.getElementById('otpDigit' + i);
        if (el) el.value = '';
      }
    }

    function stopOtpTimers() {
      if (STATE.otpTimerId) { clearInterval(STATE.otpTimerId); STATE.otpTimerId = null; }
      if (STATE.otpResendTimerId) { clearInterval(STATE.otpResendTimerId); STATE.otpResendTimerId = null; }
    }

    function startOtpCountdowns(expiresSec, cooldownSec) {
      stopOtpTimers();
      STATE.otpRemainSec = expiresSec || 300;
      STATE.otpResendSec = cooldownSec || 60;

      const updateExpText = () => {
        const m = String(Math.floor(STATE.otpRemainSec / 60)).padStart(2, '0');
        const s = String(STATE.otpRemainSec % 60).padStart(2, '0');
        const el = document.getElementById('otpCountdownText');
        if (el) el.textContent = m + ':' + s;
      };
      const updateResendBtn = () => {
        const btn = document.getElementById('btnResendOtp');
        if (!btn) return;
        if (STATE.otpResendSec > 0) {
          btn.disabled = true;
          btn.textContent = 'Gửi lại mã (' + STATE.otpResendSec + 's)';
        } else {
          btn.disabled = false;
          btn.textContent = 'Gửi lại mã OTP mới';
        }
      };

      updateExpText();
      updateResendBtn();

      STATE.otpTimerId = setInterval(() => {
        if (STATE.otpRemainSec > 0) {
          STATE.otpRemainSec--;
          updateExpText();
        } else {
          clearInterval(STATE.otpTimerId);
          STATE.otpTimerId = null;
        }
      }, 1000);

      STATE.otpResendTimerId = setInterval(() => {
        if (STATE.otpResendSec > 0) {
          STATE.otpResendSec--;
          updateResendBtn();
        } else {
          clearInterval(STATE.otpResendTimerId);
          STATE.otpResendTimerId = null;
        }
      }, 1000);
    }

    function backToOtpStep1() {
      stopOtpTimers();
      document.getElementById('otpVerifyForm').classList.add('hidden');
      document.getElementById('otpRequestForm').classList.remove('hidden');
      document.getElementById('otpVerifyError').classList.add('hidden');
    }

    async function requestStudentOtpFlow(identifier) {
      const errBox = document.getElementById('otpRequestError');
      errBox.classList.add('hidden');
      try {
        showLoading('Đang kiểm tra hồ sơ & gửi mã OTP qua Email...');
        const res = await runGAS('apiRequestStudentEmailOtp', identifier);
        if (!res || !res.ok) {
          errBox.textContent = (res && res.message) ? res.message : 'Không thể gửi mã OTP.';
          errBox.classList.remove('hidden');
          return;
        }
        STATE.otpChallengeId = res.challengeId;
        STATE.otpIdentifier = identifier;
        document.getElementById('otpSentMaskedEmail').textContent = res.maskedEmail || identifier;
        document.getElementById('otpSentStudentHint').textContent = res.studentHint || 'Đã gửi mã xác thực OTP';
        document.getElementById('otpRequestForm').classList.add('hidden');
        document.getElementById('otpVerifyForm').classList.remove('hidden');
        document.getElementById('otpVerifyError').classList.add('hidden');
        clearOtpBoxes();
        startOtpCountdowns(res.expiresIn || 300, res.cooldownSeconds || 60);
        setTimeout(() => { const b0 = document.getElementById('otpDigit0'); if (b0) b0.focus(); }, 80);
      } catch (err) {
        errBox.textContent = err.message;
        errBox.classList.remove('hidden');
      } finally {
        hideLoading();
      }
    }

    async function resendStudentOtp() {
      if (!STATE.otpIdentifier) return;
      await requestStudentOtpFlow(STATE.otpIdentifier);
    }

    async function quickDemoFillStudent() {
      switchLoginAuthMode('STUDENT_OTP');
      document.getElementById('otpIdentifierInput').value = 'sinhvien01@gmail.com';
      await requestStudentOtpFlow('sinhvien01@gmail.com');
      const code = DEMO_DB.otpCode || '123456';
      for (let i = 0; i < 6; i++) {
        const box = document.getElementById('otpDigit' + i);
        if (box) box.value = code[i] || '';
      }
    }

    async function quickDemoLoginAdmin() {
      STATE.isPreviewDemo = true;
      showLoading('Đang mở không gian Quản trị viên...');
      const res = await runGAS('apiLogin', 'admin', 'Admin@123', { __demoQuickBypass: true });
      hideLoading();
      if (res && res.ok && res.token) {
        STATE.token = res.token;
        STATE.user = res.user;
        STATE.config = res.config || {};
        safeSetStorage('ktx_ct01_token', res.token, true);
        enterApp();
      }
    }

    // =========================================================================
    // KHỞI ĐỘNG ỨNG DỤNG
    // =========================================================================
    window.addEventListener('DOMContentLoaded', async () => {
      refreshIcons();
      initDrawCanvas();
      initOtpInputsBehavior();
      document.getElementById('exportSignDate').value = new Date().toISOString().slice(0, 10);

      if (isIsolatedPreviewEnvironment()) {
        document.getElementById('previewQuickBar').classList.remove('hidden');
      }

      // Kiểm tra liên kết ký trực tiếp từ Email
      const ds = getInitialDirectSignPayload();
      window.__DIRECT_SIGN__ = ds;
      if (ds && ds.action === 'directSign' && ds.regId && ds.sigToken) {
        await initDirectSignMode(ds.regId, ds.sigToken);
        return;
      }
      if (ds && ds.action === 'signAgreement' && ds.changeId && ds.sigToken) {
        await initAgreementSignMode(ds.changeId, ds.cccd || '', ds.sigToken, ds.idx || '');
        return;
      }
      if (typeof google !== 'undefined' && google.script && google.script.url && google.script.url.getLocation) {
        const handledByLoc = await new Promise(resolve => {
          try {
            google.script.url.getLocation(async loc => {
              const lp = (loc && loc.parameter) ? loc.parameter : {};
              if (lp.action === 'signAgreement' && lp.changeId && lp.sigToken) {
                window.__DIRECT_SIGN__ = lp;
                await initAgreementSignMode(lp.changeId, lp.cccd || '', lp.sigToken, lp.idx || '');
                resolve(true);
              } else if (lp.action === 'directSign' && lp.regId && lp.sigToken) {
                window.__DIRECT_SIGN__ = lp;
                await initDirectSignMode(lp.regId, lp.sigToken);
                resolve(true);
              } else {
                resolve(false);
              }
            });
          } catch (e) { resolve(false); }
        });
        if (handledByLoc) return;
      }

      try {
        const pub = await runGAS('apiGetPublicConfig');
        if (pub && pub.ok) {
          STATE.config = pub.config || {};
          applyBrandingFromConfig(STATE.config);
        }
      } catch (e) {}

      if (STATE.token) {
        try {
          showLoading('Đang xác thực phiên bảo mật HMAC...');
          const res = await runGAS('apiGetSession', STATE.token);
          if (res && res.ok) {
            if (res.token) {
              STATE.token = res.token;
              safeSetStorage('ktx_ct01_token', res.token);
            }
            STATE.user = res.user;
            STATE.config = res.config || STATE.config;
            applyBrandingFromConfig(STATE.config);
            enterApp();
          } else {
            safeRemoveStorage('ktx_ct01_token');
            STATE.token = '';
          }
        } catch (e) {
          safeRemoveStorage('ktx_ct01_token');
          STATE.token = '';
        } finally {
          hideLoading();
        }
      }
    });

    // Submit Bước 1 OTP Sinh viên
    document.getElementById('otpRequestForm').addEventListener('submit', async (e) => {
      e.preventDefault();
      const identifier = document.getElementById('otpIdentifierInput').value.trim();
      if (!identifier) return;
      await requestStudentOtpFlow(identifier);
    });

    // Submit Bước 2 Xác thực 6 số OTP Sinh viên
    document.getElementById('otpVerifyForm').addEventListener('submit', async (e) => {
      e.preventDefault();
      const errBox = document.getElementById('otpVerifyError');
      errBox.classList.add('hidden');
      const otpCode = collectOtpCodeFromBoxes();
      if (otpCode.length !== 6) {
        errBox.textContent = 'Vui lòng nhập đủ 6 chữ số OTP từ Email của bạn.';
        errBox.classList.remove('hidden');
        return;
      }
      try {
        showLoading('Đang xác thực mã OTP một lần...');
        const res = await runGAS('apiVerifyStudentEmailOtp', STATE.otpChallengeId, otpCode);
        if (!res || !res.ok) {
          errBox.textContent = (res && res.message) ? res.message : 'Xác thực OTP không thành công.';
          errBox.classList.remove('hidden');
          if (res && res.expired) backToOtpStep1();
          return;
        }
        stopOtpTimers();
        STATE.token = res.token;
        STATE.user = res.user;
        STATE.config = res.config || STATE.config;
        safeSetStorage('ktx_ct01_token', res.token);
        applyBrandingFromConfig(STATE.config);
        toast('Xác thực OTP thành công! Chào mừng ' + (STATE.user.fullName || 'bạn') + '.');
        enterApp(res.bootstrap || null);
      } catch (err) {
        errBox.textContent = err.message;
        errBox.classList.remove('hidden');
      } finally {
        hideLoading();
      }
    });

    // ----------------- XÁC THỰC 2 LỚP OTP EMAIL QUẢN TRỊ & LƯU PHIÊN 30 NGÀY -----------------
    STATE.staffOtpChallengeId = '';
    STATE.staffSetupTicket = '';
    STATE.staffOtpTimerId = null;
    STATE.staffOtpResendTimerId = null;

    function stopStaffOtpTimers() {
      if (STATE.staffOtpTimerId) { clearInterval(STATE.staffOtpTimerId); STATE.staffOtpTimerId = null; }
      if (STATE.staffOtpResendTimerId) { clearInterval(STATE.staffOtpResendTimerId); STATE.staffOtpResendTimerId = null; }
    }

    function collectStaffOtpCode() {
      let code = '';
      for (let i = 0; i < 6; i++) {
        code += String(document.getElementById('staffOtpDigit' + i)?.value || '').trim();
      }
      return code;
    }

    function clearStaffOtpBoxes() {
      for (let i = 0; i < 6; i++) {
        const el = document.getElementById('staffOtpDigit' + i);
        if (el) el.value = '';
      }
    }

    function backToStaffPasswordStep() {
      stopStaffOtpTimers();
      STATE.staffOtpChallengeId = '';
      document.getElementById('staffOtpVerifyForm')?.classList.add('hidden');
      document.getElementById('loginForm')?.classList.remove('hidden');
      document.getElementById('loginError')?.classList.add('hidden');
      document.getElementById('staffOtpVerifyError')?.classList.add('hidden');
    }

    function showStaffOtpStepUI(res) {
      STATE.staffOtpChallengeId = res.challengeId;
      document.getElementById('loginForm')?.classList.add('hidden');
      document.getElementById('staffOtpVerifyForm')?.classList.remove('hidden');
      document.getElementById('staffOtpVerifyError')?.classList.add('hidden');
      document.getElementById('staffOtpAccountHint').textContent = res.staffHint || 'Xác thực OTP Quản trị viên';
      document.getElementById('staffOtpMaskedEmail').textContent = res.maskedEmail || '';
      clearStaffOtpBoxes();

      // Trong chế độ xem trước độc lập, điền sẵn mã OTP mô phỏng để dễ kiểm thử
      if ((STATE.isPreviewDemo || isIsolatedPreviewEnvironment()) && DEMO_DB.staffOtpCode) {
        for (let i = 0; i < 6; i++) {
          const b = document.getElementById('staffOtpDigit' + i);
          if (b) b.value = DEMO_DB.staffOtpCode[i] || '';
        }
      }

      stopStaffOtpTimers();
      let remain = res.expiresIn || 300;
      let cooldown = res.cooldownSeconds || 60;
      const expEl = document.getElementById('staffOtpCountdownText');
      const resendBtn = document.getElementById('btnResendStaffOtp');

      const renderTimers = () => {
        if (expEl) {
          const mm = String(Math.floor(remain / 60)).padStart(2, '0');
          const ss = String(remain % 60).padStart(2, '0');
          expEl.textContent = mm + ':' + ss;
        }
        if (resendBtn) {
          resendBtn.disabled = cooldown > 0;
          resendBtn.textContent = cooldown > 0 ? `Gửi lại mã (${cooldown}s)` : 'Gửi lại mã OTP mới';
        }
      };
      renderTimers();

      STATE.staffOtpTimerId = setInterval(() => {
        if (remain > 0) { remain--; renderTimers(); }
        else { clearInterval(STATE.staffOtpTimerId); STATE.staffOtpTimerId = null; }
      }, 1000);
      STATE.staffOtpResendTimerId = setInterval(() => {
        if (cooldown > 0) { cooldown--; renderTimers(); }
        else { clearInterval(STATE.staffOtpResendTimerId); STATE.staffOtpResendTimerId = null; }
      }, 1000);

      refreshIcons();
      setTimeout(() => document.getElementById('staffOtpDigit0')?.focus(), 70);
    }

    async function resendStaffLoginOtpUI() {
      if (!STATE.staffOtpChallengeId) return;
      const errBox = document.getElementById('staffOtpVerifyError');
      errBox.classList.add('hidden');
      try {
        showLoading('Hệ thống đang gửi lại mã OTP Quản trị...');
        const res = await runGAS('apiResendStaffLoginOtp', STATE.staffOtpChallengeId);
        if (!res || !res.ok) {
          errBox.textContent = (res && res.message) || 'Không thể gửi lại mã OTP.';
          errBox.classList.remove('hidden');
          return;
        }
        toast(res.message || 'Đã gửi lại mã OTP mới qua Email!');
        showStaffOtpStepUI(res);
      } catch (err) {
        errBox.textContent = err.message;
        errBox.classList.remove('hidden');
      } finally {
        hideLoading();
      }
    }

    // Submit Bước 1: Mật khẩu Quản trị / Chuyên viên -> Bắt buộc chuyển sang xác thực OTP Email
    document.getElementById('loginForm').addEventListener('submit', async (e) => {
      e.preventDefault();
      const errBox = document.getElementById('loginError');
      errBox.classList.add('hidden');
      const u = document.getElementById('loginUsername').value.trim();
      const p = document.getElementById('loginPassword').value;
      try {
        showLoading('Hệ thống đang kiểm tra mật khẩu & gửi mã OTP bảo mật...');
        const res = await runGAS('apiLogin', u, p);
        if (!res || !res.ok) {
          if (res && res.requireOtp) {
            switchLoginAuthMode('STUDENT_OTP');
            document.getElementById('otpIdentifierInput').value = u;
            toast(res.message, 'warn');
            return;
          }
          errBox.textContent = res ? res.message : 'Đăng nhập thất bại.';
          errBox.classList.remove('hidden');
          return;
        }

        // Bắt buộc gửi thẳng mã OTP 6 chữ số tới đúng Email Quản trị / Chuyên viên đã cấu hình sẵn trong sheet Users
        if (res.requireStaffOtp && res.challengeId) {
          toast(res.message || 'Đã gửi mã OTP 6 số tới Email quản trị của bạn!');
          showStaffOtpStepUI(res);
          return;
        }

        // Fallback nếu có token trực tiếp
        if (res.token) {
          STATE.token = res.token;
          STATE.user = res.user;
          STATE.config = res.config || {};
          safeSetStorage('ktx_ct01_token', res.token, true);
          applyBrandingFromConfig(STATE.config);
          enterApp();
        }
      } catch (err) {
        errBox.textContent = err.message;
        errBox.classList.remove('hidden');
      } finally {
        hideLoading();
      }
    });

    // Submit Bước 2: Xác thực 6 số OTP Quản trị & Lưu phiên 30 ngày nếu trình duyệt đã xác nhận
    document.getElementById('staffOtpVerifyForm').addEventListener('submit', async (e) => {
      e.preventDefault();
      const errBox = document.getElementById('staffOtpVerifyError');
      errBox.classList.add('hidden');
      const code = collectStaffOtpCode();
      if (code.length !== 6) {
        errBox.textContent = 'Vui lòng nhập đầy đủ mã OTP gồm 6 chữ số từ Email.';
        errBox.classList.remove('hidden');
        return;
      }
      const remember30d = document.getElementById('chkStaffRemember30d').checked;
      try {
        showLoading('Hệ thống đang xác thực OTP Quản trị...');
        const res = await runGAS('apiVerifyStaffLoginOtp', STATE.staffOtpChallengeId, code, remember30d);
        if (!res || !res.ok) {
          errBox.textContent = (res && res.message) || 'Mã OTP không chính xác.';
          errBox.classList.remove('hidden');
          return;
        }
        stopStaffOtpTimers();
        STATE.token = res.token;
        STATE.user = res.user;
        STATE.config = res.config || {};
        // Nếu trình duyệt đã được xác nhận tin cậy -> Lưu bền vững 30 ngày trong localStorage; ngược lại chỉ giữ trong phiên trình duyệt hiện tại
        safeSetStorage('ktx_ct01_token', res.token, remember30d);
        backToStaffPasswordStep();
        applyBrandingFromConfig(STATE.config);
        toast(remember30d
          ? 'Xác thực OTP thành công! Đã lưu phiên đăng nhập 30 ngày trên trình duyệt này.'
          : 'Xác thực OTP thành công!');
        enterApp();
      } catch (err) {
        errBox.textContent = err.message;
        errBox.classList.remove('hidden');
      } finally {
        hideLoading();
      }
    });

    async function handleLogout() {
      stopAutoRefreshTimer();
      stopOtpTimers();
      stopStaffOtpTimers();
      backToStaffPasswordStep();
      try { await runGAS('apiLogout', STATE.token); } catch (e) {}
      safeRemoveStorage('ktx_ct01_token');
      resetAllClientCaches();
      STATE.token = '';
      STATE.user = null;
      document.getElementById('appView').classList.add('hidden');
      document.getElementById('loginView').classList.remove('hidden');
      document.getElementById('loginPassword').value = '';
      backToOtpStep1();
    }

    function enterApp(portalBootstrap = null) {
      document.getElementById('loginView').classList.add('hidden');
      document.getElementById('appView').classList.remove('hidden');
      applyBrandingFromConfig(STATE.config);

      const fullName = STATE.user.fullName || STATE.user.username || 'Người dùng';
      document.getElementById('headerUserName').textContent = fullName;
      const initials = fullName.trim().split(/\s+/).slice(-2).map(w => w.charAt(0).toUpperCase()).join('') || 'U';
      document.getElementById('headerAvatar').textContent = initials;

      const isStudent = STATE.user.role === 'STUDENT';
      const isAdmin = STATE.user.role === 'ADMIN';
      const isAdminOrStaff = isAdmin || STATE.user.role === 'STAFF';

      const otp30Tag = (isAdminOrStaff && STATE.user.trusted30d) ? ' • Phiên OTP 30 ngày' : (isAdminOrStaff ? ' • OTP Verified' : '');
      const roleLabel = isAdmin ? ('Quản trị viên' + otp30Tag) : (STATE.user.role === 'STAFF' ? ('Chuyên viên' + otp30Tag) : 'Sinh viên • OTP Verified');
      document.getElementById('headerUserRole').textContent = roleLabel;

      // Ẩn nút Đổi mật khẩu và Sidebar quản trị đối với Sinh viên (vì SV dùng Passwordless OTP Email)
      document.getElementById('btnHeaderChangePwd').classList.toggle('hidden', isStudent);
      document.getElementById('appSidebar').classList.toggle('hidden', isStudent);
      document.getElementById('btnMobileMenu').classList.toggle('hidden', isStudent);

      const nav = document.getElementById('mainNav');
      let groups = [];
      if (isStudent) {
        groups = [
          { title: 'Cổng Sinh viên', items: [{ id: 'student-portal', label: 'Hồ sơ tạm trú của tôi', icon: 'file-signature' }] }
        ];
      } else if (STATE.user.role === 'STAFF') {
        groups = [
          {
            title: 'Nghiệp vụ Hồ sơ',
            items: [
              { id: 'review', label: 'Duyệt hồ sơ CT01', icon: 'check-square' },
              { id: 'residence-status', label: 'Tình hình tạm trú', icon: 'scan-search' },
              { id: 'batches', label: 'Tạo & Xuất CT01', icon: 'folder-plus' },
              { id: 'extend', label: 'Gia hạn tạm trú', icon: 'calendar-plus' },
              { id: 'delete-temp', label: 'Xóa tạm trú ra trường', icon: 'user-minus' },
              { id: 'change-head', label: 'Thay đổi chủ hộ', icon: 'users' }
            ]
          },
          {
            title: 'Tra cứu & Xuất Excel',
            items: [
              { id: 'students', label: 'Data Sinh viên', icon: 'graduation-cap' }
            ]
          }
        ];
      } else {
        groups = [
          {
            title: 'Nghiệp vụ Hồ sơ',
            items: [
              { id: 'review', label: 'Duyệt hồ sơ CT01', icon: 'check-square' },
              { id: 'residence-status', label: 'Tình hình tạm trú', icon: 'scan-search' },
              { id: 'batches', label: 'Tạo & Xuất CT01', icon: 'folder-plus' },
              { id: 'extend', label: 'Gia hạn tạm trú', icon: 'calendar-plus' },
              { id: 'delete-temp', label: 'Xóa tạm trú ra trường', icon: 'user-minus' },
              { id: 'change-head', label: 'Thay đổi chủ hộ', icon: 'users' }
            ]
          },
          {
            title: 'Dữ liệu Nguồn',
            items: [
              { id: 'rooms', label: 'Phòng & Chủ hộ', icon: 'building-2' },
              { id: 'students', label: 'Data Sinh viên', icon: 'graduation-cap' }
            ]
          },
          {
            title: 'Hệ thống & Bảo mật',
            items: [
              { id: 'users', label: 'Tài khoản nội bộ', icon: 'user-cog' },
              { id: 'config', label: 'Cài đặt & Bảo mật 100%', icon: 'shield-check' }
            ]
          }
        ];
      }

      const flatTabs = [];
      nav.innerHTML = groups.map(g => {
        const btns = g.items.map(t => {
          flatTabs.push(t);
          return `
            <button type="button" onclick="switchTab('${t.id}')" id="nav-${t.id}" class="nav-item-btn">
              <i data-lucide="${t.icon}" class="w-4 h-4 shrink-0"></i>
              <span class="truncate">${t.label}</span>
            </button>
          `;
        }).join('');
        return `
          <div class="mb-3">
            <div class="px-3 py-1.5 text-[10.5px] font-extrabold uppercase tracking-wider text-slate-400">${g.title}</div>
            <div class="space-y-1">${btns}</div>
          </div>
        `;
      }).join('');

      document.getElementById('createBatchCard').classList.toggle('hidden', !isAdminOrStaff);
      document.getElementById('stuAdminActions').classList.toggle('hidden', !isAdmin);
      document.getElementById('roomAdminActions').classList.toggle('hidden', !isAdmin);
      document.getElementById('roomCatalogCard').classList.toggle('hidden', !isAdmin);
      document.getElementById('createHeadChangeCard').classList.toggle('hidden', !isAdminOrStaff);
      document.getElementById('stuBulkStatusBar').classList.toggle('hidden', !isAdmin);
      document.getElementById('btnBatchDeleteReg').classList.toggle('hidden', !isAdminOrStaff);

      refreshIcons();

      let requestedUrlTab = '';
      try { requestedUrlTab = new URLSearchParams(window.location.search || '').get('tab') || ''; } catch (e) {}

      if (isStudent && portalBootstrap && portalBootstrap.ok) {
        STATE.activeTabId = 'student-portal';
        document.querySelectorAll('.tab-panel').forEach(p => p.classList.add('hidden'));
        document.getElementById('tab-student-portal').classList.remove('hidden');
        renderStudentPortalData(portalBootstrap);
        if (requestedUrlTab === 'residence-status') {
          switchStudentSubView('RESIDENCE');
        }
      } else if (flatTabs.length > 0) {
        const targetTab = (requestedUrlTab && flatTabs.some(t => t.id === requestedUrlTab))
          ? requestedUrlTab
          : flatTabs[0].id;
        switchTab(targetTab);
        if (isStudent && requestedUrlTab === 'residence-status') {
          switchStudentSubView('RESIDENCE');
        }
        if (isAdminOrStaff) {
          scheduleAdminPrewarm();
        }
      }
      startAutoRefreshTimer();
    }

    const TAB_DATASETS_MAP = {
      'review': ['roomList', 'batches', 'allRegistrations'],
      'residence-status': ['roomList', 'adminResidenceOverview'],
      'batches': ['roomList', 'students', 'rooms', 'batches'],
      'extend': ['roomList', 'students', 'rooms', 'batches'],
      'delete-temp': ['roomList', 'students', 'rooms', 'batches'],
      'rooms': ['roomList', 'students', 'rooms'],
      'change-head': ['roomList', 'students', 'rooms', 'headChanges'],
      'students': ['roomList', 'students'],
      'users': ['users'],
      'config': ['securityStatus', 'config', 'logs']
    };

    const DATASET_RPC_SPEC = {
      roomList: () => ({ action: 'apiGetRoomList', args: [STATE.token] }),
      students: () => ({ action: 'apiGetStudents', args: [STATE.token] }),
      rooms: () => ({ action: 'apiGetRooms', args: [STATE.token] }),
      batches: () => ({ action: 'apiGetBatches', args: [STATE.token] }),
      allRegistrations: () => ({ action: 'apiGetRegistrations', args: [STATE.token, { batchId: 'ALL', status: 'ALL', room: 'ALL' }] }),
      adminResidenceOverview: () => ({ action: 'apiGetAdminResidenceOverview', args: [STATE.token] }),
      headChanges: () => ({ action: 'apiGetHeadChanges', args: [STATE.token] }),
      users: () => ({ action: 'apiGetUsers', args: [STATE.token] }),
      config: () => ({ action: 'apiGetConfig', args: [STATE.token] }),
      securityStatus: () => ({ action: 'apiGetSecurityStatus', args: [STATE.token] }),
      logs: () => ({ action: 'apiGetLogs', args: [STATE.token] })
    };

    function applyDatasetPayload(key, res) {
      if (!res || res.ok === false) return;
      if (key === 'roomList') {
        STATE.roomList = res.roomList || [];
        markCacheFresh('roomList');
        populateAllRoomDropdowns();
        renderRoomCatalogChips();
        renderRoomBatchPicker();
      } else if (key === 'students') {
        STATE.students = res.students || [];
        STATE.registeredKeys = res.registeredKeys || { ids: {}, cccds: {}, mssvs: {} };
        markCacheFresh('students');
        const badge = document.getElementById('stuTotalBadge');
        if (badge) badge.textContent = STATE.students.length + ' sinh viên';
      } else if (key === 'rooms') {
        STATE.rooms = res.rooms || [];
        markCacheFresh('rooms');
        const badge = document.getElementById('roomTotalBadge');
        if (badge) badge.textContent = STATE.rooms.length + ' phòng';
      } else if (key === 'batches') {
        STATE.batches = res.batches || [];
        markCacheFresh('batches');
        syncFilterRegBatchSelect();
      } else if (key === 'allRegistrations') {
        STATE.allRegistrations = res.registrations || [];
        markCacheFresh('allRegistrations');
      } else if (key === 'adminResidenceOverview') {
        applyAdminResidenceOverviewResponse(res);
        markCacheFresh('adminResidenceOverview');
      } else if (key === 'headChanges') {
        STATE.headChanges = res.items || [];
        markCacheFresh('headChanges');
      } else if (key === 'users') {
        STATE.users = res.users || [];
        markCacheFresh('users');
      } else if (key === 'config') {
        applyLoadedConfigToForm(res.config || {});
        markCacheFresh('config');
      } else if (key === 'securityStatus') {
        if (res.security) {
          STATE.securityStatus = res.security;
          renderSecurityAuditCards(res.security);
          markCacheFresh('securityStatus');
        }
      } else if (key === 'logs') {
        STATE.logs = res.logs || [];
        markCacheFresh('logs');
      }
    }

    function renderActiveTabFromCache(tabId) {
      if (tabId === 'review') {
        populateAllRoomDropdowns();
        syncFilterRegBatchSelect();
        applyLocalRegistrationsFilterAndRender();
      } else if (tabId === 'residence-status') {
        populateResBlockAndRoomDropdowns();
        renderAdminResidenceStats();
        renderAdminResidenceTable();
      } else if (tabId === 'batches') {
        populateAllRoomDropdowns();
        renderBatchesList();
        renderSingleStudentSelect();
        renderMultiStudentPicker();
        renderRoomBatchPicker();
      } else if (tabId === 'extend') {
        renderExtendStudentPicker();
        renderExtendRoomPicker();
        renderExtendBatchesList();
      } else if (tabId === 'delete-temp') {
        renderDeleteTempStudentPicker();
        renderDeleteTempRoomPicker();
        renderDeleteTempBatchesList();
      } else if (tabId === 'rooms') {
        populateAllRoomDropdowns();
        renderRoomCatalogChips();
        renderRoomsTable();
      } else if (tabId === 'change-head') {
        populateAllRoomDropdowns();
        renderHeadChangesList(STATE.headChanges || []);
      } else if (tabId === 'students') {
        populateAllRoomDropdowns();
        renderStudentsTable();
      } else if (tabId === 'users') {
        renderUsersTable();
      } else if (tabId === 'config') {
        if (STATE.securityStatus) renderSecurityAuditCards(STATE.securityStatus);
        renderLogsTable(STATE.logs || []);
      }
    }

    async function fetchDatasetsBatch(keys, showSpin = false, spinMsg = 'Đang tải dữ liệu...') {
      const validKeys = keys.filter(k => DATASET_RPC_SPEC[k]);
      if (validKeys.length === 0) return;
      try {
        if (showSpin) showLoading(spinMsg);
        const calls = validKeys.map(k => DATASET_RPC_SPEC[k]());
        const results = await runBatchGAS(calls);
        validKeys.forEach((k, idx) => applyDatasetPayload(k, results[idx]));
      } catch (err) {
        if (showSpin) toast(err.message, 'error');
      } finally {
        if (showSpin) hideLoading();
      }
    }

    function scheduleAdminPrewarm() {
      if (STATE._prewarmTimer) clearTimeout(STATE._prewarmTimer);
      STATE._prewarmTimer = setTimeout(async () => {
        if (!STATE.token || !STATE.user || STATE.user.role === 'STUDENT') return;
        const coreKeys = ['roomList', 'batches', 'allRegistrations', 'adminResidenceOverview', 'students', 'rooms'];
        const missing = coreKeys.filter(k => !STATE._loaded[k]);
        if (missing.length > 0) {
          await fetchDatasetsBatch(missing, false);
          renderActiveTabFromCache(STATE.activeTabId);
        }
        refreshDataSvSyncStatusUI();
      }, 280);
    }

    async function switchTab(tabId) {
      STATE.activeTabId = tabId;
      toggleMobileSidebar(false);
      document.querySelectorAll('.tab-panel').forEach(p => p.classList.add('hidden'));
      document.querySelectorAll('.nav-item-btn').forEach(b => b.classList.remove('active'));
      const panel = document.getElementById('tab-' + tabId);
      const btn = document.getElementById('nav-' + tabId);
      if (panel) panel.classList.remove('hidden');
      if (btn) btn.classList.add('active');

      if (tabId === 'student-portal') {
        if (STATE.studentProfile && isCacheFresh('studentPortal')) {
          return;
        }
        await loadStudentPortal();
        return;
      }

      const needed = TAB_DATASETS_MAP[tabId] || [];
      const missing = needed.filter(k => !STATE._loaded[k]);
      const stale = needed.filter(k => STATE._loaded[k] && !isCacheFresh(k));

      if (missing.length === 0) {
        // 0ms Instant Render từ bộ nhớ RAM (không quay loading!)
        renderActiveTabFromCache(tabId);
        if (stale.length > 0) {
          // Làm mới ngầm Stale-While-Revalidate không chặn thao tác
          fetchDatasetsBatch(stale, false).then(() => {
            if (STATE.activeTabId === tabId) renderActiveTabFromCache(tabId);
          });
        }
        return;
      }

      // Lần đầu tiên chưa có trong RAM: gom tất cả bảng cần thiết vào 1 HTTP Request duy nhất!
      await fetchDatasetsBatch(missing, true, 'Đang đồng bộ nhanh dữ liệu...');
      if (STATE.activeTabId === tabId) {
        renderActiveTabFromCache(tabId);
      }
    }

    // =========================================================================
    // TRUNG TÂM BẢO MẬT TRANG TÍNH 100% (ADMIN)
    // =========================================================================
    function renderSecurityAuditCards(sec) {
      const box = document.getElementById('securityAuditCards');
      if (!box || !sec) return;
      box.innerHTML = `
          <div class="bg-white/10 border border-white/15 rounded-xl p-3.5">
            <div class="text-[11px] text-blue-200">Quyền truy cập File Sheet</div>
            <div class="text-sm font-extrabold ${sec.isPrivateSpreadsheet ? 'text-emerald-300' : 'text-amber-300'} mt-1">
              ${sec.isPrivateSpreadsheet ? 'PRIVATE 100%' : ('CẦN KHÓA (' + esc(sec.sharingAccess) + ')')}
            </div>
            <div class="text-[11px] text-slate-300 mt-0.5">Không lộ ID • Không link công khai</div>
          </div>
          <div class="bg-white/10 border border-white/15 rounded-xl p-3.5">
            <div class="text-[11px] text-blue-200">Khóa vùng SheetProtection</div>
            <div class="text-sm font-extrabold text-emerald-300 mt-1">
              Đã khóa ${sec.protectedSheetsCount}/${sec.totalCoreSheets} bảng lõi
            </div>
            <div class="text-[11px] text-slate-300 mt-0.5">Đã ẩn ${sec.hiddenSensitiveCount}/3 bảng nhạy cảm</div>
          </div>
          <div class="bg-white/10 border border-white/15 rounded-xl p-3.5">
            <div class="text-[11px] text-blue-200">Xác thực Sinh viên</div>
            <div class="text-sm font-extrabold text-emerald-300 mt-1">100% OTP EMAIL</div>
            <div class="text-[11px] text-slate-300 mt-0.5">${sec.legacyStudentAccountsActive > 0 ? ('Còn ' + sec.legacyStudentAccountsActive + ' TK cũ chờ khóa') : 'Đã tắt toàn bộ mật khẩu CCCD cũ'}</div>
          </div>
          <div class="bg-white/10 border border-white/15 rounded-xl p-3.5">
            <div class="text-[11px] text-blue-200">Phiên HMAC &amp; Chống Injection</div>
            <div class="text-sm font-extrabold text-emerald-300 mt-1">HMAC-SHA256 (v${esc(sec.keyVersion || '1')})</div>
            <div class="text-[11px] text-slate-300 mt-0.5">Chặn =IMPORTRANGE / công thức độc</div>
          </div>
        `;
    }

    async function loadSecurityStatus() {
      try {
        const res = await runGAS('apiGetSecurityStatus', STATE.token);
        if (!res || !res.ok || !res.security) return;
        STATE.securityStatus = res.security;
        markCacheFresh('securityStatus');
        renderSecurityAuditCards(res.security);
      } catch (e) {}
    }

    async function hardenSpreadsheetSecurityUI() {
      const ok = await uiConfirm(
        'Hệ thống sẽ thực hiện đồng bộ 4 lớp khóa bảo vệ:\n' +
        '1. Đưa file Google Sheets & thư mục chữ ký về chế độ PRIVATE 100%.\n' +
        '2. Khóa chỉnh sửa (SheetProtection) toàn bộ 9 bảng dữ liệu (chỉ Chủ sở hữu được sửa).\n' +
        '3. Ẩn các bảng nhạy cảm (Users, Config, Logs) khỏi giao diện trang tính.\n' +
        '4. Vô hiệu hóa toàn bộ mật khẩu CCCD cũ của sinh viên, chuyển 100% sang OTP Email.',
        'Kích hoạt Khóa Bảo mật Trang tính 100%',
        'Kích hoạt ngay'
      );
      if (!ok) return;
      try {
        showLoading('Đang khóa bảo vệ toàn bộ trang tính & thư mục chữ ký...');
        const res = await runGAS('apiHardenSpreadsheetSecurity', STATE.token);
        toast(res.message);
        await loadSecurityStatus();
        loadLogs();
      } catch (err) { toast(err.message, 'error'); } finally { hideLoading(); }
    }

    async function rotateSecurityKeysUI() {
      const ok = await uiConfirm(
        'Thao tác này sẽ nâng phiên bản khóa ký phiên HMAC-SHA256 và đăng xuất tức thì mọi thiết bị khác đang giữ phiên đăng nhập cũ. Bạn vẫn giữ phiên làm việc hiện tại.',
        'Xoay vòng Khóa Bảo mật Phiên',
        'Xoay vòng khóa',
        true
      );
      if (!ok) return;
      try {
        showLoading('Đang xoay vòng khóa bảo mật toàn hệ thống...');
        const res = await runGAS('apiRotateSecurityKeys', STATE.token);
        if (res && res.token) {
          STATE.token = res.token;
          safeSetStorage('ktx_ct01_token', res.token);
        }
        toast(res.message);
        await loadSecurityStatus();
      } catch (err) { toast(err.message, 'error'); } finally { hideLoading(); }
    }

    // =========================================================================
    // CỔNG SINH VIÊN
    // =========================================================================
    async function loadStudentPortal() {
      try {
        showLoading('Đang tải hồ sơ cư trú của bạn...');
        const res = await runGAS('apiGetStudentPortal', STATE.token);
        renderStudentPortalData(res);
      } catch (err) {
        toast(err.message, 'error');
      } finally {
        hideLoading();
      }
    }

    function renderStudentProfileCardHtml(s) {
      if (!s) return;
      const permAddr = cleanPermanentAddressResult_((STATE.studentResidenceReport && STATE.studentResidenceReport.PermanentAddress) || '');
      document.getElementById('stuProfileCard').innerHTML = `
        <div class="flex justify-between py-2 border-b border-slate-100"><span class="text-slate-500">MSSV:</span><span class="font-mono font-extrabold text-slate-900">${esc(s.Mssv || '-')}</span></div>
        <div class="flex justify-between py-2 border-b border-slate-100"><span class="text-slate-500">Họ và tên:</span><span class="font-bold text-slate-900">${esc(s.FullName)}</span></div>
        <div class="flex justify-between py-2 border-b border-slate-100"><span class="text-slate-500">Ngày sinh / GT:</span><span class="font-medium">${esc(s.Dob)} • ${esc(s.Gender)}</span></div>
        <div class="flex justify-between py-2 border-b border-slate-100"><span class="text-slate-500">Số ĐDCN:</span><span class="font-mono font-bold text-blue-800">${esc(s.Cccd)}</span></div>
        <div class="flex justify-between py-2 border-b border-slate-100"><span class="text-slate-500">Phòng KTX:</span><span class="font-extrabold text-blue-700">Phòng ${esc(s.Room || '-')}</span></div>
        <div class="flex justify-between py-2 border-b border-slate-100"><span class="text-slate-500">Số điện thoại:</span><span class="font-medium">${esc(s.Phone || '-')}</span></div>
        <div class="flex justify-between py-2 border-b border-slate-100"><span class="text-slate-500">Email OTP:</span><span class="font-medium text-xs break-all text-right max-w-[180px]">${esc(s.Email || 'Chưa cập nhật')}</span></div>
        <div class="flex justify-between py-2 border-b border-slate-100"><span class="text-slate-500">TT Tạm trú:</span><span class="font-bold text-indigo-700 text-right max-w-[190px]">${esc(s.TempResStatus || 'Chưa cập nhật')}</span></div>
        <div class="flex justify-between py-2 border-b border-slate-100"><span class="text-slate-500">Hết hạn tạm trú:</span><span class="font-semibold">${esc(s.TempResExpiry || (STATE.studentResidenceReport && STATE.studentResidenceReport.DetectedExpiry) || '-')}</span></div>
        <div class="py-2 space-y-1">
          <div class="text-slate-500 text-xs">Địa chỉ thường trú:</div>
          <div class="font-semibold text-xs text-slate-800 leading-relaxed">${esc(permAddr || 'Chưa cập nhật qua ảnh tạm trú')}</div>
        </div>
      `;
    }

    function renderStudentPortalData(res) {
      markCacheFresh('studentPortal');
      if (!res || !res.student) return;
      const s = res.student;
      STATE.config = res.config || STATE.config;
      STATE.studentProfile = s;
      if (s.FullName && STATE.user) {
        STATE.user.fullName = s.FullName;
        const hName = document.getElementById('headerUserName');
        const hAva = document.getElementById('headerAvatar');
        if (hName) hName.textContent = s.FullName;
        if (hAva) {
          hAva.textContent = s.FullName.trim().split(/\s+/).slice(-2).map(w => w.charAt(0).toUpperCase()).join('') || 'SV';
        }
      }
      STATE.studentResidenceReport = res.residenceReport || null;
      renderStudentResidenceSection();

      renderStudentProfileCardHtml(s);

      const canEdit = String(STATE.config.ALLOW_STUDENT_EDIT_CONTACT).toUpperCase() === 'TRUE';
      document.getElementById('stuContactEditWrap').classList.toggle('hidden', !canEdit);
      if (canEdit) {
        document.getElementById('stuEditPhone').value = s.Phone || '';
        document.getElementById('stuEditEmail').value = s.Email || '';
      }

      const agrs = res.agreements || [];
      const agrBox = document.getElementById('stuAgreementBox');
      if (agrBox) {
        if (agrs.length === 0) {
          agrBox.innerHTML = '';
        } else {
          STATE.studentAgreements = agrs;
          agrBox.innerHTML = '<div class="font-extrabold text-slate-900 pt-2 border-t border-slate-200">Bản thỏa thuận thay đổi chủ hộ phòng bạn</div>' +
            agrs.map(a => {
              const me = a.Me || {};
              const hasSigned = Boolean(me.SignedAt || me.SignatureDataUrl);
              const isDone = a.Status === 'THAY_DOI_THANH_CONG';
              const stText = isDone ? 'Thay đổi chủ hộ thành công' : (a.Status === 'DA_GUI_DVC' ? 'Đã gửi hồ sơ dịch vụ công' : 'Chờ ký / Chờ Admin duyệt');
              return `
                <div class="card-elevated border-violet-200 p-4 space-y-2.5">
                  <div class="flex flex-wrap items-center justify-between gap-2">
                    <div class="font-bold text-slate-900 text-sm">Phòng ${esc(a.RoomName)} • Mã: ${esc(a.ChangeId)}</div>
                    <span class="px-2.5 py-0.5 rounded-full text-xs font-bold ${isDone ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'}">${esc(stText)}</span>
                  </div>
                  <div class="text-xs text-slate-600">Chủ hộ cũ: <b>${esc(a.OldHeadName || '-')}</b> → Chủ hộ mới: <b class="text-emerald-700">${esc(a.NewHeadName)}</b></div>
                  <div class="flex flex-wrap items-center gap-2 pt-1">
                    ${!isDone ? `<button type="button" onclick="openStudentPortalAgreementSignModal('${a.ChangeId}')" class="px-4 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold">${hasSigned ? 'Ký lại Bản thỏa thuận' : 'Ký Bản thỏa thuận ngay'}</button>` : ''}
                    ${a.AgreementPdfUrl ? `<a href="${esc(a.AgreementPdfUrl)}" target="_blank" class="px-3 py-1.5 bg-purple-600 text-white rounded-xl text-xs font-bold">Xem Bản thỏa thuận PDF</a>` : ''}
                    <span class="text-xs ${hasSigned ? 'text-emerald-700 font-bold' : 'text-amber-700'}">${hasSigned ? ('Đã ký lúc ' + esc(me.SignedAt)) : 'Bạn chưa ký'}</span>
                  </div>
                </div>
              `;
            }).join('');
        }
      }

      const listEl = document.getElementById('stuRegList');
      if (!res.registrations || res.registrations.length === 0) {
        listEl.innerHTML = `<div class="card-elevated p-10 text-center text-slate-500 text-sm">Hiện tại bạn chưa có đợt hồ sơ đăng ký tạm trú nào cần ký xác nhận.</div>`;
        return;
      }

      STATE.registrations = res.registrations;
      listEl.innerHTML = res.registrations.map(r => {
        const meta = STATUS_META[r.Status] || { label: r.Status, cls: 'bg-slate-100' };
        const typeBadge = r.RegType === 'CHU_HO_MOI'
          ? '<span class="px-2.5 py-0.5 rounded-lg bg-emerald-50 text-emerald-700 border border-emerald-200 text-[11px] font-bold">Chủ hộ mới</span>'
          : '<span class="px-2.5 py-0.5 rounded-lg bg-blue-50 text-blue-700 border border-blue-200 text-[11px] font-bold">Thành viên trong hộ</span>';
        const canSign = ['CHO_KY', 'THU_HOI', 'YEU_CAU_BO_SUNG'].includes(r.Status);
        const canRecall = r.Status === 'DA_GUI';

        return `
          <div class="card-elevated p-5 space-y-4">
            <div class="flex flex-wrap items-start justify-between gap-2">
              <div>
                <div class="font-extrabold text-slate-900 flex flex-wrap items-center gap-2">${esc(r.BatchName)} ${typeBadge}</div>
                <div class="text-xs text-slate-500 mt-1">Phòng: <b class="text-slate-700">${esc(r.Room || '-')}</b> • Mã hồ sơ: <span class="font-mono">${esc(r.RegId)}</span></div>
              </div>
              <span class="px-3 py-1 rounded-full text-xs font-bold ${meta.cls}">${meta.label}</span>
            </div>

            <div class="grid grid-cols-2 sm:grid-cols-4 gap-2 text-center text-[11px]">
              ${renderStepBox(1, 'Khởi tạo hồ sơ', true)}
              ${renderStepBox(2, 'SV ký & gửi', ['DA_GUI', 'DU_HO_SO'].includes(r.Status))}
              ${renderStepBox(3, 'Chuyên viên duyệt', r.Status === 'DU_HO_SO')}
              ${renderStepBox(4, 'Xuất phiếu CT01', Boolean(r.PdfUrl))}
            </div>

            ${r.Status === 'YEU_CAU_BO_SUNG' ? `
              <div class="text-xs bg-rose-50 border border-rose-200 text-rose-800 rounded-xl p-3.5">
                <div class="font-bold mb-0.5">Chuyên viên trả hồ sơ &amp; yêu cầu làm lại:</div>
                <div>${esc(r.StaffNote || 'Vui lòng kiểm tra lại thông tin và ký gửi lại.')}</div>
              </div>
            ` : ''}

            ${r.Status === 'DU_HO_SO' ? `<div class="text-xs bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-xl p-3 font-medium">Hồ sơ đã được chuyên viên tích duyệt <b>Đủ hồ sơ</b>.</div>` : ''}

            <div class="flex flex-wrap items-center gap-2 pt-1">
              ${canSign ? `<button type="button" onclick="openSignModal('${r.RegId}')" class="px-4 py-2.5 bg-blue-700 hover:bg-blue-800 text-white rounded-xl text-xs sm:text-sm font-bold shadow-sm">${r.Status === 'YEU_CAU_BO_SUNG' ? 'Ký lại & Gửi lại hồ sơ' : (r.Status === 'THU_HOI' ? 'Ký lại & Gửi hồ sơ' : 'Kiểm tra & Ký gửi hồ sơ')}</button>` : ''}
              ${canRecall ? `<button type="button" onclick="recallMySubmission('${r.RegId}')" class="px-4 py-2.5 bg-amber-500 hover:bg-amber-600 text-white rounded-xl text-xs sm:text-sm font-bold">Thu hồi để ký lại</button>` : ''}
              <button type="button" onclick="openCT01Preview('${r.RegId}')" class="px-3.5 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs sm:text-sm font-semibold">Xem trước CT01</button>
              <button type="button" onclick="printOneRegUI('${r.RegId}')" class="px-3.5 py-2.5 bg-slate-800 hover:bg-slate-900 text-white rounded-xl text-xs sm:text-sm font-semibold">In phiếu A4</button>
              ${r.PdfUrl ? `<a href="${esc(r.PdfUrl)}" target="_blank" class="px-3.5 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs sm:text-sm font-bold">Tải PDF cá nhân</a>` : ''}
            </div>
          </div>
        `;
      }).join('');
    }

    function renderStepBox(num, title, done) {
      return `<div class="p-2.5 rounded-xl border ${done ? 'bg-emerald-50 border-emerald-300 text-emerald-800 font-bold' : 'bg-slate-50 border-slate-200 text-slate-400'}"><div class="text-xs font-extrabold mb-0.5">${done ? '✓' : ('0' + num)}</div><div>${title}</div></div>`;
    }

    async function saveStudentContact() {
      try {
        showLoading('Đang lưu thông tin liên hệ...');
        const res = await runGAS('apiStudentUpdateContact', STATE.token, document.getElementById('stuEditPhone').value.trim(), document.getElementById('stuEditEmail').value.trim());
        toast(res.message);
        loadStudentPortal();
      } catch (err) { toast(err.message, 'error'); } finally { hideLoading(); }
    }

    async function recallMySubmission(regId) {
      const ok = await uiConfirm('Bạn muốn thu hồi hồ sơ đã gửi (chưa được duyệt) để chỉnh sửa hoặc ký lại?', 'Thu hồi hồ sơ tạm trú', 'Thu hồi ngay');
      if (!ok) return;
      try {
        showLoading('Đang thu hồi hồ sơ...');
        const res = await runGAS('apiStudentRecallSubmission', STATE.token, regId);
        toast(res.message);
        loadStudentPortal();
      } catch (err) { toast(err.message, 'error'); } finally { hideLoading(); }
    }

    // =========================================================================
    // ENGINE TÁCH NỀN CHỮ KÝ (SINH VIÊN & BAN QUẢN LÝ KTX)
    // =========================================================================
    function processSignatureImage(img, threshold, inkMode) {
      const maxDim = 600;
      const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
      const w = Math.max(1, Math.round(img.width * scale));
      const h = Math.max(1, Math.round(img.height * scale));
      const off = document.createElement('canvas');
      off.width = w; off.height = h;
      const ctx = off.getContext('2d');
      ctx.drawImage(img, 0, 0, w, h);
      const imgData = ctx.getImageData(0, 0, w, h);
      const d = imgData.data;
      const feather = 28;

      for (let i = 0; i < d.length; i += 4) {
        const r = d[i], g = d[i + 1], b = d[i + 2], a = d[i + 3];
        if (a < 10) { d[i + 3] = 0; continue; }
        const lum = 0.299 * r + 0.587 * g + 0.114 * b;
        if (lum >= threshold) {
          d[i + 3] = 0;
        } else {
          let newAlpha = 255;
          if (lum > threshold - feather) newAlpha = Math.round(((threshold - lum) / feather) * 255);
          d[i + 3] = Math.min(a, newAlpha);
          if (inkMode === 'BLUE') { d[i] = 11; d[i + 1] = 46; d[i + 2] = 138; }
          else if (inkMode === 'BLACK') { d[i] = 17; d[i + 1] = 24; d[i + 2] = 39; }
        }
      }
      ctx.putImageData(imgData, 0, 0);
      return trimTransparentCanvas(off);
    }

    function trimTransparentCanvas(sourceCanvas) {
      const w = sourceCanvas.width, h = sourceCanvas.height;
      const data = sourceCanvas.getContext('2d').getImageData(0, 0, w, h).data;
      let minX = w, minY = h, maxX = -1, maxY = -1;
      for (let y = 0; y < h; y++) {
        for (let x = 0; x < w; x++) {
          if (data[(y * w + x) * 4 + 3] > 20) {
            if (x < minX) minX = x; if (x > maxX) maxX = x;
            if (y < minY) minY = y; if (y > maxY) maxY = y;
          }
        }
      }
      if (maxX < minX || maxY < minY) return '';
      const pad = 8;
      const cw = Math.min(w, maxX - minX + 1 + pad * 2);
      const ch = Math.min(h, maxY - minY + 1 + pad * 2);
      const sx = Math.max(0, minX - pad), sy = Math.max(0, minY - pad);
      const ratio = Math.min(1, 360 / cw, 160 / ch);
      const out = document.createElement('canvas');
      out.width = Math.max(1, Math.round(cw * ratio));
      out.height = Math.max(1, Math.round(ch * ratio));
      out.getContext('2d').drawImage(sourceCanvas, sx, sy, cw, ch, 0, 0, out.width, out.height);
      return out.toDataURL('image/png');
    }

    let isDrawing = false, drawCtx = null;
    function initDrawCanvas() {
      const canvas = document.getElementById('drawCanvas');
      if (!canvas) return;
      drawCtx = canvas.getContext('2d');
      function getPos(e) {
        const rect = canvas.getBoundingClientRect();
        const clientX = e.touches ? e.touches[0].clientX : e.clientX;
        const clientY = e.touches ? e.touches[0].clientY : e.clientY;
        return { x: (clientX - rect.left) * (canvas.width / rect.width), y: (clientY - rect.top) * (canvas.height / rect.height) };
      }
      const start = (e) => {
        e.preventDefault(); isDrawing = true;
        const p = getPos(e);
        drawCtx.beginPath(); drawCtx.moveTo(p.x, p.y);
        drawCtx.lineCap = 'round'; drawCtx.lineJoin = 'round';
        drawCtx.strokeStyle = document.getElementById('drawColor').value;
        drawCtx.lineWidth = parseFloat(document.getElementById('drawWidth').value);
      };
      const move = (e) => { if (!isDrawing) return; e.preventDefault(); const p = getPos(e); drawCtx.lineTo(p.x, p.y); drawCtx.stroke(); };
      const end = () => { if (!isDrawing) return; isDrawing = false; setSignaturePreview(trimTransparentCanvas(canvas)); };
      canvas.addEventListener('mousedown', start); canvas.addEventListener('mousemove', move); window.addEventListener('mouseup', end);
      canvas.addEventListener('touchstart', start, { passive: false }); canvas.addEventListener('touchmove', move, { passive: false }); window.addEventListener('touchend', end);
    }

    function clearDrawCanvas() {
      const c = document.getElementById('drawCanvas');
      if (drawCtx && c) drawCtx.clearRect(0, 0, c.width, c.height);
      setSignaturePreview('');
    }
    function switchSigTab(tab) {
      STATE.activeSigTab = tab;
      document.getElementById('sigTabDraw').className = tab === 'DRAW'
        ? 'py-2 rounded-xl text-xs sm:text-sm font-bold bg-blue-700 text-white shadow-sm'
        : 'py-2 rounded-xl text-xs sm:text-sm font-semibold text-slate-700';
      document.getElementById('sigTabUpload').className = tab === 'UPLOAD'
        ? 'py-2 rounded-xl text-xs sm:text-sm font-bold bg-blue-700 text-white shadow-sm'
        : 'py-2 rounded-xl text-xs sm:text-sm font-semibold text-slate-700';
      document.getElementById('sigPanelDraw').classList.toggle('hidden', tab !== 'DRAW');
      document.getElementById('sigPanelUpload').classList.toggle('hidden', tab !== 'UPLOAD');
    }
    function handleSignatureFileUpload(e) {
      const file = e.target.files[0]; if (!file) return;
      const reader = new FileReader();
      reader.onload = (ev) => { const img = new Image(); img.onload = () => { STATE.uploadedImageObj = img; reprocessUploadedSignature(); }; img.src = ev.target.result; };
      reader.readAsDataURL(file);
    }
    function reprocessUploadedSignature() {
      const th = parseInt(document.getElementById('bgThreshold').value, 10);
      document.getElementById('thresholdVal').textContent = th;
      if (!STATE.uploadedImageObj) return;
      setSignaturePreview(processSignatureImage(STATE.uploadedImageObj, th, document.getElementById('inkMode').value));
    }
    function setSignaturePreview(dataUrl) {
      STATE.finalSignatureDataUrl = dataUrl || '';
      const p1 = document.getElementById('sigTransparentPreview'), p2 = document.getElementById('sigFormPreview'), hint = document.getElementById('sigEmptyHint');
      if (dataUrl) { p1.src = dataUrl; p1.classList.remove('hidden'); p2.src = dataUrl; p2.classList.remove('hidden'); hint.classList.add('hidden'); }
      else { p1.classList.add('hidden'); p2.classList.add('hidden'); hint.classList.remove('hidden'); }
    }

    function openSignModal(regId, mode = 'STUDENT') {
      const reg = STATE.registrations.find(r => r.RegId === regId); if (!reg) return;
      STATE.activeSignReg = reg;
      STATE.signModalMode = mode;
      STATE.uploadedImageObj = null;
      document.getElementById('sigFileInput').value = '';
      const isAdminProxy = mode === 'ADMIN_PROXY';
      document.getElementById('signModalTitle').textContent = isAdminProxy
        ? ('Admin ký thay / Chèn chữ ký cho SV: ' + reg.FullName)
        : 'Kiểm tra thông tin & Ký điện tử Người kê khai';
      document.getElementById('adminAutoApproveWrap').classList.toggle('hidden', !isAdminProxy);
      document.getElementById('chkAdminAutoApprove').checked = true;
      document.getElementById('chkConfirmInfo').checked = isAdminProxy;
      document.getElementById('signConfirmLabel').textContent = isAdminProxy
        ? 'Xác nhận chèn chữ ký này vào vị trí Người kê khai thay cho sinh viên trên Mẫu CT01 - 2026.'
        : 'Tôi xác nhận toàn bộ thông tin cá nhân ở trên là chính xác và đồng ý chèn chữ ký điện tử này vào Tờ khai thay đổi thông tin cư trú (Mẫu CT01 - 2026).';
      document.getElementById('btnSubmitSignModal').textContent = isAdminProxy
        ? 'Lưu chữ ký thay cho SV'
        : 'Gửi hồ sơ tạm trú';

      clearDrawCanvas(); switchSigTab('DRAW');
      document.getElementById('signStudentSummary').innerHTML = `
        <div><b>MSSV:</b> ${esc(reg.Mssv || '-')} • <b>Phòng:</b> ${esc(reg.Room || '-')}</div>
        <div><b>Họ và tên:</b> ${esc(reg.FullName)}</div>
        <div><b>Ngày sinh:</b> ${esc(reg.Dob)} • <b>Giới tính:</b> ${esc(reg.Gender)}</div>
        <div><b>Số ĐDCN:</b> <span class="font-mono font-bold text-blue-800">${esc(reg.Cccd)}</span> • <b>SĐT:</b> ${esc(reg.Phone)}</div>
      `;
      document.getElementById('sigPreviewFullName').textContent = reg.FullName;
      if (reg.SignatureDataUrl) setSignaturePreview(reg.SignatureDataUrl);
      openModal('signModal');
    }

    // =========================================================================
    // KÝ TRỰC TIẾP TỪ EMAIL (KHÔNG CẦN ĐĂNG NHẬP)
    // =========================================================================
    async function initDirectSignMode(regId, sigToken) {
      document.getElementById('loginView').classList.add('hidden');
      document.getElementById('appView').classList.add('hidden');
      document.getElementById('directSignView').classList.remove('hidden');
      try {
        showLoading('Đang tải hồ sơ ký trực tiếp bảo mật...');
        const res = await runGAS('apiGetDirectSignInfo', regId, sigToken);
        if (!res || !res.ok) {
          document.getElementById('directSignBody').innerHTML = `<div class="p-6 text-center text-rose-600 font-semibold">${esc(res ? res.message : 'Liên kết không hợp lệ.')}</div>`;
          return;
        }
        STATE.config = res.config || {};
        document.getElementById('dsUnitTitle').textContent = STATE.config.TEN_DON_VI || 'Ký túc xá Trường Đại học Sư phạm Thành phố Hồ Chí Minh';
        const r = res.reg;
        STATE.registrations = [r];
        STATE.activeSignReg = r;
        const meta = STATUS_META[r.Status] || { label: r.Status, cls: 'bg-slate-100' };
        const canSign = ['CHO_KY', 'THU_HOI', 'YEU_CAU_BO_SUNG'].includes(r.Status);
        const canRecall = r.Status === 'DA_GUI';

        document.getElementById('directSignBody').innerHTML = `
          <div class="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-200">
            <div>
              <div class="font-extrabold text-base text-slate-900">${esc(r.BatchName)}</div>
              <div class="text-xs text-slate-500">Mã hồ sơ: ${esc(r.RegId)}</div>
            </div>
            <span class="px-3 py-1 rounded-full text-xs font-bold ${meta.cls}">${meta.label}</span>
          </div>
          <div class="bg-blue-50/80 border border-blue-200 rounded-2xl p-4 grid grid-cols-1 sm:grid-cols-2 gap-2 text-sm">
            <div><b>MSSV:</b> ${esc(r.Mssv || '-')}</div>
            <div><b>Phòng KTX:</b> <span class="font-bold text-blue-800">${esc(r.Room || '-')}</span></div>
            <div><b>Họ và tên:</b> <b>${esc(r.FullName)}</b></div>
            <div><b>Ngày sinh:</b> ${esc(r.Dob)} • <b>Giới tính:</b> ${esc(r.Gender)}</div>
            <div><b>Số ĐDCN:</b> <span class="font-mono font-bold">${esc(r.Cccd)}</span></div>
            <div><b>SĐT:</b> ${esc(r.Phone || '-')} • <b>Email:</b> ${esc(r.Email || '-')}</div>
          </div>
          ${r.StaffNote ? `<div class="text-xs bg-rose-50 border border-rose-200 text-rose-800 rounded-xl p-3"><b>Ghi chú chuyên viên:</b> ${esc(r.StaffNote)}</div>` : ''}
          ${r.SignatureDataUrl ? `
            <div class="flex items-center gap-3 bg-slate-50 border rounded-2xl p-3">
              <img src="${r.SignatureDataUrl}" alt="Chữ ký đã lưu" class="h-14 w-32 object-contain checkerboard rounded-xl border bg-white p-1" />
              <div class="text-xs text-slate-600"><b>Chữ ký hiện tại trên hệ thống</b><br/>Gửi lúc: ${esc(r.SubmittedAt || r.SignedAt || '-')}</div>
            </div>
          ` : ''}
          <div class="flex flex-wrap gap-2 pt-2">
            ${canSign ? `<button type="button" onclick="openSignModal('${r.RegId}', 'DIRECT_EMAIL')" class="px-5 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-sm font-bold">Ký tên &amp; Gửi hồ sơ ngay</button>` : ''}
            ${canRecall ? `<button type="button" onclick="directRecallUI('${r.RegId}', '${esc(sigToken)}')" class="px-4 py-2.5 bg-amber-500 hover:bg-amber-600 text-white rounded-xl text-sm font-bold">Thu hồi để ký lại</button>` : ''}
            <button type="button" onclick="openCT01Preview('${r.RegId}')" class="px-4 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-sm font-semibold">Xem trước Mẫu CT01</button>
            <button type="button" onclick="exitDirectSignToPortal()" class="px-4 py-2.5 bg-blue-50 hover:bg-blue-100 text-blue-800 border border-blue-200 rounded-xl text-sm font-bold">Cổng SV &amp; Tình hình tạm trú</button>
            ${r.PdfUrl ? `<a href="${esc(r.PdfUrl)}" target="_blank" class="px-4 py-2.5 bg-blue-600 text-white rounded-xl text-sm font-bold">Tải PDF cá nhân</a>` : ''}
          </div>
        `;
      } catch (err) {
        document.getElementById('directSignBody').innerHTML = `<div class="p-6 text-center text-rose-600">${esc(err.message)}</div>`;
      } finally { hideLoading(); }
    }

    async function directRecallUI(regId, sigToken) {
      const ok = await uiConfirm('Bạn muốn thu hồi hồ sơ vừa gửi để ký lại?', 'Thu hồi hồ sơ', 'Thu hồi');
      if (!ok) return;
      try {
        showLoading('Đang thu hồi...');
        const res = await runGAS('apiDirectRecallSubmission', regId, sigToken);
        toast(res.message);
        initDirectSignMode(regId, sigToken);
      } catch (err) { toast(err.message, 'error'); } finally { hideLoading(); }
    }

    async function batchDeleteSelectedRegsUI() {
      const ids = Array.from(document.querySelectorAll('.reg-chk:checked')).map(c => c.value);
      if (ids.length === 0) { toast('Vui lòng tích chọn ít nhất 1 hồ sơ chưa ký để xóa.', 'warn'); return; }
      const ok = await uiConfirm(`Xác nhận XÓA HÀNG LOẠT ${ids.length} hồ sơ đã chọn? (Hệ thống chỉ xóa các hồ sơ đang ở trạng thái Chưa ký)`, 'Xóa hàng loạt hồ sơ chưa ký', 'Xóa ngay', true);
      if (!ok) return;
      const prevRegs = [...(STATE.allRegistrations || [])];
      const delSet = new Set(ids);
      STATE.allRegistrations = prevRegs.filter(r => !(delSet.has(r.RegId) && isRegUnsignedClient(r)));
      recomputeBatchStatsFromLocalRegs();
      applyLocalRegistrationsFilterAndRender();
      renderBatchesList();
      enqueueBgTask({
        label: `Xóa ${ids.length} hồ sơ chưa ký`,
        optimisticToast: `Đã xóa ${ids.length} hồ sơ chọn — đang đồng bộ ngầm.`,
        fn: () => runGAS('apiBatchDeleteRegistrations', STATE.token, ids),
        onSuccess: () => { loadStudents(true); },
        onError: () => {
          STATE.allRegistrations = prevRegs;
          recomputeBatchStatsFromLocalRegs();
          applyLocalRegistrationsFilterAndRender();
          renderBatchesList();
        }
      });
    }

    async function refreshDataSvSyncStatusUI() {
      const btn = document.getElementById('btnAutoSyncDataSv');
      if (!btn || !STATE.token || !STATE.user || !['ADMIN', 'STAFF'].includes(STATE.user.role)) return;
      try {
        const res = await runGAS('apiGetDataSvSyncStatus', STATE.token);
        if (!res || !res.ok) return;
        btn.dataset.active = res.active ? 'true' : 'false';
        if (res.active) {
          btn.className = 'px-3 py-2 bg-emerald-100 hover:bg-emerald-200 text-emerald-800 border border-emerald-300 rounded-xl text-xs font-bold';
          btn.textContent = 'Tự động 10p: ĐANG BẬT';
        } else {
          btn.className = 'px-3 py-2 bg-amber-100 hover:bg-amber-200 text-amber-900 border border-amber-300 rounded-xl text-xs font-bold';
          btn.textContent = 'Tự động 10p: ĐANG TẮT';
        }
        btn.title = res.lastSyncAt ? ('Đồng bộ gần nhất: ' + res.lastSyncAt) : 'Tự động đồng bộ Data SV mỗi 10 phút';
      } catch (e) {}
    }

    async function toggleAutoSyncDataSvUI() {
      const btn = document.getElementById('btnAutoSyncDataSv');
      if (!btn) return;
      const isActive = btn.dataset.active === 'true';
      const targetEnable = !isActive;
      if (!targetEnable) {
        const ok = await uiConfirm('Bạn muốn TẮT tự động đồng bộ Data SV mỗi 10 phút?', 'Tắt đồng bộ tự động', 'Tắt đồng bộ');
        if (!ok) return;
      }
      try {
        showLoading(targetEnable ? 'Đang bật tự động đồng bộ mỗi 10 phút...' : 'Đang tắt tự động đồng bộ...');
        const res = await runGAS('apiToggleDataSvAutoSync', STATE.token, targetEnable);
        toast(res.message);
        await refreshDataSvSyncStatusUI();
        if (targetEnable) loadStudents();
      } catch (err) { toast(err.message, 'error'); } finally { hideLoading(); }
    }

    async function syncFromDataSvUI() {
      try {
        showLoading('Đang đồng bộ dữ liệu sinh viên từ sheet Data SV...');
        const res = await runGAS('apiSyncFromDataSV', STATE.token);
        toast(res.message);
        loadStudents();
      } catch (err) { toast(err.message, 'error'); } finally { hideLoading(); }
    }

    async function submitStudentSignature() {
      if (!STATE.activeSignReg) return;
      if (!STATE.finalSignatureDataUrl) { toast('Vui lòng ký trực tiếp hoặc tải ảnh chữ ký trước khi lưu.', 'warn'); return; }
      if (!document.getElementById('chkConfirmInfo').checked) { toast('Vui lòng tích vào ô xác nhận thông tin.', 'warn'); return; }
      const isAdminProxy = STATE.signModalMode === 'ADMIN_PROXY';
      try {
        showLoading(isAdminProxy ? 'Đang lưu chữ ký thay cho sinh viên...' : 'Đang lưu chữ ký tách nền & gửi hồ sơ...');
        if (STATE.signModalMode === 'AGREEMENT_SIGN') {
          const p = STATE.activeDirectAgreementParams || window.__DIRECT_SIGN__ || {};
          const res = await runGAS('apiSubmitAgreementSignature', p.changeId, p.cccd || '', p.sigToken, STATE.finalSignatureDataUrl, p.idx || '');
          toast(res.message); closeModal('signModal'); initAgreementSignMode(p.changeId, p.cccd || '', p.sigToken, p.idx || '');
        } else if (STATE.signModalMode === 'STUDENT_PORTAL_AGREEMENT') {
          const res = await runGAS('apiStudentSignAgreement', STATE.token, STATE.activeAgreementChangeId, STATE.finalSignatureDataUrl);
          toast(res.message); closeModal('signModal'); loadStudentPortal();
        } else if (STATE.signModalMode === 'ADMIN_PROXY_AGREEMENT') {
          const res = await runGAS('apiAdminSignAgreementForMember', STATE.token, STATE.activeAgreementChangeId, STATE.activeAgreementMemberCccd, STATE.finalSignatureDataUrl);
          toast(res.message); closeModal('signModal'); loadHeadChanges();
        } else if (STATE.signModalMode === 'DIRECT_EMAIL') {
          const ds = window.__DIRECT_SIGN__;
          const res = await runGAS('apiDirectSubmitSignature', ds.regId, ds.sigToken, STATE.finalSignatureDataUrl);
          toast(res.message); closeModal('signModal'); initDirectSignMode(ds.regId, ds.sigToken);
        } else if (isAdminProxy) {
          const autoApprove = document.getElementById('chkAdminAutoApprove').checked;
          const res = await runGAS('apiAdminSignForStudent', STATE.token, STATE.activeSignReg.RegId, STATE.finalSignatureDataUrl, autoApprove);
          toast(res.message); closeModal('signModal'); loadRegistrations();
        } else {
          const res = await runGAS('apiStudentSubmitSignature', STATE.token, STATE.activeSignReg.RegId, STATE.finalSignatureDataUrl);
          toast(res.message); closeModal('signModal'); loadStudentPortal();
        }
      } catch (err) { toast(err.message, 'error'); } finally { hideLoading(); }
    }

    function handleBqlSignatureUpload(e) {
      const file = e.target.files[0]; if (!file) return;
      const reader = new FileReader();
      reader.onload = (ev) => { const img = new Image(); img.onload = () => { STATE.bqlUploadedImgObj = img; STATE.clearBqlSigFlag = false; reprocessBqlSignature(); }; img.src = ev.target.result; };
      reader.readAsDataURL(file);
    }
    function reprocessBqlSignature() {
      const th = parseInt(document.getElementById('bqlBgThreshold').value, 10);
      document.getElementById('bqlThresholdVal').textContent = th;
      if (!STATE.bqlUploadedImgObj) return;
      const dataUrl = processSignatureImage(STATE.bqlUploadedImgObj, th, document.getElementById('bqlInkMode').value);
      STATE.pendingBqlSigBase64 = dataUrl;
      renderBqlSigPreview(dataUrl);
    }
    function clearBqlSignature() {
      STATE.bqlUploadedImgObj = null; STATE.pendingBqlSigBase64 = ''; STATE.clearBqlSigFlag = true;
      document.getElementById('bqlSigFileInput').value = '';
      renderBqlSigPreview('');
    }
    function renderBqlSigPreview(dataUrl) {
      const img = document.getElementById('bqlSigPreviewImg'), hint = document.getElementById('bqlSigEmptyHint');
      if (dataUrl) { img.src = dataUrl; img.classList.remove('hidden'); hint.classList.add('hidden'); }
      else { img.classList.add('hidden'); hint.classList.remove('hidden'); }
      updateBqlPreviewText();
    }
    function updateBqlPreviewText() {
      const name = document.getElementById('cfgBqlHoTen').value.trim();
      const cccd = document.getElementById('cfgBqlSoDdcn').value.trim();
      const ykien = document.getElementById('cfgBqlYKien').value.trim();
      document.getElementById('bqlPreviewYKien').textContent = ykien;
      document.getElementById('bqlPreviewInfo').innerHTML = `<div>(7) Họ và tên: <b>${esc(name || '.................')}</b></div><div>(7) Số ĐDCN: ${esc(cccd || '..................')}</div>`;
    }

    // =========================================================================
    // KIỂM TRA & TÍCH ĐỦ HỒ SƠ
    // =========================================================================
    function applyLocalRegistrationsFilterAndRender() {
      const batchId = document.getElementById('filterRegBatch')?.value || 'ALL';
      const status = document.getElementById('filterRegStatus')?.value || 'ALL';
      const room = document.getElementById('filterRegRoom')?.value || 'ALL';
      let baseList = STATE.allRegistrations || [];
      if (batchId && batchId !== 'ALL') baseList = baseList.filter(r => r.BatchId === batchId);
      if (room && room !== 'ALL') baseList = baseList.filter(r => (r.Room || '').toUpperCase() === room.toUpperCase());

      // Thống kê luôn hiển thị đầy đủ trên phạm vi Đợt / Phòng đang chọn để bấm chuyển thẻ nhanh 0ms
      STATE._reviewScopeRegs = baseList;
      if (!status || status === 'ALL') {
        STATE.registrations = baseList;
      } else if (status === 'CHUA_KY') {
        STATE.registrations = baseList.filter(r => isRegUnsignedClient(r));
      } else {
        STATE.registrations = baseList.filter(r => r.Status === status);
      }
      renderReviewStats();
      renderRegistrationsTable();
    }

    function recomputeBatchStatsFromLocalRegs() {
      if (!Array.isArray(STATE.batches) || !STATE._loaded.allRegistrations) return;
      STATE.batches = STATE.batches.map(b => {
        const regs = (STATE.allRegistrations || []).filter(r => r.BatchId === b.BatchId);
        return {
          ...b,
          TotalStudents: regs.length,
          Stats: {
            total: regs.length,
            choKy: regs.filter(r => r.Status === 'CHO_KY').length,
            daGui: regs.filter(r => r.Status === 'DA_GUI').length,
            thuHoi: regs.filter(r => r.Status === 'THU_HOI').length,
            boSung: regs.filter(r => r.Status === 'YEU_CAU_BO_SUNG').length,
            duHoSo: regs.filter(r => r.Status === 'DU_HO_SO').length
          }
        };
      });
      syncFilterRegBatchSelect();
    }

    async function loadRegistrations(force = false) {
      if (!force && STATE._loaded.allRegistrations) {
        applyLocalRegistrationsFilterAndRender();
        return;
      }
      try {
        showLoading('Đang tải danh sách hồ sơ...');
        const res = await runGAS('apiGetRegistrations', STATE.token, {
          batchId: 'ALL',
          status: 'ALL',
          room: 'ALL'
        });
        STATE.allRegistrations = res.registrations || [];
        markCacheFresh('allRegistrations');
        applyLocalRegistrationsFilterAndRender();
      } catch (err) { toast(err.message, 'error'); } finally { hideLoading(); }
    }

    function isRegUnsignedClient(r) {
      if (!r) return false;
      if (r.Status === 'DU_HO_SO') return false;
      if (r.Status === 'DA_GUI' && r.HasSignature) return false;
      return ['CHO_KY', 'THU_HOI', 'YEU_CAU_BO_SUNG'].includes(r.Status) || !r.HasSignature;
    }

    function renderReviewStats() {
      const l = STATE._reviewScopeRegs || STATE.registrations || [];
      const curSt = document.getElementById('filterRegStatus')?.value || 'ALL';
      const cards = [
        { label: 'Tổng hồ sơ', val: l.length, st: 'ALL', accent: 'text-slate-900', bar: 'bg-slate-800' },
        { label: 'SV Chưa ký (Bấm lọc)', val: l.filter(r => isRegUnsignedClient(r)).length, st: 'CHUA_KY', accent: 'text-amber-700', bar: 'bg-amber-500' },
        { label: 'Đã gửi • Chờ duyệt', val: l.filter(r => r.Status === 'DA_GUI').length, st: 'DA_GUI', accent: 'text-blue-700', bar: 'bg-blue-600' },
        { label: 'Đã tích Đủ hồ sơ', val: l.filter(r => r.Status === 'DU_HO_SO').length, st: 'DU_HO_SO', accent: 'text-emerald-700', bar: 'bg-emerald-500' },
        { label: 'Trả lại / Làm lại', val: l.filter(r => r.Status === 'YEU_CAU_BO_SUNG').length, st: 'YEU_CAU_BO_SUNG', accent: 'text-rose-700', bar: 'bg-rose-500' }
      ];
      document.getElementById('reviewStats').innerHTML = cards.map(s => `
        <button type="button" onclick="setReviewStatusFilter('${s.st}')" class="card-elevated p-4 relative overflow-hidden text-left hover:border-blue-400 transition ${curSt === s.st ? 'ring-2 ring-blue-600' : ''}">
          <div class="w-1 h-full absolute left-0 top-0 ${s.bar}"></div>
          <div class="text-xs font-semibold text-slate-500">${s.label}</div>
          <div class="text-2xl font-extrabold mt-1 ${s.accent}">${s.val}</div>
        </button>
      `).join('');
    }

    function setReviewStatusFilter(statusVal) {
      const sel = document.getElementById('filterRegStatus');
      if (!sel) return;
      sel.value = statusVal;
      loadRegistrations();
    }

    function quickFilterUnsignedRegs() {
      setReviewStatusFilter('CHUA_KY');
    }

    function quickFilterGraduatingUnsignedRegs() {
      const prefix = getGraduatingPrefix();
      const sel = document.getElementById('filterRegStatus');
      const search = document.getElementById('filterRegSearch');
      if (sel) sel.value = 'CHUA_KY';
      if (search) search.value = prefix;
      loadRegistrations().then(() => {
        toast('Đã lọc các sinh viên chưa ký có mã khóa "' + prefix + '" để bạn dễ xóa lẻ hoặc xóa hàng loạt.');
      });
    }

    function resetReviewFilters() {
      document.getElementById('filterRegBatch').value = 'ALL';
      document.getElementById('filterRegRoom').value = 'ALL';
      document.getElementById('filterRegStatus').value = 'ALL';
      document.getElementById('filterRegSearch').value = '';
      loadRegistrations();
    }

    function getFilteredRegistrationsForTable() {
      const q = document.getElementById('filterRegSearch').value.trim().toLowerCase();
      return STATE.registrations.filter(r =>
        !q || r.FullName.toLowerCase().includes(q) || (r.Mssv || '').toLowerCase().includes(q) || r.Cccd.includes(q) || (r.Room || '').toLowerCase().includes(q)
      );
    }

    function buildRegistrationsWorkbookAndDownload(rowsList, filePrefix) {
      if (!rowsList || rowsList.length === 0) {
        toast('Không có hồ sơ nào trong danh sách để xuất Excel.', 'warn');
        return;
      }
      const statusTextMap = {
        CHO_KY: 'Chờ sinh viên ký',
        THU_HOI: 'SV đã thu hồi (chưa gửi lại)',
        YEU_CAU_BO_SUNG: 'Trả hồ sơ - Chờ làm lại',
        DA_GUI: 'Đã ký & gửi - Chờ duyệt',
        DU_HO_SO: 'Đủ hồ sơ'
      };
      const data = rowsList.map((r, idx) => ({
        'STT': idx + 1,
        'Mã hồ sơ': r.RegId || '',
        'Đợt hồ sơ': r.BatchName || r.BatchId || '',
        'MSSV': r.Mssv || '',
        'Họ và tên': r.FullName || '',
        'Ngày sinh': r.Dob || '',
        'Giới tính': r.Gender || '',
        'Số định danh cá nhân': r.Cccd || '',
        'Phòng KTX': r.Room || '',
        'Số điện thoại': r.Phone || '',
        'Email': r.Email || '',
        'Diện đăng ký': r.RegType === 'CHU_HO_MOI' ? 'Chủ hộ mới' : 'Thành viên trong hộ',
        'Chủ hộ phòng': r.HeadName || '',
        'Trạng thái ký': statusTextMap[r.Status] || r.Status || '',
        'Ghi chú': r.StaffNote || ''
      }));
      const ws = XLSX.utils.json_to_sheet(data);
      ws['!cols'] = [
        { wch: 6 }, { wch: 18 }, { wch: 30 }, { wch: 15 }, { wch: 24 },
        { wch: 12 }, { wch: 9 }, { wch: 16 }, { wch: 10 }, { wch: 13 },
        { wch: 28 }, { wch: 18 }, { wch: 22 }, { wch: 22 }, { wch: 25 }
      ];
      const wb = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(wb, ws, 'DanhSachHoSo');
      const dStr = new Date().toISOString().slice(0, 10);
      XLSX.writeFile(wb, `${filePrefix}_${dStr}.xlsx`);
      toast(`Đã xuất file Excel (${rowsList.length} hồ sơ) thành công!`);
    }

    function exportFilteredRegistrationsExcel() {
      const list = getFilteredRegistrationsForTable();
      const st = document.getElementById('filterRegStatus').value;
      const prefix = st === 'CHUA_KY' || st === 'CHO_KY'
        ? 'DS_HoSo_SinhVien_ChuaKy_KTX'
        : 'DS_HoSo_TamTru_TheoBoLoc_KTX';
      buildRegistrationsWorkbookAndDownload(list, prefix);
    }

    async function exportUnsignedRegistrationsExcel() {
      const batchId = document.getElementById('filterRegBatch').value;
      const room = document.getElementById('filterRegRoom').value;
      const q = document.getElementById('filterRegSearch').value.trim().toLowerCase();
      try {
        let raw = [];
        if (STATE._loaded.allRegistrations) {
          raw = (STATE.allRegistrations || []).filter(r =>
            (batchId === 'ALL' || r.BatchId === batchId) &&
            (room === 'ALL' || (r.Room || '').toUpperCase() === room.toUpperCase()) &&
            isRegUnsignedClient(r)
          );
        } else {
          showLoading('Đang trích xuất danh sách hồ sơ sinh viên chưa ký...');
          const res = await runGAS('apiGetRegistrations', STATE.token, { batchId, status: 'CHUA_KY', room });
          raw = res.registrations || [];
        }
        const filtered = raw.filter(r =>
          !q || r.FullName.toLowerCase().includes(q) || (r.Mssv || '').toLowerCase().includes(q) || r.Cccd.includes(q) || (r.Room || '').toLowerCase().includes(q)
        );
        buildRegistrationsWorkbookAndDownload(filtered, 'DS_HoSo_SinhVien_ChuaKy_KTX');
      } catch (err) {
        toast(err.message, 'error');
      } finally {
        hideLoading();
      }
    }

    async function exportBatchUnsignedExcel(batchId, batchName) {
      try {
        showLoading('Đang xuất danh sách SV chưa ký của đợt...');
        const res = await runGAS('apiGetRegistrations', STATE.token, { batchId, status: 'CHUA_KY', room: 'ALL' });
        const list = res.registrations || [];
        if (list.length === 0) {
          toast('Tất cả sinh viên trong đợt "' + batchName + '" đều đã ký hồ sơ!', 'success');
          return;
        }
        const slug = String(batchId || 'Dot').replace(/[^a-zA-Z0-9_-]/g, '');
        buildRegistrationsWorkbookAndDownload(list, 'DS_ChuaKy_' + slug);
      } catch (err) {
        toast(err.message, 'error');
      } finally {
        hideLoading();
      }
    }

    function renderRegistrationsTable() {
      const filtered = getFilteredRegistrationsForTable();
      const cntBadge = document.getElementById('regFilteredCountBadge');
      if (cntBadge) cntBadge.textContent = `Hiển thị ${filtered.length} / ${STATE.registrations.length} hồ sơ`;
      const expLbl = document.getElementById('btnExportFilteredRegsLabel');
      if (expLbl) expLbl.textContent = `Xuất Excel theo bộ lọc (${filtered.length})`;

      const tbody = document.getElementById('regTableBody');
      if (filtered.length === 0) {
        tbody.innerHTML = `<tr><td colspan="7" class="p-10 text-center text-slate-400">Không có hồ sơ nào khớp bộ lọc.</td></tr>`;
        return;
      }
      const isAdmin = STATE.user && STATE.user.role === 'ADMIN';
      const isStaff = STATE.user && STATE.user.role === 'STAFF';

      tbody.innerHTML = filtered.map(r => {
        const meta = STATUS_META[r.Status] || { label: r.Status, cls: 'bg-slate-100' };
        const typeText = r.RegType === 'CHU_HO_MOI' ? 'Chủ hộ mới' : 'Thành viên hộ';
        const unsigned = isRegUnsignedClient(r);
        const canDeleteSingle = isAdmin || (isStaff && unsigned);
        return `
          <tr class="hover:bg-slate-50/80 transition">
            <td class="p-3"><input type="checkbox" class="reg-chk" value="${r.RegId}" /></td>
            <td class="p-3">
              <div class="font-bold text-slate-900">${esc(r.FullName)}</div>
              <div class="text-xs font-mono text-slate-500">${esc(r.Mssv || '-')} • <span class="text-blue-800 font-semibold">${esc(r.Cccd)}</span></div>
            </td>
            <td class="p-3 text-xs">
              <div class="font-extrabold text-slate-800">Phòng ${esc(r.Room || '-')}</div>
              <div class="text-slate-500">${typeText}</div>
            </td>
            <td class="p-3 text-xs text-slate-600 max-w-[180px] truncate">${esc(r.BatchName)}</td>
            <td class="p-3 text-center">
              ${r.SignatureDataUrl
                ? `<img src="${r.SignatureDataUrl}" alt="Chữ ký SV" class="h-10 w-24 mx-auto object-contain checkerboard rounded-lg border" />`
                : (r.HasSignature ? `<span class="text-xs text-emerald-700 font-bold">Đã ký trên Drive</span>` : `<span class="text-xs text-amber-700 bg-amber-50 px-2 py-0.5 rounded-md font-semibold">Chưa ký</span>`)}
            </td>
            <td class="p-3">
              <span class="inline-block px-2.5 py-0.5 rounded-full text-xs font-bold ${meta.cls}">${meta.label}</span>
              ${r.StaffNote ? `<div class="text-[11px] text-rose-700 mt-1 max-w-[200px] truncate" title="${esc(r.StaffNote)}">Ghi chú: ${esc(r.StaffNote)}</div>` : ''}
            </td>
            <td class="p-3 text-right space-x-1 whitespace-nowrap">
              <button type="button" onclick="openCT01Preview('${r.RegId}')" class="px-2.5 py-1.5 text-xs bg-slate-100 hover:bg-slate-200 rounded-lg font-bold">Xem CT01</button>
              <button type="button" onclick="printOneRegUI('${r.RegId}')" class="px-2.5 py-1.5 text-xs bg-slate-800 hover:bg-slate-900 text-white rounded-lg font-bold">In</button>
              ${isAdmin ? `<button type="button" onclick="openSignModal('${r.RegId}', 'ADMIN_PROXY')" class="px-2.5 py-1.5 text-xs bg-purple-100 hover:bg-purple-200 text-purple-800 rounded-lg font-bold">${r.HasSignature ? 'Đổi chữ ký' : 'Ký thay'}</button>` : ''}
              ${canDeleteSingle ? `<button type="button" onclick="deleteOneRegUI('${r.RegId}', '${esc(r.FullName)}')" title="Xóa lẻ hồ sơ này khỏi đợt (VD: SV ra trường không ký)" class="px-2.5 py-1.5 text-xs bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200/80 rounded-lg font-bold">Xóa</button>` : ''}
              ${['CHO_KY', 'THU_HOI', 'YEU_CAU_BO_SUNG'].includes(r.Status) ? `<button type="button" onclick="sendReminderOneUI('${r.RegId}', '${esc(r.Email)}')" class="px-2.5 py-1.5 text-xs bg-indigo-100 hover:bg-indigo-200 text-indigo-800 rounded-lg font-bold">Nhắc ký</button>` : ''}
              ${r.HasSignature && r.Status !== 'DU_HO_SO' ? `<button type="button" onclick="verifyOneReg('${r.RegId}', 'DU_HO_SO')" class="px-2.5 py-1.5 text-xs bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg font-bold">Tích đủ</button>` : ''}
              ${r.Status !== 'CHO_KY' ? `<button type="button" onclick="openReturnModal('${r.RegId}')" class="px-2.5 py-1.5 text-xs bg-amber-100 hover:bg-amber-200 text-amber-900 rounded-lg font-bold">Trả lại</button>` : ''}
            </td>
          </tr>
        `;
      }).join('');
    }

    function toggleAllRegCheckboxes(checked) { document.querySelectorAll('.reg-chk').forEach(c => c.checked = checked); }
    async function verifyOneReg(regId, decision) {
      const hit = (STATE.allRegistrations || []).find(x => x.RegId === regId);
      const prevStatus = hit ? hit.Status : null;
      if (hit) hit.Status = decision;
      recomputeBatchStatsFromLocalRegs();
      applyLocalRegistrationsFilterAndRender();
      enqueueBgTask({
        label: `Duyệt hồ sơ ${hit ? hit.FullName : regId}`,
        optimisticToast: decision === 'DU_HO_SO' ? 'Đã tích duyệt ĐỦ HỒ SƠ — đang lưu ngầm.' : 'Đã cập nhật trạng thái — đang lưu ngầm.',
        fn: () => runGAS('apiVerifyRegistration', STATE.token, { regId, decision, staffNote: '' }),
        onError: () => {
          if (hit && prevStatus !== null) hit.Status = prevStatus;
          recomputeBatchStatsFromLocalRegs();
          applyLocalRegistrationsFilterAndRender();
        }
      });
    }
    function openReturnModal(regId) {
      const r = (STATE.allRegistrations || STATE.registrations).find(x => x.RegId === regId); if (!r) return;
      document.getElementById('returnRegId').value = regId;
      document.getElementById('returnStudentInfo').innerHTML = `<b>Sinh viên:</b> ${esc(r.FullName)} (${esc(r.Mssv || r.Cccd)}) — <b>Phòng:</b> ${esc(r.Room || '-')}`;
      document.getElementById('returnReasonInput').value = r.StaffNote || '';
      openModal('returnModal');
    }
    function setReturnPreset(text) { document.getElementById('returnReasonInput').value = text; }
    async function submitReturnRegistration() {
      const regId = document.getElementById('returnRegId').value;
      const staffNote = document.getElementById('returnReasonInput').value.trim();
      if (!staffNote) { toast('Vui lòng nhập ghi chú hướng dẫn làm lại.', 'warn'); return; }
      const hit = (STATE.allRegistrations || []).find(x => x.RegId === regId);
      const prevStatus = hit ? hit.Status : null;
      const prevNote = hit ? hit.StaffNote : '';
      if (hit) { hit.Status = 'YEU_CAU_BO_SUNG'; hit.StaffNote = staffNote; }
      recomputeBatchStatsFromLocalRegs();
      closeModal('returnModal');
      applyLocalRegistrationsFilterAndRender();
      enqueueBgTask({
        label: `Trả hồ sơ ${hit ? hit.FullName : regId}`,
        optimisticToast: 'Đã trả hồ sơ yêu cầu làm lại — đang lưu & gửi email ngầm.',
        fn: () => runGAS('apiVerifyRegistration', STATE.token, { regId, decision: 'YEU_CAU_BO_SUNG', staffNote }),
        onError: () => {
          if (hit && prevStatus !== null) { hit.Status = prevStatus; hit.StaffNote = prevNote; }
          recomputeBatchStatsFromLocalRegs();
          applyLocalRegistrationsFilterAndRender();
        }
      });
    }

    async function sendReminderOneUI(regId, email) {
      if (!email) { toast('Sinh viên này chưa có địa chỉ Email trong hồ sơ.', 'warn'); return; }
      const note = await uiPrompt('Nhập lời nhắn thêm gửi kèm email nhắc ký (có thể để trống):', '', 'Gửi Email nhắc ký tới ' + email, 'Lời nhắn tùy chọn...');
      if (note === null) return;
      enqueueBgTask({
        label: `Gửi nhắc ký ${email}`,
        optimisticToast: `Đã xếp hàng gửi email nhắc ký tới ${email} (chạy ngầm).`,
        fn: () => runGAS('apiSendReminderEmails', STATE.token, [regId], note),
        onSuccess: (res) => { if (res && res.message) toast(res.message); }
      });
    }

    async function sendReminderSelectedUI() {
      const ids = Array.from(document.querySelectorAll('.reg-chk:checked')).map(c => c.value);
      if (ids.length === 0) { toast('Vui lòng tích chọn ít nhất 1 hồ sơ.', 'warn'); return; }
      const note = await uiPrompt(`Gửi email nhắc ký cho ${ids.length} hồ sơ đã chọn. Nhập lời nhắn thêm (nếu có):`, '', 'Gửi Email nhắc ký hàng loạt', 'Lời nhắn tùy chọn...');
      if (note === null) return;
      enqueueBgTask({
        label: `Nhắc ký ${ids.length} hồ sơ`,
        optimisticToast: `Đang gửi email nhắc ký ngầm cho ${ids.length} hồ sơ...`,
        fn: () => runGAS('apiSendReminderEmails', STATE.token, ids, note),
        onSuccess: (res) => { if (res && res.message) toast(res.message); }
      });
    }

    async function sendBatchReminderUI(batchId, batchName) {
      const note = await uiPrompt(`Gửi email nhắc ký cho TẤT CẢ sinh viên chưa ký trong "${batchName}". Nhập lời nhắn thêm (nếu có):`, '', 'Nhắc ký cả đợt hồ sơ', 'Lời nhắn tùy chọn...');
      if (note === null) return;
      enqueueBgTask({
        label: `Nhắc ký đợt ${batchName}`,
        optimisticToast: `Đang gửi email nhắc ký ngầm cho cả đợt "${batchName}"...`,
        fn: () => runGAS('apiSendBatchReminderEmails', STATE.token, batchId, note),
        onSuccess: (res) => { if (res && res.message) toast(res.message); }
      });
    }

    async function deleteOneRegUI(regId, fullName) {
      const ok = await uiConfirm('Xác nhận XÓA hồ sơ của sinh viên "' + fullName + '"? Sau khi xóa bạn có thể tạo lại hồ sơ mới cho sinh viên này.', 'Xóa hồ sơ tạm trú', 'Xóa hồ sơ', true);
      if (!ok) return;
      const prevRegs = [...(STATE.allRegistrations || [])];
      STATE.allRegistrations = prevRegs.filter(r => r.RegId !== regId);
      recomputeBatchStatsFromLocalRegs();
      applyLocalRegistrationsFilterAndRender();
      renderBatchesList();
      enqueueBgTask({
        label: `Xóa hồ sơ ${fullName}`,
        optimisticToast: `Đã xóa hồ sơ ${fullName} — đang lưu ngầm.`,
        fn: () => runGAS('apiDeleteRegistration', STATE.token, regId),
        onError: () => {
          STATE.allRegistrations = prevRegs;
          recomputeBatchStatsFromLocalRegs();
          applyLocalRegistrationsFilterAndRender();
          renderBatchesList();
        }
      });
    }

    async function batchVerifySelected(decision) {
      const ids = Array.from(document.querySelectorAll('.reg-chk:checked')).map(c => c.value);
      if (ids.length === 0) { toast('Vui lòng tích chọn ít nhất 1 hồ sơ.', 'warn'); return; }
      const ok = await uiConfirm(`Xác nhận tích ĐỦ HỒ SƠ cho ${ids.length} hồ sơ đã chọn?`, 'Duyệt hàng loạt', 'Tích ĐỦ HỒ SƠ');
      if (!ok) return;
      const idSet = new Set(ids);
      const prevMap = {};
      (STATE.allRegistrations || []).forEach(r => {
        if (idSet.has(r.RegId)) {
          prevMap[r.RegId] = r.Status;
          r.Status = decision;
        }
      });
      recomputeBatchStatsFromLocalRegs();
      applyLocalRegistrationsFilterAndRender();
      enqueueBgTask({
        label: `Duyệt hàng loạt ${ids.length} hồ sơ`,
        optimisticToast: `Đã tích ĐỦ HỒ SƠ cho ${ids.length} hồ sơ — đang lưu & gửi email ngầm.`,
        fn: () => runGAS('apiBatchVerifyRegistrations', STATE.token, ids, decision, ''),
        onError: () => {
          (STATE.allRegistrations || []).forEach(r => {
            if (prevMap[r.RegId] !== undefined) r.Status = prevMap[r.RegId];
          });
          recomputeBatchStatsFromLocalRegs();
          applyLocalRegistrationsFilterAndRender();
        }
      });
    }

    // =========================================================================
    // XEM TRƯỚC & IN TRỰC TIẾP MẪU CT01 (2026)
    // =========================================================================
    function renderCccdBoxesHtml(cccdStr) {
      const clean = String(cccdStr || '').replace(/[^0-9]/g, '');
      let html = '<span class="cccd-grid">';
      for (let i = 0; i < 12; i++) html += `<span class="cccd-cell">${clean[i] || '&nbsp;'}</span>`;
      return html + '</span>';
    }

    function buildCT01DocumentHtml(r, sigUrl, isPrintMode) {
      const today = new Date();
      const dateText = `${esc(STATE.config.DIA_DANH || 'TP. Hồ Chí Minh')}, ngày ${String(today.getDate()).padStart(2, '0')} tháng ${String(today.getMonth() + 1).padStart(2, '0')} năm ${today.getFullYear()}`;
      const isMember = r.RegType !== 'CHU_HO_MOI';
      const headName = isMember ? (r.HeadName || '') : '';
      const headRel = isMember ? (r.HeadRelation || 'Bạn') : '';
      const headCccd = isMember ? (r.HeadCccd || '') : '';
      const noiDungTpl = STATE.config.NOI_DUNG_DE_NGHI || 'Đăng ký tạm trú tại phòng {{PHONG}} Ký túc xá Trường Đại học Sư Phạm Thành phố Hồ Chí Minh, Số 351A Lạc Long Quân, Khu phố 1, Phường Hòa Bình, TP. Hồ Chí Minh';
      const noiDung = noiDungTpl.replace(/\{\{PHONG\}\}/g, r.Room || '      ');

      return `
        <div class="${isPrintMode ? 'ct01-print-page' : ''}">
          <div style="text-align:center;">
            <div style="font-size:11.5pt;">Mẫu CT01 ban hành kèm theo Thông tư số 116/2026/TT-BCA</div>
            <div style="font-size:11.5pt;">ngày 29 tháng 6 năm 2026 của Bộ trưởng Bộ Công an</div>
            <div style="height:12px;"></div>
            <div style="font-weight:bold;font-size:13pt;">CỘNG HÒA XÃ HỘI CHỦ NGHĨA VIỆT NAM</div>
            <div style="font-weight:bold;font-size:14pt;text-decoration:underline;text-underline-offset:3px;">Độc lập – Tự do – Hạnh phúc</div>
            <div style="height:12px;"></div>
            <div style="font-weight:bold;font-size:16pt;">TỜ KHAI THAY ĐỔI THÔNG TIN CƯ TRÚ</div>
            <div style="margin-top:10px;font-size:13pt;">Kính gửi<sup>(1)</sup>: <b>${esc(STATE.config.CO_QUAN_CONG_AN || 'Công An Phường Hòa Bình – Thành phố Hồ Chí Minh')}</b></div>
          </div>
          <div style="margin-top:14px;line-height:1.5;font-size:13pt;">
            <div style="margin-top:4px;">1. Họ, chữ đệm và tên khai sinh: <b>${esc(r.FullName || '')}</b></div>
            <div style="margin-top:4px;display:flex;flex-wrap:wrap;gap:36px;"><span>2. Ngày, tháng, năm sinh: <b>${esc(r.Dob || '')}</b></span><span>3. Giới tính: <b>${esc(r.Gender || '')}</b></span></div>
            <div style="margin-top:5px;display:flex;flex-wrap:wrap;align-items:center;gap:8px;"><span>4. Số định danh cá nhân:</span> ${renderCccdBoxesHtml(r.Cccd)}</div>
            <div style="margin-top:5px;display:flex;flex-wrap:wrap;gap:120px;"><span>5. Số điện thoại liên hệ:</span><span>6. Email:</span></div>
            <div style="margin-top:4px;display:flex;flex-wrap:nowrap;justify-content:space-between;gap:12px;white-space:nowrap;"><span>7. Họ, chữ đệm và tên chủ hộ<sup>(2)</sup>: <b>${esc(headName)}</b></span><span>8. Mối quan hệ với chủ hộ: <b>${esc(headRel)}</b></span></div>
            <div style="margin-top:5px;display:flex;flex-wrap:wrap;align-items:center;gap:8px;"><span>9. Số định danh cá nhân của chủ hộ:</span> ${renderCccdBoxesHtml(headCccd)}</div>
            <div style="margin-top:5px;">10. Nội dung đề nghị<sup>(3)</sup>: <b>${esc(noiDung)}</b></div>
            <div style="margin-top:4px;">11. Những thành viên trong hộ gia đình cùng thay đổi:</div>
            <table style="width:100%;border-collapse:collapse;margin-top:4px;font-size:10.5pt;text-align:center;">
              <thead>
                <tr>
                  <th style="border:1px solid #000;padding:4px;width:32px;">TT</th>
                  <th style="border:1px solid #000;padding:4px;">Họ, chữ đệm và tên</th>
                  <th style="border:1px solid #000;padding:4px;">Ngày, tháng, năm sinh</th>
                  <th style="border:1px solid #000;padding:4px;">Giới tính</th>
                  <th style="border:1px solid #000;padding:4px;">Số định danh cá nhân</th>
                  <th style="border:1px solid #000;padding:4px;">Mối quan hệ với chủ hộ</th>
                </tr>
              </thead>
              <tbody>
                ${[1,2,3,4,5].map(n => `<tr><td style="border:1px solid #000;padding:3px;">${n}</td><td style="border:1px solid #000;"></td><td style="border:1px solid #000;"></td><td style="border:1px solid #000;"></td><td style="border:1px solid #000;"></td><td style="border:1px solid #000;"></td></tr>`).join('')}
              </tbody>
            </table>
          </div>

          <table style="width:100%;margin-top:16px;text-align:center;border-collapse:collapse;">
            <tr style="vertical-align:top;">
              <td style="width:26%;padding:0 3px;">
                <div style="font-style:italic;font-size:8.5pt;white-space:nowrap;">..., ngày ... tháng ... năm ...</div>
                <div style="font-weight:bold;font-size:9.5pt;">Ý KIẾN CỦA CHỦ HỘ</div>
              </td>
              <td style="width:26%;padding:0 3px;">
                <div style="font-style:italic;font-size:8.5pt;white-space:nowrap;">..., ngày ... tháng ... năm ...</div>
                <div style="font-weight:bold;font-size:9pt;">Ý KIẾN CỦA CHỦ SỞ HỮU CHỖ Ở HỢP PHÁP<sup>(5)</sup></div>
              </td>
              <td style="width:21%;padding:0 3px;">
                <div style="font-style:italic;font-size:8.5pt;white-space:nowrap;">..., ngày ... tháng ... năm ...</div>
                <div style="font-weight:bold;font-size:9pt;">Ý KIẾN CỦA CHA HOẶC MẸ HOẶC NGƯỜI GIÁM HỘ<sup>(6)</sup></div>
              </td>
              <td style="width:27%;padding:0 3px;">
                <div style="font-style:italic;font-size:9pt;white-space:nowrap;">${dateText}</div>
                <div style="font-weight:bold;font-size:9.5pt;">NGƯỜI KÊ KHAI<sup>(7)</sup></div>
              </td>
            </tr>
            <tr>
              <td style="height:60px;"></td>
              <td style="height:60px;"></td>
              <td></td>
              <td style="height:60px;vertical-align:middle;">
                ${sigUrl ? `<img src="${sigUrl}" alt="Chữ ký người kê khai" style="max-height:54px;max-width:130px;display:block;margin:0 auto;object-fit:contain;" />` : (isPrintMode ? '' : `<span class="text-[10px] text-slate-400 italic">(Chưa có chữ ký SV)</span>`)}
              </td>
            </tr>
            <tr style="vertical-align:top;">
              <td></td>
              <td></td>
              <td></td>
              <td style="font-weight:bold;font-size:13pt;white-space:nowrap;padding:0 3px;">${esc(r.FullName || '')}</td>
            </tr>
          </table>
        </div>
      `;
    }

    async function printRegistrationsListDirect(regsList) {
      if (!regsList || regsList.length === 0) {
        toast('Không có hồ sơ nào để in.', 'warn');
        return;
      }
      showLoading('Đang chuẩn bị bản in CT01 (' + regsList.length + ' phiếu)...');
      try {
        const sigUrls = await Promise.all(regsList.map(async (r) => {
          if (r.SignatureDataUrl) return r.SignatureDataUrl;
          if (r.HasSignature) {
            try {
              const sRes = await runGAS('apiGetSignatureImage', STATE.token, r.RegId);
              if (sRes && sRes.ok) return sRes.dataUrl;
            } catch (e) {}
          }
          return '';
        }));

        const pagesHtml = regsList.map((r, i) => buildCT01DocumentHtml(r, sigUrls[i], true)).join('');
        hideLoading();

        const win = window.open('', '_blank', 'width=900,height=750');
        if (win) {
          win.document.open();
          win.document.write(`<!DOCTYPE html>
<html lang="vi">
<head>
  <meta charset="UTF-8" />
  <title>In Phiếu Đăng Ký Tạm Trú CT01 (${regsList.length} phiếu)</title>
  <style>
    @page { size: A4 portrait; margin: 18mm 15mm 15mm 30mm; }
    body { font-family: 'Times New Roman', Times, serif; color: #000; background: #e2e8f0; margin: 0; padding: 16px; font-size: 12pt; line-height: 1.32; }
    .no-print { background: #0f172a; color: #fff; padding: 10px 16px; border-radius: 10px; margin: 0 auto 16px auto; max-width: 210mm; display: flex; align-items: center; justify-content: space-between; font-family: 'Segoe UI', Arial, sans-serif; font-size: 13px; }
    .no-print button { padding: 7px 14px; border: none; border-radius: 8px; font-weight: 700; cursor: pointer; margin-left: 8px; }
    .ct01-print-page { background: #fff; width: 210mm; min-height: 274mm; margin: 0 auto 16px auto; padding: 18mm 15mm 15mm 30mm; box-sizing: border-box; box-shadow: 0 2px 10px rgba(0,0,0,0.15); page-break-after: always; break-after: page; }
    .ct01-print-page:last-child { page-break-after: auto; break-after: auto; }
    .cccd-grid { display: inline-flex; border: 1px solid #000; vertical-align: middle; }
    .cccd-cell { width: 17px; height: 19px; line-height: 17px; text-align: center; border-right: 1px solid #000; font-weight: bold; font-size: 10.5pt; }
    .cccd-cell:last-child { border-right: none; }
    @media print {
      body { background: #fff; padding: 0; }
      .no-print { display: none !important; }
      .ct01-print-page { width: 100%; min-height: auto; margin: 0; padding: 0; box-shadow: none; }
    }
  </style>
</head>
<body>
  <div class="no-print">
    <span>Bản in Mẫu CT01 (${regsList.length} phiếu) — Khổ chuẩn A4</span>
    <div>
      <button onclick="window.print()" style="background:#10b981;color:#fff;">In ngay (Ctrl+P)</button>
      <button onclick="window.close()" style="background:#ef4444;color:#fff;">Đóng</button>
    </div>
  </div>
  ${pagesHtml}
  <script>window.addEventListener('load', function () { setTimeout(function () { window.print(); }, 300); });<\/script>
</body>
</html>`);
          win.document.close();
        } else {
          const printArea = document.getElementById('ct01PrintArea');
          printArea.innerHTML = pagesHtml;
          setTimeout(() => { window.print(); }, 150);
        }
      } catch (err) {
        hideLoading();
        toast(err.message, 'error');
      }
    }

    function printOneRegUI(regId) {
      const r = STATE.registrations.find(x => x.RegId === regId);
      if (r) printRegistrationsListDirect([r]);
    }

    function printSelectedRegsUI() {
      const ids = Array.from(document.querySelectorAll('.reg-chk:checked')).map(c => c.value);
      if (ids.length === 0) { toast('Vui lòng tích chọn ít nhất 1 hồ sơ để in.', 'warn'); return; }
      const idSet = new Set(ids);
      printRegistrationsListDirect(STATE.registrations.filter(r => idSet.has(r.RegId)));
    }

    async function printBatchDirectUI(batchId) {
      try {
        showLoading('Đang tải danh sách phiếu trong đợt để in...');
        const res = await runGAS('apiGetRegistrations', STATE.token, { batchId, status: 'ALL' });
        const list = (res.registrations || []).slice().reverse();
        hideLoading();
        if (list.length === 0) { toast('Đợt này chưa có hồ sơ nào.', 'warn'); return; }
        printRegistrationsListDirect(list);
      } catch (err) {
        hideLoading();
        toast(err.message, 'error');
      }
    }

    async function openCT01Preview(regId) {
      const r = STATE.registrations.find(x => x.RegId === regId); if (!r) return;
      let sigUrl = r.SignatureDataUrl || '';
      if (!sigUrl && r.HasSignature) {
        try {
          showLoading('Đang tải ảnh chữ ký bảo mật...');
          const sigRes = await runGAS('apiGetSignatureImage', STATE.token, regId);
          if (sigRes && sigRes.ok) sigUrl = sigRes.dataUrl;
        } catch (e) {} finally { hideLoading(); }
      }

      document.getElementById('ct01PreviewContent').innerHTML = buildCT01DocumentHtml(r, sigUrl, false);
      document.getElementById('btnPreviewTopPrint').onclick = function () { printOneRegUI(r.RegId); };

      const act = document.getElementById('previewModalActions');
      act.innerHTML = `
        <button type="button" onclick="printOneRegUI('${r.RegId}')" class="px-4 py-2 text-xs bg-slate-800 hover:bg-slate-900 text-white rounded-xl font-bold">In phiếu CT01</button>
        ${(STATE.user && STATE.user.role !== 'STUDENT' && r.HasSignature && r.Status !== 'DU_HO_SO') ? `<button type="button" onclick="closeModal('previewModal'); verifyOneReg('${r.RegId}', 'DU_HO_SO')" class="px-4 py-2 text-xs bg-emerald-600 text-white rounded-xl font-bold">Tích ĐỦ HỒ SƠ</button>` : ''}
        ${(STATE.user && STATE.user.role !== 'STUDENT' && r.Status !== 'CHO_KY') ? `<button type="button" onclick="closeModal('previewModal'); openReturnModal('${r.RegId}')" class="px-4 py-2 text-xs bg-amber-600 text-white rounded-xl font-bold">Trả hồ sơ làm lại</button>` : ''}
        <button type="button" onclick="closeModal('previewModal')" class="px-4 py-2 text-xs bg-white border rounded-xl font-semibold">Đóng</button>
      `;
      openModal('previewModal');
    }

    // =========================================================================
    // TẠO HỒ SƠ (5 CHẾ ĐỘ) & XUẤT WORD/PDF
    // =========================================================================
    function switchCreateMode(mode) {
      document.querySelectorAll('.create-mode-panel').forEach(p => p.classList.add('hidden'));
      document.querySelectorAll('.create-mode-btn').forEach(b => b.className = 'create-mode-btn px-3.5 py-2 rounded-xl text-xs font-semibold bg-slate-100 text-slate-700 hover:bg-slate-200');
      document.getElementById('createMode-' + mode).classList.remove('hidden');
      document.getElementById('modeBtn-' + mode).className = 'create-mode-btn px-3.5 py-2 rounded-xl text-xs font-bold bg-blue-700 text-white shadow-sm';
    }

    function renderSingleStudentSelect() {
      const q = document.getElementById('singleStuSearch').value.trim().toLowerCase();
      const list = STATE.students.filter(s =>
        !q || (s.Mssv || '').toLowerCase().includes(q) || s.FullName.toLowerCase().includes(q) || s.Cccd.includes(q)
      );
      const sel = document.getElementById('singleStuSelect');
      sel.innerHTML = list.map((s, idx) =>
        `<option value="${s.StudentId}" ${idx === 0 ? 'selected' : ''}>[${esc(s.Mssv || 'Chưa có MSSV')}] ${esc(s.FullName)} — Phòng: ${esc(s.Room || '-')} — CCCD: ${esc(s.Cccd)}</option>`
      ).join('');
    }

    function isStudentEligibleForRoomBatch(s) {
      const rk = STATE.registeredKeys || { ids: {}, cccds: {}, mssvs: {} };
      const sid = String(s.StudentId || '').trim();
      const cccd = String(s.Cccd || '').replace(/[^0-9]/g, '').trim();
      const mssv = String(s.Mssv || '').trim().toLowerCase();
      const inRegKeys = Boolean((sid && rk.ids && rk.ids[sid]) || (cccd && rk.cccds && rk.cccds[cccd]) || (mssv && rk.mssvs && rk.mssvs[mssv]));
      const inLiveRegs = (STATE.registrations || []).some(r =>
        (sid && String(r.StudentId || '').trim() === sid) ||
        (cccd && String(r.Cccd || '').replace(/[^0-9]/g, '').trim() === cccd) ||
        (mssv && String(r.Mssv || '').trim().toLowerCase() === mssv)
      );
      if (inRegKeys || inLiveRegs) return false;
      const normSt = String(s.TempResStatus || '')
        .toLowerCase()
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .replace(/đ/g, 'd')
        .replace(/\s+/g, ' ')
        .trim();
      if (!normSt) return true;
      if (normSt.indexOf('da gui dich vu cong') > -1) return false;
      if (normSt.indexOf('dang ky tam tru thanh cong') > -1) return false;
      return normSt === 'dich vu cong tu choi';
    }

    function renderRoomBatchPicker() {
      const searchEl = document.getElementById('roomPickSearch');
      if (!searchEl) return;
      const q = searchEl.value.trim().toLowerCase();
      const roomMap = {};
      STATE.roomList.forEach(rc => {
        const k = rc.RoomCode.trim().toUpperCase();
        roomMap[k] = { name: rc.RoomCode.trim(), head: '', count: 0, total: 0 };
      });
      STATE.rooms.forEach(r => {
        const k = r.RoomName.trim().toUpperCase();
        if (!roomMap[k]) roomMap[k] = { name: r.RoomName.trim(), head: '', count: 0, total: 0 };
        roomMap[k].head = r.HeadFullName || '';
      });
      STATE.students.forEach(s => {
        if (!s.Room) return;
        const k = s.Room.trim().toUpperCase();
        if (!roomMap[k]) roomMap[k] = { name: s.Room.trim(), head: '', count: 0, total: 0 };
        roomMap[k].total++;
        if (isStudentEligibleForRoomBatch(s)) roomMap[k].count++;
      });

      const eligibleRoomsMap = {};
      Object.values(roomMap).forEach(r => { if (r.count > 0) eligibleRoomsMap[r.name] = r; });
      Array.from(STATE.selectedRoomNames).forEach(rn => {
        if (!eligibleRoomsMap[rn]) STATE.selectedRoomNames.delete(rn);
      });

      const list = Object.values(roomMap)
        .filter(r => r.count > 0 && (!q || r.name.toLowerCase().includes(q) || r.head.toLowerCase().includes(q)))
        .sort((a, b) => a.name.localeCompare(b.name));

      const grid = document.getElementById('roomPickGrid');
      if (list.length === 0) {
        grid.innerHTML = `<div class="col-span-full text-xs text-slate-400 py-4 text-center">Không có phòng nào còn sinh viên chưa có hồ sơ.</div>`;
        document.getElementById('roomPickCount').textContent = 'Đã chọn: 0 phòng (0 SV)';
        return;
      }
      grid.innerHTML = list.map(r => {
        const checked = STATE.selectedRoomNames.has(r.name);
        return `
          <label class="border rounded-xl p-2.5 cursor-pointer flex items-start gap-2 text-xs ${checked ? 'bg-blue-50 border-blue-400' : 'bg-white border-slate-200 hover:bg-slate-50'}">
            <input type="checkbox" ${checked ? 'checked' : ''} onchange="togglePickRoom('${esc(r.name)}', this.checked)" class="mt-0.5" />
            <div>
              <div class="font-bold text-slate-900">Phòng ${esc(r.name)}</div>
              <div class="text-[11px] text-slate-600 font-medium">${r.count} SV đủ ĐK${r.head ? ' • CH: ' + esc(r.head) : ''}</div>
            </div>
          </label>
        `;
      }).join('');
      let selectedSvCount = 0;
      STATE.selectedRoomNames.forEach(rn => { if (eligibleRoomsMap[rn]) selectedSvCount += eligibleRoomsMap[rn].count; });
      document.getElementById('roomPickCount').textContent = 'Đã chọn: ' + STATE.selectedRoomNames.size + ' phòng (' + selectedSvCount + ' SV)';
    }

    function togglePickRoom(roomName, checked) {
      if (checked) STATE.selectedRoomNames.add(roomName);
      else STATE.selectedRoomNames.delete(roomName);
      renderRoomBatchPicker();
    }

    function renderMultiStudentPicker() {
      const q = document.getElementById('multiStuSearch').value.trim().toLowerCase();
      const list = STATE.students.filter(s =>
        !q || (s.Mssv || '').toLowerCase().includes(q) || s.FullName.toLowerCase().includes(q) || s.Cccd.includes(q) || (s.Room || '').toLowerCase().includes(q)
      );
      document.getElementById('multiStuTableBody').innerHTML = list.map(s => `
        <tr class="hover:bg-slate-50">
          <td class="p-2.5"><input type="checkbox" class="pick-stu-chk" value="${s.StudentId}" ${STATE.selectedStudentIds.has(s.StudentId) ? 'checked' : ''} onchange="togglePickStudent('${s.StudentId}', this.checked)" /></td>
          <td class="p-2.5 font-mono">${esc(s.Mssv || '-')}</td>
          <td class="p-2.5 font-semibold">${esc(s.FullName)}</td>
          <td class="p-2.5">${esc(s.Dob)}</td>
          <td class="p-2.5 font-mono">${esc(s.Cccd)}</td>
          <td class="p-2.5">${esc(s.Room || '-')}</td>
        </tr>
      `).join('');
      document.getElementById('multiSelectedCount').textContent = 'Đã chọn: ' + STATE.selectedStudentIds.size;
    }

    function togglePickStudent(id, checked) {
      if (checked) STATE.selectedStudentIds.add(id); else STATE.selectedStudentIds.delete(id);
      document.getElementById('multiSelectedCount').textContent = 'Đã chọn: ' + STATE.selectedStudentIds.size;
    }
    function toggleAllPickStudents(checked) {
      document.querySelectorAll('.pick-stu-chk').forEach(c => {
        c.checked = checked;
        if (checked) STATE.selectedStudentIds.add(c.value); else STATE.selectedStudentIds.delete(c.value);
      });
      document.getElementById('multiSelectedCount').textContent = 'Đã chọn: ' + STATE.selectedStudentIds.size;
    }

    function previewPastedMssv() {
      const raw = document.getElementById('pasteMssvInput').value;
      const tokens = raw.split(/[\r\n,;\t\s]+/).map(x => x.trim()).filter(Boolean);
      const uniqueTokens = Array.from(new Set(tokens));
      const matched = [];
      const notFound = [];

      uniqueTokens.forEach(code => {
        const lower = code.toLowerCase();
        const found = STATE.students.find(s => (s.Mssv && s.Mssv.trim().toLowerCase() === lower) || s.Cccd === code);
        if (found) matched.push(found);
        else notFound.push(code);
      });

      STATE.pastedMatchedMssv = matched.map(s => s.Mssv || s.Cccd);
      document.getElementById('btnCreateFromPaste').disabled = matched.length === 0;
      document.getElementById('pasteMssvStats').textContent = `Khớp ${matched.length}/${uniqueTokens.length} mã`;

      const nfBox = document.getElementById('pasteMssvNotFound');
      if (notFound.length > 0) {
        nfBox.textContent = 'Không tìm thấy trong Data SV: ' + notFound.join(', ');
        nfBox.classList.remove('hidden');
      } else {
        nfBox.classList.add('hidden');
      }

      document.getElementById('pasteMssvPreviewBody').innerHTML = matched.map(s => `
        <tr><td class="p-2 font-mono">${esc(s.Mssv || '-')}</td><td class="p-2 font-medium">${esc(s.FullName)}</td><td class="p-2">${esc(s.Room || '-')}</td><td class="p-2 font-mono">${esc(s.Cccd)}</td></tr>
      `).join('');
    }

    function parseExcelFile(file, callback) {
      const reader = new FileReader();
      reader.onload = (e) => {
        try {
          const wb = XLSX.read(new Uint8Array(e.target.result), { type: 'array' });
          const ws = wb.Sheets[wb.SheetNames[0]];
          const raw = XLSX.utils.sheet_to_json(ws, { defval: '', raw: false });
          const mapped = raw.map(row => {
            const get = (...keys) => {
              for (const k of Object.keys(row)) {
                const nk = k.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd').trim();
                for (const target of keys) if (nk.includes(target)) return String(row[k] || '').trim();
              }
              return '';
            };
            return {
              Mssv: get('mssv', 'ma so sinh vien', 'ma sv', 'ma sinh vien'),
              FullName: get('ho va ten', 'ho ten', 'fullname', 'ten sinh vien', 'ho, chu dem'),
              Dob: get('ngay sinh', 'dob', 'ngay, thang'),
              Gender: get('gioi tinh', 'gender'),
              Cccd: get('dinh danh', 'cccd', 'cmnd', 'so ddcn'),
              Phone: get('dien thoai', 'sdt', 'phone'),
              Email: get('email', 'mail'),
              Room: get('phong', 'room'),
              TempResStatus: get('trang thai tam tru', 'trang thai dang ky', 'trang thai'),
              Note: get('ghi chu', 'note')
            };
          }).filter(r => r.FullName || r.Cccd || r.Mssv);
          callback(mapped);
        } catch (err) { toast('Không đọc được file Excel: ' + err.message, 'error'); }
      };
      reader.readAsArrayBuffer(file);
    }

    function handleBatchExcelFile(e) {
      const file = e.target.files[0]; if (!file) return;
      parseExcelFile(file, (rows) => {
        STATE.batchExcelRows = rows;
        document.getElementById('btnCreateFromExcel').disabled = rows.length === 0;
        document.getElementById('batchExcelPreviewWrap').classList.toggle('hidden', rows.length === 0);
        document.getElementById('batchExcelPreviewBody').innerHTML = rows.map((r, i) => `
          <tr><td class="p-2">${i + 1}</td><td class="p-2 font-mono">${esc(r.Mssv)}</td><td class="p-2 font-medium">${esc(r.FullName)}</td><td class="p-2">${esc(r.Dob)}</td><td class="p-2 font-mono">${esc(r.Cccd)}</td><td class="p-2">${esc(r.Room)}</td></tr>
        `).join('');
        toast(`Đã đọc ${rows.length} dòng từ file Excel.`);
      });
    }

    async function submitCreateBatch(mode) {
      const regType = document.querySelector('input[name="batchRegType"]:checked').value;
      const batchName = document.getElementById('newBatchName').value.trim();
      const note = document.getElementById('newBatchNote').value.trim();
      let payload = { mode, regType, batchName, note };

      if (mode === 'SINGLE') {
        const id = document.getElementById('singleStuSelect').value;
        if (!id) { toast('Vui lòng chọn 1 sinh viên.', 'warn'); return; }
        payload.studentIds = [id];
      } else if (mode === 'BY_ROOM') {
        const rms = Array.from(STATE.selectedRoomNames);
        if (rms.length === 0) { toast('Vui lòng chọn ít nhất 1 phòng ở.', 'warn'); return; }
        payload.roomNames = rms;
      } else if (mode === 'SELECTED') {
        const ids = Array.from(STATE.selectedStudentIds);
        if (ids.length === 0) { toast('Vui lòng tích chọn ít nhất 1 sinh viên.', 'warn'); return; }
        payload.studentIds = ids;
      } else if (mode === 'PASTE_MSSV') {
        if (STATE.pastedMatchedMssv.length === 0) { toast('Chưa có MSSV hợp lệ khớp trong Data.', 'warn'); return; }
        payload.mssvList = STATE.pastedMatchedMssv;
      } else if (mode === 'EXCEL') {
        if (STATE.batchExcelRows.length === 0) { toast('Vui lòng chọn file Excel hợp lệ.', 'warn'); return; }
        payload.excelRows = STATE.batchExcelRows;
      }

      const payloadCopy = JSON.parse(JSON.stringify(payload));
      document.getElementById('newBatchName').value = '';
      document.getElementById('newBatchNote').value = '';
      STATE.selectedStudentIds.clear();
      STATE.selectedRoomNames.clear();
      STATE.pastedMatchedMssv = [];
      STATE.batchExcelRows = [];
      document.getElementById('pasteMssvInput').value = '';
      document.getElementById('pasteMssvPreviewBody').innerHTML = '';
      document.getElementById('btnCreateFromPaste').disabled = true;
      document.getElementById('batchExcelInput').value = '';
      document.getElementById('batchExcelPreviewWrap').classList.add('hidden');
      document.getElementById('btnCreateFromExcel').disabled = true;

      enqueueBgTask({
        label: `Tạo đợt hồ sơ ${batchName || mode}`,
        optimisticToast: 'Đã tiếp nhận tạo đợt hồ sơ — hệ thống đang tạo & gửi email ngầm, bạn có thể làm việc khác.',
        fn: () => runGAS('apiCreateBatch', STATE.token, payloadCopy),
        onSuccess: (res) => {
          if (res && res.message) toast(res.message);
          invalidateCache('allRegistrations');
          loadBatches(true);
          loadStudents(true);
          loadRooms(true);
        }
      });
    }

    function syncFilterRegBatchSelect() {
      const sel = document.getElementById('filterRegBatch');
      if (!sel) return;
      const cur = sel.value;
      sel.innerHTML = `<option value="ALL">Tất cả đợt hồ sơ</option>` +
        (STATE.batches || []).map(b => `<option value="${b.BatchId}">${esc(b.BatchName)} (${(b.Stats && b.Stats.total) || b.TotalStudents || 0} SV)</option>`).join('');
      if (cur && Array.from(sel.options).some(o => o.value === cur)) sel.value = cur;
    }

    async function loadBatches(force = true) {
      if (!force && STATE._loaded.batches) {
        syncFilterRegBatchSelect();
        renderBatchesList();
        return;
      }
      try {
        const res = await runGAS('apiGetBatches', STATE.token);
        STATE.batches = res.batches || [];
        markCacheFresh('batches');
        syncFilterRegBatchSelect();
        renderBatchesList();
      } catch (err) { toast(err.message, 'error'); }
    }

    function renderBatchesList() {
      const el = document.getElementById('batchesList');
      if (!el) return;
      if (STATE.batches.length === 0) { el.innerHTML = `<div class="text-center text-slate-400 py-8 text-sm">Chưa có đợt hồ sơ nào được tạo.</div>`; return; }
      const isAdmin = STATE.user && STATE.user.role === 'ADMIN';
      el.innerHTML = STATE.batches.map(b => `
        <div class="border border-slate-200 rounded-2xl p-4 flex flex-col md:flex-row md:items-center justify-between gap-4 hover:bg-slate-50/70 transition">
          <div class="space-y-1">
            <div class="font-extrabold text-slate-900">${esc(b.BatchName)}</div>
            <div class="text-xs text-slate-500">Mã đợt: <span class="font-mono">${esc(b.BatchId)}</span> • Tạo bởi: ${esc(b.CreatedBy)} • ${esc(b.CreatedAt)} ${b.Note ? '• ' + esc(b.Note) : ''}</div>
            <div class="flex flex-wrap gap-2 text-xs pt-1">
              <span class="px-2.5 py-0.5 rounded-lg bg-slate-100 text-slate-700 font-bold">Tổng: ${b.Stats.total}</span>
              <span class="px-2.5 py-0.5 rounded-lg bg-blue-50 text-blue-800 font-bold">Đã gửi: ${b.Stats.daGui}</span>
              <span class="px-2.5 py-0.5 rounded-lg bg-emerald-50 text-emerald-800 font-bold">Đủ hồ sơ: ${b.Stats.duHoSo}</span>
              <span class="px-2.5 py-0.5 rounded-lg bg-amber-50 text-amber-800 font-bold">Chờ ký: ${b.Stats.choKy + b.Stats.thuHoi}</span>
              <span class="px-2.5 py-0.5 rounded-lg bg-rose-50 text-rose-700 font-bold">Trả lại: ${b.Stats.boSung}</span>
            </div>
          </div>
          <div class="flex flex-wrap items-center gap-1.5">
            <button type="button" onclick="openBatchReviewAndSign('${b.BatchId}')" class="px-3 py-1.5 bg-blue-50 hover:bg-blue-100 text-blue-800 border border-blue-200 rounded-xl text-xs font-bold" title="Mở danh sách hồ sơ của đợt này để kiểm tra hoặc xóa lẻ SV ra trường">Quản lý DS / Xóa lẻ</button>
            ${(b.Stats.choKy + b.Stats.thuHoi + b.Stats.boSung) > 0 ? `<button type="button" onclick="exportBatchUnsignedExcel('${b.BatchId}', '${esc(b.BatchName)}')" class="px-3 py-1.5 bg-amber-50 hover:bg-amber-100 text-amber-900 border border-amber-200 rounded-xl text-xs font-bold">Excel chưa ký (${b.Stats.choKy + b.Stats.thuHoi + b.Stats.boSung})</button>` : ''}
            <button type="button" onclick="printBatchDirectUI('${b.BatchId}')" class="px-3 py-1.5 bg-slate-800 hover:bg-slate-900 text-white rounded-xl text-xs font-bold">In CT01</button>
            ${b.WordUrl ? `<a href="${esc(b.WordUrl)}" target="_blank" class="px-3 py-1.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold">Word (.docx)</a>` : ''}
            ${b.PdfZipUrl ? `<a href="${esc(b.PdfZipUrl)}" target="_blank" class="px-3 py-1.5 bg-rose-600 hover:bg-rose-700 text-white rounded-xl text-xs font-bold">ZIP PDF</a>` : ''}
            ${b.PdfFolderUrl ? `<a href="${esc(b.PdfFolderUrl)}" target="_blank" class="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-semibold">Thư mục PDF</a>` : ''}
            ${b.CvWordUrl ? `<a href="${esc(b.CvWordUrl)}" target="_blank" class="px-3 py-1.5 bg-violet-600 hover:bg-violet-700 text-white rounded-xl text-xs font-bold">CV Word</a>` : ''}
            ${b.CvPdfUrl ? `<a href="${esc(b.CvPdfUrl)}" target="_blank" class="px-3 py-1.5 bg-purple-600 hover:bg-purple-700 text-white rounded-xl text-xs font-bold">CV PDF</a>` : ''}
            ${(b.Stats.choKy + b.Stats.thuHoi + b.Stats.boSung) > 0 ? `<button type="button" onclick="sendBatchReminderUI('${b.BatchId}', '${esc(b.BatchName)}')" class="px-3 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold">Nhắc ký (${b.Stats.choKy + b.Stats.thuHoi + b.Stats.boSung})</button>` : ''}
            ${isAdmin ? `
              <button type="button" onclick="openExportModal('${b.BatchId}', '${esc(b.BatchName)}')" class="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold">${b.WordUrl ? 'Xuất lại' : 'Xuất file'}</button>
              <button type="button" onclick="deleteBatch('${b.BatchId}')" class="px-3 py-1.5 bg-rose-50 hover:bg-rose-100 text-rose-700 rounded-xl text-xs font-bold">Xóa</button>
            ` : ''}
          </div>
        </div>
      `).join('');
    }

    function openExportModal(batchId, batchName) {
      document.getElementById('exportBatchId').value = batchId;
      document.getElementById('exportBatchTitle').textContent = 'Đợt hồ sơ: ' + batchName;
      openModal('exportModal');
    }
    async function executeExportBatch() {
      const batchId = document.getElementById('exportBatchId').value;
      const signDateStr = document.getElementById('exportSignDate').value;
      const onlyVerified = document.getElementById('exportOnlyVerified').checked;
      closeModal('exportModal');
      try {
        showLoading('Đang kết xuất file Word tổng (.docx) & tách ZIP PDF...');
        const res = await runGAS('apiExportBatch', STATE.token, { batchId, signDateStr, onlyVerified });
        toast(res.message); loadBatches();
      } catch (err) { toast(err.message, 'error'); } finally { hideLoading(); }
    }
    async function deleteBatch(batchId) {
      const ok = await uiConfirm('Xác nhận xóa đợt hồ sơ này cùng các bản ghi liên quan?', 'Xóa đợt hồ sơ', 'Xóa đợt', true);
      if (!ok) return;
      try { showLoading('Đang xóa...'); const res = await runGAS('apiDeleteBatch', STATE.token, batchId); invalidateCache('allRegistrations'); toast(res.message); loadBatches(true); loadStudents(true); }
      catch (err) { toast(err.message, 'error'); } finally { hideLoading(); }
    }

    // =========================================================================
    // DANH MỤC PHÒNG Ở & CHỦ HỘ TẠM TRÚ
    // =========================================================================
    async function loadRoomList(force = true) {
      if (!force && STATE._loaded.roomList) {
        populateAllRoomDropdowns();
        renderRoomCatalogChips();
        renderRoomBatchPicker();
        return;
      }
      try {
        const res = await runGAS('apiGetRoomList', STATE.token);
        STATE.roomList = res.roomList || [];
        markCacheFresh('roomList');
        populateAllRoomDropdowns();
        renderRoomCatalogChips();
        renderRoomBatchPicker();
        refreshDataSvSyncStatusUI();
      } catch (err) { toast(err.message, 'error'); }
    }

    function populateAllRoomDropdowns() {
      const codes = STATE.roomList.map(r => r.RoomCode);
      const fillSelect = (id, firstLabel, firstVal, preserve) => {
        const el = document.getElementById(id);
        if (!el) return;
        const cur = preserve ? el.value : '';
        el.innerHTML = `<option value="${firstVal}">${firstLabel}</option>` +
          codes.map(c => `<option value="${esc(c)}">Phòng ${esc(c)}</option>`).join('');
        if (cur && codes.includes(cur)) el.value = cur;
      };
      fillSelect('stuFilterRoom', 'Tất cả phòng', 'ALL', true);
      fillSelect('filterRegRoom', 'Tất cả phòng', 'ALL', true);
      fillSelect('stuFormRoom', '-- Chọn phòng ở --', '', true);
      fillSelect('rmFormName', '-- Chọn phòng ở --', '', true);
    }

    function renderRoomCatalogChips() {
      const badge = document.getElementById('roomCatalogBadge');
      const wrap = document.getElementById('roomCatalogChips');
      if (!badge || !wrap) return;
      badge.textContent = STATE.roomList.length + ' phòng';
      if (STATE.roomList.length === 0) {
        wrap.innerHTML = `<span class="text-xs text-slate-400">Chưa có phòng nào trong danh mục.</span>`;
        return;
      }
      wrap.innerHTML = STATE.roomList.map(r => `
        <span class="inline-flex items-center gap-1 px-2.5 py-1 rounded-xl bg-slate-100 border border-slate-200 text-xs font-mono font-bold text-slate-700">
          ${esc(r.RoomCode)}
          <button type="button" onclick="deleteRoomCatalogItem('${esc(r.RoomCode)}')" class="text-rose-500 hover:text-rose-700 font-bold ml-0.5" title="Xóa phòng">&times;</button>
        </span>
      `).join('');
    }

    async function addSingleRoomCatalog() {
      const code = document.getElementById('catRoomCode').value.trim().toUpperCase();
      const area = document.getElementById('catRoomArea').value.trim();
      if (!code) { toast('Vui lòng nhập mã phòng.', 'warn'); return; }
      try {
        showLoading('Đang thêm phòng...');
        const res = await runGAS('apiSaveRoomCatalogItem', STATE.token, { RoomCode: code, Area: area, Note: '' });
        toast(res.message);
        document.getElementById('catRoomCode').value = '';
        loadRoomList();
      } catch (err) { toast(err.message, 'error'); } finally { hideLoading(); }
    }

    async function bulkCreateRoomsCatalog() {
      const prefix = document.getElementById('bulkPrefix').value.trim().toUpperCase();
      const startNum = document.getElementById('bulkStart').value;
      const endNum = document.getElementById('bulkEnd').value;
      const padLength = document.getElementById('bulkPad').value;
      if (!prefix) { toast('Vui lòng nhập tiền tố dãy phòng (VD: A1, B2).', 'warn'); return; }
      try {
        showLoading('Đang tạo hàng loạt danh sách phòng...');
        const res = await runGAS('apiBulkCreateRoomList', STATE.token, { prefix, startNum, endNum, padLength, area: 'Dãy ' + prefix });
        toast(res.message);
        loadRoomList();
      } catch (err) { toast(err.message, 'error'); } finally { hideLoading(); }
    }

    async function deleteRoomCatalogItem(code) {
      const ok = await uiConfirm('Xóa phòng ' + code + ' khỏi danh mục menu thả xuống?', 'Xóa mã phòng', 'Xóa', true);
      if (!ok) return;
      try {
        showLoading('Đang xóa...');
        const res = await runGAS('apiDeleteRoomCatalogItem', STATE.token, code);
        toast(res.message);
        loadRoomList();
      } catch (err) { toast(err.message, 'error'); } finally { hideLoading(); }
    }

    async function resetStudentDataSheetUI() {
      const ok1 = await uiConfirm('CẢNH BÁO: Thao tác này sẽ xóa sạch sheet Students hiện tại và khởi tạo lại chuẩn 13 cột chống lệch dòng.\n\nBạn chắc chắn muốn tiếp tục?', 'Khởi tạo lại bảng Data SV', 'Tiếp tục', true);
      if (!ok1) return;
      try {
        showLoading('Đang khởi tạo lại bảng Data sinh viên...');
        const res = await runGAS('apiResetStudentSheet', STATE.token);
        toast(res.message);
        loadRoomList();
        loadStudents();
      } catch (err) { toast(err.message, 'error'); } finally { hideLoading(); }
    }

    async function fixAllSheetsUI() {
      try {
        showLoading('Đang kiểm tra & sửa cấu trúc bảng dữ liệu...');
        const res = await runGAS('apiFixAllSheets', STATE.token);
        toast(res.message);
        loadBatches();
      } catch (err) { toast(err.message, 'error'); } finally { hideLoading(); }
    }

    async function loadRooms(force = true) {
      if (!force && STATE._loaded.rooms) {
        document.getElementById('roomTotalBadge').textContent = STATE.rooms.length + ' phòng';
        renderRoomsTable();
        renderRoomBatchPicker();
        return;
      }
      try {
        const res = await runGAS('apiGetRooms', STATE.token);
        STATE.rooms = res.rooms || [];
        markCacheFresh('rooms');
        document.getElementById('roomTotalBadge').textContent = STATE.rooms.length + ' phòng';
        renderRoomsTable();
        renderRoomBatchPicker();
      } catch (err) { toast(err.message, 'error'); }
    }

    function renderRoomsTable() {
      const q = document.getElementById('roomSearchInput').value.trim().toLowerCase();
      const filtered = STATE.rooms.filter(r =>
        !q || r.RoomName.toLowerCase().includes(q) || (r.HeadFullName || '').toLowerCase().includes(q) || (r.HeadCccd || '').includes(q)
      );
      const isAdmin = STATE.user && STATE.user.role === 'ADMIN';
      const tbody = document.getElementById('roomsTableBody');
      if (filtered.length === 0) {
        tbody.innerHTML = `<tr><td colspan="8" class="p-8 text-center text-slate-400">Chưa có dữ liệu phòng ở &amp; chủ hộ tạm trú.</td></tr>`;
        return;
      }
      tbody.innerHTML = filtered.map(r => `
        <tr class="hover:bg-slate-50/80">
          <td class="p-3 font-extrabold text-blue-900">Phòng ${esc(r.RoomName)}</td>
          <td class="p-3 font-bold text-slate-900">${esc(r.HeadFullName || '-')}</td>
          <td class="p-3">${esc(r.HeadDob || '-')}</td>
          <td class="p-3 font-mono text-blue-800 font-semibold">${esc(r.HeadCccd || '-')}</td>
          <td class="p-3 text-xs font-bold text-emerald-700">${esc(r.HeadTempResExpiry || '-')}</td>
          <td class="p-3 text-center"><span class="px-2.5 py-0.5 bg-slate-100 rounded-full text-xs font-bold">${r.StudentCount || 0}</span></td>
          <td class="p-3 text-xs text-slate-500">${esc(r.Note || '')}</td>
          <td class="p-3 text-right whitespace-nowrap space-x-1">
            ${isAdmin ? `
              <button type="button" onclick="openRoomModal('${r.RoomId}')" class="px-2.5 py-1 text-xs bg-blue-50 hover:bg-blue-100 text-blue-700 rounded-lg font-bold">Sửa</button>
              <button type="button" onclick="deleteRoom('${r.RoomId}')" class="px-2.5 py-1 text-xs bg-rose-50 hover:bg-rose-100 text-rose-700 rounded-lg font-bold">Xóa</button>
            ` : '-'}
          </td>
        </tr>
      `).join('');
    }

    function openRoomModal(roomId) {
      const r = roomId ? STATE.rooms.find(x => x.RoomId === roomId) : null;
      document.getElementById('roomModalTitle').textContent = r ? ('Cập nhật Phòng ' + r.RoomName) : 'Thêm Phòng ở & Chủ hộ tạm trú';
      document.getElementById('rmFormId').value = r ? r.RoomId : '';
      populateAllRoomDropdowns();
      const rmSel = document.getElementById('rmFormName');
      if (r && r.RoomName && !Array.from(rmSel.options).some(o => o.value === r.RoomName)) {
        const opt = document.createElement('option'); opt.value = r.RoomName; opt.textContent = 'Phòng ' + r.RoomName; rmSel.appendChild(opt);
      }
      rmSel.value = r ? r.RoomName : '';
      document.getElementById('rmFormHeadName').value = r ? r.HeadFullName : '';
      document.getElementById('rmFormHeadDob').value = r ? r.HeadDob : '';
      document.getElementById('rmFormHeadCccd').value = r ? r.HeadCccd : '';
      document.getElementById('rmFormHeadExpiry').value = r ? (r.HeadTempResExpiry || '') : '';
      document.getElementById('rmFormNote').value = r ? r.Note : '';

      const pick = document.getElementById('rmPickFromStudent');
      pick.innerHTML = `<option value="">-- Chọn nhanh từ danh sách sinh viên (tùy chọn) --</option>` +
        STATE.students.map(s => `<option value="${s.StudentId}">[P.${esc(s.Room || '?')}] ${esc(s.Mssv || '')} - ${esc(s.FullName)} (${esc(s.Cccd)})</option>`).join('');
      openModal('roomModal');
    }

    function fillRoomHeadFromStudent() {
      const id = document.getElementById('rmPickFromStudent').value;
      const s = STATE.students.find(x => x.StudentId === id);
      if (!s) return;
      if (!document.getElementById('rmFormName').value.trim() && s.Room) document.getElementById('rmFormName').value = s.Room;
      document.getElementById('rmFormHeadName').value = s.FullName || '';
      document.getElementById('rmFormHeadDob').value = s.Dob || '';
      document.getElementById('rmFormHeadCccd').value = s.Cccd || '';
    }

    async function saveRoomForm() {
      const payload = {
        RoomId: document.getElementById('rmFormId').value,
        RoomName: document.getElementById('rmFormName').value.trim(),
        HeadFullName: document.getElementById('rmFormHeadName').value.trim(),
        HeadDob: document.getElementById('rmFormHeadDob').value.trim(),
        HeadCccd: document.getElementById('rmFormHeadCccd').value.trim(),
        HeadTempResExpiry: document.getElementById('rmFormHeadExpiry').value.trim(),
        Note: document.getElementById('rmFormNote').value.trim()
      };
      closeModal('roomModal');
      const prevRooms = JSON.parse(JSON.stringify(STATE.rooms || []));
      if (payload.RoomId) {
        const rmHit = (STATE.rooms || []).find(r => r.RoomId === payload.RoomId);
        if (rmHit) Object.assign(rmHit, payload);
        if (typeof renderRoomsTable === 'function') renderRoomsTable();
      }
      enqueueBgTask({
        label: `Lưu phòng ${payload.RoomName}`,
        optimisticToast: `Đã lưu phòng ${payload.RoomName} — đang đồng bộ ngầm.`,
        fn: () => runGAS('apiSaveRoom', STATE.token, payload),
        onSuccess: () => { loadRooms(true); loadStudents(true); },
        onError: () => {
          STATE.rooms = prevRooms;
          if (typeof renderRoomsTable === 'function') renderRoomsTable();
        }
      });
    }

    async function deleteRoom(roomId) {
      const ok = await uiConfirm('Xác nhận xóa thông tin chủ hộ của phòng ở này?', 'Xóa phòng', 'Xóa', true);
      if (!ok) return;
      try { showLoading('Đang xóa...'); const res = await runGAS('apiDeleteRoom', STATE.token, roomId); toast(res.message); loadRooms(); }
      catch (err) { toast(err.message, 'error'); } finally { hideLoading(); }
    }

    function downloadRoomExcelTemplate() {
      const sample = [{ 'Phòng': 'A002', 'Họ và tên chủ hộ': 'Đàng Nữ Hoàng Phương', 'Ngày sinh': '18/11/2005', 'Số định danh cá nhân': '058305000606', 'Hết hạn tạm trú': '30/06/2027', 'Ghi chú': '' }];
      const ws = XLSX.utils.json_to_sheet(sample);
      const wb = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(wb, ws, 'PhongVaChuHo');
      XLSX.writeFile(wb, 'Mau_Phong_ChuHo_KTX_HCMUE.xlsx');
    }

    function handleImportRoomsExcel(e) {
      const file = e.target.files[0]; if (!file) return;
      const reader = new FileReader();
      reader.onload = async (ev) => {
        try {
          const wb = XLSX.read(new Uint8Array(ev.target.result), { type: 'array' });
          const raw = XLSX.utils.sheet_to_json(wb.Sheets[wb.SheetNames[0]], { defval: '', raw: false });
          const rows = raw.map(row => {
            const get = (...keys) => {
              for (const k of Object.keys(row)) {
                const nk = k.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd').trim();
                for (const target of keys) if (nk.includes(target)) return String(row[k] || '').trim();
              }
              return '';
            };
            return {
              RoomName: get('phong', 'room'),
              HeadFullName: get('ho va ten', 'chu ho', 'ho ten'),
              HeadDob: get('ngay sinh', 'dob'),
              HeadCccd: get('dinh danh', 'cccd', 'cmnd'),
              HeadTempResExpiry: get('het han', 'expiry'),
              Note: get('ghi chu', 'note')
            };
          }).filter(r => r.RoomName);
          if (rows.length === 0) { toast('Không tìm thấy dữ liệu phòng hợp lệ.', 'warn'); return; }
          showLoading('Đang import danh sách phòng & chủ hộ...');
          const res = await runGAS('apiImportRooms', STATE.token, rows);
          toast(res.message); loadRooms();
        } catch (err) { toast(err.message, 'error'); } finally { hideLoading(); e.target.value = ''; }
      };
      reader.readAsArrayBuffer(file);
    }

    // =========================================================================
    // DATA SINH VIÊN
    // =========================================================================
    async function loadStudents(force = true) {
      if (!force && STATE._loaded.students) {
        document.getElementById('stuTotalBadge').textContent = STATE.students.length + ' sinh viên';
        renderStudentsTable();
        renderSingleStudentSelect();
        renderMultiStudentPicker();
        renderRoomBatchPicker();
        return;
      }
      try {
        const res = await runGAS('apiGetStudents', STATE.token);
        STATE.students = res.students || [];
        STATE.registeredKeys = res.registeredKeys || { ids: {}, cccds: {}, mssvs: {} };
        markCacheFresh('students');
        document.getElementById('stuTotalBadge').textContent = STATE.students.length + ' sinh viên';
        renderStudentsTable();
        renderSingleStudentSelect();
        renderMultiStudentPicker();
        renderRoomBatchPicker();
      } catch (err) { toast(err.message, 'error'); }
    }

    function isStudentWithoutTempRes(s) {
      const st = String(s.TempResStatus || '').trim();
      if (!st) return true;
      return st === 'Dịch vụ công từ chối';
    }

    function isStudentInRegistrations(s) {
      const rk = STATE.registeredKeys || { ids: {}, cccds: {}, mssvs: {} };
      const sid = String(s.StudentId || '').trim();
      const cccd = String(s.Cccd || '').replace(/[^0-9]/g, '').trim();
      const mssv = String(s.Mssv || '').trim().toLowerCase();
      return Boolean((sid && rk.ids && rk.ids[sid]) || (cccd && rk.cccds && rk.cccds[cccd]) || (mssv && rk.mssvs && rk.mssvs[mssv]));
    }

    function getFilteredStudentsForTable() {
      const q = document.getElementById('stuSearchInput').value.trim().toLowerCase();
      const rmFilter = document.getElementById('stuFilterRoom').value;
      const stFilter = document.getElementById('stuFilterTempStatus').value;
      return STATE.students.filter(s => {
        const matchRoom = rmFilter === 'ALL' || (s.Room || '').trim().toUpperCase() === rmFilter.toUpperCase();
        const stVal = (s.TempResStatus || '').trim();
        let matchSt = true;
        if (stFilter === 'NONE') matchSt = !stVal;
        else if (stFilter === 'CHUA_CO_TAM_TRU') matchSt = isStudentWithoutTempRes(s);
        else if (stFilter === 'CHUA_TAO_HO_SO') matchSt = isStudentWithoutTempRes(s) && !isStudentInRegistrations(s);
        else if (stFilter !== 'ALL') matchSt = (stVal === stFilter);

        const matchQ = !q || (s.Mssv || '').toLowerCase().includes(q) || s.FullName.toLowerCase().includes(q) || (s.Email || '').toLowerCase().includes(q) || s.Cccd.includes(q) || (s.Phone || '').includes(q) || (s.Room || '').toLowerCase().includes(q);
        return matchRoom && matchSt && matchQ;
      });
    }

    function quickSetStudentTempFilter(val) {
      const sel = document.getElementById('stuFilterTempStatus');
      if (!sel) return;
      sel.value = val;
      renderStudentsTable();
    }

    function renderStudentsTable() {
      const filtered = getFilteredStudentsForTable();
      const badge = document.getElementById('stuTotalBadge');
      if (badge) {
        badge.textContent = filtered.length === STATE.students.length
          ? `${STATE.students.length} sinh viên`
          : `Lọc: ${filtered.length} / ${STATE.students.length} SV`;
      }
      const expBtnLbl = document.getElementById('btnExportFilteredStuLabel');
      if (expBtnLbl) expBtnLbl.textContent = `Xuất Excel theo bộ lọc (${filtered.length})`;

      const isAdmin = STATE.user && STATE.user.role === 'ADMIN';
      const tbody = document.getElementById('studentsTableBody');
      if (filtered.length === 0) { tbody.innerHTML = `<tr><td colspan="8" class="p-8 text-center text-slate-400">Không có sinh viên nào khớp bộ lọc hiện tại.</td></tr>`; return; }
      tbody.innerHTML = filtered.map(s => {
        const st = s.TempResStatus || '';
        const stBadgeCls = st.includes('thành công') ? 'bg-emerald-50 text-emerald-800 border border-emerald-200' : (st === 'Đã gửi dịch vụ công' ? 'bg-blue-50 text-blue-800 border border-blue-200' : (st === 'Dịch vụ công từ chối' ? 'bg-rose-50 text-rose-700 border border-rose-200' : 'bg-slate-100 text-slate-500'));
        return `
        <tr class="hover:bg-slate-50/80">
          <td class="p-3"><input type="checkbox" class="stu-tbl-chk" value="${s.StudentId}" /></td>
          <td class="p-3 font-mono text-xs font-extrabold text-slate-700">${esc(s.Mssv || '-')}</td>
          <td class="p-3">
            <div class="font-bold text-slate-900">${esc(s.FullName)}</div>
            <div class="text-[11px] ${s.Email ? 'text-blue-700 font-medium' : 'text-amber-600 italic'}">${esc(s.Email || 'Chưa có Email OTP')}</div>
          </td>
          <td class="p-3 text-xs">${esc(s.Dob)}<br/><span class="text-slate-500">${esc(s.Gender)}</span></td>
          <td class="p-3 font-mono text-blue-800 font-semibold">${esc(s.Cccd)}</td>
          <td class="p-3 text-xs text-slate-600"><b>Phòng ${esc(s.Room || '-')}</b><br/>SĐT: ${esc(s.Phone || '-')}</td>
          <td class="p-3 text-xs">
            ${st ? `<span class="inline-block px-2.5 py-0.5 rounded-full font-bold ${stBadgeCls}">${esc(st)}</span>` : `<span class="text-slate-400">-</span>`}
            ${s.TempResExpiry ? `<div class="text-[11px] text-slate-600 mt-0.5">Hết hạn: <b>${esc(s.TempResExpiry)}</b></div>` : ''}
          </td>
          <td class="p-3 text-right whitespace-nowrap space-x-1">
            ${isAdmin ? `
              <button type="button" onclick="openStudentModal('${s.StudentId}')" class="px-2.5 py-1 text-xs bg-blue-50 hover:bg-blue-100 text-blue-700 rounded-lg font-bold">Sửa</button>
              <button type="button" onclick="deleteStudent('${s.StudentId}')" class="px-2.5 py-1 text-xs bg-rose-50 hover:bg-rose-100 text-rose-700 rounded-lg font-bold">Xóa</button>
            ` : '-'}
          </td>
        </tr>`;
      }).join('');
    }

    function toggleAllStuTable(checked) { document.querySelectorAll('.stu-tbl-chk').forEach(c => c.checked = checked); }

    async function batchUpdateStuTempStatusUI() {
      const ids = Array.from(document.querySelectorAll('.stu-tbl-chk:checked')).map(c => c.value);
      if (ids.length === 0) { toast('Vui lòng tích chọn ít nhất 1 sinh viên.', 'warn'); return; }
      const st = document.getElementById('stuBulkStatusSelect').value;
      const idSet = new Set(ids);
      const prevStuMap = {};
      const prevResMap = {};
      (STATE.students || []).forEach(s => {
        if (idSet.has(s.StudentId)) { prevStuMap[s.StudentId] = s.TempResStatus; s.TempResStatus = st; }
      });
      (STATE.adminResidenceItems || []).forEach(it => {
        if (idSet.has(it.StudentId)) { prevResMap[it.StudentId] = it.DataSvTempStatus; it.DataSvTempStatus = st; }
      });
      renderStudentsTable();
      enqueueBgTask({
        label: `Cập nhật trạng thái ${ids.length} SV`,
        optimisticToast: `Đã cập nhật trạng thái tạm trú cho ${ids.length} SV — đang lưu ngầm.`,
        fn: () => runGAS('apiBatchUpdateStudentTempResStatus', STATE.token, ids, st),
        onError: () => {
          (STATE.students || []).forEach(s => { if (prevStuMap[s.StudentId] !== undefined) s.TempResStatus = prevStuMap[s.StudentId]; });
          (STATE.adminResidenceItems || []).forEach(it => { if (prevResMap[it.StudentId] !== undefined) it.DataSvTempStatus = prevResMap[it.StudentId]; });
          renderStudentsTable();
        }
      });
    }

    function previewStudentTempExpiry() {
      const st = document.getElementById('stuFormTempStatus').value;
      const rm = document.getElementById('stuFormRoom').value.trim().toUpperCase();
      if (st === 'Đăng ký tạm trú thành công' || st === 'Đăng ký tạm trú thành công trước đó') {
        const foundRm = STATE.rooms.find(r => r.RoomName.trim().toUpperCase() === rm);
        document.getElementById('stuFormTempExpiry').value = foundRm && foundRm.HeadTempResExpiry ? foundRm.HeadTempResExpiry : '';
      } else {
        document.getElementById('stuFormTempExpiry').value = '';
      }
    }

    function openStudentModal(studentId) {
      const s = studentId ? STATE.students.find(x => x.StudentId === studentId) : null;
      document.getElementById('studentModalTitle').textContent = s ? 'Chỉnh sửa thông tin Sinh viên' : 'Thêm Sinh viên mới';
      document.getElementById('stuFormId').value = s ? s.StudentId : '';
      document.getElementById('stuFormMssv').value = s ? (s.Mssv || '') : '';
      document.getElementById('stuFormName').value = s ? s.FullName : '';
      document.getElementById('stuFormDob').value = s ? s.Dob : '';
      document.getElementById('stuFormGender').value = s ? (s.Gender || 'Nam') : 'Nam';
      document.getElementById('stuFormCccd').value = s ? s.Cccd : '';
      document.getElementById('stuFormPhone').value = s ? s.Phone : '';
      document.getElementById('stuFormEmail').value = s ? s.Email : '';
      populateAllRoomDropdowns();
      const stuRoomSel = document.getElementById('stuFormRoom');
      if (s && s.Room && !Array.from(stuRoomSel.options).some(o => o.value === s.Room)) {
        const opt = document.createElement('option'); opt.value = s.Room; opt.textContent = 'Phòng ' + s.Room; stuRoomSel.appendChild(opt);
      }
      stuRoomSel.value = s ? s.Room : '';
      document.getElementById('stuFormTempStatus').value = s ? (s.TempResStatus || '') : '';
      document.getElementById('stuFormTempExpiry').value = s ? (s.TempResExpiry || '') : '';
      document.getElementById('stuFormNote').value = s ? s.Note : '';
      if (!STATE.rooms || STATE.rooms.length === 0) loadRooms();
      openModal('studentModal');
    }

    async function saveStudentForm() {
      const payload = {
        StudentId: document.getElementById('stuFormId').value,
        Mssv: document.getElementById('stuFormMssv').value.trim(),
        FullName: document.getElementById('stuFormName').value.trim(),
        Dob: document.getElementById('stuFormDob').value.trim(),
        Gender: document.getElementById('stuFormGender').value,
        Cccd: document.getElementById('stuFormCccd').value.trim(),
        Phone: document.getElementById('stuFormPhone').value.trim(),
        Email: document.getElementById('stuFormEmail').value.trim(),
        Room: document.getElementById('stuFormRoom').value.trim(),
        TempResStatus: document.getElementById('stuFormTempStatus').value,
        Note: document.getElementById('stuFormNote').value.trim()
      };
      closeModal('studentModal');
      const hit = payload.StudentId ? (STATE.students || []).find(x => x.StudentId === payload.StudentId) : null;
      const resHit = payload.StudentId ? (STATE.adminResidenceItems || []).find(x => x.StudentId === payload.StudentId) : null;
      const prevStuSnap = hit ? Object.assign({}, hit) : null;
      const prevResSnap = resHit ? Object.assign({}, resHit) : null;
      if (hit) Object.assign(hit, payload);
      if (resHit) {
        resHit.Mssv = payload.Mssv;
        resHit.FullName = payload.FullName;
        resHit.Dob = payload.Dob;
        resHit.Gender = payload.Gender;
        resHit.Cccd = payload.Cccd;
        resHit.Phone = payload.Phone;
        resHit.Email = payload.Email;
        resHit.CurrentRoom = payload.Room;
        resHit.RoomBlock = extractClientRoomBlock(payload.Room || resHit.DetectedRoom);
        resHit.RoomMismatch = Boolean(resHit.HasTempRes === 'DA_CO' && resHit.DetectedRoom && payload.Room && resHit.DetectedRoom.toUpperCase() !== payload.Room.toUpperCase());
        resHit.DataSvTempStatus = payload.TempResStatus || '';
      }
      if (payload.StudentId) renderStudentsTable();

      enqueueBgTask({
        label: `Lưu SV ${payload.FullName || payload.Mssv}`,
        optimisticToast: `Đã lưu thông tin ${payload.FullName || 'sinh viên'} — đang đồng bộ ngầm.`,
        fn: () => runGAS('apiSaveStudent', STATE.token, payload),
        onSuccess: () => {
          if (!payload.StudentId) {
            loadStudents(true);
            invalidateCache('adminResidenceOverview');
          }
        },
        onError: () => {
          if (hit && prevStuSnap) Object.assign(hit, prevStuSnap);
          if (resHit && prevResSnap) Object.assign(resHit, prevResSnap);
          renderStudentsTable();
        }
      });
    }

    async function deleteStudent(id) {
      const ok = await uiConfirm('Xác nhận xóa sinh viên này khỏi Data?', 'Xóa sinh viên', 'Xóa', true);
      if (!ok) return;
      try { showLoading('Đang xóa...'); const res = await runGAS('apiDeleteStudent', STATE.token, id); toast(res.message); loadStudents(); }
      catch (err) { toast(err.message, 'error'); } finally { hideLoading(); }
    }

    function handleImportStudentsExcel(e) {
      const file = e.target.files[0]; if (!file) return;
      parseExcelFile(file, async (rows) => {
        if (rows.length === 0) { toast('Không tìm thấy dữ liệu hợp lệ.', 'warn'); return; }
        const ok = await uiConfirm(`Import ${rows.length} sinh viên vào hệ thống?`, 'Import Excel Sinh viên', 'Import ngay');
        if (!ok) { e.target.value = ''; return; }
        try { showLoading('Đang import sinh viên...'); const res = await runGAS('apiImportStudents', STATE.token, rows); toast(res.message); loadStudents(); }
        catch (err) { toast(err.message, 'error'); } finally { hideLoading(); e.target.value = ''; }
      });
    }

    function downloadExcelTemplate() {
      const sample = [{
        'MSSV': 'SV2026001',
        'Họ và tên': 'Nguyễn Hồ Thảo Chi',
        'Ngày sinh': '28/02/2006',
        'Giới tính': 'Nữ',
        'Số định danh cá nhân': '054306000870',
        'Số điện thoại': '0912345678',
        'Email': 'sinhvien01@gmail.com',
        'Phòng': 'A002',
        'Trạng thái tạm trú': ''
      }];
      const ws = XLSX.utils.json_to_sheet(sample);
      const wb = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(wb, ws, 'DanhSachSinhVien');
      XLSX.writeFile(wb, 'Mau_DanhSach_SinhVien_TamTru_KTX_HCMUE.xlsx');
    }

    function downloadStudentsWorkbook(list, fileNamePrefix) {
      if (!list || list.length === 0) {
        toast('Không có dữ liệu sinh viên nào khớp bộ lọc để xuất Excel.', 'warn');
        return;
      }
      const data = list.map((s, idx) => ({
        'STT': idx + 1,
        'MSSV': s.Mssv || '',
        'Họ và tên': s.FullName || '',
        'Ngày sinh': s.Dob || '',
        'Giới tính': s.Gender || '',
        'Số định danh cá nhân': s.Cccd || '',
        'Số điện thoại': s.Phone || '',
        'Email': s.Email || '',
        'Phòng KTX': s.Room || '',
        'Đã tạo hồ sơ CT01': isStudentInRegistrations(s) ? 'Đã tạo hồ sơ' : 'Chưa tạo hồ sơ',
        'Trạng thái tạm trú': s.TempResStatus || 'Chưa có tạm trú',
        'Hết hạn tạm trú': s.TempResExpiry || '',
        'Ghi chú': s.Note || ''
      }));
      const ws = XLSX.utils.json_to_sheet(data);
      ws['!cols'] = [
        { wch: 6 }, { wch: 15 }, { wch: 25 }, { wch: 12 }, { wch: 9 },
        { wch: 16 }, { wch: 13 }, { wch: 28 }, { wch: 10 }, { wch: 16 },
        { wch: 26 }, { wch: 14 }, { wch: 22 }
      ];
      const wb = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(wb, ws, 'DataSinhVien');
      const dStr = new Date().toISOString().slice(0, 10);
      XLSX.writeFile(wb, `${fileNamePrefix}_${dStr}.xlsx`);
      toast(`Đã xuất Excel danh sách ${list.length} sinh viên thành công!`);
    }

    function exportStudentsExcel() {
      const filtered = getFilteredStudentsForTable();
      const stFilter = document.getElementById('stuFilterTempStatus').value;
      const rmFilter = document.getElementById('stuFilterRoom').value;
      let prefix = 'Data_SinhVien_KTX_HCMUE';
      if (stFilter === 'CHUA_CO_TAM_TRU' || stFilter === 'NONE') prefix = 'DS_SinhVien_ChuaCoTamTru_KTX';
      else if (stFilter === 'CHUA_TAO_HO_SO') prefix = 'DS_SinhVien_ChuaTaoHoSoCT01_KTX';
      else if (stFilter !== 'ALL' || rmFilter !== 'ALL' || document.getElementById('stuSearchInput').value.trim()) prefix = 'DS_SinhVien_TheoBoLoc_KTX';
      if (rmFilter !== 'ALL') prefix += '_Phong_' + rmFilter;
      downloadStudentsWorkbook(filtered, prefix);
    }

    function exportNoTempResStudentsExcel() {
      quickSetStudentTempFilter('CHUA_CO_TAM_TRU');
      const filtered = getFilteredStudentsForTable();
      const rmFilter = document.getElementById('stuFilterRoom').value;
      const prefix = 'DS_SinhVien_ChuaCoTamTru_KTX' + (rmFilter !== 'ALL' ? ('_Phong_' + rmFilter) : '');
      downloadStudentsWorkbook(filtered, prefix);
    }

    // =========================================================================
    // TÀI KHOẢN NỘI BỘ & CÀI ĐẶT HỆ THỐNG
    // =========================================================================
    async function loadUsers(force = true) {
      if (!force && STATE._loaded.users) { renderUsersTable(); return; }
      try {
        const res = await runGAS('apiGetUsers', STATE.token);
        STATE.users = res.users || [];
        markCacheFresh('users');
        renderUsersTable();
      } catch (err) { toast(err.message, 'error'); }
    }

    function renderUsersTable() {
      const role = document.getElementById('filterUserRole').value;
      const q = document.getElementById('filterUserSearch').value.trim().toLowerCase();
      const list = (STATE.users || [])
        .filter(u => String(u.Role || '').toUpperCase() !== 'STUDENT')
        .filter(u => (role === 'ALL' || u.Role === role) && (!q || String(u.Username || '').toLowerCase().includes(q) || String(u.FullName || '').toLowerCase().includes(q) || String(u.Email || '').toLowerCase().includes(q)));
      const tbody = document.getElementById('usersTableBody');
      if (list.length === 0) {
        tbody.innerHTML = `<tr><td colspan="7" class="p-8 text-center text-slate-400">Chưa có tài khoản nội bộ nào khớp bộ lọc.</td></tr>`;
        return;
      }
      tbody.innerHTML = list.map(u => `
        <tr class="hover:bg-slate-50/80">
          <td class="p-3 font-mono font-bold text-slate-900">${esc(u.Username)}</td>
          <td class="p-3 font-semibold">${esc(u.FullName)}</td>
          <td class="p-3 text-xs">
            ${u.Email
              ? `<span class="font-mono font-semibold text-blue-800">${esc(u.Email)}</span>`
              : `<button type="button" onclick="openEditUserModal('${esc(u.Username)}')" class="px-2 py-0.5 rounded bg-rose-100 hover:bg-rose-200 text-rose-900 font-bold text-[11px]">Chưa có Email (Chặn ĐN)</button>`}
          </td>
          <td class="p-3"><span class="px-2.5 py-0.5 rounded-full text-xs font-bold ${u.Role === 'ADMIN' ? 'bg-purple-100 text-purple-800' : 'bg-blue-100 text-blue-800'}">${esc(u.Role)}</span></td>
          <td class="p-3"><span class="px-2.5 py-0.5 rounded-full text-xs font-bold ${u.Status === 'ACTIVE' ? 'bg-emerald-100 text-emerald-700' : 'bg-rose-100 text-rose-700'}">${esc(u.Status)}</span></td>
          <td class="p-3 text-xs text-slate-500">${esc(u.LastLogin || '-')}</td>
          <td class="p-3 text-right space-x-1 whitespace-nowrap">
            <button type="button" onclick="openEditUserModal('${esc(u.Username)}')" class="px-2.5 py-1 text-xs bg-blue-50 hover:bg-blue-100 text-blue-800 border border-blue-200 rounded-lg font-bold">Sửa / Email</button>
            <button type="button" onclick="resetUserPwd('${esc(u.Username)}')" class="px-2.5 py-1 text-xs bg-amber-100 hover:bg-amber-200 text-amber-900 rounded-lg font-bold">Đặt lại MK</button>
            <button type="button" onclick="toggleUserStatus('${esc(u.Username)}')" class="px-2.5 py-1 text-xs bg-slate-100 hover:bg-slate-200 rounded-lg font-bold">${u.Status === 'ACTIVE' ? 'Khóa' : 'Mở khóa'}</button>
          </td>
        </tr>
      `).join('');
    }

    function openUserModal() {
      const uInp = document.getElementById('usrFormUsername');
      uInp.value = '';
      uInp.readOnly = false;
      uInp.classList.remove('bg-slate-100');
      document.getElementById('usrFormFullName').value = '';
      document.getElementById('usrFormEmail').value = '';
      document.getElementById('usrFormRole').value = 'STAFF';
      document.getElementById('usrFormPassword').value = '';
      document.getElementById('usrFormPassword').placeholder = 'Nhập mật khẩu (>= 8 ký tự)';
      const pwdLbl = document.getElementById('usrFormPasswordLabel');
      if (pwdLbl) pwdLbl.textContent = 'Mật khẩu bảo mật (tối thiểu 8 ký tự) *';
      openModal('userModal');
    }

    function openEditUserModal(username) {
      const u = (STATE.users || []).find(x => x.Username === username);
      if (!u) return;
      const uInp = document.getElementById('usrFormUsername');
      uInp.value = u.Username;
      uInp.readOnly = true;
      uInp.classList.add('bg-slate-100');
      document.getElementById('usrFormFullName').value = u.FullName || '';
      document.getElementById('usrFormEmail').value = u.Email || '';
      document.getElementById('usrFormRole').value = u.Role === 'ADMIN' ? 'ADMIN' : 'STAFF';
      document.getElementById('usrFormPassword').value = '';
      document.getElementById('usrFormPassword').placeholder = 'Để trống nếu giữ nguyên mật khẩu hiện tại';
      const pwdLbl = document.getElementById('usrFormPasswordLabel');
      if (pwdLbl) pwdLbl.textContent = 'Đổi mật khẩu mới (Để trống nếu không đổi)';
      openModal('userModal');
    }

    async function saveUserForm() {
      const username = document.getElementById('usrFormUsername').value.trim();
      const fullName = document.getElementById('usrFormFullName').value.trim();
      const email = document.getElementById('usrFormEmail').value.trim();
      const role = document.getElementById('usrFormRole').value;
      const password = document.getElementById('usrFormPassword').value;
      if (!email || !email.includes('@')) {
        toast('Vui lòng nhập địa chỉ Email hợp lệ để nhận mã xác thực OTP khi đăng nhập.', 'warn');
        return;
      }
      closeModal('userModal');
      enqueueBgTask({
        label: `Lưu tài khoản ${username}`,
        optimisticToast: `Đã lưu tài khoản ${username} — đang đồng bộ ngầm.`,
        fn: () => runGAS('apiSaveUser', STATE.token, {
          Username: username, FullName: fullName, Email: email, Role: role, Password: password
        }),
        onSuccess: () => { loadUsers(true); }
      });
    }
    async function toggleUserStatus(username) {
      enqueueBgTask({
        label: `Cập nhật trạng thái ${username}`,
        optimisticToast: `Đã cập nhật tài khoản ${username} — đang lưu ngầm.`,
        fn: () => runGAS('apiToggleUserStatus', STATE.token, username),
        onSuccess: () => { loadUsers(true); }
      });
    }
    async function resetUserPwd(username) {
      const pwd = await uiPrompt('Nhập mật khẩu mới cho tài khoản nội bộ "' + username + '" (tối thiểu 8 ký tự):', '', 'Đặt lại mật khẩu bảo mật', 'Mật khẩu mới >= 8 ký tự');
      if (!pwd) return;
      try { showLoading('Đang đặt lại mật khẩu...'); const res = await runGAS('apiResetPassword', STATE.token, username, pwd); toast(res.message); }
      catch (err) { toast(err.message, 'error'); } finally { hideLoading(); }
    }
    function openChangePwdModal() {
      document.getElementById('oldPwdInput').value = '';
      document.getElementById('newPwdInput').value = '';
      document.getElementById('confirmPwdInput').value = '';
      openModal('pwdModal');
    }
    async function submitChangePassword() {
      const oldP = document.getElementById('oldPwdInput').value;
      const newP = document.getElementById('newPwdInput').value;
      const cfP = document.getElementById('confirmPwdInput').value;
      if (newP !== cfP) { toast('Mật khẩu nhập lại không khớp.', 'error'); return; }
      try { showLoading('Đang đổi mật khẩu...'); const res = await runGAS('apiChangePassword', STATE.token, oldP, newP); toast(res.message); closeModal('pwdModal'); }
      catch (err) { toast(err.message, 'error'); } finally { hideLoading(); }
    }

    function applyLoadedConfigToForm(c) {
        STATE.pendingBqlSigBase64 = ''; STATE.clearBqlSigFlag = false;
        document.getElementById('cfgAppTitle').value = c.APP_TITLE || '';
        document.getElementById('cfgTenDonVi').value = c.TEN_DON_VI || '';
        document.getElementById('cfgLoginSubtitle').value = c.LOGIN_SUBTITLE || '';
        document.getElementById('cfgHeaderTitle').value = c.HEADER_TITLE || '';
        document.getElementById('cfgLoginHint').value = c.LOGIN_HINT || '';
        document.getElementById('cfgCoQuan').value = c.CO_QUAN_CONG_AN || '';
        document.getElementById('cfgDiaDanh').value = c.DIA_DANH || '';
        document.getElementById('cfgNoiDung').value = c.NOI_DUNG_DE_NGHI || '';
        document.getElementById('cfgAllowEdit').value = c.ALLOW_STUDENT_EDIT_CONTACT || 'TRUE';
        const rawWebUrl = String(c.WEB_APP_URL || '').trim();
        document.getElementById('cfgWebAppUrl').value = (!rawWebUrl || rawWebUrl.includes('script.google.com/macros/s/'))
          ? 'https://tamtru.ktxhcmue.com'
          : rawWebUrl;
        document.getElementById('cfgEmailSenderName').value = c.EMAIL_SENDER_NAME || '';
        document.getElementById('cfgEmailOtpSubject').value = c.EMAIL_OTP_SUBJECT || '[KTX ĐH Sư phạm TP.HCM] Mã xác thực đăng nhập OTP Cổng Tạm trú CT01';
        document.getElementById('cfgEmailRemindSubject').value = c.EMAIL_REMIND_SUBJECT || '';
        document.getElementById('cfgEmailSignedSubject').value = c.EMAIL_SIGNED_SUBJECT || '';
        document.getElementById('cfgEmailApprovedSubject').value = c.EMAIL_APPROVED_SUBJECT || '';
        document.getElementById('cfgEmailReturnedSubject').value = c.EMAIL_RETURNED_SUBJECT || '';
        document.getElementById('cfgEmailTempStatusSubject').value = c.EMAIL_TEMP_STATUS_SUBJECT || '';
        document.getElementById('cfgEmailAgreementSubject').value = c.EMAIL_AGREEMENT_SIGN_SUBJECT || '';
        document.getElementById('cfgEmailHeadChangeSubject').value = c.EMAIL_HEAD_CHANGE_STATUS_SUBJECT || '';
        document.getElementById('cfgEmailResRequestSubject').value = c.EMAIL_RES_REQUEST_SUBJECT || '[KTX ĐH Sư phạm TP.HCM] Đề nghị cập nhật thông tin Tình hình tạm trú trực tuyến';
        document.getElementById('cfgEmailResRemindSubject').value = c.EMAIL_RES_REMIND_SUBJECT || '[KTX ĐH Sư phạm TP.HCM] Nhắc nhở cập nhật Tình hình tạm trú tại Ký túc xá';
        document.getElementById('cfgGeminiApiKey').value = c.GEMINI_API_KEY || '';
        document.getElementById('cfgGraduatingPrefix').value = c.GRADUATING_MSSV_PREFIX || '49';
        document.getElementById('cfgAutoEmail').value = c.AUTO_EMAIL_NOTIFY || 'TRUE';
        document.getElementById('cfgBqlHoTen').value = c.BQL_HO_TEN || '';
        document.getElementById('cfgBqlSoDdcn').value = c.BQL_SO_DDCN || '';
        document.getElementById('cfgBqlYKien').value = c.BQL_Y_KIEN || '';
        renderBqlSigPreview(c.BQL_CHU_KY_DATA_URL || '');
    }

    async function loadConfig(force = true) {
      if (!force && STATE._loaded.config) return;
      try {
        const res = await runGAS('apiGetConfig', STATE.token);
        applyLoadedConfigToForm(res.config || {});
        markCacheFresh('config');
      } catch (err) { toast(err.message, 'error'); }
    }

    async function saveSystemConfig() {
      try {
        const payload = {
          APP_TITLE: document.getElementById('cfgAppTitle').value.trim(),
          TEN_DON_VI: document.getElementById('cfgTenDonVi').value.trim(),
          LOGIN_SUBTITLE: document.getElementById('cfgLoginSubtitle').value.trim(),
          HEADER_TITLE: document.getElementById('cfgHeaderTitle').value.trim(),
          LOGIN_HINT: document.getElementById('cfgLoginHint').value.trim(),
          CO_QUAN_CONG_AN: document.getElementById('cfgCoQuan').value.trim(),
          DIA_DANH: document.getElementById('cfgDiaDanh').value.trim(),
          NOI_DUNG_DE_NGHI: document.getElementById('cfgNoiDung').value.trim(),
          ALLOW_STUDENT_EDIT_CONTACT: document.getElementById('cfgAllowEdit').value,
          WEB_APP_URL: document.getElementById('cfgWebAppUrl').value.trim(),
          EMAIL_SENDER_NAME: document.getElementById('cfgEmailSenderName').value.trim(),
          EMAIL_OTP_SUBJECT: document.getElementById('cfgEmailOtpSubject').value.trim(),
          EMAIL_REMIND_SUBJECT: document.getElementById('cfgEmailRemindSubject').value.trim(),
          EMAIL_SIGNED_SUBJECT: document.getElementById('cfgEmailSignedSubject').value.trim(),
          EMAIL_APPROVED_SUBJECT: document.getElementById('cfgEmailApprovedSubject').value.trim(),
          EMAIL_RETURNED_SUBJECT: document.getElementById('cfgEmailReturnedSubject').value.trim(),
          EMAIL_TEMP_STATUS_SUBJECT: document.getElementById('cfgEmailTempStatusSubject').value.trim(),
          EMAIL_AGREEMENT_SIGN_SUBJECT: document.getElementById('cfgEmailAgreementSubject').value.trim(),
          EMAIL_HEAD_CHANGE_STATUS_SUBJECT: document.getElementById('cfgEmailHeadChangeSubject').value.trim(),
          EMAIL_RES_REQUEST_SUBJECT: document.getElementById('cfgEmailResRequestSubject').value.trim(),
          EMAIL_RES_REMIND_SUBJECT: document.getElementById('cfgEmailResRemindSubject').value.trim(),
          GEMINI_API_KEY: document.getElementById('cfgGeminiApiKey').value.trim(),
          GRADUATING_MSSV_PREFIX: document.getElementById('cfgGraduatingPrefix').value.trim() || '49',
          AUTO_EMAIL_NOTIFY: document.getElementById('cfgAutoEmail').value,
          BQL_HO_TEN: document.getElementById('cfgBqlHoTen').value.trim(),
          BQL_SO_DDCN: document.getElementById('cfgBqlSoDdcn').value.trim(),
          BQL_Y_KIEN: document.getElementById('cfgBqlYKien').value.trim()
        };
        if (STATE.pendingBqlSigBase64) payload.BQL_SIGNATURE_BASE64 = STATE.pendingBqlSigBase64;
        else if (STATE.clearBqlSigFlag) payload.CLEAR_BQL_SIGNATURE = true;

        const prevCfg = Object.assign({}, STATE.config || {});
        STATE.config = Object.assign({}, STATE.config || {}, payload);
        STATE.pendingBqlSigBase64 = ''; STATE.clearBqlSigFlag = false;
        applyBrandingFromConfig(STATE.config);
        enqueueBgTask({
          label: 'Lưu cài đặt hệ thống',
          optimisticToast: 'Đã áp dụng cài đặt — đang lưu ngầm lên máy chủ.',
          fn: () => runGAS('apiSaveConfig', STATE.token, payload),
          onSuccess: (res) => {
            if (res && res.config) {
              STATE.config = res.config;
              applyBrandingFromConfig(STATE.config);
            }
          },
          onError: () => {
            STATE.config = prevCfg;
            applyBrandingFromConfig(STATE.config);
          }
        });
      } catch (err) { toast(err.message, 'error'); }
    }

    function renderLogsTable(logs) {
      const tbody = document.getElementById('logsTableBody');
      if (!tbody) return;
      tbody.innerHTML = (logs || []).map(l => `
        <tr class="hover:bg-slate-50">
          <td class="p-2.5 whitespace-nowrap text-slate-500">${esc(l.Timestamp)}</td>
          <td class="p-2.5 font-mono font-semibold">${esc(l.Username)}</td>
          <td class="p-2.5"><span class="px-2 py-0.5 rounded bg-slate-100 font-bold text-[10px]">${esc(l.Role)}</span></td>
          <td class="p-2.5 font-bold text-blue-900">${esc(l.Action)}</td>
          <td class="p-2.5 font-mono">${esc(l.Target)}</td>
          <td class="p-2.5 text-slate-600">${esc(l.Detail)}</td>
        </tr>
      `).join('');
    }

    async function loadLogs(force = true) {
      if (!force && STATE._loaded.logs) { renderLogsTable(STATE.logs || []); return; }
      try {
        const res = await runGAS('apiGetLogs', STATE.token);
        STATE.logs = res.logs || [];
        markCacheFresh('logs');
        renderLogsTable(STATE.logs);
      } catch (err) {}
    }

    // =========================================================================
    // HỒ SƠ THAY CHỦ HỘ
    // =========================================================================
    STATE.hcMembersPool = [];

    function openStudentPortalAgreementSignModal(changeId) {
      const a = (STATE.studentAgreements || []).find(x => x.ChangeId === changeId);
      if (!a) return;
      const me = a.Me || {};
      STATE.activeAgreementChangeId = changeId;
      STATE.activeSignReg = { FullName: me.FullName, Cccd: me.Cccd, Room: a.RoomName };
      STATE.signModalMode = 'STUDENT_PORTAL_AGREEMENT';
      STATE.uploadedImageObj = null;
      document.getElementById('sigFileInput').value = '';
      document.getElementById('signModalTitle').textContent = 'Ký Bản thỏa thuận thay chủ hộ (Phòng ' + a.RoomName + ')';
      document.getElementById('adminAutoApproveWrap').classList.add('hidden');
      document.getElementById('chkConfirmInfo').checked = false;
      document.getElementById('signConfirmLabel').textContent =
        'Tôi đồng ý nội dung Bản thỏa thuận thay đổi chủ hộ phòng ' + a.RoomName + ' từ ' + (a.OldHeadName || '-') + ' sang ' + a.NewHeadName + '.';
      document.getElementById('btnSubmitSignModal').textContent = 'Lưu chữ ký thỏa thuận';
      clearDrawCanvas(); switchSigTab('DRAW');
      document.getElementById('signStudentSummary').innerHTML = `
        <div><b>Phòng KTX:</b> <span class="font-bold text-blue-800">${esc(a.RoomName)}</span></div>
        <div><b>Thành viên ký:</b> ${esc(me.FullName)} • <b>CCCD:</b> ${esc(me.Cccd)}</div>
        <div><b>Chủ hộ cũ:</b> ${esc(a.OldHeadName || '-')} → <b>Chủ hộ mới:</b> ${esc(a.NewHeadName)}</div>
      `;
      document.getElementById('sigPreviewFullName').textContent = me.FullName;
      if (me.SignatureDataUrl) setSignaturePreview(me.SignatureDataUrl);
      openModal('signModal');
    }

    function openAdminProxyAgreementSignModal(changeId, memberCccd, memberName, roomName) {
      STATE.activeAgreementChangeId = changeId;
      STATE.activeAgreementMemberCccd = memberCccd;
      STATE.activeSignReg = { FullName: memberName, Cccd: memberCccd, Room: roomName };
      STATE.signModalMode = 'ADMIN_PROXY_AGREEMENT';
      STATE.uploadedImageObj = null;
      document.getElementById('sigFileInput').value = '';
      document.getElementById('signModalTitle').textContent = 'Admin ký thay Bản thỏa thuận: ' + memberName;
      document.getElementById('adminAutoApproveWrap').classList.add('hidden');
      document.getElementById('chkConfirmInfo').checked = true;
      document.getElementById('signConfirmLabel').textContent = 'Xác nhận ký thay cho thành viên ' + memberName + ' trên Bản thỏa thuận phòng ' + roomName + '.';
      document.getElementById('btnSubmitSignModal').textContent = 'Lưu chữ ký thay';
      clearDrawCanvas(); switchSigTab('DRAW');
      document.getElementById('signStudentSummary').innerHTML = `
        <div><b>Phòng KTX:</b> ${esc(roomName)}</div>
        <div><b>Thành viên được ký thay:</b> <span class="font-bold text-blue-900">${esc(memberName)}</span> (${esc(memberCccd)})</div>
      `;
      document.getElementById('sigPreviewFullName').textContent = memberName;
      openModal('signModal');
    }

    async function initAgreementSignMode(changeId, cccd, sigToken, idx = '') {
      STATE.activeDirectAgreementParams = { changeId, cccd, sigToken, idx };
      document.getElementById('loginView').classList.add('hidden');
      document.getElementById('appView').classList.add('hidden');
      document.getElementById('directSignView').classList.remove('hidden');
      try {
        showLoading('Đang tải Bản thỏa thuận thay chủ hộ...');
        const res = await runGAS('apiGetAgreementSignInfo', changeId, cccd, sigToken, idx);
        if (!res || !res.ok) {
          document.getElementById('directSignBody').innerHTML = `<div class="p-6 text-center text-rose-600 font-semibold">${esc(res ? res.message : 'Liên kết không hợp lệ.')}</div>`;
          return;
        }
        STATE.config = res.config || {};
        document.getElementById('dsUnitTitle').textContent = STATE.config.TEN_DON_VI || 'Ký túc xá Trường Đại học Sư phạm Thành phố Hồ Chí Minh';
        const it = res.item;
        const me = it.Me;
        STATE.activeAgreementSign = { it, me };
        const isDone = it.Status === 'THAY_DOI_THANH_CONG';
        const hasSigned = Boolean(me.SignedAt || me.SignatureDataUrl);

        document.getElementById('directSignBody').innerHTML = `
          <div class="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-200">
            <div>
              <div class="font-extrabold text-base text-slate-900">Bản thỏa thuận thay chủ hộ — Phòng ${esc(it.RoomName)}</div>
              <div class="text-xs text-slate-500">Mã hồ sơ: ${esc(it.ChangeId)}</div>
            </div>
            <span class="px-3 py-1 rounded-full text-xs font-bold ${isDone ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'}">
              ${isDone ? 'Thay đổi chủ hộ thành công' : (hasSigned ? 'Bạn đã ký xác nhận' : 'Chờ bạn ký xác nhận')}
            </span>
          </div>
          <div class="bg-blue-50/80 border border-blue-200 rounded-2xl p-4 space-y-1.5 text-sm">
            <div><b>Thành viên ký tên:</b> ${esc(me.FullName)} (${esc(me.Cccd)})</div>
            <div><b>Chủ hộ cũ:</b> ${esc(it.OldHeadName || '-')} → <b class="text-emerald-700">Chủ hộ mới:</b> ${esc(it.NewHeadName)}</div>
          </div>
          <div class="text-xs space-y-1 bg-slate-50 border border-slate-200 rounded-2xl p-3">
            <div class="font-bold text-slate-700 mb-1">Tiến độ ký của thành viên phòng ${esc(it.RoomName)}:</div>
            ${(it.Members || []).map((m, i) => `
              <div class="flex justify-between py-1 border-b border-slate-100 last:border-0">
                <span>${i + 1}. <b>${esc(m.FullName)}</b> (${esc(m.Role || 'Bạn')})</span>
                <span class="${m.SignedAt ? 'text-emerald-700 font-bold' : 'text-slate-400'}">${m.SignedAt ? ('Đã ký (' + esc(m.SignedAt) + ')') : 'Chưa ký'}</span>
              </div>
            `).join('')}
          </div>
          ${me.SignatureDataUrl ? `
            <div class="flex items-center gap-3 bg-slate-50 border rounded-2xl p-3">
              <img src="${me.SignatureDataUrl}" alt="Chữ ký của bạn" class="h-14 w-32 object-contain checkerboard rounded-xl border bg-white p-1" />
              <div class="text-xs text-slate-600"><b>Chữ ký của bạn</b><br/>Đã ký lúc: ${esc(me.SignedAt || '-')}</div>
            </div>
          ` : ''}
          <div class="flex flex-wrap gap-2 pt-2">
            ${!isDone ? `<button type="button" onclick="openAgreementSignModal()" class="px-5 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-sm font-bold">${hasSigned ? 'Ký lại chữ ký thỏa thuận' : 'Ký Bản thỏa thuận ngay'}</button>` : ''}
          </div>
        `;
      } catch (err) {
        document.getElementById('directSignBody').innerHTML = `<div class="p-6 text-center text-rose-600">${esc(err.message)}</div>`;
      } finally { hideLoading(); }
    }

    function openAgreementSignModal() {
      const data = STATE.activeAgreementSign;
      if (!data) return;
      const { it, me } = data;
      STATE.activeSignReg = { FullName: me.FullName, Cccd: me.Cccd, Room: it.RoomName };
      STATE.signModalMode = 'AGREEMENT_SIGN';
      STATE.uploadedImageObj = null;
      document.getElementById('sigFileInput').value = '';
      document.getElementById('signModalTitle').textContent = 'Ký xác nhận Bản thỏa thuận thay chủ hộ';
      document.getElementById('adminAutoApproveWrap').classList.add('hidden');
      document.getElementById('chkConfirmInfo').checked = false;
      document.getElementById('signConfirmLabel').textContent =
        'Tôi đồng ý nội dung Bản thỏa thuận thay đổi chủ hộ phòng ' + it.RoomName + ' từ ' + (it.OldHeadName || '-') + ' sang ' + it.NewHeadName + '.';
      document.getElementById('btnSubmitSignModal').textContent = 'Lưu chữ ký thỏa thuận';
      clearDrawCanvas(); switchSigTab('DRAW');
      document.getElementById('signStudentSummary').innerHTML = `
        <div><b>Phòng KTX:</b> <span class="font-bold text-blue-800">${esc(it.RoomName)}</span></div>
        <div><b>Thành viên ký:</b> ${esc(me.FullName)} • <b>CCCD:</b> ${esc(me.Cccd)}</div>
        <div><b>Chủ hộ cũ:</b> ${esc(it.OldHeadName || '-')} → <b>Chủ hộ mới:</b> ${esc(it.NewHeadName)}</div>
      `;
      document.getElementById('sigPreviewFullName').textContent = me.FullName;
      if (me.SignatureDataUrl) setSignaturePreview(me.SignatureDataUrl);
      openModal('signModal');
    }

    function lookupNewHeadByMssv(showWarn = false) {
      const q = document.getElementById('hcNewMssv').value.trim().toLowerCase();
      const infoBox = document.getElementById('hcNewHeadInfo');
      if (!q) {
        infoBox.innerHTML = '<div class="text-slate-400">Nhập MSSV để tự động hiển thị họ tên, ngày sinh, CCCD...</div>';
        return null;
      }
      const stu = (STATE.students || []).find(s =>
        String(s.Mssv || '').trim().toLowerCase() === q ||
        String(s.Cccd || '').replace(/[^0-9]/g, '') === q.replace(/[^0-9]/g, '')
      );
      if (!stu) {
        infoBox.innerHTML = '<div class="text-amber-700 font-medium">Chưa tìm thấy sinh viên có MSSV "' + esc(q) + '".</div>';
        if (showWarn) toast('Không tìm thấy sinh viên theo MSSV này.', 'warn');
        return null;
      }
      infoBox.innerHTML = `
        <div><b>Họ và tên:</b> <span class="text-blue-900 font-bold">${esc(stu.FullName)}</span></div>
        <div><b>Ngày sinh:</b> ${esc(stu.Dob || '-')} • <b>Giới tính:</b> ${esc(stu.Gender || '-')}</div>
        <div><b>Số CCCD:</b> <span class="font-mono font-semibold">${esc(stu.Cccd || '-')}</span></div>
        <div><b>Phòng hiện tại:</b> <span class="font-bold text-emerald-700">${esc(stu.Room || 'Chưa gán')}</span></div>
      `;
      if (stu.Room) {
        document.getElementById('hcRoomName').value = stu.Room;
        syncOldHeadFromRoomInput();
      }
      return stu;
    }

    function syncOldHeadFromRoomInput() {
      const rName = document.getElementById('hcRoomName').value.trim();
      const rKey = rName.toUpperCase().replace(/\s+/g, '');
      const rm = (STATE.rooms || []).find(r => String(r.RoomName || '').trim().toUpperCase().replace(/\s+/g, '') === rKey);
      let oldName = '', oldDob = '', oldCccd = '';
      if (rm) {
        oldName = rm.HeadFullName || '';
        oldDob = rm.HeadDob || '';
        oldCccd = rm.HeadCccd || '';
        document.getElementById('hcOldHeadName').value = oldName;
        document.getElementById('hcOldHeadDob').value = oldDob;
        document.getElementById('hcOldHeadCccd').value = oldCccd;
      }
      const pool = [];
      const seen = {};
      if (oldName) {
        const oc = oldCccd.replace(/[^0-9]/g, '');
        const matchOld = (STATE.students || []).find(s => oc && String(s.Cccd || '').replace(/[^0-9]/g, '') === oc);
        pool.push({ FullName: oldName, Dob: oldDob, Cccd: oc, Role: 'Chủ hộ', Email: matchOld ? (matchOld.Email || '') : '', checked: true });
        if (oc) seen[oc] = true;
      }
      (STATE.students || []).filter(s => String(s.Room || '').trim().toUpperCase().replace(/\s+/g, '') === rKey).forEach(s => {
        const c = String(s.Cccd || '').replace(/[^0-9]/g, '');
        if (c && seen[c]) return;
        if (c) seen[c] = true;
        pool.push({ FullName: s.FullName, Dob: s.Dob || '', Cccd: c, Role: 'Bạn', Email: s.Email || '', checked: true });
      });
      STATE.hcMembersPool = pool;
      renderHcMembersChecklist();
    }

    function addExtraMemberToAgreement() {
      const q = document.getElementById('hcAddExtraMssv').value.trim().toLowerCase();
      if (!q) return;
      const stu = (STATE.students || []).find(s =>
        String(s.Mssv || '').trim().toLowerCase() === q ||
        String(s.Cccd || '').replace(/[^0-9]/g, '') === q.replace(/[^0-9]/g, '')
      );
      if (!stu) { toast('Không tìm thấy sinh viên với MSSV/CCCD này.', 'warn'); return; }
      const c = String(stu.Cccd || '').replace(/[^0-9]/g, '');
      const exist = STATE.hcMembersPool.find(m => c && m.Cccd === c);
      if (exist) exist.checked = true;
      else STATE.hcMembersPool.push({ FullName: stu.FullName, Dob: stu.Dob || '', Cccd: c, Role: 'Bạn', Email: stu.Email || '', checked: true });
      document.getElementById('hcAddExtraMssv').value = '';
      renderHcMembersChecklist();
    }

    function toggleHcMemberCheck(idx, checked) {
      if (STATE.hcMembersPool[idx]) STATE.hcMembersPool[idx].checked = checked;
    }

    function renderHcMembersChecklist() {
      const box = document.getElementById('hcMembersPreview');
      if (!STATE.hcMembersPool || STATE.hcMembersPool.length === 0) {
        box.innerHTML = '<div class="text-slate-400">Chưa có thành viên nào. Nhập Phòng hoặc thêm bằng MSSV ở trên.</div>';
        return;
      }
      box.innerHTML = STATE.hcMembersPool.map((m, idx) => `
        <label class="flex items-center justify-between gap-2 py-0.5 cursor-pointer hover:bg-slate-50 rounded px-1">
          <span class="flex items-center gap-1.5">
            <input type="checkbox" ${m.checked ? 'checked' : ''} onchange="toggleHcMemberCheck(${idx}, this.checked)" />
            <span><b>${esc(m.FullName)}</b> (${esc(m.Cccd || '-')})</span>
          </span>
          <span class="text-[10px] px-1.5 py-0.5 rounded bg-slate-100 text-slate-700 font-semibold">${esc(m.Role)}</span>
        </label>
      `).join('');
    }

    async function submitCreateHeadChange() {
      const newMssv = document.getElementById('hcNewMssv').value.trim();
      const roomName = document.getElementById('hcRoomName').value.trim();
      const oldHeadName = document.getElementById('hcOldHeadName').value.trim();
      const oldHeadDob = document.getElementById('hcOldHeadDob').value.trim();
      const oldHeadCccd = document.getElementById('hcOldHeadCccd').value.trim();
      const meetingDateTime = document.getElementById('hcMeetingTime').value.trim();
      if (!newMssv) { toast('Vui lòng nhập MSSV chủ hộ mới.', 'warn'); return; }
      if (!roomName) { toast('Vui lòng nhập Phòng KTX.', 'warn'); return; }
      const selectedMembers = (STATE.hcMembersPool || []).filter(m => m.checked).map(m => ({
        FullName: m.FullName, Dob: m.Dob, Cccd: m.Cccd, Role: m.Role, Email: m.Email || ''
      }));
      try {
        showLoading('Đang tạo CT01, Bản thỏa thuận (Word/PDF) và gửi mail ký thành viên...');
        const res = await runGAS('apiCreateHeadChange', STATE.token, {
          newMssv, roomName, oldHeadName, oldHeadDob, oldHeadCccd, meetingDateTime, members: selectedMembers
        });
        toast(res.message);
        if (res.ct01WordUrl) {
          document.getElementById('hcLatestResult').innerHTML = `
            <div class="flex flex-wrap items-center gap-1.5">
              <span class="text-amber-700 font-bold">Đã xuất:</span>
              <a href="${esc(res.ct01WordUrl)}" target="_blank" class="px-2.5 py-1 bg-blue-600 text-white rounded-lg font-bold">CT01 Word</a>
              <a href="${esc(res.ct01PdfUrl)}" target="_blank" class="px-2.5 py-1 bg-rose-600 text-white rounded-lg font-bold">CT01 PDF</a>
              <a href="${esc(res.agreementWordUrl)}" target="_blank" class="px-2.5 py-1 bg-violet-600 text-white rounded-lg font-bold">Thỏa thuận Word</a>
              <a href="${esc(res.agreementPdfUrl)}" target="_blank" class="px-2.5 py-1 bg-purple-600 text-white rounded-lg font-bold">Thỏa thuận PDF</a>
            </div>
          `;
        }
        loadHeadChanges();
      } catch (err) { toast(err.message, 'error'); } finally { hideLoading(); }
    }

    function renderHeadChangesList(items) {
        const box = document.getElementById('headChangesList');
        if (!box) return;
        const isAdmin = STATE.user && STATE.user.role === 'ADMIN';
        if (items.length === 0) {
          box.innerHTML = '<div class="text-center text-slate-400 text-sm py-6">Chưa có hồ sơ thay chủ hộ nào được tạo.</div>';
          return;
        }
        box.innerHTML = items.map(it => {
          let members = [];
          try { members = JSON.parse(it.MembersJson || '[]'); } catch (e) {}
          const signedCount = members.filter(m => m.SignedAt || m.SignatureDataUrl).length;
          const st = it.Status || 'CHO_DUYET';
          const isDone = st === 'THAY_DOI_THANH_CONG';
          const isSentDvc = st === 'DA_GUI_DVC';
          const stBadge = isDone
            ? '<span class="text-xs px-2.5 py-0.5 rounded-full font-bold bg-emerald-100 text-emerald-800">Thay đổi chủ hộ thành công</span>'
            : (isSentDvc
              ? '<span class="text-xs px-2.5 py-0.5 rounded-full font-bold bg-blue-100 text-blue-800">Đã gửi hồ sơ dịch vụ công</span>'
              : `<span class="text-xs px-2.5 py-0.5 rounded-full font-bold bg-amber-100 text-amber-800">Chờ Admin duyệt • Đã ký ${signedCount}/${members.length} TV</span>`);
          return `
            <div class="border border-slate-200 rounded-2xl p-4 space-y-3">
              <div class="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
                <div>
                  <div class="flex flex-wrap items-center gap-2">
                    <span class="font-extrabold text-slate-900">Phòng ${esc(it.RoomName)}</span>
                    <span class="text-xs px-2 py-0.5 bg-blue-50 text-blue-800 rounded font-mono font-bold">${esc(it.ChangeId)}</span>
                    ${stBadge}
                    <span class="text-xs text-slate-500">${esc(it.CreatedAt)}</span>
                  </div>
                  <div class="text-xs text-slate-600 mt-1">
                    Chủ hộ cũ: <b>${esc(it.OldHeadName || '-')}</b> → Chủ hộ mới: <b class="text-emerald-700">${esc(it.NewHeadName)}</b> (MSSV: ${esc(it.NewHeadMssv || '-')} • CCCD: ${esc(it.NewHeadCccd)})
                  </div>
                </div>
                <div class="flex flex-wrap items-center gap-1.5">
                  ${it.Ct01WordUrl ? `<a href="${esc(it.Ct01WordUrl)}" target="_blank" class="px-2.5 py-1.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold">CT01 Word</a>` : ''}
                  ${it.Ct01PdfUrl ? `<a href="${esc(it.Ct01PdfUrl)}" target="_blank" class="px-2.5 py-1.5 bg-rose-600 hover:bg-rose-700 text-white rounded-xl text-xs font-bold">CT01 PDF</a>` : ''}
                  ${it.AgreementWordUrl ? `<a href="${esc(it.AgreementWordUrl)}" target="_blank" class="px-2.5 py-1.5 bg-violet-600 hover:bg-violet-700 text-white rounded-xl text-xs font-bold">Thỏa thuận Word</a>` : ''}
                  ${it.AgreementPdfUrl ? `<a href="${esc(it.AgreementPdfUrl)}" target="_blank" class="px-2.5 py-1.5 bg-purple-600 hover:bg-purple-700 text-white rounded-xl text-xs font-bold">Thỏa thuận PDF</a>` : ''}
                  ${!isDone ? `<button type="button" onclick="sendAgreementEmailsUI('${it.ChangeId}')" class="px-2.5 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold">Gửi mail ký</button>` : ''}
                  ${isAdmin && !isDone ? `<button type="button" onclick="regenerateHeadChangeUI('${it.ChangeId}')" class="px-2.5 py-1.5 bg-slate-700 hover:bg-slate-800 text-white rounded-xl text-xs font-bold">Xuất lại</button>` : ''}
                  ${isAdmin && !isSentDvc && !isDone ? `<button type="button" onclick="updateHeadChangeStatusUI('${it.ChangeId}', 'DA_GUI_DVC', '${esc(it.RoomName)}')" class="px-2.5 py-1.5 bg-sky-600 hover:bg-sky-700 text-white rounded-xl text-xs font-bold">Đã gửi DVC</button>` : ''}
                  ${isAdmin && !isDone ? `<button type="button" onclick="updateHeadChangeStatusUI('${it.ChangeId}', 'THAY_DOI_THANH_CONG', '${esc(it.RoomName)}')" class="px-2.5 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold">Duyệt thành công</button>` : ''}
                  ${isAdmin ? `<button type="button" onclick="deleteHeadChangeUI('${it.ChangeId}')" class="px-2.5 py-1.5 bg-rose-50 hover:bg-rose-100 text-rose-700 rounded-xl text-xs font-bold">Xóa</button>` : ''}
                </div>
              </div>
              <div class="bg-slate-50 border border-slate-200 rounded-xl p-2.5 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2 text-xs">
                ${members.map(m => {
                  const mSigned = Boolean(m.SignedAt || m.SignatureDataUrl);
                  return `
                    <div class="flex items-center justify-between gap-2 bg-white border border-slate-200 rounded-lg px-2.5 py-1.5">
                      <div>
                        <div class="font-bold text-slate-800">${esc(m.FullName)} <span class="text-[10px] text-slate-500">(${esc(m.Role || 'Bạn')})</span></div>
                        <div class="text-[11px] ${mSigned ? 'text-emerald-700 font-semibold' : 'text-slate-400'}">${mSigned ? ('Đã ký: ' + esc(m.SignedAt)) : 'Chưa ký'}</div>
                      </div>
                      ${isAdmin && !isDone ? `<button type="button" onclick="openAdminProxyAgreementSignModal('${it.ChangeId}', '${esc(m.Cccd)}', '${esc(m.FullName)}', '${esc(it.RoomName)}')" class="px-2 py-1 bg-amber-100 hover:bg-amber-200 text-amber-900 rounded-lg font-bold text-[11px] shrink-0">${mSigned ? 'Ký lại thay' : 'Ký thay'}</button>` : ''}
                    </div>
                  `;
                }).join('')}
              </div>
            </div>
          `;
        }).join('');
    }

    async function loadHeadChanges(force = true) {
      if (!force && STATE._loaded.headChanges) { renderHeadChangesList(STATE.headChanges || []); return; }
      try {
        const res = await runGAS('apiGetHeadChanges', STATE.token);
        STATE.headChanges = res.items || [];
        markCacheFresh('headChanges');
        renderHeadChangesList(STATE.headChanges);
      } catch (err) { toast(err.message, 'error'); }
    }

    async function sendAgreementEmailsUI(id) {
      try {
        showLoading('Đang gửi email mời ký Bản thỏa thuận...');
        const res = await runGAS('apiSendAgreementEmails', STATE.token, id);
        toast(res.message);
      } catch (err) { toast(err.message, 'error'); } finally { hideLoading(); }
    }

    async function regenerateHeadChangeUI(id) {
      try {
        showLoading('Đang xuất lại CT01 & Bản thỏa thuận...');
        const res = await runGAS('apiRegenerateHeadChangeFiles', STATE.token, id);
        toast(res.message);
        loadHeadChanges();
      } catch (err) { toast(err.message, 'error'); } finally { hideLoading(); }
    }

    async function updateHeadChangeStatusUI(id, newStatus, roomName) {
      const label = newStatus === 'DA_GUI_DVC' ? 'Đã gửi hồ sơ dịch vụ công' : 'Thay đổi chủ hộ thành công';
      const ok = await uiConfirm('Xác nhận chuyển hồ sơ phòng ' + roomName + ' sang trạng thái "' + label + '"? Hệ thống sẽ gửi email thông báo cho chủ hộ cũ và chủ hộ mới.', 'Cập nhật trạng thái Thay chủ hộ', 'Xác nhận');
      if (!ok) return;
      try {
        showLoading('Đang cập nhật trạng thái & gửi email...');
        const res = await runGAS('apiUpdateHeadChangeStatus', STATE.token, id, newStatus);
        toast(res.message);
        loadHeadChanges();
        if (newStatus === 'THAY_DOI_THANH_CONG') loadRooms();
      } catch (err) { toast(err.message, 'error'); } finally { hideLoading(); }
    }

    async function deleteHeadChangeUI(id) {
      const ok = await uiConfirm('Xác nhận xóa hồ sơ thay chủ hộ này?', 'Xóa hồ sơ thay chủ hộ', 'Xóa', true);
      if (!ok) return;
      try {
        showLoading('Đang xóa...');
        const res = await runGAS('apiDeleteHeadChange', STATE.token, id);
        toast(res.message);
        loadHeadChanges();
      } catch (err) { toast(err.message, 'error'); } finally { hideLoading(); }
    }

    // =========================================================================
    // LÀM MỚI DỮ LIỆU THỦ CÔNG & TỰ ĐỘNG MỖI 5 PHÚT
    // =========================================================================
    let AUTO_REFRESH_TIMER = null;

    function startAutoRefreshTimer() {
      stopAutoRefreshTimer();
      AUTO_REFRESH_TIMER = setInterval(() => {
        if (!STATE.token || !STATE.user) return;
        const anyModalOpen = Array.from(document.querySelectorAll('.fixed.inset-0')).some(el => !el.classList.contains('hidden'));
        if (anyModalOpen) return;
        refreshAllCurrentData(false);
      }, 5 * 60 * 1000);
    }

    function stopAutoRefreshTimer() {
      if (AUTO_REFRESH_TIMER) {
        clearInterval(AUTO_REFRESH_TIMER);
        AUTO_REFRESH_TIMER = null;
      }
    }

    async function refreshAllCurrentData(isManual = false) {
      if (!STATE.token || !STATE.user) return;
      const tabId = STATE.activeTabId || '';
      try {
        if (isManual) showLoading('Đang làm mới dữ liệu...');
        if (tabId === 'student-portal') {
          await loadStudentPortal();
        } else {
          const keys = TAB_DATASETS_MAP[tabId] || ['roomList'];
          await fetchDatasetsBatch(keys, false);
          renderActiveTabFromCache(tabId);
        }

        const nowHm = new Date().toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' });
        const btn = document.getElementById('btnHeaderRefresh');
        if (btn) btn.title = 'Đã làm mới lúc ' + nowHm + ' (tự động mỗi 5 phút)';
        if (isManual) toast('Đã cập nhật dữ liệu mới nhất (' + nowHm + ')');
      } catch (err) {
        if (isManual) toast(err.message, 'error');
      } finally {
        if (isManual) hideLoading();
      }
    }

    // =========================================================================
    // GIA HẠN TẠM TRÚ
    // =========================================================================
    STATE.extendMode = 'EXTEND_SINGLE';
    STATE.extSelectedStudentIds = new Set();
    STATE.extSelectedRoomNames = new Set();

    function switchExtendMode(mode) {
      STATE.extendMode = mode;
      const isSingle = mode === 'EXTEND_SINGLE';
      document.getElementById('extPanel-SINGLE').classList.toggle('hidden', !isSingle);
      document.getElementById('extPanel-ROOM').classList.toggle('hidden', isSingle);
      document.getElementById('extModeBtn-SINGLE').className = isSingle ? 'px-3 py-1.5 rounded-lg bg-blue-700 text-white' : 'px-3 py-1.5 rounded-lg text-slate-700 hover:bg-white';
      document.getElementById('extModeBtn-ROOM').className = !isSingle ? 'px-3 py-1.5 rounded-lg bg-blue-700 text-white' : 'px-3 py-1.5 rounded-lg text-slate-700 hover:bg-white';
    }

    function renderExtendStudentPicker() {
      const q = (document.getElementById('extStuSearch')?.value || '').trim().toLowerCase();
      const grid = document.getElementById('extStuGrid');
      if (!grid) return;
      const list = (STATE.students || []).filter(s =>
        !q || (s.Mssv || '').toLowerCase().includes(q) || (s.FullName || '').toLowerCase().includes(q) ||
        (s.Cccd || '').includes(q) || (s.Room || '').toLowerCase().includes(q)
      ).slice(0, 90);
      if (list.length === 0) {
        grid.innerHTML = '<div class="col-span-full text-xs text-slate-400 py-4 text-center">Không tìm thấy sinh viên phù hợp.</div>';
        return;
      }
      grid.innerHTML = list.map(s => {
        const checked = STATE.extSelectedStudentIds.has(s.StudentId);
        return `
          <label class="border rounded-xl p-2.5 cursor-pointer flex items-start gap-2 text-xs ${checked ? 'bg-blue-50 border-blue-400' : 'bg-white border-slate-200 hover:bg-slate-50'}">
            <input type="checkbox" ${checked ? 'checked' : ''} onchange="toggleExtStu('${s.StudentId}', this.checked)" class="mt-0.5" />
            <div class="min-w-0">
              <div class="font-bold text-slate-900 truncate">${esc(s.FullName)}</div>
              <div class="text-[11px] text-slate-500">MSSV: ${esc(s.Mssv || '-')} • Phòng: <b>${esc(s.Room || '-')}</b></div>
              ${s.TempResStatus ? `<div class="text-[10px] text-emerald-700 truncate">${esc(s.TempResStatus)}${s.TempResExpiry ? (' (' + esc(s.TempResExpiry) + ')') : ''}</div>` : ''}
            </div>
          </label>
        `;
      }).join('');
      document.getElementById('extStuCount').textContent = 'Đã chọn: ' + STATE.extSelectedStudentIds.size + ' sinh viên';
    }

    function toggleExtStu(id, checked) {
      if (checked) STATE.extSelectedStudentIds.add(id);
      else STATE.extSelectedStudentIds.delete(id);
      renderExtendStudentPicker();
    }

    function renderExtendRoomPicker() {
      const q = (document.getElementById('extRoomSearch')?.value || '').trim().toLowerCase();
      const grid = document.getElementById('extRoomGrid');
      if (!grid) return;
      const roomMap = {};
      (STATE.rooms || []).forEach(r => {
        const k = r.RoomName.trim().toUpperCase();
        roomMap[k] = { name: r.RoomName.trim(), head: r.HeadFullName || '', count: 0 };
      });
      (STATE.students || []).forEach(s => {
        if (!s.Room) return;
        const k = s.Room.trim().toUpperCase();
        if (!roomMap[k]) roomMap[k] = { name: s.Room.trim(), head: '', count: 0 };
        roomMap[k].count++;
      });
      const list = Object.values(roomMap)
        .filter(r => r.count > 0 && (!q || r.name.toLowerCase().includes(q) || r.head.toLowerCase().includes(q)))
        .sort((a, b) => a.name.localeCompare(b.name));
      if (list.length === 0) {
        grid.innerHTML = '<div class="col-span-full text-xs text-slate-400 py-4 text-center">Không có phòng ở nào có sinh viên.</div>';
        return;
      }
      grid.innerHTML = list.map(r => {
        const checked = STATE.extSelectedRoomNames.has(r.name);
        return `
          <label class="border rounded-xl p-2.5 cursor-pointer flex items-start gap-2 text-xs ${checked ? 'bg-blue-50 border-blue-400' : 'bg-white border-slate-200 hover:bg-slate-50'}">
            <input type="checkbox" ${checked ? 'checked' : ''} onchange="toggleExtRoom('${esc(r.name)}', this.checked)" class="mt-0.5" />
            <div>
              <div class="font-bold text-slate-900">Phòng ${esc(r.name)}</div>
              <div class="text-[11px] text-slate-500">${r.count} SV${r.head ? ' • CH: ' + esc(r.head) : ''}</div>
            </div>
          </label>
        `;
      }).join('');
      document.getElementById('extRoomCount').textContent = 'Đã chọn: ' + STATE.extSelectedRoomNames.size + ' phòng';
    }

    function toggleExtRoom(name, checked) {
      if (checked) STATE.extSelectedRoomNames.add(name);
      else STATE.extSelectedRoomNames.delete(name);
      renderExtendRoomPicker();
    }

    async function submitCreateExtensionBatch() {
      const mode = STATE.extendMode;
      const batchName = document.getElementById('extBatchName').value.trim();
      const regType = document.getElementById('extRegType').value;
      const extendExpiry = document.getElementById('extExpiryDate').value.trim();
      const studentIds = Array.from(STATE.extSelectedStudentIds);
      const roomNames = Array.from(STATE.extSelectedRoomNames);

      if (mode === 'EXTEND_SINGLE' && studentIds.length === 0) { toast('Vui lòng chọn ít nhất 1 sinh viên để gia hạn.', 'warn'); return; }
      if (mode === 'EXTEND_ROOM' && roomNames.length === 0) { toast('Vui lòng chọn ít nhất 1 phòng ở để gia hạn.', 'warn'); return; }

      try {
        showLoading('Đang tạo & xuất CT01 + Công văn Gia hạn tạm trú...');
        const res = await runGAS('apiCreateExtensionBatch', STATE.token, {
          mode, batchName, regType, extendExpiry, studentIds, roomNames
        });
        toast(res.message);
        STATE.extSelectedStudentIds.clear();
        STATE.extSelectedRoomNames.clear();
        document.getElementById('extBatchName').value = '';
        if (res.wordUrl) {
          document.getElementById('extLatestResult').innerHTML = `
            <div class="flex flex-wrap items-center gap-1.5">
              <span class="text-emerald-700 font-bold">Đã xuất xong:</span>
              <a href="${esc(res.wordUrl)}" target="_blank" class="px-2.5 py-1 bg-blue-600 text-white rounded-lg font-bold">CT01 Word</a>
              <a href="${esc(res.pdfZipUrl)}" target="_blank" class="px-2.5 py-1 bg-rose-600 text-white rounded-lg font-bold">CT01 ZIP PDF</a>
              <a href="${esc(res.cvWordUrl)}" target="_blank" class="px-2.5 py-1 bg-violet-600 text-white rounded-lg font-bold">CV Word</a>
              <a href="${esc(res.cvPdfUrl)}" target="_blank" class="px-2.5 py-1 bg-purple-600 text-white rounded-lg font-bold">CV PDF</a>
            </div>
          `;
        }
        renderExtendStudentPicker();
        renderExtendRoomPicker();
        loadBatches().then(renderExtendBatchesList);
      } catch (err) { toast(err.message, 'error'); } finally { hideLoading(); }
    }

    function renderExtendBatchesList() {
      const box = document.getElementById('extendBatchesList');
      if (!box) return;
      const isAdmin = STATE.user && STATE.user.role === 'ADMIN';
      const list = (STATE.batches || []).filter(b =>
        b.BatchMode === 'EXTEND_SINGLE' || b.BatchMode === 'EXTEND_ROOM' || String(b.Note || '').indexOf('[GIA HẠN]') > -1
      );
      if (list.length === 0) {
        box.innerHTML = '<div class="text-center text-slate-400 text-sm py-6">Chưa có đợt Gia hạn tạm trú nào.</div>';
        return;
      }
      box.innerHTML = list.map(b => `
        <div class="border border-slate-200 rounded-2xl p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div>
            <div class="flex flex-wrap items-center gap-2">
              <span class="font-extrabold text-slate-900">${esc(b.BatchName)}</span>
              <span class="text-xs px-2 py-0.5 bg-blue-50 text-blue-800 rounded font-mono font-bold">${esc(b.BatchId)}</span>
              <span class="text-xs text-slate-500">${esc(b.CreatedAt)} • ${b.TotalStudents} SV</span>
            </div>
          </div>
          <div class="flex flex-wrap items-center gap-1.5">
            <button type="button" onclick="printBatchDirectUI('${b.BatchId}')" class="px-2.5 py-1.5 bg-slate-800 hover:bg-slate-900 text-white rounded-xl text-xs font-bold">In CT01</button>
            ${b.WordUrl ? `<a href="${esc(b.WordUrl)}" target="_blank" class="px-2.5 py-1.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold">Word (.docx)</a>` : ''}
            ${b.PdfZipUrl ? `<a href="${esc(b.PdfZipUrl)}" target="_blank" class="px-2.5 py-1.5 bg-rose-600 hover:bg-rose-700 text-white rounded-xl text-xs font-bold">ZIP PDF</a>` : ''}
            ${b.CvWordUrl ? `<a href="${esc(b.CvWordUrl)}" target="_blank" class="px-2.5 py-1.5 bg-violet-600 hover:bg-violet-700 text-white rounded-xl text-xs font-bold">CV Word</a>` : ''}
            ${b.CvPdfUrl ? `<a href="${esc(b.CvPdfUrl)}" target="_blank" class="px-2.5 py-1.5 bg-purple-600 hover:bg-purple-700 text-white rounded-xl text-xs font-bold">CV PDF</a>` : ''}
            ${(b.Stats && (b.Stats.choKy + b.Stats.thuHoi + b.Stats.boSung) > 0) ? `<button type="button" onclick="sendBatchReminderUI('${b.BatchId}', '${esc(b.BatchName)}')" class="px-2.5 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold">Nhắc ký (${b.Stats.choKy + b.Stats.thuHoi + b.Stats.boSung})</button>` : ''}
            <button type="button" onclick="openBatchReviewAndSign('${b.BatchId}')" class="px-2.5 py-1.5 bg-amber-500 hover:bg-amber-600 text-white rounded-xl text-xs font-bold">${isAdmin ? 'Xem DS / Ký thay' : 'Xem DS'}</button>
            ${isAdmin ? `<button type="button" onclick="openExportModal('${b.BatchId}', '${esc(b.BatchName)}')" class="px-2.5 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold">Xuất lại</button>` : ''}
            ${isAdmin ? `<button type="button" onclick="deleteBatch('${b.BatchId}').then(renderExtendBatchesList)" class="px-2.5 py-1.5 bg-rose-50 hover:bg-rose-100 text-rose-700 rounded-xl text-xs font-bold">Xóa</button>` : ''}
          </div>
        </div>
      `).join('');
    }

    // =========================================================================
    // XÓA TẠM TRÚ SINH VIÊN RA TRƯỜNG
    // =========================================================================
    STATE.deleteTempMode = 'DELETE_SINGLE';
    STATE.dtSelectedStudentIds = new Set();
    STATE.dtSelectedRoomNames = new Set();
    STATE.dtManualStudents = [];
    STATE.dtPastedMatchedMssv = [];
    STATE.dtExcelRows = [];

    function getGraduatingPrefix() {
      return String((STATE.config && STATE.config.GRADUATING_MSSV_PREFIX) || '49').trim();
    }

    function switchDeleteTempMode(mode) {
      STATE.deleteTempMode = mode;
      const map = {
        DELETE_SINGLE: ['dtPanel-SINGLE', 'dtModeBtn-SINGLE'],
        DELETE_ROOM: ['dtPanel-ROOM', 'dtModeBtn-ROOM'],
        DELETE_PASTE: ['dtPanel-PASTE', 'dtModeBtn-PASTE'],
        DELETE_EXCEL: ['dtPanel-EXCEL', 'dtModeBtn-EXCEL'],
        DELETE_MANUAL: ['dtPanel-MANUAL', 'dtModeBtn-MANUAL']
      };
      Object.keys(map).forEach(k => {
        const active = k === mode;
        document.getElementById(map[k][0]).classList.toggle('hidden', !active);
        document.getElementById(map[k][1]).className = active
          ? 'px-3 py-1.5 rounded-lg bg-rose-700 text-white'
          : 'px-3 py-1.5 rounded-lg text-slate-700 hover:bg-white';
      });
    }

    function previewDeleteTempPasteMssv() {
      const raw = (document.getElementById('dtPasteInput')?.value || '').trim();
      const codes = raw ? raw.split(/[\s,;]+/).map(x => x.trim()).filter(Boolean) : [];
      const matched = [];
      const notFound = [];
      const seen = new Set();
      codes.forEach(c => {
        const kl = c.toLowerCase();
        const kc = c.replace(/[^0-9]/g, '');
        const s = (STATE.students || []).find(st =>
          String(st.Mssv || '').trim().toLowerCase() === kl ||
          (kc && String(st.Cccd || '').replace(/[^0-9]/g, '') === kc)
        );
        if (s) {
          if (!seen.has(s.StudentId)) { seen.add(s.StudentId); matched.push(s); }
        } else {
          notFound.push(c);
        }
      });
      STATE.dtPastedMatchedMssv = matched.map(s => s.Mssv || s.Cccd);
      document.getElementById('dtPasteCount').textContent = 'Khớp: ' + matched.length + ' sinh viên';
      document.getElementById('dtPasteNotFound').textContent = notFound.length > 0 ? ('Không tìm thấy: ' + notFound.join(', ')) : '';
      document.getElementById('dtPastePreview').innerHTML = matched.map((s, i) => `
        <div class="px-3 py-1.5 flex justify-between">
          <span>${i + 1}. <b>${esc(s.FullName)}</b> (${esc(s.Mssv || '-')})</span>
          <span class="text-slate-500">Phòng <b>${esc(s.Room || '-')}</b></span>
        </div>
      `).join('');
    }

    function handleDeleteTempExcelUpload(e) {
      const file = e.target.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = (ev) => {
        try {
          const wb = XLSX.read(new Uint8Array(ev.target.result), { type: 'array' });
          const ws = wb.Sheets[wb.SheetNames[0]];
          const rawRows = XLSX.utils.sheet_to_json(ws, { defval: '' });
          const parsed = [];
          rawRows.forEach(r => {
            const norm = {};
            Object.keys(r).forEach(k => {
              const nk = k.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd').trim();
              norm[nk] = r[k];
            });
            const pick = (...kws) => {
              for (const kw of kws) {
                for (const k of Object.keys(norm)) {
                  if (k === kw || k.includes(kw)) return String(norm[k] || '').trim();
                }
              }
              return '';
            };
            const Mssv = pick('mssv', 'ma sv', 'ma nv', 'ma sinh vien');
            const FullName = pick('ho va ten', 'ho ten', 'fullname');
            const Dob = pick('ngay sinh', 'dob');
            const Gender = pick('gioi tinh', 'gender');
            const Cccd = pick('so dinh danh', 'cccd', 'cmnd', 'dinh danh').replace(/[^0-9]/g, '');
            const Phone = pick('so dien thoai', 'dien thoai', 'sdt', 'phone');
            const Email = pick('email', 'mail');
            const Room = pick('phong', 'room');
            if (Mssv || (FullName && Cccd)) {
              parsed.push({ Mssv, FullName, Dob, Gender, Cccd, Phone, Email, Room });
            }
          });
          STATE.dtExcelRows = parsed;
          document.getElementById('dtExcelCount').textContent = 'Đã đọc ' + parsed.length + ' dòng hợp lệ từ file ' + file.name;
          document.getElementById('dtExcelPreview').innerHTML = parsed.slice(0, 50).map((r, i) => `
            <div class="px-3 py-1.5 flex justify-between">
              <span>${i + 1}. <b>${esc(r.FullName || r.Mssv)}</b> (${esc(r.Mssv || '-')} • CCCD: ${esc(r.Cccd || '-')})</span>
              <span class="text-slate-500">Phòng <b>${esc(r.Room || '-')}</b></span>
            </div>
          `).join('');
        } catch (err) { toast('Lỗi đọc file Excel: ' + err.message, 'error'); }
      };
      reader.readAsArrayBuffer(file);
    }

    function addManualDeleteTempStudent(silent = false) {
      const Mssv = document.getElementById('dtManMssv').value.trim();
      const FullName = document.getElementById('dtManName').value.trim();
      const Dob = document.getElementById('dtManDob').value.trim();
      const Gender = document.getElementById('dtManGender').value;
      const Cccd = document.getElementById('dtManCccd').value.replace(/[^0-9]/g, '').trim();
      const Room = document.getElementById('dtManRoom').value.trim();
      const Email = document.getElementById('dtManEmail').value.trim();
      if (!FullName || !Cccd || !Room) {
        if (!silent) toast('Vui lòng nhập đầy đủ Họ tên, Số CCCD và Phòng KTX.', 'warn');
        return false;
      }
      STATE.dtManualStudents.push({ Mssv, FullName, Dob, Gender, Cccd, Room, Email });
      document.getElementById('dtManMssv').value = '';
      document.getElementById('dtManName').value = '';
      document.getElementById('dtManDob').value = '';
      document.getElementById('dtManCccd').value = '';
      document.getElementById('dtManEmail').value = '';
      renderManualDeleteTempList();
      return true;
    }

    function removeManualDeleteTempStudent(idx) {
      STATE.dtManualStudents.splice(idx, 1);
      renderManualDeleteTempList();
    }

    function renderManualDeleteTempList() {
      const box = document.getElementById('dtManList');
      const cnt = document.getElementById('dtManCount');
      if (cnt) cnt.textContent = 'Danh sách: ' + STATE.dtManualStudents.length + ' sinh viên';
      if (!box) return;
      if (STATE.dtManualStudents.length === 0) { box.innerHTML = ''; return; }
      box.innerHTML = STATE.dtManualStudents.map((m, idx) => `
        <div class="flex items-center justify-between bg-white border border-slate-200 rounded-xl px-3 py-1.5">
          <span>${idx + 1}. <b>${esc(m.FullName)}</b> (${esc(m.Mssv || '-')} • CCCD: ${esc(m.Cccd)} • Phòng <b>${esc(m.Room)}</b>)</span>
          <button type="button" onclick="removeManualDeleteTempStudent(${idx})" class="text-rose-600 hover:underline font-bold">Xóa</button>
        </div>
      `).join('');
    }

    function renderDeleteTempStudentPicker() {
      const prefix = getGraduatingPrefix();
      const lbl = document.getElementById('dtPrefixLabel');
      if (lbl) lbl.textContent = prefix;
      const q = (document.getElementById('dtStuSearch')?.value || '').trim().toLowerCase();
      const grid = document.getElementById('dtStuGrid');
      if (!grid) return;
      const list = (STATE.students || []).filter(s =>
        !q || (s.Mssv || '').toLowerCase().includes(q) || (s.FullName || '').toLowerCase().includes(q) ||
        (s.Cccd || '').includes(q) || (s.Room || '').toLowerCase().includes(q)
      ).slice(0, 90);
      if (list.length === 0) {
        grid.innerHTML = '<div class="col-span-full text-xs text-slate-400 py-4 text-center">Không tìm thấy sinh viên phù hợp.</div>';
        return;
      }
      grid.innerHTML = list.map(s => {
        const checked = STATE.dtSelectedStudentIds.has(s.StudentId);
        return `
          <label class="border rounded-xl p-2.5 cursor-pointer flex items-start gap-2 text-xs ${checked ? 'bg-rose-50 border-rose-400' : 'bg-white border-slate-200 hover:bg-slate-50'}">
            <input type="checkbox" ${checked ? 'checked' : ''} onchange="toggleDtStu('${s.StudentId}', this.checked)" class="mt-0.5" />
            <div class="min-w-0">
              <div class="font-bold text-slate-900 truncate">${esc(s.FullName)}</div>
              <div class="text-[11px] text-slate-500">MSSV: <b>${esc(s.Mssv || '-')}</b> • Phòng: <b>${esc(s.Room || '-')}</b></div>
            </div>
          </label>
        `;
      }).join('');
      document.getElementById('dtStuCount').textContent = 'Đã chọn: ' + STATE.dtSelectedStudentIds.size + ' sinh viên';
    }

    function toggleDtStu(id, checked) {
      if (checked) STATE.dtSelectedStudentIds.add(id);
      else STATE.dtSelectedStudentIds.delete(id);
      renderDeleteTempStudentPicker();
    }

    function renderDeleteTempRoomPicker() {
      const prefix = getGraduatingPrefix();
      const lbl = document.getElementById('dtPrefixLabel');
      if (lbl) lbl.textContent = prefix;
      const q = (document.getElementById('dtRoomSearch')?.value || '').trim().toLowerCase();
      const grid = document.getElementById('dtRoomGrid');
      if (!grid) return;

      const roomMap = {};
      (STATE.students || []).forEach(s => {
        if (!s.Room) return;
        const m = String(s.Mssv || '').trim();
        if (prefix && !m.startsWith(prefix)) return;
        const k = s.Room.trim().toUpperCase();
        if (!roomMap[k]) roomMap[k] = { name: s.Room.trim(), count: 0, names: [] };
        roomMap[k].count++;
        roomMap[k].names.push(s.FullName + ' (' + m + ')');
      });

      const validRooms = new Set(Object.values(roomMap).map(r => r.name));
      Array.from(STATE.dtSelectedRoomNames).forEach(rn => { if (!validRooms.has(rn)) STATE.dtSelectedRoomNames.delete(rn); });

      const list = Object.values(roomMap)
        .filter(r => r.count > 0 && (!q || r.name.toLowerCase().includes(q) || r.names.join(' ').toLowerCase().includes(q)))
        .sort((a, b) => a.name.localeCompare(b.name));

      if (list.length === 0) {
        grid.innerHTML = `<div class="col-span-full text-xs text-slate-400 py-4 text-center">Không có phòng nào có sinh viên MSSV bắt đầu bằng "${esc(prefix)}".</div>`;
        document.getElementById('dtRoomCount').textContent = 'Đã chọn: 0 phòng';
        return;
      }
      grid.innerHTML = list.map(r => {
        const checked = STATE.dtSelectedRoomNames.has(r.name);
        return `
          <label class="border rounded-xl p-2.5 cursor-pointer flex items-start gap-2 text-xs ${checked ? 'bg-rose-50 border-rose-400' : 'bg-white border-slate-200 hover:bg-slate-50'}" title="${esc(r.names.join(', '))}">
            <input type="checkbox" ${checked ? 'checked' : ''} onchange="toggleDtRoom('${esc(r.name)}', this.checked)" class="mt-0.5" />
            <div>
              <div class="font-bold text-slate-900">Phòng ${esc(r.name)}</div>
              <div class="text-[11px] text-rose-700 font-bold">${r.count} SV đầu ${esc(prefix)}</div>
            </div>
          </label>
        `;
      }).join('');
      document.getElementById('dtRoomCount').textContent = 'Đã chọn: ' + STATE.dtSelectedRoomNames.size + ' phòng';
    }

    function toggleDtRoom(name, checked) {
      if (checked) STATE.dtSelectedRoomNames.add(name);
      else STATE.dtSelectedRoomNames.delete(name);
      renderDeleteTempRoomPicker();
    }

    async function submitCreateDeleteTempBatch() {
      const mode = STATE.deleteTempMode;
      const batchName = document.getElementById('dtBatchName').value.trim();
      const regType = document.getElementById('dtRegType').value;
      const studentIds = Array.from(STATE.dtSelectedStudentIds);
      const roomNames = Array.from(STATE.dtSelectedRoomNames);

      if (mode === 'DELETE_MANUAL') {
        if (document.getElementById('dtManName').value.trim() && document.getElementById('dtManCccd').value.trim()) {
          addManualDeleteTempStudent(true);
        }
        if (STATE.dtManualStudents.length === 0) { toast('Vui lòng nhập ít nhất 1 sinh viên để xóa tạm trú.', 'warn'); return; }
      }
      if (mode === 'DELETE_SINGLE' && studentIds.length === 0) { toast('Vui lòng chọn ít nhất 1 sinh viên để xóa tạm trú.', 'warn'); return; }
      if (mode === 'DELETE_ROOM' && roomNames.length === 0) { toast('Vui lòng chọn ít nhất 1 phòng ở để xóa tạm trú.', 'warn'); return; }
      if (mode === 'DELETE_PASTE' && STATE.dtPastedMatchedMssv.length === 0) { toast('Chưa có MSSV hợp lệ nào được khớp.', 'warn'); return; }
      if (mode === 'DELETE_EXCEL' && STATE.dtExcelRows.length === 0) { toast('Vui lòng chọn file Excel có dữ liệu hợp lệ.', 'warn'); return; }

      try {
        showLoading('Đang tạo & xuất CT01 Xóa tạm trú + Công văn hết hạn HĐ...');
        const res = await runGAS('apiCreateDeleteTempBatch', STATE.token, {
          mode, batchName, regType, studentIds, roomNames,
          mssvList: STATE.dtPastedMatchedMssv,
          excelRows: STATE.dtExcelRows,
          manualStudents: STATE.dtManualStudents
        });
        toast(res.message);
        STATE.dtSelectedStudentIds.clear();
        STATE.dtSelectedRoomNames.clear();
        STATE.dtManualStudents = [];
        STATE.dtPastedMatchedMssv = [];
        STATE.dtExcelRows = [];
        document.getElementById('dtPasteInput').value = '';
        document.getElementById('dtPastePreview').innerHTML = '';
        document.getElementById('dtPasteCount').textContent = 'Khớp: 0 sinh viên';
        document.getElementById('dtExcelInput').value = '';
        document.getElementById('dtExcelPreview').innerHTML = '';
        document.getElementById('dtExcelCount').textContent = 'Chưa chọn file Excel.';
        renderManualDeleteTempList();
        document.getElementById('dtBatchName').value = '';
        if (res.wordUrl) {
          document.getElementById('dtLatestResult').innerHTML = `
            <div class="flex flex-wrap items-center gap-1.5">
              <span class="text-emerald-700 font-bold">Đã xuất xong:</span>
              <a href="${esc(res.wordUrl)}" target="_blank" class="px-2.5 py-1 bg-blue-600 text-white rounded-lg font-bold">CT01 Word</a>
              <a href="${esc(res.pdfZipUrl)}" target="_blank" class="px-2.5 py-1 bg-rose-600 text-white rounded-lg font-bold">CT01 ZIP PDF</a>
              <a href="${esc(res.cvWordUrl)}" target="_blank" class="px-2.5 py-1 bg-violet-600 text-white rounded-lg font-bold">CV Word</a>
              <a href="${esc(res.cvPdfUrl)}" target="_blank" class="px-2.5 py-1 bg-purple-600 text-white rounded-lg font-bold">CV PDF</a>
            </div>
          `;
        }
        renderDeleteTempStudentPicker();
        renderDeleteTempRoomPicker();
        loadBatches().then(renderDeleteTempBatchesList);
      } catch (err) { toast(err.message, 'error'); } finally { hideLoading(); }
    }

    function renderDeleteTempBatchesList() {
      const box = document.getElementById('deleteTempBatchesList');
      if (!box) return;
      const isAdmin = STATE.user && STATE.user.role === 'ADMIN';
      const list = (STATE.batches || []).filter(b =>
        b.BatchMode === 'DELETE_SINGLE' || b.BatchMode === 'DELETE_ROOM' || String(b.Note || '').indexOf('[XÓA TẠM TRÚ]') > -1
      );
      if (list.length === 0) {
        box.innerHTML = '<div class="text-center text-slate-400 text-sm py-6">Chưa có đợt Xóa tạm trú nào.</div>';
        return;
      }
      box.innerHTML = list.map(b => `
        <div class="border border-slate-200 rounded-2xl p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div>
            <div class="flex flex-wrap items-center gap-2">
              <span class="font-extrabold text-slate-900">${esc(b.BatchName)}</span>
              <span class="text-xs px-2 py-0.5 bg-rose-50 text-rose-800 rounded font-mono font-bold">${esc(b.BatchId)}</span>
              <span class="text-xs text-slate-500">${esc(b.CreatedAt)} • ${b.TotalStudents} SV</span>
            </div>
          </div>
          <div class="flex flex-wrap items-center gap-1.5">
            <button type="button" onclick="printBatchDirectUI('${b.BatchId}')" class="px-2.5 py-1.5 bg-slate-800 hover:bg-slate-900 text-white rounded-xl text-xs font-bold">In CT01</button>
            ${b.WordUrl ? `<a href="${esc(b.WordUrl)}" target="_blank" class="px-2.5 py-1.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold">Word (.docx)</a>` : ''}
            ${b.PdfZipUrl ? `<a href="${esc(b.PdfZipUrl)}" target="_blank" class="px-2.5 py-1.5 bg-rose-600 hover:bg-rose-700 text-white rounded-xl text-xs font-bold">ZIP PDF</a>` : ''}
            ${b.CvWordUrl ? `<a href="${esc(b.CvWordUrl)}" target="_blank" class="px-2.5 py-1.5 bg-violet-600 hover:bg-violet-700 text-white rounded-xl text-xs font-bold">CV Word</a>` : ''}
            ${b.CvPdfUrl ? `<a href="${esc(b.CvPdfUrl)}" target="_blank" class="px-2.5 py-1.5 bg-purple-600 hover:bg-purple-700 text-white rounded-xl text-xs font-bold">CV PDF</a>` : ''}
            ${isAdmin ? `<button type="button" onclick="openExportModal('${b.BatchId}', '${esc(b.BatchName)}')" class="px-2.5 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold">Xuất lại</button>` : ''}
            ${isAdmin ? `<button type="button" onclick="deleteBatch('${b.BatchId}').then(renderDeleteTempBatchesList)" class="px-2.5 py-1.5 bg-rose-50 hover:bg-rose-100 text-rose-700 rounded-xl text-xs font-bold">Xóa</button>` : ''}
          </div>
        </div>
      `).join('');
    }

    function openBatchReviewAndSign(batchId) {
      switchTab('review');
      setTimeout(() => {
        const sel = document.getElementById('filterRegBatch');
        if (sel) { sel.value = batchId; loadRegistrations(); }
      }, 250);
    }


    // =========================================================================
    // PHÂN HỆ MỚI: TÌNH HÌNH TẠM TRÚ SINH VIÊN, AI PHÂN TÍCH ẢNH & THỐNG KÊ ADMIN
    // =========================================================================
    function exitDirectSignToPortal() {
      try {
        const cleanUrl = window.location.origin && window.location.origin !== 'null'
          ? (window.location.origin + window.location.pathname + '?tab=residence-status')
          : '?tab=residence-status';
        window.history.replaceState({}, '', cleanUrl);
      } catch (e) {}
      document.getElementById('directSignView').classList.add('hidden');
      if (STATE.token && STATE.user) {
        document.getElementById('appView').classList.remove('hidden');
        if (STATE.user.role === 'STUDENT') switchStudentSubView('RESIDENCE');
      } else {
        document.getElementById('loginView').classList.remove('hidden');
      }
    }

    function switchStudentSubView(subView) {
      const isRes = subView === 'RESIDENCE';
      STATE.studentSubView = isRes ? 'RESIDENCE' : 'CT01';
      const pCt01 = document.getElementById('stuSubPanelCT01');
      const pRes = document.getElementById('stuSubPanelResidence');
      const bCt01 = document.getElementById('stuSubBtnCT01');
      const bRes = document.getElementById('stuSubBtnResidence');
      if (pCt01) pCt01.classList.toggle('hidden', isRes);
      if (pRes) pRes.classList.toggle('hidden', !isRes);
      if (bCt01) {
        bCt01.className = !isRes
          ? 'flex items-center justify-center gap-2 py-2.5 px-3.5 rounded-xl text-xs sm:text-sm font-bold transition bg-blue-700 text-white shadow-sm'
          : 'flex items-center justify-center gap-2 py-2.5 px-3.5 rounded-xl text-xs sm:text-sm font-bold transition bg-white text-slate-700 hover:text-blue-800 border border-slate-200/80';
      }
      if (bRes) {
        bRes.className = isRes
          ? 'flex items-center justify-center gap-2 py-2.5 px-3.5 rounded-xl text-xs sm:text-sm font-bold transition bg-blue-700 text-white shadow-sm'
          : 'flex items-center justify-center gap-2 py-2.5 px-3.5 rounded-xl text-xs sm:text-sm font-bold transition bg-white text-slate-700 hover:text-blue-800 border border-slate-200/80';
      }
      if (isRes) {
        const demoGrp = document.getElementById('demoSampleVneidGroup');
        if (demoGrp) demoGrp.classList.toggle('hidden', !(STATE.isPreviewDemo || isIsolatedPreviewEnvironment()));
        renderStudentResidenceSection();
      }
      refreshIcons();
    }

    function selectStudentResChoice(choice) {
      const isHas = choice === 'DA_CO';
      STATE.stuResChoice = isHas ? 'DA_CO' : 'CHUA_CO';
      const btnHas = document.getElementById('stuResOptHas');
      const btnNone = document.getElementById('stuResOptNone');
      const upSec = document.getElementById('stuResUploadSection');
      const stepLbl = document.getElementById('stuResUploadStepLabel');
      const clickTitle = document.getElementById('stuResUploadClickTitle');
      const hintTxt = document.getElementById('stuResUploadHintText');

      if (btnHas) {
        btnHas.className = isHas
          ? 'text-left p-4 rounded-2xl border-2 border-blue-600 bg-blue-50/70 transition flex items-start gap-3 shadow-sm'
          : 'text-left p-4 rounded-2xl border-2 border-slate-200 bg-white hover:border-blue-300 transition flex items-start gap-3';
      }
      if (btnNone) {
        btnNone.className = !isHas
          ? 'text-left p-4 rounded-2xl border-2 border-amber-500 bg-amber-50/70 transition flex items-start gap-3 shadow-sm'
          : 'text-left p-4 rounded-2xl border-2 border-slate-200 bg-white hover:border-amber-300 transition flex items-start gap-3';
      }
      // Luôn hiển thị khung tải ảnh cho cả Đã có và Chưa có tạm trú
      if (upSec) upSec.classList.remove('hidden');

      if (stepLbl) {
        stepLbl.textContent = isHas
          ? '2. Tải ảnh chụp thông tin tạm trú (VNeID / Giấy CT08) *'
          : '2. Tải ảnh chụp màn hình Thông tin cư trú VNeID (để hệ thống lưu Địa chỉ thường trú) *';
      }
      if (clickTitle) {
        clickTitle.textContent = isHas
          ? 'Bấm để chọn ảnh chụp thông tin tạm trú (VNeID / CT08) từ điện thoại hoặc máy tính'
          : 'Bấm để chọn ảnh chụp màn hình Thông tin cư trú trên VNeID (có dòng Nơi thường trú)';
      }
      if (hintTxt) {
        hintTxt.textContent = isHas
          ? 'Hỗ trợ ảnh JPG, PNG rõ nét (VNeID / CT08) có hiển thị Nơi thường trú, Nơi tạm trú (số phòng) và Thời hạn tạm trú'
          : 'Sinh viên chưa có tạm trú vẫn bắt buộc tải ảnh chụp mục Thông tin cư trú trên VNeID (dù mục Nơi tạm trú đang để trống) để hệ thống kiểm tra và lưu lại Địa chỉ thường trú';
      }

      // Nếu sinh viên đã chọn ảnh sẵn, cập nhật tức thì khung kết quả kiểm tra tương ứng với lựa chọn mới
      if (STATE._cachedOcrResult && STATE._cachedOcrResult.parsed) {
        renderLiveAiPreviewBox(STATE._cachedOcrResult.parsed, true);
      }
    }

    function computeClientExpiryState(hasTempRes, expiryStr) {
      if (hasTempRes !== 'DA_CO' || !expiryStr) return '';
      const m = String(expiryStr).match(/^(\d{1,2})[\/\-\.](\d{1,2})[\/\-\.](20\d{2})$/);
      if (!m) return '';
      const dd = parseInt(m[1], 10), mm = parseInt(m[2], 10), yyyy = parseInt(m[3], 10);
      const expTime = new Date(yyyy, mm - 1, dd, 23, 59, 59).getTime();
      const nowTime = Date.now();
      if (expTime < nowTime) return 'HET_HAN';
      if (expTime <= nowTime + 30 * 86400 * 1000) return 'SAP_HET_HAN';
      return 'CON_HAN';
    }

    function renderExpiryBadgeHtml(hasTempRes, expiryStr) {
      if (hasTempRes !== 'DA_CO') return '<span class="text-slate-400">-</span>';
      if (!expiryStr) return '<span class="text-[11px] text-amber-700 font-semibold whitespace-nowrap">Chưa rõ</span>';
      const st = computeClientExpiryState(hasTempRes, expiryStr);
      if (st === 'HET_HAN') {
        return `<div class="font-mono font-extrabold text-rose-700 text-xs whitespace-nowrap">${esc(expiryStr)}</div><span class="inline-block mt-0.5 px-1.5 py-0.5 rounded text-[10px] font-bold bg-rose-100 text-rose-800 whitespace-nowrap">Hết hạn</span>`;
      }
      if (st === 'SAP_HET_HAN') {
        return `<div class="font-mono font-extrabold text-amber-700 text-xs whitespace-nowrap">${esc(expiryStr)}</div><span class="inline-block mt-0.5 px-1.5 py-0.5 rounded text-[10px] font-bold bg-amber-100 text-amber-900 whitespace-nowrap">Sắp hết</span>`;
      }
      return `<div class="font-mono font-extrabold text-emerald-700 text-xs whitespace-nowrap">${esc(expiryStr)}</div><span class="inline-block mt-0.5 px-1.5 py-0.5 rounded text-[10px] font-bold bg-emerald-100 text-emerald-800 whitespace-nowrap">Còn hạn</span>`;
    }

    function renderStudentResidenceSection() {
      const rep = STATE.studentResidenceReport;
      const badge = document.getElementById('stuResNavBadge');
      const box = document.getElementById('stuResCurrentSummary');
      const demoGrp = document.getElementById('demoSampleVneidGroup');
      if (demoGrp) demoGrp.classList.toggle('hidden', !(STATE.isPreviewDemo || isIsolatedPreviewEnvironment()));

      if (!rep || !rep.HasTempRes) {
        if (badge) {
          badge.textContent = 'Chưa cập nhật';
          badge.className = 'px-2 py-0.5 rounded-full text-[10.5px] font-extrabold bg-amber-100 text-amber-800';
        }
        if (box) {
          box.innerHTML = `
            <div class="flex items-start gap-3.5 text-amber-900 bg-amber-50/90 border border-amber-200 rounded-2xl p-4">
              <div class="w-10 h-10 rounded-xl bg-amber-500 text-white flex items-center justify-center shrink-0">
                <i data-lucide="alert-circle" class="w-5 h-5"></i>
              </div>
              <div class="text-xs sm:text-sm space-y-1">
                <div class="font-extrabold text-amber-950">Bạn chưa cập nhật Tình hình tạm trú</div>
                <p class="text-xs text-amber-800 leading-relaxed">
                  Hãy chọn <b>Đã có thông tin tạm trú</b> hoặc <b>Chưa có thông tin tạm trú</b>, sau đó tải ảnh chụp màn hình <b>Thông tin cư trú trên VNeID</b> (hoặc giấy CT08) để hệ thống kiểm tra và lưu lại Địa chỉ thường trú trước khi bấm Gửi.
                </p>
              </div>
            </div>
          `;
        }
        refreshIcons();
        return;
      }

      const isHas = rep.HasTempRes === 'DA_CO';
      const isApproved = rep.ApprovalStatus === 'DA_DUYET';
      const approvalBadgeHtml = isApproved
        ? `<span class="px-2.5 py-1 rounded-full text-[11px] font-extrabold bg-emerald-100 text-emerald-800 border border-emerald-200">Đã được Ban Quản lý duyệt &amp; đồng bộ hồ sơ</span>`
        : `<span class="px-2.5 py-1 rounded-full text-[11px] font-extrabold bg-amber-100 text-amber-900 border border-amber-200">Đã gửi • Chờ Ban Quản lý duyệt</span>`;

      if (badge) {
        badge.textContent = isApproved
          ? (isHas ? ('Đã duyệt • ' + (rep.DetectedRoom || 'Đã lưu')) : 'Đã duyệt • Chưa có TT')
          : 'Chờ BQL duyệt';
        badge.className = isApproved
          ? 'px-2 py-0.5 rounded-full text-[10.5px] font-extrabold bg-emerald-100 text-emerald-800'
          : 'px-2 py-0.5 rounded-full text-[10.5px] font-extrabold bg-amber-100 text-amber-900';
      }

      if (box) {
        if (isHas) {
          const stuRoom = (STATE.studentProfile && STATE.studentProfile.Room) || '';
          const mismatch = Boolean(rep.DetectedRoom && stuRoom && rep.DetectedRoom.toUpperCase() !== stuRoom.toUpperCase());
          box.innerHTML = `
            <div class="space-y-3.5">
              <div class="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-100">
                <div class="flex flex-wrap items-center gap-2">
                  <span class="w-2.5 h-2.5 rounded-full ${isApproved ? 'bg-emerald-500' : 'bg-amber-500'}"></span>
                  <span class="font-extrabold text-sm text-slate-900">Thông tin Tình hình Tạm trú đã gửi</span>
                  ${approvalBadgeHtml}
                </div>
                <span class="text-xs text-slate-500">Gửi lúc: <b>${esc(rep.UpdatedAt || '-')}</b></span>
              </div>

              <div class="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div class="p-3.5 rounded-2xl bg-emerald-50/80 border border-emerald-200">
                  <div class="text-[11px] font-bold text-emerald-700 uppercase">Trạng thái khai báo</div>
                  <div class="text-sm font-extrabold text-emerald-950 mt-1">Đã có thông tin tạm trú</div>
                  <div class="text-[11px] ${isApproved ? 'text-emerald-700' : 'text-amber-700'} font-semibold mt-0.5">${isApproved ? 'Đã đồng bộ vào Data Sinh viên' : 'Sẽ đồng bộ vào Data SV sau khi BQL duyệt'}</div>
                </div>
                <div class="p-3.5 rounded-2xl bg-blue-50/80 border border-blue-200">
                  <div class="text-[11px] font-bold text-blue-700 uppercase">Phòng tạm trú</div>
                  <div class="text-lg font-extrabold font-mono text-blue-950 mt-0.5">${esc(rep.DetectedRoom || 'Ảnh không ghi phòng')}</div>
                  ${mismatch ? `<div class="text-[11px] text-rose-700 font-bold mt-0.5">Khác phòng KTX hiện tại (${esc(stuRoom)})</div>` : ''}
                </div>
                <div class="p-3.5 rounded-2xl bg-indigo-50/80 border border-indigo-200">
                  <div class="text-[11px] font-bold text-indigo-700 uppercase">Ngày hết hạn tạm trú</div>
                  <div class="mt-0.5">${renderExpiryBadgeHtml('DA_CO', rep.DetectedExpiry)}</div>
                </div>
              </div>

              <div class="p-3.5 rounded-2xl bg-slate-50 border border-slate-200/90 flex items-start gap-3">
                <div class="w-8 h-8 rounded-xl bg-teal-100 text-teal-800 flex items-center justify-center shrink-0 mt-0.5">
                  <i data-lucide="map-pin" class="w-4 h-4"></i>
                </div>
                <div class="min-w-0 flex-1">
                  <div class="text-[11px] font-bold text-teal-800 uppercase tracking-wider">Địa chỉ thường trú của sinh viên</div>
                  <div class="text-sm font-bold text-slate-900 mt-0.5 leading-snug">
                    ${cleanPermanentAddressResult_(rep.PermanentAddress) ? esc(cleanPermanentAddressResult_(rep.PermanentAddress)) : '<span class="text-xs font-medium text-amber-700 italic">Ảnh đã tải lên chưa hiển thị mục Nơi thường trú (hãy chụp đầy đủ màn hình Thông tin cư trú VNeID nếu cần bổ sung)</span>'}
                  </div>
                </div>
              </div>

              <div class="flex flex-wrap items-center justify-between gap-2 pt-1 text-xs text-slate-500">
                <span>${rep.StudentNote ? ('Ghi chú của bạn: ' + esc(rep.StudentNote)) : 'Nếu thông tin tạm trú thay đổi hoặc mới gia hạn, bạn có thể tải ảnh mới lên bên dưới để gửi lại.'}</span>
                ${rep.HasImage ? `<button type="button" onclick="openStudentOwnProofModal()" class="px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold">Xem ảnh đã tải lên</button>` : ''}
              </div>
            </div>
          `;
        } else {
          const savedPerm = cleanPermanentAddressResult_(rep.PermanentAddress);
          box.innerHTML = `
            <div class="space-y-3">
              <div class="flex flex-wrap items-center justify-between gap-3 bg-rose-50/80 border border-rose-200 rounded-2xl p-4">
                <div class="space-y-1.5">
                  <div class="flex flex-wrap items-center gap-2">
                    <span class="font-extrabold text-sm text-rose-950">Đã gửi khai báo: Chưa có thông tin tạm trú</span>
                    ${approvalBadgeHtml}
                  </div>
                  <div class="text-xs text-rose-800">Gửi gần nhất: <b>${esc(rep.UpdatedAt || '-')}</b> ${rep.StudentNote ? ('• Ghi chú: ' + esc(rep.StudentNote)) : ''}</div>
                  <div class="text-xs text-slate-600">Khi bạn được cấp tạm trú trên VNeID hoặc giấy CT08, hãy chọn <b>"Đã có thông tin tạm trú"</b> bên dưới và tải ảnh mới lên.</div>
                </div>
                ${rep.HasImage ? `<button type="button" onclick="openStudentOwnProofModal()" class="px-3 py-1.5 rounded-xl bg-white hover:bg-slate-100 border border-rose-200 text-slate-800 text-xs font-bold shrink-0">Xem ảnh đã tải lên</button>` : ''}
              </div>

              <div class="p-3.5 rounded-2xl bg-slate-50 border border-slate-200/90 flex items-start gap-3">
                <div class="w-8 h-8 rounded-xl bg-teal-100 text-teal-800 flex items-center justify-center shrink-0 mt-0.5">
                  <i data-lucide="map-pin" class="w-4 h-4"></i>
                </div>
                <div class="min-w-0 flex-1">
                  <div class="text-[11px] font-bold text-teal-800 uppercase tracking-wider">Địa chỉ thường trú của sinh viên (Đã lưu từ ảnh)</div>
                  <div class="text-sm font-bold text-slate-900 mt-0.5 leading-snug">
                    ${savedPerm ? esc(savedPerm) : '<span class="text-xs font-medium text-amber-700 italic">Chưa ghi nhận được Nơi thường trú — vui lòng tải lại ảnh chụp rõ mục Thông tin cư trú trên VNeID</span>'}
                  </div>
                </div>
              </div>
            </div>
          `;
        }
      }
      refreshIcons();
    }

    function compressResidenceImageToDataUrl(file, maxDim = 1120) {
      return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onerror = () => reject(new Error('Không thể đọc tệp hình ảnh đã chọn.'));
        reader.onload = (ev) => {
          const img = new Image();
          img.onerror = () => reject(new Error('Định dạng ảnh không hợp lệ. Vui lòng chọn ảnh JPG hoặc PNG.'));
          img.onload = () => {
            const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
            const w = Math.max(1, Math.round(img.width * scale));
            const h = Math.max(1, Math.round(img.height * scale));
            const canvas = document.createElement('canvas');
            canvas.width = w;
            canvas.height = h;
            const ctx = canvas.getContext('2d');
            ctx.fillStyle = '#ffffff';
            ctx.fillRect(0, 0, w, h);
            ctx.drawImage(img, 0, 0, w, h);
            resolve(canvas.toDataURL('image/jpeg', 0.82));
          };
          img.src = ev.target.result;
        };
        reader.readAsDataURL(file);
      });
    }

    function switchToNoTempResFromAlert() {
      // Giữ nguyên ảnh VNeID sinh viên vừa tải lên để lưu luôn Địa chỉ thường trú!
      selectStudentResChoice('CHUA_CO');
      toast('Đã chuyển sang "Chưa có thông tin tạm trú" và giữ nguyên ảnh để lưu Địa chỉ thường trú. Bấm Gửi ngay bên dưới!');
    }

    function switchToHasTempResFromAlert() {
      selectStudentResChoice('DA_CO');
      toast('Đã chuyển sang mục "Đã có thông tin tạm trú".');
    }

    function renderLiveAiPreviewBox(parsed, silentToast = false) {
      const box = document.getElementById('stuResLiveAiPreview');
      if (!box) return;
      if (!parsed) {
        box.classList.add('hidden');
        return;
      }

      const choice = STATE.stuResChoice || 'DA_CO';

      // NHÁNH 1: Sinh viên đang chọn "CHƯA CÓ THÔNG TIN TẠM TRÚ" -> Hệ thống kiểm tra & lưu Địa chỉ thường trú từ ảnh
      if (choice === 'CHUA_CO') {
        if (!parsed.permanentAddress) {
          box.className = 'bg-amber-50 border-2 border-amber-300 rounded-2xl p-4 text-xs space-y-2';
          box.innerHTML = `
            <div class="font-extrabold text-amber-900 flex items-start gap-2 text-xs sm:text-sm">
              <i data-lucide="alert-triangle" class="w-4 h-4 text-amber-600 shrink-0 mt-0.5"></i>
              <span>Hệ thống chưa đọc thấy mục "Nơi thường trú" trên ảnh tải lên!</span>
            </div>
            <div class="text-amber-800 leading-relaxed">
              Vui lòng tải ảnh chụp rõ màn hình <b>Thông tin cư trú trên VNeID</b> (có hiển thị dòng <b>Nơi thường trú</b>) để hệ thống kiểm tra và lưu lại địa chỉ thường trú của bạn.
            </div>
          `;
          refreshIcons();
          return;
        }

        box.className = 'bg-emerald-50/90 border border-emerald-200 rounded-2xl p-3.5 text-xs space-y-2';
        box.innerHTML = `
          <div class="font-extrabold text-emerald-900 flex items-center gap-1.5">
            <i data-lucide="check-circle-2" class="w-4 h-4 text-emerald-600 shrink-0"></i>
            <span>Hệ thống đã kiểm tra ảnh &amp; ghi nhận Địa chỉ thường trú (Bấm Gửi để chuyển Ban Quản lý duyệt!):</span>
          </div>
          <div class="space-y-1 text-slate-800 pt-0.5">
            <div>• Tình trạng khai báo: <b class="text-amber-800">Chưa có thông tin tạm trú</b></div>
            <div>• Nơi thường trú lưu lại: <b class="text-slate-950">${esc(parsed.permanentAddress)}</b></div>
          </div>
          ${parsed.hasTempResInfo ? `
            <div class="pt-1 border-t border-emerald-200/80 flex flex-wrap items-center justify-between gap-2 text-[11px] text-blue-900">
              <span>Phát hiện trên ảnh có mục Nơi tạm trú (${esc(parsed.room || 'Có địa chỉ')}${parsed.expiry ? (' • Hạn ' + esc(parsed.expiry)) : ''}).</span>
              <button type="button" onclick="switchToHasTempResFromAlert()" class="px-2.5 py-1 rounded-lg bg-blue-700 hover:bg-blue-800 text-white font-bold">Chuyển sang "Đã có tạm trú"</button>
            </div>
          ` : ''}
        `;
        refreshIcons();
        return;
      }

      // NHÁNH 2: Sinh viên đang chọn "ĐÃ CÓ THÔNG TIN TẠM TRÚ" nhưng mục Nơi tạm trú trên ảnh ĐỂ TRỐNG -> Báo lỗi & cho bấm chuyển sang Chưa có (giữ nguyên ảnh!)
      if (!parsed.hasTempResInfo) {
        box.className = 'bg-rose-50 border-2 border-rose-300 rounded-2xl p-4 text-xs space-y-2.5';
        box.innerHTML = `
          <div class="font-extrabold text-rose-800 flex items-start gap-2 text-xs sm:text-sm">
            <i data-lucide="octagon-alert" class="w-4 h-4 text-rose-600 shrink-0 mt-0.5"></i>
            <span>Không có thông tin tạm trú trên ảnh! Bạn vui lòng chọn mục "Chưa có thông tin tạm trú".</span>
          </div>
          <div class="text-rose-700 leading-relaxed">
            Hệ thống kiểm tra thấy mục <b>Nơi tạm trú</b> trên ảnh đang để trống.${parsed.permanentAddress ? (` Tuy nhiên hệ thống đã đọc được Nơi thường trú: <b>${esc(parsed.permanentAddress)}</b>.`) : ''} Hãy chuyển sang mục <b>Chưa có thông tin tạm trú</b> để lưu lại địa chỉ thường trú này.
          </div>
          <div>
            <button type="button" onclick="switchToNoTempResFromAlert()"
              class="px-3.5 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-extrabold text-xs shadow-sm transition">
              Chuyển sang "Chưa có thông tin tạm trú" &amp; giữ ảnh này
            </button>
          </div>
        `;
        refreshIcons();
        if (!silentToast) {
          toast('Không có thông tin tạm trú trên ảnh! Bạn vui lòng chọn chưa có thông tin.', 'error');
        }
        return;
      }

      box.className = 'bg-emerald-50/90 border border-emerald-200 rounded-2xl p-3.5 text-xs space-y-1.5';
      box.innerHTML = `
        <div class="font-extrabold text-emerald-900 flex items-center gap-1.5">
          <i data-lucide="zap" class="w-3.5 h-3.5 text-emerald-600"></i>
          <span>Hệ thống đã kiểm tra thông tin tạm trú hợp lệ (Bấm Gửi để chuyển Ban Quản lý duyệt!):</span>
        </div>
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-1.5 text-slate-800 pt-0.5">
          <div>• Phòng tạm trú: <b class="font-mono text-blue-900">${esc(parsed.room || 'Ảnh không ghi mã phòng')}</b></div>
          <div>• Ngày hết hạn: <b class="font-mono text-emerald-800">${esc(parsed.expiry || 'Chưa rõ ngày')}</b></div>
          <div class="sm:col-span-2">• Nơi thường trú: <b class="text-slate-900">${esc(parsed.permanentAddress || 'Chưa thấy trên ảnh')}</b></div>
        </div>
      `;
      refreshIcons();
    }

    function startEagerBackgroundOcr(dataUrl) {
      const jobToken = Date.now() + '_' + Math.random();
      STATE._activeOcrToken = jobToken;
      STATE._cachedOcrResult = null;
      document.getElementById('stuResLiveAiPreview')?.classList.add('hidden');

      STATE._pendingOcrPromise = (async () => {
        const text = await runClientVietnameseOcr(dataUrl);
        if (STATE._activeOcrToken !== jobToken) return null;
        const stuDob = (STATE.studentProfile && STATE.studentProfile.Dob) || '';
        const parsed = parseClientResidenceOcrText(text, stuDob);
        const result = { text, parsed };
        STATE._cachedOcrResult = result;
        document.getElementById('stuResAiProgressWrap')?.classList.add('hidden');
        renderLiveAiPreviewBox(parsed);
        return result;
      })();
      return STATE._pendingOcrPromise;
    }

    async function handleStudentResImageChange(e) {
      const file = e.target.files && e.target.files[0];
      if (!file) return;
      try {
        const compressedDataUrl = await compressResidenceImageToDataUrl(file);
        STATE.stuResImageBase64 = compressedDataUrl;
        document.getElementById('stuResImageFileName').textContent = file.name;
        document.getElementById('stuResImagePreview').src = compressedDataUrl;
        document.getElementById('stuResImagePreviewWrap').classList.remove('hidden');
        refreshIcons();
        // Chạy phân tích AI ngầm ngay khi vừa chọn ảnh để lúc bấm nút "Gửi" lưu siêu tốc không phải chờ!
        startEagerBackgroundOcr(compressedDataUrl);
      } catch (err) {
        toast(err.message, 'error');
      }
    }

    function clearStudentResImage() {
      STATE.stuResImageBase64 = '';
      STATE._activeOcrToken = '';
      STATE._pendingOcrPromise = null;
      STATE._cachedOcrResult = null;
      const inp = document.getElementById('stuResImageInput');
      if (inp) inp.value = '';
      document.getElementById('stuResImagePreview').src = '';
      document.getElementById('stuResImagePreviewWrap').classList.add('hidden');
      document.getElementById('stuResAiProgressWrap').classList.add('hidden');
      document.getElementById('stuResLiveAiPreview')?.classList.add('hidden');
    }

    function useSampleVneidProofImage() {
      // Dựng ảnh mô phỏng chuẩn giao diện 2 cột của ứng dụng VNeID thực tế (nhãn chữ xám trái căn giữa dọc, địa chỉ 2-4 dòng phải)
      const c = document.createElement('canvas');
      c.width = 1080;
      c.height = 980;
      const ctx = c.getContext('2d');
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, c.width, c.height);

      ctx.fillStyle = '#262629';
      ctx.font = 'bold 34px Arial, sans-serif';
      ctx.textAlign = 'left';
      ctx.fillText('Thông tin cư trú', 42, 78);

      const drawDivider = (y) => {
        ctx.fillStyle = '#f1f1f4';
        ctx.fillRect(42, y, c.width - 84, 2);
      };

      // Dòng 1: Nơi thường trú (2 cột - nhãn căn giữa dọc giữa 2 dòng địa chỉ giống hệt ảnh VNeID thực tế)
      ctx.fillStyle = '#8a8a8e';
      ctx.font = '27px Arial, sans-serif';
      ctx.textAlign = 'left';
      ctx.fillText('Nơi thường trú', 42, 184);

      ctx.fillStyle = '#262629';
      ctx.font = '28px Arial, sans-serif';
      ctx.textAlign = 'right';
      ctx.fillText('TỔ 07, ẤP TÂN THÀNH, Xã Tân Tập, Tỉnh', c.width - 44, 162);
      ctx.fillText('Tây Ninh', c.width - 44, 204);

      drawDivider(255);

      // Dòng 2: Nơi tạm trú (4 dòng bên phải)
      ctx.fillStyle = '#8a8a8e';
      ctx.font = '27px Arial, sans-serif';
      ctx.textAlign = 'left';
      ctx.fillText('Nơi tạm trú', 42, 392);

      ctx.fillStyle = '#262629';
      ctx.font = '28px Arial, sans-serif';
      ctx.textAlign = 'right';
      ctx.fillText('Phòng A001 - Ký túc xá Đại học Sư phạm', c.width - 44, 322);
      ctx.fillText('Thành phố Hồ Chí Minh - Số 351A Đường Lạc', c.width - 44, 366);
      ctx.fillText('Long Quân Khu phố 2, Phường Hòa Bình,', c.width - 44, 410);
      ctx.fillText('Thành phố Hồ Chí Minh', c.width - 44, 454);

      drawDivider(506);

      // Dòng 3: Ngày bắt đầu tạm trú
      ctx.fillStyle = '#8a8a8e';
      ctx.font = '27px Arial, sans-serif';
      ctx.textAlign = 'left';
      ctx.fillText('Ngày bắt đầu tạm trú', 42, 572);
      ctx.fillStyle = '#262629';
      ctx.font = '28px Arial, sans-serif';
      ctx.textAlign = 'right';
      ctx.fillText('25-08-2025', c.width - 44, 572);

      drawDivider(622);

      // Dòng 4: Ngày hết hạn tạm trú
      ctx.fillStyle = '#8a8a8e';
      ctx.font = '27px Arial, sans-serif';
      ctx.textAlign = 'left';
      ctx.fillText('Ngày hết hạn tạm trú', 42, 688);
      ctx.fillStyle = '#262629';
      ctx.font = '28px Arial, sans-serif';
      ctx.textAlign = 'right';
      ctx.fillText('30-07-2027', c.width - 44, 688);

      drawDivider(738);

      // Dòng 5: Nơi ở hiện tại
      ctx.fillStyle = '#8a8a8e';
      ctx.font = '27px Arial, sans-serif';
      ctx.textAlign = 'left';
      ctx.fillText('Nơi ở hiện tại', 42, 855);
      ctx.fillStyle = '#262629';
      ctx.font = '28px Arial, sans-serif';
      ctx.textAlign = 'right';
      ctx.fillText('Phòng A001 - Ký túc xá Đại học Sư phạm', c.width - 44, 804);
      ctx.fillText('Thành phố Hồ Chí Minh - Số 351A Đường Lạc', c.width - 44, 848);
      ctx.fillText('Long Quân Khu phố 2, Phường Hòa Bình, TP.HCM', c.width - 44, 892);

      const dataUrl = c.toDataURL('image/jpeg', 0.92);
      STATE.stuResImageBase64 = dataUrl;
      selectStudentResChoice('DA_CO');
      document.getElementById('stuResImageFileName').textContent = 'VNeID_TamTru_TayNinh_PhongA001.jpg';
      document.getElementById('stuResImagePreview').src = dataUrl;
      document.getElementById('stuResImagePreviewWrap').classList.remove('hidden');
      toast('Đã nạp ảnh VNeID 2 cột mẫu — Hệ thống đang kiểm tra ngay bên dưới!');
      refreshIcons();
      startEagerBackgroundOcr(dataUrl);
    }

    function useSampleEmptyVneidImage() {
      // Ảnh VNeID có Nơi thường trú & Nơi ở hiện tại nhưng mục Nơi tạm trú ĐỂ TRỐNG (giống hệt ảnh thực tế sinh viên chưa có tạm trú)
      const c = document.createElement('canvas');
      c.width = 1080;
      c.height = 620;
      const ctx = c.getContext('2d');
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, c.width, c.height);

      ctx.fillStyle = '#262629';
      ctx.font = 'bold 34px Arial, sans-serif';
      ctx.textAlign = 'left';
      ctx.fillText('Thông tin cư trú', 42, 78);

      const drawDiv = (y) => { ctx.fillStyle = '#f1f1f4'; ctx.fillRect(42, y, c.width - 84, 2); };

      ctx.fillStyle = '#8a8a8e';
      ctx.font = '27px Arial, sans-serif';
      ctx.textAlign = 'left';
      ctx.fillText('Nơi thường trú', 42, 184);
      ctx.fillStyle = '#262629';
      ctx.font = '28px Arial, sans-serif';
      ctx.textAlign = 'right';
      ctx.fillText('Thôn Phan Hòa, Xã Bắc Bình, Tỉnh Lâm', c.width - 44, 164);
      ctx.fillText('Đồng', c.width - 44, 206);

      drawDiv(258);

      // Mục Nơi tạm trú ĐỂ TRỐNG hoàn toàn bên phải
      ctx.fillStyle = '#8a8a8e';
      ctx.font = '27px Arial, sans-serif';
      ctx.textAlign = 'left';
      ctx.fillText('Nơi tạm trú', 42, 332);

      drawDiv(392);

      ctx.fillStyle = '#8a8a8e';
      ctx.font = '27px Arial, sans-serif';
      ctx.textAlign = 'left';
      ctx.fillText('Nơi ở hiện tại', 42, 488);
      ctx.fillStyle = '#262629';
      ctx.font = '28px Arial, sans-serif';
      ctx.textAlign = 'right';
      ctx.fillText('Thôn Phan Hòa, Xã Bắc Bình, Tỉnh Lâm', c.width - 44, 468);
      ctx.fillText('Đồng', c.width - 44, 510);

      const dataUrl = c.toDataURL('image/jpeg', 0.92);
      STATE.stuResImageBase64 = dataUrl;
      selectStudentResChoice(STATE.stuResChoice || 'DA_CO');
      document.getElementById('stuResImageFileName').textContent = 'VNeID_ChuaCoTamTru_LamDong.jpg';
      document.getElementById('stuResImagePreview').src = dataUrl;
      document.getElementById('stuResImagePreviewWrap').classList.remove('hidden');
      refreshIcons();
      startEagerBackgroundOcr(dataUrl);
    }

    /**
     * Bóc tách Địa chỉ thường trú (Nơi thường trú / ĐKTT / Hộ khẩu thường trú) từ ảnh VNeID 2 cột hoặc giấy CT08.
     * Hỗ trợ đầy đủ cả 4 trường hợp OCR thực tế trên VNeID:
     *  1) Dòng chuẩn / ảnh đã tách tuyến tính 1 cột (Nhãn "Nơi thường trú" nằm trên, địa chỉ 1-4 dòng nằm dưới)
     *  2) Giao diện VNeID 2 cột bị xen dòng Y (Dòng 1 "TỔ 07, ẤP TÂN THÀNH, Xã Tân Tập, Tỉnh" nằm TRÊN nhãn "Nơi thường trú", dòng 2 "Tây Ninh" nằm DƯỚI)
     *  3) Tesseract tách cột trái (toàn bộ nhãn) và cột phải (toàn bộ giá trị) thành 2 khối riêng
     *  4) Nhãn chữ xám mờ bị OCR bỏ sót nhưng cụm địa chỉ hành chính nằm phía trên mục Nơi tạm trú KTX
     */
    function buildAsciiShadow1To1_(src) {
      let out = '';
      for (let i = 0; i < src.length; i++) {
        const ch = src.charAt(i);
        if (ch === '\n') { out += '\n'; continue; }
        const base = ch.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'D').toLowerCase();
        out += (base.length === 1 ? base : ' ');
      }
      return out;
    }

    function normalizeAddressOcrDiacritics_(str) {
      return String(str || '')
        .replace(/(^|[\s,.;:\-\/])T[ỖÕÖ](\s*0?\d+\b)/g, '$1TỔ$2')
        .replace(/(^|[\s,.;:\-\/])T[ỗõö](\s*0?\d+\b)/g, '$1Tổ$2')
        .replace(/(^|[\s,.;:\-\/])[ÃĂÂ]P(\s+[A-ZÀ-Ỹ0-9])/g, '$1ẤP$2')
        .replace(/(^|[\s,.;:\-\/])[ãăâ]p(\s+[A-Za-zÀ-ỹ0-9])/g, '$1Ấp$2')
        .replace(/(^|[\s,.;:\-\/])TH[ÕÖ]N(\s+[A-ZÀ-Ỹ0-9])/g, '$1THÔN$2')
        .replace(/(^|[\s,.;:\-\/])Th[õö]n(\s+[A-Za-zÀ-ỹ0-9])/g, '$1Thôn$2');
    }

    function cleanPermanentAddressResult_(rawAddr) {
      let s = String(rawAddr || '').normalize('NFC')
        .replace(/[\r\n]+/g, ' ')
        .replace(/(?:^|\s)[\/\\|]+(?=\s|$)/g, ' ')
        .replace(/\s*,\s*,+/g, ', ')
        .replace(/\s+,/g, ',')
        .replace(/,(?!\s)/g, ', ')
        .replace(/\s{2,}/g, ' ')
        .replace(/^[^0-9A-Za-zÀ-ỹ]+/g, '')
        .replace(/[^0-9A-Za-zÀ-ỹ)]+$/g, '')
        .trim();

      s = normalizeAddressOcrDiacritics_(s);

      // Loại bỏ tiền tố nhiễu OCR 1-4 ký tự (VD: "Ma ", "Va ", icon mũi tên thu gọn VNeID đọc nhầm) nằm ngay trước Tổ / Ấp / Thôn / Khu phố / Khóm / Xóm / Đội / Số
      const NOISE_BEFORE_ADDR_RX = /^(?!(?:số|so|tổ|to|ấp|ap|thôn|thon|khóm|khom|xóm|xom|khu|đội|doi|ngõ|ngo|hẻm|hem|ngách|kiệt|lô|lo|ô|đường|duong|phố|pho|xã|xa|phường|phuong|tỉnh|tinh|quận|quan|huyện|huyen|tp)\b)[A-Za-zÀ-ỹ]{1,4}[\s,.:;\-\/]+(?=(?:t[ổỗõöo]\s*\d|[ấãăâa]p\s+|th[ôõöo]n\s+|khu\s*(?:ph[ốo]|\d)|kh[óo]m\s+|x[óo]m\s+|đ[ộo]i\s+\d|s[ốo]\s*\d|\d+\s*[\/A-Za-zÀ-ỹ]))/i;
      s = s.replace(NOISE_BEFORE_ADDR_RX, '').trim();
      s = normalizeAddressOcrDiacritics_(s);

      // Loại bỏ nếu chuỗi chỉ còn nhãn rỗng hoặc dính địa chỉ KTX 351A Lạc Long Quân
      const sh = buildAsciiShadow1To1_(s.normalize('NFC'));
      if (/351a|lac\s+long\s+quan|ky\s+tuc\s+xa/.test(sh)) {
        const cutIdx = sh.search(/(?:noi\s+tam\s+tru|phong\s+[a-z]\s*\d{2,4}|ky\s+tuc\s+xa|351a)/);
        if (cutIdx > 6) {
          s = s.substring(0, cutIdx).replace(/^[\s,.;:\-|<>]+|[\s,.;:\-|<>]+$/g, '').trim();
        } else {
          return '';
        }
      }
      return s.length >= 6 ? s.substring(0, 230) : '';
    }

    function extractClientPermanentAddress(rawText) {
      const normSrc = String(rawText || '').normalize('NFC').replace(/\r/g, '\n');
      if (!normSrc.trim()) return '';

      const shadowAll = buildAsciiShadow1To1_(normSrc);
      const origLines = normSrc.split('\n');
      const asciiLines = shadowAll.split('\n');

      const PERM_LABEL_RX = /(?:n[o0]i\s+thu[o0]ng\s+tru|n[o0]l\s+thu[o0]ng\s+tru|dia\s+chi\s+thu[o0]ng\s+tru|h[o0]\s+khau\s+thu[o0]ng\s+tru|thu[o0]ng\s+tru\s+tai|\bdktt\b|\bthu[o0]ng\s+tru\b)\s*[:\-.]?/;
      const STOP_LABEL_RX = /(?:n[o0]i\s+tam\s+tru|n[o0]l\s+tam\s+tru|dia\s+chi\s+tam\s+tru|n[o0]i\s+o\s+hien\s+tai|cho\s+o\s+hien\s+nay|ngay\s+bat\s+dau|ngay\s+het\s+han|thoi\s+han\s+tam\s+tru|co\s+gia\s+tri\s+den|ho\s+va\s+ten\s+chu\s+ho|ten\s+chu\s+ho|\bchu\s+ho\b|quan\s+he\s+voi\s+chu\s+ho|moi\s+quan\s+he|ma\s+phong|trang\s+thai\s*:|\b\d+\.\s+[a-z])/;
      const KTX_TEMP_RX = /(?:\bph[o0]ng\s+[a-z]\s*[0-9oils]{2,4}\b|ky\s+tuc\s+xa|dai\s+hoc\s+su\s+pham|351a|lac\s+long\s+quan|phuong\s+hoa\s+binh)/;
      const HEADER_META_RX = /(?:th[o0]ng\s+tin\s+cu\s+tru|vneid|ho\s+va\s+ten|\bho\s+ten\b|ngay\s+sinh|gioi\s+tinh|quoc\s+tich|dan\s+toc|ton\s+giao|so\s+dinh\s+danh|\bcccd\b|\bcmnd\b|th[o0]ng\s+bao|ket\s+qua|cong\s+hoa\s+xa\s+hoi|doc\s+lap|mau\s+ct0)/;
      const ADDR_UNIT_RX = /(?:\b(?:to|ap|thon|khu\s+pho|khom|xom|so|duong|hem|ngo|xa|phuong|thi\s+tran|quan|huyen|thi\s+xa|tinh|thanh\s+pho|\btp\b)\b|^\d+[a-z0-9\/\-]*\s+[a-z])/;
      const ADMIN_HIGH_RX = /\b(?:xa|phuong|thi\s+tran|tinh|thanh\s+pho)\b/;

      // Trường hợp 1, 2 & 3: Tìm dòng có nhãn Nơi thường trú / Địa chỉ thường trú
      for (let i = 0; i < asciiLines.length; i++) {
        const aLine = asciiLines[i];
        const m = PERM_LABEL_RX.exec(aLine);
        if (!m) continue;

        // Phần chữ nằm trước nhãn trên cùng dòng (nếu OCR ghép cột phải trước cột trái)
        const inlineBeforeOrig = origLines[i].substring(0, m.index).trim();
        const inlineBeforeAsc = aLine.substring(0, m.index).trim();

        // Phần chữ nằm sau nhãn trên cùng dòng
        const afterStart = m.index + m[0].length;
        let inlineAfterOrig = origLines[i].substring(afterStart);
        let inlineAfterAsc = aLine.substring(afterStart);
        const inlineStop = inlineAfterAsc.search(STOP_LABEL_RX);
        if (inlineStop > -1) {
          inlineAfterOrig = inlineAfterOrig.substring(0, inlineStop);
          inlineAfterAsc = inlineAfterAsc.substring(0, inlineStop);
        }

        const afterParts = [];
        if (inlineBeforeOrig && ADDR_UNIT_RX.test(inlineBeforeAsc) && !HEADER_META_RX.test(inlineBeforeAsc) && !KTX_TEMP_RX.test(inlineBeforeAsc)) {
          afterParts.push(inlineBeforeOrig);
        }
        if (inlineAfterOrig.trim() && !KTX_TEMP_RX.test(inlineAfterAsc)) {
          afterParts.push(inlineAfterOrig.trim());
        }

        let hitImmediateNextLabel = false;
        let nonEmptyChecked = 0;
        for (let j = i + 1; j < origLines.length && nonEmptyChecked < 4; j++) {
          const oNext = origLines[j].trim();
          const aNext = asciiLines[j].trim();
          if (!oNext) continue;
          nonEmptyChecked++;

          if (KTX_TEMP_RX.test(aNext)) break;
          const sIdx = aNext.search(STOP_LABEL_RX);
          if (sIdx === 0) {
            if (afterParts.length === 0 && nonEmptyChecked === 1) hitImmediateNextLabel = true;
            break;
          }
          if (sIdx > 0) {
            const partBeforeStop = origLines[j].trim().substring(0, sIdx).trim();
            if (partBeforeStop) afterParts.push(partBeforeStop);
            break;
          }
          if (HEADER_META_RX.test(aNext)) break;
          afterParts.push(oNext);
        }

        // Trường hợp 2: VNeID 2 cột căn giữa dọc làm dòng 1 ("TỔ 07, ẤP TÂN THÀNH, Xã Tân Tập, Tỉnh") trôi lên TRÊN dòng "Nơi thường trú"
        const joinedAfterAsc = buildAsciiShadow1To1_(afterParts.join(' ').normalize('NFC'));
        const needLookAbove = afterParts.length === 0 ||
                              afterParts.join(' ').trim().length < 28 ||
                              !/\b(?:to|ap|thon|khu\s+pho|khom|xom|so|duong)\b/.test(joinedAfterAsc);
        const beforeParts = [];
        if (needLookAbove && i > 0) {
          let upChecked = 0;
          for (let k = i - 1; k >= 0 && upChecked < 2; k--) {
            const oPrev = origLines[k].trim();
            const aPrev = asciiLines[k].trim();
            if (!oPrev) continue;
            upChecked++;
            if (HEADER_META_RX.test(aPrev) || STOP_LABEL_RX.test(aPrev) || KTX_TEMP_RX.test(aPrev) || PERM_LABEL_RX.test(aPrev)) {
              break;
            }
            if (ADDR_UNIT_RX.test(aPrev)) {
              beforeParts.unshift(oPrev);
            } else {
              break;
            }
          }
        }

        const combined12 = cleanPermanentAddressResult_(beforeParts.concat(afterParts).join(' '));
        if (combined12) return combined12;

        // Trường hợp 3: Tesseract tách khối cột trái (toàn nhãn) trước, khối cột phải (toàn giá trị) sau
        if (hitImmediateNextLabel) {
          let valStart = i + 1;
          while (valStart < asciiLines.length) {
            const al = asciiLines[valStart].trim();
            if (!al || STOP_LABEL_RX.test(al) || PERM_LABEL_RX.test(al) || HEADER_META_RX.test(al)) {
              valStart++;
            } else {
              break;
            }
          }
          const blockParts = [];
          for (let v = valStart; v < origLines.length && blockParts.length < 3; v++) {
            const ov = origLines[v].trim();
            const av = asciiLines[v].trim();
            if (!ov) continue;
            if (KTX_TEMP_RX.test(av) || STOP_LABEL_RX.test(av) || /^\d{1,2}[\/\-\.]\d{1,2}[\/\-\.]20\d{2}$/.test(av)) break;
            blockParts.push(ov);
          }
          const combined3 = cleanPermanentAddressResult_(blockParts.join(' '));
          if (combined3) return combined3;
        }
      }

      // Trường hợp 4: Nhãn chữ xám mờ "Nơi thường trú" bị OCR bỏ sót hoàn toàn -> Quét cụm địa chỉ hành chính nằm phía trên dòng KTX / Nơi tạm trú
      let firstTempIdx = asciiLines.length;
      for (let t = 0; t < asciiLines.length; t++) {
        if (KTX_TEMP_RX.test(asciiLines[t]) || /(?:n[o0]i\s+tam\s+tru|dia\s+chi\s+tam\s+tru)/.test(asciiLines[t])) {
          firstTempIdx = t;
          break;
        }
      }
      const candLines = [];
      for (let c = 0; c < firstTempIdx; c++) {
        const oc = origLines[c].trim();
        const ac = asciiLines[c].trim();
        if (!oc) continue;
        if (HEADER_META_RX.test(ac) || STOP_LABEL_RX.test(ac) || KTX_TEMP_RX.test(ac)) {
          if (candLines.length > 0) break;
          continue;
        }
        if (ADDR_UNIT_RX.test(ac) || (candLines.length > 0 && oc.length >= 3 && !/\d{4}/.test(ac))) {
          candLines.push(oc);
        } else if (candLines.length > 0) {
          break;
        }
      }
      if (candLines.length > 0) {
        const candJoined = candLines.join(' ');
        const candAsc = buildAsciiShadow1To1_(candJoined.normalize('NFC'));
        if (ADMIN_HIGH_RX.test(candAsc)) {
          return cleanPermanentAddressResult_(candJoined);
        }
      }

      return '';
    }

    /**
     * Tiền xử lý ảnh thông minh chuyên dụng cho VNeID 2 cột & Giấy CT08:
     * 1) Tự động phát hiện Dark Mode, xóa thanh cuộn dọc sát mép phải, tăng tương phản chữ xám mờ ("Nơi thường trú").
     * 2) Phát hiện các dải hàng ngang (Row Bands) và nếu hàng có rãnh trống phân tách 2 cột (nhãn trái / giá trị phải),
     *    tự động xếp lại Nhãn nằm TRÊN - Giá trị nằm DƯỚI thành bố cục 1 cột tuyến tính để OCR đọc chính xác 100%.
     */
    function prepareVneidLinearizedOcrImage(sourceDataUrl) {
      return new Promise((resolve) => {
        try {
          const img = new Image();
          img.onerror = () => resolve(sourceDataUrl);
          img.onload = () => {
            try {
              const W = img.width, H = img.height;
              if (W < 120 || H < 100) { resolve(sourceDataUrl); return; }

              const srcC = document.createElement('canvas');
              srcC.width = W; srcC.height = H;
              const sCtx = srcC.getContext('2d');
              sCtx.fillStyle = '#ffffff';
              sCtx.fillRect(0, 0, W, H);
              sCtx.drawImage(img, 0, 0, W, H);

              const imgData = sCtx.getImageData(0, 0, W, H);
              const d = imgData.data;

              // Kiểm tra nền tối (Dark mode) dựa trên mẫu viền
              let bgSampleSum = 0, bgSampleCnt = 0;
              const stepX = Math.max(4, Math.floor(W / 30));
              for (let x = 10; x < W - 10; x += stepX) {
                const idxTop = (8 * W + x) * 4;
                const idxBot = ((H - 9) * W + x) * 4;
                bgSampleSum += 0.299 * d[idxTop] + 0.587 * d[idxTop + 1] + 0.114 * d[idxTop + 2];
                bgSampleSum += 0.299 * d[idxBot] + 0.587 * d[idxBot + 1] + 0.114 * d[idxBot + 2];
                bgSampleCnt += 2;
              }
              const isDarkMode = bgSampleCnt > 0 && (bgSampleSum / bgSampleCnt) < 105;

              const rightCutX = Math.floor(W * 0.982); // Xóa thanh scrollbar dọc sát mép phải ảnh chụp điện thoại
              const leftMarginX = Math.ceil(W * 0.015);

              for (let y = 0; y < H; y++) {
                const rowOff = y * W * 4;
                for (let x = 0; x < W; x++) {
                  const p = rowOff + x * 4;
                  if (x >= rightCutX || x < Math.floor(W * 0.008)) {
                    d[p] = 255; d[p + 1] = 255; d[p + 2] = 255; d[p + 3] = 255;
                    continue;
                  }
                  let lum = 0.299 * d[p] + 0.587 * d[p + 1] + 0.114 * d[p + 2];
                  if (isDarkMode) lum = 255 - lum;
                  if (lum >= 216) {
                    d[p] = 255; d[p + 1] = 255; d[p + 2] = 255; d[p + 3] = 255;
                  } else {
                    const boosted = Math.max(0, Math.min(255, Math.round(Math.pow(lum / 216, 2.35) * 175)));
                    d[p] = boosted; d[p + 1] = boosted; d[p + 2] = boosted; d[p + 3] = 255;
                  }
                }
              }
              sCtx.putImageData(imgData, 0, 0);

              // Quét mật độ mực theo từng dòng Y (loại bỏ đường kẻ ngang liền mạch > 48% chiều rộng)
              const hasInkY = new Uint8Array(H);
              const minRowDots = Math.max(3, Math.round(W * 0.003));
              for (let y = 0; y < H; y++) {
                const rowOff = y * W * 4;
                let darkCnt = 0, curRun = 0, maxRun = 0;
                for (let x = leftMarginX; x < rightCutX; x++) {
                  if (d[rowOff + x * 4] < 165) {
                    darkCnt++;
                    curRun++;
                    if (curRun > maxRun) maxRun = curRun;
                  } else {
                    curRun = 0;
                  }
                }
                if (maxRun > W * 0.48) {
                  // Xóa luôn đường kẻ ngang phân cách nếu còn sót
                  for (let x = leftMarginX; x < rightCutX; x++) {
                    const p = rowOff + x * 4;
                    d[p] = 255; d[p + 1] = 255; d[p + 2] = 255;
                  }
                  hasInkY[y] = 0;
                } else {
                  hasInkY[y] = darkCnt >= minRowDots ? 1 : 0;
                }
              }
              sCtx.putImageData(imgData, 0, 0);

              // Gom các dải chữ thô (nối dấu tiếng Việt cách <= 9px)
              const rawSpans = [];
              let inSpan = false, sy0 = 0;
              for (let y = 0; y < H; y++) {
                if (hasInkY[y] && !inSpan) { inSpan = true; sy0 = y; }
                else if (!hasInkY[y] && inSpan) { inSpan = false; rawSpans.push({ y0: sy0, y1: y - 1 }); }
              }
              if (inSpan) rawSpans.push({ y0: sy0, y1: H - 1 });

              const lineSpans = [];
              const diacriticGap = Math.max(7, Math.round(H * 0.008));
              for (let i = 0; i < rawSpans.length; i++) {
                const sp = rawSpans[i];
                if (lineSpans.length > 0 && (sp.y0 - lineSpans[lineSpans.length - 1].y1) <= diacriticGap) {
                  lineSpans[lineSpans.length - 1].y1 = sp.y1;
                } else {
                  lineSpans.push({ y0: sp.y0, y1: sp.y1 });
                }
              }
              const validSpans = lineSpans.filter(s => (s.y1 - s.y0 + 1) >= 6);
              if (validSpans.length === 0) { resolve(srcC.toDataURL('image/jpeg', 0.92)); return; }

              // Tính chiều cao dòng trung vị để tách chính xác các Hàng (Row Bands) của thẻ VNeID
              const heights = validSpans.map(s => s.y1 - s.y0 + 1).sort((a, b) => a - b);
              const medH = heights[Math.floor(heights.length / 2)] || 28;
              const maxIntraRowGap = Math.max(12, Math.round(medH * 0.92));

              const rowBands = [];
              for (let i = 0; i < validSpans.length; i++) {
                const sp = validSpans[i];
                if (rowBands.length > 0 && (sp.y0 - rowBands[rowBands.length - 1].y1) <= maxIntraRowGap) {
                  rowBands[rowBands.length - 1].y1 = sp.y1;
                } else {
                  rowBands.push({ y0: sp.y0, y1: sp.y1 });
                }
              }

              // Kiểm tra từng Row Band xem có rãnh trắng phân cột Trái (Nhãn) / Phải (Giá trị) không
              const chunks = [];
              let splitCount = 0;
              const minGutterW = Math.max(18, Math.round(W * 0.026));
              const searchX0 = Math.floor(W * 0.13);
              const searchX1 = Math.ceil(W * 0.72);

              const tightYBounds = (xStart, xEnd, yStart, yEnd) => {
                let ty0 = yEnd, ty1 = yStart, found = false;
                for (let yy = yStart; yy <= yEnd; yy++) {
                  const rOff = yy * W * 4;
                  for (let xx = xStart; xx <= xEnd; xx++) {
                    if (d[rOff + xx * 4] < 165) {
                      if (yy < ty0) ty0 = yy;
                      if (yy > ty1) ty1 = yy;
                      found = true;
                      break;
                    }
                  }
                }
                if (!found) return null;
                return { y0: Math.max(0, ty0 - 8), y1: Math.min(H - 1, ty1 + 8) };
              };

              for (let b = 0; b < rowBands.length; b++) {
                const band = rowBands[b];
                const py0 = Math.max(0, band.y0 - 6);
                const py1 = Math.min(H - 1, band.y1 + 6);

                const colInk = new Uint8Array(W);
                let minInkX = W, maxInkX = -1;
                for (let x = leftMarginX; x < rightCutX; x++) {
                  let cnt = 0;
                  for (let y = band.y0; y <= band.y1; y++) {
                    if (d[(y * W + x) * 4] < 165) {
                      cnt++;
                      if (cnt >= 2) break;
                    }
                  }
                  if (cnt >= 2) {
                    colInk[x] = 1;
                    if (x < minInkX) minInkX = x;
                    if (x > maxInkX) maxInkX = x;
                  }
                }

                let bestGStart = -1, bestGEnd = -1, curGStart = -1;
                const scanStart = Math.max(searchX0, minInkX + Math.round(W * 0.06));
                const scanEnd = Math.min(searchX1, maxInkX - Math.round(W * 0.055));

                if (scanEnd > scanStart) {
                  for (let x = scanStart; x <= scanEnd; x++) {
                    if (!colInk[x]) {
                      if (curGStart === -1) curGStart = x;
                      const gW = x - curGStart + 1;
                      if (gW >= minGutterW && gW > (bestGEnd - bestGStart)) {
                        bestGStart = curGStart;
                        bestGEnd = x;
                      }
                    } else {
                      curGStart = -1;
                    }
                  }
                }

                if (bestGStart > -1 && (bestGEnd - bestGStart + 1) >= minGutterW) {
                  const xMid = Math.floor((bestGStart + bestGEnd) / 2);
                  const leftB = tightYBounds(leftMarginX, xMid, py0, py1);
                  const rightB = tightYBounds(xMid + 1, rightCutX - 1, py0, py1);
                  if (leftB && rightB) {
                    let rightFirstInkX = maxInkX;
                    for (let rx = xMid + 1; rx < rightCutX; rx++) {
                      if (colInk[rx]) { rightFirstInkX = rx; break; }
                    }
                    const rightInkW = Math.max(0, maxInkX - rightFirstInkX + 1);
                    const rightInkH = Math.max(0, rightB.y1 - rightB.y0 + 1);
                    // Loại bỏ nút mũi tên thu gọn (v) nằm lẻ loi bên góc phải dòng tiêu đề "Thông tin cư trú" (nguyên nhân OCR đọc nhầm thành "Ma")
                    const isRightEdgeUiIcon = rightFirstInkX > W * 0.84 && rightInkW < W * 0.095 && rightInkH < W * 0.11;
                    splitCount++;
                    const lx0 = Math.max(0, minInkX - 10);
                    chunks.push({ sx: lx0, sy: leftB.y0, sw: xMid - lx0, sh: leftB.y1 - leftB.y0 + 1, dx: 24, gapAfter: isRightEdgeUiIcon ? 26 : 10 });
                    if (!isRightEdgeUiIcon) {
                      const rx0 = Math.max(xMid, rightFirstInkX - 10);
                      const rx1 = Math.min(W - 1, maxInkX + 12);
                      chunks.push({ sx: rx0, sy: rightB.y0, sw: rx1 - rx0 + 1, sh: rightB.y1 - rightB.y0 + 1, dx: 40, gapAfter: 34 });
                    }
                    continue;
                  }
                }

                chunks.push({ sx: 0, sy: py0, sw: W, sh: py1 - py0 + 1, dx: 16, gapAfter: 26 });
              }

              if (splitCount === 0) {
                resolve(srcC.toDataURL('image/jpeg', 0.92));
                return;
              }

              let outH = 36;
              let outW = W + 48;
              chunks.forEach(ch => {
                outH += ch.sh + ch.gapAfter;
                if (ch.dx + ch.sw + 24 > outW) outW = ch.dx + ch.sw + 24;
              });

              const outC = document.createElement('canvas');
              outC.width = outW;
              outC.height = outH;
              const oCtx = outC.getContext('2d');
              oCtx.fillStyle = '#ffffff';
              oCtx.fillRect(0, 0, outW, outH);

              let curY = 20;
              chunks.forEach(ch => {
                if (ch.sw > 0 && ch.sh > 0) {
                  oCtx.drawImage(srcC, ch.sx, ch.sy, ch.sw, ch.sh, ch.dx, curY, ch.sw, ch.sh);
                  curY += ch.sh + ch.gapAfter;
                }
              });

              resolve(outC.toDataURL('image/jpeg', 0.92));
            } catch (innerErr) {
              resolve(sourceDataUrl);
            }
          };
          img.src = sourceDataUrl;
        } catch (err) {
          resolve(sourceDataUrl);
        }
      });
    }

    /**
     * Bóc tách nội dung mục "Nơi tạm trú" trên ảnh VNeID / CT08 để kiểm tra ảnh thực sự CÓ thông tin tạm trú hay đang ĐỂ TRỐNG,
     * đồng thời chỉ bóc tách Mã phòng tạm trú từ phần thông tin tạm trú (tuyệt đối không lấy nhầm phòng trong hồ sơ KTX khi ảnh trống).
     */
    function extractTemporaryResidenceSectionFromText_(rawText) {
      const normSrc = String(rawText || '').normalize('NFC').replace(/\r/g, '\n');
      if (!normSrc.trim()) return { hasTempLabel: false, tempAddress: '' };

      const shadowAll = buildAsciiShadow1To1_(normSrc);
      const origLines = normSrc.split('\n');
      const asciiLines = shadowAll.split('\n');

      const TEMP_LABEL_RX = /(?:n[o0]i\s+tam\s+tru|n[o0]l\s+tam\s+tru|dia\s+chi\s+tam\s+tru|dang\s+ky\s+tam\s+tru\s+tai|tam\s+tru\s+tai)\s*[:\-.]?/;
      const TEMP_STOP_RX = /(?:n[o0]i\s+o\s+hien\s+tai|cho\s+o\s+hien\s+nay|n[o0]i\s+thu[o0]ng\s+tru|dia\s+chi\s+thu[o0]ng\s+tru|ngay\s+bat\s+dau|ngay\s+het\s+han|thoi\s+han\s+tam\s+tru|co\s+gia\s+tri\s+den|ho\s+va\s+ten\s+chu\s+ho|ten\s+chu\s+ho|\bchu\s+ho\b|quan\s+he\s+voi\s+chu\s+ho|moi\s+quan\s+he|trang\s+thai\s*:|\b\d+\.\s+[a-z])/;
      const KTX_HINT_RX = /(?:\bph[o0]ng\s+[a-z]\s*[0-9oils]{2,4}\b|ky\s+tuc\s+xa|dai\s+hoc\s+su\s+pham|351a|lac\s+long\s+quan)/;

      for (let i = 0; i < asciiLines.length; i++) {
        const aLine = asciiLines[i];
        const m = TEMP_LABEL_RX.exec(aLine);
        if (!m) continue;

        const afterStart = m.index + m[0].length;
        let inlineAfterOrig = origLines[i].substring(afterStart);
        let inlineAfterAsc = aLine.substring(afterStart);
        const sInline = inlineAfterAsc.search(TEMP_STOP_RX);
        if (sInline > -1) {
          inlineAfterOrig = inlineAfterOrig.substring(0, sInline);
        }

        const parts = [];
        if (inlineAfterOrig.trim()) parts.push(inlineAfterOrig.trim());

        let nonEmpty = 0;
        for (let j = i + 1; j < origLines.length && nonEmpty < 6; j++) {
          const oNext = origLines[j].trim();
          const aNext = asciiLines[j].trim();
          if (!oNext) continue;
          nonEmpty++;
          const sIdx = aNext.search(TEMP_STOP_RX);
          if (sIdx === 0) break;
          // Nếu dòng kế tiếp (j+1) là nhãn "Nơi ở hiện tại" (do ảnh 2 cột làm dòng đầu của Nơi ở hiện tại trôi lên trên nhãn), dừng ngay!
          if (j + 1 < asciiLines.length && /(?:n[o0]i\s+o\s+hien\s+tai|cho\s+o\s+hien\s+nay)/.test(asciiLines[j + 1]) && !KTX_HINT_RX.test(aNext)) {
            break;
          }
          if (sIdx > 0) {
            const sub = oNext.substring(0, sIdx).trim();
            if (sub) parts.push(sub);
            break;
          }
          parts.push(oNext);
        }

        // Trường hợp ảnh 2 cột thô chưa tách tuyến tính làm dòng "Phòng A001 - Ký túc xá..." nằm ngay trên nhãn "Nơi tạm trú"
        if (parts.join(' ').trim().length < 20 && i > 0) {
          for (let k = i - 1; k >= Math.max(0, i - 2); k--) {
            const oPrev = origLines[k].trim();
            const aPrev = asciiLines[k].trim();
            if (!oPrev) continue;
            if (TEMP_STOP_RX.test(aPrev)) break;
            if (KTX_HINT_RX.test(aPrev)) {
              parts.unshift(oPrev);
            } else {
              break;
            }
          }
        }

        const cleaned = parts.join(' ')
          .replace(/[\r\n]+/g, ' ')
          .replace(/\s{2,}/g, ' ')
          .replace(/^[^0-9A-Za-zÀ-ỹ]+/g, '')
          .replace(/[^0-9A-Za-zÀ-ỹ)]+$/g, '')
          .trim();

        return { hasTempLabel: true, tempAddress: cleaned };
      }

      return { hasTempLabel: false, tempAddress: '' };
    }

    function checkImageHasValidTempResInfo_(rawText, tempSection, detectedRoom, detectedExpiry, permanentAddress) {
      const normSrc = String(rawText || '').normalize('NFC');
      const shadow = buildAsciiShadow1To1_(normSrc);
      let tempAddr = String((tempSection && tempSection.tempAddress) || '').trim();
      const hasTempLabel = Boolean(tempSection && tempSection.hasTempLabel);

      // Loại trừ trường hợp dòng của "Nơi ở hiện tại" (trùng với Nơi thường trú ở quê) bị trôi sang mục Nơi tạm trú trống
      if (tempAddr && permanentAddress) {
        const tAsc = buildAsciiShadow1To1_(tempAddr.normalize('NFC')).replace(/[^a-z0-9]/g, '');
        const pAsc = buildAsciiShadow1To1_(String(permanentAddress).normalize('NFC')).replace(/[^a-z0-9]/g, '');
        if (tAsc.length >= 8 && pAsc.indexOf(tAsc.substring(0, Math.min(18, tAsc.length))) === 0 && !/(?:351a|laclongquan|kytucxa)/.test(tAsc)) {
          tempAddr = '';
        }
      }

      // 1. Nếu trên ảnh có nhãn "Nơi tạm trú" nhưng phần nội dung Nơi tạm trú ĐỂ TRỐNG và không có Ngày hết hạn tạm trú -> CHẮC CHẮN CHƯA CÓ TẠM TRÚ!
      if (hasTempLabel && tempAddr.length < 5 && !detectedExpiry) {
        return false;
      }

      // 2. Nếu có địa chỉ cụ thể ở mục Nơi tạm trú (>= 6 ký tự) hoặc có Ngày hết hạn tạm trú hợp lệ hoặc mã phòng tạm trú thực tế trên ảnh
      if (tempAddr.length >= 6) return true;
      if (detectedExpiry && /(?:tam\s+tru|cu\s+tru|ct08|gia\s+tri\s+den|het\s+han)/.test(shadow)) return true;
      if (detectedRoom && !hasTempLabel && /(?:tam\s+tru|ky\s+tuc\s+xa|351a|lac\s+long\s+quan|ct08)/.test(shadow)) return true;
      if (!hasTempLabel && /(?:ky\s+tuc\s+xa|351a|lac\s+long\s+quan)/.test(shadow) && /(?:tam\s+tru|ct08)/.test(shadow)) return true;

      return false;
    }

    function parseClientResidenceOcrText(rawText, studentDob = '') {
      const text = String(rawText || '').replace(/\r/g, '\n');
      if (!text.trim()) return { room: '', expiry: '', permanentAddress: '', tempAddress: '', hasTempResInfo: false };

      const tempSec = extractTemporaryResidenceSectionFromText_(text);
      const roomScope = tempSec.hasTempLabel ? tempSec.tempAddress : text;

      const fixDigits = (code) => {
        const clean = String(code || '').toUpperCase().replace(/\s+/g, '');
        if (!clean) return '';
        return clean.charAt(0) + clean.slice(1).replace(/O/g, '0').replace(/I/g, '1').replace(/L/g, '1').replace(/S/g, '5').replace(/B/g, '8');
      };
      let room = '';
      if (roomScope) {
        const roomRx = /(?:phòng|phong|ph0ng|mã\s+phòng|p\.)\s*[:\-]?\s*([A-Z]\s*[0-9OILS]{2,4}[A-Z]?)/gi;
        let mr;
        while ((mr = roomRx.exec(roomScope)) !== null) {
          const cand = fixDigits(mr[1]);
          if (/^[A-Z]\d{3,4}[A-Z]?$/.test(cand)) { room = cand; break; }
        }
        if (!room) {
          const stMatch = roomScope.match(/\b([A-HK-Z][0-9O]{3})\b/i);
          if (stMatch) {
            const cand2 = fixDigits(stMatch[1]);
            if (/^[A-HK-Z]\d{3}$/.test(cand2)) room = cand2;
          }
        }
      }

      const normText = text.replace(/ngày\s+(\d{1,2})\s+tháng\s+(\d{1,2})\s+năm\s+(20\d{2})/gi,
        (_, d, m, y) => String(d).padStart(2, '0') + '/' + String(m).padStart(2, '0') + '/' + y
      );
      let expiry = '';
      let bestYmd = 0;
      const toDate = (s) => {
        const m = String(s || '').match(/^(\d{1,2})[\/\-\.](\d{1,2})[\/\-\.](20\d{2})$/);
        if (!m) return null;
        const dd = parseInt(m[1], 10), mm = parseInt(m[2], 10), yyyy = parseInt(m[3], 10);
        if (mm < 1 || mm > 12 || dd < 1 || dd > 31) return null;
        const fmt = String(dd).padStart(2, '0') + '/' + String(mm).padStart(2, '0') + '/' + yyyy;
        if (studentDob && fmt === studentDob) return null;
        return { fmt, ymd: yyyy * 10000 + mm * 100 + dd };
      };
      const kwRx = /(?:đến\s+ngày|den\s+ngay|giá\s+trị\s+đến|hết\s+hạn|het\s+han|hạn\s+tạm\s+trú)[^0-9]{0,35}(\d{1,2}[\/\-\.]\d{1,2}[\/\-\.]20\d{2})/gi;
      let me;
      while ((me = kwRx.exec(normText)) !== null) {
        const d = toDate(me[1]);
        if (d && d.ymd > bestYmd) { bestYmd = d.ymd; expiry = d.fmt; }
      }
      if (!expiry) {
        const allRx = /\b(\d{1,2}[\/\-\.]\d{1,2}[\/\-\.]20\d{2})\b/g;
        let ma;
        while ((ma = allRx.exec(normText)) !== null) {
          const d = toDate(ma[1]);
          if (d && d.ymd >= 20250101 && d.ymd > bestYmd) { bestYmd = d.ymd; expiry = d.fmt; }
        }
      }
      const permanentAddress = extractClientPermanentAddress(text);
      const hasTempResInfo = checkImageHasValidTempResInfo_(text, tempSec, room, expiry, permanentAddress);
      // TUYỆT ĐỐI KHÔNG tự điền fallbackRoom (VD: A001) khi ảnh không ghi mã phòng!
      return {
        room: hasTempResInfo ? room : '',
        expiry: hasTempResInfo ? expiry : '',
        permanentAddress,
        tempAddress: tempSec.tempAddress || '',
        hasTempResInfo
      };
    }

    async function runClientVietnameseOcr(dataUrl) {
      if (!window.Tesseract || typeof window.Tesseract.recognize !== 'function') {
        return '';
      }
      const wrap = document.getElementById('stuResAiProgressWrap');
      const bar = document.getElementById('stuResAiProgressBar');
      const pctEl = document.getElementById('stuResAiProgressPct');
      const txtEl = document.getElementById('stuResAiProgressText');
      if (wrap) wrap.classList.remove('hidden');
      if (txtEl) txtEl.textContent = 'Hệ thống đang kiểm tra bố cục ảnh & làm rõ nét chữ...';
      if (bar) bar.style.width = '10%';
      if (pctEl) pctEl.textContent = '10%';

      try {
        const optimizedOcrDataUrl = await prepareVneidLinearizedOcrImage(dataUrl);
        const ocrPromise = window.Tesseract.recognize(optimizedOcrDataUrl, 'vie', {
          logger: (m) => {
            if (m && typeof m.progress === 'number') {
              const pct = Math.max(12, Math.min(98, Math.round(m.progress * 100)));
              if (bar) bar.style.width = pct + '%';
              if (pctEl) pctEl.textContent = pct + '%';
              if (txtEl) {
                txtEl.textContent = m.status === 'recognizing text'
                  ? 'Hệ thống đang kiểm tra Nơi thường trú, Phòng tạm trú & Ngày hết hạn...'
                  : 'Hệ thống đang kiểm tra thông tin trên ảnh...';
              }
            }
          }
        });
        const timeoutPromise = new Promise(resolve => setTimeout(() => resolve(null), 25000));
        const res = await Promise.race([ocrPromise, timeoutPromise]);
        if (bar) bar.style.width = '100%';
        if (pctEl) pctEl.textContent = '100%';
        return (res && res.data && res.data.text) ? String(res.data.text) : '';
      } catch (e) {
        return '';
      }
    }

    async function submitStudentResidenceStatus() {
      const choice = STATE.stuResChoice || 'DA_CO';
      const note = (document.getElementById('stuResNoteInput')?.value || '').trim();
      if (!STATE.stuResImageBase64) {
        toast(
          choice === 'DA_CO'
            ? 'Vui lòng tải ảnh chụp thông tin tạm trú (VNeID hoặc giấy xác nhận CT08) trước khi bấm Gửi.'
            : 'Sinh viên chưa có tạm trú vẫn bắt buộc tải ảnh chụp màn hình Thông tin cư trú (VNeID) để hệ thống kiểm tra và lưu lại Địa chỉ thường trú!',
          'warn'
        );
        return;
      }

      const btn = document.getElementById('btnSubmitStudentRes');
      if (btn) btn.disabled = true;

      try {
        let cached = STATE._cachedOcrResult;
        if (!cached && STATE._pendingOcrPromise) {
          showLoading('Hệ thống đang kiểm tra thông tin trên ảnh...');
          cached = await STATE._pendingOcrPromise;
        }
        if (!cached) {
          const rawTxt = await runClientVietnameseOcr(STATE.stuResImageBase64);
          const stuDob = (STATE.studentProfile && STATE.studentProfile.Dob) || '';
          cached = { text: rawTxt, parsed: parseClientResidenceOcrText(rawTxt, stuDob) };
          STATE._cachedOcrResult = cached;
        }
        const clientOcrText = cached.text || '';
        const clientParsed = cached.parsed || { room: '', expiry: '', permanentAddress: '', hasTempResInfo: false };

        if (choice === 'DA_CO') {
          // Nếu chọn Đã có tạm trú nhưng mục Nơi tạm trú trên ảnh ĐỂ TRỐNG -> Báo lỗi và giữ nguyên ảnh để chuyển sang Chưa có tạm trú!
          if (clientOcrText.trim() && !clientParsed.hasTempResInfo) {
            hideLoading();
            renderLiveAiPreviewBox(clientParsed);
            return;
          }
        } else {
          // Nếu chọn Chưa có tạm trú nhưng ảnh không có mục Nơi thường trú -> Nhắc chụp rõ mục Thông tin cư trú VNeID
          if (clientOcrText.trim() && !clientParsed.permanentAddress) {
            hideLoading();
            renderLiveAiPreviewBox(clientParsed);
            toast('Hệ thống chưa đọc thấy mục Nơi thường trú trên ảnh! Vui lòng tải ảnh chụp rõ mục Thông tin cư trú trên VNeID.', 'error');
            return;
          }
        }

        showLoading('Hệ thống đang lưu ảnh, ghi nhận Nơi thường trú & chuyển chờ Ban Quản lý duyệt...');

        const res = await runGAS('apiStudentSubmitResidenceStatus', STATE.token, {
          hasTempRes: choice,
          imageBase64: STATE.stuResImageBase64,
          clientOcrText: clientOcrText,
          clientParsed: clientParsed,
          studentNote: note
        });

        const mergedReport = res.report || null;
        if (mergedReport) {
          if (!mergedReport.ApprovalStatus) mergedReport.ApprovalStatus = 'CHO_DUYET';
          if (!mergedReport.PermanentAddress && clientParsed.permanentAddress) {
            mergedReport.PermanentAddress = cleanPermanentAddressResult_(clientParsed.permanentAddress);
          }
        }
        STATE.studentResidenceReport = mergedReport;
        if (STATE.studentProfile) {
          renderStudentProfileCardHtml(STATE.studentProfile);
        }
        clearStudentResImage();
        document.getElementById('stuResNoteInput').value = '';
        renderStudentResidenceSection();
        toast(res.message || 'Đã cập nhật tình hình tạm trú thành công!');
      } catch (err) {
        toast(err.message, 'error');
      } finally {
        if (btn) btn.disabled = false;
        document.getElementById('stuResAiProgressWrap')?.classList.add('hidden');
        hideLoading();
      }
    }



    // ----------------- QUẢN TRỊ & CHUYÊN VIÊN: THỐNG KÊ TÌNH HÌNH TẠM TRÚ -----------------
    function extractClientRoomBlock(roomStr) {
      const m = String(roomStr || '').trim().toUpperCase().match(/^([A-ZĐ])/);
      return m ? m[1] : '';
    }

    function applyAdminResidenceOverviewResponse(res) {
      STATE.adminResidenceItems = (res.items || []).map(it => {
        const isUpd = Boolean(it.IsUpdated);
        const appSt = !isUpd
          ? ''
          : (it.ApprovalStatus === 'DA_DUYET' || it.AiSource === 'ADMIN_MANUAL' ? 'DA_DUYET' : 'CHO_DUYET');
        return {
          ...it,
          ApprovalStatus: appSt,
          ApprovedAt: it.ApprovedAt || '',
          RoomBlock: it.RoomBlock || extractClientRoomBlock(it.CurrentRoom || it.DetectedRoom),
          PermanentAddress: cleanPermanentAddressResult_(it.PermanentAddress || '')
        };
      });
      STATE.residenceFolderUrl = res.folderUrl || '';
      STATE.remainingMailQuota = typeof res.remainingQuota === 'number' ? res.remainingQuota : null;
      updateAdminResidenceHeaderBadges();
    }

    function updateAdminResidenceHeaderBadges() {
      const quotaBadge = document.getElementById('resEmailQuotaBadge');
      if (quotaBadge) {
        if (STATE.remainingMailQuota !== null && STATE.remainingMailQuota !== undefined) {
          quotaBadge.textContent = `Hạn mức mail còn lại hôm nay: ${STATE.remainingMailQuota}`;
          quotaBadge.classList.remove('hidden');
        } else {
          quotaBadge.classList.add('hidden');
        }
      }
      const folderBtn = document.getElementById('btnOpenResDriveFolder');
      if (folderBtn) {
        if (STATE.residenceFolderUrl) {
          folderBtn.href = STATE.residenceFolderUrl;
          folderBtn.classList.remove('hidden');
        } else {
          folderBtn.classList.add('hidden');
        }
      }
    }

    async function loadAdminResidenceOverview(showSpin = true, force = true) {
      if (!force && STATE._loaded.adminResidenceOverview) {
        updateAdminResidenceHeaderBadges();
        populateResBlockAndRoomDropdowns();
        renderAdminResidenceStats();
        renderAdminResidenceTable();
        return;
      }
      try {
        if (showSpin) showLoading('Đang tổng hợp thống kê Tình hình tạm trú...');
        const res = await runGAS('apiGetAdminResidenceOverview', STATE.token);
        applyAdminResidenceOverviewResponse(res);
        markCacheFresh('adminResidenceOverview');
        populateResBlockAndRoomDropdowns();
        renderAdminResidenceStats();
        renderAdminResidenceTable();
      } catch (err) {
        toast(err.message, 'error');
      } finally {
        if (showSpin) hideLoading();
      }
    }

    function populateResBlockAndRoomDropdowns() {
      const blockSel = document.getElementById('resFilterBlock');
      const roomSel = document.getElementById('resFilterRoom');
      if (!blockSel || !roomSel) return;

      const curBlock = blockSel.value || 'ALL';
      const curRoom = roomSel.value || 'ALL';

      const blockCounts = {};
      const allRooms = new Set();
      (STATE.roomList || []).forEach(r => {
        if (r.RoomCode) allRooms.add(r.RoomCode.trim());
      });
      (STATE.adminResidenceItems || []).forEach(it => {
        const rm = (it.CurrentRoom || it.DetectedRoom || '').trim();
        if (rm) allRooms.add(rm);
        const blk = it.RoomBlock || extractClientRoomBlock(rm);
        if (blk) blockCounts[blk] = (blockCounts[blk] || 0) + 1;
      });

      const blocks = Object.keys(blockCounts).sort((a, b) => a.localeCompare(b));
      // Bổ sung các dãy từ danh mục phòng ngay cả khi chưa có SV
      allRooms.forEach(rm => {
        const blk = extractClientRoomBlock(rm);
        if (blk && !blockCounts[blk]) {
          blockCounts[blk] = 0;
          blocks.push(blk);
        }
      });
      const uniqueBlocks = Array.from(new Set(blocks)).sort((a, b) => a.localeCompare(b));

      blockSel.innerHTML = `<option value="ALL">Tất cả dãy nhà</option>` +
        uniqueBlocks.map(b => `<option value="${esc(b)}">Dãy ${esc(b)} (${blockCounts[b] || 0} SV)</option>`).join('');
      const activeBlock = uniqueBlocks.includes(curBlock) ? curBlock : 'ALL';
      blockSel.value = activeBlock;

      const sortedRooms = Array.from(allRooms)
        .filter(Boolean)
        .filter(rm => activeBlock === 'ALL' || extractClientRoomBlock(rm) === activeBlock)
        .sort((a, b) => a.localeCompare(b));

      roomSel.innerHTML = `<option value="ALL">${activeBlock === 'ALL' ? 'Tất cả phòng' : ('Tất cả phòng Dãy ' + esc(activeBlock))}</option>` +
        sortedRooms.map(rm => `<option value="${esc(rm)}">Phòng ${esc(rm)}</option>`).join('');
      roomSel.value = sortedRooms.includes(curRoom) ? curRoom : 'ALL';

      renderQuickBlockPills(uniqueBlocks, blockCounts, activeBlock);
    }

    function renderQuickBlockPills(blocks, blockCounts, activeBlock) {
      const bar = document.getElementById('resQuickBlockBar');
      if (!bar) return;
      const total = (STATE.adminResidenceItems || []).length;
      const allBtnCls = activeBlock === 'ALL'
        ? 'px-3 py-1.5 rounded-xl bg-blue-700 text-white font-extrabold shadow-sm transition'
        : 'px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold transition';

      bar.innerHTML = `
        <span class="text-slate-500 font-bold mr-1">Lọc theo Dãy KTX:</span>
        <button type="button" onclick="selectResBlockQuick('ALL')" class="${allBtnCls}">Tất cả dãy (${total})</button>
        ${blocks.map(b => {
          const isAct = activeBlock === b;
          const cls = isAct
            ? 'px-3 py-1.5 rounded-xl bg-blue-700 text-white font-extrabold shadow-sm transition'
            : 'px-3 py-1.5 rounded-xl bg-blue-50 hover:bg-blue-100 text-blue-900 border border-blue-200 font-bold transition';
          return `<button type="button" onclick="selectResBlockQuick('${esc(b)}')" class="${cls}">Dãy ${esc(b)} (${blockCounts[b] || 0})</button>`;
        }).join('')}
      `;
    }

    function selectResBlockQuick(blockCode) {
      const blockSel = document.getElementById('resFilterBlock');
      const roomSel = document.getElementById('resFilterRoom');
      if (blockSel) blockSel.value = blockCode;
      if (roomSel) roomSel.value = 'ALL';
      populateResBlockAndRoomDropdowns();
      renderAdminResidenceTable();
    }

    function onResFilterBlockChange() {
      const roomSel = document.getElementById('resFilterRoom');
      if (roomSel) roomSel.value = 'ALL';
      populateResBlockAndRoomDropdowns();
      renderAdminResidenceTable();
    }

    function renderAdminResidenceStats() {
      const items = STATE.adminResidenceItems || [];
      const total = items.length;
      const pendingApprove = items.filter(x => x.IsUpdated && x.ApprovalStatus !== 'DA_DUYET').length;
      const approved = items.filter(x => x.IsUpdated && x.ApprovalStatus === 'DA_DUYET').length;
      const unupdated = items.filter(x => !x.IsUpdated).length;
      const noOrExpired = items.filter(x => x.HasTempRes === 'CHUA_CO' || x.ExpiryState === 'HET_HAN' || x.ExpiryState === 'SAP_HET_HAN').length;

      const cards = [
        { label: 'Tổng sinh viên KTX', val: total, key: 'ALL', accent: 'text-slate-900', bar: 'bg-slate-800' },
        { label: 'Chờ Admin duyệt', val: pendingApprove, key: 'CHO_DUYET', accent: 'text-blue-700', bar: 'bg-blue-600' },
        { label: 'Đã duyệt (Vào Data SV)', val: approved, key: 'DA_DUYET', accent: 'text-emerald-700', bar: 'bg-emerald-500' },
        { label: 'Chưa cập nhật (Cần nhắc)', val: unupdated, key: 'CHUA_CAP_NHAT', accent: 'text-amber-700', bar: 'bg-amber-500' },
        { label: 'Chưa có / Sắp & Hết hạn', val: noOrExpired, key: 'CHUA_HOAC_HAN', accent: 'text-rose-700', bar: 'bg-rose-500' }
      ];
      const box = document.getElementById('resOverviewStats');
      if (!box) return;
      box.innerHTML = cards.map(c => `
        <button type="button" onclick="quickFilterResidenceOverview('${c.key}')"
          class="card-elevated p-4 relative overflow-hidden text-left hover:border-blue-400 transition">
          <div class="w-1 h-full absolute left-0 top-0 ${c.bar}"></div>
          <div class="text-xs font-semibold text-slate-500">${c.label}</div>
          <div class="text-2xl font-extrabold mt-1 ${c.accent}">${c.val}</div>
        </button>
      `).join('');
    }

    function quickFilterResidenceOverview(mode) {
      const fUpd = document.getElementById('resFilterUpdated');
      const fHas = document.getElementById('resFilterHasTemp');
      const fSearch = document.getElementById('resFilterSearch');
      if (!fUpd || !fHas) return;
      fUpd.value = 'ALL';
      fHas.value = 'ALL';
      if (mode === 'ALL') {
        const bSel = document.getElementById('resFilterBlock');
        if (bSel) bSel.value = 'ALL';
        document.getElementById('resFilterRoom').value = 'ALL';
        if (fSearch) fSearch.value = '';
        populateResBlockAndRoomDropdowns();
      } else if (mode === 'CHO_DUYET') {
        fUpd.value = 'CHO_DUYET';
      } else if (mode === 'DA_DUYET') {
        fUpd.value = 'DA_DUYET';
      } else if (mode === 'DA_CAP_NHAT') {
        fUpd.value = 'DA_CAP_NHAT';
      } else if (mode === 'CHUA_CAP_NHAT') {
        fUpd.value = 'CHUA_CAP_NHAT';
      } else if (mode === 'DA_CO') {
        fHas.value = 'DA_CO';
      } else if (mode === 'CHUA_CO') {
        fHas.value = 'CHUA_CO';
      } else if (mode === 'SAP_HOAC_HET_HAN' || mode === 'CHUA_HOAC_HAN') {
        fHas.value = mode === 'SAP_HOAC_HET_HAN' ? 'HET_HAN' : 'CHUA_CO';
      } else if (mode === 'LECH_PHONG') {
        fHas.value = 'LECH_PHONG';
      }
      renderAdminResidenceTable();
    }

    function getFilteredAdminResidenceItems() {
      const upd = document.getElementById('resFilterUpdated')?.value || 'ALL';
      const hasT = document.getElementById('resFilterHasTemp')?.value || 'ALL';
      const blk = document.getElementById('resFilterBlock')?.value || 'ALL';
      const room = document.getElementById('resFilterRoom')?.value || 'ALL';
      const q = (document.getElementById('resFilterSearch')?.value || '').trim().toLowerCase();

      return (STATE.adminResidenceItems || []).filter(it => {
        if (upd === 'CHO_DUYET' && !(it.IsUpdated && it.ApprovalStatus !== 'DA_DUYET')) return false;
        if (upd === 'DA_DUYET' && !(it.IsUpdated && it.ApprovalStatus === 'DA_DUYET')) return false;
        if (upd === 'DA_CAP_NHAT' && !it.IsUpdated) return false;
        if (upd === 'CHUA_CAP_NHAT' && it.IsUpdated) return false;

        if (hasT === 'DA_CO' && it.HasTempRes !== 'DA_CO') return false;
        if (hasT === 'CHUA_CO' && it.HasTempRes !== 'CHUA_CO') return false;
        if (hasT === 'CON_HAN' && it.ExpiryState !== 'CON_HAN') return false;
        if (hasT === 'SAP_HET_HAN' && it.ExpiryState !== 'SAP_HET_HAN') return false;
        if (hasT === 'HET_HAN' && it.ExpiryState !== 'HET_HAN' && it.ExpiryState !== 'SAP_HET_HAN') return false;
        if (hasT === 'LECH_PHONG' && !it.RoomMismatch) return false;
        if (hasT === 'THIEU_THUONG_TRU' && !(it.IsUpdated && !it.PermanentAddress)) return false;

        if (blk !== 'ALL') {
          const itemBlk = it.RoomBlock || extractClientRoomBlock(it.CurrentRoom || it.DetectedRoom);
          if (itemBlk !== blk) return false;
        }

        if (room !== 'ALL') {
          const rMatch = (it.CurrentRoom || '').toUpperCase() === room.toUpperCase() ||
                         (it.DetectedRoom || '').toUpperCase() === room.toUpperCase();
          if (!rMatch) return false;
        }

        if (q) {
          const hay = [
            it.FullName, it.Mssv, it.Cccd, it.Email, it.CurrentRoom, it.DetectedRoom, it.DetectedExpiry, it.PermanentAddress
          ].join(' ').toLowerCase();
          if (!hay.includes(q)) return false;
        }
        return true;
      });
    }

    function formatCompactDateTime(rawTs) {
      const s = String(rawTs || '').trim();
      if (!s) return '';
      // Rút gọn "12/12/2026 00:16:22" -> "12/12 00:16" để không chiếm chiều ngang bảng
      const m = s.match(/^(\d{1,2}\/\d{1,2})\/\d{4}\s+(\d{1,2}:\d{2})/);
      return m ? `${m[1]} ${m[2]}` : s;
    }

    function updateResFilterEmailButtonLabels(filteredList) {
      const allBoxes = Array.from(document.querySelectorAll('.res-stu-chk'));
      const checkedIds = allBoxes.filter(c => c.checked).map(c => c.value);
      const appLbl = document.getElementById('btnBatchApproveResLabel');
      const rstLbl = document.getElementById('btnBatchResetResLabel');
      const reqLbl = document.getElementById('btnSendReqByFilterLabel');
      const remLbl = document.getElementById('btnSendRemByFilterLabel');

      const barWrap = document.getElementById('resBulkCheckedBar');
      const barBadge = document.getElementById('resCheckedCountBadge');
      const barAppLbl = document.getElementById('btnBarApproveSelectedLbl');
      const barRstLbl = document.getElementById('btnBarResetSelectedLbl');
      const barClearBtn = document.getElementById('btnBarClearResSelection');
      const barChkAll = document.getElementById('chkResBarSelectAll');
      const tblChkAll = document.getElementById('chkAllResTable');

      const allChecked = allBoxes.length > 0 && checkedIds.length === allBoxes.length;
      if (barChkAll) barChkAll.checked = allChecked;
      if (tblChkAll) tblChkAll.checked = allChecked;

      // Tô sáng các dòng đang được tích chọn để nhìn rõ ngay lập tức
      allBoxes.forEach(chk => {
        const tr = chk.closest('tr');
        if (tr) tr.classList.toggle('bg-amber-50/70', chk.checked);
      });

      const blk = document.getElementById('resFilterBlock')?.value || 'ALL';
      const scopeTag = blk !== 'ALL' ? `D.${blk}` : 'lọc';

      if (checkedIds.length > 0) {
        const checkedSet = new Set(checkedIds);
        const updatedChecked = (STATE.adminResidenceItems || []).filter(x => checkedSet.has(x.StudentId) && x.IsUpdated).length;
        if (appLbl) appLbl.textContent = `Duyệt đã chọn (${updatedChecked || checkedIds.length})`;
        if (rstLbl) rstLbl.textContent = `Gỡ đã chọn (${checkedIds.length})`;
        if (reqLbl) reqLbl.textContent = `Mail ĐN (${checkedIds.length})`;
        if (remLbl) remLbl.textContent = `Mail nhắc (${checkedIds.length})`;

        if (barWrap) barWrap.className = 'flex flex-wrap items-center justify-between gap-2.5 p-3 rounded-xl bg-amber-50 border-2 border-amber-400 shadow-sm transition';
        if (barBadge) {
          barBadge.textContent = `Đã tích chọn: ${checkedIds.length} hồ sơ`;
          barBadge.className = 'px-2.5 py-1 rounded-full bg-amber-600 text-white font-extrabold';
        }
        if (barAppLbl) barAppLbl.textContent = `Duyệt đã chọn (${updatedChecked || checkedIds.length})`;
        if (barRstLbl) barRstLbl.textContent = `Gỡ hàng loạt đã chọn (${checkedIds.length})`;
        if (barClearBtn) barClearBtn.classList.remove('hidden');
      } else {
        const list = filteredList || [];
        const pendingInFilter = list.filter(x => x.IsUpdated && x.ApprovalStatus !== 'DA_DUYET');
        const updatedInFilter = list.filter(x => x.IsUpdated);
        const withEmail = list.filter(x => x.Email && x.Email.includes('@'));
        const unupdatedWithEmail = withEmail.filter(x => !x.IsUpdated);
        if (appLbl) appLbl.textContent = `Duyệt ${scopeTag} (${pendingInFilter.length})`;
        if (rstLbl) rstLbl.textContent = `Gỡ hàng loạt (${updatedInFilter.length})`;
        if (reqLbl) reqLbl.textContent = `Mail ĐN ${scopeTag} (${withEmail.length})`;
        if (remLbl) remLbl.textContent = `Mail nhắc ${scopeTag} (${unupdatedWithEmail.length})`;

        if (barWrap) barWrap.className = 'flex flex-wrap items-center justify-between gap-2.5 p-3 rounded-xl bg-slate-50 border border-slate-200/90 transition';
        if (barBadge) {
          barBadge.textContent = 'Đã tích chọn: 0 hồ sơ';
          barBadge.className = 'px-2.5 py-1 rounded-full bg-slate-200/80 text-slate-700 font-extrabold';
        }
        if (barAppLbl) barAppLbl.textContent = 'Duyệt hồ sơ đã tích chọn';
        if (barRstLbl) barRstLbl.textContent = 'Gỡ hàng loạt hồ sơ đã tích chọn';
        if (barClearBtn) barClearBtn.classList.add('hidden');
      }
    }

    function renderAdminResidenceTable() {
      const list = getFilteredAdminResidenceItems();
      const total = (STATE.adminResidenceItems || []).length;
      const cntBadge = document.getElementById('resFilteredCountBadge');
      if (cntBadge) cntBadge.textContent = `${list.length}/${total} SV`;
      const expLbl = document.getElementById('btnExportResExcelLabel');
      if (expLbl) expLbl.textContent = `Excel (${list.length})`;

      const chkAll = document.getElementById('chkAllResTable');
      if (chkAll) chkAll.checked = false;

      const tbody = document.getElementById('resOverviewTableBody');
      if (!tbody) return;
      const ovCntEl = document.getElementById('resSubTabOverviewCount');
      if (ovCntEl) ovCntEl.textContent = String(total);
      renderAdminTempRoomGroupedTab();

      if (list.length === 0) {
        tbody.innerHTML = `<tr><td colspan="9" class="p-10 text-center text-slate-400">Không có sinh viên nào khớp bộ lọc Tình hình tạm trú.</td></tr>`;
        updateResFilterEmailButtonLabels([]);
        return;
      }

      tbody.innerHTML = list.map(it => {
        const isApproved = it.IsUpdated && it.ApprovalStatus === 'DA_DUYET';
        const isPending = it.IsUpdated && it.ApprovalStatus !== 'DA_DUYET';
        const tsFull = isApproved ? (it.ApprovedAt || it.UpdatedAt) : it.UpdatedAt;
        const tsShort = formatCompactDateTime(tsFull);

        const updHtml = !it.IsUpdated
          ? `<span class="inline-block px-2 py-0.5 rounded-full text-[11px] font-bold bg-amber-50 text-amber-800 border border-amber-200 whitespace-nowrap">Chưa gửi</span>`
          : (isApproved
              ? `<span class="inline-block px-2 py-0.5 rounded-full text-[11px] font-bold bg-emerald-50 text-emerald-800 border border-emerald-200 whitespace-nowrap" title="Đã duyệt & đồng bộ sang Data Sinh viên">Đã duyệt</span>` +
                (tsShort ? `<div class="text-[10px] text-slate-400 mt-0.5 whitespace-nowrap" title="${esc(tsFull)}">${esc(tsShort)}</div>` : '')
              : `<span class="inline-block px-2 py-0.5 rounded-full text-[11px] font-bold bg-blue-50 text-blue-800 border border-blue-300 whitespace-nowrap" title="Đang chờ Admin duyệt">Chờ duyệt</span>` +
                (tsShort ? `<div class="text-[10px] text-slate-400 mt-0.5 whitespace-nowrap" title="Gửi lúc: ${esc(tsFull)}">${esc(tsShort)}</div>` : ''));

        const remindBadge = it.RemindCount > 0
          ? `<div class="text-[10px] text-indigo-700 font-semibold mt-0.5 whitespace-nowrap" title="Gửi mail gần nhất: ${esc(it.LastRemindAt)}">Mail: ${it.RemindCount}</div>`
          : '';

        const hasTempHtml = !it.IsUpdated
          ? `<span class="text-[11px] text-slate-400 italic whitespace-nowrap">-</span>`
          : (it.HasTempRes === 'DA_CO'
              ? `<span class="inline-block px-2 py-0.5 rounded-md text-[11px] font-bold bg-blue-50 text-blue-800 border border-blue-200 whitespace-nowrap">Đã có</span>` +
                (isApproved && it.DataSvTempStatus
                  ? `<div class="text-[10px] text-emerald-700 font-semibold mt-0.5 whitespace-nowrap" title="${esc(it.DataSvTempStatus)}">✓ Data SV</div>`
                  : (isPending ? `<div class="text-[10px] text-amber-700 font-semibold mt-0.5 whitespace-nowrap" title="Chưa đồng bộ Data SV (Đang chờ duyệt)">Chờ đồng bộ</div>` : ''))
              : `<span class="inline-block px-2 py-0.5 rounded-md text-[11px] font-bold bg-rose-50 text-rose-700 border border-rose-200 whitespace-nowrap">Chưa có</span>`);

        const detRoomHtml = it.HasTempRes === 'DA_CO'
          ? `<div class="font-mono font-extrabold text-blue-900 text-xs whitespace-nowrap">${esc(it.DetectedRoom || '-')}</div>` +
            (it.RoomMismatch ? `<span class="inline-block mt-0.5 px-1.5 py-0.5 rounded text-[10px] font-bold bg-rose-100 text-rose-800 whitespace-nowrap" title="Khác phòng KTX hiện tại (${esc(it.CurrentRoom)})">Lệch (${esc(it.CurrentRoom)})</span>` : '')
          : `<span class="text-slate-400">-</span>`;

        return `
          <tr class="hover:bg-slate-50/80 transition align-top ${isPending ? 'bg-blue-50/20' : ''}">
            <td class="px-2.5 py-2.5"><input type="checkbox" class="res-stu-chk w-4 h-4 accent-blue-600 rounded cursor-pointer" value="${esc(it.StudentId)}" onchange="updateResFilterEmailButtonLabels(getFilteredAdminResidenceItems())" /></td>
            <td class="px-2.5 py-2.5 max-w-[195px]">
              <div class="font-bold text-slate-900 text-[13px] leading-snug">${esc(it.FullName)}</div>
              <div class="text-[11px] font-mono text-slate-500 whitespace-nowrap">${esc(it.Mssv || '-')} • ${esc(it.Cccd)}</div>
              <div class="text-[10.5px] text-slate-500 truncate max-w-[185px]" title="${esc(it.Email || '')}">${esc(it.Email || 'Chưa có Email')}</div>
            </td>
            <td class="px-2 py-2.5 text-xs whitespace-nowrap">
              <button type="button" onclick="openResProofModal('${esc(it.StudentId)}', 'resModalCurrentRoom')"
                class="text-left group hover:bg-blue-50/80 px-1 py-0.5 -mx-1 rounded transition" title="Bấm để sửa Phòng KTX hiện tại">
                <div class="font-mono font-extrabold text-slate-800 group-hover:text-blue-700">${esc(it.CurrentRoom || '-')}</div>
                ${it.RoomBlock ? `<div class="text-[10px] text-blue-700 font-bold">Dãy ${esc(it.RoomBlock)}</div>` : ''}
              </button>
            </td>
            <td class="px-2 py-2.5 whitespace-nowrap">${updHtml}${remindBadge}</td>
            <td class="px-2 py-2.5 whitespace-nowrap">${hasTempHtml}</td>
            <td class="px-2 py-2.5 text-xs whitespace-nowrap">
              <button type="button" onclick="openResProofModal('${esc(it.StudentId)}', 'resModalRoom')"
                class="text-left group hover:bg-blue-50/80 px-1 py-0.5 -mx-1 rounded transition" title="Bấm để sửa Phòng tạm trú">
                ${detRoomHtml}
              </button>
            </td>
            <td class="px-2 py-2.5 text-xs whitespace-nowrap">${renderExpiryBadgeHtml(it.HasTempRes, it.DetectedExpiry)}</td>
            <td class="px-2.5 py-2.5 min-w-[260px] w-[32%]">
              <button type="button" onclick="openResProofModal('${esc(it.StudentId)}', 'resModalPermanentAddress')"
                class="text-left group hover:bg-blue-50/80 px-1.5 py-1 -mx-1.5 rounded-lg transition w-full" title="Bấm để sửa Địa chỉ thường trú">
                ${it.PermanentAddress
                  ? `<div class="text-slate-900 group-hover:text-blue-800 text-[12.5px] font-medium leading-snug whitespace-normal break-words">${esc(it.PermanentAddress)}</div>`
                  : (it.IsUpdated
                      ? `<span class="text-amber-700 text-xs italic underline decoration-dotted">Chưa rõ • Bấm nhập ĐC</span>`
                      : `<span class="text-slate-400 text-xs group-hover:text-blue-600">-</span>`)}
              </button>
            </td>
            <td class="px-2.5 py-2.5 text-right whitespace-nowrap">
              <div class="inline-flex items-center justify-end gap-1">
                ${isPending ? `<button type="button" onclick="approveOneResidenceReportUI('${esc(it.StudentId)}')" class="px-2 py-1 text-[11px] bg-emerald-600 hover:bg-emerald-700 text-white rounded-md font-bold shadow-sm" title="Duyệt & cập nhật sang bảng Data Sinh viên">Duyệt</button>` : ''}
                <button type="button" onclick="openResProofModal('${esc(it.StudentId)}')"
                  class="px-2 py-1 text-[11px] ${it.HasImage ? 'bg-blue-600 hover:bg-blue-700 text-white' : 'bg-slate-100 hover:bg-slate-200 text-slate-700'} rounded-md font-bold"
                  title="Xem ảnh minh chứng, sửa Phòng & Địa chỉ thường trú">
                  ${it.HasImage ? 'Ảnh/Sửa' : 'Sửa'}
                </button>
                ${it.IsUpdated ? `<button type="button" onclick="openResetResidenceModal('${esc(it.StudentId)}')" class="px-2 py-1 text-[11px] bg-amber-100 hover:bg-amber-200 text-amber-900 rounded-md font-bold" title="Gỡ làm lại & gửi mail đề nghị cập nhật lại">Gỡ</button>` : ''}
                <button type="button" onclick="sendResidenceEmailOneUI('${esc(it.StudentId)}', 'DE_NGHI')"
                  class="px-1.5 py-1 text-[11px] bg-indigo-50 hover:bg-indigo-100 text-indigo-800 border border-indigo-200 rounded-md font-bold"
                  title="Gửi Email đề nghị cập nhật Tình hình tạm trú">
                  ĐN
                </button>
                <button type="button" onclick="sendResidenceEmailOneUI('${esc(it.StudentId)}', 'NHAC_NHO')"
                  class="px-1.5 py-1 text-[11px] bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 rounded-md font-bold"
                  title="Gửi Email nhắc nhở cập nhật Tình hình tạm trú">
                  Nhắc
                </button>
              </div>
            </td>
          </tr>
        `;
      }).join('');

      updateResFilterEmailButtonLabels(list);
    }

    function toggleAllResCheckboxes(checked) {
      document.querySelectorAll('.res-stu-chk').forEach(c => { c.checked = Boolean(checked); });
      updateResFilterEmailButtonLabels(getFilteredAdminResidenceItems());
    }

    function selectAllUpdatedResCheckboxes() {
      const updatedSet = new Set((STATE.adminResidenceItems || []).filter(x => x.IsUpdated).map(x => x.StudentId));
      let count = 0;
      document.querySelectorAll('.res-stu-chk').forEach(c => {
        const shouldCheck = updatedSet.has(c.value);
        c.checked = shouldCheck;
        if (shouldCheck) count++;
      });
      updateResFilterEmailButtonLabels(getFilteredAdminResidenceItems());
      if (count === 0) {
        toast('Không có hồ sơ nào đã gửi cập nhật trong danh sách đang hiển thị.', 'warn');
      } else {
        toast(`Đã tích chọn ${count} hồ sơ đã gửi cập nhật. Bạn có thể bấm "Gỡ hàng loạt đã chọn" hoặc "Duyệt đã chọn"!`);
      }
    }

    function batchResetSelectedOnlyUI() {
      const checkedIds = Array.from(document.querySelectorAll('.res-stu-chk:checked')).map(c => c.value);
      if (checkedIds.length === 0) {
        toast('Vui lòng tích chọn ít nhất 1 hồ sơ ở ô vuông đầu dòng (hoặc bấm "Chọn nhanh tất cả hồ sơ đã gửi") để gỡ hàng loạt!', 'warn');
        return;
      }
      const chkSet = new Set(checkedIds);
      const selectedItems = (STATE.adminResidenceItems || []).filter(x => chkSet.has(x.StudentId));
      openResetResidenceModalForTargets(selectedItems, `${selectedItems.length} hồ sơ đã tích chọn`);
    }

    async function batchApproveSelectedOnlyUI() {
      const checkedIds = Array.from(document.querySelectorAll('.res-stu-chk:checked')).map(c => c.value);
      if (checkedIds.length === 0) {
        toast('Vui lòng tích chọn ít nhất 1 hồ sơ ở ô vuông đầu dòng để duyệt hàng loạt!', 'warn');
        return;
      }
      return batchApproveResidenceReportsUI();
    }

    async function populateResModalImageAndAi(studentId, itemObj) {
      const loadingEl = document.getElementById('resModalImageLoading');
      const imgEl = document.getElementById('resModalImageEl');
      const aiBox = document.getElementById('resModalAiBox');

      imgEl.classList.add('hidden');
      imgEl.src = '';
      loadingEl.classList.remove('hidden');

      if (itemObj && itemObj.AiRawText) {
        aiBox.classList.remove('hidden');
        document.getElementById('resModalAiRawText').textContent = itemObj.AiRawText;
        const srcMap = {
          NEURAL_OCR_AI: 'Hệ thống kiểm tra tự động',
          GEMINI_VISION_AI: 'Hệ thống kiểm tra hình ảnh',
          ADMIN_MANUAL: 'Quản trị viên cập nhật'
        };
        document.getElementById('resModalAiSource').textContent = srcMap[itemObj.AiSource] || 'Hệ thống tự động';
      } else {
        aiBox.classList.add('hidden');
      }

      if (!itemObj || !itemObj.HasImage) {
        loadingEl.textContent = 'Sinh viên chưa tải ảnh minh chứng tạm trú lên thư mục TinhHinh_TamTru.';
        return;
      }

      loadingEl.textContent = 'Đang tải ảnh bảo mật từ thư mục TinhHinh_TamTru...';
      try {
        const res = await runGAS('apiGetResidenceReportImage', STATE.token, studentId);
        if (res && res.ok && res.dataUrl) {
          imgEl.src = res.dataUrl;
          imgEl.classList.remove('hidden');
          loadingEl.classList.add('hidden');
        } else {
          loadingEl.textContent = (res && res.message) ? res.message : 'Không tải được ảnh minh chứng.';
        }
      } catch (err) {
        loadingEl.textContent = 'Lỗi tải ảnh: ' + err.message;
      }
    }

    async function openStudentOwnProofModal() {
      const s = STATE.studentProfile;
      const rep = STATE.studentResidenceReport;
      if (!s || !rep) return;
      document.getElementById('resModalStudentId').value = s.StudentId;
      document.getElementById('resModalSubHeader').textContent = `${s.FullName} (${s.Mssv || '-'}) • Phòng KTX: ${s.Room || '-'}`;
      document.getElementById('resModalEditSection').classList.add('hidden');
      document.getElementById('resModalSyncWrap').classList.add('hidden');
      document.getElementById('btnSaveResModal').classList.add('hidden');
      document.getElementById('btnResetResModal')?.classList.add('hidden');
      await populateResModalImageAndAi(s.StudentId, rep);
      openModal('resProofModal');
    }

    function syncResModalRoomToKtx() {
      const detVal = (document.getElementById('resModalRoom')?.value || '').trim().toUpperCase();
      const curInp = document.getElementById('resModalCurrentRoom');
      if (detVal && curInp) {
        curInp.value = detVal;
        toast('Đã gán Phòng KTX hiện tại = ' + detVal + ' (Bấm Lưu cập nhật để áp dụng).');
      }
    }

    async function openResProofModal(studentId, focusFieldId = '') {
      const it = (STATE.adminResidenceItems || []).find(x => x.StudentId === studentId);
      if (!it) return;
      document.getElementById('resModalStudentId').value = it.StudentId;
      document.getElementById('resModalSubHeader').textContent = `${it.FullName} (${it.Mssv || '-'}) • Phòng KTX hiện tại: ${it.CurrentRoom || '-'}`;
      document.getElementById('resModalEditSection').classList.remove('hidden');
      document.getElementById('resModalSyncWrap').classList.remove('hidden');
      document.getElementById('btnSaveResModal').classList.remove('hidden');
      document.getElementById('btnResetResModal')?.classList.toggle('hidden', !it.IsUpdated);

      document.getElementById('resModalHasTemp').value = it.HasTempRes === 'CHUA_CO' ? 'CHUA_CO' : 'DA_CO';
      const curRoomEl = document.getElementById('resModalCurrentRoom');
      if (curRoomEl) curRoomEl.value = it.CurrentRoom || '';
      document.getElementById('resModalRoom').value = it.DetectedRoom || '';
      document.getElementById('resModalExpiry').value = it.DetectedExpiry || '';
      document.getElementById('resModalPermanentAddress').value = cleanPermanentAddressResult_(it.PermanentAddress || '');
      document.getElementById('resModalSyncStu').checked = true;

      openModal('resProofModal');
      if (focusFieldId) {
        setTimeout(() => {
          const el = document.getElementById(focusFieldId);
          if (el) { el.focus(); if (el.select) el.select(); }
        }, 60);
      }
      populateResModalImageAndAi(it.StudentId, it);
    }

    async function saveAdminResidenceEdit() {
      const studentId = document.getElementById('resModalStudentId').value;
      const hasTempRes = document.getElementById('resModalHasTemp').value;
      const currentRoom = (document.getElementById('resModalCurrentRoom')?.value || '').trim().toUpperCase().replace(/^PHÒNG\s+/i, '');
      const detectedRoom = document.getElementById('resModalRoom').value.trim().toUpperCase().replace(/^PHÒNG\s+/i, '');
      const detectedExpiry = document.getElementById('resModalExpiry').value.trim();
      const permanentAddress = cleanPermanentAddressResult_(document.getElementById('resModalPermanentAddress').value);
      const syncToStudent = document.getElementById('resModalSyncStu').checked;

      const it = (STATE.adminResidenceItems || []).find(x => x.StudentId === studentId);
      const stu = (STATE.students || []).find(s => s.StudentId === studentId);
      const prevItSnap = it ? Object.assign({}, it) : null;
      const prevStuSnap = stu ? Object.assign({}, stu) : null;
      const nowStr = new Date().toLocaleString('vi-VN');

      if (it) {
        const nextCurRoom = currentRoom || it.CurrentRoom;
        it.IsUpdated = true;
        it.CurrentRoom = nextCurRoom;
        it.HasTempRes = hasTempRes;
        it.DetectedRoom = detectedRoom;
        it.DetectedExpiry = detectedExpiry;
        it.PermanentAddress = cleanPermanentAddressResult_(permanentAddress);
        it.RoomBlock = extractClientRoomBlock(nextCurRoom || detectedRoom);
        it.ExpiryState = computeClientExpiryState(hasTempRes, detectedExpiry);
        it.RoomMismatch = Boolean(hasTempRes === 'DA_CO' && detectedRoom && nextCurRoom && detectedRoom.toUpperCase() !== nextCurRoom.toUpperCase());
        it.UpdatedAt = nowStr;
        if (syncToStudent) {
          it.ApprovalStatus = 'DA_DUYET';
          it.ApprovedAt = nowStr;
          it.DataSvTempStatus = (hasTempRes === 'DA_CO' && it.ExpiryState !== 'HET_HAN') ? 'Đăng ký tạm trú thành công trước đó' : '';
          it.DataSvTempExpiry = hasTempRes === 'DA_CO' ? detectedExpiry : '';
        } else if (!it.ApprovalStatus) {
          it.ApprovalStatus = 'CHO_DUYET';
        }
        if (stu) {
          stu.Room = nextCurRoom;
          if (syncToStudent) {
            stu.TempResStatus = it.DataSvTempStatus;
            stu.TempResExpiry = it.DataSvTempExpiry;
          }
        }
        if (nextCurRoom && !(STATE.roomList || []).some(r => r.RoomCode === nextCurRoom)) {
          STATE.roomList.push({ RoomCode: nextCurRoom, Area: 'Dãy ' + extractClientRoomBlock(nextCurRoom), Note: '' });
          populateAllRoomDropdowns();
        }
      }

      closeModal('resProofModal');
      populateResBlockAndRoomDropdowns();
      renderAdminResidenceStats();
      renderAdminResidenceTable();

      enqueueBgTask({
        label: `Lưu tạm trú ${it ? it.FullName : studentId}`,
        optimisticToast: `Đã lưu cập nhật${syncToStudent ? ' & phê duyệt' : ''} — đang đồng bộ ngầm.`,
        fn: () => runGAS('apiAdminUpdateResidenceReport', STATE.token, {
          studentId, currentRoom, hasTempRes, detectedRoom, detectedExpiry, permanentAddress, syncToStudent
        }),
        onError: () => {
          if (it && prevItSnap) Object.assign(it, prevItSnap);
          if (stu && prevStuSnap) Object.assign(stu, prevStuSnap);
          populateResBlockAndRoomDropdowns();
          renderAdminResidenceStats();
          renderAdminResidenceTable();
        }
      });
    }

    // ----------------- ADMIN DUYỆT LẺ & TÍCH CHỌN DUYỆT HÀNG LOẠT SANG DATA SINH VIÊN -----------------
    function applyApprovedResidenceItemsToRam(updatedItems, fallbackApprovedAt) {
      const updMap = {};
      (updatedItems || []).forEach(u => { updMap[u.StudentId] = u; });
      const stamp = fallbackApprovedAt || new Date().toLocaleString('vi-VN');

      (STATE.adminResidenceItems || []).forEach(it => {
        const u = updMap[it.StudentId];
        if (!u) return;
        it.ApprovalStatus = 'DA_DUYET';
        it.ApprovedAt = u.ApprovedAt || stamp;
        it.DataSvTempStatus = u.DataSvTempStatus || '';
        it.DataSvTempExpiry = u.DataSvTempExpiry || '';

        const stu = (STATE.students || []).find(s => s.StudentId === it.StudentId);
        if (stu) {
          stu.TempResStatus = it.DataSvTempStatus;
          stu.TempResExpiry = it.DataSvTempExpiry;
        }
      });
    }

    async function approveOneResidenceReportUI(studentId) {
      const it = (STATE.adminResidenceItems || []).find(x => x.StudentId === studentId);
      if (!it || !it.IsUpdated) {
        toast('Sinh viên này chưa gửi thông tin Tình hình tạm trú.', 'warn');
        return;
      }
      const prevItSnap = Object.assign({}, it);
      const stu = (STATE.students || []).find(s => s.StudentId === studentId);
      const prevStuSnap = stu ? Object.assign({}, stu) : null;
      const nowStr = new Date().toLocaleString('vi-VN');
      applyApprovedResidenceItemsToRam([{
        StudentId: studentId,
        ApprovalStatus: 'DA_DUYET',
        ApprovedAt: nowStr,
        DataSvTempStatus: (it.HasTempRes === 'DA_CO' && it.ExpiryState !== 'HET_HAN') ? 'Đăng ký tạm trú thành công trước đó' : '',
        DataSvTempExpiry: it.HasTempRes === 'DA_CO' ? (it.DetectedExpiry || '') : ''
      }], nowStr);
      renderAdminResidenceStats();
      renderAdminResidenceTable();

      enqueueBgTask({
        label: `Duyệt tạm trú ${it.FullName}`,
        optimisticToast: `Đã duyệt ${it.FullName} — đang đồng bộ ngầm sang Data Sinh viên.`,
        fn: () => runGAS('apiAdminApproveResidenceReports', STATE.token, { studentIds: [studentId] }),
        onError: () => {
          Object.assign(it, prevItSnap);
          if (stu && prevStuSnap) Object.assign(stu, prevStuSnap);
          renderAdminResidenceStats();
          renderAdminResidenceTable();
        }
      });
    }

    async function batchApproveResidenceReportsUI() {
      const checkedIds = Array.from(document.querySelectorAll('.res-stu-chk:checked')).map(c => c.value);
      let targetItems = [];
      let scopeText = '';

      if (checkedIds.length > 0) {
        const chkSet = new Set(checkedIds);
        const allChecked = (STATE.adminResidenceItems || []).filter(x => chkSet.has(x.StudentId));
        targetItems = allChecked.filter(x => x.IsUpdated);
        if (targetItems.length === 0) {
          toast('Các sinh viên bạn tích chọn đều chưa gửi thông tin Tình hình tạm trú nên chưa thể duyệt.', 'warn');
          return;
        }
        const skippedCnt = allChecked.length - targetItems.length;
        scopeText = `${targetItems.length} hồ sơ đã tích chọn` + (skippedCnt > 0 ? ` (tự động bỏ qua ${skippedCnt} SV chưa gửi)` : '');
      } else {
        const filteredPending = getFilteredAdminResidenceItems().filter(x => x.IsUpdated && x.ApprovalStatus !== 'DA_DUYET');
        if (filteredPending.length === 0) {
          toast('Không có hồ sơ nào đang ở trạng thái "Chờ Admin duyệt" trong danh sách lọc hiện tại. Hãy tích chọn sinh viên hoặc lọc mục Chờ Admin duyệt.', 'warn');
          return;
        }
        targetItems = filteredPending;
        const blk = document.getElementById('resFilterBlock')?.value || 'ALL';
        const rm = document.getElementById('resFilterRoom')?.value || 'ALL';
        const areaTxt = rm !== 'ALL' ? `Phòng ${rm}` : (blk !== 'ALL' ? `Dãy ${blk}` : 'danh sách đang lọc');
        scopeText = `${targetItems.length} hồ sơ đang Chờ Admin duyệt thuộc ${areaTxt}`;
      }

      const ok = await uiConfirm(
        `Xác nhận PHÊ DUYỆT HÀNG LOẠT ${scopeText}?

Sau khi duyệt, hệ thống sẽ đồng bộ kết quả sang bảng Data Sinh viên (không gửi Email khi duyệt nhằm tiết kiệm hạn mức mail hàng ngày).`,
        'Phê duyệt & Đồng bộ Data Sinh viên',
        `Duyệt ${targetItems.length} hồ sơ`
      );
      if (!ok) return;

      const targetIds = targetItems.map(x => x.StudentId);
      const prevItSnaps = targetItems.map(x => ({ ref: x, snap: Object.assign({}, x) }));
      const prevStuSnaps = targetIds.map(sid => {
        const s = (STATE.students || []).find(st => st.StudentId === sid);
        return s ? { ref: s, snap: Object.assign({}, s) } : null;
      }).filter(Boolean);
      const nowStr = new Date().toLocaleString('vi-VN');
      applyApprovedResidenceItemsToRam(targetItems.map(x => ({
        StudentId: x.StudentId,
        ApprovalStatus: 'DA_DUYET',
        ApprovedAt: nowStr,
        DataSvTempStatus: (x.HasTempRes === 'DA_CO' && x.ExpiryState !== 'HET_HAN') ? 'Đăng ký tạm trú thành công trước đó' : '',
        DataSvTempExpiry: x.HasTempRes === 'DA_CO' ? (x.DetectedExpiry || '') : ''
      })), nowStr);
      renderAdminResidenceStats();
      renderAdminResidenceTable();

      enqueueBgTask({
        label: `Duyệt hàng loạt ${targetItems.length} hồ sơ`,
        optimisticToast: `Đã duyệt ${targetItems.length} hồ sơ — đang đồng bộ ngầm sang Data Sinh viên.`,
        fn: () => runGAS('apiAdminApproveResidenceReports', STATE.token, { studentIds: targetIds }),
        onSuccess: (res) => {
          if (res && typeof res.remainingQuota === 'number') {
            STATE.remainingMailQuota = res.remainingQuota;
            updateAdminResidenceHeaderBadges();
          }
        },
        onError: () => {
          prevItSnaps.forEach(p => Object.assign(p.ref, p.snap));
          prevStuSnaps.forEach(p => Object.assign(p.ref, p.snap));
          renderAdminResidenceStats();
          renderAdminResidenceTable();
        }
      });
    }

    // ----------------- ADMIN GỠ LÀM LẠI (LẺ / TÍCH CHỌN HÀNG LOẠT) & GỬI MAIL ĐỀ NGHỊ CẬP NHẬT LẠI -----------------
    STATE.pendingResetStudentIds = [];

    function openResetResidenceModalForTargets(targetItems, scopeHeading = '') {
      if (!Array.isArray(targetItems) || targetItems.length === 0) return;
      STATE.pendingResetStudentIds = targetItems.map(x => x.StudentId);
      document.getElementById('resResetStudentId').value = STATE.pendingResetStudentIds[0] || '';

      const titleEl = document.getElementById('resResetModalTitle');
      const sumEl = document.getElementById('resResetStudentSummary');
      const withMail = targetItems.filter(x => x.Email && x.Email.includes('@'));
      const updatedCnt = targetItems.filter(x => x.IsUpdated).length;

      if (targetItems.length === 1) {
        const it = targetItems[0];
        if (titleEl) titleEl.textContent = 'Gỡ hồ sơ & Gửi mail đề nghị cập nhật lại';
        if (sumEl) {
          sumEl.innerHTML =
            `<b>Sinh viên:</b> ${esc(it.FullName)} (${esc(it.Mssv || '-')}) — <b>Phòng:</b> ${esc(it.CurrentRoom || '-')}<br/>` +
            `<b>Email nhận đề nghị cập nhật lại:</b> ${it.Email ? `<span class="font-mono text-blue-900">${esc(it.Email)}</span>` : '<span class="text-rose-700 font-bold">Chưa có Email</span>'}`;
        }
      } else {
        if (titleEl) titleEl.textContent = `Gỡ làm lại hàng loạt (${targetItems.length} sinh viên)`;
        const previewNames = targetItems.slice(0, 5)
          .map(x => `${esc(x.FullName)} (${esc(x.CurrentRoom || '-')})`)
          .join(', ');
        const moreTxt = targetItems.length > 5 ? ` và <b>${targetItems.length - 5}</b> sinh viên khác` : '';
        const quotaTxt = STATE.remainingMailQuota !== null && STATE.remainingMailQuota !== undefined
          ? ` • Hạn mức mail còn lại hôm nay: <b>${STATE.remainingMailQuota}</b>`
          : '';
        if (sumEl) {
          sumEl.innerHTML =
            `<div><b>Phạm vi gỡ làm lại:</b> <span class="text-blue-950 font-extrabold">${esc(scopeHeading || (targetItems.length + ' sinh viên đã chọn'))}</span> (${updatedCnt} hồ sơ đã gửi sẽ được gỡ về Chưa cập nhật)</div>` +
            `<div class="mt-1"><b>Danh sách:</b> ${previewNames}${moreTxt}</div>` +
            `<div class="mt-1"><b>Gửi Email đề nghị cập nhật lại:</b> <span class="text-emerald-800 font-bold">${withMail.length}/${targetItems.length} SV có Email</span>${quotaTxt}</div>`;
        }
      }

      document.getElementById('resResetReasonInput').value = '';
      document.getElementById('resResetSendMailChk').checked = withMail.length > 0;
      openModal('resResetModal');
    }

    function openResetResidenceModal(studentId) {
      const it = (STATE.adminResidenceItems || []).find(x => x.StudentId === studentId);
      if (!it) return;
      openResetResidenceModalForTargets([it]);
    }

    function openBatchResetResidenceModalUI() {
      const checkedIds = Array.from(document.querySelectorAll('.res-stu-chk:checked')).map(c => c.value);
      if (checkedIds.length > 0) {
        const chkSet = new Set(checkedIds);
        const selectedItems = (STATE.adminResidenceItems || []).filter(x => chkSet.has(x.StudentId));
        if (selectedItems.length === 0) {
          toast('Không tìm thấy sinh viên nào trong danh sách đã tích chọn.', 'warn');
          return;
        }
        openResetResidenceModalForTargets(selectedItems, `${selectedItems.length} sinh viên đã tích chọn`);
        return;
      }

      // Khi chưa tích chọn ô nào -> Gỡ hàng loạt các hồ sơ ĐÃ CẬP NHẬT nằm trong danh sách đang lọc (VD: lọc Lệch phòng, Thiếu ĐC, hoặc Dãy A...)
      const filteredUpdated = getFilteredAdminResidenceItems().filter(x => x.IsUpdated);
      if (filteredUpdated.length === 0) {
        toast('Không có hồ sơ nào đã cập nhật trong bộ lọc hiện tại để gỡ làm lại. Hãy tích chọn sinh viên ở cột đầu tiên hoặc điều chỉnh bộ lọc.', 'warn');
        return;
      }
      const blk = document.getElementById('resFilterBlock')?.value || 'ALL';
      const rm = document.getElementById('resFilterRoom')?.value || 'ALL';
      const areaTxt = rm !== 'ALL' ? `Phòng ${rm}` : (blk !== 'ALL' ? `Dãy ${blk}` : 'danh sách đang lọc');
      openResetResidenceModalForTargets(filteredUpdated, `${filteredUpdated.length} sinh viên đã cập nhật thuộc ${areaTxt}`);
    }

    function openResetResidenceModalFromDetail() {
      const sid = document.getElementById('resModalStudentId').value;
      closeModal('resProofModal');
      if (sid) openResetResidenceModal(sid);
    }

    function setResResetPreset(txt) {
      document.getElementById('resResetReasonInput').value = txt;
    }

    async function confirmResetResidenceReport() {
      const targetIds = (Array.isArray(STATE.pendingResetStudentIds) && STATE.pendingResetStudentIds.length > 0)
        ? [...STATE.pendingResetStudentIds]
        : [document.getElementById('resResetStudentId').value].filter(Boolean);
      if (targetIds.length === 0) return;

      const reason = document.getElementById('resResetReasonInput').value.trim();
      const sendEmail = document.getElementById('resResetSendMailChk').checked;
      try {
        showLoading(
          targetIds.length > 1
            ? `Hệ thống đang gỡ làm lại hàng loạt ${targetIds.length} hồ sơ${sendEmail ? ' & gửi mail đề nghị cập nhật lại' : ''}...`
            : `Hệ thống đang gỡ hồ sơ${sendEmail ? ' & gửi mail đề nghị cập nhật lại' : ''}...`
        );
        const res = await runGAS('apiAdminResetResidenceReport', STATE.token, {
          studentIds: targetIds,
          reason,
          sendEmail
        });

        const resetSet = new Set(Array.isArray(res.resetStudentIds) ? res.resetStudentIds : targetIds);
        const mailedSet = new Set(
          Array.isArray(res.mailSentStudentIds)
            ? res.mailSentStudentIds
            : (sendEmail && res.mailSent > 0 ? targetIds : [])
        );
        const nowTxt = res.lastRemindAt || new Date().toLocaleString('vi-VN');

        (STATE.adminResidenceItems || []).forEach(it => {
          if (!resetSet.has(it.StudentId)) return;
          it.IsUpdated = false;
          it.HasTempRes = '';
          it.DetectedRoom = '';
          it.DetectedExpiry = '';
          it.PermanentAddress = '';
          it.ExpiryState = '';
          it.RoomMismatch = false;
          it.HasImage = false;
          it.AiRawText = '';
          it.UpdatedAt = '';
          it.ApprovalStatus = '';
          it.ApprovedAt = '';
          if (mailedSet.has(it.StudentId) && it.Email && it.Email.includes('@')) {
            it.RemindCount = Number(it.RemindCount || 0) + 1;
            it.LastRemindAt = nowTxt;
          }
          if (it.DataSvTempStatus === 'Đăng ký tạm trú thành công trước đó' || it.DataSvTempStatus === 'Đăng ký tạm trú thành công') {
            it.DataSvTempStatus = '';
            it.DataSvTempExpiry = '';
          }
        });

        (STATE.students || []).forEach(stu => {
          if (!resetSet.has(stu.StudentId)) return;
          if (stu.TempResStatus === 'Đăng ký tạm trú thành công trước đó' || stu.TempResStatus === 'Đăng ký tạm trú thành công') {
            stu.TempResStatus = '';
            stu.TempResExpiry = '';
          }
        });

        if (typeof res.remainingQuota === 'number') {
          STATE.remainingMailQuota = res.remainingQuota;
        } else if (typeof STATE.remainingMailQuota === 'number' && res.mailSent > 0) {
          STATE.remainingMailQuota = Math.max(0, STATE.remainingMailQuota - Number(res.mailSent));
        }

        STATE.pendingResetStudentIds = [];
        closeModal('resResetModal');
        updateAdminResidenceHeaderBadges();
        renderAdminResidenceStats();
        renderAdminResidenceTable();
        toast(res.message);
      } catch (err) {
        toast(err.message, 'error');
      } finally {
        hideLoading();
      }
    }

    // ----------------- GỬI EMAIL THEO CÁ NHÂN / TÍCH CHỌN / DANH SÁCH LỌC THEO DÃY -----------------
    async function sendResidenceEmailOneUI(studentId, mode) {
      const it = (STATE.adminResidenceItems || []).find(x => x.StudentId === studentId);
      if (!it) return;
      if (!it.Email || !it.Email.includes('@')) {
        toast('Sinh viên ' + it.FullName + ' chưa có địa chỉ Email hợp lệ.', 'warn');
        return;
      }
      const label = mode === 'NHAC_NHO' ? 'NHẮC CẬP NHẬT' : 'ĐỀ NGHỊ CẬP NHẬT';
      const note = await uiPrompt(
        `Gửi email ${label} Tình hình tạm trú tới ${it.FullName} (${it.Email}).\nLiên kết trong mail trỏ về https://tamtru.ktxhcmue.com.\nNhập ghi chú kèm theo (nếu có):`,
        '',
        `Gửi mail ${label.toLowerCase()}`,
        'Lời nhắn tùy chọn...'
      );
      if (note === null) return;
      try {
        showLoading(`Đang gửi email ${label.toLowerCase()} tới ${it.Email}...`);
        const res = await runGAS('apiSendResidenceUpdateEmails', STATE.token, {
          studentIds: [studentId],
          mode,
          customNote: note
        });
        it.RemindCount = Number(it.RemindCount || 0) + 1;
        it.LastRemindAt = new Date().toLocaleString('vi-VN');
        if (typeof STATE.remainingMailQuota === 'number' && STATE.remainingMailQuota > 0) STATE.remainingMailQuota--;
        updateAdminResidenceHeaderBadges();
        renderAdminResidenceTable();
        toast(res.message);
      } catch (err) {
        toast(err.message, 'error');
      } finally {
        hideLoading();
      }
    }

    async function sendResidenceEmailsByFilterUI(mode) {
      const checkedIds = Array.from(document.querySelectorAll('.res-stu-chk:checked')).map(c => c.value);
      let targetIds = [];
      let scopeDesc = '';

      if (checkedIds.length > 0) {
        targetIds = checkedIds;
        scopeDesc = `${checkedIds.length} sinh viên đã tích chọn`;
      } else {
        const filtered = getFilteredAdminResidenceItems().filter(x => x.Email && x.Email.includes('@'));
        const candidates = mode === 'NHAC_NHO'
          ? filtered.filter(x => !x.IsUpdated)
          : filtered;
        if (candidates.length === 0) {
          toast(mode === 'NHAC_NHO'
            ? 'Không có sinh viên nào "Chưa cập nhật" (có Email) trong bộ lọc hiện tại.'
            : 'Không có sinh viên nào (có Email) trong bộ lọc hiện tại.', 'warn');
          return;
        }
        targetIds = candidates.map(x => x.StudentId);
        const blk = document.getElementById('resFilterBlock')?.value || 'ALL';
        const rm = document.getElementById('resFilterRoom')?.value || 'ALL';
        const areaTxt = rm !== 'ALL' ? `Phòng ${rm}` : (blk !== 'ALL' ? `Dãy ${blk}` : 'danh sách đang lọc');
        scopeDesc = `${targetIds.length} sinh viên thuộc ${areaTxt}`;
      }

      const label = mode === 'NHAC_NHO' ? 'NHẮC CẬP NHẬT' : 'ĐỀ NGHỊ CẬP NHẬT';
      const quotaNote = STATE.remainingMailQuota !== null
        ? `\n(Hạn mức gửi mail còn lại hôm nay: ${STATE.remainingMailQuota} lượt)`
        : '';
      const note = await uiPrompt(
        `Hệ thống sẽ gửi Email ${label} Tình hình tạm trú tới ${scopeDesc}.${quotaNote}\nMẹo: Chọn lọc theo từng Dãy (Dãy A, B, C...) để gửi từng đợt gọn nhẹ.\nNhập lời nhắn thêm (tùy chọn):`,
        '',
        `Gửi Email ${label.toLowerCase()} (${targetIds.length} SV)`,
        'Lời nhắn tùy chọn...'
      );
      if (note === null) return;

      try {
        showLoading(`Đang gửi email ${label.toLowerCase()} tới ${targetIds.length} sinh viên...`);
        const res = await runGAS('apiSendResidenceUpdateEmails', STATE.token, {
          studentIds: targetIds,
          mode,
          customNote: note
        });
        const sentSet = new Set(targetIds);
        const nowStr = new Date().toLocaleString('vi-VN');
        (STATE.adminResidenceItems || []).forEach(it => {
          if (sentSet.has(it.StudentId) && it.Email && it.Email.includes('@')) {
            it.RemindCount = Number(it.RemindCount || 0) + 1;
            it.LastRemindAt = nowStr;
          }
        });
        const actualSent = Number(res.sentCount || res.sent || targetIds.length);
        if (typeof STATE.remainingMailQuota === 'number') {
          STATE.remainingMailQuota = Math.max(0, STATE.remainingMailQuota - actualSent);
        }
        updateAdminResidenceHeaderBadges();
        renderAdminResidenceTable();
        toast(res.message);
      } catch (err) {
        toast(err.message, 'error');
      } finally {
        hideLoading();
      }
    }

    async function sendResidenceEmailsBulkUI(mode) {
      return sendResidenceEmailsByFilterUI(mode);
    }

    async function sendResidenceEmailsToFilteredUnupdatedUI() {
      return sendResidenceEmailsByFilterUI('NHAC_NHO');
    }


    // ----------------- SUB-TAB "PHÒNG TẠM TRÚ" (GOM NHÓM CÙNG PHÒNG TẠM TRÚ & LỌC PHÒNG TẠM TRÚ) -----------------
    STATE.activeResidenceSubTab = 'OVERVIEW';

    function normalizeTempRoomCode(raw) {
      let s = String(raw || '').trim().toUpperCase();
      if (!s) return '';
      s = s.replace(/^PH[ÒO]NG\s+/i, '').replace(/\s+/g, '');
      return s;
    }

    function switchResidenceSubTab(subTab) {
      const mode = subTab === 'TEMP_ROOMS' ? 'TEMP_ROOMS' : 'OVERVIEW';
      STATE.activeResidenceSubTab = mode;
      const pOverview = document.getElementById('resSubPanelOverview');
      const pRooms = document.getElementById('resSubPanelTempRooms');
      const bOverview = document.getElementById('btnResSubTabOverview');
      const bRooms = document.getElementById('btnResSubTabTempRooms');

      if (pOverview) pOverview.classList.toggle('hidden', mode !== 'OVERVIEW');
      if (pRooms) pRooms.classList.toggle('hidden', mode !== 'TEMP_ROOMS');

      if (bOverview) {
        bOverview.className = mode === 'OVERVIEW'
          ? 'px-4 py-2 rounded-xl text-xs sm:text-sm font-extrabold bg-white text-blue-900 shadow-sm transition flex items-center gap-2'
          : 'px-4 py-2 rounded-xl text-xs sm:text-sm font-bold text-slate-600 hover:text-slate-900 transition flex items-center gap-2';
      }
      if (bRooms) {
        bRooms.className = mode === 'TEMP_ROOMS'
          ? 'px-4 py-2 rounded-xl text-xs sm:text-sm font-extrabold bg-white text-indigo-900 shadow-sm transition flex items-center gap-2'
          : 'px-4 py-2 rounded-xl text-xs sm:text-sm font-bold text-slate-600 hover:text-slate-900 transition flex items-center gap-2';
      }
      if (mode === 'TEMP_ROOMS') {
        renderAdminTempRoomGroupedTab();
      }
      refreshIcons();
    }

    function getAllStudentsWithUpdatedTempRoom() {
      return (STATE.adminResidenceItems || []).filter(it => {
        if (!it.IsUpdated) return false;
        const tRoom = normalizeTempRoomCode(it.DetectedRoom);
        return Boolean(tRoom && (it.HasTempRes === 'DA_CO' || tRoom.length >= 2));
      });
    }

    function buildTempRoomGroupsMap(items) {
      const map = new Map();
      items.forEach(it => {
        const code = normalizeTempRoomCode(it.DetectedRoom);
        if (!code) return;
        if (!map.has(code)) {
          map.set(code, {
            roomCode: code,
            block: extractClientRoomBlock(code),
            students: []
          });
        }
        map.get(code).students.push(it);
      });

      const groups = Array.from(map.values()).sort((a, b) =>
        a.roomCode.localeCompare(b.roomCode, 'vi', { numeric: true, sensitivity: 'base' })
      );
      groups.forEach(g => {
        g.students.sort((a, b) => {
          const aApp = a.ApprovalStatus === 'DA_DUYET' ? 0 : 1;
          const bApp = b.ApprovalStatus === 'DA_DUYET' ? 0 : 1;
          if (aApp !== bApp) return aApp - bApp;
          return String(a.FullName || '').localeCompare(String(b.FullName || ''), 'vi');
        });
      });
      return groups;
    }

    function populateTempRoomFilterDropdowns(allGroups, totalStudentsWithRoom) {
      const blkSel = document.getElementById('resTempRoomBlockFilter');
      const rmSel = document.getElementById('resTempRoomSelectFilter');
      const tabBadge = document.getElementById('resSubTabTempRoomsCount');
      if (tabBadge) {
        tabBadge.textContent = `${allGroups.length} phòng • ${totalStudentsWithRoom} SV`;
      }
      if (!blkSel || !rmSel) return { activeBlock: 'ALL', activeRoom: 'ALL' };

      const prevBlk = blkSel.value || 'ALL';
      const prevRm = rmSel.value || 'ALL';

      const blockStats = {};
      allGroups.forEach(g => {
        const b = g.block || 'KHÁC';
        if (!blockStats[b]) blockStats[b] = { rooms: 0, students: 0 };
        blockStats[b].rooms += 1;
        blockStats[b].students += g.students.length;
      });
      const blocks = Object.keys(blockStats).sort((a, b) => a.localeCompare(b, 'vi'));

      blkSel.innerHTML = `<option value="ALL">Tất cả dãy (${allGroups.length} phòng • ${totalStudentsWithRoom} SV)</option>` +
        blocks.map(b => `<option value="${esc(b)}">Dãy ${esc(b)} (${blockStats[b].rooms} phòng • ${blockStats[b].students} SV)</option>`).join('');
      const activeBlock = blocks.includes(prevBlk) ? prevBlk : 'ALL';
      blkSel.value = activeBlock;

      const roomsInBlock = allGroups.filter(g => activeBlock === 'ALL' || (g.block || 'KHÁC') === activeBlock);
      const stuInBlock = roomsInBlock.reduce((acc, g) => acc + g.students.length, 0);

      rmSel.innerHTML = `<option value="ALL">${activeBlock === 'ALL'
        ? `Tất cả phòng tạm trú (${roomsInBlock.length} phòng • ${stuInBlock} SV)`
        : `Tất cả phòng tạm trú Dãy ${esc(activeBlock)} (${roomsInBlock.length} phòng)`}</option>` +
        roomsInBlock.map(g => `<option value="${esc(g.roomCode)}">Phòng tạm trú ${esc(g.roomCode)} (${g.students.length} SV)</option>`).join('');
      const activeRoom = roomsInBlock.some(g => g.roomCode === prevRm) ? prevRm : 'ALL';
      rmSel.value = activeRoom;

      renderTempRoomQuickChips(roomsInBlock, activeRoom, stuInBlock);
      return { activeBlock, activeRoom };
    }

    function renderTempRoomQuickChips(roomsInBlock, activeRoom, stuInBlock) {
      const bar = document.getElementById('resTempRoomChipsBar');
      if (!bar) return;
      if (roomsInBlock.length === 0) {
        bar.innerHTML = `<span class="text-slate-400 italic">Chưa có phòng tạm trú nào được cập nhật.</span>`;
        return;
      }
      const allCls = activeRoom === 'ALL'
        ? 'px-3 py-1.5 rounded-xl bg-indigo-700 text-white font-extrabold shadow-sm transition'
        : 'px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold transition';

      const maxChips = 45;
      const visibleRooms = roomsInBlock.slice(0, maxChips);
      const extraCnt = roomsInBlock.length - visibleRooms.length;

      bar.innerHTML = `
        <span class="text-slate-500 font-bold mr-1">Chọn nhanh Phòng tạm trú:</span>
        <button type="button" onclick="selectTempRoomQuickChip('ALL')" class="${allCls}">Tất cả (${roomsInBlock.length} phòng • ${stuInBlock} SV)</button>
        ${visibleRooms.map(g => {
          const isAct = activeRoom === g.roomCode;
          const cls = isAct
            ? 'px-3 py-1.5 rounded-xl bg-indigo-700 text-white font-extrabold shadow-sm transition'
            : 'px-2.5 py-1.5 rounded-xl bg-indigo-50 hover:bg-indigo-100 text-indigo-950 border border-indigo-200 font-bold transition';
          return `<button type="button" onclick="selectTempRoomQuickChip('${esc(g.roomCode)}')" class="${cls}">${esc(g.roomCode)} <span class="${isAct ? 'text-indigo-200' : 'text-indigo-600'}">(${g.students.length})</span></button>`;
        }).join('')}
        ${extraCnt > 0 ? `<span class="text-slate-400 font-semibold ml-1">+${extraCnt} phòng khác (chọn trong menu thả xuống)</span>` : ''}
      `;
    }

    function selectTempRoomQuickChip(roomCode) {
      const rmSel = document.getElementById('resTempRoomSelectFilter');
      if (rmSel) rmSel.value = roomCode || 'ALL';
      renderAdminTempRoomGroupedTab();
    }

    function onResTempRoomBlockChange() {
      const rmSel = document.getElementById('resTempRoomSelectFilter');
      if (rmSel) rmSel.value = 'ALL';
      renderAdminTempRoomGroupedTab();
    }

    function resetResTempRoomFilters() {
      const b = document.getElementById('resTempRoomBlockFilter');
      const r = document.getElementById('resTempRoomSelectFilter');
      const m = document.getElementById('resTempRoomModeFilter');
      const q = document.getElementById('resTempRoomSearchInput');
      if (b) b.value = 'ALL';
      if (r) r.value = 'ALL';
      if (m) m.value = 'ALL';
      if (q) q.value = '';
      renderAdminTempRoomGroupedTab();
    }

    function getFilteredTempRoomGroups() {
      const baseStudents = getAllStudentsWithUpdatedTempRoom();
      const allGroups = buildTempRoomGroupsMap(baseStudents);
      const { activeBlock, activeRoom } = populateTempRoomFilterDropdowns(allGroups, baseStudents.length);

      const mode = document.getElementById('resTempRoomModeFilter')?.value || 'ALL';
      const q = (document.getElementById('resTempRoomSearchInput')?.value || '').trim().toLowerCase();

      const filteredGroups = [];
      allGroups.forEach(g => {
        if (activeBlock !== 'ALL' && (g.block || 'KHÁC') !== activeBlock) return;
        if (activeRoom !== 'ALL' && g.roomCode !== activeRoom) return;
        if (mode === 'CUNG_PHONG_2_PLUS' && g.students.length < 2) return;

        let matchedStudents = g.students.filter(it => {
          if (mode === 'CHO_DUYET' && it.ApprovalStatus === 'DA_DUYET') return false;
          if (mode === 'DA_DUYET' && it.ApprovalStatus !== 'DA_DUYET') return false;
          if (mode === 'LECH_PHONG' && !it.RoomMismatch) return false;
          if (mode === 'SAP_HOAC_HET_HAN' && it.ExpiryState !== 'SAP_HET_HAN' && it.ExpiryState !== 'HET_HAN') return false;
          if (q) {
            const roomMatchesQuery = g.roomCode.toLowerCase().includes(q) || ('phòng ' + g.roomCode.toLowerCase()).includes(q);
            if (roomMatchesQuery) return true;
            const hay = [
              it.FullName, it.Mssv, it.Cccd, it.Email, it.CurrentRoom, it.DetectedRoom, it.DetectedExpiry, it.PermanentAddress
            ].join(' ').toLowerCase();
            if (!hay.includes(q)) return false;
          }
          return true;
        });

        if (matchedStudents.length > 0) {
          filteredGroups.push({
            roomCode: g.roomCode,
            block: g.block,
            totalInRoom: g.students.length,
            students: matchedStudents
          });
        }
      });

      return { filteredGroups, totalRoomsAll: allGroups.length, totalStudentsAll: baseStudents.length, activeRoom };
    }

    function renderAdminTempRoomGroupedTab() {
      const tbody = document.getElementById('resTempRoomGroupedTableBody');
      if (!tbody) return;

      const { filteredGroups, activeRoom } = getFilteredTempRoomGroups();
      const shownStudentsCount = filteredGroups.reduce((acc, g) => acc + g.students.length, 0);

      const sumBadge = document.getElementById('resTempRoomSummaryBadge');
      if (sumBadge) {
        sumBadge.textContent = `${filteredGroups.length} phòng tạm trú • ${shownStudentsCount} sinh viên`;
      }

      if (filteredGroups.length === 0) {
        tbody.innerHTML = `<tr><td colspan="8" class="p-10 text-center text-slate-400">Chưa có sinh viên nào cập nhật Phòng tạm trú khớp với bộ lọc hiện tại.</td></tr>`;
        return;
      }

      const htmlParts = [];
      filteredGroups.forEach(group => {
        const approvedCnt = group.students.filter(s => s.ApprovalStatus === 'DA_DUYET').length;
        const pendingCnt = group.students.length - approvedCnt;
        const mismatchCnt = group.students.filter(s => s.RoomMismatch).length;
        const isIsolated = activeRoom === group.roomCode;

        // Thanh tiêu đề nhóm từng Phòng tạm trú để các sinh viên cùng phòng được xếp gom rõ ràng với nhau
        htmlParts.push(`
          <tr class="bg-indigo-50/90 border-y-2 border-indigo-200/80">
            <td colspan="8" class="px-3.5 py-2.5">
              <div class="flex flex-wrap items-center justify-between gap-2">
                <div class="flex flex-wrap items-center gap-2">
                  <span class="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-indigo-700 text-white font-mono font-extrabold text-xs shadow-sm">
                    <span>Phòng tạm trú: ${esc(group.roomCode)}</span>
                  </span>
                  ${group.block ? `<span class="px-2 py-0.5 rounded-md bg-white border border-indigo-200 text-indigo-900 text-[11px] font-bold">Dãy ${esc(group.block)}</span>` : ''}
                  <span class="px-2.5 py-0.5 rounded-full bg-blue-100 text-blue-900 text-xs font-extrabold">
                    ${group.students.length} sinh viên cùng phòng
                  </span>
                  <span class="text-[11px] text-emerald-800 font-bold">Đã duyệt: ${approvedCnt}</span>
                  ${pendingCnt > 0 ? `<span class="px-2 py-0.5 rounded-full bg-amber-100 text-amber-900 text-[11px] font-bold">Chờ duyệt: ${pendingCnt}</span>` : ''}
                  ${mismatchCnt > 0 ? `<span class="px-2 py-0.5 rounded-full bg-rose-100 text-rose-800 text-[11px] font-bold">Lệch phòng KTX: ${mismatchCnt}</span>` : ''}
                </div>
                <div class="flex flex-wrap items-center gap-1.5">
                  ${pendingCnt > 0 ? `
                    <button type="button" onclick="approveTempRoomGroupUI('${esc(group.roomCode)}')"
                      class="px-2.5 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-[11px] font-bold shadow-sm transition">
                      Duyệt cả phòng ${esc(group.roomCode)} (${pendingCnt})
                    </button>` : ''}
                  <button type="button" onclick="selectTempRoomQuickChip('${isIsolated ? 'ALL' : esc(group.roomCode)}')"
                    class="px-2.5 py-1 rounded-lg bg-white hover:bg-indigo-100 text-indigo-900 border border-indigo-300 text-[11px] font-bold transition">
                    ${isIsolated ? 'Hiện tất cả phòng' : ('Chỉ lọc phòng ' + esc(group.roomCode))}
                  </button>
                </div>
              </div>
            </td>
          </tr>
        `);

        group.students.forEach((it, idxInRoom) => {
          const isApproved = it.ApprovalStatus === 'DA_DUYET';
          const tsShort = formatCompactDateTime(isApproved ? (it.ApprovedAt || it.UpdatedAt) : it.UpdatedAt);
          const curRoomNorm = normalizeTempRoomCode(it.CurrentRoom);
          const sameAsKtx = curRoomNorm && curRoomNorm === group.roomCode;

          htmlParts.push(`
            <tr class="hover:bg-slate-50/90 transition align-top ${!isApproved ? 'bg-amber-50/15' : ''}">
              <td class="px-2.5 py-2.5 text-center font-mono text-xs font-bold text-slate-500">#${idxInRoom + 1}</td>
              <td class="px-2.5 py-2.5 whitespace-nowrap">
                <button type="button" onclick="openResProofModal('${esc(it.StudentId)}', 'resModalRoom')"
                  class="px-2.5 py-1 rounded-lg bg-indigo-50 hover:bg-indigo-100 border border-indigo-200 font-mono font-extrabold text-indigo-900 text-xs transition"
                  title="Bấm để chỉnh sửa Phòng tạm trú">
                  ${esc(group.roomCode)}
                </button>
              </td>
              <td class="px-2.5 py-2.5 max-w-[210px]">
                <div class="font-bold text-slate-900 text-[13px] leading-snug">${esc(it.FullName)}</div>
                <div class="text-[11px] font-mono text-slate-500 whitespace-nowrap">${esc(it.Mssv || '-')} • ${esc(it.Cccd)}</div>
                <div class="text-[10.5px] text-slate-500 truncate max-w-[200px]" title="${esc(it.Email || '')}">${esc(it.Email || 'Chưa có Email')}</div>
              </td>
              <td class="px-2.5 py-2.5 text-xs whitespace-nowrap">
                <button type="button" onclick="openResProofModal('${esc(it.StudentId)}', 'resModalCurrentRoom')"
                  class="text-left group hover:bg-blue-50 px-1.5 py-0.5 -mx-1.5 rounded transition" title="Bấm để sửa Phòng KTX hiện tại">
                  <div class="font-mono font-bold text-slate-800 group-hover:text-blue-700">${esc(it.CurrentRoom || '-')}</div>
                  ${sameAsKtx
                    ? `<span class="inline-block mt-0.5 text-[10px] font-bold text-emerald-700">✓ Khớp KTX</span>`
                    : `<span class="inline-block mt-0.5 px-1.5 py-0.5 rounded bg-rose-100 text-rose-800 text-[10px] font-bold">Lệch KTX (${esc(it.CurrentRoom || '-')})</span>`}
                </button>
              </td>
              <td class="px-2.5 py-2.5 whitespace-nowrap">
                ${isApproved
                  ? `<span class="inline-block px-2 py-0.5 rounded-full text-[11px] font-bold bg-emerald-50 text-emerald-800 border border-emerald-200">Đã duyệt</span>`
                  : `<span class="inline-block px-2 py-0.5 rounded-full text-[11px] font-bold bg-blue-50 text-blue-800 border border-blue-300">Chờ duyệt</span>`}
                ${tsShort ? `<div class="text-[10px] text-slate-400 mt-0.5">${esc(tsShort)}</div>` : ''}
              </td>
              <td class="px-2.5 py-2.5 text-xs whitespace-nowrap">${renderExpiryBadgeHtml(it.HasTempRes || 'DA_CO', it.DetectedExpiry)}</td>
              <td class="px-2.5 py-2.5 min-w-[250px] w-[30%]">
                <button type="button" onclick="openResProofModal('${esc(it.StudentId)}', 'resModalPermanentAddress')"
                  class="text-left group hover:bg-blue-50/80 px-1.5 py-1 -mx-1.5 rounded-lg transition w-full" title="Bấm để sửa Địa chỉ thường trú">
                  ${it.PermanentAddress
                    ? `<div class="text-slate-900 group-hover:text-blue-800 text-[12.5px] font-medium leading-snug whitespace-normal break-words">${esc(it.PermanentAddress)}</div>`
                    : `<span class="text-amber-700 text-xs italic underline decoration-dotted">Chưa rõ • Bấm nhập ĐC</span>`}
                </button>
              </td>
              <td class="px-2.5 py-2.5 text-right whitespace-nowrap">
                <div class="inline-flex items-center justify-end gap-1">
                  ${!isApproved ? `<button type="button" onclick="approveOneResidenceReportUI('${esc(it.StudentId)}')" class="px-2 py-1 text-[11px] bg-emerald-600 hover:bg-emerald-700 text-white rounded-md font-bold shadow-sm">Duyệt</button>` : ''}
                  <button type="button" onclick="openResProofModal('${esc(it.StudentId)}')"
                    class="px-2 py-1 text-[11px] ${it.HasImage ? 'bg-blue-600 hover:bg-blue-700 text-white' : 'bg-slate-100 hover:bg-slate-200 text-slate-700'} rounded-md font-bold">
                    ${it.HasImage ? 'Ảnh/Sửa' : 'Sửa'}
                  </button>
                  <button type="button" onclick="openResetResidenceModal('${esc(it.StudentId)}')"
                    class="px-2 py-1 text-[11px] bg-amber-100 hover:bg-amber-200 text-amber-900 rounded-md font-bold" title="Gỡ bản khai để sinh viên làm lại">
                    Gỡ
                  </button>
                </div>
              </td>
            </tr>
          `);
        });
      });

      tbody.innerHTML = htmlParts.join('');
    }

    async function approveTempRoomGroupUI(roomCode) {
      const normCode = normalizeTempRoomCode(roomCode);
      const pendingInRoom = getAllStudentsWithUpdatedTempRoom().filter(
        it => normalizeTempRoomCode(it.DetectedRoom) === normCode && it.ApprovalStatus !== 'DA_DUYET'
      );
      if (pendingInRoom.length === 0) {
        toast(`Tất cả hồ sơ trong Phòng tạm trú ${normCode} đã được duyệt.`, 'info');
        return;
      }
      const ok = await uiConfirm(
        `Xác nhận PHÊ DUYỆT toàn bộ ${pendingInRoom.length} hồ sơ đang chờ duyệt thuộc Phòng tạm trú ${normCode}?

Hệ thống sẽ đồng bộ kết quả sang bảng Data Sinh viên (không gửi Email khi duyệt nhằm tiết kiệm hạn mức mail).`,
        `Duyệt Phòng tạm trú ${normCode}`,
        `Duyệt ${pendingInRoom.length} hồ sơ`
      );
      if (!ok) return;
      const targetIds = pendingInRoom.map(x => x.StudentId);
      const prevItSnaps = pendingInRoom.map(x => ({ ref: x, snap: Object.assign({}, x) }));
      const prevStuSnaps = targetIds.map(sid => {
        const s = (STATE.students || []).find(st => st.StudentId === sid);
        return s ? { ref: s, snap: Object.assign({}, s) } : null;
      }).filter(Boolean);
      const nowStr = new Date().toLocaleString('vi-VN');
      applyApprovedResidenceItemsToRam(pendingInRoom.map(x => ({
        StudentId: x.StudentId,
        ApprovalStatus: 'DA_DUYET',
        ApprovedAt: nowStr,
        DataSvTempStatus: (x.HasTempRes === 'DA_CO' && x.ExpiryState !== 'HET_HAN') ? 'Đăng ký tạm trú thành công trước đó' : '',
        DataSvTempExpiry: x.HasTempRes === 'DA_CO' ? (x.DetectedExpiry || '') : ''
      })), nowStr);
      renderAdminResidenceStats();
      renderAdminResidenceTable();

      enqueueBgTask({
        label: `Duyệt Phòng TT ${normCode} (${pendingInRoom.length} SV)`,
        optimisticToast: `Đã phê duyệt Phòng tạm trú ${normCode} — đang đồng bộ ngầm.`,
        fn: () => runGAS('apiAdminApproveResidenceReports', STATE.token, { studentIds: targetIds }),
        onSuccess: (res) => {
          if (res && typeof res.remainingQuota === 'number') {
            STATE.remainingMailQuota = res.remainingQuota;
            updateAdminResidenceHeaderBadges();
          }
        },
        onError: () => {
          prevItSnaps.forEach(p => Object.assign(p.ref, p.snap));
          prevStuSnaps.forEach(p => Object.assign(p.ref, p.snap));
          renderAdminResidenceStats();
          renderAdminResidenceTable();
        }
      });
    }

    function exportTempRoomGroupedExcel() {
      const { filteredGroups, activeRoom } = getFilteredTempRoomGroups();
      if (filteredGroups.length === 0) {
        toast('Không có dữ liệu Phòng tạm trú nào khớp bộ lọc để xuất Excel.', 'warn');
        return;
      }
      const rows = [];
      let globalIdx = 0;
      filteredGroups.forEach(g => {
        g.students.forEach((it, idxInRoom) => {
          globalIdx++;
          rows.push({
            'STT': globalIdx,
            'Phòng tạm trú': g.roomCode,
            'Dãy': g.block ? ('Dãy ' + g.block) : '',
            'Số SV cùng phòng TT': g.students.length,
            'Thứ tự SV trong phòng': idxInRoom + 1,
            'MSSV': it.Mssv || '',
            'Họ và tên': it.FullName || '',
            'Ngày sinh': it.Dob || '',
            'Số định danh (CCCD)': it.Cccd || '',
            'Phòng KTX hiện tại': it.CurrentRoom || '',
            'Đối chiếu phòng KTX': it.RoomMismatch ? ('Lệch phòng (KTX: ' + (it.CurrentRoom || '-') + ')') : 'Khớp phòng KTX',
            'Ngày hết hạn tạm trú': it.DetectedExpiry || '',
            'Trạng thái Admin duyệt': it.ApprovalStatus === 'DA_DUYET' ? 'Đã duyệt' : 'Chờ Admin duyệt',
            'Địa chỉ thường trú': cleanPermanentAddressResult_(it.PermanentAddress || ''),
            'Email': it.Email || '',
            'Số điện thoại': it.Phone || '',
            'Thời gian cập nhật': it.UpdatedAt || ''
          });
        });
      });

      const ws = XLSX.utils.json_to_sheet(rows);
      ws['!cols'] = [
        { wch: 6 }, { wch: 15 }, { wch: 10 }, { wch: 18 }, { wch: 18 },
        { wch: 15 }, { wch: 25 }, { wch: 12 }, { wch: 16 }, { wch: 16 },
        { wch: 22 }, { wch: 18 }, { wch: 18 }, { wch: 44 }, { wch: 28 },
        { wch: 14 }, { wch: 18 }
      ];
      const wb = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(wb, ws, 'PhongTamTru');
      const dStr = new Date().toISOString().slice(0, 10);
      const suffix = activeRoom && activeRoom !== 'ALL' ? `_Phong_${activeRoom}` : '';
      XLSX.writeFile(wb, `DanhSach_TheoPhongTamTru_KTX_HCMUE${suffix}_${dStr}.xlsx`);
      toast(`Đã xuất Excel danh sách xếp theo Phòng tạm trú (${filteredGroups.length} phòng • ${rows.length} sinh viên)!`);
    }

    function exportResidenceStatusExcel() {
      const list = getFilteredAdminResidenceItems();
      if (list.length === 0) {
        toast('Không có dữ liệu sinh viên nào khớp bộ lọc để xuất Excel.', 'warn');
        return;
      }
      const expStateLabel = {
        CON_HAN: 'Còn hạn',
        SAP_HET_HAN: 'Sắp hết hạn (<= 30 ngày)',
        HET_HAN: 'Đã hết hạn'
      };
      const rows = list.map((it, idx) => ({
        'STT': idx + 1,
        'MSSV': it.Mssv || '',
        'Họ và tên': it.FullName || '',
        'Ngày sinh': it.Dob || '',
        'Giới tính': it.Gender || '',
        'Số định danh (CCCD)': it.Cccd || '',
        'Số điện thoại': it.Phone || '',
        'Email': it.Email || '',
        'Dãy nhà': it.RoomBlock ? ('Dãy ' + it.RoomBlock) : '',
        'Phòng KTX hiện tại': it.CurrentRoom || '',
        'Đã cập nhật tình hình': it.IsUpdated ? 'Đã cập nhật' : 'Chưa cập nhật',
        'Trạng thái Admin duyệt': !it.IsUpdated ? 'Chưa gửi' : (it.ApprovalStatus === 'DA_DUYET' ? 'Đã duyệt (Đã đồng bộ Data SV)' : 'Chờ Admin duyệt'),
        'Đã có thông tin tạm trú': !it.IsUpdated ? 'Chưa khai báo' : (it.HasTempRes === 'DA_CO' ? 'Đã có tạm trú' : 'Chưa có tạm trú'),
        'Trạng thái Data SV': it.DataSvTempStatus || '',
        'Phòng tạm trú': it.DetectedRoom || '',
        'Đối chiếu phòng': it.RoomMismatch ? ('Lệch phòng (KTX: ' + it.CurrentRoom + ')') : (it.HasTempRes === 'DA_CO' ? 'Khớp phòng' : ''),
        'Ngày hết hạn tạm trú': it.DetectedExpiry || '',
        'Tình trạng thời hạn': expStateLabel[it.ExpiryState] || '',
        'Địa chỉ thường trú': cleanPermanentAddressResult_(it.PermanentAddress || ''),
        'Số lần gửi mail nhắc': it.RemindCount || 0,
        'Lần nhắc gần nhất': it.LastRemindAt || '',
        'Thời gian SV cập nhật': it.UpdatedAt || '',
        'Ghi chú của SV': it.StudentNote || ''
      }));

      const ws = XLSX.utils.json_to_sheet(rows);
      ws['!cols'] = [
        { wch: 6 }, { wch: 15 }, { wch: 25 }, { wch: 12 }, { wch: 9 },
        { wch: 16 }, { wch: 13 }, { wch: 28 }, { wch: 10 }, { wch: 14 },
        { wch: 18 }, { wch: 20 }, { wch: 30 }, { wch: 16 }, { wch: 20 },
        { wch: 16 }, { wch: 20 }, { wch: 42 }, { wch: 14 }, { wch: 18 },
        { wch: 18 }, { wch: 25 }
      ];
      const wb = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(wb, ws, 'TinhHinhTamTru');
      const dStr = new Date().toISOString().slice(0, 10);
      const blk = document.getElementById('resFilterBlock')?.value || 'ALL';
      const updVal = document.getElementById('resFilterUpdated')?.value || 'ALL';
      let prefix = updVal === 'CHUA_CAP_NHAT'
        ? 'DS_SinhVien_ChuaCapNhat_TinhHinhTamTru'
        : 'ThongKe_TinhHinhTamTru_KTX_HCMUE';
      if (blk !== 'ALL') prefix += '_Day_' + blk;
      XLSX.writeFile(wb, `${prefix}_${dStr}.xlsx`);
      toast(`Đã xuất file Excel thống kê Tình hình tạm trú (${list.length} sinh viên)!`);
    }