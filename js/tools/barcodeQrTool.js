/**
 * TNT OneHub — Mã vạch (CODE128-B thuần JS, không CDN) & Quét QR từ ảnh
 */
(function () {
  'use strict';

  // Bảng mã vạch chuẩn ISO/IEC 15417 (Code 128) — mỗi chuỗi là độ rộng vạch/khoảng trống
  const C128 = [
    '212222','222122','222221','121223','121322','131222','122213','122312','132212','221213',
    '221312','231212','112232','122132','122231','113222','123122','123221','223211','221132',
    '221231','213212','223112','312131','311222','321122','321221','312212','322112','322211',
    '212123','212321','232121','111323','131123','131321','112313','132113','132311','211313',
    '231113','231311','112133','112331','132131','113123','113321','133121','313121','211331',
    '231131','213113','213311','213131','311123','311321','331121','312113','312311','332111',
    '314111','221411','431111','111224','111422','121124','121421','141122','141221','112214',
    '112412','122114','122411','142112','142211','241211','221114','413111','241112','134111',
    '111242','121142','121241','114212','124112','124211','411212','421112','421211','212141',
    '214121','412121','111143','111341','131141','114113','114311','411113','411311','113141',
    '114131','311141','411131','211412','211214','211232','2331112'
  ];

  function encodeCode128B(text) {
    const clean = String(text || '').replace(/[^\x20-\x7E]/g, '');
    if (!clean) return null;
    const codes = [104]; // Start B
    let checksum = 104;
    for (let i = 0; i < clean.length; i++) {
      const val = clean.charCodeAt(i) - 32;
      codes.push(val);
      checksum += val * (i + 1);
    }
    codes.push(checksum % 103);
    codes.push(106); // Stop
    return { clean, pattern: codes.map(c => C128[c]).join('') };
  }

  window.initBarcodeQrTool = function initBarcodeQrTool() {
    const panel = document.getElementById('panel-barcode-qr');
    if (!panel || panel.dataset.ready === '1') return;
    panel.dataset.ready = '1';

    const textInp = document.getElementById('bc-text');
    const scaleInp = document.getElementById('bc-scale');
    const canvas = document.getElementById('bc-canvas');
    const dlBtn = document.getElementById('bc-dl-btn');
    const errEl = document.getElementById('bc-err');

    const scanInp = document.getElementById('qr-scan-input');
    const scanOut = document.getElementById('qr-scan-result');
    const scanCopy = document.getElementById('qr-scan-copy');

    function renderBarcode() {
      const enc = encodeCode128B(textInp.value);
      if (!enc) {
        errEl.textContent = 'Nhập ký tự ASCII không dấu (A-Z, 0-9, ký hiệu) để tạo mã vạch.';
        return;
      }
      errEl.textContent = '';
      const modW = Math.max(1, Math.min(4, Number(scaleInp.value) || 2));
      const quiet = 10 * modW;
      let totalMods = 0;
      for (const ch of enc.pattern) totalMods += Number(ch);

      const width = totalMods * modW + quiet * 2;
      const barH = 88;
      const height = barH + 34;
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext('2d');
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, width, height);

      let x = quiet;
      for (let i = 0; i < enc.pattern.length; i++) {
        const w = Number(enc.pattern[i]) * modW;
        if (i % 2 === 0) {
          ctx.fillStyle = '#000000';
          ctx.fillRect(x, 8, w, barH);
        }
        x += w;
      }
      ctx.fillStyle = '#000000';
      ctx.font = 'bold 14px ui-monospace, SFMono-Regular, monospace';
      ctx.textAlign = 'center';
      ctx.fillText(enc.clean, width / 2, barH + 26);
    }

    dlBtn.addEventListener('click', () => {
      renderBarcode();
      const a = document.createElement('a');
      a.download = `barcode-${(textInp.value || 'tnt').replace(/[^a-zA-Z0-9_-]/g, '')}.png`;
      a.href = canvas.toDataURL('image/png');
      a.click();
    });

    textInp.addEventListener('input', renderBarcode);
    scaleInp.addEventListener('input', renderBarcode);
    renderBarcode();

    scanInp.addEventListener('change', async () => {
      const file = scanInp.files && scanInp.files[0];
      if (!file) return;
      if (!('BarcodeDetector' in window)) {
        scanOut.textContent = 'Trình duyệt này chưa hỗ trợ API BarcodeDetector gốc để đọc ảnh QR/mã vạch offline. Hãy thử bằng Chrome hoặc Edge mới nhất trên máy tính/điện thoại.';
        return;
      }
      try {
        const detector = new BarcodeDetector({ formats: ['qr_code', 'code_128', 'ean_13', 'ean_8'] });
        const bitmap = await createImageBitmap(file);
        const results = await detector.detect(bitmap);
        if (bitmap.close) bitmap.close();
        if (!results.length) {
          scanOut.textContent = 'Không nhận diện được mã QR hoặc mã vạch rõ nét trong ảnh này.';
          return;
        }
        scanOut.textContent = results.map(r => `[${r.format}] ${r.rawValue}`).join('\n');
      } catch (err) {
        scanOut.textContent = `Lỗi đọc ảnh: ${err.message}`;
      }
    });

    scanCopy.addEventListener('click', () => {
      const txt = scanOut.textContent.trim();
      if (!txt) return;
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(txt).catch(() => {});
      }
      if (window.AppUtils && typeof window.AppUtils.showToast === 'function') {
        window.AppUtils.showToast('Đã sao chép nội dung quét được!');
      }
    });
  };
})();
