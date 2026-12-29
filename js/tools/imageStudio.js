window.initImageStudio = function () {
  const { showToast } = window.AppUtils;

  const fileInput = document.getElementById('img-file-input');
  const formatSel = document.getElementById('img-format');
  const qualitySlider = document.getElementById('img-quality');
  const qualityVal = document.getElementById('img-quality-val');
  const widthInput = document.getElementById('img-width');
  const heightInput = document.getElementById('img-height');
  const lockRatio = document.getElementById('img-lock-ratio');
  const filterSel = document.getElementById('img-filter');
  const previewImg = document.getElementById('img-preview-out');
  const origInfo = document.getElementById('img-orig-info');
  const outInfo = document.getElementById('img-out-info');
  const dlBtn = document.getElementById('img-dl-btn');

  let loadedImg = null;
  let origBytes = 0;
  let origName = 'anh-da-xu-ly';
  let rotateDeg = 0;
  let flipH = 1;
  let flipV = 1;
  let outBlobUrl = null;
  let aspect = 1;

  function formatBytes(b) {
    if (!b) return '0 B';
    if (b < 1024) return b + ' B';
    if (b < 1048576) return (b / 1024).toFixed(1) + ' KB';
    return (b / 1048576).toFixed(2) + ' MB';
  }

  function renderOutput() {
    if (!loadedImg) return;
    const q = Number(qualitySlider.value) / 100;
    qualityVal.textContent = `${qualitySlider.value}%`;

    const mime = formatSel.value;
    let targetW = Math.max(16, Math.min(6000, Number(widthInput.value) || loadedImg.naturalWidth));
    let targetH = Math.max(16, Math.min(6000, Number(heightInput.value) || loadedImg.naturalHeight));

    const swapped = (Math.abs(rotateDeg) % 180) === 90;
    const cw = swapped ? targetH : targetW;
    const ch = swapped ? targetW : targetH;

    const canvas = document.createElement('canvas');
    canvas.width = cw;
    canvas.height = ch;
    const ctx = canvas.getContext('2d');
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';

    if (mime === 'image/jpeg') {
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, cw, ch);
    }

    const filterMap = {
      none: 'none',
      grayscale: 'grayscale(100%)',
      sepia: 'sepia(85%)',
      bright: 'brightness(115%) contrast(108%)',
      contrast: 'contrast(130%) saturate(115%)',
      blur: 'blur(2px)'
    };
    ctx.filter = filterMap[filterSel.value] || 'none';

    ctx.translate(cw / 2, ch / 2);
    ctx.rotate((rotateDeg * Math.PI) / 180);
    ctx.scale(flipH, flipV);
    ctx.drawImage(loadedImg, -targetW / 2, -targetH / 2, targetW, targetH);

    canvas.toBlob((blob) => {
      if (!blob) return;
      if (outBlobUrl) URL.revokeObjectURL(outBlobUrl);
      outBlobUrl = URL.createObjectURL(blob);
      previewImg.src = outBlobUrl;
      previewImg.classList.remove('hidden');
      document.getElementById('img-empty-hint').classList.add('hidden');

      const savedPct = origBytes > 0 ? Math.round(((origBytes - blob.size) / origBytes) * 100) : 0;
      const diffTxt = savedPct >= 0 ? `giảm ${savedPct}%` : `tăng ${Math.abs(savedPct)}%`;
      outInfo.textContent = `${cw} × ${ch}px • ${formatBytes(blob.size)} (${diffTxt})`;
      dlBtn.disabled = false;
    }, mime, q);
  }

  fileInput.addEventListener('change', (e) => {
    const file = e.target.files && e.target.files[0];
    if (!file) return;
    origBytes = file.size;
    origName = file.name.replace(/\.[^.]+$/, '') || 'anh';
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      loadedImg = img;
      rotateDeg = 0;
      flipH = 1;
      flipV = 1;
      aspect = img.naturalWidth / Math.max(1, img.naturalHeight);
      widthInput.value = img.naturalWidth;
      heightInput.value = img.naturalHeight;
      origInfo.textContent = `${img.naturalWidth} × ${img.naturalHeight}px • ${formatBytes(origBytes)}`;
      URL.revokeObjectURL(url);
      renderOutput();
      showToast('Đã tải ảnh lên, sẵn sàng nén & chỉnh sửa!');
    };
    img.src = url;
  });

  widthInput.addEventListener('input', () => {
    if (lockRatio.checked && loadedImg) {
      const w = Number(widthInput.value) || 0;
      if (w > 0) heightInput.value = Math.max(1, Math.round(w / aspect));
    }
    renderOutput();
  });
  heightInput.addEventListener('input', () => {
    if (lockRatio.checked && loadedImg) {
      const h = Number(heightInput.value) || 0;
      if (h > 0) widthInput.value = Math.max(1, Math.round(h * aspect));
    }
    renderOutput();
  });

  document.querySelectorAll('[data-img-scale]').forEach(btn => {
    btn.addEventListener('click', () => {
      if (!loadedImg) return showToast('Hãy tải 1 ảnh lên trước!');
      const s = Number(btn.dataset.imgScale) || 1;
      widthInput.value = Math.max(16, Math.round(loadedImg.naturalWidth * s));
      heightInput.value = Math.max(16, Math.round(loadedImg.naturalHeight * s));
      renderOutput();
    });
  });

  document.getElementById('img-rot-l').addEventListener('click', () => { rotateDeg = (rotateDeg - 90) % 360; renderOutput(); });
  document.getElementById('img-rot-r').addEventListener('click', () => { rotateDeg = (rotateDeg + 90) % 360; renderOutput(); });
  document.getElementById('img-flip-h').addEventListener('click', () => { flipH *= -1; renderOutput(); });
  document.getElementById('img-flip-v').addEventListener('click', () => { flipV *= -1; renderOutput(); });

  [formatSel, qualitySlider, filterSel].forEach(el => el.addEventListener('input', renderOutput));

  dlBtn.addEventListener('click', () => {
    if (!outBlobUrl) return showToast('Vui lòng tải ảnh lên trước!');
    const ext = formatSel.value === 'image/png' ? 'png' : formatSel.value === 'image/webp' ? 'webp' : 'jpg';
    const a = document.createElement('a');
    a.href = outBlobUrl;
    a.download = `${origName}-tnt.${ext}`;
    a.click();
    showToast(`Đã tải xuống ${origName}-tnt.${ext}`);
  });
};
