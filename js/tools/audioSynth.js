window.initAudioSynth = function () {
  const sfxCanvas = document.getElementById('asx-wave-canvas');
  if (!sfxCanvas) return;

  const { showToast } = window.AppUtils;
  let audioCtx = null;
  let wavPadMode = 'player'; // 'player' (đệm >=1.1s chống mất tiếng) | 'raw' (cắt sát cho game)
  let currentWavUrl = null;

  function ensureAudioCtx() {
    if (!audioCtx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      audioCtx = new AC();
    }
    if (audioCtx.state === 'suspended') audioCtx.resume();
    return audioCtx;
  }

  // Subtabs
  document.querySelectorAll('[data-asx-tab]').forEach(btn => {
    btn.addEventListener('click', () => {
      const tab = btn.dataset.asxTab;
      document.querySelectorAll('[data-asx-tab]').forEach(b => {
        b.className = b.dataset.asxTab === tab
          ? 'px-4 py-2 rounded-xl text-xs font-bold bg-violet-600 text-white shadow-sm'
          : 'px-4 py-2 rounded-xl text-xs font-bold bg-white border border-slate-200 text-slate-700 hover:bg-slate-50';
      });
      document.querySelectorAll('.asx-subpanel').forEach(p => p.classList.add('hidden'));
      document.getElementById('asx-panel-' + tab)?.classList.remove('hidden');
    });
  });

  // ===== 1. 8-BIT GAME SFX GENERATOR =====
  const PRESETS = {
    jump: { wave: 'square', fStart: 220, fEnd: 620, dur: 0.22, vol: 0.55, noise: 0, arp: 0 },
    coin: { wave: 'square', fStart: 988, fEnd: 1319, dur: 0.28, vol: 0.5, noise: 0, arp: 1 },
    laser: { wave: 'sawtooth', fStart: 980, fEnd: 180, dur: 0.24, vol: 0.52, noise: 0, arp: 0 },
    explosion: { wave: 'sawtooth', fStart: 140, fEnd: 35, dur: 0.55, vol: 0.65, noise: 0.85, arp: 0 },
    hit: { wave: 'triangle', fStart: 240, fEnd: 70, dur: 0.16, vol: 0.6, noise: 0.45, arp: 0 },
    powerup: { wave: 'square', fStart: 330, fEnd: 990, dur: 0.45, vol: 0.5, noise: 0, arp: 2 },
    blip: { wave: 'sine', fStart: 660, fEnd: 880, dur: 0.12, vol: 0.45, noise: 0, arp: 0 }
  };

  let sfxState = { ...PRESETS.jump };

  function syncSfxInputs() {
    document.getElementById('asx-fstart').value = sfxState.fStart;
    document.getElementById('asx-fend').value = sfxState.fEnd;
    document.getElementById('asx-dur').value = sfxState.dur;
    document.getElementById('asx-vol').value = sfxState.vol;
    document.getElementById('asx-noise').value = sfxState.noise;
    document.getElementById('asx-arp').value = sfxState.arp;
    document.getElementById('asx-fstart-v').textContent = sfxState.fStart + ' Hz';
    document.getElementById('asx-fend-v').textContent = sfxState.fEnd + ' Hz';
    document.getElementById('asx-dur-v').textContent = sfxState.dur.toFixed(2) + 's';
    document.getElementById('asx-vol-v').textContent = Math.round(sfxState.vol * 100) + '%';
    document.getElementById('asx-noise-v').textContent = Math.round(sfxState.noise * 100) + '%';
    document.querySelectorAll('[data-asx-wave]').forEach(b => {
      b.className = b.dataset.asxWave === sfxState.wave
        ? 'px-3 py-1.5 rounded-lg text-xs font-bold bg-slate-900 text-white'
        : 'px-3 py-1.5 rounded-lg text-xs font-bold bg-slate-100 text-slate-700 hover:bg-slate-200';
    });
  }

  function synthesizeSamples(sampleRate = 44100) {
    const len = Math.max(1024, Math.floor(sampleRate * sfxState.dur));
    const buf = new Float32Array(len);
    let phase = 0;
    for (let i = 0; i < len; i++) {
      const t = i / len;
      let freq = sfxState.fStart + (sfxState.fEnd - sfxState.fStart) * t;
      if (sfxState.arp === 1 && t > 0.35) freq = sfxState.fEnd;
      if (sfxState.arp === 2) {
        const step = Math.floor(t * 4);
        freq = sfxState.fStart * Math.pow(1.25, step);
      }
      phase += (2 * Math.PI * freq) / sampleRate;
      let osc = 0;
      const pNorm = (phase / (2 * Math.PI)) % 1;
      if (sfxState.wave === 'sine') osc = Math.sin(phase);
      else if (sfxState.wave === 'square') osc = pNorm < 0.5 ? 1 : -1;
      else if (sfxState.wave === 'sawtooth') osc = 2 * pNorm - 1;
      else if (sfxState.wave === 'triangle') osc = 1 - 4 * Math.abs(Math.round(pNorm - 0.25) - (pNorm - 0.25));

      const white = Math.random() * 2 - 1;
      const mixed = osc * (1 - sfxState.noise) + white * sfxState.noise;
      const attack = Math.min(1, t / 0.03);
      const decay = Math.pow(1 - t, 1.25);
      buf[i] = Math.max(-1, Math.min(1, mixed * attack * decay * sfxState.vol));
    }
    return buf;
  }

  function buildWavBlob(rawSamples, sr = 44100) {
    let finalSamples = rawSamples;
    if (wavPadMode === 'player') {
      // Thêm 120ms im lặng đầu (tránh thiết bị loa/Bluetooth cắt mất tiếng khi vừa mở file)
      // và kéo dài tối thiểu 1.1s để trình phát Windows/Điện thoại không báo 00:00
      const leadIn = Math.floor(sr * 0.12);
      const minTotal = Math.max(leadIn + rawSamples.length + Math.floor(sr * 0.15), Math.floor(sr * 1.1));
      finalSamples = new Float32Array(minTotal);
      finalSamples.set(rawSamples, leadIn);
    }

    const dataLen = finalSamples.length * 2;
    const buffer = new ArrayBuffer(44 + dataLen);
    const view = new DataView(buffer);
    const writeStr = (off, str) => { for (let i = 0; i < str.length; i++) view.setUint8(off + i, str.charCodeAt(i)); };

    writeStr(0, 'RIFF');
    view.setUint32(4, 36 + dataLen, true);
    writeStr(8, 'WAVE');
    writeStr(12, 'fmt ');
    view.setUint32(16, 16, true);
    view.setUint16(20, 1, true); // PCM
    view.setUint16(22, 1, true); // Mono
    view.setUint32(24, sr, true);
    view.setUint32(28, sr * 2, true);
    view.setUint16(32, 2, true);
    view.setUint16(34, 16, true);
    writeStr(36, 'data');
    view.setUint32(40, dataLen, true);

    let offset = 44;
    for (let i = 0; i < finalSamples.length; i++) {
      const s = Math.max(-1, Math.min(1, finalSamples[i]));
      view.setInt16(offset, s < 0 ? s * 0x8000 : s * 0x7FFF, true);
      offset += 2;
    }

    return {
      blob: new Blob([buffer], { type: 'audio/wav' }),
      durationSec: finalSamples.length / sr,
      sizeKb: Math.round((44 + dataLen) / 1024)
    };
  }

  function refreshWavPreview(samplesForWave) {
    const sr = 44100;
    const raw = samplesForWave || synthesizeSamples(sr);
    const { blob, durationSec, sizeKb } = buildWavBlob(raw, sr);
    if (currentWavUrl) URL.revokeObjectURL(currentWavUrl);
    currentWavUrl = URL.createObjectURL(blob);

    const audioEl = document.getElementById('asx-wav-audio');
    if (audioEl) {
      audioEl.src = currentWavUrl;
      audioEl.load();
    }
    const infoEl = document.getElementById('asx-wav-info');
    if (infoEl) {
      infoEl.textContent = `File .WAV: ${durationSec.toFixed(2)}s • ${sizeKb} KB (PCM 16-bit)`;
    }
    return { blob, currentWavUrl };
  }

  function drawWaveform(samples) {
    const w = sfxCanvas.width, h = sfxCanvas.height;
    const ctx = sfxCanvas.getContext('2d');
    ctx.fillStyle = '#0F172A';
    ctx.fillRect(0, 0, w, h);

    ctx.strokeStyle = 'rgba(148, 163, 184, 0.2)';
    ctx.beginPath();
    ctx.moveTo(0, h / 2); ctx.lineTo(w, h / 2);
    ctx.stroke();

    ctx.strokeStyle = '#38BDF8';
    ctx.lineWidth = 2;
    ctx.beginPath();
    const step = Math.max(1, Math.floor(samples.length / w));
    for (let x = 0; x < w; x++) {
      const s = samples[Math.min(samples.length - 1, x * step)];
      const y = h / 2 - s * (h * 0.42);
      if (x === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();
  }

  function playSfx() {
    const ctx = ensureAudioCtx();
    const samples = synthesizeSamples(ctx.sampleRate);
    drawWaveform(samples);
    refreshWavPreview(synthesizeSamples(44100));
    const buffer = ctx.createBuffer(1, samples.length, ctx.sampleRate);
    buffer.getChannelData(0).set(samples);
    const src = ctx.createBufferSource();
    src.buffer = buffer;
    src.connect(ctx.destination);
    src.start();
  }

  function exportWav() {
    const { blob } = refreshWavPreview(synthesizeSamples(44100));
    const dlUrl = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = dlUrl;
    a.download = `sfx-${sfxState.wave}-${sfxState.fStart}hz.wav`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(dlUrl), 10000);
    showToast('Đã xuất tệp âm thanh .WAV chuẩn PCM!');
  }

  document.querySelectorAll('[data-asx-pad]').forEach(btn => {
    btn.addEventListener('click', () => {
      wavPadMode = btn.dataset.asxPad;
      document.querySelectorAll('[data-asx-pad]').forEach(b => {
        b.className = b.dataset.asxPad === wavPadMode
          ? 'px-3 py-1.5 rounded-lg text-xs font-bold bg-violet-600 text-white'
          : 'px-3 py-1.5 rounded-lg text-xs font-bold bg-slate-100 text-slate-700 hover:bg-slate-200';
      });
      refreshWavPreview();
    });
  });

  document.querySelectorAll('[data-asx-preset]').forEach(btn => {
    btn.addEventListener('click', () => {
      const p = btn.dataset.asxPreset;
      if (p === 'random') {
        const waves = ['square', 'sawtooth', 'triangle', 'sine'];
        sfxState = {
          wave: waves[Math.floor(Math.random() * waves.length)],
          fStart: Math.round(100 + Math.random() * 900),
          fEnd: Math.round(60 + Math.random() * 1100),
          dur: +(0.12 + Math.random() * 0.45).toFixed(2),
          vol: 0.55,
          noise: +(Math.random() * 0.4).toFixed(2),
          arp: Math.floor(Math.random() * 3)
        };
      } else if (PRESETS[p]) {
        sfxState = { ...PRESETS[p] };
      }
      syncSfxInputs();
      playSfx();
    });
  });

  document.querySelectorAll('[data-asx-wave]').forEach(btn => {
    btn.addEventListener('click', () => {
      sfxState.wave = btn.dataset.asxWave;
      syncSfxInputs();
      playSfx();
    });
  });

  [['asx-fstart', 'fStart', parseInt], ['asx-fend', 'fEnd', parseInt], ['asx-dur', 'dur', parseFloat], ['asx-vol', 'vol', parseFloat], ['asx-noise', 'noise', parseFloat], ['asx-arp', 'arp', parseInt]].forEach(([id, key, fn]) => {
    document.getElementById(id).addEventListener('input', (e) => {
      sfxState[key] = fn(e.target.value, 10);
      syncSfxInputs();
      const previewSamples = synthesizeSamples(44100);
      drawWaveform(previewSamples);
      refreshWavPreview(previewSamples);
    });
  });

  document.getElementById('asx-play').addEventListener('click', playSfx);
  document.getElementById('asx-export-wav').addEventListener('click', exportWav);

  syncSfxInputs();
  const initSamples = synthesizeSamples(44100);
  drawWaveform(initSamples);
  refreshWavPreview(initSamples);

  // ===== 2. METRONOME & TONE GENERATOR =====
  let metroRunning = false;
  let metroTimer = null;
  let metroBeat = 0;
  let metroBpm = 120;
  let metroSignature = 4;
  let tapTimes = [];

  function renderBeatDots() {
    const box = document.getElementById('asx-beat-dots');
    box.innerHTML = Array.from({ length: metroSignature }, (_, i) => {
      const isCur = metroRunning && ((metroBeat % metroSignature) === i);
      return `<div class="w-6 h-6 rounded-full transition ${isCur ? (i === 0 ? 'bg-rose-500 scale-125 shadow-md' : 'bg-violet-500 scale-110') : 'bg-slate-200'}"></div>`;
    }).join('');
  }

  function clickMetronome(accent) {
    const ctx = ensureAudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.frequency.value = accent ? 1200 : 850;
    gain.gain.setValueAtTime(0.45, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.06);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.07);
  }

  function restartMetronome() {
    if (metroTimer) clearInterval(metroTimer);
    if (!metroRunning) { renderBeatDots(); return; }
    const step = () => {
      const accent = (metroBeat % metroSignature) === 0;
      clickMetronome(accent);
      renderBeatDots();
      metroBeat++;
    };
    step();
    metroTimer = setInterval(step, Math.round(60000 / metroBpm));
  }

  document.getElementById('asx-bpm').addEventListener('input', (e) => {
    metroBpm = parseInt(e.target.value, 10) || 120;
    document.getElementById('asx-bpm-val').textContent = metroBpm + ' BPM';
    if (metroRunning) restartMetronome();
  });

  document.querySelectorAll('[data-asx-sig]').forEach(btn => {
    btn.addEventListener('click', () => {
      metroSignature = parseInt(btn.dataset.asxSig, 10);
      metroBeat = 0;
      document.querySelectorAll('[data-asx-sig]').forEach(b => {
        b.className = b === btn
          ? 'px-3 py-1 rounded-lg text-xs font-bold bg-slate-900 text-white'
          : 'px-3 py-1 rounded-lg text-xs font-bold bg-slate-100 text-slate-700';
      });
      renderBeatDots();
    });
  });

  document.getElementById('asx-metro-toggle').addEventListener('click', (e) => {
    metroRunning = !metroRunning;
    metroBeat = 0;
    e.currentTarget.textContent = metroRunning ? 'Dừng nhịp' : 'Bắt đầu đếm nhịp';
    e.currentTarget.className = metroRunning
      ? 'px-5 py-2.5 rounded-xl text-xs font-bold bg-rose-600 text-white shadow-sm'
      : 'px-5 py-2.5 rounded-xl text-xs font-bold bg-violet-600 text-white shadow-sm';
    restartMetronome();
  });

  document.getElementById('asx-tap-tempo').addEventListener('click', () => {
    const now = Date.now();
    tapTimes = tapTimes.filter(t => now - t < 2500);
    tapTimes.push(now);
    if (tapTimes.length >= 2) {
      const diffs = [];
      for (let i = 1; i < tapTimes.length; i++) diffs.push(tapTimes[i] - tapTimes[i - 1]);
      const avg = diffs.reduce((a, b) => a + b, 0) / diffs.length;
      metroBpm = Math.max(40, Math.min(240, Math.round(60000 / avg)));
      document.getElementById('asx-bpm').value = metroBpm;
      document.getElementById('asx-bpm-val').textContent = metroBpm + ' BPM';
      if (metroRunning) restartMetronome();
    }
  });

  renderBeatDots();

  // Pure Tone Generator
  let toneOsc = null;
  let toneGain = null;
  let tonePlaying = false;

  document.getElementById('asx-tone-hz').addEventListener('input', (e) => {
    const hz = parseInt(e.target.value, 10) || 440;
    document.getElementById('asx-tone-hz-val').textContent = hz + ' Hz';
    if (toneOsc) toneOsc.frequency.value = hz;
  });

  document.getElementById('asx-tone-toggle').addEventListener('click', (e) => {
    const hz = parseInt(document.getElementById('asx-tone-hz').value, 10) || 440;
    if (!tonePlaying) {
      const ctx = ensureAudioCtx();
      toneOsc = ctx.createOscillator();
      toneGain = ctx.createGain();
      toneOsc.type = 'sine';
      toneOsc.frequency.value = hz;
      toneGain.gain.value = 0.25;
      toneOsc.connect(toneGain);
      toneGain.connect(ctx.destination);
      toneOsc.start();
      tonePlaying = true;
      e.currentTarget.textContent = 'Tắt tần số';
      e.currentTarget.className = 'px-4 py-2 rounded-xl text-xs font-bold bg-rose-600 text-white';
    } else {
      if (toneOsc) { toneOsc.stop(); toneOsc.disconnect(); toneOsc = null; }
      tonePlaying = false;
      e.currentTarget.textContent = 'Phát âm chuẩn';
      e.currentTarget.className = 'px-4 py-2 rounded-xl text-xs font-bold bg-slate-900 text-white';
    }
  });
};
