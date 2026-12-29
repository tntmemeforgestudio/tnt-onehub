/**
 * TNT OneHub — So sánh 2 văn bản / Code (Diff Checker)
 * Thuật toán LCS theo từng dòng, tô màu xanh/đỏ trực quan, chạy hoàn toàn cục bộ.
 */
window.initDiffChecker = function () {
  const leftEl = document.getElementById('dc-left');
  const rightEl = document.getElementById('dc-right');
  const compareBtn = document.getElementById('dc-compare');
  const swapBtn = document.getElementById('dc-swap');
  const clearBtn = document.getElementById('dc-clear');
  const copyBtn = document.getElementById('dc-copy');
  const ignoreSpaceEl = document.getElementById('dc-ignore-space');
  const statsEl = document.getElementById('dc-stats');
  const outEl = document.getElementById('dc-output');

  if (!leftEl || !rightEl || !outEl) return;

  let lastUnifiedText = '';

  function escapeHtml(s) {
    return window.AppUtils && typeof window.AppUtils.escapeHtml === 'function'
      ? window.AppUtils.escapeHtml(s)
      : String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  }

  function norm(line, ignoreSpace) {
    return ignoreSpace ? line.trim().replace(/\s+/g, ' ') : line;
  }

  function computeDiff(aLines, bLines, ignoreSpace) {
    const n = aLines.length;
    const m = bLines.length;
    // Giới hạn an toàn cho LCS O(n*m) tránh treo trình duyệt với file quá lớn
    if (n * m > 400000) {
      const res = [];
      const maxLen = Math.max(n, m);
      for (let i = 0; i < maxLen; i++) {
        const a = aLines[i];
        const b = bLines[i];
        if (a !== undefined && b !== undefined && norm(a, ignoreSpace) === norm(b, ignoreSpace)) {
          res.push({ type: 'same', text: a, la: i + 1, lb: i + 1 });
        } else {
          if (a !== undefined) res.push({ type: 'del', text: a, la: i + 1, lb: '' });
          if (b !== undefined) res.push({ type: 'add', text: b, la: '', lb: i + 1 });
        }
      }
      return res;
    }

    const dp = Array.from({ length: n + 1 }, () => new Uint16Array(m + 1));
    for (let i = n - 1; i >= 0; i--) {
      const na = norm(aLines[i], ignoreSpace);
      for (let j = m - 1; j >= 0; j--) {
        if (na === norm(bLines[j], ignoreSpace)) dp[i][j] = dp[i + 1][j + 1] + 1;
        else dp[i][j] = dp[i + 1][j] >= dp[i][j + 1] ? dp[i + 1][j] : dp[i][j + 1];
      }
    }

    const result = [];
    let i = 0, j = 0;
    while (i < n && j < m) {
      if (norm(aLines[i], ignoreSpace) === norm(bLines[j], ignoreSpace)) {
        result.push({ type: 'same', text: aLines[i], la: i + 1, lb: j + 1 });
        i++; j++;
      } else if (dp[i + 1][j] >= dp[i][j + 1]) {
        result.push({ type: 'del', text: aLines[i], la: i + 1, lb: '' });
        i++;
      } else {
        result.push({ type: 'add', text: bLines[j], la: '', lb: j + 1 });
        j++;
      }
    }
    while (i < n) { result.push({ type: 'del', text: aLines[i], la: i + 1, lb: '' }); i++; }
    while (j < m) { result.push({ type: 'add', text: bLines[j], la: '', lb: j + 1 }); j++; }
    return result;
  }

  function runCompare() {
    const aLines = leftEl.value.replace(/\r\n/g, '\n').split('\n');
    const bLines = rightEl.value.replace(/\r\n/g, '\n').split('\n');
    const ignoreSpace = !!(ignoreSpaceEl && ignoreSpaceEl.checked);
    const diff = computeDiff(aLines, bLines, ignoreSpace);

    let added = 0, removed = 0, same = 0;
    const rows = diff.map(row => {
      if (row.type === 'add') added++;
      else if (row.type === 'del') removed++;
      else same++;

      const cls = row.type === 'add'
        ? 'bg-emerald-50 text-emerald-900 border-l-4 border-emerald-500'
        : row.type === 'del'
          ? 'bg-rose-50 text-rose-900 border-l-4 border-rose-500'
          : 'text-slate-700 border-l-4 border-transparent';
      const sign = row.type === 'add' ? '+' : row.type === 'del' ? '−' : ' ';
      return `<div class="flex font-mono text-xs leading-relaxed px-2 py-0.5 ${cls}">
        <span class="w-8 shrink-0 text-slate-400 select-none text-right pr-2">${row.la}</span>
        <span class="w-8 shrink-0 text-slate-400 select-none text-right pr-2">${row.lb}</span>
        <span class="w-4 shrink-0 font-bold select-none">${sign}</span>
        <span class="whitespace-pre-wrap break-all flex-1">${escapeHtml(row.text) || '&nbsp;'}</span>
      </div>`;
    });

    outEl.innerHTML = rows.join('');
    lastUnifiedText = diff.map(r => `${r.type === 'add' ? '+' : r.type === 'del' ? '-' : ' '} ${r.text}`).join('\n');
    if (statsEl) {
      statsEl.innerHTML = `<span class="text-emerald-700 font-bold">+${added} thêm</span> • <span class="text-rose-700 font-bold">−${removed} xóa</span> • <span class="text-slate-500">${same} giống</span>`;
    }
  }

  if (compareBtn) compareBtn.addEventListener('click', runCompare);
  if (swapBtn) swapBtn.addEventListener('click', () => {
    const tmp = leftEl.value;
    leftEl.value = rightEl.value;
    rightEl.value = tmp;
    runCompare();
  });
  if (clearBtn) clearBtn.addEventListener('click', () => {
    leftEl.value = '';
    rightEl.value = '';
    outEl.innerHTML = '<div class="text-xs text-slate-400 p-4 text-center">Dán hai đoạn văn bản hoặc mã nguồn ở trên rồi bấm "So sánh".</div>';
    if (statsEl) statsEl.textContent = '';
    lastUnifiedText = '';
  });
  if (copyBtn) copyBtn.addEventListener('click', () => {
    if (!lastUnifiedText) return;
    if (window.AppUtils && typeof window.AppUtils.copyText === 'function') {
      window.AppUtils.copyText(lastUnifiedText, 'Đã sao chép kết quả so sánh!');
    }
  });
  if (ignoreSpaceEl) ignoreSpaceEl.addEventListener('change', () => {
    if (leftEl.value || rightEl.value) runCompare();
  });
};
