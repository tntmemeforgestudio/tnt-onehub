window.initPdfTools = function () {
  const { showToast, escapeHtml } = window.AppUtils;

  const tabs = document.querySelectorAll('[data-pdf-tab]');
  const panels = document.querySelectorAll('.pdf-subpanel');
  tabs.forEach(btn => {
    btn.addEventListener('click', () => {
      const target = btn.dataset.pdfTab;
      tabs.forEach(b => {
        b.className = b.dataset.pdfTab === target
          ? 'px-4 py-2 rounded-xl text-xs font-bold bg-rose-600 text-white shadow-sm'
          : 'px-4 py-2 rounded-xl text-xs font-bold bg-white border border-slate-200 text-slate-700 hover:bg-slate-50';
      });
      panels.forEach(p => p.classList.toggle('hidden', p.id !== 'pdf-panel-' + target));
    });
  });

  function checkLib() {
    if (!window.PDFLib) {
      showToast('Thư viện PDF chưa sẵn sàng (cần kết nối mạng để tải pdf-lib).');
      return false;
    }
    return true;
  }

  function downloadPdfBytes(bytes, filename) {
    const blob = new Blob([bytes], { type: 'application/pdf' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 2000);
  }

  // 1. Merge PDFs
  let mergeFiles = [];
  const mergeInput = document.getElementById('pdf-merge-input');
  const mergeListEl = document.getElementById('pdf-merge-list');

  function renderMergeList() {
    if (!mergeFiles.length) {
      mergeListEl.innerHTML = '<div class="text-xs text-slate-400 text-center py-4">Chưa có tệp PDF nào. Hãy chọn từ 2 tệp trở lên để ghép.</div>';
      return;
    }
    mergeListEl.innerHTML = mergeFiles.map((f, idx) => `
      <div class="flex items-center justify-between gap-2 px-3 py-2 rounded-xl border border-slate-200 bg-slate-50 text-xs">
        <div class="flex items-center gap-2 min-w-0">
          <span class="px-2 py-0.5 rounded bg-rose-100 text-rose-700 font-bold">#${idx + 1}</span>
          <span class="font-semibold text-slate-800 truncate">${escapeHtml(f.name)}</span>
          <span class="text-slate-400 shrink-0">(${(f.size / 1024).toFixed(1)} KB)</span>
        </div>
        <div class="flex items-center gap-1 shrink-0">
          <button type="button" data-pdf-up="${idx}" class="px-2 py-1 rounded bg-white border border-slate-200 hover:bg-slate-100">↑</button>
          <button type="button" data-pdf-dn="${idx}" class="px-2 py-1 rounded bg-white border border-slate-200 hover:bg-slate-100">↓</button>
          <button type="button" data-pdf-rm="${idx}" class="px-2 py-1 rounded bg-white border border-rose-200 text-rose-600 hover:bg-rose-50">✕</button>
        </div>
      </div>
    `).join('');

    mergeListEl.querySelectorAll('[data-pdf-up]').forEach(b => b.addEventListener('click', () => {
      const i = Number(b.dataset.pdfUp);
      if (i > 0) { [mergeFiles[i - 1], mergeFiles[i]] = [mergeFiles[i], mergeFiles[i - 1]]; renderMergeList(); }
    }));
    mergeListEl.querySelectorAll('[data-pdf-dn]').forEach(b => b.addEventListener('click', () => {
      const i = Number(b.dataset.pdfDn);
      if (i < mergeFiles.length - 1) { [mergeFiles[i + 1], mergeFiles[i]] = [mergeFiles[i], mergeFiles[i + 1]]; renderMergeList(); }
    }));
    mergeListEl.querySelectorAll('[data-pdf-rm]').forEach(b => b.addEventListener('click', () => {
      mergeFiles.splice(Number(b.dataset.pdfRm), 1); renderMergeList();
    }));
  }

  mergeInput.addEventListener('change', (e) => {
    const added = Array.from(e.target.files || []).filter(f => f.name.toLowerCase().endsWith('.pdf'));
    mergeFiles.push(...added);
    mergeInput.value = '';
    renderMergeList();
  });

  document.getElementById('pdf-merge-btn').addEventListener('click', async () => {
    if (!checkLib()) return;
    if (mergeFiles.length < 2) return showToast('Vui lòng chọn ít nhất 2 tệp PDF để ghép!');
    try {
      const merged = await window.PDFLib.PDFDocument.create();
      for (const file of mergeFiles) {
        const buf = await file.arrayBuffer();
        const doc = await window.PDFLib.PDFDocument.load(buf);
        const copied = await merged.copyPages(doc, doc.getPageIndices());
        copied.forEach(p => merged.addPage(p));
      }
      const out = await merged.save();
      downloadPdfBytes(out, 'ghep-pdf-tnt.pdf');
      showToast('Đã ghép xong và tải xuống PDF!');
    } catch (err) {
      showToast('Không thể đọc 1 trong các tệp PDF (có thể tệp bị khóa mật khẩu).');
    }
  });

  // 2. Split / Extract Pages
  let splitFileBuf = null;
  let splitTotalPages = 0;
  const splitInput = document.getElementById('pdf-split-input');
  const splitInfo = document.getElementById('pdf-split-info');
  const splitRange = document.getElementById('pdf-split-range');

  splitInput.addEventListener('change', async (e) => {
    const f = e.target.files && e.target.files[0];
    if (!f || !checkLib()) return;
    try {
      splitFileBuf = await f.arrayBuffer();
      const doc = await window.PDFLib.PDFDocument.load(splitFileBuf);
      splitTotalPages = doc.getPageCount();
      splitInfo.textContent = `Đã tải "${f.name}" — Tổng cộng ${splitTotalPages} trang.`;
      splitRange.value = `1-${Math.min(2, splitTotalPages)}`;
    } catch (err) {
      showToast('Không thể đọc tệp PDF này.');
    }
  });

  function parsePageRanges(str, maxPage) {
    const set = new Set();
    str.split(',').map(s => s.trim()).filter(Boolean).forEach(part => {
      if (part.includes('-')) {
        const [a, b] = part.split('-').map(n => parseInt(n.trim(), 10));
        if (!isNaN(a) && !isNaN(b)) {
          const s = Math.max(1, Math.min(a, b));
          const e = Math.min(maxPage, Math.max(a, b));
          for (let i = s; i <= e; i++) set.add(i - 1);
        }
      } else {
        const n = parseInt(part, 10);
        if (!isNaN(n) && n >= 1 && n <= maxPage) set.add(n - 1);
      }
    });
    return Array.from(set).sort((a, b) => a - b);
  }

  document.getElementById('pdf-split-btn').addEventListener('click', async () => {
    if (!checkLib()) return;
    if (!splitFileBuf) return showToast('Vui lòng tải 1 tệp PDF lên trước!');
    const indices = parsePageRanges(splitRange.value, splitTotalPages);
    if (!indices.length) return showToast(`Nhập khoảng trang hợp lệ từ 1 đến ${splitTotalPages}.`);
    const srcDoc = await window.PDFLib.PDFDocument.load(splitFileBuf);
    const outDoc = await window.PDFLib.PDFDocument.create();
    const pages = await outDoc.copyPages(srcDoc, indices);
    pages.forEach(p => outDoc.addPage(p));
    const bytes = await outDoc.save();
    downloadPdfBytes(bytes, 'tach-trang-tnt.pdf');
    showToast(`Đã trích xuất ${indices.length} trang thành PDF mới!`);
  });

  // 3. Images -> PDF
  let imgFiles = [];
  const imgInput = document.getElementById('pdf-img-input');
  const imgList = document.getElementById('pdf-img-list');

  function renderImgList() {
    if (!imgFiles.length) {
      imgList.innerHTML = '<div class="text-xs text-slate-400 text-center py-4">Chưa có ảnh nào. Hỗ trợ JPG, PNG.</div>';
      return;
    }
    imgList.innerHTML = imgFiles.map((f, idx) => `
      <div class="flex items-center justify-between px-3 py-2 rounded-xl border border-slate-200 bg-slate-50 text-xs">
        <span class="font-semibold text-slate-800 truncate">${idx + 1}. ${escapeHtml(f.name)}</span>
        <button type="button" data-img-rm="${idx}" class="text-rose-600 font-bold px-2">✕</button>
      </div>
    `).join('');
    imgList.querySelectorAll('[data-img-rm]').forEach(b => b.addEventListener('click', () => {
      imgFiles.splice(Number(b.dataset.imgRm), 1); renderImgList();
    }));
  }

  imgInput.addEventListener('change', (e) => {
    const added = Array.from(e.target.files || []).filter(f => /\.(jpe?g|png)$/i.test(f.name));
    imgFiles.push(...added);
    imgInput.value = '';
    renderImgList();
  });

  document.getElementById('pdf-img-btn').addEventListener('click', async () => {
    if (!checkLib()) return;
    if (!imgFiles.length) return showToast('Vui lòng chọn ít nhất 1 ảnh JPG hoặc PNG!');
    const pageMode = document.getElementById('pdf-img-page').value;
    const pdfDoc = await window.PDFLib.PDFDocument.create();

    for (const file of imgFiles) {
      const buf = await file.arrayBuffer();
      const isPng = file.name.toLowerCase().endsWith('.png');
      const embedded = isPng ? await pdfDoc.embedPng(buf) : await pdfDoc.embedJpg(buf);
      const { width, height } = embedded.scale(1);
      if (pageMode === 'a4') {
        const page = pdfDoc.addPage([595.28, 841.89]);
        const scale = Math.min(555 / width, 800 / height);
        const dw = width * scale;
        const dh = height * scale;
        page.drawImage(embedded, {
          x: (595.28 - dw) / 2,
          y: (841.89 - dh) / 2,
          width: dw,
          height: dh
        });
      } else {
        const page = pdfDoc.addPage([width, height]);
        page.drawImage(embedded, { x: 0, y: 0, width, height });
      }
    }
    const bytes = await pdfDoc.save();
    downloadPdfBytes(bytes, 'anh-sang-pdf-tnt.pdf');
    showToast('Đã chuyển ảnh thành PDF và tải xuống!');
  });

  renderMergeList();
  renderImgList();
};
