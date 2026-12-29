window.initAudioToText = function () {
  const { showToast, copyText } = window.AppUtils;

  const AUDIO_SRC_LANGS = [
    { code: 'auto', bcp: 'en-US', whisper: null, flag: 'SVG_GLOBE', name: 'Tự động nhận diện (AI)' },
    { code: 'vi', bcp: 'vi-VN', whisper: 'vietnamese', flag: '🇻🇳', name: 'Tiếng Việt' },
    { code: 'en', bcp: 'en-US', whisper: 'english', flag: '🇺🇸', name: 'Tiếng Anh (English)' },
    { code: 'ja', bcp: 'ja-JP', whisper: 'japanese', flag: '🇯🇵', name: 'Tiếng Nhật (日本語)' },
    { code: 'ko', bcp: 'ko-KR', whisper: 'korean', flag: '🇰🇷', name: 'Tiếng Hàn (한국어)' },
    { code: 'zh', bcp: 'zh-CN', whisper: 'chinese', flag: '🇨🇳', name: 'Tiếng Trung (中文)' },
    { code: 'fr', bcp: 'fr-FR', whisper: 'french', flag: '🇫🇷', name: 'Tiếng Pháp (Français)' },
    { code: 'de', bcp: 'de-DE', whisper: 'german', flag: '🇩🇪', name: 'Tiếng Đức (Deutsch)' },
    { code: 'es', bcp: 'es-ES', whisper: 'spanish', flag: '🇪🇸', name: 'Tiếng Tây Ban Nha' },
    { code: 'ru', bcp: 'ru-RU', whisper: 'russian', flag: '🇷🇺', name: 'Tiếng Nga (Русский)' },
    { code: 'th', bcp: 'th-TH', whisper: 'thai', flag: '🇹🇭', name: 'Tiếng Thái (ไทย)' },
    { code: 'id', bcp: 'id-ID', whisper: 'indonesian', flag: '🇮🇩', name: 'Tiếng Indonesia' },
    { code: 'pt', bcp: 'pt-PT', whisper: 'portuguese', flag: '🇵🇹', name: 'Tiếng Bồ Đào Nha' },
    { code: 'it', bcp: 'it-IT', whisper: 'italian', flag: '🇮🇹', name: 'Tiếng Ý (Italiano)' },
    { code: 'ar', bcp: 'ar-SA', whisper: 'arabic', flag: '🇸🇦', name: 'Tiếng Ả Rập (العربية)' },
    { code: 'hi', bcp: 'hi-IN', whisper: 'hindi', flag: '🇮🇳', name: 'Tiếng Hindi (हिन्दी)' }
  ];

  const AUDIO_DST_LANGS = [
    { code: 'vi', flag: '🇻🇳', name: 'Tiếng Việt' },
    { code: 'en', flag: '🇺🇸', name: 'Tiếng Anh (English)' },
    { code: 'ja', flag: '🇯🇵', name: 'Tiếng Nhật (日本語)' },
    { code: 'ko', flag: '🇰🇷', name: 'Tiếng Hàn (한국어)' },
    { code: 'zh-CN', flag: '🇨🇳', name: 'Tiếng Trung Giản thể' },
    { code: 'zh-TW', flag: '🇹🇼', name: 'Tiếng Trung Phồn thể' },
    { code: 'fr', flag: '🇫🇷', name: 'Tiếng Pháp (Français)' },
    { code: 'de', flag: '🇩🇪', name: 'Tiếng Đức (Deutsch)' },
    { code: 'es', flag: '🇪🇸', name: 'Tiếng Tây Ban Nha' },
    { code: 'ru', flag: '🇷🇺', name: 'Tiếng Nga (Русский)' },
    { code: 'th', flag: '🇹🇭', name: 'Tiếng Thái (ไทย)' },
    { code: 'id', flag: '🇮🇩', name: 'Tiếng Indonesia' },
    { code: 'ms', flag: '🇲🇾', name: 'Tiếng Mã Lai' },
    { code: 'pt', flag: '🇵🇹', name: 'Tiếng Bồ Đào Nha' },
    { code: 'it', flag: '🇮🇹', name: 'Tiếng Ý (Italiano)' },
    { code: 'ar', flag: '🇸🇦', name: 'Tiếng Ả Rập' },
    { code: 'hi', flag: '🇮🇳', name: 'Tiếng Hindi' },
    { code: 'km', flag: '🇰🇭', name: 'Tiếng Khmer' },
    { code: 'lo', flag: '🇱🇦', name: 'Tiếng Lào' }
  ];

  const globeSvg = '<svg class="w-4 h-4 text-rose-600" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><line x1="2" y1="12" x2="22" y2="12"/><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/></svg>';

  let currentAudioFile = null;
  let recognition = null;
  let isRecording = false;
  let whisperPipe = null;
  let micTranslateTimer = null;

  const srcInput = document.getElementById('at-src-lang');
  const dstInput = document.getElementById('at-dst-lang');
  const srcTrigger = document.getElementById('at-src-trigger');
  const dstTrigger = document.getElementById('at-dst-trigger');
  const srcPopover = document.getElementById('at-src-popover');
  const dstPopover = document.getElementById('at-dst-popover');

  function getSrcLang(code) {
    return AUDIO_SRC_LANGS.find((l) => l.code === code) || AUDIO_SRC_LANGS[0];
  }
  function getDstLang(code) {
    return AUDIO_DST_LANGS.find((l) => l.code === code) || AUDIO_DST_LANGS[0];
  }

  function renderTrigger(side) {
    const isSrc = side === 'src';
    const item = isSrc ? getSrcLang(srcInput.value) : getDstLang(dstInput.value);
    const trigger = isSrc ? srcTrigger : dstTrigger;
    const flagEl = trigger.querySelector('[data-at-flag]');
    const nameEl = trigger.querySelector('[data-at-name]');
    if (flagEl) {
      if (item.flag === 'SVG_GLOBE') flagEl.innerHTML = globeSvg;
      else flagEl.textContent = item.flag;
    }
    if (nameEl) nameEl.textContent = item.name;
  }

  function closePopovers() {
    srcPopover.classList.add('hidden');
    dstPopover.classList.add('hidden');
  }

  function renderPopover(side) {
    const isSrc = side === 'src';
    const pop = isSrc ? srcPopover : dstPopover;
    const list = isSrc ? AUDIO_SRC_LANGS : AUDIO_DST_LANGS;
    const cur = isSrc ? srcInput.value : dstInput.value;

    pop.innerHTML = `
      <div class="flex items-center justify-between pb-2 mb-2 border-b border-slate-100">
        <span class="text-xs font-bold text-slate-800">${isSrc ? 'Ngôn ngữ nói trong âm thanh' : 'Dịch tự động sang ngôn ngữ'}</span>
        <span class="text-[11px] font-bold px-2 py-0.5 rounded-full bg-rose-50 text-rose-700">${list.length} lựa chọn</span>
      </div>
      <div class="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
        ${list.map((l) => {
          const isSel = l.code === cur;
          const flagHtml = l.flag === 'SVG_GLOBE' ? globeSvg : l.flag;
          return `
            <button type="button" data-at-pick="${l.code}" class="flex items-center gap-2 px-2.5 py-2 rounded-xl border text-left transition ${
              isSel
                ? 'bg-rose-50 border-rose-400 text-rose-950 shadow-xs'
                : 'bg-white border-slate-100 hover:border-rose-200 hover:bg-rose-50/40 text-slate-700'
            }">
              <span class="text-lg leading-none shrink-0 inline-flex items-center justify-center w-5 h-5">${flagHtml}</span>
              <span class="text-xs font-semibold truncate">${l.name}</span>
            </button>
          `;
        }).join('')}
      </div>
    `;

    pop.querySelectorAll('[data-at-pick]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const val = btn.getAttribute('data-at-pick');
        if (isSrc) srcInput.value = val;
        else dstInput.value = val;
        renderTrigger(side);
        closePopovers();
        if (!isSrc && document.getElementById('at-output').value.trim()) {
          translateExtractedText();
        }
      });
    });
  }

  srcTrigger.addEventListener('click', (e) => {
    e.stopPropagation();
    const opening = srcPopover.classList.contains('hidden');
    closePopovers();
    if (opening) { renderPopover('src'); srcPopover.classList.remove('hidden'); }
  });
  dstTrigger.addEventListener('click', (e) => {
    e.stopPropagation();
    const opening = dstPopover.classList.contains('hidden');
    closePopovers();
    if (opening) { renderPopover('dst'); dstPopover.classList.remove('hidden'); }
  });
  srcPopover.addEventListener('click', (e) => e.stopPropagation());
  dstPopover.addEventListener('click', (e) => e.stopPropagation());
  document.addEventListener('click', closePopovers);
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closePopovers(); });


  const warnBtn = document.getElementById('at-warn-btn');
  const warnBox = document.getElementById('at-warn-box');
  const warnClose = document.getElementById('at-warn-close');
  if (warnBtn && warnBox) {
    warnBtn.addEventListener('click', () => {
      warnBox.classList.toggle('hidden');
    });
  }
  if (warnClose && warnBox) {
    warnClose.addEventListener('click', () => {
      warnBox.classList.add('hidden');
    });
  }

  renderTrigger('src');
  renderTrigger('dst');

  function setStatus(msg, tone = 'slate') {
    const el = document.getElementById('at-status-banner');
    if (!el) return;
    if (!msg) { el.classList.add('hidden'); return; }
    const tones = {
      slate: 'bg-slate-50 border-slate-200 text-slate-700',
      rose: 'bg-rose-50 border-rose-200 text-rose-800',
      emerald: 'bg-emerald-50 border-emerald-200 text-emerald-800',
      amber: 'bg-amber-50 border-amber-200 text-amber-800'
    };
    el.className = `px-3.5 py-2.5 rounded-xl border text-xs font-semibold ${tones[tone] || tones.slate}`;
    el.textContent = msg;
    el.classList.remove('hidden');
  }

  async function translateTextAuto(rawText, dstCode) {
    const cleanText = (rawText || '').replace(/\[\d{2}:\d{2}\]\s*/g, '').trim();
    if (!cleanText) return '';
    try {
      const gtxUrl = `https://translate.googleapis.com/translate_a/single?client=gtx&sl=auto&tl=${encodeURIComponent(dstCode)}&dt=t&q=${encodeURIComponent(cleanText)}`;
      const res = await fetch(gtxUrl);
      if (res.ok) {
        const data = await res.json();
        if (Array.isArray(data) && Array.isArray(data[0])) {
          const translated = data[0].map((seg) => (seg && seg[0] ? seg[0] : '')).join('');
          if (translated) return translated;
        }
      }
    } catch (_) {}

    try {
      const srcObj = getSrcLang(srcInput.value);
      const mmSrc = srcObj.code === 'auto' ? 'en' : srcObj.code;
      const res = await fetch(`https://api.mymemory.translated.net/get?q=${encodeURIComponent(cleanText.slice(0, 480))}&langpair=${encodeURIComponent(mmSrc)}|${encodeURIComponent(dstCode)}`);
      const data = await res.json();
      if (data && data.responseData && data.responseData.translatedText) {
        return data.responseData.translatedText;
      }
    } catch (_) {}

    return '';
  }

  async function translateExtractedText() {
    const raw = document.getElementById('at-output').value.trim();
    const transBox = document.getElementById('at-trans-output');
    if (!raw) { transBox.value = ''; return; }
    const dstCode = dstInput.value;
    transBox.value = 'Đang tự động dịch văn bản trích xuất...';
    const translated = await translateTextAuto(raw, dstCode);
    transBox.value = translated || 'Không thể kết nối máy chủ dịch tự động. Vui lòng kiểm tra kết nối mạng.';
  }

  async function decodeAudioTo16kMono(file) {
    const arrayBuffer = await file.arrayBuffer();
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    const ctx = new AudioCtx({ sampleRate: 16000 });
    const decoded = await ctx.decodeAudioData(arrayBuffer);
    let audioData;
    if (decoded.numberOfChannels === 1) {
      audioData = decoded.getChannelData(0);
    } else {
      const ch0 = decoded.getChannelData(0);
      const ch1 = decoded.getChannelData(1);
      audioData = new Float32Array(ch0.length);
      for (let i = 0; i < ch0.length; i++) {
        audioData[i] = 0.5 * (ch0[i] + ch1[i]);
      }
    }
    try { await ctx.close(); } catch (_) {}
    return audioData;
  }

  function formatTimestamp(sec) {
    const s = Math.max(0, Math.floor(sec || 0));
    const m = String(Math.floor(s / 60)).padStart(2, '0');
    const r = String(s % 60).padStart(2, '0');
    return `[${m}:${r}]`;
  }

  document.getElementById('at-file-input').addEventListener('change', (e) => {
    const file = e.target.files[0];
    if (!file) return;
    currentAudioFile = file;
    document.getElementById('at-audio-player').src = URL.createObjectURL(file);
    document.getElementById('at-file-name').textContent = file.name;
    document.getElementById('at-file-size').textContent = `(${(file.size / 1024 / 1024).toFixed(2)} MB)`;
    document.getElementById('at-player-box').classList.remove('hidden');
    if (warnBox) warnBox.classList.remove('hidden');
    setStatus('Đã tải tệp âm thanh. Nhấn "Tách lời & Tự dịch ngay" để AI nhận diện giọng nói thật từ tệp.', 'slate');
    showToast('Đã tải tệp âm thanh lên thành công!');
  });

  document.getElementById('at-transcribe-btn').addEventListener('click', async () => {
    if (!currentAudioFile) {
      showToast('Vui lòng tải lên tệp âm thanh trước.');
      return;
    }
    const btn = document.getElementById('at-transcribe-btn');
    const outBox = document.getElementById('at-output');
    const transBox = document.getElementById('at-trans-output');
    btn.disabled = true;
    btn.classList.add('opacity-60', 'cursor-wait');

    try {
      setStatus('Bước 1/3: Đang giải mã sóng âm thanh 16kHz từ tệp của bạn...', 'amber');
      const audioFloat32 = await decodeAudioTo16kMono(currentAudioFile);

      if (!whisperPipe) {
        setStatus('Bước 2/3: Đang tải mô hình AI Whisper (lần đầu ~40MB, tự lưu cache cho các lần sau)...', 'amber');
        const { pipeline, env } = await import('https://cdn.jsdelivr.net/npm/@xenova/transformers@2.17.2');
        env.allowLocalModels = false;
        whisperPipe = await pipeline('automatic-speech-recognition', 'Xenova/whisper-tiny');
      }

      setStatus('Bước 2/3: AI Whisper đang nghe và chép lời thật từ đoạn âm thanh...', 'amber');
      const srcObj = getSrcLang(srcInput.value);
      const opts = {
        chunk_length_s: 30,
        stride_length_s: 5,
        return_timestamps: true,
        task: 'transcribe'
      };
      if (srcObj.whisper) {
        opts.language = srcObj.whisper;
      }

      const result = await whisperPipe(audioFloat32, opts);
      let transcriptText = '';
      if (result && Array.isArray(result.chunks) && result.chunks.length > 0) {
        transcriptText = result.chunks
          .map((c) => `${formatTimestamp(c.timestamp ? c.timestamp[0] : 0)} ${(c.text || '').trim()}`)
          .join('\n');
      } else if (result && result.text) {
        transcriptText = result.text.trim();
      }

      if (!transcriptText) {
        outBox.value = '';
        transBox.value = '';
        setStatus('Không phát hiện lời nói rõ ràng trong tệp âm thanh này (hoặc chỉ có nhạc nền không lời).', 'rose');
      } else {
        outBox.value = transcriptText;
        setStatus(`Bước 3/3: Đã tách lời xong! Đang tự động dịch sang ${getDstLang(dstInput.value).name}...`, 'emerald');
        await translateExtractedText();
        setStatus(`Hoàn tất! Đã tách lời từ "${currentAudioFile.name}" và tự động dịch sang ${getDstLang(dstInput.value).name}.`, 'emerald');
        showToast('Đã tách lời & tự động dịch hoàn tất!');
      }
    } catch (err) {
      setStatus('Trình duyệt hiện tại không tải được mô hình AI Whisper (do chặn mạng CDN hoặc chạy ngoại tuyến). Bạn có thể bấm nút Micro bên phải để thu âm nhận diện trực tiếp theo thời gian thực.', 'rose');
      showToast('Không thể tải AI Whisper trên môi trường này.');
    } finally {
      btn.disabled = false;
      btn.classList.remove('opacity-60', 'cursor-wait');
    }
  });

  document.getElementById('at-mic-btn').addEventListener('click', () => {
    const SpeechRec = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRec) {
      showToast('Trình duyệt hiện tại chưa hỗ trợ thu âm trực tiếp (khuyên dùng Chrome/Edge).');
      return;
    }
    if (isRecording && recognition) { recognition.stop(); return; }

    recognition = new SpeechRec();
    const srcObj = getSrcLang(srcInput.value);
    recognition.lang = srcObj.bcp || 'vi-VN';
    recognition.continuous = true;
    recognition.interimResults = true;

    const btn = document.getElementById('at-mic-btn');
    const status = document.getElementById('at-mic-status');
    const output = document.getElementById('at-output');
    const baseText = output.value ? output.value + '\n' : '';

    recognition.onstart = () => {
      isRecording = true;
      btn.classList.add('animate-pulse', 'bg-rose-700');
      status.textContent = 'Đang nghe... Nhấn lại để dừng';
      setStatus(`Đang thu âm nhận diện giọng nói (${srcObj.name}) & tự động dịch sang ${getDstLang(dstInput.value).name}...`, 'emerald');
    };
    recognition.onresult = (event) => {
      let transcript = '';
      for (let i = 0; i < event.results.length; i++) {
        transcript += event.results[i][0].transcript;
      }
      output.value = baseText + transcript;
      clearTimeout(micTranslateTimer);
      micTranslateTimer = setTimeout(() => {
        translateExtractedText();
      }, 700);
    };
    recognition.onerror = () => {
      isRecording = false;
      btn.classList.remove('animate-pulse', 'bg-rose-700');
      status.textContent = 'Nhấn để thu âm trực tiếp';
    };
    recognition.onend = () => {
      isRecording = false;
      btn.classList.remove('animate-pulse', 'bg-rose-700');
      status.textContent = 'Nhấn để thu âm trực tiếp';
      if (output.value.trim()) translateExtractedText();
    };
    recognition.start();
  });

  document.getElementById('at-retranslate-btn').addEventListener('click', translateExtractedText);
  document.getElementById('at-copy-btn').addEventListener('click', () => copyText(document.getElementById('at-output').value, 'Đã sao chép văn bản gốc!'));
  document.getElementById('at-copy-trans-btn').addEventListener('click', () => copyText(document.getElementById('at-trans-output').value, 'Đã sao chép bản dịch!'));
  document.getElementById('at-clear-btn').addEventListener('click', () => {
    document.getElementById('at-output').value = '';
    document.getElementById('at-trans-output').value = '';
    setStatus('');
  });
  document.getElementById('at-download-btn').addEventListener('click', () => {
    const orig = document.getElementById('at-output').value.trim();
    const trans = document.getElementById('at-trans-output').value.trim();
    if (!orig && !trans) return showToast('Chưa có văn bản để tải xuống.');
    const content = `=== VĂN BẢN GỐC ===\n${orig}\n\n=== BẢN DỊCH TỰ ĐỘNG ===\n${trans}\n`;
    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'am-thanh-trich-xuat-va-dich.txt';
    a.click();
  });
};
