/**
 * TNT OneHub — Cắt & Ghép Âm thanh (chạy hoàn toàn trong RAM, xuất WAV 16-bit)
 * Hỗ trợ: tải file âm thanh, vẽ sóng âm (waveform) thật, cắt đầu/cuối,
 * chỉnh âm lượng, Fade In / Fade Out, nghe thử đoạn cắt và tải .WAV về máy.
 */
window.initAudioEditor = function () {
  const fileInput = document.getElementById('ae-file');
  const statusEl = document.getElementById('ae-status');
  const metaEl = document.getElementById('ae-meta');
  const waveCanvas = document.getElementById('ae-wave');
  const startRange = document.getElementById('ae-start');
  const endRange = document.getElementById('ae-end');
  const startNum = document.getElementById('ae-start-num');
  const endNum = document.getElementById('ae-end-num');
  const clipBadge = document.getElementById('ae-clip-len');
  const volEl = document.getElementById('ae-vol');
  const fadeInEl = document.getElementById('ae-fade-in');
  const fadeOutEl = document.getElementById('ae-fade-out');
  const playBtn = document.getElementById('ae-play');
  const stopBtn = document.getElementById('ae-stop');
  const exportBtn = document.getElementById('ae-export');
  const audioPreview = document.getElementById('ae-output-audio');
  const outWrap = document.getElementById('ae-output-wrap');
  const downloadBtn = document.getElementById('ae-download');

  if (!fileInput || !waveCanvas) return;

  let audioCtx = null;
  let audioBuffer = null;
  let activeSource = null;
  let outputUrl = null;
  let fileNameBase = 'tnt-audio';
  let trimStart = 0;
  let trimEnd = 0;

  function ensureCtx() {
    if (!audioCtx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      audioCtx = new AC();
    }
    if (audioCtx.state === 'suspended') audioCtx.resume().catch(() => {});
    return audioCtx;
  }

  function setStatus(msg) {
    if (statusEl) statusEl.textContent = msg;
  }

  function fmt(sec) {
    const s = Math.max(0, Number(sec) || 0);
    const m = Math.floor(s / 60);
    const r = (s % 60).toFixed(2).padStart(5, '0');
    return `${String(m).padStart(2, '0')}:${r}`;
  }

  function drawWaveform() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const rect = waveCanvas.getBoundingClientRect();
    const w = Math.max(280, Math.floor(rect.width || 640));
    const h = 128;
    waveCanvas.width = w * dpr;
    waveCanvas.height = h * dpr;
    const ctx = waveCanvas.getContext('2d');
    ctx.scale(dpr, dpr);
    ctx.clearRect(0, 0, w, h);

    ctx.fillStyle = '#0f172a';
    ctx.fillRect(0, 0, w, h);

    if (!audioBuffer) {
      ctx.fillStyle = '#94a3b8';
      ctx.font = '12px Inter, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('Chọn tệp âm thanh (.mp3, .wav, .m4a, .ogg, .webm) để hiện sóng âm', w / 2, h / 2 + 4);
      return;
    }

    const dur = audioBuffer.duration;
    const data = audioBuffer.getChannelData(0);
    const step = Math.max(1, Math.floor(data.length / w));
    const mid = h / 2;

    // Phần giữ lại
    const sx = (trimStart / dur) * w;
    const ex = (trimEnd / dur) * w;
    ctx.fillStyle = 'rgba(79, 70, 229, 0.28)';
    ctx.fillRect(sx, 0, Math.max(2, ex - sx), h);

    for (let x = 0; x < w; x++) {
      let min = 1;
      let max = -1;
      const offset = x * step;
      for (let j = 0; j < step; j++) {
        const v = data[offset + j];
        if (v === undefined) break;
        if (v < min) min = v;
        if (v > max) max = v;
      }
      const inRange = x >= sx && x <= ex;
      ctx.fillStyle = inRange ? '#818cf8' : '#475569';
      const top = mid + min * (mid - 8);
      const bottom = mid + max * (mid - 8);
      ctx.fillRect(x, top, 1, Math.max(1, bottom - top));
    }

    // Vạch cắt đầu/cuối
    ctx.fillStyle = '#facc15';
    ctx.fillRect(sx - 1.5, 0, 3, h);
    ctx.fillRect(ex - 1.5, 0, 3, h);
  }

  function syncTrimUi() {
    const dur = audioBuffer ? audioBuffer.duration : 0;
    trimStart = Math.max(0, Math.min(trimStart, dur));
    trimEnd = Math.max(trimStart + Math.min(0.1, dur), Math.min(trimEnd, dur));

    if (startRange) { startRange.max = String(dur); startRange.value = String(trimStart); }
    if (endRange) { endRange.max = String(dur); endRange.value = String(trimEnd); }
    if (startNum) { startNum.max = dur.toFixed(2); startNum.value = trimStart.toFixed(2); }
    if (endNum) { endNum.max = dur.toFixed(2); endNum.value = trimEnd.toFixed(2); }
    if (clipBadge) clipBadge.textContent = `Đoạn chọn: ${fmt(Math.max(0, trimEnd - trimStart))}`;

    const volVal = document.getElementById('ae-vol-val');
    const fiVal = document.getElementById('ae-fade-in-val');
    const foVal = document.getElementById('ae-fade-out-val');
    if (volVal && volEl) volVal.textContent = `${volEl.value}%`;
    if (fiVal && fadeInEl) fiVal.textContent = `${Number(fadeInEl.value).toFixed(1)}s`;
    if (foVal && fadeOutEl) foVal.textContent = `${Number(fadeOutEl.value).toFixed(1)}s`;

    drawWaveform();
  }

  function stopPlayback() {
    if (activeSource) {
      try { activeSource.stop(); } catch (_) {}
      activeSource = null;
    }
    if (stopBtn) stopBtn.disabled = true;
  }

  function encodeWav16(buffer) {
    const numCh = buffer.numberOfChannels;
    const sampleRate = buffer.sampleRate;
    const length = buffer.length;
    const blockAlign = numCh * 2;
    const dataSize = length * blockAlign;
    const out = new ArrayBuffer(44 + dataSize);
    const view = new DataView(out);

    function writeStr(off, s) {
      for (let i = 0; i < s.length; i++) view.setUint8(off + i, s.charCodeAt(i));
    }

    writeStr(0, 'RIFF');
    view.setUint32(4, 36 + dataSize, true);
    writeStr(8, 'WAVE');
    writeStr(12, 'fmt ');
    view.setUint32(16, 16, true);
    view.setUint16(20, 1, true);
    view.setUint16(22, numCh, true);
    view.setUint32(24, sampleRate, true);
    view.setUint32(28, sampleRate * blockAlign, true);
    view.setUint16(32, blockAlign, true);
    view.setUint16(34, 16, true);
    writeStr(36, 'data');
    view.setUint32(40, dataSize, true);

    const channels = [];
    for (let c = 0; c < numCh; c++) channels.push(buffer.getChannelData(c));
    let offset = 44;
    for (let i = 0; i < length; i++) {
      for (let c = 0; c < numCh; c++) {
        const sample = Math.max(-1, Math.min(1, channels[c][i]));
        view.setInt16(offset, sample < 0 ? sample * 0x8000 : sample * 0x7fff, true);
        offset += 2;
      }
    }
    return new Blob([out], { type: 'audio/wav' });
  }

  function buildEditedBuffer() {
    const ctx = ensureCtx();
    const sr = audioBuffer.sampleRate;
    const sIdx = Math.floor(trimStart * sr);
    const eIdx = Math.min(audioBuffer.length, Math.floor(trimEnd * sr));
    const len = Math.max(1, eIdx - sIdx);
    const out = ctx.createBuffer(audioBuffer.numberOfChannels, len, sr);
    const vol = volEl ? Number(volEl.value) / 100 : 1;
    const fadeInSamples = Math.floor((fadeInEl ? Number(fadeInEl.value) : 0) * sr);
    const fadeOutSamples = Math.floor((fadeOutEl ? Number(fadeOutEl.value) : 0) * sr);

    for (let c = 0; c < audioBuffer.numberOfChannels; c++) {
      const src = audioBuffer.getChannelData(c);
      const dst = out.getChannelData(c);
      for (let i = 0; i < len; i++) {
        let gain = vol;
        if (fadeInSamples > 0 && i < fadeInSamples) gain *= i / fadeInSamples;
        if (fadeOutSamples > 0 && i >= len - fadeOutSamples) gain *= Math.max(0, (len - i) / fadeOutSamples);
        dst[i] = Math.max(-1, Math.min(1, src[sIdx + i] * gain));
      }
    }
    return out;
  }

  fileInput.addEventListener('change', async () => {
    const f = fileInput.files && fileInput.files[0];
    if (!f) return;
    stopPlayback();
    fileNameBase = f.name.replace(/\.[^.]+$/, '') || 'tnt-audio';
    setStatus('Đang giải mã...');
    try {
      const ctx = ensureCtx();
      const ab = await f.arrayBuffer();
      audioBuffer = await ctx.decodeAudioData(ab);
      trimStart = 0;
      trimEnd = audioBuffer.duration;
      if (metaEl) {
        metaEl.textContent = `${f.name} • ${fmt(audioBuffer.duration)} • ${audioBuffer.sampleRate} Hz • ${audioBuffer.numberOfChannels} kênh`;
      }
      if (playBtn) playBtn.disabled = false;
      if (exportBtn) exportBtn.disabled = false;
      setStatus('Sẵn sàng cắt');
      syncTrimUi();
    } catch (_) {
      setStatus('Không đọc được tệp');
      if (metaEl) metaEl.textContent = 'Định dạng âm thanh không được trình duyệt hỗ trợ.';
    }
  });

  if (startRange) startRange.addEventListener('input', () => { trimStart = Number(startRange.value); syncTrimUi(); });
  if (endRange) endRange.addEventListener('input', () => { trimEnd = Number(endRange.value); syncTrimUi(); });
  if (startNum) startNum.addEventListener('change', () => { trimStart = Number(startNum.value) || 0; syncTrimUi(); });
  if (endNum) endNum.addEventListener('change', () => { trimEnd = Number(endNum.value) || 0; syncTrimUi(); });
  [volEl, fadeInEl, fadeOutEl].forEach(el => {
    if (el) el.addEventListener('input', syncTrimUi);
  });

  if (playBtn) playBtn.addEventListener('click', () => {
    if (!audioBuffer) return;
    stopPlayback();
    const ctx = ensureCtx();
    const edited = buildEditedBuffer();
    const src = ctx.createBufferSource();
    src.buffer = edited;
    src.connect(ctx.destination);
    src.onended = () => {
      if (activeSource === src) {
        activeSource = null;
        if (stopBtn) stopBtn.disabled = true;
      }
    };
    activeSource = src;
    if (stopBtn) stopBtn.disabled = false;
    src.start(0);
  });

  if (stopBtn) stopBtn.addEventListener('click', stopPlayback);

  if (exportBtn) exportBtn.addEventListener('click', () => {
    if (!audioBuffer) return;
    const edited = buildEditedBuffer();
    const wavBlob = encodeWav16(edited);
    if (outputUrl) URL.revokeObjectURL(outputUrl);
    outputUrl = URL.createObjectURL(wavBlob);
    if (audioPreview) audioPreview.src = outputUrl;
    if (outWrap) outWrap.classList.remove('hidden');
    setStatus(`Đã xuất WAV (${(wavBlob.size / 1048576).toFixed(2)} MB)`);
  });

  if (downloadBtn) downloadBtn.addEventListener('click', () => {
    if (!outputUrl) return;
    const a = document.createElement('a');
    a.href = outputUrl;
    a.download = `${fileNameBase}-trimmed.wav`;
    a.click();
  });

  window.addEventListener('resize', () => { if (audioBuffer) drawWaveform(); });
  drawWaveform();
};
