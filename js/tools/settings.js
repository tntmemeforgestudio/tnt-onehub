/**
 * TNT OneHub — Giao diện Cài đặt riêng (thanh điều hướng bên trái)
 * Các mục: Giao diện, Ngôn ngữ, Dữ liệu & Lưu trữ, Quyền & Bảo mật, Phiên bản & Thông tin.
 */
window.initSettings = function () {
  const PREFS_KEY = 'tnt_onehub_prefs_v1';
  const DEFAULT_PREFS = {
    theme: 'light',
    perfProfile: 'balanced',       // 'light' | 'dark'
    fontSize: 'md',       // 'sm' | 'md' | 'lg'
    fontFamily: 'sans',   // 'sans' | 'serif' | 'mono' | 'rounded'
    fontStyle: 'normal',  // 'normal' | 'italic' | 'bold' | 'bold-italic'
    reduceMotion: false,
    lang: 'vi',           // Chưa dịch toàn bộ tiện ích
    autoplaySafe: true
  };

  const LANG_LABELS = {
    vi: 'Tiếng Việt (mặc định)',
    en: 'English (chưa dịch toàn bộ)',
    ja: '日本語 (chưa dịch toàn bộ)',
    ko: '한국어 (chưa dịch toàn bộ)',
    zh: '中文 (chưa dịch toàn bộ)'
  };

  function loadPrefs() {
    try {
      const raw = window.localStorage.getItem(PREFS_KEY);
      if (!raw) return { ...DEFAULT_PREFS };
      const parsed = JSON.parse(raw);
      return { ...DEFAULT_PREFS, ...(parsed && typeof parsed === 'object' ? parsed : {}) };
    } catch (_) {
      return { ...DEFAULT_PREFS };
    }
  }

  function savePrefs(prefs) {
    try {
      window.localStorage.setItem(PREFS_KEY, JSON.stringify(prefs));
    } catch (_) {}
  }

  const prefs = loadPrefs();

  const langSel = document.getElementById('set-lang');
  const langNote = document.getElementById('set-lang-note');
  const reduceMotionEl = document.getElementById('set-reduce-motion');
  const autoplaySafeEl = document.getElementById('set-autoplay-safe');
  const exportBtn = document.getElementById('set-export-prefs');
  const resetPrefsBtn = document.getElementById('set-reset-prefs');
  const clearCacheBtn = document.getElementById('set-clear-storage');
  const storageUsedEl = document.getElementById('set-storage-used');
  const storageQuotaEl = document.getElementById('set-storage-quota');
  const localKeysEl = document.getElementById('set-local-keys');
  const permMicEl = document.getElementById('set-perm-mic');
  const permCamEl = document.getElementById('set-perm-cam');
  const refreshPermBtn = document.getElementById('set-refresh-perm');
  const netStateEl = document.getElementById('set-net-state');
  const toolCountEl = document.getElementById('set-tool-count');

  function applyPrefs() {
    const isDark = prefs.theme === 'dark';
    document.body.classList.toggle('tnt-theme-dark', isDark);
    document.documentElement.classList.toggle('dark', isDark);

    const perf = (prefs.perfProfile === 'low' || prefs.perfProfile === 'high') ? prefs.perfProfile : 'balanced';
    window.TNT_PERF_MODE = perf;
    document.documentElement.classList.remove('tnt-perf-low', 'tnt-perf-balanced', 'tnt-perf-high');
    document.documentElement.classList.add(`tnt-perf-${perf}`);
    if (perf === 'low') {
      document.body.classList.add('tnt-reduce-motion');
    }
    const rootEl = document.documentElement;
    rootEl.classList.remove('tnt-font-sm', 'tnt-font-md', 'tnt-font-lg');
    rootEl.classList.add(`tnt-font-${prefs.fontSize || 'md'}`);

    const ff = ['sans', 'serif', 'mono', 'rounded'].includes(prefs.fontFamily) ? prefs.fontFamily : 'sans';
    rootEl.classList.remove('tnt-ff-sans', 'tnt-ff-serif', 'tnt-ff-mono', 'tnt-ff-rounded');
    rootEl.classList.add(`tnt-ff-${ff}`);

    const fs = ['normal', 'italic', 'bold', 'bold-italic'].includes(prefs.fontStyle) ? prefs.fontStyle : 'normal';
    rootEl.classList.remove('tnt-fs-normal', 'tnt-fs-italic', 'tnt-fs-bold', 'tnt-fs-bold-italic');
    rootEl.classList.add(`tnt-fs-${fs}`);
    document.body.classList.toggle('tnt-reduce-motion', !!prefs.reduceMotion);

    document.querySelectorAll('[data-set-theme]').forEach(btn => {
      btn.classList.toggle('active', btn.dataset.setTheme === prefs.theme);
    });
    document.querySelectorAll('[data-set-perf]').forEach(btn => {
      btn.classList.toggle('active', btn.dataset.setPerf === perf);
    });
    const perfNoteEl = document.getElementById('set-perf-note');
    if (perfNoteEl) {
      const noteMap = {
        low: 'Đang dùng cấu hình Thấp: tắt kính mờ, bóng đổ nặng và hiệu ứng chuyển động để tiết kiệm RAM/GPU tối đa cho máy yếu.',
        balanced: 'Đang dùng cấu hình Bình thường (Mặc định): cân bằng giữa độ mượt và mức dùng tài nguyên.',
        high: 'Đang dùng cấu hình Cao: bật đầy đủ hiệu ứng chuyển động mượt, kính mờ và bóng đổ sắc nét.'
      };
      perfNoteEl.textContent = noteMap[perf] || noteMap.balanced;
    }
    document.querySelectorAll('[data-set-font]').forEach(btn => {
      btn.classList.toggle('active', btn.dataset.setFont === prefs.fontSize);
    });
    document.querySelectorAll('[data-set-font-family]').forEach(btn => {
      btn.classList.toggle('active', btn.dataset.setFontFamily === ff);
    });
    document.querySelectorAll('[data-set-font-style]').forEach(btn => {
      btn.classList.toggle('active', btn.dataset.setFontStyle === fs);
    });
    if (reduceMotionEl) reduceMotionEl.checked = !!prefs.reduceMotion;
    if (autoplaySafeEl) autoplaySafeEl.checked = !!prefs.autoplaySafe;
    if (!window.TNT_I18N) {
      if (langSel) langSel.value = prefs.lang || 'vi';
      if (langNote) {
        langNote.textContent = prefs.lang === 'vi'
          ? 'Đang chọn Tiếng Việt (ngôn ngữ gốc đầy đủ của TNT OneHub).'
          : `Đã lưu tùy chọn: ${LANG_LABELS[prefs.lang] || prefs.lang}.`;
      }
    }
  }

  function updateStorageStats() {
    let bytes = 0;
    let keyCount = 0;
    try {
      for (let i = 0; i < window.localStorage.length; i++) {
        const k = window.localStorage.key(i);
        const v = window.localStorage.getItem(k) || '';
        bytes += (k.length + v.length) * 2;
        keyCount += 1;
      }
    } catch (_) {}
    if (storageUsedEl) storageUsedEl.textContent = `${(bytes / 1024).toFixed(1)} KB`;
    if (localKeysEl) localKeysEl.textContent = `${keyCount} mục`;

    if (storageQuotaEl) {
      if (navigator.storage && navigator.storage.estimate) {
        navigator.storage.estimate().then(est => {
          const mb = est && est.quota ? (est.quota / 1048576).toFixed(0) : null;
          storageQuotaEl.textContent = mb ? `~${mb} MB` : 'Không xác định';
        }).catch(() => {
          storageQuotaEl.textContent = 'Không xác định';
        });
      } else {
        storageQuotaEl.textContent = 'Không hỗ trợ';
      }
    }
  }

  async function refreshPermissions() {
    const labelMap = {
      granted: 'Đã cấp phép',
      denied: 'Đã chặn',
      prompt: 'Sẽ hỏi khi dùng'
    };
    async function check(name, el) {
      if (!el) return;
      if (!navigator.permissions || !navigator.permissions.query) {
        el.textContent = 'Không hỗ trợ kiểm tra';
        return;
      }
      try {
        const st = await navigator.permissions.query({ name });
        el.textContent = labelMap[st.state] || st.state;
      } catch (_) {
        el.textContent = 'Tùy trình duyệt';
      }
    }
    await Promise.all([check('microphone', permMicEl), check('camera', permCamEl)]);
  }

  function updateAboutStats() {
    if (netStateEl) netStateEl.textContent = navigator.onLine ? 'Trực tuyến (Online)' : 'Ngoại tuyến (Offline)';
    if (toolCountEl && window.APP_DATA && Array.isArray(window.APP_DATA.TOOLS_META)) {
      toolCountEl.textContent = `${window.APP_DATA.TOOLS_META.length} tiện ích`;
    }
  }

  // Điều hướng con bên trái trong trang Cài đặt
  document.querySelectorAll('[data-set-tab]').forEach(btn => {
    btn.addEventListener('click', () => {
      const target = btn.dataset.setTab;
      document.querySelectorAll('[data-set-tab]').forEach(b => b.classList.toggle('active', b === btn));
      document.querySelectorAll('[data-set-pane]').forEach(p => p.classList.toggle('active', p.dataset.setPane === target));
      if (target === 'storage') updateStorageStats();
      if (target === 'privacy') refreshPermissions();
      if (target === 'about') updateAboutStats();
    });
  });

  // Sự kiện cấu hình hiệu năng (Thấp / Bình thường / Cao) — reset lại trang khi đổi
  document.querySelectorAll('[data-set-perf]').forEach(btn => {
    btn.addEventListener('click', () => {
      const next = btn.dataset.setPerf;
      if (!next || next === prefs.perfProfile) return;
      const labels = { low: 'Thấp', balanced: 'Bình thường', high: 'Cao' };
      const ok = window.confirm(
        `Đổi cấu hình hiệu năng sang "${labels[next] || next}" sẽ tải lại (reset) trang web để giải phóng RAM và áp dụng sạch. Bạn có muốn tiếp tục?`
      );
      if (!ok) return;
      prefs.perfProfile = next;
      if (next === 'low') prefs.reduceMotion = true;
      if (next === 'high') prefs.reduceMotion = false;
      savePrefs(prefs);
      window.location.reload();
    });
  });

  // Sự kiện giao diện
  document.querySelectorAll('[data-set-theme]').forEach(btn => {
    btn.addEventListener('click', () => {
      prefs.theme = btn.dataset.setTheme === 'dark' ? 'dark' : 'light';
      savePrefs(prefs);
      applyPrefs();
    });
  });

  document.querySelectorAll('[data-set-font]').forEach(btn => {
    btn.addEventListener('click', () => {
      prefs.fontSize = btn.dataset.setFont;
      savePrefs(prefs);
      applyPrefs();
    });
  });

  document.querySelectorAll('[data-set-font-family]').forEach(btn => {
    btn.addEventListener('click', () => {
      prefs.fontFamily = btn.dataset.setFontFamily || 'sans';
      savePrefs(prefs);
      applyPrefs();
    });
  });

  document.querySelectorAll('[data-set-font-style]').forEach(btn => {
    btn.addEventListener('click', () => {
      prefs.fontStyle = btn.dataset.setFontStyle || 'normal';
      savePrefs(prefs);
      applyPrefs();
    });
  });

  if (reduceMotionEl) {
    reduceMotionEl.addEventListener('change', () => {
      prefs.reduceMotion = reduceMotionEl.checked;
      savePrefs(prefs);
      applyPrefs();
    });
  }

  if (autoplaySafeEl) {
    autoplaySafeEl.addEventListener('change', () => {
      prefs.autoplaySafe = autoplaySafeEl.checked;
      savePrefs(prefs);
    });
  }

  if (langSel) {
    langSel.addEventListener('change', () => {
      prefs.lang = langSel.value || 'vi';
      savePrefs(prefs);
      applyPrefs();
    });
  }

  if (exportBtn) {
    exportBtn.addEventListener('click', () => {
      const blob = new Blob([JSON.stringify({ app: 'TNT OneHub', version: '2.0', exportedAt: new Date().toISOString(), prefs }, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `tnt-onehub-settings-${Date.now()}.json`;
      a.click();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    });
  }

  if (resetPrefsBtn) {
    resetPrefsBtn.addEventListener('click', () => {
      Object.assign(prefs, DEFAULT_PREFS);
      savePrefs(prefs);
      applyPrefs();
      if (window.AppUtils && typeof window.AppUtils.showToast === 'function') {
        window.AppUtils.showToast('Đã đặt lại cài đặt mặc định!');
      }
    });
  }

  if (clearCacheBtn) {
    clearCacheBtn.addEventListener('click', () => {
      if (!window.confirm('Xóa toàn bộ dữ liệu localStorage tạm (ghi chú, cài đặt, lịch sử prompt) trên trình duyệt này?')) return;
      try { window.localStorage.clear(); } catch (_) {}
      Object.assign(prefs, DEFAULT_PREFS);
      applyPrefs();
      updateStorageStats();
      if (window.AppUtils && typeof window.AppUtils.showToast === 'function') {
        window.AppUtils.showToast('Đã xóa dữ liệu cục bộ trên trình duyệt.');
      }
    });
  }

  if (refreshPermBtn) refreshPermBtn.addEventListener('click', refreshPermissions);

  window.addEventListener('online', updateAboutStats);
  window.addEventListener('offline', updateAboutStats);

  applyPrefs();
  updateStorageStats();
  updateAboutStats();
};
