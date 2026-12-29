window.initDevUtils = function () {
  const { copyText, showToast, escapeHtml } = window.AppUtils;

  const tabs = document.querySelectorAll('[data-dev-tab]');
  const panels = document.querySelectorAll('.dev-subpanel');
  tabs.forEach(btn => {
    btn.addEventListener('click', () => {
      const target = btn.dataset.devTab;
      tabs.forEach(b => {
        b.className = b.dataset.devTab === target
          ? 'px-4 py-2 rounded-xl text-xs font-bold bg-indigo-600 text-white shadow-sm'
          : 'px-4 py-2 rounded-xl text-xs font-bold bg-white border border-slate-200 text-slate-700 hover:bg-slate-50';
      });
      panels.forEach(p => p.classList.toggle('hidden', p.id !== 'dev-panel-' + target));
    });
  });

  // 1. JSON Formatter & Validator
  const jsonIn = document.getElementById('dev-json-in');
  const jsonStatus = document.getElementById('dev-json-status');

  function sortObj(val) {
    if (Array.isArray(val)) return val.map(sortObj);
    if (val && typeof val === 'object') {
      return Object.keys(val).sort().reduce((acc, k) => {
        acc[k] = sortObj(val[k]);
        return acc;
      }, {});
    }
    return val;
  }

  function formatJson(mode) {
    try {
      let parsed = JSON.parse(jsonIn.value);
      if (mode === 'sort') parsed = sortObj(parsed);
      jsonIn.value = mode === 'min' ? JSON.stringify(parsed) : JSON.stringify(parsed, null, 2);
      jsonStatus.className = 'text-xs font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200 rounded-xl px-3 py-2';
      jsonStatus.textContent = '✓ JSON hợp lệ!';
    } catch (e) {
      jsonStatus.className = 'text-xs font-semibold text-rose-700 bg-rose-50 border border-rose-200 rounded-xl px-3 py-2';
      jsonStatus.textContent = `✕ Lỗi cú pháp JSON: ${e.message}`;
    }
  }

  document.getElementById('dev-json-pretty').addEventListener('click', () => formatJson('pretty'));
  document.getElementById('dev-json-min').addEventListener('click', () => formatJson('min'));
  document.getElementById('dev-json-sort').addEventListener('click', () => formatJson('sort'));
  document.getElementById('dev-json-copy').addEventListener('click', () => copyText(jsonIn.value, 'Đã sao chép JSON!'));

  // 2. Live Regex Tester
  const rxPat = document.getElementById('dev-rx-pat');
  const rxFlags = document.getElementById('dev-rx-flags');
  const rxText = document.getElementById('dev-rx-text');
  const rxOut = document.getElementById('dev-rx-out');
  const rxMatches = document.getElementById('dev-rx-matches');

  function runRegex() {
    const p = rxPat.value;
    const f = rxFlags.value;
    const txt = rxText.value;
    if (!p) {
      rxOut.innerHTML = escapeHtml(txt);
      rxMatches.textContent = 'Nhập biểu thức Regex để kiểm tra.';
      return;
    }
    try {
      const re = new RegExp(p, f.includes('g') ? f : f + 'g');
      let highlighted = '';
      let lastIdx = 0;
      const found = [];
      let m;
      while ((m = re.exec(txt)) !== null) {
        if (m[0].length === 0) { re.lastIndex++; continue; }
        highlighted += escapeHtml(txt.slice(lastIdx, m.index));
        highlighted += `<mark class="bg-amber-200 text-slate-900 rounded px-0.5 font-bold">${escapeHtml(m[0])}</mark>`;
        lastIdx = m.index + m[0].length;
        found.push(m[0]);
        if (found.length > 200) break;
      }
      highlighted += escapeHtml(txt.slice(lastIdx));
      rxOut.innerHTML = highlighted || '<span class="text-slate-400">Trống</span>';
      rxMatches.textContent = `Tìm thấy ${found.length} kết quả khớp` + (found.length ? `: ${found.slice(0, 8).join(' | ')}` : '.');
    } catch (e) {
      rxOut.innerHTML = `<span class="text-rose-600 font-semibold">Lỗi Regex: ${escapeHtml(e.message)}</span>`;
      rxMatches.textContent = '';
    }
  }

  [rxPat, rxFlags, rxText].forEach(el => el.addEventListener('input', runRegex));
  document.querySelectorAll('[data-rx-preset]').forEach(btn => {
    btn.addEventListener('click', () => {
      rxPat.value = btn.dataset.rxPreset;
      runRegex();
    });
  });
  runRegex();

  // 3. Base64 / URL / JWT Decoder
  const encIn = document.getElementById('dev-enc-in');
  const encOut = document.getElementById('dev-enc-out');

  document.getElementById('dev-b64-enc').addEventListener('click', () => {
    try {
      const bytes = new TextEncoder().encode(encIn.value);
      let bin = '';
      bytes.forEach(b => { bin += String.fromCharCode(b); });
      encOut.value = btoa(bin);
    } catch (e) { showToast('Lỗi mã hóa Base64'); }
  });
  document.getElementById('dev-b64-dec').addEventListener('click', () => {
    try {
      const bin = atob(encIn.value.trim());
      const bytes = Uint8Array.from(bin, c => c.charCodeAt(0));
      encOut.value = new TextDecoder().decode(bytes);
    } catch (e) { showToast('Chuỗi Base64 không hợp lệ!'); }
  });
  document.getElementById('dev-url-enc').addEventListener('click', () => { encOut.value = encodeURIComponent(encIn.value); });
  document.getElementById('dev-url-dec').addEventListener('click', () => {
    try { encOut.value = decodeURIComponent(encIn.value); } catch (e) { showToast('Chuỗi URL không hợp lệ!'); }
  });
  document.getElementById('dev-jwt-dec').addEventListener('click', () => {
    try {
      const parts = encIn.value.trim().split('.');
      if (parts.length < 2) throw new Error('Invalid JWT');
      const dec = (s) => {
        const b64 = s.replace(/-/g, '+').replace(/_/g, '/');
        const bin = atob(b64);
        const bytes = Uint8Array.from(bin, c => c.charCodeAt(0));
        return JSON.parse(new TextDecoder().decode(bytes));
      };
      const header = dec(parts[0]);
      const payload = dec(parts[1]);
      let expNote = '';
      if (payload.exp) {
        const d = new Date(payload.exp * 1000);
        expNote = `\n// Hạn token (exp): ${d.toLocaleString('vi-VN')} (${Date.now() > d.getTime() ? 'ĐÃ HẾT HẠN' : 'Còn hiệu lực'})`;
      }
      encOut.value = `HEADER:\n${JSON.stringify(header, null, 2)}\n\nPAYLOAD:\n${JSON.stringify(payload, null, 2)}${expNote}`;
    } catch (e) {
      showToast('Không phải JWT Token hợp lệ (cần dạng xxx.yyy.zzz)!');
    }
  });

  // 4. WebCrypto Hash Generator
  const hashIn = document.getElementById('dev-hash-in');
  async function updateHashes() {
    const val = hashIn.value;
    if (!window.crypto || !window.crypto.subtle) return;
    const buf = new TextEncoder().encode(val);
    for (const [algo, id] of [['SHA-1', 'dev-h-sha1'], ['SHA-256', 'dev-h-sha256'], ['SHA-512', 'dev-h-sha512']]) {
      const dig = await window.crypto.subtle.digest(algo, buf);
      const hex = Array.from(new Uint8Array(dig)).map(b => b.toString(16).padStart(2, '0')).join('');
      document.getElementById(id).textContent = hex;
    }
  }
  hashIn.addEventListener('input', updateHashes);
  document.querySelectorAll('[data-copy-hash]').forEach(b => {
    b.addEventListener('click', () => copyText(document.getElementById(b.dataset.copyHash).textContent, 'Đã sao chép mã Hash!'));
  });
  updateHashes();
};
