/**
 * TNT OneHub — Âm thanh Tập trung Ngoại tuyến (Web Audio API)
 * Tự tổng hợp 100% trên máy: Tiếng mưa, Ồn trắng, Ồn nâu ấm, Sóng biển, Gió rừng.
 * Không tải tệp MP3, không tốn mạng, có hẹn giờ tắt.
 */
window.initFocusAudio = function () {
  const stopAllBtn = document.getElementById('fa-stop-all');
  const masterVolEl = document.getElementById('fa-master-vol');
  const masterValEl = document.getElementById('fa-master-val');
  const timerSel = document.getElementById('fa-timer');
  const timerBadge = document.getElementById('fa-timer-badge');

  if (!stopAllBtn || !masterVolEl) return;

  let ctx = null;
  let masterGain = null;
  const active = new Map();
  let timerId = null;
  let timerLeft = 0;

  function ensureCtx() {
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      ctx = new AC();
      masterGain = ctx.createGain();
      masterGain.gain.value = Number(masterVolEl.value) / 100;
      masterGain.connect(ctx.destination);
    }
    if (ctx.state === 'suspended') ctx.resume().catch(() => {});
    return ctx;
  }

  function createNoiseBuffer(audioCtx, type) {
    const len = audioCtx.sampleRate * 3;
    const buf = audioCtx.createBuffer(1, len, audioCtx.sampleRate);
    const out = buf.getChannelData(0);
    if (type === 'brown') {
      let last = 0;
      for (let i = 0; i < len; i++) {
        const white = Math.random() * 2 - 1;
        out[i] = (last + 0.02 * white) / 1.02;
        last = out[i];
        out[i] *= 3.2;
      }
    } else if (type === 'pink') {
      let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0;
      for (let i = 0; i < len; i++) {
        const w = Math.random() * 2 - 1;
        b0 = 0.99886 * b0 + w * 0.0555179;
        b1 = 0.99332 * b1 + w * 0.0750759;
        b2 = 0.96900 * b2 + w * 0.1538520;
        b3 = 0.86650 * b3 + w * 0.3104856;
        b4 = 0.55000 * b4 + w * 0.5329522;
        b5 = -0.7616 * b5 - w * 0.0168980;
        out[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + w * 0.5362) * 0.09;
        b6 = w * 0.115926;
      }
    } else {
      for (let i = 0; i < len; i++) out[i] = (Math.random() * 2 - 1) * 0.5;
    }
    return buf;
  }

  function startChannel(id, volume) {
    const audioCtx = ensureCtx();
    const gain = audioCtx.createGain();
    gain.gain.value = volume;
    gain.connect(masterGain);

    const nodes = [gain];
    const src = audioCtx.createBufferSource();
    src.loop = true;

    if (id === 'white') {
      src.buffer = createNoiseBuffer(audioCtx, 'white');
      src.connect(gain);
    } else if (id === 'brown') {
      src.buffer = createNoiseBuffer(audioCtx, 'brown');
      const lp = audioCtx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.value = 420;
      src.connect(lp);
      lp.connect(gain);
      nodes.push(lp);
    } else if (id === 'rain') {
      src.buffer = createNoiseBuffer(audioCtx, 'pink');
      const bp = audioCtx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.value = 1100;
      bp.Q.value = 0.7;
      src.connect(bp);
      bp.connect(gain);
      nodes.push(bp);
    } else if (id === 'ocean') {
      src.buffer = createNoiseBuffer(audioCtx, 'brown');
      const lp = audioCtx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.value = 380;
      const lfo = audioCtx.createOscillator();
      const lfoGain = audioCtx.createGain();
      lfo.frequency.value = 0.12;
      lfoGain.gain.value = 240;
      lfo.connect(lfoGain);
      lfoGain.connect(lp.frequency);
      lfo.start();
      src.connect(lp);
      lp.connect(gain);
      nodes.push(lp, lfo, lfoGain);
    } else if (id === 'wind') {
      src.buffer = createNoiseBuffer(audioCtx, 'pink');
      const bp = audioCtx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.value = 450;
      bp.Q.value = 2.4;
      const lfo = audioCtx.createOscillator();
      const lfoGain = audioCtx.createGain();
      lfo.frequency.value = 0.08;
      lfoGain.gain.value = 260;
      lfo.connect(lfoGain);
      lfoGain.connect(bp.frequency);
      lfo.start();
      src.connect(bp);
      bp.connect(gain);
      nodes.push(bp, lfo, lfoGain);
    }

    src.start();
    nodes.push(src);
    active.set(id, { src, gain, nodes });
  }

  function stopChannel(id) {
    const entry = active.get(id);
    if (!entry) return;
    entry.nodes.forEach(n => {
      try { if (typeof n.stop === 'function') n.stop(); } catch (_) {}
      try { n.disconnect(); } catch (_) {}
    });
    active.delete(id);
  }

  function stopAll() {
    Array.from(active.keys()).forEach(stopChannel);
    document.querySelectorAll('[data-fa-toggle]').forEach(btn => {
      btn.dataset.on = '0';
      btn.textContent = 'Bật';
      btn.className = 'px-3 py-1.5 rounded-lg text-xs font-bold bg-slate-100 text-slate-700 hover:bg-slate-200 transition';
    });
    if (timerId) { clearInterval(timerId); timerId = null; }
    timerLeft = 0;
    if (timerBadge) timerBadge.textContent = 'Không hẹn giờ';
  }

  document.querySelectorAll('[data-fa-toggle]').forEach(btn => {
    const id = btn.dataset.faToggle;
    const slider = document.querySelector(`[data-fa-vol="${id}"]`);
    btn.addEventListener('click', () => {
      const isOn = btn.dataset.on === '1';
      if (isOn) {
        stopChannel(id);
        btn.dataset.on = '0';
        btn.textContent = 'Bật';
        btn.className = 'px-3 py-1.5 rounded-lg text-xs font-bold bg-slate-100 text-slate-700 hover:bg-slate-200 transition';
      } else {
        const vol = slider ? Number(slider.value) / 100 : 0.5;
        startChannel(id, vol);
        btn.dataset.on = '1';
        btn.textContent = 'Đang phát';
        btn.className = 'px-3 py-1.5 rounded-lg text-xs font-bold bg-indigo-600 text-white hover:bg-indigo-700 transition';
      }
    });
    if (slider) {
      slider.addEventListener('input', () => {
        const entry = active.get(id);
        if (entry) entry.gain.gain.value = Number(slider.value) / 100;
      });
    }
  });

  masterVolEl.addEventListener('input', () => {
    if (masterValEl) masterValEl.textContent = `${masterVolEl.value}%`;
    if (masterGain) masterGain.gain.value = Number(masterVolEl.value) / 100;
  });

  if (timerSel) {
    timerSel.addEventListener('change', () => {
      if (timerId) { clearInterval(timerId); timerId = null; }
      const mins = Number(timerSel.value) || 0;
      if (mins <= 0) {
        timerLeft = 0;
        if (timerBadge) timerBadge.textContent = 'Không hẹn giờ';
        return;
      }
      timerLeft = mins * 60;
      const tick = () => {
        const m = Math.floor(timerLeft / 60);
        const s = timerLeft % 60;
        if (timerBadge) timerBadge.textContent = `Còn ${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
        if (timerLeft <= 0) {
          stopAll();
          if (timerBadge) timerBadge.textContent = 'Đã hết giờ & dừng phát';
        }
        timerLeft -= 1;
      };
      tick();
      timerId = setInterval(tick, 1000);
    });
  }

  stopAllBtn.addEventListener('click', stopAll);
};
