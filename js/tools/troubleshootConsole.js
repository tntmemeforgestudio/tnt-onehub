/**
 * TNT OneHub — Bảng điều khiển Khắc phục Lỗi an toàn (Whitelist Terminal)
 * BẢO MẬT CAO:
 *  - Chỉ thực thi các lệnh cố định nằm trong danh sách cho phép (Map).
 *  - Tuyệt đối KHÔNG dùng eval(), Function(), hay innerHTML với dữ liệu người dùng.
 *  - Giới hạn độ dài lệnh (<= 80 ký tự) và bộ đệm hiển thị (<= 150 dòng).
 *  - Lệnh xóa toàn bộ dữ liệu yêu cầu cờ xác nhận rõ ràng: `reset all --confirm`.
 */
window.initTroubleshootConsole = function () {
  const screen = document.getElementById('ts-screen');
  const form = document.getElementById('ts-form');
  const input = document.getElementById('ts-input');
  const helpBtn = document.getElementById('ts-btn-help');
  const scanBtn = document.getElementById('ts-btn-scan');
  const clearBtn = document.getElementById('ts-btn-clear');

  if (!screen || !form || !input) return;

  const MAX_LINES = 150;
  const MAX_CMD_LEN = 80;
  const cmdHistory = [];
  let histIdx = -1;

  // Chống XSS tuyệt đối: chỉ dùng createElement + textContent
  function print(text, tone = 'normal') {
    const line = document.createElement('div');
    line.className = `ts-line ts-${tone}`;
    line.textContent = String(text);
    screen.appendChild(line);
    while (screen.children.length > MAX_LINES) {
      screen.removeChild(screen.firstChild);
    }
    screen.scrollTop = screen.scrollHeight;
  }

  function printLines(lines, tone = 'normal') {
    lines.forEach(l => print(l, tone));
  }

  function sanitizeCmd(raw) {
    return String(raw || '')
      .replace(/[\u0000-\u001F\u007F]/g, '')
      .trim()
      .slice(0, MAX_CMD_LEN);
  }

  function showHelp() {
    printLines([
      '=== DANH SÁCH LỆNH AN TOÀN (WHITELIST) ===',
      'help                     — Xem hướng dẫn toàn bộ lệnh',
      'status                   — Kiểm tra tổng thể hệ thống & mạng',
      'scan                     — Quét lỗi & tiện ích đang bị cô lập',
      'logs                     — Xem 15 cảnh báo / lỗi gần nhất',
      'fix all                  — Khôi phục an toàn mọi tiện ích bị cô lập',
      'fix <tool-id>            — Khôi phục 1 tiện ích (vd: fix media-recorder)',
      'check storage            — Kiểm tra localStorage & JSON hỏng',
      'repair storage           — Tự dọn các khóa localStorage bị lỗi JSON',
      'check perms              — Kiểm tra quyền Micro & Camera',
      'check net                — Kiểm tra mạng & độ trễ cục bộ',
      'check context            — Kiểm tra HTTPS / localhost (bắt buộc cho mic/cam)',
      'reset ui                 — Đặt lại giao diện Sáng / cỡ chữ Vừa (giữ ghi chú)',
      'reset media              — Dừng toàn bộ luồng ghi âm/quay/phát đang mở',
      'reset all --confirm      — XÓA toàn bộ dữ liệu localStorage tạm',
      'clear                    — Xóa màn hình bảng đen',
      'about                    — Thông tin phiên bản TNT OneHub',
      '-------------------------------------------',
      'Mọi lệnh ngoài danh sách đều bị từ chối vì lý do bảo mật.'
    ], 'info');
  }

  function cmdStatus() {
    const toolCount = (window.APP_DATA && Array.isArray(window.APP_DATA.TOOLS_META))
      ? window.APP_DATA.TOOLS_META.length : 0;
    const online = navigator.onLine ? 'Online' : 'Offline';
    const secure = window.isSecureContext ? 'Có (HTTPS/localhost)' : 'Không (mở qua file:// hoặc HTTP)';
    let lsBytes = 0;
    let lsCount = 0;
    try {
      lsCount = window.localStorage.length;
      for (let i = 0; i < lsCount; i++) {
        const k = window.localStorage.key(i);
        const v = window.localStorage.getItem(k) || '';
        lsBytes += (k.length + v.length) * 2;
      }
    } catch (_) {}
    printLines([
      `[OK] TNT OneHub v2.0 • ${toolCount} tiện ích đã đăng ký`,
      `[OK] Kết nối mạng: ${online}`,
      `[OK] Ngữ cảnh bảo mật (Secure Context): ${secure}`,
      `[OK] localStorage: ${lsCount} khóa (${(lsBytes / 1024).toFixed(1)} KB)`
    ], 'ok');
  }

  function cmdScan() {
    if (!window.TntSecurity || typeof window.TntSecurity.getToolStates !== 'function') {
      print('[WARN] Không tìm thấy mô-đun theo dõi trạng thái TntSecurity.', 'warn');
      return;
    }
    const states = window.TntSecurity.getToolStates();
    const bad = states.filter(s => s.status !== 'HEALTHY' || s.isolated || s.errors > 0);
    if (!bad.length) {
      print(`[OK] Đã quét ${states.length} tiện ích: tất cả đều ở trạng thái HEALTHY.`, 'ok');
      return;
    }
    print(`[WARN] Phát hiện ${bad.length} tiện ích có vấn đề:`, 'warn');
    bad.forEach(s => {
      print(`  • ${s.toolId} | ${s.status} | cô lập: ${s.isolated ? 'CÓ' : 'KHÔNG'} | lỗi: ${s.errors} | ${s.lastError || ''}`, 'err');
    });
    print('Gợi ý: gõ "fix all" hoặc "fix <tool-id>" để thử khôi phục an toàn.', 'info');
  }

  function cmdLogs() {
    if (!window.TntSecurity || typeof window.TntSecurity.getReports !== 'function') {
      print('[WARN] Không có nhật ký sự kiện TntSecurity.', 'warn');
      return;
    }
    const reports = window.TntSecurity.getReports().filter(r => r.severity !== 'INFO').slice(-15);
    if (!reports.length) {
      print('[OK] Chưa ghi nhận cảnh báo hoặc lỗi nào trong phiên này.', 'ok');
      return;
    }
    print(`=== ${reports.length} CẢNH BÁO / LỖI GẦN NHẤT ===`, 'info');
    reports.forEach(r => {
      print(`[${r.severity}] ${r.component || 'system'}: ${r.event || ''}`, r.severity === 'ERROR' ? 'err' : 'warn');
    });
  }

  function cmdFix(target) {
    if (!window.TntSecurity || typeof window.TntSecurity.getToolStates !== 'function') {
      print('[WARN] Không tìm thấy TntSecurity để thực hiện khôi phục.', 'warn');
      return;
    }
    if (target === 'all') {
      const states = window.TntSecurity.getToolStates().filter(s => s.isolated || s.status !== 'HEALTHY');
      if (!states.length) {
        print('[OK] Không có tiện ích nào cần khôi phục.', 'ok');
        return;
      }
      states.forEach(s => {
        const panel = document.getElementById('panel-' + s.toolId);
        const btn = panel ? panel.querySelector('[data-tnt-recover]') : null;
        if (btn) {
          btn.click();
          print(`[OK] Đã kích hoạt khôi phục an toàn cho: ${s.toolId}`, 'ok');
        } else {
          print(`[INFO] Tiện ích ${s.toolId} chưa có nút khôi phục tự động (${s.lastError || 'cần kiểm tra lại tệp'}).`, 'warn');
        }
      });
      return;
    }
    if (!/^[a-z0-9-]+$/.test(target)) {
      print('[ERR] Tên tool-id không hợp lệ. Chỉ chấp nhận chữ thường, số và dấu gạch ngang.', 'err');
      return;
    }
    const panel = document.getElementById('panel-' + target);
    if (!panel) {
      print(`[ERR] Không tìm thấy tiện ích "${target}".`, 'err');
      return;
    }
    const btn = panel.querySelector('[data-tnt-recover]');
    if (btn) {
      btn.click();
      print(`[OK] Đã kích hoạt khôi phục an toàn cho "${target}".`, 'ok');
    } else {
      print(`[OK] Tiện ích "${target}" hiện không bị cô lập.`, 'ok');
    }
  }

  function cmdCheckStorage() {
    const corrupted = [];
    let total = 0;
    try {
      total = window.localStorage.length;
      for (let i = 0; i < total; i++) {
        const k = window.localStorage.key(i);
        const v = window.localStorage.getItem(k);
        if (v && (v.startsWith('{') || v.startsWith('['))) {
          try { JSON.parse(v); } catch (_) { corrupted.push(k); }
        }
      }
    } catch (e) {
      print(`[ERR] Trình duyệt đang chặn truy cập localStorage: ${e.message}`, 'err');
      return;
    }
    if (!corrupted.length) {
      print(`[OK] Đã kiểm tra ${total} khóa localStorage: không phát hiện lỗi JSON.`, 'ok');
    } else {
      print(`[WARN] Phát hiện ${corrupted.length} khóa lỗi JSON: ${corrupted.join(', ')}`, 'warn');
      print('Gợi ý: gõ "repair storage" để dọn sạch các khóa bị hỏng.', 'info');
    }
  }

  function cmdRepairStorage() {
    const removed = [];
    try {
      const keys = [];
      for (let i = 0; i < window.localStorage.length; i++) keys.push(window.localStorage.key(i));
      keys.forEach(k => {
        const v = window.localStorage.getItem(k);
        if (v && (v.startsWith('{') || v.startsWith('['))) {
          try { JSON.parse(v); } catch (_) {
            window.localStorage.removeItem(k);
            removed.push(k);
          }
        }
      });
    } catch (e) {
      print(`[ERR] Không thể sửa localStorage: ${e.message}`, 'err');
      return;
    }
    if (!removed.length) {
      print('[OK] Không có khóa nào bị hỏng cần dọn dẹp.', 'ok');
    } else {
      print(`[OK] Đã dọn ${removed.length} khóa lỗi JSON: ${removed.join(', ')}`, 'ok');
    }
  }

  async function cmdCheckPerms() {
    if (!navigator.permissions || !navigator.permissions.query) {
      print('[WARN] Trình duyệt không hỗ trợ API kiểm tra quyền trực tiếp.', 'warn');
      return;
    }
    for (const name of ['microphone', 'camera']) {
      try {
        const st = await navigator.permissions.query({ name });
        print(`[INFO] Quyền ${name}: ${st.state}`, st.state === 'denied' ? 'warn' : 'ok');
      } catch (_) {
        print(`[INFO] Quyền ${name}: tùy trình duyệt`, 'normal');
      }
    }
  }

  function cmdCheckNet() {
    const online = navigator.onLine;
    const conn = navigator.connection || navigator.mozConnection || navigator.webkitConnection;
    print(`[${online ? 'OK' : 'ERR'}] Trạng thái mạng: ${online ? 'Online' : 'Offline'}`, online ? 'ok' : 'err');
    if (conn) {
      print(`[INFO] Loại mạng: ${conn.effectiveType || 'không rõ'} | Downlink ước tính: ${conn.downlink || '—'} Mbps | RTT: ${conn.rtt || '—'} ms`, 'info');
    }
    print('Mẹo: mở mục "Kiểm tra Tốc độ Mạng" để đo thực tế băng thông tải xuống/lên.', 'normal');
  }

  function cmdCheckContext() {
    const ok = window.isSecureContext;
    print(`[${ok ? 'OK' : 'WARN'}] URL hiện tại: ${window.location.origin || window.location.protocol}`, ok ? 'ok' : 'warn');
    if (ok) {
      print('[OK] Secure Context đang bật — Camera, Micro, Clipboard hoạt động bình thường.', 'ok');
    } else {
      print('[WARN] Không phải HTTPS hoặc localhost — trình duyệt sẽ chặn Micro, Camera và Clipboard.', 'warn');
      print('Cách khắc phục: chạy bằng "python -m http.server 8000" rồi mở http://localhost:8000', 'info');
    }
  }

  function cmdResetUi() {
    const lightBtn = document.querySelector('[data-set-theme="light"]');
    const mdBtn = document.querySelector('[data-set-font="md"]');
    const rmEl = document.getElementById('set-reduce-motion');
    if (lightBtn) lightBtn.click();
    if (mdBtn) mdBtn.click();
    if (rmEl && rmEl.checked) { rmEl.checked = false; rmEl.dispatchEvent(new Event('change')); }
    print('[OK] Đã đặt lại giao diện về Sáng, cỡ chữ Vừa, tắt giảm chuyển động.', 'ok');
  }

  function cmdResetMedia() {
    const revokeBtn = document.getElementById('mr-revoke-all');
    const stopFocusBtn = document.getElementById('fa-stop-all');
    document.querySelectorAll('video, audio').forEach(m => {
      try { m.pause(); } catch (_) {}
    });
    if (revokeBtn) revokeBtn.click();
    if (stopFocusBtn) stopFocusBtn.click();
    print('[OK] Đã dừng toàn bộ phát âm thanh/video và giải phóng các luồng ghi thiết bị đang mở.', 'ok');
  }

  function cmdResetAll(hasConfirm) {
    if (!hasConfirm) {
      print('[WARN] Lệnh nguy hiểm! Để tránh xóa nhầm ghi chú & cài đặt, hãy gõ chính xác:', 'warn');
      print('  reset all --confirm', 'info');
      return;
    }
    try { window.localStorage.clear(); } catch (e) {
      print(`[ERR] Không thể xóa localStorage: ${e.message}`, 'err');
      return;
    }
    cmdResetUi();
    print('[OK] Đã xóa toàn bộ localStorage tạm. Tải lại trang (F5) để áp dụng sạch hoàn toàn.', 'ok');
  }

  function runCommand(rawInput) {
    const clean = sanitizeCmd(rawInput);
    if (!clean) return;
    print(`tnt-onehub > ${clean}`, 'cmd');
    cmdHistory.push(clean);
    if (cmdHistory.length > 40) cmdHistory.shift();
    histIdx = cmdHistory.length;

    const parts = clean.toLowerCase().split(/\s+/);
    const root = parts[0];
    const arg1 = parts[1] || '';

    if (root === 'help' || root === '?') showHelp();
    else if (root === 'status') cmdStatus();
    else if (root === 'scan') cmdScan();
    else if (root === 'logs') cmdLogs();
    else if (root === 'clear' || root === 'cls') { screen.innerHTML = ''; print('Đã xóa màn hình. Gõ "help" để xem danh sách lệnh.', 'info'); }
    else if (root === 'about') print('TNT OneHub v2.0 (Clean Release) — Sản phẩm do TNT MemeForgeStudio phát triển © 2026.', 'info');
    else if (root === 'fix' && arg1) cmdFix(arg1);
    else if (root === 'check' && arg1 === 'storage') cmdCheckStorage();
    else if (root === 'repair' && arg1 === 'storage') cmdRepairStorage();
    else if (root === 'check' && arg1 === 'perms') cmdCheckPerms();
    else if (root === 'check' && arg1 === 'net') cmdCheckNet();
    else if (root === 'check' && arg1 === 'context') cmdCheckContext();
    else if (root === 'reset' && arg1 === 'ui') cmdResetUi();
    else if (root === 'reset' && arg1 === 'media') cmdResetMedia();
    else if (root === 'reset' && arg1 === 'all') cmdResetAll(parts[2] === '--confirm');
    else {
      print(`[BLOCKED] Lệnh "${clean}" không có trong danh sách cho phép (bị chặn để bảo mật).`, 'err');
      print('Gõ "help" hoặc bấm nút "Hướng dẫn lệnh" để xem các lệnh hợp lệ.', 'info');
    }
  }

  form.addEventListener('submit', (ev) => {
    ev.preventDefault();
    const val = input.value;
    input.value = '';
    runCommand(val);
  });

  input.addEventListener('keydown', (ev) => {
    if (ev.key === 'ArrowUp' && cmdHistory.length) {
      ev.preventDefault();
      histIdx = Math.max(0, histIdx - 1);
      input.value = cmdHistory[histIdx] || '';
    } else if (ev.key === 'ArrowDown' && cmdHistory.length) {
      ev.preventDefault();
      histIdx = Math.min(cmdHistory.length, histIdx + 1);
      input.value = cmdHistory[histIdx] || '';
    }
  });

  if (helpBtn) helpBtn.addEventListener('click', () => { runCommand('help'); input.focus(); });
  if (scanBtn) scanBtn.addEventListener('click', () => { runCommand('scan'); input.focus(); });
  if (clearBtn) clearBtn.addEventListener('click', () => { runCommand('clear'); input.focus(); });

  printLines([
    'TNT OneHub Diagnostic Console v2.0 (Chế độ Whitelist Bảo mật cao)',
    'Gõ "help" hoặc bấm "Hướng dẫn lệnh" để xem toàn bộ lệnh tự kiểm tra & khắc phục.',
    'Không thực thi mã JavaScript tùy ý — chỉ chấp nhận các lệnh an toàn đã cài sẵn.'
  ], 'info');
};
