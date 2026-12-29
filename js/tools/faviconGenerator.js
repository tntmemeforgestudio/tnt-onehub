/**
 * TNT OneHub — Tạo Favicon & Bộ Icon Web/PWA (Nâng cấp đầy đủ)
 * - Nền đơn sắc hoặc Gradient 2 màu, góc bo, viền, padding logo, font chữ
 * - Xem trước giả lập ngay trên Tab trình duyệt
 * - Xuất 6 cỡ PNG (16, 32, 48, 180, 192, 512) + tệp favicon.ico nhị phân chuẩn + site.webmanifest
 */
(function () {
  'use strict';

  const SIZES = [
    { size: 16, file: 'favicon-16x16.png', label: '16×16 Tab' },
    { size: 32, file: 'favicon-32x32.png', label: '32×32 Tab HD' },
    { size: 48, file: 'favicon-48x48.png', label: '48×48 Google' },
    { size: 180, file: 'apple-touch-icon.png', label: '180×180 iOS' },
    { size: 192, file: 'icon-192.png', label: '192×192 Android' },
    { size: 512, file: 'icon-512.png', label: '512×512 PWA' }
  ];

  // Tạo tệp .ico chuẩn (chứa PNG 32×32) trực tiếp trên RAM
  function buildIcoFromPngBytes(pngBytes, size) {
    const out = new Uint8Array(22 + pngBytes.length);
    const dv = new DataView(out.buffer);
    dv.setUint16(0, 0, true); // reserved
    dv.setUint16(2, 1, true); // type: 1 = icon
    dv.setUint16(4, 1, true); // image count
    out[6] = size >= 256 ? 0 : size;
    out[7] = size >= 256 ? 0 : size;
    out[8] = 0; // colors
    out[9] = 0; // reserved
    dv.setUint16(10, 1, true); // color planes
    dv.setUint16(12, 32, true); // bits per pixel
    dv.setUint32(14, pngBytes.length, true); // size
    dv.setUint32(18, 22, true); // offset
    out.set(pngBytes, 22);
    return new Blob([out], { type: 'image/x-icon' });
  }

  window.initFaviconGenerator = function initFaviconGenerator() {
    const panel = document.getElementById('panel-favicon-gen');
    if (!panel || panel.dataset.ready === '1') return;
    panel.dataset.ready = '1';

    const $ = id => document.getElementById(id);
    const fileInp = $('fv-file');
    const textInp = $('fv-text');
    const appNameInp = $('fv-app-name');
    const bgInp = $('fv-bg');
    const bg2Inp = $('fv-bg2');
    const gradChk = $('fv-use-grad');
    const fgInp = $('fv-fg');
    const fontSel = $('fv-font');
    const radiusInp = $('fv-radius');
    const radiusVal = $('fv-radius-val');
    const padInp = $('fv-pad');
    const padVal = $('fv-pad-val');
    const borderInp = $('fv-border');
    const borderVal = $('fv-border-val');
    const borderCol = $('fv-border-col');
    const clearImgBtn = $('fv-clear-img');
    const icoBtn = $('fv-dl-ico');
    const manifestBtn = $('fv-dl-manifest');
    const tabIcon = $('fv-tab-icon');
    const tabTitle = $('fv-tab-title');
    const grid = $('fv-grid');
    const codeEl = $('fv-code');
    const copyBtn = $('fv-copy-btn');
    const codeTabs = panel.querySelectorAll('[data-fv-tab]');
    const shapeBtns = panel.querySelectorAll('[data-fv-shape]');

    let loadedImg = null;
    let urls = [];
    let activeCodeTab = 'html';
    let last32Canvas = null;

    function getHtmlSnippet() {
      return [
        '<link rel="icon" href="/favicon.ico" sizes="any" />',
        '<link rel="icon" type="image/png" sizes="32x32" href="/favicon-32x32.png" />',
        '<link rel="icon" type="image/png" sizes="16x16" href="/favicon-16x16.png" />',
        '<link rel="apple-touch-icon" sizes="180x180" href="/apple-touch-icon.png" />',
        '<link rel="manifest" href="/site.webmanifest" />'
      ].join('\n');
    }

    function getManifestSnippet() {
      const name = (appNameInp.value || 'TNT OneHub').trim();
      return JSON.stringify({
        name,
        short_name: name.slice(0, 12),
        theme_color: bgInp.value || '#4f46e5',
        background_color: '#000000',
        display: 'standalone',
        icons: [
          { src: '/icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: '/icon-512.png', sizes: '512x512', type: 'image/png' }
        ]
      }, null, 2);
    }

    function updateCode() {
      codeEl.textContent = activeCodeTab === 'html' ? getHtmlSnippet() : getManifestSnippet();
      codeTabs.forEach(t => t.classList.toggle('is-active', t.dataset.fvTab === activeCodeTab));
    }

    function revoke() {
      urls.forEach(u => URL.revokeObjectURL(u));
      urls = [];
    }

    function drawIcon(canvas, size) {
      canvas.width = size;
      canvas.height = size;
      const ctx = canvas.getContext('2d');
      ctx.clearRect(0, 0, size, size);

      const bWidth = (Number(borderInp.value) || 0) * (size / 128);
      const rPct = Number(radiusInp.value) || 0;
      const r = Math.min(size / 2, (size * rPct) / 100);

      const clipRounded = () => {
        ctx.beginPath();
        ctx.moveTo(r, 0);
        ctx.arcTo(size, 0, size, size, r);
        ctx.arcTo(size, size, 0, size, r);
        ctx.arcTo(0, size, 0, 0, r);
        ctx.arcTo(0, 0, size, 0, r);
        ctx.closePath();
      };

      ctx.save();
      clipRounded();
      ctx.clip();

      if (gradChk.checked) {
        const g = ctx.createLinearGradient(0, 0, size, size);
        g.addColorStop(0, bgInp.value || '#4f46e5');
        g.addColorStop(1, bg2Inp.value || '#ec4899');
        ctx.fillStyle = g;
      } else {
        ctx.fillStyle = bgInp.value || '#4f46e5';
      }
      ctx.fillRect(0, 0, size, size);

      const padPx = (size * (Number(padInp.value) || 0)) / 100;
      const inner = Math.max(2, size - padPx * 2);

      if (loadedImg) {
        const iw = loadedImg.naturalWidth;
        const ih = loadedImg.naturalHeight;
        const side = Math.min(iw, ih);
        const sx = (iw - side) / 2;
        const sy = (ih - side) / 2;
        ctx.drawImage(loadedImg, sx, sy, side, side, padPx, padPx, inner, inner);
      } else {
        ctx.fillStyle = fgInp.value || '#ffffff';
        const txt = (textInp.value || 'T').trim().slice(0, 2);
        const fontSize = Math.round(inner * (txt.length > 1 ? 0.5 : 0.62));
        const fam = fontSel.value === 'serif'
          ? 'Georgia, "Times New Roman", serif'
          : fontSel.value === 'mono'
            ? 'ui-monospace, SFMono-Regular, monospace'
            : '-apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
        ctx.font = `900 ${fontSize}px ${fam}`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(txt, size / 2, size / 2 + size * 0.03);
      }
      ctx.restore();

      if (bWidth > 0) {
        ctx.save();
        clipRounded();
        ctx.lineWidth = bWidth * 2;
        ctx.strokeStyle = borderCol.value || '#fde047';
        ctx.clip();
        ctx.stroke();
        ctx.restore();
      }
    }

    function renderAll() {
      radiusVal.textContent = `${radiusInp.value}%`;
      padVal.textContent = `${padInp.value}%`;
      borderVal.textContent = `${borderInp.value}px`;
      tabTitle.textContent = (appNameInp.value || 'TNT OneHub').trim();
      revoke();
      grid.textContent = '';

      SIZES.forEach(item => {
        const box = document.createElement('div');
        box.className = 'et-fav-box';

        const preview = document.createElement('canvas');
        drawIcon(preview, item.size);
        if (item.size === 32) last32Canvas = preview;

        const dispSize = Math.min(64, Math.max(24, item.size));
        preview.style.width = `${dispSize}px`;
        preview.style.height = `${dispSize}px`;
        preview.style.imageRendering = item.size <= 32 ? 'pixelated' : 'auto';

        const lbl = document.createElement('div');
        lbl.style.fontSize = '0.73rem';
        lbl.style.fontWeight = '700';
        lbl.textContent = item.label;

        const dl = document.createElement('a');
        dl.className = 'et-btn et-primary';
        dl.style.fontSize = '0.71rem';
        dl.style.padding = '0.32rem 0.62rem';
        dl.download = item.file;
        dl.textContent = 'Tải PNG';
        preview.toBlob(blob => {
          if (!blob) return;
          const u = URL.createObjectURL(blob);
          urls.push(u);
          dl.href = u;
        }, 'image/png');

        box.appendChild(preview);
        box.appendChild(lbl);
        box.appendChild(dl);
        grid.appendChild(box);
      });

      if (last32Canvas && tabIcon) {
        drawIcon(tabIcon, 32);
      }
      updateCode();
    }

    icoBtn.addEventListener('click', () => {
      if (!last32Canvas) return;
      last32Canvas.toBlob(async blob => {
        if (!blob) return;
        const buf = new Uint8Array(await blob.arrayBuffer());
        const icoBlob = buildIcoFromPngBytes(buf, 32);
        const u = URL.createObjectURL(icoBlob);
        const a = document.createElement('a');
        a.href = u;
        a.download = 'favicon.ico';
        a.click();
        setTimeout(() => URL.revokeObjectURL(u), 1000);
      }, 'image/png');
    });

    manifestBtn.addEventListener('click', () => {
      const blob = new Blob([getManifestSnippet() + '\n'], { type: 'application/manifest+json;charset=utf-8' });
      const u = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = u;
      a.download = 'site.webmanifest';
      a.click();
      setTimeout(() => URL.revokeObjectURL(u), 1000);
    });

    shapeBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        radiusInp.value = btn.dataset.fvShape;
        renderAll();
      });
    });

    codeTabs.forEach(tab => {
      tab.addEventListener('click', () => {
        activeCodeTab = tab.dataset.fvTab;
        updateCode();
      });
    });

    fileInp.addEventListener('change', () => {
      const f = fileInp.files && fileInp.files[0];
      if (!f) return;
      const img = new Image();
      const u = URL.createObjectURL(f);
      img.onload = () => {
        URL.revokeObjectURL(u);
        loadedImg = img;
        renderAll();
      };
      img.src = u;
    });

    clearImgBtn.addEventListener('click', () => {
      loadedImg = null;
      fileInp.value = '';
      renderAll();
    });

    [textInp, appNameInp, bgInp, bg2Inp, gradChk, fgInp, fontSel, radiusInp, padInp, borderInp, borderCol].forEach(el => {
      el.addEventListener('input', renderAll);
      el.addEventListener('change', renderAll);
    });

    copyBtn.addEventListener('click', () => {
      const txt = codeEl.textContent;
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(txt).catch(() => {});
      }
      if (window.AppUtils && typeof window.AppUtils.showToast === 'function') {
        window.AppUtils.showToast(activeCodeTab === 'html' ? 'Đã chép thẻ <link> HTML!' : 'Đã chép site.webmanifest!');
      }
    });

    renderAll();
  };
})();
