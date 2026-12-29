/**
 * TNT OneHub — Trình Xem Video Độ Nét Cao (Unsharp Mask + Chẩn đoán nguồn + Hỗ trợ người xem)
 * Nguồn phát: (1) Tải tệp từ máy (RAM only) hoặc (2) Dán URL video trực tiếp / YouTube / Vimeo.
 */
window.initVideoPlayer = function () {
  const fileInput = document.getElementById('vp-file');
  const urlInput = document.getElementById('vp-url');
  const loadUrlBtn = document.getElementById('vp-load-url');
  const clearBtn = document.getElementById('vp-clear');
  const alertEl = document.getElementById('vp-alert');

  const video = document.getElementById('vp-video');
  const iframe = document.getElementById('vp-iframe');
  const emptyMsg = document.getElementById('vp-empty');
  const compareTag = document.getElementById('vp-compare-tag');
  const unsharpMix = document.getElementById('vp-unsharp-mix');

  const sharpenEl = document.getElementById('vp-sharpen');
  const brightEl = document.getElementById('vp-brightness');
  const contrastEl = document.getElementById('vp-contrast');
  const satEl = document.getElementById('vp-saturation');
  const warmthEl = document.getElementById('vp-warmth');
  const zoomEl = document.getElementById('vp-zoom');
  const speedEl = document.getElementById('vp-speed');
  const compareBtn = document.getElementById('vp-compare-btn');
  const fitBtn = document.getElementById('vp-fit');
  const pipBtn = document.getElementById('vp-pip');
  const fsBtn = document.getElementById('vp-fullscreen');
  const snapBtn = document.getElementById('vp-snapshot');
  const back10Btn = document.getElementById('vp-back10');
  const fwd10Btn = document.getElementById('vp-fwd10');
  const resetFilterBtn = document.getElementById('vp-reset-filters');

  const resBadge = document.getElementById('vp-res-badge');
  const dropBadge = document.getElementById('vp-drop-badge');
  const bufBar = document.getElementById('vp-buf-bar');
  const bufText = document.getElementById('vp-buf-text');
  const netBadge = document.getElementById('vp-net-badge');
  const netBars = document.getElementById('vp-net-bars');
  const openSpeedBtn = document.getElementById('vp-open-speed');

  if (!video || !fileInput) return;

  let localUrl = null;
  let coverMode = false;
  let showingOriginal = false;
  let activePreset = 'original';

  const PRESETS = {
    original: { sh: 0, b: 100, c: 100, s: 100, w: 0, z: 100 },
    crisp:    { sh: 45, b: 103, c: 112, s: 108, w: 0, z: 100 },
    bright:   { sh: 25, b: 122, c: 108, s: 105, w: 0, z: 100 },
    cinema:   { sh: 30, b: 96,  c: 118, s: 114, w: 8, z: 100 },
    soft:     { sh: 0,  b: 90,  c: 96,  s: 92,  w: 22, z: 100 }
  };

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
      tone === 'sky' ? 'bg-sky-50 border-sky-200 text-sky-800' :
      'bg-slate-50 border-slate-200 text-slate-700'
    );
  }

  function highlightPreset(name) {
    activePreset = name;
    document.querySelectorAll('.vp-preset-btn').forEach(btn => {
      const isAct = btn.dataset.vpPreset === name;
      btn.classList.toggle('bg-slate-900', isAct);
      btn.classList.toggle('text-white', isAct);
      btn.classList.toggle('bg-slate-100', !isAct);
      btn.classList.toggle('text-slate-700', !isAct);
      btn.classList.toggle('hover:bg-slate-200', !isAct);
    });
  }

  function applyFilters() {
    const sh = sharpenEl ? Number(sharpenEl.value) : 0;
    const b = brightEl ? Number(brightEl.value) : 100;
    const c = contrastEl ? Number(contrastEl.value) : 100;
    const s = satEl ? Number(satEl.value) : 100;
    const w = warmthEl ? Number(warmthEl.value) : 0;
    const z = zoomEl ? Number(zoomEl.value) : 100;

    // SVG Unsharp Mask: k3 kiểm soát độ mạnh cộng cạnh sắc (0 -> 1.4, tự nhiên, không bệt trắng)
    if (unsharpMix) {
      const strength = showingOriginal ? 0 : (sh / 100) * 1.4;
      unsharpMix.setAttribute('k3', strength.toFixed(3));
    }

    if (showingOriginal) {
      video.style.filter = 'none';
    } else {
      const parts = [
        `brightness(${b}%)`,
        `contrast(${c}%)`,
        `saturate(${s}%)`
      ];
      if (w > 0) parts.push(`sepia(${w}%)`);
      if (sh > 0) parts.push('url(#vp-sharpen-svg)');
      video.style.filter = parts.join(' ');
    }

    video.style.transform = z > 100 ? `scale(${(z / 100).toFixed(2)})` : 'none';
    if (speedEl) video.playbackRate = Number(speedEl.value) || 1;

    if (compareTag) compareTag.classList.toggle('hidden', !showingOriginal || video.classList.contains('hidden'));
    if (compareBtn) {
      compareBtn.classList.toggle('bg-amber-500', showingOriginal);
      compareBtn.classList.toggle('text-white', showingOriginal);
      compareBtn.classList.toggle('bg-slate-100', !showingOriginal);
      compareBtn.classList.toggle('text-slate-700', !showingOriginal);
      compareBtn.textContent = showingOriginal ? 'Đang xem gốc' : 'So sánh gốc';
    }

    const setLbl = (id, val) => { const el = document.getElementById(id); if (el) el.textContent = val; };
    setLbl('vp-sharpen-val', sh + '%');
    setLbl('vp-brightness-val', b + '%');
    setLbl('vp-contrast-val', c + '%');
    setLbl('vp-saturation-val', s + '%');
    setLbl('vp-warmth-val', w + '%');
    setLbl('vp-zoom-val', (z / 100).toFixed(2).replace(/\.?0+$/, '') + '×');
  }

  function updateNetworkIndicator() {
    const online = navigator.onLine;
    const conn = navigator.connection || navigator.mozConnection || navigator.webkitConnection;
    let bars = online ? 3 : 0;
    let label = online ? 'Online' : 'Offline';

    if (online && conn) {
      const dl = Number(conn.downlink);
      const rtt = Number(conn.rtt);
      const type = conn.effectiveType ? String(conn.effectiveType).toUpperCase() : '';
      if (Number.isFinite(dl)) {
        if (dl >= 10) bars = 4;
        else if (dl >= 3) bars = 3;
        else if (dl >= 1) bars = 2;
        else bars = 1;
      }
      const bits = [type, Number.isFinite(dl) ? `${dl} Mbps` : '', Number.isFinite(rtt) ? `${rtt} ms` : ''].filter(Boolean);
      if (bits.length) label = bits.join(' • ');
    }

    if (netBadge) netBadge.textContent = label;
    if (netBars) {
      netBars.querySelectorAll('span').forEach((n, idx) => {
        const active = idx < bars;
        n.className = 'inline-block w-1.5 rounded-sm transition ' + (
          !online ? 'bg-rose-400' :
          active ? (bars >= 3 ? 'bg-emerald-500' : 'bg-amber-500') :
          'bg-slate-300'
        );
      });
    }
  }

  function updateQualityStats() {
    if (dropBadge && typeof video.getVideoPlaybackQuality === 'function' && !video.classList.contains('hidden')) {
      const q = video.getVideoPlaybackQuality();
      dropBadge.classList.remove('hidden');
      dropBadge.textContent = `Drop: ${q.droppedVideoFrames}/${q.totalVideoFrames}`;
      dropBadge.className = 'text-[11px] font-semibold px-2 py-0.5 rounded-full ' + (
        q.droppedVideoFrames > 15 ? 'bg-rose-100 text-rose-700' :
        q.droppedVideoFrames > 0 ? 'bg-amber-100 text-amber-800' :
        'bg-emerald-50 text-emerald-700'
      );
    }
  }

  function updateBufferStatus() {
    if (!bufBar || !bufText || !video.duration || !Number.isFinite(video.duration)) return;
    let endBuf = 0;
    for (let i = 0; i < video.buffered.length; i++) {
      if (video.buffered.start(i) <= video.currentTime && video.buffered.end(i) >= video.currentTime) {
        endBuf = video.buffered.end(i);
        break;
      }
      if (video.buffered.end(i) > endBuf) endBuf = video.buffered.end(i);
    }
    const pct = Math.max(0, Math.min(100, (endBuf / video.duration) * 100));
    const ahead = Math.max(0, endBuf - video.currentTime);
    bufBar.style.width = `${pct.toFixed(1)}%`;
    bufText.textContent = `Bộ đệm: ${pct.toFixed(0)}% (+${ahead.toFixed(1)}s)`;
    updateQualityStats();
  }

  function showDirectVideo(src, isLocal) {
    showingOriginal = false;
    if (iframe) { iframe.classList.add('hidden'); iframe.src = ''; }
    if (emptyMsg) emptyMsg.classList.add('hidden');
    video.classList.remove('hidden');
    video.src = src;
    applyFilters();
    setAlert(
      isLocal
        ? 'Đang phát video cục bộ từ RAM. Thử bấm "Siêu nét HD" rồi nhấn "So sánh gốc" (phím C) để kiểm chứng độ nét thực tế.'
        : 'Đang phát đường dẫn trực tiếp. Lưu ý: nếu máy chủ nguồn không cấp CORS, trình duyệt có thể chặn chụp PNG hoặc lọc nét.',
      isLocal ? 'slate' : 'sky'
    );
  }

  function showEmbedIframe(embedUrl, label) {
    showingOriginal = false;
    video.pause();
    video.removeAttribute('src');
    video.classList.add('hidden');
    if (emptyMsg) emptyMsg.classList.add('hidden');
    if (compareTag) compareTag.classList.add('hidden');
    if (dropBadge) dropBadge.classList.add('hidden');
    if (iframe) {
      iframe.src = embedUrl;
      iframe.classList.remove('hidden');
    }
    if (resBadge) resBadge.textContent = label;
    if (bufText) bufText.textContent = 'Phát qua trình nhúng';
    if (bufBar) bufBar.style.width = '100%';
    setAlert(
      'Link YouTube/Vimeo được phát qua khung nhúng bảo mật nên trình duyệt chặn bộ lọc JS bên ngoài. Để xem sắc nét nhất, hãy bấm biểu tượng bánh răng ⚙ ngay trong trình phát video và chọn 1080p / 4K.',
      'amber'
    );
  }

  function parseEmbed(rawUrl) {
    try {
      const u = new URL(rawUrl);
      if (u.protocol !== 'https:' && u.protocol !== 'http:') return null;
      const host = u.hostname.replace(/^www\./, '').toLowerCase();
      if (host === 'youtube.com' || host === 'm.youtube.com') {
        const v = u.searchParams.get('v');
        if (v && /^[a-zA-Z0-9_-]{6,15}$/.test(v)) return { url: `https://www.youtube-nocookie.com/embed/${v}?rel=0`, label: 'YouTube Embed' };
        const m = u.pathname.match(/^\/(embed|shorts)\/([a-zA-Z0-9_-]{6,15})/);
        if (m) return { url: `https://www.youtube-nocookie.com/embed/${m[2]}?rel=0`, label: 'YouTube Embed' };
      }
      if (host === 'youtu.be') {
        const id = u.pathname.slice(1).split('/')[0];
        if (id && /^[a-zA-Z0-9_-]{6,15}$/.test(id)) return { url: `https://www.youtube-nocookie.com/embed/${id}?rel=0`, label: 'YouTube Embed' };
      }
      if (host === 'vimeo.com') {
        const id = u.pathname.split('/').filter(Boolean)[0];
        if (id && /^\d+$/.test(id)) return { url: `https://player.vimeo.com/video/${id}`, label: 'Vimeo Embed' };
      }
    } catch (_) {}
    return null;
  }

  // Bộ lọc Unsharp Mask thực trên Canvas khi bấm "Chụp PNG" để ảnh xuất ra sắc đúng như đang xem
  function applyCanvasSharpen(ctx, w, h, amount) {
    if (amount <= 0) return;
    const img = ctx.getImageData(0, 0, w, h);
    const src = img.data;
    const out = new Uint8ClampedArray(src);
    const k = (amount / 100) * 0.65;
    for (let y = 1; y < h - 1; y++) {
      const row = y * w;
      for (let x = 1; x < w - 1; x++) {
        const i = (row + x) * 4;
        const up = i - w * 4;
        const dn = i + w * 4;
        const lf = i - 4;
        const rt = i + 4;
        for (let c = 0; c < 3; c++) {
          const avg = (src[up + c] + src[dn + c] + src[lf + c] + src[rt + c]) * 0.25;
          out[i + c] = src[i + c] + (src[i + c] - avg) * k * 4;
        }
      }
    }
    img.data.set(out);
    ctx.putImageData(img, 0, 0);
  }

  fileInput.addEventListener('change', () => {
    const f = fileInput.files && fileInput.files[0];
    if (!f) return;
    if (localUrl) URL.revokeObjectURL(localUrl);
    localUrl = URL.createObjectURL(f);
    showDirectVideo(localUrl, true);
  });

  if (loadUrlBtn) {
    loadUrlBtn.addEventListener('click', () => {
      const raw = (urlInput ? urlInput.value : '').trim();
      if (!raw) {
        setAlert('Vui lòng dán đường dẫn video (.mp4, .webm, YouTube hoặc Vimeo).', 'amber');
        return;
      }
      let parsed;
      try { parsed = new URL(raw); } catch (_) {
        setAlert('Đường dẫn không hợp lệ. Hãy kiểm tra lại định dạng https://...', 'rose');
        return;
      }
      if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') {
        setAlert('Chỉ hỗ trợ giao thức https:// hoặc http:// vì lý do an toàn.', 'rose');
        return;
      }
      const embed = parseEmbed(raw);
      if (embed) showEmbedIframe(embed.url, embed.label);
      else showDirectVideo(parsed.href, false);
    });
  }

  if (clearBtn) {
    clearBtn.addEventListener('click', () => {
      showingOriginal = false;
      video.pause();
      video.removeAttribute('src');
      video.classList.add('hidden');
      if (iframe) { iframe.src = ''; iframe.classList.add('hidden'); }
      if (emptyMsg) emptyMsg.classList.remove('hidden');
      if (compareTag) compareTag.classList.add('hidden');
      if (dropBadge) dropBadge.classList.add('hidden');
      if (localUrl) { URL.revokeObjectURL(localUrl); localUrl = null; }
      if (resBadge) resBadge.textContent = 'Chưa có video';
      if (bufBar) bufBar.style.width = '0%';
      if (bufText) bufText.textContent = 'Bộ đệm: 0%';
      setAlert('');
    });
  }

  video.addEventListener('loadedmetadata', () => {
    const w = video.videoWidth;
    const h = video.videoHeight;
    let tier = 'SD';
    if (w >= 3840 || h >= 2160) tier = '4K UHD';
    else if (w >= 2560 || h >= 1440) tier = '2K QHD';
    else if (w >= 1920 || h >= 1080) tier = 'Full HD 1080p';
    else if (w >= 1280 || h >= 720) tier = 'HD 720p';
    if (resBadge) resBadge.textContent = `${w}×${h} (${tier})`;
    if (h < 720 && w < 1280) {
      setAlert(
        `Video nguồn có độ phân giải thấp (${w}×${h} — ${tier}). Bộ lọc tách nét giúp cạnh chữ và vật thể rõ hơn nhưng trình duyệt không thể tự tạo thêm điểm ảnh bị thiếu trong tệp gốc.`,
        'amber'
      );
    }
    updateBufferStatus();
  });

  video.addEventListener('progress', updateBufferStatus);
  video.addEventListener('timeupdate', updateBufferStatus);
  video.addEventListener('error', () => {
    setAlert('Không phát được video từ nguồn này. Có thể định dạng/codec không được trình duyệt hỗ trợ, đường dẫn hết hạn, hoặc bị CORS chặn.', 'rose');
  });

  [sharpenEl, brightEl, contrastEl, satEl, warmthEl, zoomEl, speedEl].forEach(el => {
    if (!el) return;
    const onChange = () => {
      showingOriginal = false;
      if (el !== speedEl && el !== zoomEl) highlightPreset('');
      applyFilters();
    };
    el.addEventListener('input', onChange);
    el.addEventListener('change', onChange);
  });

  document.querySelectorAll('[data-vp-preset]').forEach(btn => {
    btn.addEventListener('click', () => {
      const name = btn.dataset.vpPreset;
      const p = PRESETS[name];
      if (!p) return;
      showingOriginal = false;
      if (sharpenEl) sharpenEl.value = String(p.sh);
      if (brightEl) brightEl.value = String(p.b);
      if (contrastEl) contrastEl.value = String(p.c);
      if (satEl) satEl.value = String(p.s);
      if (warmthEl) warmthEl.value = String(p.w);
      if (zoomEl) zoomEl.value = String(p.z);
      highlightPreset(name);
      applyFilters();
    });
  });

  if (compareBtn) {
    compareBtn.addEventListener('click', () => {
      showingOriginal = !showingOriginal;
      applyFilters();
    });
  }

  if (resetFilterBtn) {
    resetFilterBtn.addEventListener('click', () => {
      showingOriginal = false;
      if (sharpenEl) sharpenEl.value = '0';
      if (brightEl) brightEl.value = '100';
      if (contrastEl) contrastEl.value = '100';
      if (satEl) satEl.value = '100';
      if (warmthEl) warmthEl.value = '0';
      if (zoomEl) zoomEl.value = '100';
      if (speedEl) speedEl.value = '1';
      highlightPreset('original');
      applyFilters();
    });
  }

  if (fitBtn) {
    fitBtn.addEventListener('click', () => {
      coverMode = !coverMode;
      video.classList.toggle('object-cover', coverMode);
      video.classList.toggle('object-contain', !coverMode);
      fitBtn.textContent = coverMode ? 'Khung: Phủ kín' : 'Khung: Vừa vặn';
    });
  }

  if (back10Btn) back10Btn.addEventListener('click', () => { video.currentTime = Math.max(0, (video.currentTime || 0) - 10); });
  if (fwd10Btn) fwd10Btn.addEventListener('click', () => { video.currentTime = Math.min(video.duration || Infinity, (video.currentTime || 0) + 10); });

  if (pipBtn) {
    pipBtn.addEventListener('click', async () => {
      if (!document.pictureInPictureEnabled || video.classList.contains('hidden')) return;
      try {
        if (document.pictureInPictureElement) await document.exitPictureInPicture();
        else await video.requestPictureInPicture();
      } catch (_) {}
    });
  }

  if (fsBtn) {
    fsBtn.addEventListener('click', () => {
      const stage = document.getElementById('vp-stage');
      if (!stage) return;
      if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
      else if (stage.requestFullscreen) stage.requestFullscreen().catch(() => {});
    });
  }

  if (snapBtn) {
    snapBtn.addEventListener('click', () => {
      if (!video.videoWidth || !video.videoHeight || video.classList.contains('hidden')) return;
      try {
        const canvas = document.createElement('canvas');
        canvas.width = video.videoWidth;
        canvas.height = video.videoHeight;
        const ctx = canvas.getContext('2d');
        const b = brightEl ? Number(brightEl.value) : 100;
        const c = contrastEl ? Number(contrastEl.value) : 100;
        const s = satEl ? Number(satEl.value) : 100;
        const w = warmthEl ? Number(warmthEl.value) : 0;
        const sh = sharpenEl ? Number(sharpenEl.value) : 0;
        ctx.filter = `brightness(${b}%) contrast(${c}%) saturate(${s}%)` + (w > 0 ? ` sepia(${w}%)` : '');
        ctx.drawImage(video, 0, 0);
        ctx.filter = 'none';
        if (!showingOriginal && sh > 0 && canvas.width * canvas.height <= 4096 * 2160) {
          applyCanvasSharpen(ctx, canvas.width, canvas.height, sh);
        }
        const a = document.createElement('a');
        a.href = canvas.toDataURL('image/png');
        a.download = `tnt-hd-frame-${Date.now()}.png`;
        a.click();
      } catch (_) {
        setAlert('Không chụp được ảnh từ đường dẫn ngoài do trình duyệt chặn CORS.', 'amber');
      }
    });
  }

  if (openSpeedBtn) {
    openSpeedBtn.addEventListener('click', () => {
      const navBtn = document.querySelector('.nav-item[data-tool="speed-test"]');
      if (navBtn) navBtn.click();
    });
  }

  // Phím tắt tiện lợi khi đang mở tab Xem Video Độ Nét Cao
  document.addEventListener('keydown', (e) => {
    const panel = document.getElementById('panel-video-player');
    if (!panel || !panel.classList.contains('active') || video.classList.contains('hidden')) return;
    const tag = (e.target && e.target.tagName) || '';
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
    const k = e.key.toLowerCase();
    if (k === ' ') {
      e.preventDefault();
      if (video.paused) video.play().catch(() => {}); else video.pause();
    } else if (k === 'arrowleft') {
      e.preventDefault();
      video.currentTime = Math.max(0, (video.currentTime || 0) - 5);
    } else if (k === 'arrowright') {
      e.preventDefault();
      video.currentTime = Math.min(video.duration || Infinity, (video.currentTime || 0) + 5);
    } else if (k === 'c') {
      showingOriginal = !showingOriginal;
      applyFilters();
    } else if (k === 'm') {
      video.muted = !video.muted;
    } else if (k === 'f') {
      if (fsBtn) fsBtn.click();
    } else if (k === 'p') {
      if (pipBtn) pipBtn.click();
    }
  });

  window.addEventListener('online', updateNetworkIndicator);
  window.addEventListener('offline', updateNetworkIndicator);
  updateNetworkIndicator();
  highlightPreset('original');
  applyFilters();
};
