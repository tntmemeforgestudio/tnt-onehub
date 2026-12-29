/**
 * TNT OneHub — Đĩa Nghe Nhạc (TNT Vinyl Studio)
 * 1. Nhận diện & phân tích lỗi chuyên sâu file nhạc (rè/clipping, im lặng đầu/cuối, dải động, Mono/Stereo, L/R lệch).
 * 2. Tùy chọn sửa nhẹ (Chuẩn hóa âm lượng & chống rè Soft Limiter) ngay trên RAM.
 * 3. Tạo nhiều Đĩa Xoay (Vinyl), tải ảnh bìa thoải mái & chỉnh sửa trực quan (zoom, X/Y, xoay, sáng, tương phản, màu đĩa).
 * 4. Chế độ Tâm điểm làm mờ toàn bộ giao diện, chỉ nổi máy quay đĩa & đĩa đang xoay.
 * 5. Tách biệt định dạng:
 *    - Ô Mở Đĩa (.tntdisc): CHỈ nhận file .tntdisc đúng chuẩn TNT OneHub (từ chối nhạc thường & HTML độc lập).
 *    - Xuất .tntdisc (kèm cảnh báo chỉ chạy trên TNT OneHub).
 *    - Xuất Đĩa Độc Lập (.html): mở thẳng trên máy/điện thoại là chạy đĩa xoay & phát nhạc ngay.
 */
window.initVinylPlayer = function () {
  const panel = document.getElementById('panel-vinyl-player');
  if (!panel) return;

  const DISC_MAGIC = 'TNT_VINYL_DISC_V1';

  const state = {
    discs: [], // { id, title, artist, audioBlob, audioUrl, mime, fileName, ext, size, report, coverDataUrl, coverCfg, skin, repaired }
    activeId: null,
    audio: new Audio(),
    isPlaying: false,
    repeatMode: 'off', // 'off' | 'one' | 'all'
    sleepTimerId: null,
    sleepEndAt: 0,
    sleepMode: 'off', // 'off' | 'end-track' | minutes string
    sleepTickId: null,
    focusOpen: false
  };

  state.audio.preload = 'metadata';

  const el = (id) => document.getElementById(id);

  function fmtTime(sec) {
    if (!Number.isFinite(sec) || sec < 0) return '00:00';
    const s = Math.floor(sec);
    const m = Math.floor(s / 60);
    const r = s % 60;
    return `${String(m).padStart(2, '0')}:${String(r).padStart(2, '0')}`;
  }

  function fmtBytes(bytes) {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
  }

  function escHtml(s) {
    return String(s || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function showMsg(text, type = 'info') {
    const box = el('vn-alert');
    if (!box) return;
    box.classList.remove('hidden');
    if (type === 'error') {
      box.className = 'rounded-xl border border-rose-200 bg-rose-50 text-rose-800 px-3.5 py-2.5 text-xs font-medium leading-relaxed';
    } else if (type === 'warn') {
      box.className = 'rounded-xl border border-amber-200 bg-amber-50 text-amber-800 px-3.5 py-2.5 text-xs font-medium leading-relaxed';
    } else if (type === 'ok') {
      box.className = 'rounded-xl border border-emerald-200 bg-emerald-50 text-emerald-800 px-3.5 py-2.5 text-xs font-medium leading-relaxed';
    } else {
      box.className = 'rounded-xl border border-sky-200 bg-sky-50 text-sky-800 px-3.5 py-2.5 text-xs font-medium leading-relaxed';
    }
    box.textContent = text;
  }

  function getActiveDisc() {
    return state.discs.find(d => d.id === state.activeId) || null;
  }

  function defaultCoverCfg() {
    return { zoom: 100, x: 0, y: 0, rotate: 0, brightness: 100, contrast: 100, labelSize: 52 };
  }

  function toDb(linear) {
    if (linear <= 1e-6) return -120;
    return 20 * Math.log10(linear);
  }

  // Phân tích chuyên sâu AudioBuffer ngay trên RAM
  function analyzeAudioBuffer(buf, fileSize) {
    const channels = buf.numberOfChannels;
    const sr = buf.sampleRate;
    const len = buf.length;
    const duration = buf.duration;

    let maxAbs = 0;
    let sumSq = 0;
    let clipped = 0;
    let totalSamples = 0;
    let firstNonSilent = len;
    let lastNonSilent = 0;
    const silThresh = 0.004; // ~ -48 dBFS
    const chRms = [];

    for (let c = 0; c < channels; c++) {
      const data = buf.getChannelData(c);
      let cSq = 0;
      for (let i = 0; i < len; i++) {
        const v = data[i];
        const a = Math.abs(v);
        if (a > maxAbs) maxAbs = a;
        if (a >= 0.998) clipped++;
        cSq += v * v;
        if (a > silThresh) {
          if (i < firstNonSilent) firstNonSilent = i;
          if (i > lastNonSilent) lastNonSilent = i;
        }
      }
      sumSq += cSq;
      chRms.push(Math.sqrt(cSq / Math.max(1, len)));
      totalSamples += len;
    }

    const rms = Math.sqrt(sumSq / Math.max(1, totalSamples));
    const peakDb = toDb(maxAbs);
    const rmsDb = toDb(rms);
    const clipPct = (clipped / Math.max(1, totalSamples)) * 100;
    const leadSilence = firstNonSilent < len ? firstNonSilent / sr : duration;
    const trailSilence = lastNonSilent > 0 ? Math.max(0, (len - 1 - lastNonSilent) / sr) : duration;
    const estKbps = duration > 0 ? Math.round((fileSize * 8) / duration / 1000) : 0;

    let lrDiffDb = 0;
    if (channels >= 2 && chRms[0] > 0 && chRms[1] > 0) {
      lrDiffDb = Math.abs(toDb(chRms[0]) - toDb(chRms[1]));
    }

    // Kiểm tra xem có phải stereo giả (2 kênh giống hệt nhau)
    let fakeStereo = false;
    if (channels >= 2 && len > 1000) {
      const l = buf.getChannelData(0);
      const r = buf.getChannelData(1);
      const step = Math.max(1, Math.floor(len / 4000));
      let diffSum = 0;
      let checked = 0;
      for (let i = 0; i < len; i += step) {
        diffSum += Math.abs(l[i] - r[i]);
        checked++;
      }
      fakeStereo = (diffSum / Math.max(1, checked)) < 0.0005;
    }

    const issues = [];
    if (maxAbs < 0.002) {
      issues.push({ level: 'error', text: 'Tệp gần như im lặng hoàn toàn (không có tín hiệu âm thanh).' });
    }
    if (clipped > 10 || clipPct > 0.02) {
      issues.push({ level: 'error', text: `Phát hiện ${clipped.toLocaleString('vi-VN')} mẫu rè / vỡ tiếng (${clipPct.toFixed(3)}%). Nên bật "Sửa chống rè & Chuẩn hóa".` });
    }
    if (peakDb > -0.2 && peakDb <= 0) {
      issues.push({ level: 'warn', text: `Biên độ đỉnh sát 0 dBFS (${peakDb.toFixed(1)} dB), dễ bị rè khi phát trên loa nhỏ.` });
    } else if (peakDb < -12 && maxAbs >= 0.002) {
      issues.push({ level: 'warn', text: `Âm lượng khá nhỏ (đỉnh ${peakDb.toFixed(1)} dBFS). Bạn có thể bấm chuẩn hóa để nghe rõ hơn.` });
    }
    if (leadSilence >= 2.0) {
      issues.push({ level: 'warn', text: `Có ${leadSilence.toFixed(1)} giây im lặng ở đầu bài.` });
    }
    if (trailSilence >= 3.0) {
      issues.push({ level: 'warn', text: `Có ${trailSilence.toFixed(1)} giây im lặng ở cuối bài.` });
    }
    if (channels === 1) {
      issues.push({ level: 'warn', text: 'File là Mono (1 kênh) — không có hiệu ứng Stereo trái/phải.' });
    } else if (fakeStereo) {
      issues.push({ level: 'info', text: 'Stereo kép: hai kênh trái/phải gần như giống hệt nhau.' });
    }
    if (lrDiffDb >= 3.5) {
      issues.push({ level: 'warn', text: `Hai kênh L/R bị lệch âm lượng khoảng ${lrDiffDb.toFixed(1)} dB.` });
    }
    if (sr < 32000) {
      issues.push({ level: 'warn', text: `Tần số lấy mẫu thấp (${sr} Hz) — âm cao có thể bị mờ.` });
    }

    const health = issues.some(i => i.level === 'error')
      ? 'error'
      : (issues.some(i => i.level === 'warn') ? 'warn' : 'ok');

    return {
      channels,
      sampleRate: sr,
      duration,
      estKbps,
      peakDb,
      rmsDb,
      clipped,
      clipPct,
      leadSilence,
      trailSilence,
      lrDiffDb,
      fakeStereo,
      health,
      issues
    };
  }

  function encodeBufferToWav(buf) {
    const numCh = Math.min(2, buf.numberOfChannels);
    const sr = buf.sampleRate;
    const frames = buf.length;
    const blockAlign = numCh * 2;
    const dataSize = frames * blockAlign;
    const ab = new ArrayBuffer(44 + dataSize);
    const view = new DataView(ab);
    const ws = (off, s) => { for (let i = 0; i < s.length; i++) view.setUint8(off + i, s.charCodeAt(i)); };

    ws(0, 'RIFF');
    view.setUint32(4, 36 + dataSize, true);
    ws(8, 'WAVE');
    ws(12, 'fmt ');
    view.setUint32(16, 16, true);
    view.setUint16(20, 1, true);
    view.setUint16(22, numCh, true);
    view.setUint32(24, sr, true);
    view.setUint32(28, sr * blockAlign, true);
    view.setUint16(32, blockAlign, true);
    view.setUint16(34, 16, true);
    ws(36, 'data');
    view.setUint32(40, dataSize, true);

    const chs = [];
    for (let c = 0; c < numCh; c++) chs.push(buf.getChannelData(c));
    let off = 44;
    for (let i = 0; i < frames; i++) {
      for (let c = 0; c < numCh; c++) {
        const s = Math.max(-1, Math.min(1, chs[c][i]));
        view.setInt16(off, s < 0 ? s * 0x8000 : s * 0x7FFF, true);
        off += 2;
      }
    }
    return new Blob([ab], { type: 'audio/wav' });
  }

  // Hỗ trợ sửa tùy chọn: Khử DC offset + Chuẩn hóa về -1 dBFS + Soft Limiter chống rè
  async function repairAudioBlob(blob) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) throw new Error('Trình duyệt không hỗ trợ AudioContext.');
    const ctx = new AC();
    try {
      const ab = await blob.arrayBuffer();
      const buf = await ctx.decodeAudioData(ab);
      const numCh = buf.numberOfChannels;
      const len = buf.length;
      const out = ctx.createBuffer(numCh, len, buf.sampleRate);

      let peak = 0;
      const dcMeans = [];
      for (let c = 0; c < numCh; c++) {
        const data = buf.getChannelData(c);
        let sum = 0;
        for (let i = 0; i < len; i++) sum += data[i];
        const mean = sum / Math.max(1, len);
        dcMeans.push(mean);
        for (let i = 0; i < len; i++) {
          const a = Math.abs(data[i] - mean);
          if (a > peak) peak = a;
        }
      }

      const targetPeak = Math.pow(10, -1 / 20); // -1.0 dBFS
      const gain = peak > 1e-4 ? Math.min(8, targetPeak / peak) : 1;

      for (let c = 0; c < numCh; c++) {
        const src = buf.getChannelData(c);
        const dst = out.getChannelData(c);
        const mean = dcMeans[c];
        for (let i = 0; i < len; i++) {
          let s = (src[i] - mean) * gain;
          // Soft limiter (tanh) khi chạm ngưỡng cao giúp triệt tiêu vỡ tiếng gắt
          if (Math.abs(s) > 0.88) {
            s = Math.sign(s) * (0.88 + 0.11 * Math.tanh((Math.abs(s) - 0.88) / 0.11));
          }
          dst[i] = Math.max(-0.99, Math.min(0.99, s));
        }
      }

      const wavBlob = encodeBufferToWav(out);
      const report = analyzeAudioBuffer(out, wavBlob.size);
      return { wavBlob, report };
    } finally {
      if (ctx.close) ctx.close().catch(() => {});
    }
  }

  async function inspectAudioFile(file) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) {
      return {
        channels: 0, sampleRate: 0, duration: 0, estKbps: 0,
        peakDb: 0, rmsDb: 0, clipped: 0, clipPct: 0,
        leadSilence: 0, trailSilence: 0, lrDiffDb: 0, fakeStereo: false,
        health: 'warn',
        issues: [{ level: 'warn', text: 'Trình duyệt không hỗ trợ phân tích sâu AudioContext.' }]
      };
    }
    const ctx = new AC();
    try {
      const ab = await file.arrayBuffer();
      const buf = await ctx.decodeAudioData(ab);
      return analyzeAudioBuffer(buf, file.size);
    } finally {
      if (ctx.close) ctx.close().catch(() => {});
    }
  }

  function applyVisualToDiscElements(disc) {
    const pairs = [
      { discEl: el('vn-disc-main'), labelEl: el('vn-label-main'), imgEl: el('vn-img-main'), fbEl: el('vn-fb-main'), armEl: el('vn-arm-main'), titleEl: el('vn-title-main'), artistEl: el('vn-artist-main') },
      { discEl: el('vn-disc-focus'), labelEl: el('vn-label-focus'), imgEl: el('vn-img-focus'), fbEl: el('vn-fb-focus'), armEl: el('vn-arm-focus'), titleEl: el('vn-title-focus'), artistEl: el('vn-artist-focus') }
    ];

    const skinClass = disc ? `skin-${disc.skin || 'classic'}` : 'skin-classic';
    const cfg = (disc && disc.coverCfg) ? disc.coverCfg : defaultCoverCfg();

    pairs.forEach(p => {
      if (p.discEl) {
        p.discEl.className = `vn-disc ${skinClass}${state.isPlaying ? ' is-playing' : ''}`;
      }
      if (p.armEl) {
        p.armEl.classList.toggle('is-playing', state.isPlaying);
      }
      if (p.labelEl) {
        p.labelEl.style.width = `${cfg.labelSize}%`;
        p.labelEl.style.height = `${cfg.labelSize}%`;
      }
      if (p.imgEl && p.fbEl) {
        if (disc && disc.coverDataUrl) {
          p.imgEl.src = disc.coverDataUrl;
          p.imgEl.classList.remove('hidden');
          p.imgEl.style.transform = `translate(${cfg.x}%, ${cfg.y}%) scale(${cfg.zoom / 100}) rotate(${cfg.rotate}deg)`;
          p.imgEl.style.filter = `brightness(${cfg.brightness}%) contrast(${cfg.contrast}%)`;
          p.fbEl.classList.add('hidden');
        } else {
          p.imgEl.removeAttribute('src');
          p.imgEl.classList.add('hidden');
          p.fbEl.classList.remove('hidden');
          p.fbEl.textContent = disc ? (disc.title || 'TNT DISC').slice(0, 18) : 'Chưa có đĩa';
        }
      }
      if (p.titleEl) p.titleEl.textContent = disc ? disc.title : 'Chưa có đĩa nhạc nào';
      if (p.artistEl) p.artistEl.textContent = disc ? (disc.artist || 'TNT Vinyl Studio') : 'Hãy tải file nhạc vào khung Tạo Đĩa Mới';
    });

    // Sync Play/Pause buttons
    [el('vn-play-btn'), el('vn-focus-play')].forEach(b => {
      if (b) b.textContent = state.isPlaying ? 'Tạm dừng' : 'Phát đĩa';
    });
  }

  function renderReport(disc) {
    const box = el('vn-report');
    const repairBtn = el('vn-repair-btn');
    if (!box) return;
    if (!disc || !disc.report) {
      box.innerHTML = '<div class="text-xs text-slate-500">Tải file nhạc vào để xem báo cáo kiểm tra lỗi, rè tiếng, Mono/Stereo và dải động.</div>';
      if (repairBtn) repairBtn.disabled = true;
      return;
    }

    const r = disc.report;
    const badgeMap = {
      ok: { cls: 'bg-emerald-50 text-emerald-700 border-emerald-200', text: 'Chất lượng tốt' },
      warn: { cls: 'bg-amber-50 text-amber-700 border-amber-200', text: 'Có điểm lưu ý' },
      error: { cls: 'bg-rose-50 text-rose-700 border-rose-200', text: 'Phát hiện lỗi / rè' }
    };
    const b = badgeMap[r.health] || badgeMap.ok;

    const issueHtml = r.issues.length
      ? r.issues.map(it => {
          const c = it.level === 'error' ? 'text-rose-700' : (it.level === 'warn' ? 'text-amber-700' : 'text-sky-700');
          return `<li class="${c} text-xs leading-relaxed">• ${escHtml(it.text)}</li>`;
        }).join('')
      : '<li class="text-emerald-700 text-xs">• Không phát hiện rè, vỡ tiếng hay lỗi im lặng bất thường.</li>';

    box.innerHTML = `
      <div class="flex flex-wrap items-center justify-between gap-2 mb-2.5">
        <span class="text-xs font-bold text-slate-900 truncate">${escHtml(disc.fileName)} ${disc.repaired ? '(Đã chuẩn hóa)' : ''}</span>
        <span class="px-2.5 py-0.5 rounded-full border text-[11px] font-bold ${b.cls}">${b.text}</span>
      </div>
      <div class="grid grid-cols-2 sm:grid-cols-4 gap-2 text-[11px] mb-2.5">
        <div class="rounded-lg bg-slate-50 border border-slate-200 p-2">
          <div class="text-slate-500">Kênh / Tần số</div>
          <div class="font-bold text-slate-900">${r.channels === 2 ? 'Stereo' : (r.channels === 1 ? 'Mono' : '?')} • ${r.sampleRate ? Math.round(r.sampleRate / 1000) + 'kHz' : '—'}</div>
        </div>
        <div class="rounded-lg bg-slate-50 border border-slate-200 p-2">
          <div class="text-slate-500">Thời lượng / Bitrate</div>
          <div class="font-bold text-slate-900">${fmtTime(r.duration)} • ~${r.estKbps}k</div>
        </div>
        <div class="rounded-lg bg-slate-50 border border-slate-200 p-2">
          <div class="text-slate-500">Peak / RMS</div>
          <div class="font-bold text-slate-900">${r.peakDb.toFixed(1)} / ${r.rmsDb.toFixed(1)} dB</div>
        </div>
        <div class="rounded-lg bg-slate-50 border border-slate-200 p-2">
          <div class="text-slate-500">Mẫu rè (Clip)</div>
          <div class="font-bold ${r.clipped > 10 ? 'text-rose-600' : 'text-slate-900'}">${r.clipped.toLocaleString('vi-VN')} (${r.clipPct.toFixed(2)}%)</div>
        </div>
      </div>
      <ul class="space-y-1">${issueHtml}</ul>
    `;

    if (repairBtn) repairBtn.disabled = false;
  }

  function renderPlaylist() {
    const list = el('vn-playlist');
    const count = el('vn-disc-count');
    if (count) count.textContent = `${state.discs.length} đĩa`;
    if (!list) return;
    if (!state.discs.length) {
      list.innerHTML = '<div class="text-xs text-slate-400 text-center py-4">Chưa có đĩa nào. Tải file nhạc vào để tạo đĩa đầu tiên!</div>';
      return;
    }

    list.innerHTML = state.discs.map(d => {
      const active = d.id === state.activeId;
      return `
        <div class="vn-disc-item ${active ? 'is-active' : ''}" data-disc-id="${d.id}">
          <div class="w-8 h-8 rounded-full bg-slate-900 border border-slate-700 overflow-hidden shrink-0 flex items-center justify-center">
            ${d.coverDataUrl
              ? `<img src="${d.coverDataUrl}" alt="" class="w-full h-full object-cover" />`
              : '<span class="w-2.5 h-2.5 rounded-full bg-slate-400"></span>'}
          </div>
          <div class="min-w-0 flex-1">
            <div class="text-xs font-bold text-slate-900 truncate">${escHtml(d.title)}</div>
            <div class="text-[11px] text-slate-500 truncate">${escHtml(d.artist || 'TNT Disc')} • ${fmtTime(d.report ? d.report.duration : 0)}</div>
          </div>
          <button type="button" data-del-disc="${d.id}" class="px-2 py-1 rounded-lg text-xs text-slate-400 hover:text-rose-600 hover:bg-rose-50" title="Xóa đĩa">×</button>
        </div>
      `;
    }).join('');

    list.querySelectorAll('[data-disc-id]').forEach(row => {
      row.addEventListener('click', (e) => {
        if (e.target.closest('[data-del-disc]')) return;
        selectDisc(row.dataset.discId, false);
      });
    });
    list.querySelectorAll('[data-del-disc]').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        removeDisc(btn.dataset.delDisc);
      });
    });
  }

  function syncEditorInputs(disc) {
    const cfg = (disc && disc.coverCfg) ? disc.coverCfg : defaultCoverCfg();
    const set = (id, v, txtId, suf) => {
      const i = el(id);
      if (i) i.value = v;
      const t = el(txtId);
      if (t) t.textContent = `${v}${suf}`;
    };
    set('vn-zoom', cfg.zoom, 'vn-zoom-val', '%');
    set('vn-offx', cfg.x, 'vn-offx-val', '%');
    set('vn-offy', cfg.y, 'vn-offy-val', '%');
    set('vn-rot', cfg.rotate, 'vn-rot-val', '°');
    set('vn-bright', cfg.brightness, 'vn-bright-val', '%');
    set('vn-contrast', cfg.contrast, 'vn-contrast-val', '%');
    set('vn-labelsize', cfg.labelSize, 'vn-labelsize-val', '%');
    if (el('vn-meta-title')) el('vn-meta-title').value = disc ? disc.title : '';
    if (el('vn-meta-artist')) el('vn-meta-artist').value = disc ? (disc.artist || '') : '';
    if (el('vn-skin')) el('vn-skin').value = disc ? (disc.skin || 'classic') : 'classic';
    if (window.TNTCusSelect && typeof window.TNTCusSelect.syncAll === 'function') {
      window.TNTCusSelect.syncAll();
    }
  }

  function selectDisc(id, autoPlay = false) {
    const disc = state.discs.find(d => d.id === id);
    if (!disc) return;
    state.activeId = id;
    state.audio.src = disc.audioUrl;
    state.audio.playbackRate = Number(el('vn-speed') ? el('vn-speed').value : 1) || 1;
    state.isPlaying = false;
    syncEditorInputs(disc);
    renderReport(disc);
    renderPlaylist();
    applyVisualToDiscElements(disc);
    updateTimeUI();

    if (autoPlay) {
      playCurrent();
    }
  }

  function removeDisc(id) {
    const idx = state.discs.findIndex(d => d.id === id);
    if (idx === -1) return;
    const removed = state.discs[idx];
    URL.revokeObjectURL(removed.audioUrl);
    state.discs.splice(idx, 1);

    if (state.activeId === id) {
      state.audio.pause();
      state.audio.removeAttribute('src');
      state.isPlaying = false;
      if (state.discs.length > 0) {
        selectDisc(state.discs[Math.max(0, idx - 1)].id, false);
      } else {
        state.activeId = null;
        renderReport(null);
        renderPlaylist();
        applyVisualToDiscElements(null);
        updateTimeUI();
      }
    } else {
      renderPlaylist();
    }
  }

  function playCurrent() {
    const disc = getActiveDisc();
    if (!disc) {
      showMsg('Chưa có đĩa nhạc nào. Hãy tải file nhạc vào mục "Tạo Đĩa Mới" trước!', 'warn');
      return;
    }
    if (!state.audio.src) state.audio.src = disc.audioUrl;
    state.audio.play().then(() => {
      state.isPlaying = true;
      applyVisualToDiscElements(disc);
    }).catch((err) => {
      showMsg(`Không thể phát nhạc (${err.message || 'Lỗi'}). Hãy thử bấm Phát đĩa lại.`, 'error');
    });
  }

  function togglePlay() {
    if (state.isPlaying) {
      state.audio.pause();
      state.isPlaying = false;
      applyVisualToDiscElements(getActiveDisc());
    } else {
      playCurrent();
    }
  }

  function stepDisc(dir) {
    if (!state.discs.length) return;
    const idx = state.discs.findIndex(d => d.id === state.activeId);
    const nextIdx = (idx + dir + state.discs.length) % state.discs.length;
    selectDisc(state.discs[nextIdx].id, true);
  }

  function updateTimeUI() {
    const cur = state.audio.currentTime || 0;
    const dur = state.audio.duration || 0;
    const pct = dur > 0 ? Math.min(100, (cur / dur) * 100) : 0;
    [el('vn-seek'), el('vn-focus-seek')].forEach(s => { if (s) s.value = String(pct); });
    [el('vn-time'), el('vn-focus-time')].forEach(t => { if (t) t.textContent = `${fmtTime(cur)} / ${fmtTime(dur)}`; });
  }

  function clearSleepTimer() {
    if (state.sleepTimerId) { clearTimeout(state.sleepTimerId); state.sleepTimerId = null; }
    if (state.sleepTickId) { clearInterval(state.sleepTickId); state.sleepTickId = null; }
    state.sleepEndAt = 0;
    const status = el('vn-sleep-status');
    if (status) status.textContent = '';
  }

  function applySleepTimer(val) {
    clearSleepTimer();
    state.sleepMode = val;
    const status = el('vn-sleep-status');
    if (val === 'off') return;
    if (val === 'end-track') {
      if (status) status.textContent = 'Sẽ dừng khi hết bài hiện tại.';
      return;
    }
    const mins = Number(val);
    if (!mins || mins <= 0) return;
    state.sleepEndAt = Date.now() + mins * 60 * 1000;
    const updateLabel = () => {
      const left = Math.max(0, Math.ceil((state.sleepEndAt - Date.now()) / 1000));
      if (status) status.textContent = `Hẹn giờ tắt còn ${fmtTime(left)}`;
    };
    updateLabel();
    state.sleepTickId = setInterval(updateLabel, 1000);
    state.sleepTimerId = setTimeout(() => {
      state.audio.pause();
      state.isPlaying = false;
      applyVisualToDiscElements(getActiveDisc());
      clearSleepTimer();
      if (el('vn-sleep')) el('vn-sleep').value = 'off';
      if (window.TNTCusSelect) window.TNTCusSelect.syncAll();
      showMsg('Đã tự động dừng đĩa theo hẹn giờ.', 'ok');
    }, mins * 60 * 1000);
  }

  function openFocusMode(open) {
    state.focusOpen = !!open;
    const ov = el('vn-focus-overlay');
    if (ov) ov.classList.toggle('is-open', state.focusOpen);
    document.documentElement.classList.toggle('vn-focus-lock', state.focusOpen);
    document.body.classList.toggle('vn-focus-lock', state.focusOpen);
    applyVisualToDiscElements(getActiveDisc());
  }

  function blobToDataUrl(blob) {
    return new Promise((resolve, reject) => {
      const fr = new FileReader();
      fr.onload = () => resolve(String(fr.result || ''));
      fr.onerror = () => reject(new Error('Không đọc được tệp nhị phân.'));
      fr.readAsDataURL(blob);
    });
  }

  function triggerDownload(blob, filename) {
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    setTimeout(() => {
      a.remove();
      URL.revokeObjectURL(url);
    }, 300);
  }

  function safeFilename(name) {
    return (name || 'tnt-disc').replace(/[\\/:*?"<>|]+/g, '-').replace(/\s+/g, '_').slice(0, 60);
  }

  // Tạo đĩa mới từ file nhạc thường
  async function handleCreateDiscFromAudio(file) {
    if (!file) return;
    const ext = (file.name.split('.').pop() || '').toLowerCase();
    if (ext === 'tntdisc') {
      showMsg('Đây là tệp Đĩa nhạc .tntdisc — hãy kéo vào khung "Mở Đĩa .tntdisc" bên dưới để phát!', 'warn');
      return;
    }
    if (ext === 'html' || ext === 'htm') {
      showMsg('Tệp Đĩa Độc Lập (.html) chạy riêng trên máy của bạn và tách biệt hoàn toàn với trang web này.', 'warn');
      return;
    }
    if (!file.type.startsWith('audio/') && !['mp3', 'wav', 'ogg', 'flac', 'm4a', 'aac', 'webm', 'opus'].includes(ext)) {
      showMsg('Vui lòng chọn đúng tệp âm thanh (MP3, WAV, OGG, FLAC, M4A, AAC, WebM...).', 'error');
      return;
    }

    showMsg(`Đang giải mã và kiểm tra chất lượng "${file.name}" (${fmtBytes(file.size)})...`, 'info');
    let report;
    try {
      report = await inspectAudioFile(file);
    } catch (err) {
      showMsg(`Không thể giải mã sâu tệp âm thanh (${err.message || 'Lỗi định dạng'}), vẫn tạo đĩa để bạn nghe thử.`, 'warn');
      report = {
        channels: 0, sampleRate: 0, duration: 0, estKbps: 0,
        peakDb: 0, rmsDb: 0, clipped: 0, clipPct: 0,
        leadSilence: 0, trailSilence: 0, lrDiffDb: 0, fakeStereo: false,
        health: 'warn', issues: [{ level: 'warn', text: 'Không giải mã được sóng âm chi tiết trên trình duyệt này.' }]
      };
    }

    const id = `disc_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
    const baseTitle = file.name.replace(/\.[^.]+$/, '');
    const disc = {
      id,
      title: baseTitle,
      artist: '',
      audioBlob: file,
      audioUrl: URL.createObjectURL(file),
      mime: file.type || 'audio/mpeg',
      fileName: file.name,
      ext: ext || 'mp3',
      size: file.size,
      report,
      coverDataUrl: '',
      coverCfg: defaultCoverCfg(),
      skin: 'classic',
      repaired: false
    };

    state.discs.push(disc);
    selectDisc(id, false);
    showMsg(`Đã tạo đĩa "${baseTitle}"! Xem kết quả kiểm tra lỗi bên dưới, thêm ảnh bìa nếu thích rồi bấm Phát đĩa.`, report.health === 'error' ? 'warn' : 'ok');
  }

  // Mở đĩa ĐỊNH DẠNG RIÊNG .tntdisc (từ chối file nhạc thường & file .html độc lập!)
  async function handleOpenTntDiscFile(file) {
    if (!file) return;
    const ext = (file.name.split('.').pop() || '').toLowerCase();
    if (ext === 'html' || ext === 'htm') {
      showMsg('Từ chối mở: Đây là Đĩa Độc Lập (.html) chạy riêng trực tiếp trên thiết bị — không dùng để nạp vào trình phát web này.', 'error');
      return;
    }
    if (ext !== 'tntdisc') {
      showMsg(`Không hỗ trợ "${file.name}" ở đây! Ô này CHỈ nhận đúng định dạng Đĩa nhạc riêng (.tntdisc) do TNT OneHub tạo ra. Nếu muốn nghe file nhạc thường, hãy đưa vào khung "Tạo Đĩa Mới" để đóng gói trước.`, 'error');
      return;
    }

    try {
      const txt = await file.text();
      const pkg = JSON.parse(txt);
      if (!pkg || pkg.magic !== DISC_MAGIC || !pkg.audioDataUrl) {
        throw new Error('Sai chữ ký định dạng hoặc tệp bị hỏng.');
      }
      const res = await fetch(pkg.audioDataUrl);
      const blob = await res.blob();
      const id = `disc_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
      const disc = {
        id,
        title: pkg.title || file.name.replace(/\.tntdisc$/i, ''),
        artist: pkg.artist || '',
        audioBlob: blob,
        audioUrl: URL.createObjectURL(blob),
        mime: pkg.mime || blob.type || 'audio/mpeg',
        fileName: pkg.fileName || `${pkg.title || 'tnt-disc'}.audio`,
        ext: pkg.ext || 'mp3',
        size: blob.size,
        report: pkg.report || null,
        coverDataUrl: pkg.coverDataUrl || '',
        coverCfg: Object.assign(defaultCoverCfg(), pkg.coverCfg || {}),
        skin: pkg.skin || 'classic',
        repaired: !!pkg.repaired
      };
      state.discs.push(disc);
      selectDisc(id, true);
      openFocusMode(true);
      showMsg(`Đã mở đĩa .tntdisc "${disc.title}" và bật chế độ Tâm điểm!`, 'ok');
    } catch (err) {
      showMsg(`Không đọc được tệp .tntdisc (${err.message || 'Tệp không hợp lệ'}).`, 'error');
    }
  }

  // Xuất đĩa .tntdisc (chỉ chạy trên TNT OneHub)
  async function exportTntDisc() {
    const disc = getActiveDisc();
    if (!disc) { showMsg('Hãy tạo hoặc chọn một đĩa nhạc trước khi xuất.', 'warn'); return; }
    showMsg('Đang đóng gói Đĩa nhạc .tntdisc (giữ nguyên ảnh bìa & cấu hình)...', 'info');
    try {
      const audioDataUrl = await blobToDataUrl(disc.audioBlob);
      const pkg = {
        magic: DISC_MAGIC,
        app: 'TNT OneHub — TNT Vinyl Studio',
        createdAt: new Date().toISOString(),
        title: disc.title,
        artist: disc.artist,
        fileName: disc.fileName,
        ext: disc.ext,
        mime: disc.mime,
        skin: disc.skin,
        coverCfg: disc.coverCfg,
        coverDataUrl: disc.coverDataUrl,
        report: disc.report,
        repaired: disc.repaired,
        audioDataUrl
      };
      const blob = new Blob([JSON.stringify(pkg)], { type: 'application/octet-stream' });
      triggerDownload(blob, `${safeFilename(disc.title)}.tntdisc`);
      showMsg(`Đã xuất "${safeFilename(disc.title)}.tntdisc". Lưu ý: tệp này CHỈ phát được bên trong trang web TNT OneHub!`, 'ok');
    } catch (err) {
      showMsg(`Lỗi xuất đĩa .tntdisc (${err.message || 'Tràn RAM với tệp quá lớn'}).`, 'error');
    }
  }

  // Xuất Đĩa Độc Lập (.html) — bấm trực tiếp trên máy tính/điện thoại là chạy đĩa xoay & phát nhạc luôn!
  async function exportStandaloneHtmlDisc() {
    const disc = getActiveDisc();
    if (!disc) { showMsg('Hãy tạo hoặc chọn một đĩa nhạc trước khi xuất.', 'warn'); return; }
    showMsg('Đang đóng gói Đĩa Độc Lập (.html tự chạy offline trên máy)...', 'info');
    try {
      const audioDataUrl = await blobToDataUrl(disc.audioBlob);
      const cfg = disc.coverCfg || defaultCoverCfg();
      const titleSafe = escHtml(disc.title);
      const artistSafe = escHtml(disc.artist || 'TNT Vinyl Disc');
      const skinMap = {
        classic: 'radial-gradient(circle at center, #111113 0%, #09090b 65%, #18181b 100%)',
        gold: 'radial-gradient(circle at center, #78350f 0%, #b45309 42%, #f59e0b 75%, #451a03 100%)',
        midnight: 'radial-gradient(circle at center, #0f172a 0%, #1e3a8a 48%, #020617 100%)',
        silver: 'radial-gradient(circle at center, #e4e4e7 0%, #a1a1aa 48%, #3f3f46 100%)',
        wine: 'radial-gradient(circle at center, #4c0519 0%, #9f1239 52%, #1c050d 100%)'
      };
      const discBg = skinMap[disc.skin] || skinMap.classic;
      const imgHtml = disc.coverDataUrl
        ? `<img src="${disc.coverDataUrl}" alt="" style="width:100%;height:100%;object-fit:cover;transform:translate(${cfg.x}%,${cfg.y}%) scale(${cfg.zoom/100}) rotate(${cfg.rotate}deg);filter:brightness(${cfg.brightness}%) contrast(${cfg.contrast}%);" />`
        : `<div style="font-size:12px;font-weight:800;color:#fff;text-align:center;padding:8px;">${titleSafe.slice(0,20)}</div>`;

      const standalone = `<!DOCTYPE html>
<html lang="vi">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width,initial-scale=1" />
<title>${titleSafe} — TNT Vinyl Disc</title>
<style>
*{box-sizing:border-box;margin:0;padding:0}
body{min-height:100vh;background:#000;color:#f4f4f5;font-family:system-ui,-apple-system,sans-serif;display:flex;flex-direction:column;align-items:center;justify-content:center;padding:24px;gap:20px}
.deck{position:relative;width:min(360px,86vw);height:min(360px,86vw);border-radius:28px;background:linear-gradient(145deg,#1f1f23,#0c0c0e);border:1px solid rgba(255,255,255,.1);box-shadow:0 30px 70px rgba(0,0,0,.85);display:flex;align-items:center;justify-content:center}
.disc{position:relative;width:82%;height:82%;border-radius:50%;background:repeating-radial-gradient(circle at center,rgba(255,255,255,.04) 0 1px,transparent 1px 4px),${discBg};display:flex;align-items:center;justify-content:center;box-shadow:0 0 0 4px rgba(0,0,0,.65),0 14px 36px rgba(0,0,0,.7);animation:spin 8s linear infinite;animation-play-state:paused;overflow:hidden}
.disc.play{animation-play-state:running}
.lbl{width:${cfg.labelSize}%;height:${cfg.labelSize}%;border-radius:50%;overflow:hidden;border:3px solid rgba(255,255,255,.22);display:flex;align-items:center;justify-content:center;background:#18181b;z-index:2}
.pin{position:absolute;width:16px;height:16px;border-radius:50%;background:radial-gradient(circle at 35% 35%,#f4f4f5,#52525b);z-index:4;box-shadow:0 0 0 3px rgba(0,0,0,.55)}
.arm{position:absolute;top:24px;right:26px;width:8px;height:145px;transform-origin:50% 8px;transform:rotate(-28deg);transition:transform .5s ease;z-index:5}
.arm.play{transform:rotate(12deg)}
.arm::before{content:"";position:absolute;top:-8px;left:-12px;width:32px;height:32px;border-radius:50%;background:radial-gradient(circle,#d4d4d8,#3f3f46)}
.arm::after{content:"";position:absolute;top:10px;left:1px;width:6px;height:122px;border-radius:99px;background:linear-gradient(90deg,#71717a,#f4f4f5,#52525b)}
@keyframes spin{from{transform:rotate(0)}to{transform:rotate(360deg)}}
.box{width:min(380px,92vw);background:#0f0f11;border:1px solid #262626;border-radius:18px;padding:16px;display:flex;flex-direction:column;gap:12px;text-align:center}
h1{font-size:16px;font-weight:800}.sub{font-size:12px;color:#a1a1aa}
.row{display:flex;align-items:center;justify-content:center;gap:8px;flex-wrap:wrap}
button{padding:9px 16px;border-radius:11px;border:1px solid #27272a;background:#18181b;color:#fff;font-weight:700;font-size:12px;cursor:pointer}
button.pri{background:#4f46e5;border-color:#4f46e5}
input[type=range]{width:100%;accent-color:#6366f1}
.t{font-family:ui-monospace,monospace;font-size:11px;color:#a1a1aa}
.badge{font-size:10px;color:#71717a}
</style>
</head>
<body>
<div class="deck"><div class="disc" id="d"><div class="lbl">${imgHtml}</div><div class="pin"></div></div><div class="arm" id="arm"></div></div>
<div class="box">
  <div><h1>${titleSafe}</h1><div class="sub">${artistSafe}</div></div>
  <input id="seek" type="range" min="0" max="100" value="0" />
  <div class="t" id="tm">00:00 / 00:00</div>
  <div class="row">
    <button id="play" class="pri">Phát đĩa</button>
    <button id="loop">Lặp: Tắt</button>
  </div>
  <div class="badge">TNT Standalone Disc — Tự chạy độc lập offline • Tách biệt với tệp tải lên web</div>
</div>
<audio id="a" preload="auto" src="${audioDataUrl}"></audio>
<script>
const a=document.getElementById('a'),d=document.getElementById('d'),arm=document.getElementById('arm'),
p=document.getElementById('play'),lp=document.getElementById('loop'),s=document.getElementById('seek'),tm=document.getElementById('tm');
function f(x){x=Math.max(0,Math.floor(x||0));return String(Math.floor(x/60)).padStart(2,'0')+':'+String(x%60).padStart(2,'0')}
function sync(on){d.classList.toggle('play',on);arm.classList.toggle('play',on);p.textContent=on?'Tạm dừng':'Phát đĩa'}
p.onclick=()=>{if(a.paused){a.play().then(()=>sync(true)).catch(()=>{})}else{a.pause();sync(false)}};
lp.onclick=()=>{a.loop=!a.loop;lp.textContent='Lặp: '+(a.loop?'Bật':'Tắt')};
a.ontimeupdate=()=>{if(a.duration)s.value=(a.currentTime/a.duration)*100;tm.textContent=f(a.currentTime)+' / '+f(a.duration)};
a.onended=()=>{if(!a.loop)sync(false)};
s.oninput=()=>{if(a.duration)a.currentTime=(s.value/100)*a.duration};
<\/script>
</body>
</html>`;

      const blob = new Blob([standalone], { type: 'text/html;charset=utf-8' });
      triggerDownload(blob, `${safeFilename(disc.title)}_TNT_Disc.html`);
      showMsg(`Đã xuất "${safeFilename(disc.title)}_TNT_Disc.html". Bấm mở trực tiếp trên máy tính/điện thoại là chạy đĩa xoay & phát nhạc luôn (tách biệt với ô tải nhạc trên web).`, 'ok');
    } catch (err) {
      showMsg(`Lỗi xuất đĩa độc lập (${err.message || 'Tệp âm thanh quá lớn so với RAM'}).`, 'error');
    }
  }

  // Gắn sự kiện
  const audioInput = el('vn-audio-input');
  const audioZone = el('vn-create-zone');
  if (audioZone && audioInput) {
    audioZone.addEventListener('click', () => audioInput.click());
    audioInput.addEventListener('change', (e) => {
      const files = Array.from(e.target.files || []);
      files.forEach(handleCreateDiscFromAudio);
      audioInput.value = '';
    });
    ['dragenter', 'dragover'].forEach(ev => audioZone.addEventListener(ev, (e) => {
      e.preventDefault(); audioZone.classList.add('is-drag');
    }));
    ['dragleave', 'drop'].forEach(ev => audioZone.addEventListener(ev, (e) => {
      e.preventDefault(); audioZone.classList.remove('is-drag');
    }));
    audioZone.addEventListener('drop', (e) => {
      const files = Array.from(e.dataTransfer.files || []);
      files.forEach(handleCreateDiscFromAudio);
    });
  }

  const discInput = el('vn-disc-input');
  const discZone = el('vn-open-disc-zone');
  if (discZone && discInput) {
    discZone.addEventListener('click', () => discInput.click());
    discInput.addEventListener('change', (e) => {
      const f = e.target.files && e.target.files[0];
      if (f) handleOpenTntDiscFile(f);
      discInput.value = '';
    });
    ['dragenter', 'dragover'].forEach(ev => discZone.addEventListener(ev, (e) => {
      e.preventDefault(); discZone.classList.add('is-drag');
    }));
    ['dragleave', 'drop'].forEach(ev => discZone.addEventListener(ev, (e) => {
      e.preventDefault(); discZone.classList.remove('is-drag');
    }));
    discZone.addEventListener('drop', (e) => {
      const f = e.dataTransfer.files && e.dataTransfer.files[0];
      if (f) handleOpenTntDiscFile(f);
    });
  }

  // Tải ảnh bìa (không đặt giới hạn khắt khe — nhận PNG/JPG/WebP/GIF/BMP)
  const coverInput = el('vn-cover-input');
  if (coverInput) {
    coverInput.addEventListener('change', async (e) => {
      const f = e.target.files && e.target.files[0];
      if (!f) return;
      const disc = getActiveDisc();
      if (!disc) {
        showMsg('Hãy tải file nhạc tạo đĩa trước khi gắn ảnh bìa.', 'warn');
        coverInput.value = '';
        return;
      }
      try {
        const dataUrl = await blobToDataUrl(f);
        disc.coverDataUrl = dataUrl;
        applyVisualToDiscElements(disc);
        renderPlaylist();
        showMsg('Đã gắn ảnh bìa! Kéo các thanh trượt bên dưới để canh đẹp trên mặt đĩa.', 'ok');
      } catch (err) {
        showMsg('Không đọc được tệp ảnh này.', 'error');
      }
      coverInput.value = '';
    });
  }

  // Thanh trượt chỉnh ảnh bìa
  const bindSlider = (id, key, txtId, suf) => {
    const inp = el(id);
    if (!inp) return;
    inp.addEventListener('input', () => {
      const disc = getActiveDisc();
      const val = Number(inp.value);
      const t = el(txtId);
      if (t) t.textContent = `${val}${suf}`;
      if (!disc) return;
      disc.coverCfg = disc.coverCfg || defaultCoverCfg();
      disc.coverCfg[key] = val;
      applyVisualToDiscElements(disc);
    });
  };
  bindSlider('vn-zoom', 'zoom', 'vn-zoom-val', '%');
  bindSlider('vn-offx', 'x', 'vn-offx-val', '%');
  bindSlider('vn-offy', 'y', 'vn-offy-val', '%');
  bindSlider('vn-rot', 'rotate', 'vn-rot-val', '°');
  bindSlider('vn-bright', 'brightness', 'vn-bright-val', '%');
  bindSlider('vn-contrast', 'contrast', 'vn-contrast-val', '%');
  bindSlider('vn-labelsize', 'labelSize', 'vn-labelsize-val', '%');

  if (el('vn-reset-cover')) {
    el('vn-reset-cover').addEventListener('click', () => {
      const disc = getActiveDisc();
      if (!disc) return;
      disc.coverCfg = defaultCoverCfg();
      syncEditorInputs(disc);
      applyVisualToDiscElements(disc);
    });
  }

  if (el('vn-skin')) {
    el('vn-skin').addEventListener('change', (e) => {
      const disc = getActiveDisc();
      if (!disc) return;
      disc.skin = e.target.value;
      applyVisualToDiscElements(disc);
    });
  }
  if (el('vn-meta-title')) {
    el('vn-meta-title').addEventListener('input', (e) => {
      const disc = getActiveDisc();
      if (!disc) return;
      disc.title = e.target.value || 'Đĩa chưa đặt tên';
      applyVisualToDiscElements(disc);
      renderPlaylist();
    });
  }
  if (el('vn-meta-artist')) {
    el('vn-meta-artist').addEventListener('input', (e) => {
      const disc = getActiveDisc();
      if (!disc) return;
      disc.artist = e.target.value;
      applyVisualToDiscElements(disc);
      renderPlaylist();
    });
  }

  // Sửa nhạc tùy chọn (chuẩn hóa & chống rè)
  if (el('vn-repair-btn')) {
    el('vn-repair-btn').addEventListener('click', async () => {
      const disc = getActiveDisc();
      if (!disc) return;
      showMsg('Đang chuẩn hóa âm lượng & giảm đỉnh chống rè (Soft Limiter) trên RAM...', 'info');
      try {
        const res = await repairAudioBlob(disc.audioBlob);
        URL.revokeObjectURL(disc.audioUrl);
        disc.audioBlob = res.wavBlob;
        disc.audioUrl = URL.createObjectURL(res.wavBlob);
        disc.mime = 'audio/wav';
        disc.ext = 'wav';
        disc.report = res.report;
        disc.repaired = true;
        state.audio.src = disc.audioUrl;
        state.isPlaying = false;
        renderReport(disc);
        applyVisualToDiscElements(disc);
        showMsg('Đã chuẩn hóa xong! Đỉnh âm đã đưa về mức an toàn -1 dBFS, hết vỡ tiếng gắt.', 'ok');
      } catch (err) {
        showMsg(`Không thể sửa tệp này (${err.message || 'Lỗi'}).`, 'error');
      }
    });
  }

  // Điều khiển phát / tua / lặp / tốc độ / hẹn giờ / tâm điểm
  [el('vn-play-btn'), el('vn-focus-play')].forEach(b => b && b.addEventListener('click', togglePlay));
  [el('vn-prev-btn'), el('vn-focus-prev')].forEach(b => b && b.addEventListener('click', () => stepDisc(-1)));
  [el('vn-next-btn'), el('vn-focus-next')].forEach(b => b && b.addEventListener('click', () => stepDisc(1)));

  const updateRepeatUI = () => {
    const map = { off: 'Lặp: Tắt', one: 'Lặp: 1 đĩa', all: 'Lặp: Tất cả' };
    [el('vn-repeat-btn'), el('vn-focus-repeat')].forEach(b => {
      if (b) b.textContent = map[state.repeatMode];
    });
  };
  [el('vn-repeat-btn'), el('vn-focus-repeat')].forEach(b => {
    if (b) b.addEventListener('click', () => {
      const order = ['off', 'one', 'all'];
      state.repeatMode = order[(order.indexOf(state.repeatMode) + 1) % order.length];
      updateRepeatUI();
    });
  });

  if (el('vn-speed')) {
    el('vn-speed').addEventListener('change', (e) => {
      state.audio.playbackRate = Number(e.target.value) || 1;
    });
  }
  if (el('vn-sleep')) {
    el('vn-sleep').addEventListener('change', (e) => applySleepTimer(e.target.value));
  }

  [el('vn-seek'), el('vn-focus-seek')].forEach(s => {
    if (s) s.addEventListener('input', () => {
      if (state.audio.duration) {
        state.audio.currentTime = (Number(s.value) / 100) * state.audio.duration;
      }
    });
  });

  if (el('vn-focus-open')) el('vn-focus-open').addEventListener('click', () => openFocusMode(true));
  if (el('vn-focus-close')) el('vn-focus-close').addEventListener('click', () => openFocusMode(false));
  const focusOv = el('vn-focus-overlay');
  if (focusOv) {
    focusOv.addEventListener('click', (e) => {
      if (e.target === focusOv) openFocusMode(false);
    });
  }

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && state.focusOpen) openFocusMode(false);
  });

  if (el('vn-export-disc')) el('vn-export-disc').addEventListener('click', exportTntDisc);
  if (el('vn-export-html')) el('vn-export-html').addEventListener('click', exportStandaloneHtmlDisc);

  state.audio.addEventListener('timeupdate', updateTimeUI);
  state.audio.addEventListener('loadedmetadata', updateTimeUI);
  state.audio.addEventListener('ended', () => {
    if (state.sleepMode === 'end-track') {
      state.isPlaying = false;
      clearSleepTimer();
      if (el('vn-sleep')) el('vn-sleep').value = 'off';
      if (window.TNTCusSelect) window.TNTCusSelect.syncAll();
      applyVisualToDiscElements(getActiveDisc());
      showMsg('Đã dừng sau khi phát hết bài theo hẹn giờ.', 'ok');
      return;
    }
    if (state.repeatMode === 'one') {
      state.audio.currentTime = 0;
      playCurrent();
    } else if (state.repeatMode === 'all' && state.discs.length > 0) {
      stepDisc(1);
    } else {
      state.isPlaying = false;
      applyVisualToDiscElements(getActiveDisc());
    }
  });

  applyVisualToDiscElements(null);
  renderReport(null);
  renderPlaylist();
};
