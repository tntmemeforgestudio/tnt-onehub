/* ============================================================================
 * TNT Security Shield v1.0.0
 * Phát triển bởi TNT MemeForgeStudio (© 2026) — Chạy 100% cục bộ trong trình duyệt.
 * Nguyên tắc:
 *  - Quét TRỰC TIẾP trên DOM & API trình duyệt thực tế tại thời điểm bấm quét.
 *  - Khai báo trung thực mọi phát hiện, không giấu cảnh báo.
 *  - KHÔNG lưu lịch sử quét hay kết quả quét vào localStorage / sessionStorage.
 * ============================================================================ */
(function () {
  'use strict';

  var VERSION = '1.0.0';

  // Trạng thái bảo vệ phiên hiện tại (chỉ giữ trong RAM, không lưu trữ kết quả quét)
  var cfg = {
    blockInsecureHttp: true,
    warnBeforeUnload: false
  };

  function setStatus(el, text, level) {
    if (!el) return;
    el.textContent = text;
    el.classList.remove('is-ok', 'is-warn', 'is-bad');
    if (level === 'ok') el.classList.add('is-ok');
    else if (level === 'warn') el.classList.add('is-warn');
    else if (level === 'bad') el.classList.add('is-bad');
  }

  function scanLocalStorageReal() {
    var keyPattern = /(password|passwd|api[_-]?key|secret|private[_-]?key|access[_-]?token|bearer)/i;
    var jwtPattern = /^eyJ[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,}\./;
    var totalKeys = 0;
    var totalBytes = 0;
    var suspect = [];

    try {
      totalKeys = localStorage.length;
      for (var i = 0; i < totalKeys; i++) {
        var k = localStorage.key(i) || '';
        var v = localStorage.getItem(k) || '';
        totalBytes += (k.length + v.length) * 2;
        if (keyPattern.test(k) || jwtPattern.test(v)) {
          suspect.push(k);
        }
      }
    } catch (err) {
      return { error: true, totalKeys: 0, kb: '0.0', suspect: [] };
    }

    return {
      error: false,
      totalKeys: totalKeys,
      kb: (totalBytes / 1024).toFixed(1),
      suspect: suspect
    };
  }

  function countInsecureHttpReal() {
    var badLinks = 0;
    var badAssets = 0;
    function isLocal(url) {
      return url.indexOf('http://localhost') === 0 || url.indexOf('http://127.0.0.1') === 0;
    }

    document.querySelectorAll('a[href^="http://"]').forEach(function (a) {
      var href = a.getAttribute('href') || '';
      if (!isLocal(href)) badLinks++;
    });

    document.querySelectorAll('img[src^="http://"], script[src^="http://"], link[href^="http://"], iframe[src^="http://"]').forEach(function (el) {
      var url = el.getAttribute('src') || el.getAttribute('href') || '';
      if (!isLocal(url)) badAssets++;
    });

    return { badLinks: badLinks, badAssets: badAssets };
  }

  function countInlineCodeReal() {
    var handlerSel = '[onclick],[onerror],[onload],[onmouseover],[onsubmit],[onchange],[oninput],[onkeydown],[onkeyup]';
    var inlineHandlers = document.querySelectorAll(handlerSel).length;
    var inlineScripts = 0;
    document.querySelectorAll('script').forEach(function (s) {
      if (!s.getAttribute('src') && (s.textContent || '').trim().length > 0) {
        inlineScripts++;
      }
    });
    return { inlineHandlers: inlineHandlers, inlineScripts: inlineScripts };
  }

  function runAudit() {
    var protoEl = document.getElementById('tnt-sec-proto');
    var cspEl = document.getElementById('tnt-sec-csp');
    var storeEl = document.getElementById('tnt-sec-storage');
    var linksEl = document.getElementById('tnt-sec-links');
    var codeEl = document.getElementById('tnt-sec-code');
    var permEl = document.getElementById('tnt-sec-perm');
    var timeEl = document.getElementById('tnt-sec-time');

    var issues = 0;

    // 1. Giao thức kết nối & Secure Context thực tế
    var proto = window.location.protocol;
    var isSecure = !!window.isSecureContext;
    if (proto === 'https:') {
      setStatus(protoEl, 'HTTPS (Secure Context: ' + (isSecure ? 'Có' : 'Không') + ')', isSecure ? 'ok' : 'warn');
    } else if (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1') {
      setStatus(protoEl, 'Localhost (' + proto + '// — môi trường thử nghiệm)', 'warn');
    } else if (proto === 'file:') {
      setStatus(protoEl, 'Mở tệp cục bộ (file:// — chưa có HTTPS)', 'warn');
    } else {
      issues++;
      setStatus(protoEl, 'HTTP chưa mã hóa (không an toàn)', 'bad');
    }

    // 2. Chính sách CSP thực tế trên DOM (khai báo trung thực)
    var metaCsp = document.querySelector('meta[http-equiv="Content-Security-Policy"]');
    if (metaCsp && (metaCsp.getAttribute('content') || '').trim()) {
      var cspVal = metaCsp.getAttribute('content') || '';
      var hasUnsafeEval = cspVal.indexOf("'unsafe-eval'") !== -1;
      if (hasUnsafeEval) {
        issues++;
        setStatus(cspEl, 'Có <meta> CSP nhưng chứa unsafe-eval', 'bad');
      } else {
        setStatus(cspEl, 'Đã phát hiện thẻ <meta> CSP hợp lệ', 'ok');
      }
    } else {
      setStatus(cspEl, 'Chưa có <meta> CSP trong DOM (HTTP header không đọc được từ JS)', 'warn');
    }

    // 3. Quét trực tiếp toàn bộ khóa localStorage thực tế
    var store = scanLocalStorageReal();
    if (store.error) {
      setStatus(storeEl, 'Trình duyệt chặn truy cập localStorage', 'warn');
    } else if (store.suspect.length > 0) {
      issues++;
      setStatus(storeEl, store.totalKeys + ' khóa (' + store.kb + ' KB) — Nghi ngờ: ' + store.suspect.slice(0, 3).join(', '), 'bad');
    } else {
      setStatus(storeEl, store.totalKeys + ' khóa (' + store.kb + ' KB) — 0 khóa nghi ngờ mật khẩu/token', 'ok');
    }

    // 4. Liên kết & tài nguyên ngoài dùng http:// không mã hóa
    var httpCheck = countInsecureHttpReal();
    if (httpCheck.badLinks === 0 && httpCheck.badAssets === 0) {
      setStatus(linksEl, '0 liên kết / 0 tài nguyên http://', 'ok');
    } else {
      issues++;
      setStatus(linksEl, httpCheck.badLinks + ' liên kết, ' + httpCheck.badAssets + ' tài nguyên http://', 'bad');
    }

    // 5. Kiểm tra DOM thực tế: inline handler & inline script
    var code = countInlineCodeReal();
    if (code.inlineHandlers === 0 && code.inlineScripts === 0) {
      setStatus(codeEl, '0 inline handler • 0 thẻ <script> nội tuyến', 'ok');
    } else {
      var parts = [];
      parts.push(code.inlineHandlers + ' inline handler');
      parts.push(code.inlineScripts + ' inline <script>');
      var lvl = code.inlineHandlers > 0 ? 'bad' : 'warn';
      if (code.inlineHandlers > 0) issues++;
      setStatus(codeEl, parts.join(' • '), lvl);
    }

    // 6. Quyền thiết bị thực tế từ trình duyệt (không dùng bộ nhớ đệm)
    if (navigator.permissions && navigator.permissions.query) {
      Promise.all([
        navigator.permissions.query({ name: 'microphone' }).catch(function () { return null; }),
        navigator.permissions.query({ name: 'camera' }).catch(function () { return null; }),
        navigator.permissions.query({ name: 'clipboard-read' }).catch(function () { return null; })
      ]).then(function (res) {
        var map = { granted: 'Đã bật', denied: 'Chặn', prompt: 'Hỏi', unknown: '—' };
        var mic = res[0] ? res[0].state : 'unknown';
        var cam = res[1] ? res[1].state : 'unknown';
        var clip = res[2] ? res[2].state : 'unknown';
        var lvl = (mic === 'granted' || cam === 'granted') ? 'warn' : 'ok';
        var txt = 'Mic: ' + map[mic] + ' • Cam: ' + map[cam];
        if (clip !== 'unknown') txt += ' • Clipboard: ' + map[clip];
        setStatus(permEl, txt, lvl);
      });
    } else {
      setStatus(permEl, 'Trình duyệt không hỗ trợ Permissions API', 'warn');
    }

    if (timeEl) {
      var now = new Date();
      var summary = issues === 0 ? 'không thấy lỗi nghiêm trọng' : (issues + ' mục cần chú ý');
      timeEl.textContent = 'Quét trực tiếp lúc ' + now.toLocaleTimeString('vi-VN') + ' (' + summary + ') — Không lưu trữ kết quả quét.';
    }
  }

  // Bảo vệ liên kết ngoài http:// không mã hóa
  document.addEventListener('click', function (e) {
    if (!cfg.blockInsecureHttp) return;
    var a = e.target && e.target.closest ? e.target.closest('a[href]') : null;
    if (!a) return;
    var href = a.getAttribute('href') || '';
    if (href.indexOf('http://') === 0 &&
        href.indexOf('http://localhost') !== 0 &&
        href.indexOf('http://127.0.0.1') !== 0) {
      var ok = window.confirm(
        'TNT Security Shield v' + VERSION + '\n\nLiên kết này dùng giao thức HTTP không mã hóa:\n' +
        href + '\n\nBạn vẫn muốn mở?'
      );
      if (!ok) {
        e.preventDefault();
        e.stopPropagation();
      }
    }
  }, true);

  // Cảnh báo tùy chọn trước khi đóng tab
  window.addEventListener('beforeunload', function (e) {
    if (!cfg.warnBeforeUnload) return;
    e.preventDefault();
    e.returnValue = '';
  });

  // ===== CÔNG TẮC QUYỀN TÙY CHỌN (Mic / Cam / Screen / Clipboard) =====
  var PERM_KEY = 'tnt_perm_prefs_v1';
  var permPrefs = { mic: false, cam: false, screen: true, clip: true };

  function loadPermPrefs() {
    try {
      var raw = localStorage.getItem(PERM_KEY);
      if (raw) {
        var p = JSON.parse(raw);
        ['mic', 'cam', 'screen', 'clip'].forEach(function (k) {
          if (typeof p[k] === 'boolean') permPrefs[k] = p[k];
        });
      }
    } catch (_) { /* ignore */ }
  }

  function savePermPrefs() {
    try {
      localStorage.setItem(PERM_KEY, JSON.stringify(permPrefs));
    } catch (_) { /* ignore */ }
  }

  function setDesc(id, text) {
    var el = document.getElementById(id);
    if (el) el.textContent = text;
  }

  function syncPermissionToggles() {
    loadPermPrefs();
    var micCb = document.getElementById('tnt-perm-toggle-mic');
    var camCb = document.getElementById('tnt-perm-toggle-cam');
    var scrCb = document.getElementById('tnt-perm-toggle-screen');
    var clpCb = document.getElementById('tnt-perm-toggle-clip');

    if (scrCb) scrCb.checked = !!permPrefs.screen;
    if (clpCb) clpCb.checked = !!permPrefs.clip;

    if (navigator.permissions && navigator.permissions.query) {
      navigator.permissions.query({ name: 'microphone' }).then(function (st) {
        if (micCb) micCb.checked = st.state === 'granted';
        if (st.state === 'granted') setDesc('tnt-perm-desc-mic', 'Đã cấp phép Micro — sẵn sàng thu âm & nhận diện giọng nói.');
        else if (st.state === 'denied') setDesc('tnt-perm-desc-mic', 'Đang bị chặn trong trình duyệt — hãy mở biểu tượng ổ khóa thanh địa chỉ để cho phép.');
      }).catch(function () {
        if (micCb) micCb.checked = !!permPrefs.mic;
      });
      navigator.permissions.query({ name: 'camera' }).then(function (st) {
        if (camCb) camCb.checked = st.state === 'granted';
        if (st.state === 'granted') setDesc('tnt-perm-desc-cam', 'Đã cấp phép Camera — sẵn sàng quay video & quét mã.');
        else if (st.state === 'denied') setDesc('tnt-perm-desc-cam', 'Đang bị chặn trong trình duyệt — hãy đổi lại trong cài đặt trình duyệt.');
      }).catch(function () {
        if (camCb) camCb.checked = !!permPrefs.cam;
      });
    } else {
      if (micCb) micCb.checked = !!permPrefs.mic;
      if (camCb) camCb.checked = !!permPrefs.cam;
    }

    if (micCb && !micCb.dataset.bound) {
      micCb.dataset.bound = '1';
      micCb.addEventListener('change', function () {
        if (micCb.checked) {
          if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
            micCb.checked = false;
            setDesc('tnt-perm-desc-mic', 'Trình duyệt này không hỗ trợ yêu cầu Micro tại đây.');
            return;
          }
          navigator.mediaDevices.getUserMedia({ audio: true }).then(function (stream) {
            stream.getTracks().forEach(function (t) { t.stop(); });
            permPrefs.mic = true;
            savePermPrefs();
            setDesc('tnt-perm-desc-mic', 'Đã bật & cấp phép Micro (đã tắt đèn micro ngay cho an toàn).');
            runAudit();
            var refBtn = document.getElementById('set-refresh-perm');
            if (refBtn) refBtn.click();
          }).catch(function () {
            micCb.checked = false;
            permPrefs.mic = false;
            savePermPrefs();
            setDesc('tnt-perm-desc-mic', 'Chưa được cấp phép Micro (bạn vẫn có thể bật lại trong tiện ích bất cứ lúc nào).');
            runAudit();
          });
        } else {
          permPrefs.mic = false;
          savePermPrefs();
          setDesc('tnt-perm-desc-mic', 'Đã tắt tùy chọn trong web (để thu hồi hẳn quyền đã cấp, hãy đổi trong cài đặt trình duyệt).');
          runAudit();
        }
      });
    }

    if (camCb && !camCb.dataset.bound) {
      camCb.dataset.bound = '1';
      camCb.addEventListener('change', function () {
        if (camCb.checked) {
          if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
            camCb.checked = false;
            setDesc('tnt-perm-desc-cam', 'Trình duyệt này không hỗ trợ yêu cầu Camera tại đây.');
            return;
          }
          navigator.mediaDevices.getUserMedia({ video: true }).then(function (stream) {
            stream.getTracks().forEach(function (t) { t.stop(); });
            permPrefs.cam = true;
            savePermPrefs();
            setDesc('tnt-perm-desc-cam', 'Đã bật & cấp phép Camera (đã tắt đèn cam ngay cho an toàn).');
            runAudit();
            var refBtn = document.getElementById('set-refresh-perm');
            if (refBtn) refBtn.click();
          }).catch(function () {
            camCb.checked = false;
            permPrefs.cam = false;
            savePermPrefs();
            setDesc('tnt-perm-desc-cam', 'Chưa được cấp phép Camera (bạn vẫn có thể bật lại trong tiện ích bất cứ lúc nào).');
            runAudit();
          });
        } else {
          permPrefs.cam = false;
          savePermPrefs();
          setDesc('tnt-perm-desc-cam', 'Đã tắt tùy chọn trong web (để thu hồi hẳn quyền đã cấp, hãy đổi trong cài đặt trình duyệt).');
          runAudit();
        }
      });
    }

    if (scrCb && !scrCb.dataset.bound) {
      scrCb.dataset.bound = '1';
      scrCb.addEventListener('change', function () {
        permPrefs.screen = scrCb.checked;
        savePermPrefs();
        setDesc('tnt-perm-desc-screen', scrCb.checked
          ? 'Đã bật — sẽ hỏi chọn màn hình/tab khi bạn bấm quay hoặc chụp.'
          : 'Đã tắt tùy chọn trong web (không ảnh hưởng các tiện ích khác).');
      });
    }

    if (clpCb && !clpCb.dataset.bound) {
      clpCb.dataset.bound = '1';
      clpCb.addEventListener('change', function () {
        permPrefs.clip = clpCb.checked;
        savePermPrefs();
        setDesc('tnt-perm-desc-clip', clpCb.checked
          ? 'Đã bật — hỗ trợ Dán / Dán thuần trong bảng chuột phải.'
          : 'Đã tắt tự đọc Clipboard (vẫn dán bình thường bằng Ctrl+V).');
      });
    }
  }

  function init() {
    var blockCb = document.getElementById('tnt-sec-block-http');
    var warnCb = document.getElementById('tnt-sec-warn-unload');
    var scanBtn = document.getElementById('tnt-sec-scan-btn');

    if (blockCb) {
      blockCb.checked = !!cfg.blockInsecureHttp;
      blockCb.addEventListener('change', function () {
        cfg.blockInsecureHttp = blockCb.checked;
      });
    }
    if (warnCb) {
      warnCb.checked = !!cfg.warnBeforeUnload;
      warnCb.addEventListener('change', function () {
        cfg.warnBeforeUnload = warnCb.checked;
      });
    }
    if (scanBtn) {
      scanBtn.addEventListener('click', runAudit);
    }

    syncPermissionToggles();
    setTimeout(runAudit, 350);
  }

  window.TNT_SECURITY_SHIELD = {
    version: VERSION,
    runAudit: runAudit,
    getConfig: function () { return { blockInsecureHttp: cfg.blockInsecureHttp, warnBeforeUnload: cfg.warnBeforeUnload }; }
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
