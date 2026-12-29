/**
 * TNT OneHub — Đổi định dạng ảnh hàng loạt (100% Canvas trên RAM, không gửi server)
 */
(function () {
  'use strict';

  function formatSize(bytes) {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
  }

  function extForMime(mime) {
    if (mime === 'image/webp') return 'webp';
    if (mime === 'image/jpeg') return 'jpg';
    return 'png';
  }

  window.initBatchImageConvert = function initBatchImageConvert() {
    const panel = document.getElementById('panel-batch-image');
    if (!panel || panel.dataset.ready === '1') return;
    panel.dataset.ready = '1';

    const dropzone = document.getElementById('bi-dropzone');
    const fileInput = document.getElementById('bi-input');
    const formatSel = document.getElementById('bi-format');
    const qualityRange = document.getElementById('bi-quality');
    const qualityVal = document.getElementById('bi-quality-val');
    const maxWidthInp = document.getElementById('bi-max-width');
    const convertBtn = document.getElementById('bi-convert-btn');
    const clearBtn = document.getElementById('bi-clear-btn');
    const listEl = document.getElementById('bi-list');
    const summaryEl = document.getElementById('bi-summary');

    let files = [];
    let objectUrls = [];

    function revokeAll() {
      objectUrls.forEach(u => URL.revokeObjectURL(u));
      objectUrls = [];
    }

    function renderQueue() {
      listEl.textContent = '';
      if (files.length === 0) {
        summaryEl.textContent = 'Chưa có ảnh nào được chọn.';
        return;
      }
      const total = files.reduce((s, f) => s + f.size, 0);
      summaryEl.textContent = `Đã chọn ${files.length} ảnh (${formatSize(total)})`;
      files.forEach(f => {
        const row = document.createElement('div');
        row.className = 'et-list-row';
        const info = document.createElement('div');
        info.style.fontSize = '0.8rem';
        const name = document.createElement('strong');
        name.textContent = f.name;
        const meta = document.createElement('div');
        meta.style.fontSize = '0.73rem';
        meta.style.opacity = '0.75';
        meta.textContent = `${f.type || 'image'} • ${formatSize(f.size)}`;
        info.appendChild(name);
        info.appendChild(meta);
        row.appendChild(info);
        listEl.appendChild(row);
      });
    }

    function addFiles(fileList) {
      const imgs = Array.from(fileList || []).filter(f => f.type.startsWith('image/'));
      if (!imgs.length) return;
      files = files.concat(imgs);
      renderQueue();
    }

    function convertOne(file, mime, quality, maxWidth) {
      return new Promise((resolve, reject) => {
        const img = new Image();
        const srcUrl = URL.createObjectURL(file);
        img.onload = () => {
          URL.revokeObjectURL(srcUrl);
          let w = img.naturalWidth;
          let h = img.naturalHeight;
          if (maxWidth > 0 && w > maxWidth) {
            h = Math.round(h * (maxWidth / w));
            w = maxWidth;
          }
          const canvas = document.createElement('canvas');
          canvas.width = w;
          canvas.height = h;
          const ctx = canvas.getContext('2d');
          ctx.imageSmoothingEnabled = true;
          ctx.imageSmoothingQuality = 'high';
          if (mime === 'image/jpeg') {
            ctx.fillStyle = '#ffffff';
            ctx.fillRect(0, 0, w, h);
          }
          ctx.drawImage(img, 0, 0, w, h);
          canvas.toBlob(blob => {
            if (!blob) return reject(new Error('Không thể xuất ảnh'));
            const base = file.name.replace(/\.[^.]+$/, '');
            resolve({
              origName: file.name,
              origSize: file.size,
              outName: `${base}.${extForMime(mime)}`,
              outSize: blob.size,
              width: w,
              height: h,
              blob
            });
          }, mime, quality);
        };
        img.onerror = () => {
          URL.revokeObjectURL(srcUrl);
          reject(new Error('Tệp ảnh không hợp lệ'));
        };
        img.src = srcUrl;
      });
    }

    qualityRange.addEventListener('input', () => {
      qualityVal.textContent = `${qualityRange.value}%`;
    });

    dropzone.addEventListener('click', () => fileInput.click());
    fileInput.addEventListener('change', () => addFiles(fileInput.files));
    dropzone.addEventListener('dragover', e => { e.preventDefault(); dropzone.classList.add('is-drag'); });
    dropzone.addEventListener('dragleave', () => dropzone.classList.remove('is-drag'));
    dropzone.addEventListener('drop', e => {
      e.preventDefault();
      dropzone.classList.remove('is-drag');
      addFiles(e.dataTransfer.files);
    });

    clearBtn.addEventListener('click', () => {
      files = [];
      fileInput.value = '';
      revokeAll();
      renderQueue();
    });

    convertBtn.addEventListener('click', async () => {
      if (!files.length) return;
      const mime = formatSel.value;
      const quality = Math.max(0.1, Math.min(1, Number(qualityRange.value) / 100));
      const maxWidth = Math.max(0, Number(maxWidthInp.value) || 0);

      convertBtn.disabled = true;
      summaryEl.textContent = 'Đang chuyển đổi trên trình duyệt...';
      revokeAll();
      listEl.textContent = '';

      let okCount = 0;
      for (const f of files) {
        try {
          const res = await convertOne(f, mime, quality, maxWidth);
          const url = URL.createObjectURL(res.blob);
          objectUrls.push(url);
          const diffPct = Math.round(((res.outSize - res.origSize) / Math.max(1, res.origSize)) * 100);
          const row = document.createElement('div');
          row.className = 'et-list-row';

          const info = document.createElement('div');
          info.style.fontSize = '0.8rem';
          const name = document.createElement('strong');
          name.textContent = `${res.outName} (${res.width}×${res.height})`;
          const meta = document.createElement('div');
          meta.style.fontSize = '0.73rem';
          meta.style.opacity = '0.78';
          meta.textContent = `${formatSize(res.origSize)} → ${formatSize(res.outSize)} (${diffPct > 0 ? '+' : ''}${diffPct}%)`;
          info.appendChild(name);
          info.appendChild(meta);

          const dl = document.createElement('a');
          dl.className = 'et-btn et-primary';
          dl.href = url;
          dl.download = res.outName;
          dl.textContent = 'Tải về';

          row.appendChild(info);
          row.appendChild(dl);
          listEl.appendChild(row);
          okCount++;
        } catch (err) {
          const row = document.createElement('div');
          row.className = 'et-list-row';
          row.textContent = `Lỗi chuyển đổi ${f.name}: ${err.message}`;
          listEl.appendChild(row);
        }
      }
      summaryEl.textContent = `Hoàn tất ${okCount} / ${files.length} ảnh.`;
      convertBtn.disabled = false;
    });
  };
})();
