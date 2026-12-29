window.initCodeSandbox = function () {
  const { showToast, escapeHtml } = window.AppUtils;

  const VALID_EXTS = ['.html', '.htm', '.css', '.js', '.mjs', '.json', '.ts', '.md', '.txt', '.svg'];
  const STARTER_FILES = {
    'index.html': `<!DOCTYPE html>
<html lang="vi">
<head>
  <meta charset="UTF-8" />
  <title>Dự án Web</title>
</head>
<body>
  <div class="card">
    <h2>Xin chào lập trình viên!</h2>
    <p>Sửa code từng tệp ở bên trái rồi bấm Chạy code để xem kết quả ngay trong khung.</p>
    <button id="demo-btn">Thử bấm tôi</button>
    <div id="msg" class="msg"></div>
  </div>
</body>
</html>`,
    'style.css': `body {
  margin: 0;
  font-family: system-ui, -apple-system, sans-serif;
  display: grid;
  place-items: center;
  min-height: 100vh;
  background: #eef2ff;
}

.card {
  background: #ffffff;
  padding: 28px;
  border-radius: 16px;
  box-shadow: 0 12px 30px rgba(15, 23, 42, 0.08);
  text-align: center;
  max-width: 340px;
}

button {
  background: #4f46e5;
  color: #ffffff;
  border: 0;
  padding: 10px 18px;
  border-radius: 10px;
  cursor: pointer;
  font-weight: 700;
}

button:hover {
  background: #4338ca;
}

.msg {
  margin-top: 12px;
  font-size: 13px;
  font-weight: 600;
  color: #059669;
}`,
    'script.js': `const btn = document.getElementById('demo-btn');
const msg = document.getElementById('msg');

if (btn && msg) {
  btn.addEventListener('click', () => {
    msg.textContent = 'Đã chạy script.js thành công!';
    console.log('Button clicked at', new Date().toLocaleTimeString());
  });
}`
  };

  let files = { ...STARTER_FILES };
  let activeFile = 'index.html';
  let fileErrors = {};
  let consoleLogs = [];
  let activeDrawerTab = 'problems';
  let drawerOpen = false;
  let previewOpen = false;
  let isFullscreen = false;
  let runTimer = null;

  const shellEl = document.getElementById('cs-shell');
  const ideBoxEl = document.getElementById('cs-ide-box');
  const explorerEl = document.getElementById('cs-explorer');
  const fileListEl = document.getElementById('cs-file-list');
  const tabsEl = document.getElementById('cs-tabs');
  const gutterEl = document.getElementById('cs-gutter');
  const backdropEl = document.getElementById('cs-backdrop');
  const editorEl = document.getElementById('cs-editor');
  const previewPaneEl = document.getElementById('cs-preview-pane');
  const previewEl = document.getElementById('cs-preview');
  const drawerEl = document.getElementById('cs-drawer');
  const drawerBodyEl = document.getElementById('cs-drawer-body');
  const tabProblemsBtn = document.getElementById('cs-tab-problems');
  const tabConsoleBtn = document.getElementById('cs-tab-console');
  const statusErrEl = document.getElementById('cs-status-err');
  const statusConsoleEl = document.getElementById('cs-status-console');
  const cursorInfoEl = document.getElementById('cs-cursor-info');
  const titlebarFileEl = document.getElementById('cs-titlebar-file');

  const newBar = document.getElementById('cs-new-bar');
  const newNameInput = document.getElementById('cs-new-name');
  const newErrEl = document.getElementById('cs-new-err');
  const infoBoxEl = document.getElementById('cs-info-box');
  const uploadInput = document.getElementById('cs-upload-input');

  const toggleExplorerBtn = document.getElementById('cs-toggle-explorer');
  const toggleDrawerBtn = document.getElementById('cs-toggle-drawer');
  const togglePreviewBtn = document.getElementById('cs-toggle-preview');
  const winCloseBtn = document.getElementById('cs-win-close');
  const fullscreenBtn = document.getElementById('cs-fullscreen-btn');

  function getExt(name) {
    const idx = name.lastIndexOf('.');
    return idx >= 0 ? name.slice(idx).toLowerCase() : '';
  }

  function getLangInfo(name) {
    const ext = getExt(name);
    const map = {
      '.html': { badge: 'HTML', cls: 'text-orange-400', label: 'HTML' },
      '.htm': { badge: 'HTML', cls: 'text-orange-400', label: 'HTML' },
      '.css': { badge: 'CSS', cls: 'text-sky-400', label: 'CSS' },
      '.js': { badge: 'JS', cls: 'text-yellow-300', label: 'JavaScript' },
      '.mjs': { badge: 'JS', cls: 'text-yellow-300', label: 'JavaScript' },
      '.ts': { badge: 'TS', cls: 'text-blue-400', label: 'TypeScript' },
      '.json': { badge: 'JSON', cls: 'text-amber-300', label: 'JSON' },
      '.svg': { badge: 'SVG', cls: 'text-pink-400', label: 'SVG' },
      '.md': { badge: 'MD', cls: 'text-slate-300', label: 'Markdown' },
      '.txt': { badge: 'TXT', cls: 'text-slate-400', label: 'Plain Text' }
    };
    return map[ext] || { badge: 'FILE', cls: 'text-slate-400', label: 'Text' };
  }

  function findFirstUnclosedDelim(lines) {
    const stack = [];
    const pairs = { '(': ')', '{': '}', '[': ']' };
    const closing = { ')': '(', '}': '{', ']': '[' };
    let inBlockComment = false;
    for (let li = 0; li < lines.length; li++) {
      const line = lines[li];
      let quote = null;
      for (let ci = 0; ci < line.length; ci++) {
        const ch = line[ci];
        const next = line[ci + 1];
        if (inBlockComment) {
          if (ch === '*' && next === '/') { inBlockComment = false; ci++; }
          continue;
        }
        if (quote) {
          if (ch === '\\') { ci++; continue; }
          if (ch === quote) quote = null;
          continue;
        }
        if (ch === '/' && next === '/') break;
        if (ch === '/' && next === '*') { inBlockComment = true; ci++; continue; }
        if (ch === '"' || ch === "'" || ch === '`') { quote = ch; continue; }
        if (pairs[ch]) stack.push({ ch, line: li + 1 });
        else if (closing[ch]) {
          if (!stack.length || stack[stack.length - 1].ch !== closing[ch]) {
            return { line: li + 1, msg: `Dấu '${ch}' thừa hoặc không khớp.` };
          }
          stack.pop();
        }
      }
      if (quote && quote !== '`') {
        return { line: li + 1, msg: `Chuỗi ký tự chưa đóng dấu ${quote}.` };
      }
    }
    if (inBlockComment) return { line: lines.length, msg: 'Chú thích /* ... */ chưa đóng.' };
    if (stack.length) {
      const last = stack[stack.length - 1];
      return { line: last.line, msg: `Dấu '${last.ch}' mở chưa được đóng.` };
    }
    return null;
  }

  function lintFile(name, content) {
    const ext = getExt(name);
    const lines = content.split('\n');
    const errs = [];

    if (ext === '.json') {
      try {
        JSON.parse(content || '{}');
      } catch (e) {
        let lineNum = 1;
        const mPos = /position\s+(\d+)/i.exec(e.message);
        const mLine = /line\s+(\d+)/i.exec(e.message);
        if (mLine) lineNum = Math.min(lines.length, Math.max(1, Number(mLine[1])));
        else if (mPos) {
          lineNum = content.slice(0, Number(mPos[1])).split('\n').length;
        }
        errs.push({ line: lineNum, msg: `Lỗi JSON: ${e.message}` });
      }
      return errs;
    }

    if (ext === '.js' || ext === '.mjs') {
      // Kiểm tra ngoặc/dấu nháy an toàn dưới CSP chặt (không dùng new Function / eval)
      const delimErr = findFirstUnclosedDelim(lines);
      if (delimErr) {
        errs.push({ line: delimErr.line || 1, msg: `Lỗi cú pháp JS: ${delimErr.msg || 'Thiếu dấu đóng ngoặc hoặc dấu nháy'}` });
      }
      return errs;
    }

    if (ext === '.css') {
      let depth = 0;
      let openBraceLine = 1;
      let inComment = false;
      for (let i = 0; i < lines.length; i++) {
        const raw = lines[i];
        let clean = '';
        for (let c = 0; c < raw.length; c++) {
          if (inComment) {
            if (raw[c] === '*' && raw[c + 1] === '/') { inComment = false; c++; }
            continue;
          }
          if (raw[c] === '/' && raw[c + 1] === '*') { inComment = true; c++; continue; }
          clean += raw[c];
        }
        for (const ch of clean) {
          if (ch === '{') { if (depth === 0) openBraceLine = i + 1; depth++; }
          else if (ch === '}') {
            depth--;
            if (depth < 0) {
              errs.push({ line: i + 1, msg: 'Dấu } thừa trong CSS.' });
              depth = 0;
            }
          }
        }
        const trimmed = clean.trim();
        if (depth > 0 && trimmed && !trimmed.endsWith('{') && !trimmed.endsWith('}') && !trimmed.endsWith(';') && !trimmed.endsWith(',') && !trimmed.startsWith('@')) {
          if (!trimmed.includes(':')) {
            errs.push({ line: i + 1, msg: `Thuộc tính CSS thiếu dấu ':' hoặc ';': "${trimmed}"` });
          } else if (i + 1 < lines.length && !lines[i + 1].trim().startsWith('}')) {
            errs.push({ line: i + 1, msg: 'Thiếu dấu chấm phẩy (;) cuối dòng CSS.' });
          }
        }
      }
      if (inComment) errs.push({ line: lines.length, msg: 'Chú thích CSS /* ... */ chưa đóng.' });
      if (depth > 0) errs.push({ line: openBraceLine, msg: 'Khối CSS mở dấu { nhưng chưa đóng }.' });
      return errs;
    }

    if (ext === '.html' || ext === '.htm' || ext === '.svg') {
      const VOID_TAGS = new Set(['area', 'base', 'br', 'col', 'embed', 'hr', 'img', 'input', 'link', 'meta', 'param', 'source', 'track', 'wbr', 'path', 'circle', 'rect', 'line', 'polygon', 'polyline', 'ellipse', 'stop', 'use']);
      const stack = [];
      let inComment = false;
      let inRawTag = null;

      for (let i = 0; i < lines.length; i++) {
        let line = lines[i];
        if (inComment) {
          const endIdx = line.indexOf('-->');
          if (endIdx === -1) continue;
          line = line.slice(endIdx + 3);
          inComment = false;
        }
        line = line.replace(/<!--[\s\S]*?-->/g, '');
        const cStart = line.indexOf('<!--');
        if (cStart !== -1) {
          line = line.slice(0, cStart);
          inComment = true;
        }

        const tagRe = /<\/?([a-zA-Z][a-zA-Z0-9:-]*)(?:\s[^<>]*?)?\/?>/g;
        let m;
        let stripped = line;
        while ((m = tagRe.exec(line)) !== null) {
          const full = m[0];
          const tag = m[1].toLowerCase();
          if (inRawTag) {
            if (full.startsWith('</') && tag === inRawTag) inRawTag = null;
            continue;
          }
          if (full.startsWith('</')) {
            if (VOID_TAGS.has(tag)) continue;
            if (!stack.length) {
              errs.push({ line: i + 1, msg: `Thẻ đóng </${tag}> không có thẻ mở tương ứng.` });
            } else if (stack[stack.length - 1].tag !== tag) {
              const top = stack[stack.length - 1];
              errs.push({ line: i + 1, msg: `Thẻ đóng </${tag}> không khớp với <${top.tag}> ở dòng ${top.line}.` });
              const foundIdx = stack.map(s => s.tag).lastIndexOf(tag);
              if (foundIdx !== -1) stack.splice(foundIdx);
            } else {
              stack.pop();
            }
          } else if (!full.endsWith('/>') && !VOID_TAGS.has(tag)) {
            if (tag === 'script' || tag === 'style') inRawTag = tag;
            else stack.push({ tag, line: i + 1 });
          }
          stripped = stripped.replace(full, '');
        }
        if (!inRawTag && (stripped.includes('<') || stripped.includes('>'))) {
          if (!/<!doctype/i.test(line)) {
            errs.push({ line: i + 1, msg: 'Thẻ HTML có dấu < hoặc > chưa đóng đúng cú pháp.' });
          }
        }
      }
      if (inComment) errs.push({ line: lines.length, msg: 'Chú thích HTML <!-- ... --> chưa đóng.' });
      if (stack.length) {
        const unclosed = stack[stack.length - 1];
        errs.push({ line: unclosed.line, msg: `Thẻ <${unclosed.tag}> chưa được đóng.` });
      }
      return errs;
    }

    return errs;
  }

  function lintAllFiles() {
    fileErrors = {};
    Object.keys(files).forEach(name => {
      fileErrors[name] = lintFile(name, files[name]);
    });
  }

  function getTotalErrorCount() {
    return Object.values(fileErrors).reduce((sum, list) => sum + list.length, 0);
  }

  function renderEditorDecorations() {
    const content = editorEl.value;
    const lines = content.split('\n');
    const errs = fileErrors[activeFile] || [];
    const errLineSet = new Set(errs.map(e => e.line));

    gutterEl.innerHTML = lines.map((_, idx) => {
      const ln = idx + 1;
      const isErr = errLineSet.has(ln);
      return `<div class="${isErr ? 'bg-red-500/25 text-red-400 font-bold' : 'text-slate-500'} px-2 text-right select-none" style="height:21px;line-height:21px;">${ln}</div>`;
    }).join('');

    backdropEl.innerHTML = lines.map((lineText, idx) => {
      const ln = idx + 1;
      const isErr = errLineSet.has(ln);
      const cls = isErr ? 'bg-red-500/20 border-l-2 border-red-500' : '';
      return `<div class="${cls}" style="height:21px;line-height:21px;">${lineText ? escapeHtml(lineText) : ' '}</div>`;
    }).join('');

    updateCursorInfo();
  }

  function updateCursorInfo() {
    const pos = editorEl.selectionStart || 0;
    const before = editorEl.value.slice(0, pos).split('\n');
    const line = before.length;
    const col = before[before.length - 1].length + 1;
    const lang = getLangInfo(activeFile).label;
    cursorInfoEl.textContent = `Dòng ${line}, Cột ${col}  |  UTF-8  |  ${lang}`;
    if (titlebarFileEl) titlebarFileEl.textContent = `${activeFile} — Trình soạn thảo Code`;
  }

  function renderFileList() {
    const names = Object.keys(files);
    fileListEl.innerHTML = names.map(name => {
      const isActive = name === activeFile;
      const info = getLangInfo(name);
      const errs = (fileErrors[name] || []).length;
      return `
        <div data-open-file="${escapeHtml(name)}" class="group flex items-center justify-between gap-1.5 px-2.5 py-1.5 cursor-pointer text-xs transition ${isActive ? 'bg-[#37373d] text-white font-semibold' : 'text-slate-300 hover:bg-[#2a2d2e]'}">
          <div class="flex items-center gap-2 min-w-0">
            <span class="text-[10px] font-extrabold font-mono w-7 shrink-0 ${info.cls}">${info.badge}</span>
            <span class="truncate ${errs > 0 ? 'text-red-400' : ''}">${escapeHtml(name)}</span>
          </div>
          <div class="flex items-center gap-1.5 shrink-0">
            ${errs > 0 ? `<span class="px-1.5 rounded-full bg-red-500/25 text-red-400 text-[10px] font-bold">${errs}</span>` : ''}
            ${names.length > 1 ? `
              <button type="button" data-del-file="${escapeHtml(name)}" title="Xóa tệp ${escapeHtml(name)}" class="p-1 rounded text-slate-400 hover:text-red-400 hover:bg-red-500/15 transition">
                <svg class="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/><path d="M10 11v6"/><path d="M14 11v6"/></svg>
              </button>` : ''}
          </div>
        </div>
      `;
    }).join('');

    fileListEl.querySelectorAll('[data-open-file]').forEach(row => {
      row.addEventListener('click', (e) => {
        if (e.target.closest('[data-del-file]')) return;
        switchFile(row.dataset.openFile);
      });
    });
    fileListEl.querySelectorAll('[data-del-file]').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const target = btn.dataset.delFile;
        if (Object.keys(files).length <= 1) return;
        delete files[target];
        if (activeFile === target) activeFile = Object.keys(files)[0];
        refreshAll();
        if (previewOpen) runCode();
        showToast(`Đã xóa tệp ${target}`);
      });
    });
  }

  function renderTabs() {
    tabsEl.innerHTML = Object.keys(files).map(name => {
      const isActive = name === activeFile;
      const info = getLangInfo(name);
      const errs = (fileErrors[name] || []).length;
      return `
        <button type="button" data-tab-file="${escapeHtml(name)}" class="flex items-center gap-1.5 px-3 py-2 text-xs border-r border-[#1e1e1e] shrink-0 transition ${isActive ? 'bg-[#1e1e1e] text-white border-t-2 border-t-[#007acc] font-semibold' : 'bg-[#2d2d2d] text-slate-400 hover:bg-[#252526]'}">
          <span class="text-[10px] font-mono font-bold ${info.cls}">${info.badge}</span>
          <span class="${errs > 0 ? 'text-red-400' : ''}">${escapeHtml(name)}</span>
          ${errs > 0 ? '<span class="w-1.5 h-1.5 rounded-full bg-red-500"></span>' : ''}
        </button>
      `;
    }).join('');

    tabsEl.querySelectorAll('[data-tab-file]').forEach(btn => {
      btn.addEventListener('click', () => switchFile(btn.dataset.tabFile));
    });
  }

  function setDrawerOpen(open) {
    drawerOpen = open;
    drawerEl.classList.toggle('hidden', !drawerOpen);
    if (toggleDrawerBtn) {
      toggleDrawerBtn.classList.toggle('bg-[#3f3f46]', drawerOpen);
      toggleDrawerBtn.classList.toggle('text-white', drawerOpen);
    }
  }

  function setPreviewOpen(open) {
    previewOpen = open;
    previewPaneEl.classList.toggle('hidden', !previewOpen);
    previewPaneEl.classList.toggle('flex', previewOpen);
    if (togglePreviewBtn) {
      togglePreviewBtn.classList.toggle('bg-[#3f3f46]', previewOpen);
      togglePreviewBtn.classList.toggle('text-white', previewOpen);
    }
  }

  function setFullscreen(fs) {
    isFullscreen = fs;
    if (isFullscreen) {
      shellEl.className = 'fixed inset-0 z-50 bg-slate-950 p-2 sm:p-3 flex flex-col';
      ideBoxEl.className = 'rounded-xl overflow-hidden border border-slate-700 bg-[#1e1e1e] flex flex-col flex-1 min-h-0';
      if (winCloseBtn) winCloseBtn.classList.remove('hidden');
      if (fullscreenBtn) fullscreenBtn.querySelector('[data-fs-label]').textContent = 'Thu nhỏ';
    } else {
      shellEl.className = 'bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-4';
      ideBoxEl.className = 'rounded-xl overflow-hidden border border-slate-800 bg-[#1e1e1e] flex flex-col h-[520px]';
      if (winCloseBtn) winCloseBtn.classList.add('hidden');
      if (fullscreenBtn) fullscreenBtn.querySelector('[data-fs-label]').textContent = 'Phóng toàn màn hình';
    }
  }

  function renderDrawer() {
    const totalErrs = getTotalErrorCount();
    statusErrEl.innerHTML = totalErrs > 0
      ? `<span class="text-red-200 font-bold">✕ ${totalErrs} lỗi</span>`
      : `<span>✓ 0 lỗi</span>`;
    if (statusConsoleEl) statusConsoleEl.textContent = `Console (${consoleLogs.length})`;

    tabProblemsBtn.textContent = `Vấn đề (${totalErrs})`;
    tabConsoleBtn.textContent = `Console (${consoleLogs.length})`;

    tabProblemsBtn.className = activeDrawerTab === 'problems'
      ? 'px-2.5 py-1 text-[11px] font-bold text-white border-b-2 border-[#007acc]'
      : 'px-2.5 py-1 text-[11px] font-semibold text-slate-400 hover:text-slate-200';
    tabConsoleBtn.className = activeDrawerTab === 'console'
      ? 'px-2.5 py-1 text-[11px] font-bold text-white border-b-2 border-[#007acc]'
      : 'px-2.5 py-1 text-[11px] font-semibold text-slate-400 hover:text-slate-200';

    if (activeDrawerTab === 'problems') {
      const items = [];
      Object.entries(fileErrors).forEach(([fname, list]) => {
        list.forEach(err => items.push({ fname, ...err }));
      });
      if (!items.length) {
        drawerBodyEl.innerHTML = '<div class="text-[11px] text-slate-400 px-3 py-1.5">Không có lỗi cú pháp.</div>';
      } else {
        drawerBodyEl.innerHTML = items.map(it => `
          <button type="button" data-jump-file="${escapeHtml(it.fname)}" data-jump-line="${it.line}" class="w-full text-left flex items-center gap-2 px-3 py-1 hover:bg-[#2a2d2e] text-[11px] text-red-300 border-b border-[#252526]">
            <span class="text-red-400 font-bold shrink-0">✕</span>
            <span class="text-slate-300 font-mono shrink-0">${escapeHtml(it.fname)}:${it.line}</span>
            <span class="truncate">${escapeHtml(it.msg)}</span>
          </button>
        `).join('');
        drawerBodyEl.querySelectorAll('[data-jump-file]').forEach(btn => {
          btn.addEventListener('click', () => {
            switchFile(btn.dataset.jumpFile);
            const ln = Math.max(1, Number(btn.dataset.jumpLine) || 1);
            editorEl.focus();
            editorEl.scrollTop = Math.max(0, (ln - 3) * 21);
          });
        });
      }
    } else {
      if (!consoleLogs.length) {
        drawerBodyEl.innerHTML = '<div class="text-[11px] text-slate-400 px-3 py-1.5">Chưa có log từ console.log().</div>';
      } else {
        drawerBodyEl.innerHTML = consoleLogs.map(log => {
          const cls = log.level === 'error' ? 'text-red-400 bg-red-950/30' : log.level === 'warn' ? 'text-amber-300' : 'text-emerald-300';
          return `<div class="px-3 py-1 text-[11px] font-mono border-b border-[#252526] ${cls}">[${escapeHtml(log.level)}] ${escapeHtml(log.text)}</div>`;
        }).join('');
      }
    }
  }

  function switchFile(name) {
    if (!files.hasOwnProperty(name)) return;
    activeFile = name;
    editorEl.value = files[activeFile];
    refreshAll();
  }

  function refreshAll() {
    lintAllFiles();
    renderFileList();
    renderTabs();
    renderEditorDecorations();
    renderDrawer();
  }

  function runCode() {
    consoleLogs = [];
    const htmlKey = files['index.html'] !== undefined
      ? 'index.html'
      : Object.keys(files).find(n => getExt(n) === '.html' || getExt(n) === '.htm');

    const cssBundle = Object.keys(files)
      .filter(n => getExt(n) === '.css')
      .map(n => `/* ${n} */\n${files[n]}`)
      .join('\n');

    const jsBundle = Object.keys(files)
      .filter(n => getExt(n) === '.js' || getExt(n) === '.mjs')
      .map(n => `/* ${n} */\n${files[n]}`)
      .join('\n');

    const bridgeScript = `<script>
      (function(){
        const send = (level, args) => {
          try {
            parent.postMessage({ __cs_log: true, level, text: args.map(a => typeof a === 'object' ? JSON.stringify(a) : String(a)).join(' ') }, '*');
          } catch(e) {}
        };
        const oLog = console.log, oWarn = console.warn, oErr = console.error;
        console.log = (...a) => { send('log', a); oLog.apply(console, a); };
        console.warn = (...a) => { send('warn', a); oWarn.apply(console, a); };
        console.error = (...a) => { send('error', a); oErr.apply(console, a); };
        window.onerror = (msg, src, line) => { send('error', [msg + ' (dòng ' + line + ')']); };
      })();
    </script>`;

    let docHtml = htmlKey
      ? files[htmlKey]
      : `<pre style="font-family:monospace;padding:16px;white-space:pre-wrap;">${escapeHtml(files[activeFile] || '')}</pre>`;

    if (htmlKey) {
      if (cssBundle) {
        const styleTag = `<style>${cssBundle}</style>`;
        docHtml = /<\/head>/i.test(docHtml) ? docHtml.replace(/<\/head>/i, `${styleTag}\n</head>`) : styleTag + docHtml;
      }
      const scriptTags = `${bridgeScript}\n${jsBundle ? `<script>${jsBundle.replace(/<\/script>/gi, '<\\/script>')}</script>` : ''}`;
      docHtml = /<\/body>/i.test(docHtml) ? docHtml.replace(/<\/body>/i, `${scriptTags}\n</body>`) : docHtml + scriptTags;
    }

    previewEl.srcdoc = docHtml;
    renderDrawer();
  }

  window.addEventListener('message', (e) => {
    if (e.data && e.data.__cs_log) {
      consoleLogs.push({ level: e.data.level || 'log', text: e.data.text || '' });
      if (consoleLogs.length > 50) consoleLogs.shift();
      renderDrawer();
    }
  });

  editorEl.addEventListener('input', () => {
    files[activeFile] = editorEl.value;
    refreshAll();
    if (previewOpen) {
      clearTimeout(runTimer);
      runTimer = setTimeout(runCode, 450);
    }
  });

  editorEl.addEventListener('scroll', () => {
    gutterEl.scrollTop = editorEl.scrollTop;
    backdropEl.scrollTop = editorEl.scrollTop;
    backdropEl.scrollLeft = editorEl.scrollLeft;
  });

  editorEl.addEventListener('click', updateCursorInfo);
  editorEl.addEventListener('keyup', updateCursorInfo);

  // Coding ergonomics: Tab = 2 spaces & auto-close brackets/quotes
  const AUTO_PAIRS = { '(': ')', '[': ']', '{': '}', '"': '"', "'": "'" };
  editorEl.addEventListener('keydown', (e) => {
    if (e.key === 'Tab') {
      e.preventDefault();
      const s = editorEl.selectionStart;
      const end = editorEl.selectionEnd;
      editorEl.value = editorEl.value.slice(0, s) + '  ' + editorEl.value.slice(end);
      editorEl.selectionStart = editorEl.selectionEnd = s + 2;
      files[activeFile] = editorEl.value;
      refreshAll();
    } else if (AUTO_PAIRS[e.key] && editorEl.selectionStart === editorEl.selectionEnd) {
      const s = editorEl.selectionStart;
      const closeCh = AUTO_PAIRS[e.key];
      e.preventDefault();
      editorEl.value = editorEl.value.slice(0, s) + e.key + closeCh + editorEl.value.slice(s);
      editorEl.selectionStart = editorEl.selectionEnd = s + 1;
      files[activeFile] = editorEl.value;
      refreshAll();
    }
  });

  // Create New File with extension validation
  function openNewBar() {
    if (explorerEl.classList.contains('hidden')) {
      explorerEl.classList.remove('hidden');
      if (toggleExplorerBtn) toggleExplorerBtn.classList.add('bg-[#3f3f46]', 'text-white');
    }
    newBar.classList.remove('hidden');
    newNameInput.value = '';
    newErrEl.textContent = '';
    newErrEl.classList.add('hidden');
    newNameInput.focus();
  }

  function confirmNewFile() {
    const raw = newNameInput.value.trim();
    if (!raw) {
      newErrEl.textContent = 'Nhập tên tệp kèm đuôi ngôn ngữ (vd: app.js, about.html).';
      newErrEl.classList.remove('hidden');
      return;
    }
    const ext = getExt(raw);
    if (!VALID_EXTS.includes(ext)) {
      newErrEl.textContent = `Thiếu hoặc sai đuôi tệp! Hỗ trợ: ${VALID_EXTS.join(', ')}`;
      newErrEl.classList.remove('hidden');
      return;
    }
    if (files.hasOwnProperty(raw)) {
      newErrEl.textContent = `Tệp "${raw}" đã tồn tại.`;
      newErrEl.classList.remove('hidden');
      return;
    }
    const templates = {
      '.html': '<!DOCTYPE html>\n<html lang="vi">\n<head>\n  <meta charset="UTF-8" />\n  <title>Trang mới</title>\n</head>\n<body>\n  <h1>Xin chào!</h1>\n</body>\n</html>',
      '.css': '/* Viết mã CSS tại đây */\nbody {\n  font-family: sans-serif;\n}',
      '.js': '// Viết mã JavaScript tại đây\nconsole.log("Sẵn sàng!");',
      '.json': '{\n  "name": "du-an-hoc-code",\n  "version": "1.0.0"\n}',
      '.svg': '<svg xmlns="http://www.w3.org/2000/svg" width="120" height="120" viewBox="0 0 120 120">\n  <circle cx="60" cy="60" r="45" fill="#4f46e5" />\n</svg>'
    };
    files[raw] = templates[ext] || '';
    newBar.classList.add('hidden');
    switchFile(raw);
    if (previewOpen) runCode();
    showToast(`Đã tạo tệp ${raw}`);
  }

  document.getElementById('cs-sidebar-new').addEventListener('click', openNewBar);
  document.getElementById('cs-new-confirm').addEventListener('click', confirmNewFile);
  document.getElementById('cs-new-cancel').addEventListener('click', () => newBar.classList.add('hidden'));
  newNameInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') confirmNewFile();
    if (e.key === 'Escape') newBar.classList.add('hidden');
  });

  // Info / Supported Languages & Notice Toggle
  const infoBtn = document.getElementById('cs-info-btn');
  const infoCloseBtn = document.getElementById('cs-info-close');
  if (infoBtn && infoBoxEl) {
    infoBtn.addEventListener('click', () => infoBoxEl.classList.toggle('hidden'));
  }
  if (infoCloseBtn && infoBoxEl) {
    infoCloseBtn.addEventListener('click', () => infoBoxEl.classList.add('hidden'));
  }

  // Upload files from computer (inside Explorer)
  document.getElementById('cs-sidebar-upload').addEventListener('click', () => uploadInput.click());
  uploadInput.addEventListener('change', async (e) => {
    const list = Array.from(e.target.files || []);
    if (!list.length) return;
    let firstLoaded = null;
    for (const file of list) {
      const ext = getExt(file.name);
      if (!VALID_EXTS.includes(ext)) {
        showToast(`Bỏ qua "${file.name}" vì không đúng đuôi tệp hỗ trợ.`);
        continue;
      }
      const text = await file.text();
      files[file.name] = text;
      if (!firstLoaded) firstLoaded = file.name;
    }
    uploadInput.value = '';
    if (firstLoaded) {
      switchFile(firstLoaded);
      if (previewOpen) runCode();
      showToast(`Đã tải lên ${list.length} tệp vào danh sách!`);
    }
  });

  // Download active file
  document.getElementById('cs-download-btn').addEventListener('click', () => {
    const blob = new Blob([files[activeFile] || ''], { type: 'text/plain;charset=utf-8' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = activeFile;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1500);
    showToast(`Đã tải xuống ${activeFile}`);
  });

  // Run Code -> Opens Preview right inside the Code Workbench
  document.getElementById('cs-run-btn').addEventListener('click', () => {
    setPreviewOpen(true);
    runCode();
    showToast('Đã chạy mã nguồn ngay trong khung!');
  });

  document.getElementById('cs-preview-reload').addEventListener('click', runCode);
  document.getElementById('cs-preview-close').addEventListener('click', () => setPreviewOpen(false));

  // Reset Starter Project (inside workbench)
  document.getElementById('cs-reset-btn').addEventListener('click', () => {
    files = { ...STARTER_FILES };
    activeFile = 'index.html';
    editorEl.value = files[activeFile];
    refreshAll();
    if (previewOpen) runCode();
    showToast('Đã khôi phục dự án mẫu (index.html, style.css, script.js)!');
  });

  // Format indentation helper
  document.getElementById('cs-format-btn').addEventListener('click', () => {
    const ext = getExt(activeFile);
    if (ext === '.json') {
      try {
        editorEl.value = JSON.stringify(JSON.parse(editorEl.value), null, 2);
        files[activeFile] = editorEl.value;
        refreshAll();
        showToast('Đã căn chỉnh JSON!');
      } catch (e) {
        showToast('JSON đang có lỗi cú pháp, hãy sửa dòng báo đỏ trước.');
      }
      return;
    }
    const cleaned = editorEl.value.split('\n').map(l => l.replace(/\s+$/g, '')).join('\n');
    editorEl.value = cleaned;
    files[activeFile] = cleaned;
    refreshAll();
    showToast('Đã làm gọn khoảng trắng cuối dòng!');
  });

  // Titlebar Layout Icons
  if (toggleExplorerBtn) {
    toggleExplorerBtn.addEventListener('click', () => {
      const hidden = explorerEl.classList.toggle('hidden');
      toggleExplorerBtn.classList.toggle('bg-[#3f3f46]', !hidden);
      toggleExplorerBtn.classList.toggle('text-white', !hidden);
    });
  }
  if (toggleDrawerBtn) {
    toggleDrawerBtn.addEventListener('click', () => setDrawerOpen(!drawerOpen));
  }
  if (togglePreviewBtn) {
    togglePreviewBtn.addEventListener('click', () => {
      setPreviewOpen(!previewOpen);
      if (previewOpen) runCode();
    });
  }
  document.getElementById('cs-drawer-close').addEventListener('click', () => setDrawerOpen(false));

  statusErrEl.addEventListener('click', () => {
    activeDrawerTab = 'problems';
    setDrawerOpen(!drawerOpen);
    renderDrawer();
  });
  if (statusConsoleEl) {
    statusConsoleEl.addEventListener('click', () => {
      activeDrawerTab = 'console';
      setDrawerOpen(!drawerOpen);
      renderDrawer();
    });
  }

  tabProblemsBtn.addEventListener('click', () => { activeDrawerTab = 'problems'; setDrawerOpen(true); renderDrawer(); });
  tabConsoleBtn.addEventListener('click', () => { activeDrawerTab = 'console'; setDrawerOpen(true); renderDrawer(); });

  // Fullscreen & Window Controls
  if (fullscreenBtn) fullscreenBtn.addEventListener('click', () => setFullscreen(!isFullscreen));
  document.getElementById('cs-win-max').addEventListener('click', () => setFullscreen(!isFullscreen));
  if (winCloseBtn) winCloseBtn.addEventListener('click', () => setFullscreen(false));
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && isFullscreen) setFullscreen(false);
  });

  editorEl.value = files[activeFile];
  refreshAll();
};
