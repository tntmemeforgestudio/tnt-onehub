/**
 * TNT OneHub — Kiểm tra Tốc độ Mạng thực tế (Ping / Jitter / Download / Upload)
 * Đo trực tiếp qua HTTPS stream tới Cloudflare Speed Test endpoint (speed.cloudflare.com).
 * Tuyệt đối không giả lập hay bịa số — nếu ngoại tuyến hoặc bị chặn sẽ báo rõ lý do.
 */
window.initSpeedTest = function () {
  const startBtn = document.getElementById('st-start');
  const stopBtn = document.getElementById('st-stop');
  const sizeSel = document.getElementById('st-size');
  const statusEl = document.getElementById('st-status');
  const alertEl = document.getElementById('st-alert');

  const pingVal = document.getElementById('st-ping');
  const jitterVal = document.getElementById('st-jitter');
  const dlVal = document.getElementById('st-dl');
  const ulVal = document.getElementById('st-ul');
  const dlPeakEl = document.getElementById('st-dl-peak');
  const netInfoEl = document.getElementById('st-net-info');
  const historyList = document.getElementById('st-history');
  const canvas = document.getElementById('st-chart');

  if (!startBtn || !canvas) return;

  const ENDPOINT_DOWN = 'https://speed.cloudflare.com/__down';
  const ENDPOINT_UP = 'https://speed.cloudflare.com/__up';

  let abortCtrl = null;
  let running = false;
  let samples = [];
  const history = [];

  function setAlert(msg, tone = 'slate') {
    if (!alertEl) return;
    if (!msg) {
      alertEl.className = 'hidden';
      alertEl.textContent = '';
      return;
    }
    alertEl.textContent = msg;
    alertEl.className = 'rounded-xl border px-3.5 py-2.5 text-xs font-medium leading-relaxed ' + (
      tone === 'rose' ? 'bg-rose-50 border-rose-200 text-rose-800' :
      tone === 'amber' ? 'bg-amber-50 border-amber-200 text-amber-800' :
      tone === 'emerald' ? 'bg-emerald-50 border-emerald-200 text-emerald-800' :
      'bg-slate-50 border-slate-200 text-slate-700'
    );
  }

  function updateBrowserNetInfo() {
    if (!netInfoEl) return;
    const online = navigator.onLine;
    const conn = navigator.connection || navigator.mozConnection || navigator.webkitConnection;
    const parts = [online ? 'Trực tuyến (Online)' : 'Ngoại tuyến (Offline)'];
    if (conn) {
      if (conn.effectiveType) parts.push(`Loại: ${String(conn.effectiveType).toUpperCase()}`);
      if (Number.isFinite(conn.downlink)) parts.push(`Ước tính trình duyệt: ~${conn.downlink} Mbps`);
      if (Number.isFinite(conn.rtt)) parts.push(`RTT: ~${conn.rtt} ms`);
      if (conn.saveData) parts.push('Tiết kiệm dữ liệu: Bật');
    }
    netInfoEl.textContent = parts.join(' • ');
  }

  function drawChart(data, label, color) {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const rect = canvas.getBoundingClientRect();
    const w = Math.max(280, Math.floor(rect.width || 600));
    const h = 160;
    canvas.width = w * dpr;
    canvas.height = h * dpr;
    const ctx = canvas.getContext('2d');
    ctx.scale(dpr, dpr);
    ctx.clearRect(0, 0, w, h);

    // Lưới nền
    ctx.strokeStyle = '#e2e8f0';
    ctx.lineWidth = 1;
    for (let i = 1; i <= 3; i++) {
      const y = (h / 4) * i;
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(w, y);
      ctx.stroke();
    }

    if (!data.length) {
      ctx.fillStyle = '#94a3b8';
      ctx.font = '12px Inter, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('Bấm "Bắt đầu đo tốc độ" để vẽ biểu đồ trực tiếp', w / 2, h / 2 + 4);
      return;
    }

    const maxVal = Math.max(10, ...data) * 1.15;
    const padX = 12;
    const padY = 20;
    const plotW = w - padX * 2;
    const plotH = h - padY * 2;

    // Vùng tô
    ctx.beginPath();
    data.forEach((v, idx) => {
      const x = padX + (data.length === 1 ? plotW : (idx / (data.length - 1)) * plotW);
      const y = padY + plotH - (v / maxVal) * plotH;
      if (idx === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    });
    const lastX = padX + plotW;
    ctx.lineTo(lastX, padY + plotH);
    ctx.lineTo(padX, padY + plotH);
    ctx.closePath();
    ctx.fillStyle = color === 'sky' ? 'rgba(14,165,233,0.16)' : 'rgba(16,185,129,0.16)';
    ctx.fill();

    // Đường chính
    ctx.beginPath();
    data.forEach((v, idx) => {
      const x = padX + (data.length === 1 ? plotW : (idx / (data.length - 1)) * plotW);
      const y = padY + plotH - (v / maxVal) * plotH;
      if (idx === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    });
    ctx.strokeStyle = color === 'sky' ? '#0284c7' : '#059669';
    ctx.lineWidth = 2.5;
    ctx.stroke();

    ctx.fillStyle = '#334155';
    ctx.font = 'bold 11px Inter, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(`${label} (đỉnh: ${Math.max(...data).toFixed(1)} Mbps)`, padX, 14);
  }

  async function measurePing(signal) {
    const rtts = [];
    for (let i = 0; i < 6; i++) {
      if (signal.aborted) throw new DOMException('Aborted', 'AbortError');
      const t0 = performance.now();
      const resp = await fetch(`${ENDPOINT_DOWN}?bytes=0&t=${Date.now()}_${i}`, {
        cache: 'no-store',
        signal
      });
      await resp.arrayBuffer();
      const dt = performance.now() - t0;
      if (i > 0) rtts.push(dt); // Bỏ mẫu đầu tiên để giảm nhiễu bắt tay TLS/DNS
    }
    const sorted = [...rtts].sort((a, b) => a - b);
    const median = sorted[Math.floor(sorted.length / 2)] || 0;
    let diffSum = 0;
    for (let i = 1; i < rtts.length; i++) diffSum += Math.abs(rtts[i] - rtts[i - 1]);
    const jitter = rtts.length > 1 ? diffSum / (rtts.length - 1) : 0;
    return { ping: median, jitter };
  }

  async function measureDownload(bytes, signal) {
    samples = [];
    const t0 = performance.now();
    const resp = await fetch(`${ENDPOINT_DOWN}?bytes=${bytes}&t=${Date.now()}`, {
      cache: 'no-store',
      signal
    });
    if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
    if (!resp.body || !resp.body.getReader) {
      const buf = await resp.arrayBuffer();
      const elapsed = Math.max(0.001, (performance.now() - t0) / 1000);
      const mbps = (buf.byteLength * 8) / elapsed / 1e6;
      samples.push(mbps);
      drawChart(samples, 'Tải xuống', 'sky');
      return { mbps, peak: mbps };
    }

    const reader = resp.body.getReader();
    let received = 0;
    let lastDraw = t0;
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      received += value.byteLength;
      const now = performance.now();
      const elapsed = Math.max(0.05, (now - t0) / 1000);
      const mbps = (received * 8) / elapsed / 1e6;
      if (now - lastDraw >= 90) {
        samples.push(mbps);
        if (dlVal) dlVal.textContent = mbps.toFixed(2);
        drawChart(samples, 'Tải xuống', 'sky');
        lastDraw = now;
      }
    }
    const totalSec = Math.max(0.001, (performance.now() - t0) / 1000);
    const finalMbps = (received * 8) / totalSec / 1e6;
    samples.push(finalMbps);
    const peak = Math.max(...samples);
    drawChart(samples, 'Tải xuống', 'sky');
    return { mbps: finalMbps, peak };
  }

  async function measureUpload(bytes, signal) {
    const payload = new Uint8Array(bytes);
    const t0 = performance.now();
    const resp = await fetch(`${ENDPOINT_UP}?t=${Date.now()}`, {
      method: 'POST',
      body: payload,
      cache: 'no-store',
      signal
    });
    if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
    const totalSec = Math.max(0.001, (performance.now() - t0) / 1000);
    return (bytes * 8) / totalSec / 1e6;
  }

  function renderHistory() {
    if (!historyList) return;
    if (!history.length) {
      historyList.innerHTML = '<div class="text-xs text-slate-400">Chưa có lượt đo nào trong phiên này.</div>';
      return;
    }
    historyList.innerHTML = history.slice(0, 6).map(item => `
      <div class="flex flex-wrap items-center justify-between gap-2 text-xs py-2 border-b border-slate-100 last:border-b-0">
        <span class="font-mono text-slate-500">${item.time}</span>
        <span class="font-bold text-sky-700">↓ ${item.dl} Mbps</span>
        <span class="font-bold text-emerald-700">↑ ${item.ul} Mbps</span>
        <span class="text-slate-600">Ping ${item.ping} ms • Jitter ${item.jitter} ms</span>
      </div>
    `).join('');
  }

  async function runTest() {
    if (running) return;
    updateBrowserNetInfo();
    if (!navigator.onLine) {
      setAlert('Thiết bị đang ngoại tuyến (Offline). Vui lòng kết nối mạng rồi thử lại.', 'rose');
      return;
    }

    running = true;
    abortCtrl = new AbortController();
    startBtn.disabled = true;
    if (stopBtn) stopBtn.disabled = false;
    setAlert('');
    if (pingVal) pingVal.textContent = '—';
    if (jitterVal) jitterVal.textContent = '—';
    if (dlVal) dlVal.textContent = '—';
    if (ulVal) ulVal.textContent = '—';
    if (dlPeakEl) dlPeakEl.textContent = 'Đỉnh: —';

    const mode = sizeSel ? sizeSel.value : 'fast';
    const dlBytes = mode === 'full' ? 25000000 : 10000000;
    const ulBytes = mode === 'full' ? 4000000 : 2000000;

    try {
      if (statusEl) statusEl.textContent = 'Đang đo Ping & Jitter...';
      const p = await measurePing(abortCtrl.signal);
      if (pingVal) pingVal.textContent = p.ping.toFixed(1);
      if (jitterVal) jitterVal.textContent = p.jitter.toFixed(1);

      if (statusEl) statusEl.textContent = `Đang đo tải xuống (${(dlBytes / 1e6).toFixed(0)} MB)...`;
      const dl = await measureDownload(dlBytes, abortCtrl.signal);
      if (dlVal) dlVal.textContent = dl.mbps.toFixed(2);
      if (dlPeakEl) dlPeakEl.textContent = `Đỉnh: ${dl.peak.toFixed(2)} Mbps`;

      let ulText = 'Bị chặn';
      if (statusEl) statusEl.textContent = `Đang đo tải lên (${(ulBytes / 1e6).toFixed(0)} MB)...`;
      try {
        const ulMbps = await measureUpload(ulBytes, abortCtrl.signal);
        if (ulVal) ulVal.textContent = ulMbps.toFixed(2);
        ulText = ulMbps.toFixed(2);
      } catch (upErr) {
        if (upErr && upErr.name === 'AbortError') throw upErr;
        if (ulVal) ulVal.textContent = '—';
        setAlert('Đã đo xong Ping và Tải xuống. Phép đo Tải lên bị chặn bởi mạng/CORS/CSP của môi trường hiện tại.', 'amber');
      }

      if (statusEl) statusEl.textContent = 'Hoàn tất đo';
      history.unshift({
        time: new Date().toLocaleTimeString('vi-VN'),
        dl: dl.mbps.toFixed(2),
        ul: ulText,
        ping: p.ping.toFixed(1),
        jitter: p.jitter.toFixed(1)
      });
      renderHistory();
      if (!alertEl || alertEl.classList.contains('hidden')) {
        setAlert('Kết quả đo thực tế trực tiếp từ trình duyệt tới máy chủ Cloudflare Speed Test.', 'emerald');
      }
    } catch (err) {
      if (err && err.name === 'AbortError') {
        if (statusEl) statusEl.textContent = 'Đã dừng đo';
        setAlert('Đã hủy lượt đo tốc độ mạng.', 'slate');
      } else {
        if (statusEl) statusEl.textContent = 'Không thể đo';
        setAlert('Không kết nối được tới speed.cloudflare.com (do ngoại tuyến, tường lửa, hoặc CSP của bản chạy thử). Không hiển thị số giả.', 'rose');
      }
    } finally {
      running = false;
      abortCtrl = null;
      startBtn.disabled = false;
      if (stopBtn) stopBtn.disabled = true;
    }
  }

  startBtn.addEventListener('click', runTest);
  if (stopBtn) {
    stopBtn.addEventListener('click', () => {
      if (abortCtrl) abortCtrl.abort();
    });
  }

  window.addEventListener('online', updateBrowserNetInfo);
  window.addEventListener('offline', updateBrowserNetInfo);
  updateBrowserNetInfo();
  renderHistory();
  drawChart([], 'Tải xuống', 'sky');
};
