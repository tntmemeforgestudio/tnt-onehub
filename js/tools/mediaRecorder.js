window.initMediaRecorder = function () {
  const { showToast } = window.AppUtils || {};
  const notify = (msg) => {
    if (typeof showToast === 'function') showToast(msg);
  };

  // Strict in-memory state ONLY — NO browser storage APIs or server uploads
  const state = {
    mode: 'audio-mic',
    micStream: null,
    camStream: null,
    screenStream: null,
    micGranted: false,
    camGranted: false,
    screenGranted: false,
    includeMicInScreen: true,
    recorder: null,
    recordingStream: null,
    audioMixCtx: null,
    meterCtx: null,
    meterRaf: null,
    chunks: [],
    isRecording: false,
    isPaused: false,
    isStopping: false,
    pendingReleaseAfterStop: false,
    stopFallbackTimer: null,
    timerId: null,
    elapsedSec: 0,
    outputBlob: null,
    outputUrl: null,
    outputExt: 'webm',
    outputMime: 'audio/webm',
    downloaded: false
  };

  const MODE_META = {
    'audio-mic': { label: 'Ghi âm Micro', kind: 'audio', needsMic: true, needsCam: false, needsScreen: false },
    'audio-screen': { label: 'Ghi âm Màn hình / Tab', kind: 'audio', needsMic: false, needsCam: false, needsScreen: true },
    'audio-mix': { label: 'Ghi âm Micro + Hệ thống', kind: 'audio', needsMic: true, needsCam: false, needsScreen: true },
    'video-cam': { label: 'Quay Camera (Webcam)', kind: 'video', needsMic: false, optionalMic: true, needsCam: true, needsScreen: false },
    'video-screen': { label: 'Quay Màn hình / Cửa sổ', kind: 'video', needsMic: false, optionalMic: true, needsCam: false, needsScreen: true }
  };

  const AUDIO_FORMATS = [
    { id: 'wav', label: 'WAV (PCM 16-bit không nén — tương thích mọi máy)', ext: 'wav', mime: 'audio/wav', alwaysOk: true },
    { id: 'audio/webm;codecs=opus', label: 'WebM Opus (.webm — gọn, rõ)', ext: 'webm', mime: 'audio/webm;codecs=opus' },
    { id: 'audio/webm', label: 'WebM Audio (.webm)', ext: 'webm', mime: 'audio/webm' },
    { id: 'audio/ogg;codecs=opus', label: 'OGG Opus (.ogg)', ext: 'ogg', mime: 'audio/ogg;codecs=opus' },
    { id: 'audio/mp4', label: 'M4A / MP4 Audio (.mp4)', ext: 'mp4', mime: 'audio/mp4' }
  ];

  const VIDEO_FORMATS = [
    { id: 'video/webm;codecs=vp9,opus', label: 'WebM VP9 + Opus (.webm — nét cao)', ext: 'webm', mime: 'video/webm;codecs=vp9,opus' },
    { id: 'video/webm;codecs=vp8,opus', label: 'WebM VP8 + Opus (.webm — ổn định)', ext: 'webm', mime: 'video/webm;codecs=vp8,opus' },
    { id: 'video/webm', label: 'WebM Video (.webm)', ext: 'webm', mime: 'video/webm' },
    { id: 'video/mp4;codecs=avc1.42E01E,mp4a.40.2', label: 'MP4 H.264 + AAC (.mp4)', ext: 'mp4', mime: 'video/mp4;codecs=avc1.42E01E,mp4a.40.2' },
    { id: 'video/mp4', label: 'MP4 Video (.mp4)', ext: 'mp4', mime: 'video/mp4' }
  ];

  const $ = (id) => document.getElementById(id);
  const elAlert = $('mr-alert');
  const elFormat = $('mr-format');
  const elBitrate = $('mr-bitrate');
  const elMicWithVideo = $('mr-include-mic-wrap');
  const elMicCheckbox = $('mr-include-mic');
  const elPreviewVideo = $('mr-preview-video');
  const elPreviewEmpty = $('mr-preview-empty');
  const elMeterBar = $('mr-meter-bar');
  const elTimer = $('mr-timer');
  const elStatus = $('mr-status');
  const elOutputWrap = $('mr-output-wrap');
  const elOutputAudio = $('mr-output-audio');
  const elOutputVideo = $('mr-output-video');
  const elOutputMeta = $('mr-output-meta');
  const btnStart = $('mr-start');
  const btnPause = $('mr-pause');
  const btnStop = $('mr-stop');
  const btnDownload = $('mr-download');
  const btnDiscard = $('mr-discard');
  const btnPermMic = $('mr-perm-mic');
  const btnPermCam = $('mr-perm-cam');
  const btnPermScreen = $('mr-perm-screen');
  const btnRevokeAll = $('mr-revoke-all');

  if (!elFormat || !btnStart) return;

  function showAlert(msg, type = 'warn') {
    if (!elAlert) return;
    const styles = {
      warn: 'bg-amber-50 border-amber-300 text-amber-800',
      error: 'bg-rose-50 border-rose-300 text-rose-800',
      ok: 'bg-emerald-50 border-emerald-300 text-emerald-800',
      info: 'bg-sky-50 border-sky-300 text-sky-800'
    };
    elAlert.className = `rounded-xl border px-3.5 py-2.5 text-xs font-medium leading-relaxed ${styles[type] || styles.info}`;
    elAlert.textContent = msg;
    elAlert.classList.remove('hidden');
  }

  function hideAlert() {
    if (elAlert) elAlert.classList.add('hidden');
  }

  function setBadge(id, granted, labelOk, labelNo) {
    const el = $(id);
    if (!el) return;
    el.textContent = granted ? labelOk : labelNo;
    el.className = granted
      ? 'px-2 py-0.5 rounded-full text-[11px] font-bold bg-emerald-100 text-emerald-700'
      : 'px-2 py-0.5 rounded-full text-[11px] font-bold bg-slate-100 text-slate-600';
  }

  function updatePermissionUI() {
    setBadge('mr-badge-mic', state.micGranted, 'Đã cấp phép', 'Chưa cấp phép');
    setBadge('mr-badge-cam', state.camGranted, 'Đã cấp phép', 'Chưa cấp phép');
    setBadge('mr-badge-screen', state.screenGranted, 'Đã cấp phép', 'Chưa cấp phép');
  }

  function resolveBitrates(kind, forceHighStereo = false) {
    const raw = Number(elBitrate ? elBitrate.value : 256000) || 256000;
    if (kind === 'audio') {
      let audioBps = raw >= 2500000 ? 256000 : raw;
      if (forceHighStereo && audioBps < 256000) audioBps = 256000;
      return { audioBitsPerSecond: audioBps };
    }
    const videoBps = (raw >= 2500000 || raw === 320000) ? 2500000 : 1500000;
    const audioBps = raw >= 2500000 ? 256000 : Math.max(192000, raw);
    return { videoBitsPerSecond: videoBps, audioBitsPerSecond: audioBps };
  }

  function populateFormats() {
    const meta = MODE_META[state.mode];
    const list = meta.kind === 'audio' ? AUDIO_FORMATS : VIDEO_FORMATS;
    const hasMR = typeof window.MediaRecorder === 'function';
    elFormat.innerHTML = list.map((f) => {
      const supported = f.alwaysOk || (hasMR && MediaRecorder.isTypeSupported(f.mime));
      const suffix = supported ? ' (Hỗ trợ)' : ' (Trình duyệt không hỗ trợ)';
      return `<option value="${f.id}" ${supported ? '' : 'disabled'}>${f.label}${suffix}</option>`;
    }).join('');
    const firstValid = Array.from(elFormat.options).find((o) => !o.disabled);
    if (firstValid) elFormat.value = firstValid.value;
  }

  function formatTime(sec) {
    const m = String(Math.floor(sec / 60)).padStart(2, '0');
    const s = String(sec % 60).padStart(2, '0');
    return `${m}:${s}`;
  }

  function formatBytes(bytes) {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
  }

  function stopTracks(stream) {
    if (!stream) return;
    stream.getTracks().forEach((t) => {
      try { t.stop(); } catch (_) {}
    });
  }

  function stopTimer() {
    if (state.timerId) {
      clearInterval(state.timerId);
      state.timerId = null;
    }
  }

  function clearStopFallbackTimer() {
    if (state.stopFallbackTimer) {
      clearTimeout(state.stopFallbackTimer);
      state.stopFallbackTimer = null;
    }
  }

  function closeAudioContextSafely(ctx) {
    if (!ctx) return;
    try {
      const res = ctx.close();
      if (res && typeof res.catch === 'function') res.catch(() => {});
    } catch (_) {}
  }

  function cleanupRecordingResources() {
    stopTimer();
    clearStopFallbackTimer();
    if (state.audioMixCtx) {
      closeAudioContextSafely(state.audioMixCtx);
      state.audioMixCtx = null;
    }
    if (state.recordingStream) {
      // Only stop tracks owned by the mix AudioContext destination (device tracks stay alive until releaseAllDeviceStreams)
      if (
        state.recordingStream !== state.micStream &&
        state.recordingStream !== state.camStream &&
        state.recordingStream !== state.screenStream
      ) {
        const deviceTracks = new Set([
          ...(state.micStream ? state.micStream.getTracks() : []),
          ...(state.camStream ? state.camStream.getTracks() : []),
          ...(state.screenStream ? state.screenStream.getTracks() : [])
        ]);
        state.recordingStream.getTracks().forEach((t) => {
          if (!deviceTracks.has(t)) {
            try { t.stop(); } catch (_) {}
          }
        });
      }
      state.recordingStream = null;
    }
    state.recorder = null;
  }

  function resetRecordingControls(statusText) {
    state.isRecording = false;
    state.isPaused = false;
    state.isStopping = false;
    btnStart.disabled = false;
    btnPause.disabled = true;
    btnPause.textContent = 'Tạm dừng';
    btnStop.disabled = true;
    if (statusText && elStatus) elStatus.textContent = statusText;
  }

  function startAudioMeter(stream) {
    stopAudioMeter();
    if (!stream || !stream.getAudioTracks().length) return;
    let ctx = null;
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      ctx = new AC();
      const src = ctx.createMediaStreamSource(stream);
      const analyser = ctx.createAnalyser();
      analyser.fftSize = 128;
      src.connect(analyser);
      state.meterCtx = ctx;
      const data = new Uint8Array(analyser.frequencyBinCount);
      const tick = () => {
        if (!state.meterCtx) return;
        analyser.getByteFrequencyData(data);
        const avg = data.reduce((a, b) => a + b, 0) / data.length;
        const pct = Math.min(100, Math.round((avg / 140) * 100));
        if (elMeterBar) elMeterBar.style.width = `${pct}%`;
        state.meterRaf = requestAnimationFrame(tick);
      };
      tick();
    } catch (_) {
      // Never leak a freshly created AudioContext if wiring fails
      if (ctx) closeAudioContextSafely(ctx);
      state.meterCtx = null;
    }
  }

  function stopAudioMeter() {
    if (state.meterRaf) {
      cancelAnimationFrame(state.meterRaf);
      state.meterRaf = null;
    }
    if (state.meterCtx) {
      closeAudioContextSafely(state.meterCtx);
      state.meterCtx = null;
    }
    if (elMeterBar) elMeterBar.style.width = '0%';
  }

  function refreshLivePreview() {
    const meta = MODE_META[state.mode];
    if (!elPreviewVideo || !elPreviewEmpty) return;
    let streamToShow = null;
    if (meta.kind === 'video') {
      if (state.mode === 'video-cam' && state.camGranted && state.camStream) streamToShow = state.camStream;
      if (state.mode === 'video-screen' && state.screenGranted && state.screenStream) streamToShow = state.screenStream;
    }
    if (streamToShow) {
      elPreviewVideo.srcObject = streamToShow;
      elPreviewVideo.classList.remove('hidden');
      elPreviewEmpty.classList.add('hidden');
    } else {
      elPreviewVideo.srcObject = null;
      elPreviewVideo.classList.add('hidden');
      elPreviewEmpty.classList.remove('hidden');
    }
  }

  function clearOutput() {
    if (state.outputUrl) {
      URL.revokeObjectURL(state.outputUrl);
      state.outputUrl = null;
    }
    state.outputBlob = null;
    state.downloaded = false;
    if (elOutputAudio) {
      elOutputAudio.pause();
      elOutputAudio.removeAttribute('src');
      elOutputAudio.classList.add('hidden');
    }
    if (elOutputVideo) {
      elOutputVideo.pause();
      elOutputVideo.removeAttribute('src');
      elOutputVideo.classList.add('hidden');
    }
    if (elOutputWrap) elOutputWrap.classList.add('hidden');
  }

  function releaseAllDeviceStreams() {
    stopAudioMeter();
    stopTracks(state.micStream);
    stopTracks(state.camStream);
    stopTracks(state.screenStream);
    state.micStream = null;
    state.camStream = null;
    state.screenStream = null;
    state.micGranted = false;
    state.camGranted = false;
    state.screenGranted = false;
    state.pendingReleaseAfterStop = false;
    updatePermissionUI();
    refreshLivePreview();
    showAlert(
      'Đã dừng toàn bộ luồng thiết bị (Micro, Camera, Màn hình) đang mở. Lưu ý: thao tác này chỉ dừng luồng thiết bị hiện tại, không tự thu hồi quyền website đã lưu trong cài đặt trình duyệt.',
      'info'
    );
  }

  function stopAllSafely() {
    // If already waiting for dataavailable/onstop/finalization, defer device track release until finished
    if (state.isStopping) {
      state.pendingReleaseAfterStop = true;
      if (elStatus) elStatus.textContent = 'Đang chờ hoàn tất bản ghi trước khi dừng thiết bị...';
      return;
    }
    if (state.recorder && state.recorder.state !== 'inactive') {
      state.pendingReleaseAfterStop = true;
      stopRecording();
      return;
    }
    cleanupRecordingResources();
    resetRecordingControls('Sẵn sàng');
    releaseAllDeviceStreams();
  }

  // Explicit Permission Buttons — ONLY triggered by direct user click
  btnPermMic.addEventListener('click', async () => {
    hideAlert();
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      showAlert('Trình duyệt của bạn không hỗ trợ API Micro (getUserMedia).', 'error');
      return;
    }
    try {
      stopTracks(state.micStream);
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      state.micStream = stream;
      state.micGranted = true;
      stream.getAudioTracks().forEach((t) => {
        t.addEventListener('ended', () => {
          state.micGranted = false;
          state.micStream = null;
          updatePermissionUI();
          stopAudioMeter();
          if (state.isRecording && (MODE_META[state.mode].needsMic || state.mode === 'audio-mix')) {
            state.pendingReleaseAfterStop = true;
            stopRecording();
          }
        });
      });
      updatePermissionUI();
      startAudioMeter(stream);
      showAlert('Đã cấp phép Micro thành công. Bạn có thể bắt đầu ghi âm/quay.', 'ok');
    } catch (err) {
      state.micGranted = false;
      updatePermissionUI();
      showAlert(`Không thể cấp phép Micro (${err.name || 'Lỗi'}: bạn đã từ chối hoặc không có thiết bị mic).`, 'error');
    }
  });

  btnPermCam.addEventListener('click', async () => {
    hideAlert();
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      showAlert('Trình duyệt của bạn không hỗ trợ API Camera (getUserMedia).', 'error');
      return;
    }
    try {
      stopTracks(state.camStream);
      const stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: false });
      state.camStream = stream;
      state.camGranted = true;
      stream.getVideoTracks().forEach((t) => {
        t.addEventListener('ended', () => {
          state.camGranted = false;
          state.camStream = null;
          updatePermissionUI();
          refreshLivePreview();
          if (state.isRecording && MODE_META[state.mode].needsCam) {
            stopRecording();
          }
        });
      });
      updatePermissionUI();
      refreshLivePreview();
      showAlert('Đã cấp phép Camera thành công. (Để thu kèm tiếng, bấm thêm "Cấp phép Micro" nếu cần.)', 'ok');
    } catch (err) {
      state.camGranted = false;
      updatePermissionUI();
      showAlert(`Không thể cấp phép Camera (${err.name || 'Lỗi'}: bạn đã từ chối hoặc không có webcam).`, 'error');
    }
  });

  btnPermScreen.addEventListener('click', async () => {
    hideAlert();
    if (!navigator.mediaDevices || !navigator.mediaDevices.getDisplayMedia) {
      showAlert('Trình duyệt của bạn không hỗ trợ quay màn hình (getDisplayMedia). Hãy dùng Chrome/Edge/Firefox mới trên máy tính.', 'error');
      return;
    }
    try {
      stopTracks(state.screenStream);
      const stream = await navigator.mediaDevices.getDisplayMedia({
        video: true,
        audio: {
          echoCancellation: false,
          noiseSuppression: false,
          autoGainControl: false,
          suppressLocalAudioPlayback: false,
          channelCount: { ideal: 2 },
          sampleRate: { ideal: 48000 }
        }
      });
      const sysTracks = stream.getAudioTracks();
      if (sysTracks.length > 0) {
        const at = sysTracks[0];
        if (typeof at.applyConstraints === 'function') {
          try {
            await at.applyConstraints({
              echoCancellation: false,
              noiseSuppression: false,
              autoGainControl: false,
              channelCount: { ideal: 2 },
              sampleRate: { ideal: 48000 }
            });
          } catch (_) {
            // Một số trình duyệt khóa ràng buộc âm thanh tab — giữ nguyên luồng gốc
          }
        }
      }
      state.screenStream = stream;
      state.screenGranted = true;
      stream.getVideoTracks().forEach((t) => {
        t.addEventListener('ended', () => {
          state.screenGranted = false;
          state.screenStream = null;
          updatePermissionUI();
          refreshLivePreview();
          if (state.isRecording && MODE_META[state.mode].needsScreen) {
            notify('Chia sẻ màn hình đã dừng — đang hoàn tất bản ghi...');
            stopRecording();
          }
        });
      });
      updatePermissionUI();
      refreshLivePreview();
      const hasSysAudio = sysTracks.length > 0;
      if (hasSysAudio) {
        const settings = typeof sysTracks[0].getSettings === 'function' ? sysTracks[0].getSettings() : {};
        const ch = settings.channelCount || 0;
        const sr = settings.sampleRate ? `${Math.round(settings.sampleRate / 1000)} kHz` : '';
        const spec = [sr, ch === 2 ? 'Stereo (2 kênh)' : (ch === 1 ? 'Mono (1 kênh)' : '')].filter(Boolean).join(' • ');
        showAlert(
          ch === 1
            ? `Đã kết nối âm thanh nguồn (${spec || 'Mono 1 kênh'}). Lưu ý: trình duyệt hoặc ứng dụng đang gửi Mono; để thu Stereo rõ nét hãy chọn đúng "Thẻ Chrome/Edge" có nhạc thay vì Toàn màn hình.`
            : `Đã kết nối âm thanh gốc (${spec || 'Stereo'}) — đã tắt khử vọng, giảm ồn và tự khuếch đại để giữ nguyên chất lượng nhạc.`,
          ch === 1 ? 'warn' : 'ok'
        );
      } else {
        showAlert(
          'Chưa chia sẻ âm thanh nguồn — hãy cấp phép lại và tích ô "Chia sẻ âm thanh" khi chọn tab hoặc màn hình.',
          'warn'
        );
      }
    } catch (err) {
      state.screenGranted = false;
      updatePermissionUI();
      showAlert(`Bạn đã hủy hoặc chưa cấp phép chia sẻ màn hình (${err.name || 'Lỗi'}).`, 'error');
    }
  });

  btnRevokeAll.addEventListener('click', stopAllSafely);

  // Mode switch buttons
  document.querySelectorAll('.mr-mode-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      if (state.isRecording || state.isStopping) {
        showAlert('Hãy dừng bản ghi hiện tại trước khi đổi chế độ.', 'warn');
        return;
      }
      state.mode = btn.dataset.mode;
      document.querySelectorAll('.mr-mode-btn').forEach((b) => {
        const active = b === btn;
        b.className = active
          ? 'mr-mode-btn px-3 py-2 rounded-xl text-xs font-bold bg-slate-900 text-white border border-slate-900 transition'
          : 'mr-mode-btn px-3 py-2 rounded-xl text-xs font-semibold bg-white text-slate-700 border border-slate-200 hover:bg-slate-50 transition';
      });
      const MODE_HINTS = {
        'audio-mic': 'Thu giọng nói trực tiếp từ Micro.',
        'audio-screen': 'Thu nguyên bản Stereo 48kHz từ tab trình duyệt hoặc ứng dụng — đã tắt lọc giọng nói (echoCancellation / noiseSuppression / autoGainControl) để giữ âm thanh gốc.',
        'audio-mix': 'Trộn giọng nói từ Micro với âm thanh gốc của tab/ứng dụng đang mở.',
        'video-cam': 'Quay video trực tiếp từ Camera (tùy chọn bật kèm Micro bên dưới).',
        'video-screen': 'Quay màn hình hoặc cửa sổ ứng dụng (có kèm âm thanh hệ thống/tab hoặc Micro).'
      };
      const hintEl = document.getElementById('mr-mode-hint');
      if (hintEl && MODE_HINTS[state.mode]) hintEl.textContent = MODE_HINTS[state.mode];
      const meta = MODE_META[state.mode];
      if (elMicWithVideo) {
        elMicWithVideo.classList.toggle('hidden', !meta.optionalMic);
      }
      hideAlert();
      populateFormats();
      refreshLivePreview();
    });
  });

  elMicCheckbox.addEventListener('change', () => {
    state.includeMicInScreen = elMicCheckbox.checked;
  });

  function createMixedAudioStream(audioStreams) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) {
      throw new Error('Trình duyệt không hỗ trợ AudioContext để trộn âm thanh.');
    }
    let ctx = null;
    let dest = null;
    try {
      ctx = new AC();
      dest = ctx.createMediaStreamDestination();
      for (const s of audioStreams) {
        const source = ctx.createMediaStreamSource(s);
        source.connect(dest);
      }
      return { stream: dest.stream, mixCtx: ctx };
    } catch (err) {
      // Ensure AudioContext and destination tracks are closed if ANY step fails
      if (dest && dest.stream) stopTracks(dest.stream);
      if (ctx) closeAudioContextSafely(ctx);
      throw err;
    }
  }

  function buildRecordingStream() {
    const meta = MODE_META[state.mode];
    const missing = [];
    if (meta.needsMic && !state.micGranted) missing.push('Micro');
    if (meta.needsCam && !state.camGranted) missing.push('Camera');
    if (meta.needsScreen && !state.screenGranted) missing.push('Màn hình');
    if (meta.optionalMic && state.includeMicInScreen && !state.micGranted) {
      missing.push('Micro (hoặc bỏ tích "Thu kèm Micro")');
    }
    if (missing.length > 0) {
      return {
        ok: false,
        message: `Bạn chưa cấp phép: ${missing.join(', ')}. Vui lòng bấm đúng nút "Cấp phép ..." ở mục phía trên trước khi bắt đầu.`
      };
    }

    if (state.mode === 'audio-mic') {
      return { ok: true, stream: new MediaStream(state.micStream.getAudioTracks()), mixCtx: null };
    }

    if (state.mode === 'audio-screen') {
      const aTracks = state.screenStream.getAudioTracks();
      if (!aTracks.length) {
        return {
          ok: false,
          message: 'Nguồn màn hình/tab hiện tại không có âm thanh. Hãy bấm "Cấp phép Màn hình" lại và nhớ tích chọn "Chia sẻ âm thanh".'
        };
      }
      return { ok: true, stream: new MediaStream(aTracks), mixCtx: null };
    }

    if (state.mode === 'audio-mix') {
      const screenAudio = state.screenStream.getAudioTracks();
      if (!screenAudio.length) {
        return {
          ok: false,
          message: 'Nguồn màn hình/tab chưa chia sẻ âm thanh. Hãy cấp phép lại màn hình có tích "Chia sẻ âm thanh", hoặc chuyển sang chế độ "Ghi âm Micro".'
        };
      }
      const mixed = createMixedAudioStream([
        new MediaStream(state.micStream.getAudioTracks()),
        new MediaStream(screenAudio)
      ]);
      return { ok: true, stream: mixed.stream, mixCtx: mixed.mixCtx };
    }

    if (state.mode === 'video-cam') {
      const tracks = [...state.camStream.getVideoTracks()];
      if (state.includeMicInScreen && state.micGranted && state.micStream) {
        tracks.push(...state.micStream.getAudioTracks());
      }
      return { ok: true, stream: new MediaStream(tracks), mixCtx: null };
    }

    // video-screen
    const tracks = [...state.screenStream.getVideoTracks()];
    const sysAudio = state.screenStream.getAudioTracks();
    const wantsMic = state.includeMicInScreen && state.micGranted && state.micStream;
    if (wantsMic && sysAudio.length > 0) {
      const mixed = createMixedAudioStream([
        new MediaStream(state.micStream.getAudioTracks()),
        new MediaStream(sysAudio)
      ]);
      tracks.push(...mixed.stream.getAudioTracks());
      return { ok: true, stream: new MediaStream(tracks), mixCtx: mixed.mixCtx };
    }
    if (wantsMic) tracks.push(...state.micStream.getAudioTracks());
    else if (sysAudio.length > 0) tracks.push(...sysAudio);
    return { ok: true, stream: new MediaStream(tracks), mixCtx: null };
  }

  async function encodeBlobToWav(blob) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) throw new Error('Trình duyệt không hỗ trợ AudioContext để chuyển WAV.');
    let ctx = null;
    try {
      ctx = new AC();
      const arr = await blob.arrayBuffer();
      const audioBuf = await ctx.decodeAudioData(arr);
      const numChannels = Math.min(2, audioBuf.numberOfChannels);
      const sampleRate = audioBuf.sampleRate;
      const numFrames = audioBuf.length;
      const bytesPerSample = 2;
      const blockAlign = numChannels * bytesPerSample;
      const dataSize = numFrames * blockAlign;
      const buffer = new ArrayBuffer(44 + dataSize);
      const view = new DataView(buffer);

      const writeStr = (off, s) => {
        for (let i = 0; i < s.length; i++) view.setUint8(off + i, s.charCodeAt(i));
      };
      writeStr(0, 'RIFF');
      view.setUint32(4, 36 + dataSize, true);
      writeStr(8, 'WAVE');
      writeStr(12, 'fmt ');
      view.setUint32(16, 16, true);
      view.setUint16(20, 1, true); // PCM
      view.setUint16(22, numChannels, true);
      view.setUint32(24, sampleRate, true);
      view.setUint32(28, sampleRate * blockAlign, true);
      view.setUint16(32, blockAlign, true);
      view.setUint16(34, 16, true);
      writeStr(36, 'data');
      view.setUint32(40, dataSize, true);

      const channels = [];
      for (let c = 0; c < numChannels; c++) channels.push(audioBuf.getChannelData(c));
      let offset = 44;
      for (let i = 0; i < numFrames; i++) {
        for (let c = 0; c < numChannels; c++) {
          let sample = Math.max(-1, Math.min(1, channels[c][i]));
          view.setInt16(offset, sample < 0 ? sample * 0x8000 : sample * 0x7FFF, true);
          offset += 2;
        }
      }
      return new Blob([buffer], { type: 'audio/wav' });
    } finally {
      if (ctx) closeAudioContextSafely(ctx);
    }
  }

  function startRecording() {
    hideAlert();
    if (state.isRecording || state.isStopping) return;
    if (typeof window.MediaRecorder !== 'function') {
      showAlert('Trình duyệt hiện tại không hỗ trợ MediaRecorder.', 'error');
      return;
    }

    let built;
    try {
      built = buildRecordingStream();
    } catch (err) {
      showAlert(`Không thể tạo luồng ghi (${err.message || err.name}).`, 'error');
      return;
    }
    if (!built.ok) {
      showAlert(built.message, 'warn');
      return;
    }

    clearOutput();
    state.chunks = [];
    state.audioMixCtx = built.mixCtx;
    state.recordingStream = built.stream;

    const meta = MODE_META[state.mode];
    const requestedFmt = elFormat.value;
    const isWav = meta.kind === 'audio' && requestedFmt === 'wav';
    let recorderMime = isWav ? '' : requestedFmt;
    if (isWav) {
      const candidates = ['audio/webm;codecs=opus', 'audio/webm', 'audio/ogg;codecs=opus', 'audio/mp4'];
      recorderMime = candidates.find((m) => MediaRecorder.isTypeSupported(m)) || '';
    }

    const forceHighStereo = isWav || state.mode === 'audio-screen' || state.mode === 'audio-mix';
    const options = resolveBitrates(meta.kind, forceHighStereo);
    if (recorderMime && MediaRecorder.isTypeSupported(recorderMime)) {
      options.mimeType = recorderMime;
    }

    let rec;
    try {
      rec = new MediaRecorder(built.stream, options);
    } catch (err) {
      cleanupRecordingResources();
      resetRecordingControls('Lỗi khởi tạo');
      showAlert(`Không thể khởi tạo bộ ghi (${err.message || err.name}). Hãy chọn định dạng tệp khác.`, 'error');
      return;
    }

    state.recorder = rec;
    const activeMime = rec.mimeType || recorderMime || (meta.kind === 'audio' ? 'audio/webm' : 'video/webm');

    // Per-session lifecycle guards to prevent duplicate Blob creation or premature cleanup
    let finalized = false;
    let hadError = false;
    let errorDetail = '';

    async function finalizeRecording() {
      if (finalized) return;
      finalized = true;
      clearStopFallbackTimer();

      const shouldRelease = state.pendingReleaseAfterStop;
      const recordedChunks = state.chunks.slice();
      const elapsed = state.elapsedSec;
      state.chunks = [];

      // Release recorder / mix AudioContext only AFTER dataavailable + stop have completed
      cleanupRecordingResources();

      if (!recordedChunks.length) {
        resetRecordingControls(hadError ? 'Lỗi ghi — không có dữ liệu' : 'Không có dữ liệu ghi');
        if (shouldRelease) {
          releaseAllDeviceStreams();
          if (hadError) {
            showAlert(`Bộ ghi gặp lỗi (${errorDetail}) và không thu được dữ liệu. Đã dừng các luồng thiết bị hiện tại (không tự thu hồi quyền trình duyệt).`, 'error');
          }
        } else if (hadError) {
          showAlert(`Bộ ghi gặp lỗi (${errorDetail}) và không thu được dữ liệu.`, 'error');
        } else {
          showAlert('Không thu được dữ liệu nào (bản ghi quá ngắn hoặc nguồn bị ngắt sớm).', 'warn');
        }
        return;
      }

      let finalBlob = new Blob(recordedChunks, { type: activeMime });
      let finalExt = activeMime.includes('mp4') ? 'mp4' : activeMime.includes('ogg') ? 'ogg' : 'webm';
      let finalMime = activeMime;

      if (isWav) {
        if (elStatus) elStatus.textContent = 'Đang chuyển đổi sang WAV...';
        try {
          finalBlob = await encodeBlobToWav(finalBlob);
          finalExt = 'wav';
          finalMime = 'audio/wav';
        } catch (convErr) {
          showAlert(`Không thể chuyển đổi sang WAV (${convErr.message}); giữ bản ghi gốc .${finalExt} để bạn tải xuống.`, 'warn');
        }
      }

      state.outputBlob = finalBlob;
      state.outputExt = finalExt;
      state.outputMime = finalMime;
      state.outputUrl = URL.createObjectURL(finalBlob);
      state.downloaded = false;

      if (meta.kind === 'audio') {
        if (elOutputAudio) {
          elOutputAudio.src = state.outputUrl;
          elOutputAudio.classList.remove('hidden');
        }
        if (elOutputVideo) elOutputVideo.classList.add('hidden');
      } else {
        if (elOutputVideo) {
          elOutputVideo.src = state.outputUrl;
          elOutputVideo.classList.remove('hidden');
        }
        if (elOutputAudio) elOutputAudio.classList.add('hidden');
      }
      if (elOutputMeta) {
        elOutputMeta.textContent = `${finalExt.toUpperCase()} • ${formatBytes(finalBlob.size)} • ${formatTime(elapsed)} • Chỉ nằm tạm trong RAM (không lưu trên trình duyệt)`;
      }
      if (elOutputWrap) elOutputWrap.classList.remove('hidden');

      resetRecordingControls(
        hadError
          ? 'Lỗi ghi — đã lưu tạm phần dữ liệu cuối'
          : 'Hoàn tất — Hãy tải xuống trước khi rời trang!'
      );
      if (shouldRelease) {
        releaseAllDeviceStreams();
        if (hadError) {
          showAlert(`Bộ ghi gặp lỗi (${errorDetail}) nhưng đã giữ lại phần dữ liệu cuối để bạn tải về. Đã dừng các luồng thiết bị hiện tại (không tự thu hồi quyền trình duyệt).`, 'error');
        }
      } else if (hadError) {
        showAlert(`Bộ ghi gặp lỗi (${errorDetail}) nhưng đã hoàn tất phần dữ liệu cuối cùng. Hãy tải về ngay nếu cần.`, 'error');
      } else {
        showAlert('Đã tạo bản ghi tạm trong bộ nhớ. Hãy bấm "Tải về máy" ngay — nếu thoát trang hoặc tải lại, dữ liệu sẽ mất hoàn toàn.', 'ok');
      }
    }

    rec.ondataavailable = (ev) => {
      if (finalized) return;
      if (ev && ev.data && ev.data.size > 0) state.chunks.push(ev.data);
    };

    rec.onerror = (ev) => {
      if (finalized) return;
      const errMsg = (ev && ev.error && (ev.error.message || ev.error.name)) || 'Lỗi bộ ghi MediaRecorder';
      hadError = true;
      errorDetail = errMsg;
      state.isStopping = true;
      stopTimer();
      btnPause.disabled = true;
      btnStop.disabled = true;
      if (elStatus) elStatus.textContent = 'Lỗi ghi — đang chờ dữ liệu cuối...';
      showAlert(`Bộ ghi gặp lỗi: ${errMsg}. Đang chờ sự kiện kết thúc để giữ dữ liệu cuối cùng trước khi giải phóng tài nguyên.`, 'error');

      // Do NOT close AudioContext or stop device tracks here! Wait for dataavailable + stop.
      if (rec.state !== 'inactive') {
        try {
          rec.stop();
        } catch (_) {
          // If stop() itself throws, schedule safe finalization once queued events settle
          clearStopFallbackTimer();
          state.stopFallbackTimer = setTimeout(finalizeRecording, 0);
        }
      } else {
        // Recorder already inactive; allow imminent dataavailable/stop events to fire first, with safety fallback
        clearStopFallbackTimer();
        state.stopFallbackTimer = setTimeout(finalizeRecording, 1200);
      }
    };

    rec.onstop = () => {
      finalizeRecording();
    };

    try {
      state.elapsedSec = 0;
      if (elTimer) elTimer.textContent = '00:00';
      state.isRecording = true;
      state.isPaused = false;
      state.isStopping = false;
      rec.start(250);
    } catch (startErr) {
      finalized = true;
      cleanupRecordingResources();
      resetRecordingControls('Lỗi bắt đầu ghi');
      showAlert(`Không thể bắt đầu ghi (${startErr.message || startErr.name}). Vui lòng kiểm tra lại thiết bị và định dạng.`, 'error');
      return;
    }

    state.timerId = setInterval(() => {
      if (!state.isPaused) {
        state.elapsedSec += 1;
        if (elTimer) elTimer.textContent = formatTime(state.elapsedSec);
      }
    }, 1000);

    btnStart.disabled = true;
    btnPause.disabled = false;
    btnStop.disabled = false;
    if (elStatus) elStatus.textContent = `Đang ghi (${meta.label})...`;
    notify('Bắt đầu ghi tạm trong RAM');
  }

  function stopRecording() {
    if (!state.recorder || state.recorder.state === 'inactive' || state.isStopping) return;
    state.isStopping = true;
    stopTimer();
    btnPause.disabled = true;
    btnStop.disabled = true;
    if (elStatus) elStatus.textContent = 'Đang hoàn tất bản ghi...';
    try {
      state.recorder.stop();
    } catch (err) {
      // Do NOT immediately tear down device tracks if browser might still emit final data/stop
      showAlert(`Lỗi khi yêu cầu dừng bộ ghi (${err.message || err.name}). Đang dọn an toàn...`, 'error');
      clearStopFallbackTimer();
      state.stopFallbackTimer = setTimeout(() => {
        if (state.isStopping && state.recorder) {
          const shouldRelease = state.pendingReleaseAfterStop;
          cleanupRecordingResources();
          resetRecordingControls('Lỗi khi dừng ghi');
          if (shouldRelease) releaseAllDeviceStreams();
        }
      }, 1200);
    }
  }

  btnStart.addEventListener('click', startRecording);
  btnPause.addEventListener('click', () => {
    if (!state.recorder || !state.isRecording || state.isStopping) return;
    if (!state.isPaused && state.recorder.state === 'recording') {
      try {
        state.recorder.pause();
        state.isPaused = true;
        btnPause.textContent = 'Tiếp tục';
        if (elStatus) elStatus.textContent = 'Đang tạm dừng';
      } catch (err) {
        showAlert(`Không thể tạm dừng (${err.message || err.name}).`, 'warn');
      }
    } else if (state.isPaused && state.recorder.state === 'paused') {
      try {
        state.recorder.resume();
        state.isPaused = false;
        btnPause.textContent = 'Tạm dừng';
        if (elStatus) elStatus.textContent = `Đang ghi (${MODE_META[state.mode].label})...`;
      } catch (err) {
        showAlert(`Không thể tiếp tục (${err.message || err.name}).`, 'warn');
      }
    }
  });
  btnStop.addEventListener('click', stopRecording);

  btnDownload.addEventListener('click', () => {
    if (!state.outputBlob || !state.outputUrl) return;
    const stamp = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19);
    const a = document.createElement('a');
    a.href = state.outputUrl;
    a.download = `tnt-onehub-${state.mode}-${stamp}.${state.outputExt}`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    state.downloaded = true;
    notify(`Đã tải xuống tệp .${state.outputExt}`);
  });

  btnDiscard.addEventListener('click', () => {
    clearOutput();
    if (elTimer) elTimer.textContent = '00:00';
    if (elStatus) elStatus.textContent = 'Sẵn sàng';
    showAlert('Đã xóa bản ghi tạm khỏi RAM.', 'info');
  });

  // Warn before leaving if recording or unsaved output exists (zero persistence!)
  window.addEventListener('beforeunload', (e) => {
    if (state.isRecording || state.isStopping || (state.outputBlob && !state.downloaded)) {
      e.preventDefault();
      e.returnValue = '';
    }
  });

  // Initial setup — NEVER requests any mic/cam/screen permission on load!
  updatePermissionUI();
  populateFormats();
  refreshLivePreview();
};
