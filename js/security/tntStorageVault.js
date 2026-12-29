/**
 * TNT WEB SECURITY – SYSTEM 9: BROWSER STORAGE SYSTEM (VAULT)
 * Chỉ phục vụ đúng 2 tiện ích có lưu trữ được xác định từ mã nguồn:
 *   1. banana3 (b3_prompt_history)
 *   2. planner-notes (tnt_onehub_todos_v1, tnt_onehub_notes_v1, tnt_onehub_events_v1)
 * Giữ nguyên cơ chế & key localStorage hiện có, bổ sung kiểm tra schema,
 * chống lỗi dữ liệu, xử lý QuotaExceededError và sao lưu/phục hồi JSON.
 */
window.TntStorageVault = (function () {
  const VAULT_META_KEY = 'tnt_sec_vault_meta_v1';
  const SCHEMA_VERSION = 1;

  const MANAGED_KEYS = {
    b3_prompt_history: {
      toolId: 'banana3',
      toolName: 'Banana 3 (Prompt History)',
      type: 'array',
      maxItems: 50,
      validateItem: (x) => typeof x === 'string' && x.length > 0 && x.length <= 4000
    },
    tnt_onehub_todos_v1: {
      toolId: 'planner-notes',
      toolName: 'Việc cần làm (Todos)',
      type: 'array',
      maxItems: 500,
      validateItem: (x) => x && typeof x === 'object' && typeof x.text === 'string'
    },
    tnt_onehub_notes_v1: {
      toolId: 'planner-notes',
      toolName: 'Ghi chú nhanh (Notes)',
      type: 'array',
      maxItems: 200,
      validateItem: (x) => x && typeof x === 'object' && typeof x.title === 'string'
    },
    tnt_onehub_events_v1: {
      toolId: 'planner-notes',
      toolName: 'Đếm ngược sự kiện (Events)',
      type: 'array',
      maxItems: 200,
      validateItem: (x) => x && typeof x === 'object' && typeof x.name === 'string'
    }
  };

  // Optional internal telemetry key already present in recommendEngine.js + security report key
  const ALLOWED_AUX_KEYS = new Set([
    'ti_rec_feedback',
    VAULT_META_KEY,
    'tnt_sec_reports_v1'
  ]);

  const memoryFallback = {};
  let storageAvailable = null;

  function checkStorageAvailable() {
    if (storageAvailable !== null) return storageAvailable;
    try {
      const testKey = '__tnt_sec_test__';
      window.localStorage.setItem(testKey, '1');
      window.localStorage.removeItem(testKey);
      storageAvailable = true;
    } catch (e) {
      storageAvailable = false;
    }
    return storageAvailable;
  }

  function safeParse(raw) {
    if (typeof raw !== 'string' || !raw.trim()) return { ok: true, data: null };
    try {
      return { ok: true, data: JSON.parse(raw) };
    } catch (e) {
      return { ok: false, error: e.message };
    }
  }

  function validateKeyPayload(key, data) {
    const spec = MANAGED_KEYS[key];
    if (!spec) return { valid: true, cleaned: data, issues: [] };
    if (!Array.isArray(data)) {
      return { valid: false, cleaned: [], issues: [`Key ${key} không phải mảng hợp lệ`] };
    }
    const issues = [];
    const cleaned = [];
    for (let i = 0; i < data.length && cleaned.length < spec.maxItems; i++) {
      if (spec.validateItem(data[i])) cleaned.push(data[i]);
      else issues.push(`Mục #${i} trong ${key} sai cấu trúc`);
    }
    return { valid: issues.length === 0, cleaned, issues };
  }

  function auditAllManagedKeys() {
    const report = {
      schemaVersion: SCHEMA_VERSION,
      storageAvailable: checkStorageAvailable(),
      totalBytes: 0,
      corruptedKeys: [],
      unauthorizedKeys: [],
      keys: {}
    };

    if (!report.storageAvailable) return report;

    try {
      for (let i = 0; i < localStorage.length; i++) {
        const k = localStorage.key(i);
        if (!k) continue;
        if (!MANAGED_KEYS[k] && !ALLOWED_AUX_KEYS.has(k) && !k.startsWith('tnt_sec_quarantine_')) {
          report.unauthorizedKeys.push(k);
        }
      }
    } catch (_) {}

    Object.keys(MANAGED_KEYS).forEach((key) => {
      const spec = MANAGED_KEYS[key];
      let raw = null;
      try {
        raw = localStorage.getItem(key);
      } catch (e) {
        report.keys[key] = { toolId: spec.toolId, status: 'DENIED', bytes: 0, count: 0 };
        return;
      }
      const bytes = raw ? new Blob([raw]).size : 0;
      report.totalBytes += bytes;

      if (!raw) {
        report.keys[key] = { toolId: spec.toolId, toolName: spec.toolName, status: 'EMPTY', bytes: 0, count: 0 };
        return;
      }

      const parsed = safeParse(raw);
      if (!parsed.ok) {
        report.corruptedKeys.push(key);
        report.keys[key] = { toolId: spec.toolId, toolName: spec.toolName, status: 'CORRUPT', bytes, count: 0, error: parsed.error };
        // Bảo toàn dữ liệu lỗi sang vùng cách ly nếu chưa cách ly, không tự ý xóa
        try {
          const qKey = 'tnt_sec_quarantine_' + key;
          if (!localStorage.getItem(qKey)) localStorage.setItem(qKey, raw);
        } catch (_) {}
        return;
      }

      const check = validateKeyPayload(key, parsed.data);
      report.keys[key] = {
        toolId: spec.toolId,
        toolName: spec.toolName,
        status: check.valid ? 'OK' : 'PARTIAL',
        bytes,
        count: Array.isArray(parsed.data) ? parsed.data.length : 0,
        issues: check.issues
      };
    });

    // Ghi nhận phiên bản schema an toàn
    try {
      const meta = { schemaVersion: SCHEMA_VERSION, lastAudit: new Date().toISOString() };
      localStorage.setItem(VAULT_META_KEY, JSON.stringify(meta));
    } catch (_) {}

    return report;
  }

  function safeWrite(key, value) {
    if (!MANAGED_KEYS[key]) {
      return { ok: false, reason: 'UNAUTHORIZED_KEY' };
    }
    const check = validateKeyPayload(key, value);
    const payloadStr = JSON.stringify(check.cleaned);
    memoryFallback[key] = payloadStr;

    if (!checkStorageAvailable()) {
      return { ok: false, reason: 'STORAGE_DENIED', fallback: 'memory' };
    }
    try {
      localStorage.setItem(key, payloadStr);
      return { ok: true, bytes: payloadStr.length };
    } catch (e) {
      const isQuota = e && (e.name === 'QuotaExceededError' || e.code === 22 || e.code === 1014);
      if (window.TntSecurity && typeof window.TntSecurity.reportEvent === 'function') {
        window.TntSecurity.reportEvent({
          component: 'browser-storage',
          status: 'DEGRADED',
          event: isQuota ? 'Trình duyệt hết dung lượng lưu trữ (QuotaExceededError)' : 'Trình duyệt từ chối ghi localStorage',
          severity: 'WARN',
          action: 'Chuyển sang bộ nhớ tạm phiên làm việc, giữ nguyên dữ liệu cũ',
          verification: 'Dữ liệu phiên hiện tại vẫn an toàn trong RAM'
        });
      }
      return { ok: false, reason: isQuota ? 'QUOTA_EXCEEDED' : 'WRITE_ERROR', error: e.message };
    }
  }

  function exportBackupJson() {
    const payload = {
      app: 'TNT OneHub',
      vaultVersion: SCHEMA_VERSION,
      exportedAt: new Date().toISOString(),
      storage: {}
    };
    Object.keys(MANAGED_KEYS).forEach((key) => {
      try {
        const raw = localStorage.getItem(key);
        payload.storage[key] = raw ? JSON.parse(raw) : [];
      } catch (_) {
        payload.storage[key] = memoryFallback[key] ? JSON.parse(memoryFallback[key]) : [];
      }
    });
    return JSON.stringify(payload, null, 2);
  }

  function importBackupJson(jsonText) {
    const parsed = safeParse(jsonText);
    if (!parsed.ok || !parsed.data || typeof parsed.data !== 'object' || !parsed.data.storage) {
      return { ok: false, error: 'Tệp sao lưu không đúng định dạng JSON của TNT OneHub.' };
    }
    const restoredKeys = [];
    const errors = [];
    Object.keys(MANAGED_KEYS).forEach((key) => {
      if (!(key in parsed.data.storage)) return;
      const check = validateKeyPayload(key, parsed.data.storage[key]);
      if (!check.cleaned.length && Array.isArray(parsed.data.storage[key]) && parsed.data.storage[key].length > 0) {
        errors.push(`Dữ liệu ${key} không hợp lệ, đã bỏ qua để bảo vệ dữ liệu cũ.`);
        return;
      }
      const res = safeWrite(key, check.cleaned);
      if (res.ok) restoredKeys.push(key);
      else errors.push(`Không thể ghi ${key}: ${res.reason}`);
    });
    return { ok: restoredKeys.length > 0, restoredKeys, errors };
  }

  return {
    SCHEMA_VERSION,
    MANAGED_KEYS,
    auditAllManagedKeys,
    safeWrite,
    exportBackupJson,
    importBackupJson
  };
})();
