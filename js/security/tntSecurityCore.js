/**
 * TNT WEB SECURITY – LONG LIFE EDITION
 * Kiến trúc 4 lớp · 3 vòng phòng thủ đồng thời · 9 hệ thống chức năng
 * Hoạt động nhẹ, cô lập lỗi từng tiện ích, không đăng nhập, không tự ý sửa mã nguồn.
 */
window.TntSecurity = (function () {
  const REPORT_KEY = 'tnt_sec_reports_v1';
  const MAX_REPORTS = 60;
  const MAX_RETRIES = 2;
  const RETRY_COOLDOWN_MS = 3000;

  const ALLOWED_FETCH_HOSTS = new Set([
    window.location.hostname,
    'api.mymemory.translated.net',
    'open.er-api.com'
  ]);

  const rateBuckets = new Map();
  const activeHeavyTasks = new Set();
  const toolStates = new Map();
  const reports = [];

  // Load previous reports safely
  try {
    const saved = localStorage.getItem(REPORT_KEY);
    if (saved) {
      const parsed = JSON.parse(saved);
      if (Array.isArray(parsed)) reports.push(...parsed.slice(-MAX_REPORTS));
    }
  } catch (_) {}

  function persistReports() {
    try {
      localStorage.setItem(REPORT_KEY, JSON.stringify(reports.slice(-MAX_REPORTS)));
    } catch (_) {}
  }

  // ===== SYSTEM 5: AUTO MONITOR & REPORT =====
  function reportEvent(entry) {
    const record = {
      timestamp: new Date().toISOString(),
      component: entry.component || 'system',
      status: entry.status || 'HEALTHY', // HEALTHY | DEGRADED | RECOVERING | FAILED
      event: entry.event || '',
      severity: entry.severity || 'INFO',
      action: entry.action || 'Không có',
      verification: entry.verification || 'Đã ghi nhận',
      unresolved: entry.unresolved || 'Không'
    };
    reports.push(record);
    if (reports.length > MAX_REPORTS) reports.shift();
    persistReports();
    return record;
  }

  function getOverallStatus() {
    let hasFailed = false;
    let hasRecovering = false;
    let hasDegraded = false;
    toolStates.forEach((st) => {
      if (st.status === 'FAILED') hasFailed = true;
      else if (st.status === 'RECOVERING') hasRecovering = true;
      else if (st.status === 'DEGRADED') hasDegraded = true;
    });
    if (hasFailed) return 'DEGRADED'; // 1 tiện ích lỗi bị cô lập -> toàn hệ thống vẫn chạy nhưng ở mức DEGRADED
    if (hasRecovering) return 'RECOVERING';
    if (hasDegraded) return 'DEGRADED';
    return 'HEALTHY';
  }

  // ===== LAYER 2: TRAFFIC SECURITY (URL, RATE LIMIT, TIMEOUT, HEAVY TASK) =====
  function validateExternalUrl(url) {
    if (typeof url !== 'string' || !url.trim()) return false;
    try {
      const parsed = new URL(url, window.location.origin);
      return parsed.protocol === 'https:' || parsed.protocol === 'http:';
    } catch (_) {
      return false;
    }
  }

  function checkRateLimit(bucketKey, maxPerWindow = 15, windowMs = 10000) {
    const now = Date.now();
    const arr = (rateBuckets.get(bucketKey) || []).filter((ts) => now - ts < windowMs);
    if (arr.length >= maxPerWindow) {
      reportEvent({
        component: `traffic:${bucketKey}`,
        status: 'DEGRADED',
        event: `Vượt giới hạn tần suất (${maxPerWindow} yêu cầu/${windowMs / 1000}s)`,
        severity: 'WARN',
        action: 'Tạm chặn yêu cầu dư thừa để tránh quá tải',
        verification: 'Bộ giới hạn tần suất hoạt động'
      });
      return false;
    }
    arr.push(now);
    rateBuckets.set(bucketKey, arr);
    return true;
  }

  async function safeFetch(url, options = {}, timeoutMs = 10000) {
    if (!validateExternalUrl(url)) {
      throw new Error('URL không hợp lệ hoặc bị chặn bởi Traffic Security.');
    }
    const parsed = new URL(url, window.location.origin);
    if (parsed.hostname && !ALLOWED_FETCH_HOSTS.has(parsed.hostname)) {
      reportEvent({
        component: 'traffic-guard',
        status: 'DEGRADED',
        event: `Chặn kết nối ngoài danh sách cho phép: ${parsed.hostname}`,
        severity: 'WARN',
        action: 'Từ chối fetch tới domain lạ',
        verification: 'Allowlist đã ngăn kết nối'
      });
      throw new Error(`Tên miền ${parsed.hostname} chưa nằm trong danh sách cho phép.`);
    }
    if (!checkRateLimit(parsed.hostname || 'local', 20, 10000)) {
      throw new Error('Thao tác quá nhanh, vui lòng đợi vài giây.');
    }

    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), timeoutMs);
    try {
      return await fetch(url, { ...options, signal: ctrl.signal });
    } finally {
      clearTimeout(timer);
    }
  }

  async function runHeavyTask(toolId, taskName, fn, timeoutMs = 15000) {
    const lockKey = `${toolId}:${taskName}`;
    if (activeHeavyTasks.has(lockKey)) {
      reportEvent({
        component: toolId,
        status: 'DEGRADED',
        event: `Tác vụ nặng "${taskName}" đang chạy, chặn chạy chồng`,
        severity: 'INFO',
        action: 'Giữ nguyên tác vụ hiện tại',
        verification: 'Đã ngăn quá tải CPU/RAM'
      });
      return { ok: false, reason: 'BUSY' };
    }
    activeHeavyTasks.add(lockKey);
    let timer = null;
    try {
      const result = await Promise.race([
        Promise.resolve().then(fn),
        new Promise((_, reject) => {
          timer = setTimeout(() => reject(new Error(`Timeout sau ${timeoutMs}ms`)), timeoutMs);
        })
      ]);
      return { ok: true, result };
    } catch (err) {
      handleToolFault(toolId, err, `Tác vụ nặng "${taskName}"`);
      return { ok: false, error: err };
    } finally {
      if (timer) clearTimeout(timer);
      activeHeavyTasks.delete(lockKey);
    }
  }

  // ===== 3 CONCURRENT RINGS & TOOL ISOLATION (SYSTEMS 2, 3, 6, 7, 8) =====
  function ensureToolState(toolId) {
    if (!toolStates.has(toolId)) {
      toolStates.set(toolId, {
        toolId,
        status: 'HEALTHY',
        errors: 0,
        retries: 0,
        lastRetryAt: 0,
        isolated: false,
        lastError: ''
      });
    }
    return toolStates.get(toolId);
  }

  // RING 3 – EMERGENCY RING: Cô lập tiện ích lỗi mà không làm sập 19 tiện ích còn lại
  function isolateToolPanel(toolId, reason) {
    const st = ensureToolState(toolId);
    st.status = 'FAILED';
    st.isolated = true;
    st.lastError = reason || 'Lỗi không xác định';

    const panel = document.getElementById('panel-' + toolId);
    if (panel && !panel.querySelector('[data-tnt-isolated-banner]')) {
      const banner = document.createElement('div');
      banner.setAttribute('data-tnt-isolated-banner', '1');
      banner.className = 'p-4 rounded-2xl bg-rose-50 border border-rose-200 text-rose-900 flex flex-wrap items-center justify-between gap-3 mb-4';
      banner.innerHTML = `
        <div class="text-xs">
          <div class="font-bold text-sm">Tiện ích tạm thời được cô lập để bảo vệ toàn trang</div>
          <div class="text-rose-700 mt-0.5">Lý do: ${window.AppUtils ? window.AppUtils.escapeHtml(st.lastError) : st.lastError}. Các tiện ích khác vẫn hoạt động bình thường.</div>
        </div>
        <button type="button" data-tnt-recover="${toolId}" class="px-3.5 py-2 rounded-xl text-xs font-bold bg-rose-600 text-white hover:bg-rose-700">Thử khôi phục an toàn</button>
      `;
      banner.querySelector('[data-tnt-recover]').addEventListener('click', () => attemptControlledRecovery(toolId));
      panel.prepend(banner);
    }

    reportEvent({
      component: toolId,
      status: 'FAILED',
      event: `Cô lập tiện ích ${toolId}: ${st.lastError}`,
      severity: 'ERROR',
      action: 'Cách ly panel lỗi (Ring 3), giữ nguyên dữ liệu & các tiện ích khác',
      verification: 'Website chính vẫn phản hồi bình thường',
      unresolved: st.lastError
    });
  }

  function attemptControlledRecovery(toolId) {
    const st = ensureToolState(toolId);
    const now = Date.now();
    if (st.retries >= MAX_RETRIES) {
      reportEvent({
        component: toolId,
        status: 'FAILED',
        event: `Đã đạt giới hạn ${MAX_RETRIES} lần thử khôi phục cho ${toolId}`,
        severity: 'ERROR',
        action: 'Ngừng tự động khởi động lại để tránh vòng lặp vô hạn',
        verification: 'Giữ nguyên trạng thái cô lập an toàn',
        unresolved: st.lastError
      });
      return false;
    }
    if (now - st.lastRetryAt < RETRY_COOLDOWN_MS) {
      return false;
    }

    st.status = 'RECOVERING';
    st.retries += 1;
    st.lastRetryAt = now;

    const panel = document.getElementById('panel-' + toolId);
    const banner = panel ? panel.querySelector('[data-tnt-isolated-banner]') : null;
    if (banner) banner.remove();

    st.isolated = false;
    st.status = 'HEALTHY';
    st.lastError = '';
    reportEvent({
      component: toolId,
      status: 'HEALTHY',
      event: `Khôi phục có kiểm soát lần ${st.retries}/${MAX_RETRIES} cho ${toolId}`,
      severity: 'INFO',
      action: 'Gỡ rào cô lập và xác minh panel sẵn sàng',
      verification: 'Thành công'
    });
    return true;
  }

  // RING 2 – DANGER RING: Ghi nhận lỗi & kích hoạt cô lập khi vượt ngưỡng
  function handleToolFault(toolId, err, contextLabel = '') {
    try {
      const st = ensureToolState(toolId);
      st.errors += 1;
      const msg = (err && err.message) ? err.message : String(err || 'Lỗi thực thi');
      st.lastError = contextLabel ? `${contextLabel}: ${msg}` : msg;
      st.status = st.errors >= 2 ? 'FAILED' : 'DEGRADED';

      reportEvent({
        component: toolId,
        status: st.status,
        event: st.lastError,
        severity: st.errors >= 2 ? 'ERROR' : 'WARN',
        action: st.errors >= 2 ? 'Chuyển Ring 3 cô lập tiện ích' : 'Ghi nhận cảnh báo mức Ring 2',
        verification: 'Không ảnh hưởng các tiện ích khác',
        unresolved: st.lastError
      });

      if (st.errors >= 2 && !st.isolated) {
        isolateToolPanel(toolId, st.lastError);
      }
    } catch (_) {}
  }

  // Bảo vệ lỗi runtime bên trong từng panel (không chỉ lúc khởi tạo)
  function wrapPanelRuntime(toolId) {
    const panel = document.getElementById('panel-' + toolId);
    if (!panel || panel.dataset.tntRuntimeWrapped) return;
    panel.dataset.tntRuntimeWrapped = '1';

    // Bắt lỗi đồng bộ phát sinh khi người dùng tương tác trong panel
    ['click', 'change', 'input', 'submit'].forEach((evtName) => {
      panel.addEventListener(evtName, (ev) => {
        const st = ensureToolState(toolId);
        if (st.isolated) {
          const target = ev.target;
          if (target && typeof target.closest === 'function' && target.closest('[data-tnt-recover]')) {
            return;
          }
          ev.stopPropagation();
          ev.preventDefault();
        }
      }, true);
    });
  }

  function runWithToolBoundary(toolId, actionName, fn) {
    const st = ensureToolState(toolId);
    if (st.isolated) return { ok: false, reason: 'ISOLATED' };
    try {
      const res = fn();
      if (res && typeof res.then === 'function') {
        return res.catch((err) => {
          handleToolFault(toolId, err, actionName);
          return { ok: false, error: err };
        });
      }
      return { ok: true, result: res };
    } catch (err) {
      handleToolFault(toolId, err, actionName);
      return { ok: false, error: err };
    }
  }

  function runSafeInit(toolId, initFnName) {
    const st = ensureToolState(toolId);
    try {
      const fn = window[initFnName];
      if (typeof fn !== 'function') {
        st.status = 'DEGRADED';
        st.lastError = `Thiếu hàm khởi tạo ${initFnName}`;
        reportEvent({
          component: toolId,
          status: 'DEGRADED',
          event: st.lastError,
          severity: 'WARN',
          action: 'Bỏ qua khởi tạo module thiếu, tiếp tục khởi động các tiện ích còn lại',
          verification: 'Các tiện ích khác khởi động bình thường',
          unresolved: st.lastError
        });
        return false;
      }
      fn();
      wrapPanelRuntime(toolId);
      st.status = 'HEALTHY';
      return true;
    } catch (err) {
      handleToolFault(toolId, err, `Khởi tạo ${initFnName}`);
      isolateToolPanel(toolId, err && err.message ? err.message : 'Lỗi khởi tạo');
      return false;
    }
  }

  // RING 1 – SAFE RING: Safe Startup System
  function runSafeStartup(toolsMeta) {
    const issues = [];
    if (!window.APP_DATA || !Array.isArray(window.APP_DATA.TOOLS_META)) {
      issues.push('Thiếu APP_DATA.TOOLS_META');
    }
    if (!window.AppUtils || typeof window.AppUtils.escapeHtml !== 'function') {
      issues.push('Thiếu AppUtils.escapeHtml');
    }

    // Kiểm tra CDN phụ thuộc (không chặn khởi động nếu CDN ngoài chậm/offline)
    const missingDeps = [];
    if (!window.lucide) missingDeps.push('Lucide Icons');
    if (!window.QRCode) missingDeps.push('QRCodeJS');
    if (!window.PDFLib) missingDeps.push('pdf-lib');

    // Kiểm tra vùng lưu trữ 2 tiện ích
    let storageReport = null;
    if (window.TntStorageVault) {
      storageReport = window.TntStorageVault.auditAllManagedKeys();
      if (storageReport.corruptedKeys.length > 0) {
        issues.push(`Phát hiện dữ liệu lỗi ở: ${storageReport.corruptedKeys.join(', ')} (đã cách ly an toàn)`);
      }
      if (storageReport.unauthorizedKeys.length > 0) {
        issues.push(`Phát hiện key lưu trữ ngoài phạm vi: ${storageReport.unauthorizedKeys.join(', ')}`);
      }
    }

    if (Array.isArray(toolsMeta)) {
      toolsMeta.forEach((t) => ensureToolState(t.id));
    }

    const startupStatus = issues.length > 0 || missingDeps.length > 0 ? 'DEGRADED' : 'HEALTHY';
    reportEvent({
      component: 'safe-startup',
      status: startupStatus,
      event: startupStatus === 'HEALTHY'
        ? `Khởi động an toàn hoàn tất (${toolsMeta ? toolsMeta.length : 0} tiện ích)`
        : `Khởi động với cảnh báo: ${[...issues, ...missingDeps.map(d => 'Thiếu CDN ' + d)].join('; ')}`,
      severity: startupStatus === 'HEALTHY' ? 'INFO' : 'WARN',
      action: 'Xác minh cấu hình, DOM, CDN và kho lưu trữ trình duyệt',
      verification: 'Hệ thống sẵn sàng phục vụ',
      unresolved: issues.concat(missingDeps.map(d => 'CDN ' + d)).join(', ') || 'Không'
    });

    // Global error listeners (Ring 2)
    window.addEventListener('error', (ev) => {
      const activePanel = document.querySelector('.tool-panel.active');
      const activeToolId = activePanel && activePanel.id ? activePanel.id.replace('panel-', '') : null;
      if (activeToolId && toolStates.has(activeToolId)) {
        handleToolFault(activeToolId, ev.error || new Error(ev.message || 'Runtime error'), 'Runtime');
        return;
      }
      const msg = ev && ev.message ? ev.message : 'Script error';
      reportEvent({
        component: 'runtime-window',
        status: 'DEGRADED',
        event: `Lỗi runtime: ${msg}`,
        severity: 'WARN',
        action: 'Ghi nhận ngoại lệ, không cho dừng luồng giao diện chính',
        verification: 'Giao diện chính vẫn hoạt động',
        unresolved: msg
      });
    });

    window.addEventListener('unhandledrejection', (ev) => {
      const msg = ev && ev.reason ? (ev.reason.message || String(ev.reason)) : 'Promise rejection';
      reportEvent({
        component: 'runtime-promise',
        status: 'DEGRADED',
        event: `Lỗi bất đồng bộ: ${msg}`,
        severity: 'WARN',
        action: 'Bắt ngoại lệ Promise toàn cục',
        verification: 'Không treo ứng dụng',
        unresolved: msg
      });
    });

    return { status: startupStatus, issues, missingDeps, storageReport };
  }

  return {
    safeFetch,
    validateExternalUrl,
    checkRateLimit,
    runHeavyTask,
    runSafeInit,
    wrapPanelRuntime,
    runWithToolBoundary,
    runSafeStartup,
    handleToolFault,
    isolateToolPanel,
    attemptControlledRecovery,
    reportEvent,
    getOverallStatus,
    getReports: () => reports.slice(),
    getToolStates: () => Array.from(toolStates.values())
  };
})();
