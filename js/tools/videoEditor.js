/**
 * TNT OneHub — Trình Sửa Video Timeline (chạy hoàn toàn trong RAM trình duyệt)
 * Tính năng: dải ảnh thu nhỏ (filmstrip), kéo tay cầm cắt vàng, tua playhead đỏ,
 * thanh công cụ tách tab gọn gàng (Cắt tỉa / Khung & Xoay / Màu & Nét / Tốc độ / Văn bản / Xuất),
 * chụp ảnh PNG, lồng chữ trực tiếp, chọn tỉ lệ khung 16:9 / 9:16 / 1:1 và xuất WebM/MP4 cục bộ.
 */
window.initVideoEditor = function () {
  const fileInput = document.getElementById('ve-file');
  const useRecBtn = document.getElementById('ve-use-recording');
  const video = document.getElementById('ve-video');
  const canvasFrame = document.getElementById('ve-canvas-frame');
  const textOverlay = document.getElementById('ve-text-overlay');
  const emptyMsg = document.getElementById('ve-empty');
  const metaEl = document.getElementById('ve-meta');
  const statusEl = document.getElementById('ve-status');

  // Transport controls
  const playBtn = document.getElementById('ve-play');
  const back5Btn = document.getElementById('ve-back5');
  const fwd5Btn = document.getElementById('ve-fwd5');
  const timeDisplay = document.getElementById('ve-time-display');
  const muteBtn = document.getElementById('ve-mute-btn');
  const snapshotBtn = document.getElementById('ve-snapshot');
  const zoomRange = document.getElementById('ve-zoom');
  const playTrimBtn = document.getElementById('ve-play-trim');

  // Timeline elements
  const timelineInner = document.getElementById('ve-timeline-inner');
  const ruler = document.getElementById('ve-ruler');
  const track = document.getElementById('ve-track');
  const filmstrip = document.getElementById('ve-filmstrip');
  const shadeLeft = document.getElementById('ve-shade-left');
  const shadeRight = document.getElementById('ve-shade-right');
  const trimBox = document.getElementById('ve-trim-box');
  const handleStart = document.getElementById('ve-handle-start');
  const handleEnd = document.getElementById('ve-handle-end');
  const playhead = document.getElementById('ve-playhead');

  // Trim drawer
  const trimStartNum = document.getElementById('ve-trim-start-num');
  const trimEndNum = document.getElementById('ve-trim-end-num');
  const setStartNowBtn = document.getElementById('ve-set-start-now');
  const setEndNowBtn = document.getElementById('ve-set-end-now');
  const resetTrimBtn = document.getElementById('ve-reset-trim');
  const durationBadge = document.getElementById('ve-trim-duration');

  // Frame / Color / Speed / Text controls
  const rotateBtn = document.getElementById('ve-rotate');
  const flipXBtn = document.getElementById('ve-flip');
  const flipYBtn = document.getElementById('ve-flip-y');
  const brightnessEl = document.getElementById('ve-brightness');
  const contrastEl = document.getElementById('ve-contrast');
  const saturationEl = document.getElementById('ve-saturation');
  const blurEl = document.getElementById('ve-blur');
  const volumeEl = document.getElementById('ve-volume');
  const resetColorBtn = document.getElementById('ve-reset-color');

  const textInput = document.getElementById('ve-text-input');
  const textSizeEl = document.getElementById('ve-text-size');
  const textColorEl = document.getElementById('ve-text-color');
  const textBgEl = document.getElementById('ve-text-bg');
  const textPosEl = document.getElementById('ve-text-pos');

  // Export controls
  const bitrateSel = document.getElementById('ve-export-bitrate');
  const exportBtn = document.getElementById('ve-export');
  const exportTopBtn = document.getElementById('ve-export-top');
  const cancelBtn = document.getElementById('ve-cancel');
  const progressWrap = document.getElementById('ve-progress-wrap');
  const progressBar = document.getElementById('ve-progress-bar');
  const progressText = document.getElementById('ve-progress-text');
  const outputWrap = document.getElementById('ve-output-wrap');
  const outputVideo = document.getElementById('ve-output-video');
  const outputMeta = document.getElementById('ve-output-meta');
  const downloadBtn = document.getElementById('ve-download');
  const discardBtn = document.getElementById('ve-discard');

  if (!video || !fileInput) return;

  const state = {
    sourceUrl: null,
    ownsSourceUrl: false,
    outputUrl: null,
    outputExt: 'webm',
    duration: 0,
    trimStart: 0,
    trimEnd: 0,
    rotation: 0,
    flipX: false,
    flipY: false,
    aspect: 'auto', // 'auto' | '16/9' | '9/16' | '1/1'
    speed: 1,
    muted: false,
    exporting: false,
    cancelRequested: false,
    recorder: null,
    rafId: null,
    trimLoopActive: false,
    thumbGenId: 0
  };

  const PRESETS = {
    original: { b: 100, c: 100, s: 100, bl: 0 },
    vivid: { b: 108, c: 118, s: 130, bl: 0 },
    cinema: { b: 96, c: 120, s: 114, bl: 0 },
    warm: { b: 105, c: 108, s: 120, bl: 0 },
    cool: { b: 102, c: 110, s: 88, bl: 0 },
    bw: { b: 104, c: 126, s: 0, bl: 0 }
  };

  function setStatus(text) {
    if (statusEl) statusEl.textContent = text;
  }

  function fmtTime(sec) {
    const s = Math.max(0, Number(sec) || 0);
    const m = Math.floor(s / 60);
    const r = (s % 60).toFixed(2).padStart(5, '0');
    return `${String(m).padStart(2, '0')}:${r}`;
  }

  function getFilterString() {
    const b = brightnessEl ? Number(brightnessEl.value) : 100;
    const c = contrastEl ? Number(contrastEl.value) : 100;
    const s = saturationEl ? Number(saturationEl.value) : 100;
    const bl = blurEl ? Number(blurEl.value) : 0;
    return `brightness(${b}%) contrast(${c}%) saturate(${s}%)` + (bl > 0 ? ` blur(${bl}px)` : '');
  }

  function getTargetDimensions() {
    const baseW = video.videoWidth || 1280;
    const baseH = video.videoHeight || 720;
    const swapped = state.rotation === 90 || state.rotation === 270;
    const srcW = swapped ? baseH : baseW;
    const srcH = swapped ? baseW : baseH;
    if (state.aspect === 'auto') return { w: srcW, h: srcH };
    const [aw, ah] = state.aspect.split('/').map(Number);
    const targetRatio = aw / ah;
    const srcRatio = srcW / srcH;
    if (srcRatio > targetRatio) {
      return { w: Math.round(srcH * targetRatio), h: srcH };
    }
    return { w: srcW, h: Math.round(srcW / targetRatio) };
  }

  function applyVisuals() {
    video.style.filter = getFilterString();
    const sx = state.flipX ? -1 : 1;
    const sy = state.flipY ? -1 : 1;
    video.style.transform = `rotate(${state.rotation}deg) scale(${sx}, ${sy})`;
    video.playbackRate = state.speed;
    video.muted = state.muted;
    if (volumeEl) video.volume = Math.max(0, Math.min(1, Number(volumeEl.value) / 100));

    if (canvasFrame) {
      if (state.aspect === 'auto') {
        canvasFrame.style.aspectRatio = '';
        video.style.objectFit = 'contain';
      } else {
        canvasFrame.style.aspectRatio = state.aspect;
        video.style.objectFit = 'cover';
      }
    }

    // Cập nhật chữ chèn trực tiếp trên khung xem trước
    if (textOverlay) {
      const txt = textInput ? textInput.value.trim() : '';
      textOverlay.textContent = txt;
      textOverlay.style.display = txt ? 'block' : 'none';
      const sz = textSizeEl ? Number(textSizeEl.value) : 28;
      textOverlay.style.fontSize = `${Math.max(12, Math.round(sz * 0.72))}px`;
      textOverlay.style.color = textColorEl ? textColorEl.value : '#ffffff';
      textOverlay.style.backgroundColor = textBgEl && textBgEl.checked ? 'rgba(15, 23, 42, 0.72)' : 'transparent';
      const pos = textPosEl ? textPosEl.value : 'bottom';
      textOverlay.className = `ve-text-overlay pos-${pos}`;
    }

    const pairs = [
      ['ve-brightness-val', brightnessEl, '%'],
      ['ve-contrast-val', contrastEl, '%'],
      ['ve-saturation-val', saturationEl, '%'],
      ['ve-blur-val', blurEl, 'px'],
      ['ve-volume-val', volumeEl, '%'],
      ['ve-text-size-val', textSizeEl, 'px']
    ];
    pairs.forEach(([id, el, unit]) => {
      const node = document.getElementById(id);
      if (node && el) node.textContent = `${el.value}${unit}`;
    });

    if (muteBtn) muteBtn.textContent = state.muted ? 'Bật tiếng' : 'Tắt tiếng';
  }

  function updatePlayheadUi() {
    const dur = state.duration || 0;
    const t = Math.max(0, Math.min(dur, video.currentTime || 0));
    const pct = dur > 0 ? (t / dur) * 100 : 0;
    if (playhead) playhead.style.left = `${pct}%`;
    if (timeDisplay) timeDisplay.textContent = `${fmtTime(t)} / ${fmtTime(dur)}`;
    if (playBtn) playBtn.textContent = video.paused ? '▶ Phát' : '⏸ Dừng';
  }

  function updateTrimUi() {
    const dur = state.duration || 0;
    state.trimStart = Math.max(0, Math.min(state.trimStart, dur));
    state.trimEnd = Math.max(state.trimStart + Math.min(0.2, dur), Math.min(state.trimEnd, dur));

    const startPct = dur > 0 ? (state.trimStart / dur) * 100 : 0;
    const endPct = dur > 0 ? (state.trimEnd / dur) * 100 : 100;

    if (shadeLeft) shadeLeft.style.width = `${startPct}%`;
    if (shadeRight) shadeRight.style.width = `${Math.max(0, 100 - endPct)}%`;
    if (trimBox) {
      trimBox.style.left = `${startPct}%`;
      trimBox.style.right = `${Math.max(0, 100 - endPct)}%`;
    }
    if (trimStartNum) { trimStartNum.max = dur.toFixed(2); trimStartNum.value = state.trimStart.toFixed(2); }
    if (trimEndNum) { trimEndNum.max = dur.toFixed(2); trimEndNum.value = state.trimEnd.toFixed(2); }
    if (durationBadge) durationBadge.textContent = fmtTime(Math.max(0, state.trimEnd - state.trimStart));
  }

  function buildRuler() {
    if (!ruler) return;
    ruler.innerHTML = '';
    const dur = state.duration;
    if (!dur || dur <= 0) return;
    const step = dur <= 15 ? 2 : dur <= 45 ? 5 : dur <= 120 ? 10 : dur <= 300 ? 30 : 60;
    for (let t = 0; t <= dur; t += step) {
      const tick = document.createElement('span');
      tick.className = 've-ruler-tick';
      tick.style.left = `${(t / dur) * 100}%`;
      tick.textContent = fmtTime(t).slice(0, 5);
      ruler.appendChild(tick);
    }
  }

  function generateFilmstrip(url) {
    if (!filmstrip) return;
    filmstrip.innerHTML = '';
    const genId = ++state.thumbGenId;
    const count = 12;
    const tmp = document.createElement('video');
    tmp.src = url;
    tmp.muted = true;
    tmp.playsInline = true;
    tmp.crossOrigin = 'anonymous';

    const c = document.createElement('canvas');
    c.width = 112;
    c.height = 64;
    const ctx = c.getContext('2d');

    tmp.addEventListener('loadedmetadata', () => {
      if (genId !== state.thumbGenId || !Number.isFinite(tmp.duration) || tmp.duration <= 0) return;
      let idx = 0;
      const captureNext = () => {
        if (genId !== state.thumbGenId || idx >= count) {
          tmp.removeAttribute('src');
          tmp.load();
          return;
        }
        const target = (tmp.duration * (idx + 0.5)) / count;
        tmp.currentTime = target;
      };
      tmp.addEventListener('seeked', () => {
        if (genId !== state.thumbGenId) return;
        try {
          ctx.drawImage(tmp, 0, 0, c.width, c.height);
          const img = document.createElement('img');
          img.src = c.toDataURL('image/jpeg', 0.55);
          img.alt = '';
          filmstrip.appendChild(img);
        } catch (_) {}
        idx += 1;
        captureNext();
      });
      captureNext();
    });
  }

  function enableControls(on) {
    [playBtn, back5Btn, fwd5Btn, snapshotBtn, playTrimBtn, exportBtn, exportTopBtn, setStartNowBtn, setEndNowBtn, resetTrimBtn].forEach(el => {
      if (el) el.disabled = !on;
    });
  }

  function loadVideoUrl(url, label, ownsUrl) {
    if (state.ownsSourceUrl && state.sourceUrl) URL.revokeObjectURL(state.sourceUrl);
    state.sourceUrl = url;
    state.ownsSourceUrl = !!ownsUrl;
    video.src = url;
    if (canvasFrame) canvasFrame.classList.remove('hidden');
    if (emptyMsg) emptyMsg.classList.add('hidden');
    if (metaEl) metaEl.textContent = label || 'Đã nạp video';
    setStatus('Đang tải...');
    generateFilmstrip(url);
    applyVisuals();
  }

  window.__veSyncLatestRecording = function () {
    const recVideo = document.getElementById('mr-output-video');
    const hasRec = recVideo && recVideo.src && recVideo.src.startsWith('blob:');
    if (useRecBtn) {
      useRecBtn.disabled = !hasRec;
      useRecBtn.title = hasRec ? 'Đưa bản video vừa quay vào trình chỉnh sửa' : 'Chưa có bản video vừa quay trong RAM';
    }
  };

  video.addEventListener('loadedmetadata', () => {
    state.duration = Number.isFinite(video.duration) && video.duration > 0 ? video.duration : 0;
    state.trimStart = 0;
    state.trimEnd = state.duration;
    buildRuler();
    updateTrimUi();
    updatePlayheadUi();
    enableControls(state.duration > 0);
    if (metaEl) metaEl.textContent = `${video.videoWidth}×${video.videoHeight} • ${fmtTime(state.duration).slice(0, 5)}`;
    setStatus('Sẵn sàng sửa');
  });

  video.addEventListener('error', () => {
    setStatus('Không đọc được video');
    enableControls(false);
  });

  video.addEventListener('timeupdate', () => {
    if (state.trimLoopActive && !state.exporting && video.currentTime >= state.trimEnd) {
      video.pause();
      state.trimLoopActive = false;
    }
    updatePlayheadUi();
  });
  video.addEventListener('play', updatePlayheadUi);
  video.addEventListener('pause', updatePlayheadUi);

  // File & latest recording
  fileInput.addEventListener('change', () => {
    const f = fileInput.files && fileInput.files[0];
    if (!f) return;
    loadVideoUrl(URL.createObjectURL(f), `${f.name} (${(f.size / 1048576).toFixed(2)} MB)`, true);
  });

  if (useRecBtn) {
    useRecBtn.addEventListener('click', () => {
      const recVideo = document.getElementById('mr-output-video');
      if (!recVideo || !recVideo.src || !recVideo.src.startsWith('blob:')) return;
      loadVideoUrl(recVideo.src, 'Bản vừa quay từ Media Studio', false);
    });
  }

  // Tool Rail Tabs (focused single drawer)
  document.querySelectorAll('[data-ve-tool]').forEach(btn => {
    btn.addEventListener('click', () => {
      const id = btn.dataset.veTool;
      document.querySelectorAll('[data-ve-tool]').forEach(b => b.classList.toggle('active', b === btn));
      document.querySelectorAll('[data-ve-pane]').forEach(p => p.classList.toggle('active', p.dataset.vePane === id));
    });
  });

  // Transport controls
  if (playBtn) playBtn.addEventListener('click', () => {
    if (!state.duration) return;
    if (video.paused) video.play().catch(() => {});
    else video.pause();
  });
  if (back5Btn) back5Btn.addEventListener('click', () => { video.currentTime = Math.max(0, (video.currentTime || 0) - 5); });
  if (fwd5Btn) fwd5Btn.addEventListener('click', () => { video.currentTime = Math.min(state.duration || 0, (video.currentTime || 0) + 5); });
  if (muteBtn) muteBtn.addEventListener('click', () => { state.muted = !state.muted; applyVisuals(); });
  if (playTrimBtn) playTrimBtn.addEventListener('click', () => {
    if (!state.duration) return;
    video.currentTime = state.trimStart;
    state.trimLoopActive = true;
    video.play().catch(() => {});
  });
  if (zoomRange && timelineInner) {
    zoomRange.addEventListener('input', () => {
      timelineInner.style.width = `${Number(zoomRange.value) * 100}%`;
    });
  }

  // Pointer drag helpers for timeline scrubbing & yellow trim handles (desktop + touch)
  function ratioFromPointer(ev, el) {
    const rect = el.getBoundingClientRect();
    if (!rect.width) return 0;
    return Math.max(0, Math.min(1, (ev.clientX - rect.left) / rect.width));
  }

  function attachScrub(el) {
    if (!el) return;
    el.addEventListener('pointerdown', (ev) => {
      if (!state.duration || ev.target.classList.contains('ve-handle')) return;
      el.setPointerCapture(ev.pointerId);
      const apply = (e) => {
        video.currentTime = ratioFromPointer(e, track) * state.duration;
        updatePlayheadUi();
      };
      apply(ev);
      const onMove = (e) => apply(e);
      const onUp = () => {
        el.removeEventListener('pointermove', onMove);
        el.removeEventListener('pointerup', onUp);
        el.removeEventListener('pointercancel', onUp);
      };
      el.addEventListener('pointermove', onMove);
      el.addEventListener('pointerup', onUp);
      el.addEventListener('pointercancel', onUp);
    });
  }
  attachScrub(ruler);
  attachScrub(track);

  function attachHandle(el, which) {
    if (!el) return;
    el.addEventListener('pointerdown', (ev) => {
      if (!state.duration) return;
      ev.stopPropagation();
      el.setPointerCapture(ev.pointerId);
      const apply = (e) => {
        const t = ratioFromPointer(e, track) * state.duration;
        if (which === 'start') {
          state.trimStart = Math.min(t, state.trimEnd - Math.min(0.2, state.duration));
          video.currentTime = state.trimStart;
        } else {
          state.trimEnd = Math.max(t, state.trimStart + Math.min(0.2, state.duration));
          video.currentTime = state.trimEnd;
        }
        updateTrimUi();
        updatePlayheadUi();
      };
      const onMove = (e) => apply(e);
      const onUp = () => {
        el.removeEventListener('pointermove', onMove);
        el.removeEventListener('pointerup', onUp);
        el.removeEventListener('pointercancel', onUp);
      };
      el.addEventListener('pointermove', onMove);
      el.addEventListener('pointerup', onUp);
      el.addEventListener('pointercancel', onUp);
    });
  }
  attachHandle(handleStart, 'start');
  attachHandle(handleEnd, 'end');

  // Trim drawer buttons
  if (trimStartNum) trimStartNum.addEventListener('change', () => { state.trimStart = Number(trimStartNum.value) || 0; updateTrimUi(); });
  if (trimEndNum) trimEndNum.addEventListener('change', () => { state.trimEnd = Number(trimEndNum.value) || state.duration; updateTrimUi(); });
  if (setStartNowBtn) setStartNowBtn.addEventListener('click', () => { state.trimStart = video.currentTime || 0; updateTrimUi(); });
  if (setEndNowBtn) setEndNowBtn.addEventListener('click', () => { state.trimEnd = video.currentTime || state.duration; updateTrimUi(); });
  if (resetTrimBtn) resetTrimBtn.addEventListener('click', () => { state.trimStart = 0; state.trimEnd = state.duration; updateTrimUi(); });

  // Aspect ratio, rotate, flip, speed, color & text controls
  document.querySelectorAll('[data-ve-aspect]').forEach(btn => {
    btn.addEventListener('click', () => {
      state.aspect = btn.dataset.veAspect;
      document.querySelectorAll('[data-ve-aspect]').forEach(b => b.classList.toggle('active', b === btn));
      applyVisuals();
    });
  });

  document.querySelectorAll('[data-ve-speed]').forEach(btn => {
    btn.addEventListener('click', () => {
      state.speed = Number(btn.dataset.veSpeed) || 1;
      document.querySelectorAll('[data-ve-speed]').forEach(b => b.classList.toggle('active', b === btn));
      applyVisuals();
    });
  });

  document.querySelectorAll('[data-ve-preset]').forEach(btn => {
    btn.addEventListener('click', () => {
      const p = PRESETS[btn.dataset.vePreset];
      if (!p) return;
      if (brightnessEl) brightnessEl.value = String(p.b);
      if (contrastEl) contrastEl.value = String(p.c);
      if (saturationEl) saturationEl.value = String(p.s);
      if (blurEl) blurEl.value = String(p.bl);
      applyVisuals();
    });
  });

  if (rotateBtn) rotateBtn.addEventListener('click', () => { state.rotation = (state.rotation + 90) % 360; applyVisuals(); });
  if (flipXBtn) flipXBtn.addEventListener('click', () => { state.flipX = !state.flipX; applyVisuals(); });
  if (flipYBtn) flipYBtn.addEventListener('click', () => { state.flipY = !state.flipY; applyVisuals(); });
  if (resetColorBtn) resetColorBtn.addEventListener('click', () => {
    if (brightnessEl) brightnessEl.value = '100';
    if (contrastEl) contrastEl.value = '100';
    if (saturationEl) saturationEl.value = '100';
    if (blurEl) blurEl.value = '0';
    if (volumeEl) volumeEl.value = '100';
    applyVisuals();
  });

  [brightnessEl, contrastEl, saturationEl, blurEl, volumeEl, textInput, textSizeEl, textColorEl, textBgEl, textPosEl].forEach(el => {
    if (!el) return;
    el.addEventListener('input', applyVisuals);
    el.addEventListener('change', applyVisuals);
  });

  // Render helper for both Snapshot PNG and Export Video (bakes filters, rotation, flip, crop ratio, text overlay)
  function drawCompositedFrame(ctx, cw, ch) {
    ctx.save();
    ctx.fillStyle = '#000000';
    ctx.fillRect(0, 0, cw, ch);

    ctx.filter = getFilterString();
    ctx.translate(cw / 2, ch / 2);
    ctx.rotate((state.rotation * Math.PI) / 180);
    ctx.scale(state.flipX ? -1 : 1, state.flipY ? -1 : 1);

    const vw = video.videoWidth || cw;
    const vh = video.videoHeight || ch;
    const swapped = state.rotation === 90 || state.rotation === 270;
    const boxW = swapped ? ch : cw;
    const boxH = swapped ? cw : ch;
    const scale = state.aspect === 'auto'
      ? Math.min(boxW / vw, boxH / vh)
      : Math.max(boxW / vw, boxH / vh);
    const dw = vw * scale;
    const dh = vh * scale;
    ctx.drawImage(video, -dw / 2, -dh / 2, dw, dh);
    ctx.restore();

    // Vẽ chữ chèn nếu có
    const txt = textInput ? textInput.value.trim() : '';
    if (txt) {
      const sz = textSizeEl ? Number(textSizeEl.value) : 28;
      const fontSize = Math.max(18, Math.round((sz / 28) * Math.max(24, ch * 0.055)));
      ctx.save();
      ctx.font = `800 ${fontSize}px Inter, system-ui, sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      const pos = textPosEl ? textPosEl.value : 'bottom';
      const y = pos === 'top' ? ch * 0.11 : pos === 'center' ? ch * 0.5 : ch * 0.89;
      if (textBgEl && textBgEl.checked) {
        const w = ctx.measureText(txt).width + 28;
        ctx.fillStyle = 'rgba(15, 23, 42, 0.72)';
        ctx.fillRect(cw / 2 - w / 2, y - fontSize * 0.72, w, fontSize * 1.44);
      }
      ctx.fillStyle = textColorEl ? textColorEl.value : '#ffffff';
      ctx.shadowColor = 'rgba(0,0,0,0.65)';
      ctx.shadowBlur = 8;
      ctx.fillText(txt, cw / 2, y);
      ctx.restore();
    }
  }

  if (snapshotBtn) {
    snapshotBtn.addEventListener('click', () => {
      if (!video.videoWidth || !video.videoHeight) return;
      const { w, h } = getTargetDimensions();
      const canvas = document.createElement('canvas');
      canvas.width = w;
      canvas.height = h;
      const snapCtx = canvas.getContext('2d');
      snapCtx.imageSmoothingEnabled = true;
      snapCtx.imageSmoothingQuality = 'high';
      drawCompositedFrame(snapCtx, w, h);
      const a = document.createElement('a');
      a.href = canvas.toDataURL('image/png');
      a.download = `tnt-video-frame-${Date.now()}.png`;
      a.click();
    });
  }

  function pickMimeType() {
    const candidates = [
      { mime: 'video/mp4;codecs=avc1,mp4a.40.2', ext: 'mp4' },
      { mime: 'video/webm;codecs=vp9,opus', ext: 'webm' },
      { mime: 'video/webm;codecs=vp8,opus', ext: 'webm' },
      { mime: 'video/webm', ext: 'webm' }
    ];
    if (typeof MediaRecorder === 'undefined' || !MediaRecorder.isTypeSupported) {
      return { mime: 'video/webm', ext: 'webm' };
    }
    return candidates.find(c => MediaRecorder.isTypeSupported(c.mime)) || { mime: '', ext: 'webm' };
  }

  function cleanupExport() {
    if (state.rafId) { cancelAnimationFrame(state.rafId); state.rafId = null; }
    state.exporting = false;
    state.recorder = null;
    if (exportBtn) exportBtn.disabled = state.duration <= 0;
    if (exportTopBtn) exportTopBtn.disabled = state.duration <= 0;
    if (cancelBtn) cancelBtn.disabled = true;
    if (progressWrap) progressWrap.classList.add('hidden');
  }

  function startExport() {
    if (state.exporting || !state.duration || !video.videoWidth) return;
    if (typeof MediaRecorder === 'undefined') { setStatus('Trình duyệt không hỗ trợ xuất'); return; }
    const startT = state.trimStart;
    const endT = state.trimEnd;
    const clipLen = endT - startT;
    if (clipLen <= 0.1) { setStatus('Đoạn cắt quá ngắn'); return; }

    // Chuyển sang tab Xuất để thấy tiến trình ngay
    const expTab = document.querySelector('[data-ve-tool="export"]');
    if (expTab) expTab.click();

    const { w, h } = getTargetDimensions();
    const canvas = document.createElement('canvas');
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext('2d');
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    const canvasStream = canvas.captureStream(30);
    const tracks = [...canvasStream.getVideoTracks()];

    if (!state.muted && typeof video.captureStream === 'function') {
      try {
        video.captureStream().getAudioTracks().forEach(t => tracks.push(t));
      } catch (_) {}
    }

    const combined = new MediaStream(tracks);
    const chosen = pickMimeType();
    const bps = bitrateSel ? Math.max(Number(bitrateSel.value) || 5000000, 2500000) : 5000000;
    const audioBps = 256000;
    const options = chosen.mime
      ? { mimeType: chosen.mime, videoBitsPerSecond: bps, audioBitsPerSecond: audioBps }
      : { videoBitsPerSecond: bps, audioBitsPerSecond: audioBps };

    let rec;
    try { rec = new MediaRecorder(combined, options); } catch (_) { setStatus('Lỗi khởi tạo bộ xuất'); return; }

    const chunks = [];
    state.exporting = true;
    state.cancelRequested = false;
    state.recorder = rec;
    state.outputExt = chosen.ext;
    if (exportBtn) exportBtn.disabled = true;
    if (exportTopBtn) exportTopBtn.disabled = true;
    if (cancelBtn) cancelBtn.disabled = false;
    if (progressWrap) progressWrap.classList.remove('hidden');
    if (progressBar) progressBar.style.width = '0%';
    if (progressText) progressText.textContent = 'Đang xuất 0%';
    setStatus('Đang xuất video...');

    rec.ondataavailable = (ev) => { if (ev.data && ev.data.size > 0) chunks.push(ev.data); };
    rec.onstop = () => {
      video.pause();
      canvasStream.getTracks().forEach(t => t.stop());
      const wasCancelled = state.cancelRequested;
      cleanupExport();
      if (wasCancelled || chunks.length === 0) {
        setStatus(wasCancelled ? 'Đã hủy xuất' : 'Không có dữ liệu xuất');
        return;
      }
      const blob = new Blob(chunks, { type: chosen.mime || 'video/webm' });
      if (state.outputUrl) URL.revokeObjectURL(state.outputUrl);
      state.outputUrl = URL.createObjectURL(blob);
      if (outputVideo) outputVideo.src = state.outputUrl;
      if (outputMeta) outputMeta.textContent = `${chosen.ext.toUpperCase()} • ${w}×${h} • ${(blob.size / 1048576).toFixed(2)} MB`;
      if (outputWrap) outputWrap.classList.remove('hidden');
      setStatus('Xuất thành công');
    };
    rec.onerror = () => {
      state.cancelRequested = true;
      try { if (rec.state !== 'inactive') rec.stop(); } catch (_) {}
      setStatus('Lỗi khi xuất video');
    };

    const drawLoop = () => {
      if (!state.exporting) return;
      drawCompositedFrame(ctx, w, h);
      const pct = Math.max(0, Math.min(100, ((video.currentTime - startT) / clipLen) * 100));
      if (progressBar) progressBar.style.width = `${pct.toFixed(1)}%`;
      if (progressText) progressText.textContent = `Đang xuất ${pct.toFixed(0)}%`;
      if (video.currentTime >= endT || video.ended) {
        if (rec.state !== 'inactive') rec.stop();
        return;
      }
      state.rafId = requestAnimationFrame(drawLoop);
    };

    video.currentTime = startT;
    video.onseeked = () => {
      video.onseeked = null;
      try { rec.start(250); } catch (_) { cleanupExport(); setStatus('Không thể bắt đầu xuất'); return; }
      video.play().then(() => {
        state.rafId = requestAnimationFrame(drawLoop);
      }).catch(() => {
        state.cancelRequested = true;
        try { if (rec.state !== 'inactive') rec.stop(); } catch (_) {}
        setStatus('Trình duyệt chặn tự phát khi xuất');
      });
    };
  }

  if (exportBtn) exportBtn.addEventListener('click', startExport);
  if (exportTopBtn) exportTopBtn.addEventListener('click', startExport);
  if (cancelBtn) cancelBtn.addEventListener('click', () => {
    state.cancelRequested = true;
    if (state.recorder && state.recorder.state !== 'inactive') {
      try { state.recorder.stop(); } catch (_) {}
    }
    video.pause();
  });

  if (downloadBtn) downloadBtn.addEventListener('click', () => {
    if (!state.outputUrl) return;
    const a = document.createElement('a');
    a.href = state.outputUrl;
    a.download = `tnt-edited-video-${Date.now()}.${state.outputExt}`;
    a.click();
  });

  if (discardBtn) discardBtn.addEventListener('click', () => {
    if (state.outputUrl) URL.revokeObjectURL(state.outputUrl);
    state.outputUrl = null;
    if (outputVideo) outputVideo.removeAttribute('src');
    if (outputWrap) outputWrap.classList.add('hidden');
    setStatus('Đã xóa bản xuất');
  });

  window.__veSyncLatestRecording();
  applyVisuals();
  updatePlayheadUi();
};
