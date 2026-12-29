/* ============================================================================
 * TNT OneHub — File Mẹ Quản Lý Đa Ngôn Ngữ (i18n Core Loader)
 * - Ngôn ngữ chủ đạo: Tiếng Việt (vi).
 * - Hỗ trợ 20 ngôn ngữ của các quốc gia lớn (kèm lá cờ Emoji).
 * - Mỗi ngôn ngữ là 1 file riêng tại: js/i18n/langs/<ma-ngon-ngu>.js
 *   (dễ thêm, sửa, xóa độc lập — không gộp chung 1 file).
 * - Tự nhận diện vùng/ngôn ngữ của người dùng:
 *   • Nếu là ngôn ngữ nằm trong 20 nước -> tự chuyển sang ngôn ngữ đó.
 *   • Nếu người nước ngoài dùng ngôn ngữ không hỗ trợ -> tự fallback English (en).
 *   • Người dùng Việt Nam hoặc không rõ -> mặc định Tiếng Việt (vi).
 * - Đổi ngôn ngữ TRỰC TIẾP trên DOM, KHÔNG tải lại trang -> giữ nguyên 100%
 *   dữ liệu tạm trong RAM (tab đang mở, đĩa nhạc, bản ghi âm, văn bản...).
 * - Tối ưu giảm lag: Lazy-load chỉ nạp đúng 1 file ngôn ngữ đang dùng.
 * ============================================================================ */
(function () {
  'use strict';

  var STORAGE_KEY = 'tnt_lang_v1';
  var DEFAULT_LANG = 'vi';
  var INTL_FALLBACK = 'en';

  // Danh sách đúng 20 ngôn ngữ (chỉnh sửa / xóa từng dòng nếu muốn bớt nước)
  var LANG_REGISTRY = [
    { code: 'vi',    flag: '🇻🇳', name: 'Tiếng Việt',       short: 'VI', dir: 'ltr' },
    { code: 'en',    flag: '🇺🇸', name: 'English',          short: 'EN', dir: 'ltr' },
    { code: 'zh-CN', flag: '🇨🇳', name: '中文 (简体)',       short: 'ZH', dir: 'ltr' },
    { code: 'zh-TW', flag: '🇹🇼', name: '中文 (繁體)',       short: 'TW', dir: 'ltr' },
    { code: 'ja',    flag: '🇯🇵', name: '日本語',            short: 'JA', dir: 'ltr' },
    { code: 'ko',    flag: '🇰🇷', name: '한국어',            short: 'KO', dir: 'ltr' },
    { code: 'es',    flag: '🇪🇸', name: 'Español',          short: 'ES', dir: 'ltr' },
    { code: 'fr',    flag: '🇫🇷', name: 'Français',         short: 'FR', dir: 'ltr' },
    { code: 'de',    flag: '🇩🇪', name: 'Deutsch',          short: 'DE', dir: 'ltr' },
    { code: 'pt',    flag: '🇧🇷', name: 'Português',        short: 'PT', dir: 'ltr' },
    { code: 'ru',    flag: '🇷🇺', name: 'Русский',          short: 'RU', dir: 'ltr' },
    { code: 'ar',    flag: '🇸🇦', name: 'العربية',          short: 'AR', dir: 'rtl' },
    { code: 'hi',    flag: '🇮🇳', name: 'हिन्दी',            short: 'HI', dir: 'ltr' },
    { code: 'id',    flag: '🇮🇩', name: 'Bahasa Indonesia', short: 'ID', dir: 'ltr' },
    { code: 'th',    flag: '🇹🇭', name: 'ไทย',              short: 'TH', dir: 'ltr' },
    { code: 'it',    flag: '🇮🇹', name: 'Italiano',         short: 'IT', dir: 'ltr' },
    { code: 'tr',    flag: '🇹🇷', name: 'Türkçe',           short: 'TR', dir: 'ltr' },
    { code: 'nl',    flag: '🇳🇱', name: 'Nederlands',       short: 'NL', dir: 'ltr' },
    { code: 'pl',    flag: '🇵🇱', name: 'Polski',           short: 'PL', dir: 'ltr' },
    { code: 'sv',    flag: '🇸🇪', name: 'Svenska',          short: 'SV', dir: 'ltr' }
  ];

  var packs = Object.create(null);
  var loadingPromises = Object.create(null);
  var currentLang = DEFAULT_LANG;
  var currentMeta = LANG_REGISTRY[0];
  var detectedReason = 'default';
  var origGroupMap = new WeakMap();
  var origToolMap = new WeakMap();
  var origTextMap = new WeakMap();
  var origPlaceholderMap = new WeakMap();
  var origTitleMap = new WeakMap();
  var uiToastEl = null;
  var uiToastTimer = null;
  var syncingSelect = false;

  var GROUP_KEY_BY_VI = {
    'Tổng quan': 'overview',
    'Tìm kiếm & Ngôn ngữ': 'search_lang',
    'AI & Đa phương tiện': 'ai_media',
    'Học tập & Thực hành': 'study_dev',
    'Khoa học & Toán học': 'math_sci',
    'Thiết kế & Văn phòng': 'design_office',
    'Hệ thống': 'system'
  };

  function findMeta(code) {
    if (!code) return null;
    for (var i = 0; i < LANG_REGISTRY.length; i++) {
      if (LANG_REGISTRY[i].code === code) return LANG_REGISTRY[i];
    }
    return null;
  }

  function normalizeTag(tag) {
    if (!tag) return null;
    var low = String(tag).toLowerCase().replace(/_/g, '-');
    if (low === 'zh-tw' || low === 'zh-hk' || low === 'zh-mo' || low.indexOf('zh-hant') === 0) return 'zh-TW';
    if (low === 'zh-cn' || low === 'zh-sg' || low.indexOf('zh-hans') === 0 || low === 'zh') return 'zh-CN';
    var exact = findMeta(tag);
    if (exact) return exact.code;
    var base = low.split('-')[0];
    if (base === 'vi') return 'vi';
    var byBase = findMeta(base);
    if (byBase) return byBase.code;
    return null;
  }

  function detectInitialLang() {
    // 1. Ưu tiên lựa chọn thủ công của người dùng
    try {
      var saved = localStorage.getItem(STORAGE_KEY);
      if (saved && findMeta(saved)) {
        detectedReason = 'saved';
        return saved;
      }
    } catch (_) { /* ignore storage errors */ }

    // 2. Kiểm tra múi giờ Việt Nam (độ chính xác cao khi người dùng ở VN)
    try {
      var tz = Intl.DateTimeFormat().resolvedOptions().timeZone || '';
      if (tz === 'Asia/Ho_Chi_Minh' || tz === 'Asia/Saigon') {
        var navPrimary = (navigator.language || '').toLowerCase();
        if (!navPrimary || navPrimary.indexOf('vi') === 0) {
          detectedReason = 'auto-tz-vi';
          return 'vi';
        }
      }
    } catch (_) { /* ignore */ }

    // 3. Kiểm tra danh sách ngôn ngữ trình duyệt
    var langs = Array.isArray(navigator.languages) && navigator.languages.length
      ? navigator.languages
      : (navigator.language ? [navigator.language] : []);

    if (langs.length === 0) {
      detectedReason = 'default-vi';
      return DEFAULT_LANG;
    }

    for (var i = 0; i < langs.length; i++) {
      var matched = normalizeTag(langs[i]);
      if (matched) {
        detectedReason = 'auto-' + langs[i];
        return matched;
      }
    }

    // 4. Người dùng nước ngoài với ngôn ngữ ngoài 20 nước -> English (ngôn ngữ quốc tế)
    detectedReason = 'auto-intl-fallback';
    return INTL_FALLBACK;
  }

  function loadPack(code) {
    if (packs[code]) return Promise.resolve(packs[code]);
    if (loadingPromises[code]) return loadingPromises[code];

    loadingPromises[code] = new Promise(function (resolve) {
      var script = document.createElement('script');
      script.src = 'js/i18n/langs/' + code + '.js';
      script.async = true;
      script.onload = function () {
        resolve(packs[code] || null);
      };
      script.onerror = function () {
        resolve(null);
      };
      document.head.appendChild(script);
    });

    return loadingPromises[code];
  }

  function getPack(code) {
    return packs[code] || packs[DEFAULT_LANG] || packs[INTL_FALLBACK] || null;
  }

  function showToast(msg) {
    if (!uiToastEl) {
      uiToastEl = document.createElement('div');
      uiToastEl.className = 'tnt-lang-toast';
      uiToastEl.setAttribute('role', 'status');
      uiToastEl.setAttribute('aria-live', 'polite');
      document.body.appendChild(uiToastEl);
    }
    uiToastEl.textContent = msg;
    uiToastEl.classList.add('is-show');
    if (uiToastTimer) clearTimeout(uiToastTimer);
    uiToastTimer = setTimeout(function () {
      uiToastEl.classList.remove('is-show');
    }, 2000);
  }

  function isSkippedForWalk(node) {
    if (!node || !node.parentElement) return true;
    var el = node.parentElement;
    while (el) {
      var tag = el.tagName;
      if (tag === 'SCRIPT' || tag === 'STYLE' || tag === 'CODE' || tag === 'PRE' || tag === 'TEXTAREA') return true;
      if (el.id === 'set-lang' || el.id === 'home-cards-grid' || el.id === 'sidebar-nav' || el.id === 'workspace-tabs-bar') return true;
      if (el.classList && (el.classList.contains('tnt-lang-menu') || el.classList.contains('tnt-lang-btn'))) return true;
      el = el.parentElement;
    }
    return false;
  }


  /* ---------- Auto-translation layer (18 ngôn ngữ ngoài vi/en) ----------
   * - Ưu tiên 1: pack.dict tĩnh (0ms, offline).
   * - Ưu tiên 2: localStorage cache ('tnt_i18n_auto_v1', 0ms, offline sau lần đầu).
   * - Ưu tiên 3: Dịch trực tiếp phần đang hiển thị qua MyMemory API (đã cấp trong CSP),
   *   batch nhẹ (tối đa 2 luồng) rồi lưu cache. Chỉ dùng nodeValue, KHÔNG dùng innerHTML.
   */
  var AUTO_CACHE_KEY = 'tnt_i18n_auto_v1';
  var AUTO_CACHE_LIMIT = 600;
  var autoCache = null;
  var autoQueue = [];
  var autoQueuedSet = Object.create(null);
  var autoActiveCount = 0;
  var autoSaveTimer = 0;

  var MM_LANG_MAP = {
    'zh-CN': 'zh-CN',
    'zh-TW': 'zh-TW',
    'ja': 'ja',
    'ko': 'ko',
    'es': 'es',
    'fr': 'fr',
    'de': 'de',
    'pt': 'pt',
    'ru': 'ru',
    'ar': 'ar',
    'hi': 'hi',
    'id': 'id',
    'th': 'th',
    'it': 'it',
    'tr': 'tr',
    'nl': 'nl',
    'pl': 'pl',
    'sv': 'sv'
  };

  function loadAutoCache() {
    if (autoCache) return autoCache;
    try {
      var raw = localStorage.getItem(AUTO_CACHE_KEY);
      autoCache = raw ? JSON.parse(raw) : {};
      if (!autoCache || typeof autoCache !== 'object') autoCache = {};
    } catch (_) {
      autoCache = {};
    }
    return autoCache;
  }

  function getCachedTranslation(code, text) {
    var cache = loadAutoCache();
    var bucket = cache[code];
    return (bucket && typeof bucket[text] === 'string' && bucket[text]) ? bucket[text] : null;
  }

  function setCachedTranslation(code, text, translated) {
    var cache = loadAutoCache();
    if (!cache[code] || typeof cache[code] !== 'object') cache[code] = {};
    var keys = Object.keys(cache[code]);
    if (keys.length >= AUTO_CACHE_LIMIT) {
      delete cache[code][keys[0]];
    }
    cache[code][text] = translated;
    if (autoSaveTimer) clearTimeout(autoSaveTimer);
    autoSaveTimer = setTimeout(function () {
      try { localStorage.setItem(AUTO_CACHE_KEY, JSON.stringify(cache)); } catch (_) {}
    }, 300);
  }

  function isTranslatablePhrase(str) {
    if (!str || str.length < 2 || str.length > 240) return false;
    // Skip pure numbers, symbols, URLs, emails, paths
    if (!/[A-Za-zÀ-ỹ]/.test(str)) return false;
    if (/^(https?:\/\/|www\.|[\w.-]+@[\w.-]+\.\w+)/i.test(str)) return false;
    if (/^[0-9.,:%+\-\/×÷=<>()\s•·—–]+$/.test(str)) return false;
    return true;
  }

  function isVisibleInActiveView(el) {
    if (!el) return false;
    var panel = el.closest ? el.closest('.tool-panel') : null;
    if (panel) {
      if (panel.classList.contains('active')) return true;
      var cs = window.getComputedStyle ? window.getComputedStyle(panel) : null;
      return Boolean(cs && cs.display !== 'none' && cs.visibility !== 'hidden');
    }
    return true;
  }

  function applyCachedOrTranslatedNode(node, orig, translated) {
    if (!node || !node.parentNode) return;
    var lead = orig.raw.slice(0, orig.raw.indexOf(orig.trimmed));
    var tail = orig.raw.slice(orig.raw.indexOf(orig.trimmed) + orig.trimmed.length);
    var nextVal = lead + translated + tail;
    if (node.nodeValue !== nextVal) node.nodeValue = nextVal;
  }

  function enqueueAutoTranslate(code, text, node, orig) {
    if (code === DEFAULT_LANG || code === INTL_FALLBACK) return;
    if (!MM_LANG_MAP[code] || !isTranslatablePhrase(text)) return;
    if (getCachedTranslation(code, text)) return;
    var qKey = code + '::' + text;
    if (autoQueuedSet[qKey]) return;
    autoQueuedSet[qKey] = true;
    autoQueue.push({ code: code, text: text, node: node, orig: orig, key: qKey });
    pumpAutoQueue();
  }

  function pumpAutoQueue() {
    if (typeof fetch !== 'function') return;
    while (autoActiveCount < 2 && autoQueue.length > 0) {
      var job = autoQueue.shift();
      if (job.code !== currentLang) {
        delete autoQueuedSet[job.key];
        continue;
      }
      autoActiveCount++;
      (function (item) {
        var mmTarget = MM_LANG_MAP[item.code];
        var url = 'https://api.mymemory.translated.net/get?q=' +
          encodeURIComponent(item.text) +
          '&langpair=' + encodeURIComponent('vi|' + mmTarget);
        fetch(url)
          .then(function (r) { return r.ok ? r.json() : null; })
          .then(function (data) {
            var tr = data && data.responseData && data.responseData.translatedText;
            if (!tr || typeof tr !== 'string') return;
            tr = tr.trim();
            if (!tr || tr === item.text || /MYMEMORY WARNING/i.test(tr)) return;
            setCachedTranslation(item.code, item.text, tr);
            if (currentLang === item.code) {
              _i18nBusy = true;
              try {
                applyCachedOrTranslatedNode(item.node, item.orig, tr);
              } finally {
                _i18nBusy = false;
              }
            }
          })
          .catch(function () { /* offline / rate limit: keep fallback silently */ })
          .finally(function () {
            if (!getCachedTranslation(item.code, item.text)) {
              delete autoQueuedSet[item.key];
            }
            autoActiveCount = Math.max(0, autoActiveCount - 1);
            setTimeout(pumpAutoQueue, 120);
          });
      })(job);
    }
  }

  function applyDictionaryToWholePage(pack, code) {
    var dict = (pack && pack.dict) ? pack.dict : null;
    var intlDict = (code !== DEFAULT_LANG && packs[INTL_FALLBACK] && packs[INTL_FALLBACK].dict)
      ? packs[INTL_FALLBACK].dict
      : null;
    var isVi = code === DEFAULT_LANG;

    function resolveDict(key) {
      if (dict && dict[key]) return dict[key];
      if (code !== DEFAULT_LANG && code !== INTL_FALLBACK) {
        var cachedHit = getCachedTranslation(code, key);
        if (cachedHit) return cachedHit;
      }
      if (intlDict && intlDict[key]) return intlDict[key];
      if (code === DEFAULT_LANG || !key) return null;
      // Dynamic count & template phrases (Websites & AI Skills)
      var m;
      if ((m = key.match(/^Tất cả thể loại \(([^)]+)\)$/))) return 'All categories (' + m[1] + ')';
      if ((m = key.match(/^Tất cả \(([^)]+)\)$/))) return 'All (' + m[1] + ')';
      if ((m = key.match(/^Tìm thấy (.+) \/ (.+) bộ Skill$/))) return 'Found ' + m[1] + ' / ' + m[2] + ' Skill Sets';
      if ((m = key.match(/^Toàn kho: hiển thị (\d+) \/ ([\d.,]+) trang \(Tổng kho: ([\d.,]+)\)$/))) {
        return 'Catalog: showing ' + m[1] + ' / ' + m[2].replace(/\./g, ',') + ' sites (Total: ' + m[3].replace(/\./g, ',') + ')';
      }
      if ((m = key.match(/^Hiển thị (\d+) \/ ([\d.,]+) trang/))) {
        return key.replace('Hiển thị', 'Showing').replace('trang', 'sites').replace('Tổng kho:', 'Total:');
      }
      if ((m = key.match(/^(.+) \(([\d.,]+)\)$/))) {
        var base = (dict && dict[m[1]]) || (intlDict && intlDict[m[1]]);
        if (base) return base + ' (' + m[2] + ')';
      }
      return null;
    }

    // 1. Walk text nodes in main workspace & restore/translate cleanly
    var root = document.querySelector('main') || document.body;
    if (root && document.createTreeWalker) {
      var walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, null);
      var node;
      while ((node = walker.nextNode())) {
        if (isSkippedForWalk(node)) continue;
        var raw = node.nodeValue;
        if (!raw) continue;
        var trimmed = raw.trim();
        if (!trimmed || trimmed.length > 260) continue;

        if (!origTextMap.has(node)) {
          origTextMap.set(node, { raw: raw, trimmed: trimmed });
        }
        var orig = origTextMap.get(node);
        if (isVi) {
          if (node.nodeValue !== orig.raw) node.nodeValue = orig.raw;
        } else {
          var hasNative = Boolean(dict && dict[orig.trimmed]);
          var hasCached = (code !== DEFAULT_LANG && code !== INTL_FALLBACK) ? Boolean(getCachedTranslation(code, orig.trimmed)) : false;
          var hit = resolveDict(orig.trimmed);
          if (hit) {
            var lead = orig.raw.slice(0, orig.raw.indexOf(orig.trimmed));
            var tail = orig.raw.slice(orig.raw.indexOf(orig.trimmed) + orig.trimmed.length);
            var nextVal = lead + hit + tail;
            if (node.nodeValue !== nextVal) node.nodeValue = nextVal;
          } else if (node.nodeValue !== orig.raw) {
            node.nodeValue = orig.raw;
          }
          if (code !== DEFAULT_LANG && code !== INTL_FALLBACK && !hasNative && !hasCached && isVisibleInActiveView(node.parentElement)) {
            enqueueAutoTranslate(code, orig.trimmed, node, orig);
          }
          continue;
        }

      }
    }

    // 2. Translate placeholders & titles across all inputs/buttons
    document.querySelectorAll('input[placeholder], textarea[placeholder]').forEach(function (el) {
      if (el.id === 'sidebar-filter') return;
      if (!origPlaceholderMap.has(el)) origPlaceholderMap.set(el, el.getAttribute('placeholder') || '');
      var origPh = origPlaceholderMap.get(el);
      if (isVi) {
        el.setAttribute('placeholder', origPh);
      } else {
        var phHit = resolveDict(origPh);
        el.setAttribute('placeholder', phHit || origPh);
      }

    });

    // 1b. Translate <option> text (skip #set-lang) and refresh custom <select> trigger text
    document.querySelectorAll('select:not(#set-lang) option').forEach(function (opt) {
      if (!origTextMap.has(opt)) {
        origTextMap.set(opt, { raw: opt.textContent, trimmed: (opt.textContent || '').trim() });
      }
      var o = origTextMap.get(opt);
      if (isVi) {
        if (opt.textContent !== o.raw) opt.textContent = o.raw;
      } else {
        var oHit = resolveDict(o.trimmed);
        if (oHit && opt.textContent !== oHit) opt.textContent = oHit;
      }
    });
    document.querySelectorAll('select:not(#set-lang)').forEach(function (sel) {
      var wrap = sel.nextElementSibling;
      if (wrap && wrap.classList && wrap.classList.contains('tnt-cs')) {
        var lbl = wrap.querySelector('.tnt-cs-label');
        var curOpt = sel.options[sel.selectedIndex];
        if (lbl && curOpt) lbl.textContent = curOpt.textContent;
      }
    });
    document.querySelectorAll('.tnt-cs-option').forEach(function (el) {
      var lblNode = el.childNodes && el.childNodes[0];
      if (lblNode && lblNode.nodeType === 3 && !origTextMap.has(lblNode)) {
        origTextMap.set(lblNode, { raw: lblNode.nodeValue, trimmed: lblNode.nodeValue.trim() });
      }
      var txtNode = el.childNodes && el.childNodes[0];
      if (txtNode && origTextMap.has(txtNode)) {
        var mo = origTextMap.get(txtNode);
        if (isVi) {
          if (txtNode.nodeValue !== mo.raw) txtNode.nodeValue = mo.raw;
        } else {
          var mHit = resolveDict(mo.trimmed);
          if (mHit && txtNode.nodeValue !== mHit) txtNode.nodeValue = mHit;
        }
      }
    });

    document.querySelectorAll('[title]').forEach(function (el) {
      if (el.id === 'tnt-lang-toggle' || el.id === 'desktop-sidebar-toggle' || el.id === 'desktop-sidebar-open' || el.id === 'sidebar-filter-clear') return;
      if (!origTitleMap.has(el)) origTitleMap.set(el, el.getAttribute('title') || '');
      var origT = origTitleMap.get(el);
      if (isVi) {
        el.setAttribute('title', origT);
      } else {
        var tHit = resolveDict(origT);
        el.setAttribute('title', tHit || origT);
      }

    });
  }


  var _i18nObserverInstalled = false;
  var _i18nRaf = 0;
  var _i18nBusy = false;
  function ensureDynamicObserver() {
    if (_i18nObserverInstalled || !window.MutationObserver || !document.body) return;
    _i18nObserverInstalled = true;
    var obs = new MutationObserver(function () {
      if (_i18nBusy || currentLang === DEFAULT_LANG) return;
      if (_i18nRaf) return;
      _i18nRaf = requestAnimationFrame(function () {
        _i18nRaf = 0;
        if (currentLang === DEFAULT_LANG) return;
        _i18nBusy = true;
        try {
          applyDictionaryToWholePage(getPack(currentLang), currentLang);
        } finally {
          _i18nBusy = false;
        }
      });
    });
    obs.observe(document.body, { childList: true, subtree: true });
    document.addEventListener('click', function (ev) {
      if (currentLang === DEFAULT_LANG || currentLang === INTL_FALLBACK) return;
      var hit = ev.target && ev.target.closest ? ev.target.closest('#sidebar-nav [data-tool], [data-home-tool], .tnt-tab-btn') : null;
      if (!hit) return;
      setTimeout(function () {
        if (currentLang === DEFAULT_LANG || currentLang === INTL_FALLBACK) return;
        _i18nBusy = true;
        try { applyDictionaryToWholePage(getPack(currentLang), currentLang); }
        finally { _i18nBusy = false; }
      }, 60);
    }, true);
  }

  function applyPackToDOM(code) {
    var meta = findMeta(code) || LANG_REGISTRY[0];
    var pack = getPack(code);
    if (!pack) return;

    currentLang = meta.code;
    currentMeta = meta;
    autoQueue.length = 0;
    autoQueuedSet = Object.create(null);

    document.documentElement.lang = meta.code;
    document.documentElement.dir = meta.dir || 'ltr';

    var ui = pack.ui || {};
    var groups = pack.groups || {};
    var tools = pack.tools || {};

    // 1. Thanh tìm kiếm nhanh ở Sidebar
    var sf = document.getElementById('sidebar-filter');
    if (sf && ui.searchPlaceholder) sf.placeholder = ui.searchPlaceholder;
    var sfc = document.getElementById('sidebar-filter-clear');
    if (sfc && ui.clearSearch) {
      sfc.title = ui.clearSearch;
      sfc.setAttribute('aria-label', ui.clearSearch);
    }

    // 2. Nút thu gọn / mở rộng Sidebar Desktop
    var sbClose = document.getElementById('desktop-sidebar-toggle');
    if (sbClose && ui.collapseSidebar) {
      sbClose.title = ui.collapseSidebar;
      sbClose.setAttribute('aria-label', ui.collapseSidebar);
    }
    var sbOpen = document.getElementById('desktop-sidebar-open');
    if (sbOpen && ui.expandSidebar) {
      sbOpen.title = ui.expandSidebar;
      sbOpen.setAttribute('aria-label', ui.expandSidebar);
    }

    // 3. Nhãn các nhóm trong Sidebar
    document.querySelectorAll('#sidebar-nav .nav-group > div:first-child').forEach(function (el) {
      if (!origGroupMap.has(el)) {
        origGroupMap.set(el, el.textContent.trim());
      }
      var orig = origGroupMap.get(el);
      var key = GROUP_KEY_BY_VI[orig];
      if (key && groups[key]) {
        el.textContent = groups[key];
      } else {
        el.textContent = orig;
      }
    });

    // 4. Nhãn tất cả nút tiện ích trong Sidebar (41 nút)
    document.querySelectorAll('#sidebar-nav .nav-item[data-tool]').forEach(function (btn) {
      var id = btn.getAttribute('data-tool');
      var span = btn.querySelector('span');
      if (!span) return;
      if (!origToolMap.has(span)) {
        origToolMap.set(span, span.textContent.trim());
      }
      span.textContent = tools[id] || origToolMap.get(span);
    });

    // 5. Nút Quay về Trang chủ trên thanh Top Bar
    var backBtn = document.getElementById('back-home-btn');
    if (backBtn) {
      var backSpan = backBtn.querySelector('span');
      if (backSpan && ui.backHome) backSpan.textContent = ui.backHome;
    }

    // 6. Breadcrumb hiện tại
    var activeNav = document.querySelector('#sidebar-nav .nav-item.active, #sidebar-nav .nav-item.bg-indigo-600, #sidebar-nav .nav-item.bg-indigo-50');
    var activeToolId = activeNav ? activeNav.getAttribute('data-tool') : null;
    if (!activeToolId) {
      var shownPanel = document.querySelector('.tool-panel.active');
      if (shownPanel && shownPanel.id) {
        activeToolId = shownPanel.id.replace(/^panel-/, '');
      }
    }
    var bcTitle = document.getElementById('breadcrumb-title');
    if (bcTitle && activeToolId && tools[activeToolId]) {
      bcTitle.textContent = tools[activeToolId];
    }
    var bcGroup = document.getElementById('breadcrumb-group');
    if (bcGroup && activeToolId === 'home' && groups.overview) {
      bcGroup.textContent = groups.overview;
    } else if (bcGroup && activeToolId && window.APP_DATA && Array.isArray(window.APP_DATA.TOOLS_META)) {
      var m = window.APP_DATA.TOOLS_META.find(function (item) { return item.id === activeToolId; });
      if (m && m.groupName) {
        var gk = GROUP_KEY_BY_VI[m.groupName];
        bcGroup.textContent = (gk && groups[gk]) ? groups[gk] : m.groupName;
      }
    }

    // 7. Mục Ngôn ngữ trong trang Cài đặt
    var langPane = document.querySelector('[data-set-pane="language"]');
    if (langPane) {
      var h2 = langPane.querySelector('.set-heading');
      var sub = langPane.querySelector('.set-sub');
      var lbl = langPane.querySelector('.set-row-label');
      var desc = langPane.querySelector('.set-row-desc');
      if (h2 && ui.langTitle) h2.textContent = ui.langTitle;
      if (sub && ui.langSub) sub.textContent = ui.langSub;
      if (lbl && ui.langLabel) lbl.textContent = ui.langLabel;
      if (desc && ui.langDesc) desc.textContent = ui.langDesc;
    }

    var langNote = document.getElementById('set-lang-note');
    if (langNote && ui.langNote) {
      langNote.textContent = meta.flag + ' ' + meta.name + ' — ' + ui.langNote;
    }

    // 8. Đồng bộ dropdown #set-lang trong Cài đặt (dùng cờ chặn lặp vô hạn)
    var setSelect = document.getElementById('set-lang');
    if (setSelect && setSelect.value !== meta.code) {
      syncingSelect = true;
      setSelect.value = meta.code;
      setSelect.dispatchEvent(new Event('change', { bubbles: true }));
      syncingSelect = false;
    }

    // 9. Đồng bộ nút lá cờ ở Top Bar & cập nhật nhãn menu
    updateTopSwitcherUI();

    // 9a. Dịch phần Hero Trang chủ (huy hiệu + mô tả)
    var homeSection = document.getElementById('panel-home');
    if (homeSection) {
      var heroBadge = homeSection.querySelector('.rounded-2xl span');
      if (heroBadge && ui.homeHeroBadge) {
        // Giữ lại icon nếu có
        var badgeIcon = heroBadge.querySelector('svg, i');
        heroBadge.textContent = '';
        if (badgeIcon) heroBadge.appendChild(badgeIcon);
        heroBadge.appendChild(document.createTextNode(' ' + ui.homeHeroBadge));
      }
      var heroP = homeSection.querySelector('.rounded-2xl p');
      if (heroP && ui.homeHeroSub) heroP.textContent = ui.homeHeroSub;
      var catTitleMap = {
        'all': (ui.allCat || (meta.code === 'vi' ? 'Tất cả' : (groups.overview || 'All'))),
        'search-lang': groups.search_lang,
        'ai-media': groups.ai_media,
        'study': groups.study_dev,
        'science': groups.math_sci,
        'design-dev': groups.design_office
      };
      var totalTools = (window.APP_DATA && Array.isArray(window.APP_DATA.TOOLS_META))
        ? window.APP_DATA.TOOLS_META.length
        : 40;
      homeSection.querySelectorAll('.home-cat-btn').forEach(function (btn) {
        var cat = btn.getAttribute('data-cat');
        if (cat === 'all') {
          btn.textContent = (catTitleMap.all || 'All') + ' (' + totalTools + ')';
        } else if (catTitleMap[cat]) {
          btn.textContent = catTitleMap[cat];
        }
      });

      var h3 = homeSection.querySelector('h3');
      if (h3 && (ui.homeAllTitle || groups.overview)) {
        h3.textContent = ui.homeAllTitle || (meta.code === 'vi' ? 'Tất cả phân mục tiện ích' : groups.overview);
      }

      var jumpMap = {
        'web-search': tools['web-search'],
        'study-hub': tools['study-hub'],
        'color-studio': tools['color-studio']
      };
      homeSection.querySelectorAll('[data-jump]').forEach(function (btn) {
        var target = btn.getAttribute('data-jump');
        if (jumpMap[target]) btn.textContent = jumpMap[target];
      });
    }

    // 9c. Vẽ lại toàn bộ 40 thẻ tiện ích ở Trang chủ theo ngôn ngữ mới (không reload trang)
    if (window.TntMainApp && typeof window.TntMainApp.renderHomeCards === 'function') {
      window.TntMainApp.renderHomeCards(window.TntMainApp.getCurrentHomeFilter());
    }

    // 9d. Quét dịch toàn trang các nút, nhãn, tiêu đề, placeholder bằng từ điển của gói ngôn ngữ
    applyDictionaryToWholePage(pack, meta.code);

    // 10. Đồng bộ tên các tab đang mở (KHÔNG đóng/reset tab!)
    if (window.TntWorkspaceTabs && typeof window.TntWorkspaceTabs.refreshLabels === 'function') {
      window.TntWorkspaceTabs.refreshLabels();
    }

    // 11. Phát sự kiện để tiện ích khác tự cập nhật nếu cần
    document.dispatchEvent(new CustomEvent('tnt:lang-changed', {
      detail: { code: meta.code, flag: meta.flag, name: meta.name, dir: meta.dir }
    }));
  }

  function populateSettingsSelect() {
    var sel = document.getElementById('set-lang');
    if (!sel) return;
    sel.textContent = '';
    LANG_REGISTRY.forEach(function (item) {
      var opt = document.createElement('option');
      opt.value = item.code;
      opt.textContent = item.flag + ' ' + item.name;
      if (item.code === currentLang) opt.selected = true;
      sel.appendChild(opt);
    });
    sel.addEventListener('change', function () {
      if (syncingSelect) return;
      if (sel.value && sel.value !== currentLang) {
        switchLang(sel.value, true);
      }
    });
  }

  var topBtn = null;
  var topMenu = null;

  function updateTopSwitcherUI() {
    if (topBtn) {
      var flagEl = topBtn.querySelector('.tnt-lang-flag');
      var nameEl = topBtn.querySelector('.tnt-lang-label-name');
      if (flagEl) flagEl.textContent = currentMeta.flag;
      if (nameEl) nameEl.textContent = currentMeta.name;
      topBtn.title = currentMeta.flag + ' ' + currentMeta.name;
    }
    if (topMenu) {
      var head = topMenu.querySelector('.tnt-lang-menu-head');
      var pack = getPack(currentLang);
      if (head && pack && pack.ui && pack.ui.langTitle) {
        head.textContent = pack.ui.langTitle + ' (20)';
      }
      topMenu.querySelectorAll('.tnt-lang-option').forEach(function (btn) {
        var isAct = btn.getAttribute('data-lang') === currentLang;
        btn.classList.toggle('is-active', isAct);
        var check = btn.querySelector('.tnt-lang-opt-check');
        if (check) check.textContent = isAct ? '✓' : '';
      });
    }
  }

  function mountTopSwitcher() {
    // Đã chuyển việc chọn ngôn ngữ hoàn toàn vào Cài đặt -> Ngôn ngữ (không hiển thị trên thanh trên cùng)
    var existing = document.querySelectorAll('.tnt-lang-wrap');
    existing.forEach(function (el) { el.remove(); });
    return;
    var backBtn = document.getElementById('back-home-btn');
    var container = backBtn ? backBtn.parentElement : null;
    if (!container || container.querySelector('.tnt-lang-wrap')) return;

    var wrap = document.createElement('div');
    wrap.className = 'tnt-lang-wrap';

    topBtn = document.createElement('button');
    topBtn.type = 'button';
    topBtn.id = 'tnt-lang-toggle';
    topBtn.className = 'tnt-lang-btn';
    topBtn.setAttribute('aria-haspopup', 'listbox');
    topBtn.setAttribute('aria-expanded', 'false');

    var flagSpan = document.createElement('span');
    flagSpan.className = 'tnt-lang-flag';
    flagSpan.textContent = currentMeta.flag;

    var nameSpan = document.createElement('span');
    nameSpan.className = 'tnt-lang-label-name';
    nameSpan.textContent = currentMeta.name;

    var caretSpan = document.createElement('span');
    caretSpan.className = 'tnt-lang-caret';
    caretSpan.textContent = '▾';

    topBtn.appendChild(flagSpan);
    topBtn.appendChild(nameSpan);
    topBtn.appendChild(caretSpan);

    topMenu = document.createElement('div');
    topMenu.className = 'tnt-lang-menu';
    topMenu.setAttribute('role', 'listbox');

    var head = document.createElement('div');
    head.className = 'tnt-lang-menu-head';
    head.textContent = 'Ngôn ngữ (20)';
    topMenu.appendChild(head);

    LANG_REGISTRY.forEach(function (item) {
      var opt = document.createElement('button');
      opt.type = 'button';
      opt.className = 'tnt-lang-option' + (item.code === currentLang ? ' is-active' : '');
      opt.setAttribute('role', 'option');
      opt.setAttribute('data-lang', item.code);

      var left = document.createElement('span');
      left.className = 'tnt-lang-opt-left';

      var f = document.createElement('span');
      f.className = 'tnt-lang-flag';
      f.textContent = item.flag;

      var label = document.createElement('span');
      label.textContent = item.name;

      left.appendChild(f);
      left.appendChild(label);

      var check = document.createElement('span');
      check.className = 'tnt-lang-opt-check';
      check.textContent = item.code === currentLang ? '✓' : '';

      opt.appendChild(left);
      opt.appendChild(check);

      opt.addEventListener('click', function (e) {
        e.stopPropagation();
        closeMenu();
        switchLang(item.code, true);
      });

      topMenu.appendChild(opt);
    });

    function closeMenu() {
      topMenu.classList.remove('is-open');
      topBtn.setAttribute('aria-expanded', 'false');
    }

    topBtn.addEventListener('click', function (e) {
      e.stopPropagation();
      var open = topMenu.classList.toggle('is-open');
      topBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
    });

    document.addEventListener('click', function (e) {
      if (!wrap.contains(e.target)) closeMenu();
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') closeMenu();
    });

    wrap.appendChild(topBtn);
    wrap.appendChild(topMenu);
    container.insertBefore(wrap, backBtn);
  }

  function switchLang(code, saveChoice) {
    var target = findMeta(code) ? code : INTL_FALLBACK;
    if (saveChoice) {
      try {
        localStorage.setItem(STORAGE_KEY, target);
      } catch (_) { /* ignore */ }
    }
    var needIntl = target !== DEFAULT_LANG && target !== INTL_FALLBACK;
    var loader = needIntl ? Promise.all([loadPack(target), loadPack(INTL_FALLBACK)]) : loadPack(target);
    return loader.then(function (res) {
      var loaded = needIntl ? res[0] : res;
      var finalCode = loaded ? target : (packs[INTL_FALLBACK] ? INTL_FALLBACK : DEFAULT_LANG);
      requestAnimationFrame(function () {
        applyPackToDOM(finalCode);
        if (saveChoice) {
          var meta = findMeta(finalCode);
          var pack = getPack(finalCode);
          var msg = (pack && pack.ui && pack.ui.switchedToast)
            ? pack.ui.switchedToast.replace('{lang}', meta.flag + ' ' + meta.name)
            : meta.flag + ' ' + meta.name;
          showToast(msg);
        }
      });
      return finalCode;
    });
  }

  window.TNT_I18N = {
    registry: LANG_REGISTRY,
    register: function (code, data) {
      packs[code] = data;
    },
    getLang: function () {
      return currentLang;
    },
    getMeta: function () {
      return currentMeta;
    },
    getDetectedReason: function () {
      return detectedReason;
    },
    getToolDesc: function (id, fallback) {
      var p = getPack(currentLang);
      if (p && p.descs && p.descs[id]) return p.descs[id];
      if (currentLang !== DEFAULT_LANG && packs[INTL_FALLBACK] && packs[INTL_FALLBACK].descs && packs[INTL_FALLBACK].descs[id]) {
        return packs[INTL_FALLBACK].descs[id];
      }
      return fallback;
    },
    getToolTitle: function (id, fallback) {
      var p = getPack(currentLang);
      return (p && p.tools && p.tools[id]) ? p.tools[id] : fallback;
    },
    getGroupTitle: function (viName) {
      var p = getPack(currentLang);
      var key = GROUP_KEY_BY_VI[viName];
      return (key && p && p.groups && p.groups[key]) ? p.groups[key] : viName;
    },
    t: function (key, fallback) {
      var p = getPack(currentLang);
      if (p && p.ui && p.ui[key]) return p.ui[key];
      if (key === 'openSection') {
        return currentLang === 'vi' ? 'Mở phân mục' : 'Open tool';
      }
      return fallback || key;
    },
    switchLang: switchLang
  };

  function boot() {
    var initCode = detectInitialLang();
    currentLang = initCode;
    currentMeta = findMeta(initCode) || LANG_REGISTRY[0];
    populateSettingsSelect();
    mountTopSwitcher();
    // Chỉ nạp đúng 1 file ngôn ngữ cần dùng lúc mở trang để giảm lag tối đa
    var bootNeedIntl = initCode !== DEFAULT_LANG && initCode !== INTL_FALLBACK;
    var bootPromise = bootNeedIntl
      ? Promise.all([loadPack(initCode), loadPack(INTL_FALLBACK)])
      : loadPack(initCode);
    bootPromise.then(function (res) {
      var loaded = bootNeedIntl ? res[0] : res;
      if (!loaded && initCode !== INTL_FALLBACK) {
        return loadPack(INTL_FALLBACK).then(function () {
          requestAnimationFrame(function () { applyPackToDOM(INTL_FALLBACK); });
        });
      }
      requestAnimationFrame(function () { applyPackToDOM(initCode); });
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();
