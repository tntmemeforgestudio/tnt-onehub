/* ============================================================================
 * TNT OneHub — Bảng Chuột Phải / Nhấn Giữ Thông Minh (Smart Context Menu)
 * - Desktop: chuột phải mở bảng nổi tại vị trí trỏ (Shift + chuột phải để
 *   mở menu mặc định của trình duyệt khi cần).
 * - Mobile: nhấn giữ ~500ms mở bảng gọn dạng Bottom Sheet ở cạnh dưới.
 * - Ngữ cảnh thông minh:
 *   • Trong ô tìm kiếm / nhập liệu: Sao chép, Cắt, Dán (giữ nguyên), Dán thuần
 *     (làm sạch xuống dòng), Chọn tất cả, Xóa ô, Tìm nhanh từ khóa đang chọn.
 *   • Ngoài ô nhập: Chụp màn hình, Đo tốc độ mạng nhanh (vòng tròn SVG Đỏ /
 *     Cam / Vàng / Xanh ngay tại chỗ), Sao chép vùng chọn, Đổi Sáng/Tối,
 *     Thu gọn Sidebar (máy tính), Lên đầu trang, Về Trang chủ.
 * - Không sử dụng eval / new Function (tuân thủ CSP chặt).
 * ============================================================================ */
(function () {
  'use strict';

  var SVG_NS = 'http://www.w3.org/2000/svg';
  var GAUGE_CIRCUMFERENCE = 314.16; // 2 * pi * 50

  var menuEl = null;
  var toastEl = null;
  var toastTimer = null;
  var activeTarget = null;
  var activeSelectionText = '';
  var savedSelectionRange = null;
  var savedInputSel = null;
  var isOpen = false;
  var speedAbort = null;

  // Trạng thái nhấn giữ trên điện thoại
  var lpTimer = null;
  var lpStartX = 0;
  var lpStartY = 0;
  var lpFiredAt = 0;

  function el(tag, className, text) {
    var node = document.createElement(tag);
    if (className) node.className = className;
    if (typeof text === 'string') node.textContent = text;
    return node;
  }

  function svgEl(tag, attrs) {
    var node = document.createElementNS(SVG_NS, tag);
    if (attrs) {
      Object.keys(attrs).forEach(function (k) {
        node.setAttribute(k, String(attrs[k]));
      });
    }
    return node;
  }

  function ensureToast() {
    if (toastEl) return toastEl;
    toastEl = el('div', 'tnt-ctx-toast');
    toastEl.setAttribute('role', 'status');
    toastEl.setAttribute('aria-live', 'polite');
    toastEl.style.cssText =
      'position:fixed;left:50%;bottom:24px;transform:translateX(-50%) translateY(10px);' +
      'z-index:10000;padding:8px 14px;border-radius:999px;font-size:12px;font-weight:700;' +
      'background:rgba(15,23,42,0.92);color:#fff;box-shadow:0 12px 30px rgba(0,0,0,0.28);' +
      'opacity:0;pointer-events:none;transition:opacity 0.16s ease,transform 0.16s ease;' +
      'max-width:calc(100vw - 32px);text-align:center;';
    document.body.appendChild(toastEl);
    return toastEl;
  }

  function isDarkMode() {
    return document.body.classList.contains('tnt-theme-dark') || document.documentElement.classList.contains('dark');
  }

  function showToast(msg) {
    var t = ensureToast();
    var isDark = isDarkMode();
    t.style.background = isDark ? 'rgba(244,244,245,0.95)' : 'rgba(15,23,42,0.92)';
    t.style.color = isDark ? '#000000' : '#ffffff';
    t.textContent = msg;
    t.style.opacity = '1';
    t.style.transform = 'translateX(-50%) translateY(0)';
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(function () {
      t.style.opacity = '0';
      t.style.transform = 'translateX(-50%) translateY(10px)';
    }, 2200);
  }

  function ensureMenu() {
    if (menuEl) return menuEl;
    menuEl = el('div', 'tnt-ctx-menu');
    menuEl.setAttribute('role', 'menu');
    menuEl.setAttribute('aria-label', 'Bảng hỗ trợ nhanh TNT OneHub');
    menuEl.addEventListener('contextmenu', function (e) {
      e.preventDefault();
      e.stopPropagation();
    });
    document.body.appendChild(menuEl);
    return menuEl;
  }

  function isEditable(node) {
    if (!node || node.nodeType !== 1) return false;
    var tag = node.tagName.toLowerCase();
    if (tag === 'textarea') return !node.disabled && !node.readOnly;
    if (tag === 'input') {
      var type = (node.getAttribute('type') || 'text').toLowerCase();
      var blocked = ['button', 'submit', 'reset', 'checkbox', 'radio', 'file', 'range', 'color', 'hidden', 'image'];
      return blocked.indexOf(type) === -1 && !node.disabled && !node.readOnly;
    }
    return !!node.isContentEditable;
  }

  function findEditableAncestor(node) {
    var cur = node;
    while (cur && cur !== document.body && cur !== document.documentElement) {
      if (isEditable(cur)) return cur;
      cur = cur.parentNode;
    }
    return null;
  }

  function isSearchField(node) {
    if (!node) return false;
    var type = (node.getAttribute && node.getAttribute('type') || '').toLowerCase();
    if (type === 'search') return true;
    var hint = ((node.id || '') + ' ' + (node.name || '') + ' ' + (node.placeholder || '')).toLowerCase();
    return hint.indexOf('search') !== -1 || hint.indexOf('filter') !== -1 || hint.indexOf('tìm') !== -1 || hint.indexOf('tim ') !== -1;
  }

  function captureSelection(editable) {
    savedInputSel = null;
    savedSelectionRange = null;
    activeSelectionText = '';

    if (editable && (editable.tagName.toLowerCase() === 'input' || editable.tagName.toLowerCase() === 'textarea')) {
      try {
        var s = typeof editable.selectionStart === 'number' ? editable.selectionStart : editable.value.length;
        var e = typeof editable.selectionEnd === 'number' ? editable.selectionEnd : editable.value.length;
        savedInputSel = { start: s, end: e };
        activeSelectionText = editable.value.slice(s, e);
      } catch (err) {
        activeSelectionText = '';
      }
      return;
    }

    var sel = window.getSelection ? window.getSelection() : null;
    if (sel && sel.rangeCount > 0) {
      savedSelectionRange = sel.getRangeAt(0).cloneRange();
      activeSelectionText = sel.toString();
    }
  }

  function insertTextIntoEditable(editable, text) {
    if (!editable) return false;
    var tag = editable.tagName.toLowerCase();
    editable.focus();

    if (tag === 'input' || tag === 'textarea') {
      var val = editable.value || '';
      var s = savedInputSel ? savedInputSel.start : (typeof editable.selectionStart === 'number' ? editable.selectionStart : val.length);
      var e = savedInputSel ? savedInputSel.end : (typeof editable.selectionEnd === 'number' ? editable.selectionEnd : val.length);
      var nextVal = val.slice(0, s) + text + val.slice(e);
      editable.value = nextVal;
      var caret = s + text.length;
      try {
        editable.setSelectionRange(caret, caret);
      } catch (err) { /* ignore unsupported input types */ }
      editable.dispatchEvent(new Event('input', { bubbles: true }));
      editable.dispatchEvent(new Event('change', { bubbles: true }));
      return true;
    }

    if (editable.isContentEditable) {
      var sel = window.getSelection();
      if (savedSelectionRange && sel) {
        sel.removeAllRanges();
        sel.addRange(savedSelectionRange);
      }
      if (sel && sel.rangeCount > 0) {
        var range = sel.getRangeAt(0);
        range.deleteContents();
        var textNode = document.createTextNode(text);
        range.insertNode(textNode);
        range.setStartAfter(textNode);
        range.collapse(true);
        sel.removeAllRanges();
        sel.addRange(range);
        editable.dispatchEvent(new Event('input', { bubbles: true }));
        return true;
      }
    }
    return false;
  }

  function cleanPlainText(raw) {
    return String(raw || '')
      .replace(/[\u200B-\u200D\uFEFF]/g, '')
      .replace(/[\r\n\t]+/g, ' ')
      .replace(/\s{2,}/g, ' ')
      .trim();
  }

  function copyText(text) {
    if (!text) return Promise.resolve(false);
    if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
      return navigator.clipboard.writeText(text).then(function () {
        return true;
      }).catch(function () {
        return fallbackCopy(text);
      });
    }
    return Promise.resolve(fallbackCopy(text));
  }

  function fallbackCopy(text) {
    try {
      var ta = document.createElement('textarea');
      ta.value = text;
      ta.setAttribute('readonly', '');
      ta.style.cssText = 'position:fixed;left:-9999px;top:-9999px;opacity:0;';
      document.body.appendChild(ta);
      ta.select();
      var ok = document.execCommand('copy');
      document.body.removeChild(ta);
      return !!ok;
    } catch (err) {
      return false;
    }
  }

  function readClipboard() {
    if (navigator.clipboard && typeof navigator.clipboard.readText === 'function') {
      return navigator.clipboard.readText();
    }
    return Promise.reject(new Error('Clipboard API unavailable'));
  }

  function handlePaste(editable, plainMode) {
    closeMenu();
    readClipboard().then(function (text) {
      var payload = plainMode ? cleanPlainText(text) : text;
      if (!payload) {
        showToast('Bộ nhớ tạm đang trống.');
        return;
      }
      var ok = insertTextIntoEditable(editable, payload);
      showToast(ok ? (plainMode ? 'Đã dán văn bản thuần (đã làm sạch).' : 'Đã dán nội dung.') : 'Nhấn Ctrl+V / ⌘V để dán.');
    }).catch(function () {
      try { editable.focus(); } catch (err) { /* ignore */ }
      showToast('Trình duyệt chặn đọc bộ nhớ tạm — nhấn Ctrl+V / ⌘V để dán.');
    });
  }

  function handleCopy(text, label) {
    closeMenu();
    if (!text) {
      showToast('Chưa có vùng chữ nào được chọn.');
      return;
    }
    copyText(text).then(function (ok) {
      showToast(ok ? (label || 'Đã sao chép.') : 'Không thể sao chép tự động.');
    });
  }

  function handleCut(editable) {
    var selText = activeSelectionText;
    closeMenu();
    if (!editable || !selText) {
      showToast('Chưa có vùng chữ nào để cắt.');
      return;
    }
    copyText(selText).then(function (ok) {
      if (!ok) {
        showToast('Không thể cắt — hãy dùng Ctrl+X / ⌘X.');
        return;
      }
      insertTextIntoEditable(editable, '');
      showToast('Đã cắt vùng chọn.');
    });
  }

  function handleSelectAll(editable) {
    closeMenu();
    if (!editable) return;
    editable.focus();
    var tag = editable.tagName.toLowerCase();
    if (tag === 'input' || tag === 'textarea') {
      try { editable.select(); } catch (err) { /* ignore */ }
      return;
    }
    if (editable.isContentEditable && window.getSelection) {
      var range = document.createRange();
      range.selectNodeContents(editable);
      var sel = window.getSelection();
      sel.removeAllRanges();
      sel.addRange(range);
    }
  }

  function handleClearField(editable) {
    closeMenu();
    if (!editable) return;
    var tag = editable.tagName.toLowerCase();
    if (tag === 'input' || tag === 'textarea') {
      editable.value = '';
      editable.dispatchEvent(new Event('input', { bubbles: true }));
      editable.dispatchEvent(new Event('change', { bubbles: true }));
      editable.focus();
    } else if (editable.isContentEditable) {
      editable.textContent = '';
      editable.dispatchEvent(new Event('input', { bubbles: true }));
      editable.focus();
    }
    showToast('Đã xóa nội dung ô.');
  }

  function handleQuickSearch(query) {
    closeMenu();
    var q = cleanPlainText(query);
    if (!q) return;
    var filter = document.getElementById('sidebar-filter');
    var navSearch = document.querySelector('.nav-item[data-tool="web-search"]');
    if (navSearch) {
      navSearch.click();
      setTimeout(function () {
        var wsInput = document.getElementById('ws-query');
        if (wsInput) {
          wsInput.value = q;
          wsInput.dispatchEvent(new Event('input', { bubbles: true }));
          wsInput.focus();
        } else if (filter) {
          filter.value = q;
          filter.dispatchEvent(new Event('input', { bubbles: true }));
        }
      }, 60);
      showToast('Đang tìm "' + (q.length > 26 ? q.slice(0, 26) + '…' : q) + '"');
    } else if (filter) {
      filter.value = q;
      filter.dispatchEvent(new Event('input', { bubbles: true }));
      filter.focus();
    }
  }

  function handleScreenshot() {
    closeMenu();
    if (!navigator.mediaDevices || typeof navigator.mediaDevices.getDisplayMedia !== 'function') {
      showToast('Thiết bị/trình duyệt không hỗ trợ chụp màn hình trực tiếp.');
      return;
    }
    navigator.mediaDevices.getDisplayMedia({
      video: { cursor: 'always' },
      audio: false
    }).then(function (stream) {
      var track = stream.getVideoTracks()[0];
      var video = document.createElement('video');
      video.srcObject = stream;
      video.muted = true;
      video.playsInline = true;

      return video.play().then(function () {
        return new Promise(function (resolve) {
          setTimeout(function () {
            var w = video.videoWidth || 1280;
            var h = video.videoHeight || 720;
            var canvas = document.createElement('canvas');
            canvas.width = w;
            canvas.height = h;
            var ctx = canvas.getContext('2d');
            ctx.drawImage(video, 0, 0, w, h);
            if (track) track.stop();
            stream.getTracks().forEach(function (t) { t.stop(); });
            canvas.toBlob(function (blob) {
              if (!blob) {
                showToast('Không xuất được ảnh chụp màn hình.');
                resolve();
                return;
              }
              var url = URL.createObjectURL(blob);
              var a = document.createElement('a');
              var stamp = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19);
              a.href = url;
              a.download = 'tnt-onehub-capture-' + stamp + '.png';
              document.body.appendChild(a);
              a.click();
              document.body.removeChild(a);
              setTimeout(function () { URL.revokeObjectURL(url); }, 1500);
              showToast('Đã chụp và tải ảnh PNG về máy.');
              resolve();
            }, 'image/png');
          }, 180);
        });
      });
    }).catch(function (err) {
      if (err && (err.name === 'NotAllowedError' || err.name === 'AbortError')) {
        showToast('Đã hủy chụp màn hình.');
      } else {
        showToast('Không thể chụp màn hình lúc này.');
      }
    });
  }

  function toggleTheme() {
    closeMenu();
    var isDark = isDarkMode();
    var targetBtn = document.querySelector('button[data-set-theme="' + (isDark ? 'light' : 'dark') + '"]');
    if (targetBtn) {
      targetBtn.click();
    } else {
      document.body.classList.toggle('tnt-theme-dark', !isDark);
      document.documentElement.classList.toggle('dark', !isDark);
    }
    showToast(isDark ? 'Đã chuyển sang chế độ Sáng.' : 'Đã chuyển sang chế độ Tối.');
  }

  function toggleSidebarDesktop() {
    closeMenu();
    var isCollapsed = document.documentElement.classList.contains('tnt-sidebar-collapsed');
    var btn = document.getElementById(isCollapsed ? 'desktop-sidebar-open' : 'desktop-sidebar-toggle');
    if (btn) btn.click();
  }

  function buildHeader(title, onBack) {
    var head = el('div', 'tnt-ctx-head');
    var left = el('div', '');
    left.style.cssText = 'display:inline-flex;align-items:center;gap:6px;';
    if (typeof onBack === 'function') {
      var back = el('button', 'tnt-ctx-close', '‹');
      back.type = 'button';
      back.setAttribute('aria-label', 'Quay lại');
      back.addEventListener('click', function (e) {
        e.stopPropagation();
        onBack();
      });
      left.appendChild(back);
    }
    left.appendChild(el('span', '', title));
    head.appendChild(left);

    var closeBtn = el('button', 'tnt-ctx-close', '×');
    closeBtn.type = 'button';
    closeBtn.setAttribute('aria-label', 'Đóng bảng');
    closeBtn.addEventListener('click', function (e) {
      e.stopPropagation();
      closeMenu();
    });
    head.appendChild(closeBtn);
    return head;
  }

  function addItem(list, opts) {
    var btn = el('button', 'tnt-ctx-item');
    btn.type = 'button';
    btn.setAttribute('role', 'menuitem');
    if (opts.disabled) btn.disabled = true;

    var left = el('span', 'tnt-ctx-item-left');
    var dot = el('span', 'tnt-ctx-dot');
    dot.style.background = opts.color || '#64748b';
    left.appendChild(dot);
    left.appendChild(el('span', '', opts.label));
    btn.appendChild(left);

    if (opts.hint) {
      btn.appendChild(el('span', 'tnt-ctx-hint', opts.hint));
    }
    btn.addEventListener('click', function (e) {
      e.stopPropagation();
      if (!opts.disabled && typeof opts.onClick === 'function') {
        opts.onClick();
      }
    });
    list.appendChild(btn);
  }

  function addSep(list) {
    list.appendChild(el('div', 'tnt-ctx-sep'));
  }

  // ===== ĐO TỐC ĐỘ MẠNG NHANH TẠI CHỖ (VÒNG TRÒN SVG ĐỎ/CAM/VÀNG/XANH) =====
  function classifySpeed(mbps, ping, online) {
    if (!online || mbps <= 0 || ping > 180) {
      return { color: '#ef4444', bg: 'rgba(239,68,68,0.14)', label: !online ? 'Mất kết nối' : 'Rất yếu / Chậm' };
    }
    if (mbps < 5) {
      return { color: '#ef4444', bg: 'rgba(239,68,68,0.14)', label: 'Yếu (Đỏ)' };
    }
    if (mbps < 15) {
      return { color: '#f97316', bg: 'rgba(249,115,22,0.14)', label: 'Trung bình (Cam)' };
    }
    if (mbps < 40) {
      return { color: '#eab308', bg: 'rgba(234,179,8,0.15)', label: 'Khá tốt (Vàng)' };
    }
    return { color: '#10b981', bg: 'rgba(16,185,129,0.14)', label: 'Nhanh (Xanh)' };
  }

  function renderSpeedView() {
    var m = ensureMenu();
    if (speedAbort) {
      try { speedAbort.abort(); } catch (err) { /* ignore */ }
      speedAbort = null;
    }
    m.innerHTML = '';
    m.appendChild(buildHeader('Đo tốc độ nhanh', function () {
      renderMainMenu(activeTarget);
    }));

    var wrap = el('div', 'tnt-ctx-speed');

    // Vòng tròn đo SVG (r = 50 -> chu vi = 314.16)
    var gWrap = el('div', 'tnt-gauge-wrap');
    var svg = svgEl('svg', { viewBox: '0 0 128 128', class: 'tnt-gauge-svg' });
    svg.appendChild(svgEl('circle', { cx: 64, cy: 64, r: 50, class: 'tnt-gauge-track' }));
    var arc = svgEl('circle', { cx: 64, cy: 64, r: 50, class: 'tnt-gauge-arc' });
    svg.appendChild(arc);
    gWrap.appendChild(svg);

    var center = el('div', 'tnt-gauge-center');
    var numEl = el('div', 'tnt-gauge-num', '...');
    var unitEl = el('div', 'tnt-gauge-unit', 'Mbps');
    center.appendChild(numEl);
    center.appendChild(unitEl);
    gWrap.appendChild(center);
    wrap.appendChild(gWrap);

    var statusEl = el('div', 'tnt-gauge-status', 'Đang kiểm tra…');
    wrap.appendChild(statusEl);

    var metrics = el('div', 'tnt-gauge-metrics');
    function makeCell(k) {
      var c = el('div', 'tnt-gauge-cell');
      c.appendChild(el('div', 'tnt-gauge-cell-k', k));
      var v = el('div', 'tnt-gauge-cell-v', '—');
      c.appendChild(v);
      metrics.appendChild(c);
      return v;
    }
    var pingVal = makeCell('Ping');
    var typeVal = makeCell('Kết nối');
    var stabVal = makeCell('Nguồn');
    wrap.appendChild(metrics);

    var actions = el('div', 'tnt-gauge-actions');
    var retryBtn = el('button', 'tnt-gauge-btn', 'Đo lại');
    retryBtn.type = 'button';
    retryBtn.addEventListener('click', function (e) {
      e.stopPropagation();
      runQuickProbe();
    });
    var openBtn = el('button', 'tnt-gauge-btn is-primary', 'Mở tiện ích lưu');
    openBtn.type = 'button';
    openBtn.addEventListener('click', function (e) {
      e.stopPropagation();
      closeMenu();
      var nav = document.querySelector('.nav-item[data-tool="speed-test"]');
      if (nav) nav.click();
    });
    actions.appendChild(retryBtn);
    actions.appendChild(openBtn);
    wrap.appendChild(actions);

    m.appendChild(wrap);
    clampMenuIfDesktop();

    function applyResult(mbps, ping, connLabel, sourceLabel, online) {
      var band = classifySpeed(mbps, ping, online);
      var pct = online ? Math.min(1, Math.max(0.04, mbps / 80)) : 0;
      arc.style.stroke = band.color;
      arc.style.strokeDashoffset = String((GAUGE_CIRCUMFERENCE * (1 - pct)).toFixed(2));
      numEl.textContent = online ? mbps.toFixed(1) : '0.0';
      statusEl.textContent = band.label;
      statusEl.style.color = band.color;
      statusEl.style.background = band.bg;
      pingVal.textContent = online && ping > 0 ? Math.round(ping) + ' ms' : 'Offline';
      typeVal.textContent = connLabel;
      stabVal.textContent = sourceLabel;
    }

    function runQuickProbe() {
      numEl.textContent = '...';
      statusEl.textContent = 'Đang kiểm tra…';
      statusEl.style.color = '';
      statusEl.style.background = '';
      arc.style.stroke = '#64748b';
      arc.style.strokeDashoffset = String((GAUGE_CIRCUMFERENCE * 0.85).toFixed(2));

      var online = navigator.onLine !== false;
      var conn = navigator.connection || navigator.mozConnection || navigator.webkitConnection;
      var connLabel = conn && conn.effectiveType ? conn.effectiveType.toUpperCase() : (online ? 'Online' : 'Offline');

      if (!online) {
        applyResult(0, 999, 'Offline', 'Thiết bị', false);
        return;
      }

      var baseDown = conn && typeof conn.downlink === 'number' && conn.downlink > 0 ? conn.downlink : 0;
      var baseRtt = conn && typeof conn.rtt === 'number' && conn.rtt > 0 ? conn.rtt : 0;

      // Chỉ gửi HEAD/GET nhẹ tới cùng trang nếu chạy qua http/https
      if (/^https?:$/i.test(window.location.protocol)) {
        var controller = typeof AbortController === 'function' ? new AbortController() : null;
        speedAbort = controller;
        var timer = setTimeout(function () {
          if (controller) controller.abort();
        }, 2500);
        var t0 = performance.now();
        var probeUrl = window.location.pathname + (window.location.search ? window.location.search + '&' : '?') + '_tnt_ping=' + Date.now();
        fetch(probeUrl, { method: 'HEAD', cache: 'no-store', signal: controller ? controller.signal : undefined })
          .then(function () {
            clearTimeout(timer);
            speedAbort = null;
            var rtt = Math.max(4, performance.now() - t0);
            var estMbps = baseDown > 0 ? baseDown : Math.max(2, Math.min(120, 650 / rtt));
            applyResult(estMbps, rtt, connLabel, baseDown > 0 ? 'Trình duyệt' : 'Ước tính', true);
          })
          .catch(function () {
            clearTimeout(timer);
            speedAbort = null;
            if (baseDown > 0) {
              applyResult(baseDown, baseRtt || 60, connLabel, 'Trình duyệt', true);
            } else {
              applyResult(0, 999, connLabel, 'Lỗi đo', false);
            }
          });
      } else {
        // Chạy file:// cục bộ: dùng thông số Network Information API của trình duyệt
        if (baseDown > 0) {
          applyResult(baseDown, baseRtt || 55, connLabel, 'Trình duyệt', true);
        } else {
          setTimeout(function () {
            applyResult(0, 0, 'Cục bộ', 'Chưa rõ', true);
            numEl.textContent = '—';
            statusEl.textContent = 'Mở qua HTTP để đo';
            statusEl.style.color = '#eab308';
            statusEl.style.background = 'rgba(234,179,8,0.15)';
            pingVal.textContent = 'N/A';
          }, 260);
        }
      }
    }

    runQuickProbe();
  }

  function renderMainMenu(editable) {
    var m = ensureMenu();
    if (speedAbort) {
      try { speedAbort.abort(); } catch (err) { /* ignore */ }
      speedAbort = null;
    }
    m.innerHTML = '';

    if (editable) {
      var isSearch = isSearchField(editable);
      var hasVal = editable.isContentEditable
        ? String(editable.textContent || '').trim().length > 0
        : String(editable.value || '').length > 0;
      var hasSel = activeSelectionText.length > 0;

      m.appendChild(buildHeader(isSearch ? 'Ô tìm kiếm' : 'Ô nhập liệu'));
      var list = el('div', 'tnt-ctx-list');

      addItem(list, {
        label: 'Dán (giữ nguyên)',
        hint: 'Ctrl+V',
        color: '#2563eb',
        onClick: function () { handlePaste(editable, false); }
      });
      addItem(list, {
        label: 'Dán văn bản thuần',
        hint: '1 dòng',
        color: '#0ea5e9',
        onClick: function () { handlePaste(editable, true); }
      });
      addSep(list);
      addItem(list, {
        label: 'Sao chép',
        hint: 'Ctrl+C',
        color: '#10b981',
        disabled: !hasSel,
        onClick: function () { handleCopy(activeSelectionText, 'Đã sao chép vùng chọn.'); }
      });
      addItem(list, {
        label: 'Cắt',
        hint: 'Ctrl+X',
        color: '#f97316',
        disabled: !hasSel,
        onClick: function () { handleCut(editable); }
      });
      addItem(list, {
        label: 'Chọn tất cả',
        hint: 'Ctrl+A',
        color: '#6366f1',
        disabled: !hasVal,
        onClick: function () { handleSelectAll(editable); }
      });
      addItem(list, {
        label: 'Xóa nội dung ô',
        color: '#ef4444',
        disabled: !hasVal,
        onClick: function () { handleClearField(editable); }
      });

      if (hasSel) {
        addSep(list);
        addItem(list, {
          label: 'Tìm từ khóa đã chọn',
          color: '#8b5cf6',
          onClick: function () { handleQuickSearch(activeSelectionText); }
        });
      }

      m.appendChild(list);
    } else {
      var selText = activeSelectionText.trim();
      var isDark = isDarkMode();
      var isDesktop = window.innerWidth >= 1024;
      var isCollapsed = document.documentElement.classList.contains('tnt-sidebar-collapsed');

      m.appendChild(buildHeader('Hỗ trợ nhanh'));
      var gList = el('div', 'tnt-ctx-list');

      if (selText) {
        addItem(gList, {
          label: 'Sao chép vùng chọn',
          hint: 'Ctrl+C',
          color: '#10b981',
          onClick: function () { handleCopy(selText, 'Đã sao chép đoạn chữ.'); }
        });
        addItem(gList, {
          label: 'Tìm trong Tiện ích',
          color: '#8b5cf6',
          onClick: function () { handleQuickSearch(selText); }
        });
        addSep(gList);
      }

      addItem(gList, {
        label: 'Chụp màn hình',
        hint: 'PNG',
        color: '#0ea5e9',
        onClick: handleScreenshot
      });
      addItem(gList, {
        label: 'Đo tốc độ mạng nhanh',
        hint: 'Tại chỗ',
        color: '#10b981',
        onClick: renderSpeedView
      });

      addSep(gList);

      addItem(gList, {
        label: isDark ? 'Chuyển sang giao diện Sáng' : 'Chuyển sang giao diện Tối',
        color: isDark ? '#facc15' : '#64748b',
        onClick: toggleTheme
      });

      if (isDesktop) {
        addItem(gList, {
          label: isCollapsed ? 'Mở thanh điều hướng' : 'Thu gọn thanh điều hướng',
          color: '#6366f1',
          onClick: toggleSidebarDesktop
        });
      }

      addItem(gList, {
        label: 'Lên đầu trang',
        color: '#94a3b8',
        onClick: function () {
          closeMenu();
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }
      });
      addItem(gList, {
        label: 'Về Trang chủ',
        color: '#4f46e5',
        onClick: function () {
          closeMenu();
          var home = document.querySelector('.nav-item[data-tool="home"]');
          if (home) home.click();
        }
      });
      var openTabCount = (window.TntWorkspaceTabs && typeof window.TntWorkspaceTabs.getTabCount === 'function')
        ? Math.max(0, window.TntWorkspaceTabs.getTabCount() - 1)
        : 0;
      addItem(gList, {
        label: 'Đóng tất cả tab',
        hint: openTabCount > 0 ? (openTabCount + ' tab') : '',
        color: '#ef4444',
        disabled: openTabCount === 0,
        onClick: function () {
          closeMenu();
          if (window.TntWorkspaceTabs && typeof window.TntWorkspaceTabs.closeAllTabs === 'function') {
            var count = window.TntWorkspaceTabs.closeAllTabs();
            showToast(count > 0 ? ('Đã đóng ' + count + ' tab đang mở.') : 'Không có tab phụ nào đang mở.');
          }
        }
      });

      m.appendChild(gList);
    }

    clampMenuIfDesktop();
  }

  var lastX = 0;
  var lastY = 0;

  function clampMenuIfDesktop() {
    var m = ensureMenu();
    if (window.innerWidth <= 640) {
      m.classList.add('is-mobile-sheet');
      m.style.left = '';
      m.style.top = '';
      return;
    }
    m.classList.remove('is-mobile-sheet');
    var pad = 10;
    var rect = m.getBoundingClientRect();
    var w = rect.width || 268;
    var h = rect.height || 260;
    var x = lastX;
    var y = lastY;
    if (x + w > window.innerWidth - pad) x = window.innerWidth - w - pad;
    if (y + h > window.innerHeight - pad) y = window.innerHeight - h - pad;
    if (x < pad) x = pad;
    if (y < pad) y = pad;
    m.style.left = x + 'px';
    m.style.top = y + 'px';
  }

  function openMenuAt(x, y, target) {
    lastX = x;
    lastY = y;
    activeTarget = findEditableAncestor(target);
    captureSelection(activeTarget);
    renderMainMenu(activeTarget);
    var m = ensureMenu();
    // Cần một khung để đo đúng kích thước thực trước khi clamp
    clampMenuIfDesktop();
    m.classList.add('is-open');
    isOpen = true;
    // Đo lại sau khi render
    requestAnimationFrame(clampMenuIfDesktop);
  }

  function closeMenu() {
    if (!isOpen && (!menuEl || !menuEl.classList.contains('is-open'))) return;
    if (speedAbort) {
      try { speedAbort.abort(); } catch (err) { /* ignore */ }
      speedAbort = null;
    }
    if (menuEl) menuEl.classList.remove('is-open');
    isOpen = false;
  }

  // ===== SỰ KIỆN DESKTOP (CHUỘT PHẢI) =====
  document.addEventListener('contextmenu', function (e) {
    // Giữ Shift + Chuột phải để mở menu gốc của trình duyệt
    if (e.shiftKey) return;
    // Chặn double trigger sau nhấn giữ mobile
    if (Date.now() - lpFiredAt < 650) {
      e.preventDefault();
      return;
    }
    if (menuEl && menuEl.contains(e.target)) {
      e.preventDefault();
      return;
    }
    e.preventDefault();
    openMenuAt(e.clientX, e.clientY, e.target);
  });

  // ===== SỰ KIỆN MOBILE (NHẤN GIỮ ~500MS) =====
  document.addEventListener('touchstart', function (e) {
    if (menuEl && menuEl.contains(e.target)) return;
    if (e.touches.length !== 1) return;
    var t = e.touches[0];
    lpStartX = t.clientX;
    lpStartY = t.clientY;
    var target = e.target;
    if (lpTimer) clearTimeout(lpTimer);
    lpTimer = setTimeout(function () {
      lpTimer = null;
      lpFiredAt = Date.now();
      openMenuAt(lpStartX, lpStartY, target);
      if (navigator.vibrate) {
        try { navigator.vibrate(18); } catch (err) { /* ignore */ }
      }
    }, 500);
  }, { passive: true });

  document.addEventListener('touchmove', function (e) {
    if (!lpTimer || e.touches.length !== 1) return;
    var t = e.touches[0];
    if (Math.abs(t.clientX - lpStartX) > 10 || Math.abs(t.clientY - lpStartY) > 10) {
      clearTimeout(lpTimer);
      lpTimer = null;
    }
  }, { passive: true });

  document.addEventListener('touchend', function () {
    if (lpTimer) {
      clearTimeout(lpTimer);
      lpTimer = null;
    }
  }, { passive: true });

  document.addEventListener('touchcancel', function () {
    if (lpTimer) {
      clearTimeout(lpTimer);
      lpTimer = null;
    }
  }, { passive: true });

  // Đóng menu khi bấm ngoài, nhấn Esc, cuộn hoặc đổi kích thước
  document.addEventListener('click', function (e) {
    if (isOpen && menuEl && !menuEl.contains(e.target)) closeMenu();
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && isOpen) closeMenu();
  });
  window.addEventListener('scroll', function () {
    if (isOpen) closeMenu();
  }, { passive: true });
  window.addEventListener('resize', function () {
    if (isOpen) closeMenu();
  });
})();
