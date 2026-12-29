window.initSmartHelper = function () {
  const { TOOLS_META } = window.APP_DATA;
  const { copyText, showToast } = window.AppUtils;
  const Engine = window.RecommendEngine;

  let activeToolId = 'home';
  let currentMode = 'recommend';
  let activeSearchSeq = 0;

  const CONTEXT_CHIPS = {
    'home': ['chặn quảng cáo', 'mạng xã hội nổi nhất năm 2026', 'nén file'],
    'web-search': ['chơi cờ vua', 'chặn quảng cáo', 'tìm sách PDF'],
    'translator': ['dịch xin chào các bạn', 'dịch thuật'],
    'banana3': ['tạo ảnh AI', 'tách nền ảnh'],
    'ai-skills': ['sửa lỗi code', 'làm slide thuyết trình'],
    'audio-text': ['chuyển âm thanh thành văn bản', 'micro không thu'],
    'study-hub': ['tôi muốn học', 'mất tập trung khi học'],
    'code-sandbox': ['lỗi code HTML/JS', 'chạy Python'],
    'math-sci': ['sin(2x)=sin(3x)', 'mô phỏng vật lý'],
    'converters': ['100 km sang m', '37 c sang f'],
    'color-studio': ['phối màu làm slide', 'chỉnh ảnh online'],
    'text-tools': ['xử lý văn bản', 'xóa dòng trùng'],
    'qr-sec': ['tạo mật khẩu an toàn', 'tạo mã QR']
  };

  const MODE_META = {
    recommend: { label: 'Đề xuất Web & Công cụ', icon: 'compass' },
    wordcount: { label: 'Đếm chữ', icon: 'file-text' }
  };

  const msgBox = document.getElementById('ra-messages');
  const inputEl = document.getElementById('ra-input');
  const panelEl = document.getElementById('right-assistant');
  const openBtn = document.getElementById('ra-open-btn');
  const modeMenu = document.getElementById('ra-mode-menu');
  const modeBtn = document.getElementById('ra-mode-btn');

  function setMode(mode) {
    currentMode = MODE_META[mode] ? mode : 'recommend';
    const m = MODE_META[currentMode];
    document.getElementById('ra-mode-label').textContent = m.label;
    const iconEl = document.getElementById('ra-mode-icon');
    iconEl.setAttribute('data-lucide', m.icon);
    inputEl.placeholder = currentMode === 'wordcount'
      ? 'Dán đoạn văn bản cần đếm số từ, ký tự, số câu...'
      : 'Nhập nhu cầu cần giải quyết (vd: chặn quảng cáo, nén file...)';
    document.querySelectorAll('[data-ra-mode]').forEach(b => {
      b.classList.toggle('bg-indigo-50', b.dataset.raMode === currentMode);
      b.classList.toggle('text-indigo-700', b.dataset.raMode === currentMode);
    });
    modeMenu.classList.add('hidden');
    if (window.lucide) lucide.createIcons();
  }

  modeBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    modeMenu.classList.toggle('hidden');
  });
  document.addEventListener('click', () => modeMenu.classList.add('hidden'));
  document.querySelectorAll('[data-ra-mode]').forEach(btn => {
    btn.addEventListener('click', () => setMode(btn.dataset.raMode));
  });

  function jumpAndPrefill(toolId, prefillText) {
    const nav = document.querySelector(`.nav-item[data-tool="${toolId}"]`);
    if (nav) nav.click();
    if (!prefillText) return;
    const targetMap = {
      'web-search': 'ws-query',
      'banana3': 'b3-prompt',
      'text-tools': 'tt-input',
      'qr-sec': 'qr-input',
      'translator': 'tr-input'
    };
    const inputId = targetMap[toolId];
    if (inputId) {
      const el = document.getElementById(inputId);
      if (el) {
        el.value = prefillText;
        el.dispatchEvent(new Event('input', { bubbles: true }));
      }
    }
  }

  function renderView(userHtml, botHtml, currentSlots) {
    // Quản lý độc lập cho mỗi truy vấn: xóa sạch kết quả cũ trước khi hiển thị kết quả mới
    msgBox.innerHTML = '';

    const userWrap = document.createElement('div');
    userWrap.className = 'ml-6 p-3 rounded-2xl rounded-tr-sm bg-indigo-600 text-white text-xs leading-relaxed shadow-sm';
    userWrap.innerHTML = userHtml;
    msgBox.appendChild(userWrap);

    const botWrap = document.createElement('div');
    botWrap.className = 'mr-1 p-3.5 rounded-2xl rounded-tl-sm bg-slate-50 border border-slate-200 text-slate-800 text-xs leading-relaxed space-y-2.5 shadow-sm';
    botWrap.innerHTML = botHtml;
    msgBox.appendChild(botWrap);

    botWrap.querySelectorAll('[data-sh-jump]').forEach(btn => {
      btn.addEventListener('click', () => jumpAndPrefill(btn.dataset.shJump, btn.dataset.shPrefill || ''));
    });
    botWrap.querySelectorAll('[data-sh-copy]').forEach(btn => {
      btn.addEventListener('click', () => copyText(btn.dataset.shCopy, 'Đã sao chép!'));
    });
    botWrap.querySelectorAll('[data-slot-key]').forEach(btn => {
      btn.addEventListener('click', () => {
        const origQuery = btn.dataset.origQuery;
        const slotName = btn.dataset.slotName || 'platform';
        const slotKey = btn.dataset.slotKey;
        const nextSlots = Object.assign({}, currentSlots || {}, { [slotName]: slotKey });
        handleAsk(origQuery, nextSlots);
      });
    });
    botWrap.querySelectorAll('[data-fb-vote]').forEach(btn => {
      btn.addEventListener('click', () => {
        Engine.recordFeedback(btn.dataset.fbQuery, btn.dataset.fbIntent || 'general', btn.dataset.fbVote);
        const parent = btn.parentElement;
        if (parent) parent.innerHTML = `<span class="text-[11px] font-semibold text-emerald-700">${btn.dataset.fbVote === 'up' ? 'Đã ghi nhận: Hữu ích' : 'Đã ghi nhận góp ý để cải thiện'}</span>`;
        if (showToast) showToast('Đã ghi nhận phản hồi!');
      });
    });

    if (window.lucide) lucide.createIcons();
    msgBox.scrollTop = 0;
  }

  function renderRecommendationOutput(rawQ, out) {
    const typeBadgeMap = {
      internal_tool: '<span class="px-1.5 py-0.5 rounded bg-indigo-50 text-indigo-700 text-[10px] font-bold">Công cụ trong web</span>',
      extension: '<span class="px-1.5 py-0.5 rounded bg-amber-50 text-amber-700 text-[10px] font-bold">Tiện ích mở rộng</span>',
      website: '<span class="px-1.5 py-0.5 rounded bg-sky-50 text-sky-700 text-[10px] font-bold">Website</span>'
    };

    const intentHeader = out.intent
      ? `<div class="flex items-center justify-between gap-2">
           <span class="font-bold text-slate-900">Mục tiêu: ${out.intent.label}</span>
           <span class="px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 text-[10px] font-bold shrink-0">Đã xác minh</span>
         </div>`
      : `<div class="font-bold text-slate-900">Không nhận diện được ý định rõ ràng cho "${rawQ}"</div>`;

    const dataGapHtml = (out.data_gap && out.data_gap.has_gap)
      ? `<div class="p-2.5 rounded-xl bg-blue-50 border border-blue-200 text-[11px] text-blue-900 leading-relaxed">
           <b>Giới hạn dữ liệu:</b> ${out.data_gap.reason}
         </div>`
      : '';

    const slotClarifyHtml = (out.missing_slots && out.missing_slots.length && out.slot_options.length)
      ? `<div class="p-2.5 rounded-xl bg-amber-50/80 border border-amber-200 space-y-1.5">
           <div class="text-[11px] font-bold text-amber-900">Chọn điều kiện để lọc chính xác hơn:</div>
           <div class="flex flex-wrap gap-1.5">
             ${out.slot_options.map(opt => `<button type="button" data-orig-query="${rawQ.replace(/"/g, '&quot;')}" data-slot-name="${opt.slot || 'platform'}" data-slot-key="${opt.key}" class="px-2 py-1 rounded-lg bg-white border border-amber-300 hover:bg-amber-100 text-[11px] font-semibold text-amber-900 transition">${opt.label}</button>`).join('')}
           </div>
         </div>`
      : '';

    const cardsHtml = out.results.length
      ? `<div class="space-y-2">
           ${out.results.map(r => {
             const actionBtn = r.resource_type === 'internal_tool'
               ? `<button type="button" data-sh-jump="${r.internal_id}" class="px-2.5 py-1 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-[11px] font-bold shrink-0">Mở ngay</button>`
               : `<a href="${r.official_url}" target="_blank" rel="noopener noreferrer" class="px-2.5 py-1 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-[11px] font-bold shrink-0">Mở trang ↗</a>`;
             return `
               <div class="p-2.5 rounded-xl bg-white border border-slate-200 space-y-1.5 shadow-sm">
                 <div class="flex items-start justify-between gap-2">
                   <div class="min-w-0">
                     <div class="font-bold text-slate-900 text-xs">${r.name}</div>
                     <div class="flex flex-wrap items-center gap-1 mt-0.5">
                       ${typeBadgeMap[r.resource_type] || ''}
                       <span class="text-[10px] text-slate-500">${r.pricing_model}</span>
                     </div>
                   </div>
                   ${actionBtn}
                 </div>
                 <p class="text-[11px] text-slate-600 leading-relaxed">${r.short_description}</p>
                 <div class="text-[10px] text-slate-500 pt-0.5 border-t border-slate-100"><b>Lý do:</b> ${r.reason}</div>
               </div>`;
           }).join('')}
         </div>`
      : `<div class="p-2.5 rounded-xl bg-white border border-slate-200 text-[11px] text-slate-600">
           Không có công cụ phù hợp trong kho nội bộ (hệ thống không hiển thị công cụ ngẫu nhiên khi chưa rõ mục đích). Hãy diễn đạt rõ việc cần làm hoặc bấm tìm kiếm lọc rác bên dưới.
         </div>`;

    const playbookHtml = out.playbook
      ? `<div class="p-2.5 rounded-xl bg-indigo-50/70 border border-indigo-200 space-y-1">
           <div class="text-[11px] font-bold text-indigo-950">${out.playbook.title}</div>
           ${out.playbook.steps.map(s => `<div class="text-[11px] text-slate-700 leading-relaxed">${s}</div>`).join('')}
           ${out.playbook.warnings ? `<div class="text-[10px] text-amber-800 font-semibold pt-0.5">Lưu ý: ${out.playbook.warnings}</div>` : ''}
         </div>`
      : '';

    const googleUrl = `https://www.google.com/search?q=${encodeURIComponent(rawQ + ' -site:pinterest.*')}`;
    const perpUrl = `https://www.perplexity.ai/search?q=${encodeURIComponent(rawQ)}`;

    return `
      ${intentHeader}
      ${dataGapHtml}
      ${slotClarifyHtml}
      ${cardsHtml}
      ${playbookHtml}
      <div class="flex flex-wrap items-center justify-between gap-2 pt-1 border-t border-slate-200/80">
        <div class="flex flex-wrap gap-1.5">
          <a href="${googleUrl}" target="_blank" rel="noopener noreferrer" class="px-2 py-1 rounded-lg bg-white border border-slate-200 text-[10px] font-bold text-slate-700 hover:bg-slate-100">Google (Lọc rác) ↗</a>
          <a href="${perpUrl}" target="_blank" rel="noopener noreferrer" class="px-2 py-1 rounded-lg bg-white border border-slate-200 text-[10px] font-bold text-slate-700 hover:bg-slate-100">Perplexity ↗</a>
        </div>
        <div class="flex items-center gap-1">
          <button type="button" data-fb-vote="up" data-fb-query="${out.query_id}" data-fb-intent="${out.intent ? out.intent.id : ''}" class="px-2 py-1 rounded border border-slate-200 bg-white hover:bg-emerald-50 text-[10px] font-semibold text-slate-600">Hữu ích</button>
          <button type="button" data-fb-vote="down" data-fb-query="${out.query_id}" data-fb-intent="${out.intent ? out.intent.id : ''}" class="px-2 py-1 rounded border border-slate-200 bg-white hover:bg-rose-50 text-[10px] font-semibold text-slate-600">Chưa đúng</button>
        </div>
      </div>`;
  }

  async function handleAsk(rawQuery, explicitSlots) {
    const q = (rawQuery || '').trim();
    if (!q) return;
    const mySeq = ++activeSearchSeq;
    const mode = currentMode;
    const modeLabel = MODE_META[mode].label;

    const slotTags = explicitSlots ? Object.values(explicitSlots).join(', ') : '';
    const userHeader = `<div class="text-[10px] opacity-80 font-semibold mb-0.5">${modeLabel}${slotTags ? ` (${slotTags})` : ''}</div><div>${q}</div>`;
    inputEl.value = '';

    // CHẾ ĐỘ 2: ĐẾM CHỮ CHUYÊN BIỆT
    if (mode === 'wordcount') {
      const words = q.split(/\s+/).filter(Boolean).length;
      const charsWithSpace = q.length;
      const charsNoSpace = q.replace(/\s+/g, '').length;
      const lines = q.split(/\r?\n/).length;
      const sentences = q.split(/[.!?…]+/).filter(s => s.trim().length > 0).length || 1;
      const readSec = Math.max(1, Math.round((words / 200) * 60));

      renderView(userHeader, `
        <div class="font-bold text-slate-900">Thống kê văn bản:</div>
        <div class="grid grid-cols-3 gap-1.5 text-center">
          <div class="p-2 rounded-lg bg-white border border-teal-200"><div class="text-[10px] text-slate-400">Số từ</div><div class="text-sm font-extrabold text-teal-700">${words}</div></div>
          <div class="p-2 rounded-lg bg-white border border-slate-200"><div class="text-[10px] text-slate-400">Ký tự</div><div class="text-sm font-extrabold text-slate-900">${charsWithSpace}</div></div>
          <div class="p-2 rounded-lg bg-white border border-slate-200"><div class="text-[10px] text-slate-400">Không cách</div><div class="text-sm font-extrabold text-slate-900">${charsNoSpace}</div></div>
          <div class="p-2 rounded-lg bg-white border border-slate-200"><div class="text-[10px] text-slate-400">Số câu</div><div class="text-sm font-extrabold text-slate-900">${sentences}</div></div>
          <div class="p-2 rounded-lg bg-white border border-slate-200"><div class="text-[10px] text-slate-400">Số dòng</div><div class="text-sm font-extrabold text-slate-900">${lines}</div></div>
          <div class="p-2 rounded-lg bg-white border border-slate-200"><div class="text-[10px] text-slate-400">Đọc</div><div class="text-sm font-extrabold text-slate-900">${readSec}s</div></div>
        </div>
        <div class="flex flex-wrap gap-1.5 pt-1">
          <button type="button" data-sh-copy="${q.toUpperCase().replace(/"/g, '&quot;')}" class="px-2.5 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-[11px] font-bold">Chép IN HOA</button>
          <button type="button" data-sh-copy="${q.toLowerCase().replace(/"/g, '&quot;')}" class="px-2.5 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-[11px] font-bold">Chép chữ thường</button>
          <button type="button" data-sh-jump="text-tools" data-sh-prefill="${q.replace(/"/g, '&quot;')}" class="px-2.5 py-1.5 rounded-lg bg-teal-600 text-white text-[11px] font-bold">Mở Xử lý Văn bản</button>
        </div>`, explicitSlots);
      return;
    }

    // CHẾ ĐỘ 1: RECOMMENDATION & ASSISTANCE ENGINE
    const transMatch = q.match(/^(?:dịch|dich)\s+(.+)/i);
    if (transMatch && !/^(?:dịch|dich)\s+(?:thuật|tiếng|văn)/i.test(q)) {
      const textToTrans = transMatch[1].trim();
      renderView(userHeader, `<div class="text-slate-500">Đang dịch "${textToTrans}"...</div>`, explicitSlots);
      const isVi = Engine.hasVietnameseAccents(textToTrans);
      const pair = isVi ? 'vi|en' : 'en|vi';
      let translated = '';
      try {
        const res = await fetch(`https://api.mymemory.translated.net/get?q=${encodeURIComponent(textToTrans)}&langpair=${pair}`);
        const data = await res.json();
        translated = data?.responseData?.translatedText || '';
      } catch (e) {}
      if (mySeq !== activeSearchSeq) return; // Bỏ qua kết quả cũ nếu người dùng đã gửi truy vấn mới
      renderView(userHeader, `
        <div class="font-bold text-emerald-900">Bản dịch nhanh (${isVi ? 'Việt → Anh' : 'Anh → Việt'}):</div>
        <div class="p-2.5 rounded-xl bg-white border border-emerald-200 text-xs font-semibold text-slate-800">${translated || 'Không thể kết nối máy chủ dịch, hãy mở mục Dịch thuật bên dưới.'}</div>
        <div class="flex flex-wrap gap-1.5">
          ${translated ? `<button type="button" data-sh-copy="${translated.replace(/"/g, '&quot;')}" class="px-2.5 py-1.5 rounded-lg bg-slate-800 text-white text-[11px] font-bold">Chép bản dịch</button>` : ''}
          <button type="button" data-sh-jump="translator" data-sh-prefill="${textToTrans.replace(/"/g, '&quot;')}" class="px-2.5 py-1.5 rounded-lg bg-emerald-600 text-white text-[11px] font-bold">Mở mục Dịch thuật</button>
        </div>`, explicitSlots);
      return;
    }

    const out = Engine.recommend(q, explicitSlots);

    if (out.symbolic_math) {
      const isFunc = /^y\s*=/.test(out.symbolic_math.toLowerCase());
      renderView(userHeader, `
        <div class="font-bold text-slate-900">${isFunc ? 'Đề xuất công cụ vẽ & khảo sát hàm số:' : 'Đề xuất công cụ giải phương trình:'}</div>
        <div class="p-2.5 rounded-xl bg-white border border-indigo-200 text-xs font-extrabold text-indigo-800 font-mono">${out.symbolic_math}</div>
        <div class="flex flex-wrap gap-1.5 pt-1">
          <a href="https://www.wolframalpha.com/input?i=${encodeURIComponent(out.symbolic_math)}" target="_blank" rel="noopener noreferrer" class="px-2.5 py-1.5 rounded-lg bg-indigo-600 text-white text-[11px] font-bold">Giải từng bước (Wolfram) ↗</a>
          <a href="https://www.desmos.com/calculator" target="_blank" rel="noopener noreferrer" class="px-2.5 py-1.5 rounded-lg bg-white border border-sky-200 text-[11px] font-bold text-sky-700">Vẽ đồ thị (Desmos) ↗</a>
          <button type="button" data-sh-jump="math-sci" class="px-2.5 py-1.5 rounded-lg bg-white border border-slate-200 text-[11px] font-bold text-slate-700">Mở Toán-Lý</button>
        </div>`, explicitSlots);
      return;
    }

    if (out.unit_convert) {
      renderView(userHeader, `
        <div class="font-bold text-slate-900">Quy đổi nhanh:</div>
        <div class="p-2.5 rounded-xl bg-white border border-orange-200 text-sm font-extrabold text-orange-700 font-mono">${out.unit_convert}</div>
        <button type="button" data-sh-jump="converters" class="px-2.5 py-1.5 rounded-lg bg-orange-600 text-white text-[11px] font-bold">Mở Bảng Đổi Đơn vị</button>`, explicitSlots);
      return;
    }

    renderView(userHeader, renderRecommendationOutput(q, out), explicitSlots);
  }

  function renderChips() {
    const chips = CONTEXT_CHIPS[activeToolId] || CONTEXT_CHIPS['home'];
    const chipsEl = document.getElementById('sh-chips');
    chipsEl.innerHTML = chips.map(c => `
      <button type="button" data-sh-chip="${c}" class="px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-indigo-600 hover:text-white text-[11px] font-semibold text-slate-700 transition text-left">
        ${c}
      </button>
    `).join('');
    chipsEl.querySelectorAll('[data-sh-chip]').forEach(b => {
      b.addEventListener('click', () => handleAsk(b.dataset.shChip));
    });
  }

  document.getElementById('ra-send-btn').addEventListener('click', () => handleAsk(inputEl.value));
  inputEl.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleAsk(inputEl.value);
    }
  });

  document.getElementById('ra-clear-btn').addEventListener('click', () => {
    activeSearchSeq++;
    msgBox.innerHTML = `<div class="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 text-xs text-slate-600 leading-relaxed">
      Chọn <b>Đề xuất Web &amp; Công cụ</b> để tìm đúng web sạch, công cụ &amp; phương pháp làm nhanh nhất — hoặc chuyển sang <b>Đếm chữ</b> để thống kê văn bản tức thì.
    </div>`;
  });

  function setPanelOpen(open) {
    if (open) {
      panelEl.classList.remove('hidden', 'lg:hidden');
      panelEl.classList.add('flex');
      openBtn.classList.add('hidden');
      openBtn.classList.remove('inline-flex');
    } else {
      panelEl.classList.add('hidden', 'lg:hidden');
      panelEl.classList.remove('flex');
      openBtn.classList.remove('hidden');
      openBtn.classList.add('inline-flex');
    }
  }

  document.getElementById('ra-collapse-btn').addEventListener('click', () => setPanelOpen(false));
  openBtn.addEventListener('click', () => setPanelOpen(true));

  window.updateSmartHelperContext = function (toolId) {
    activeToolId = toolId;
    const meta = TOOLS_META.find(t => t.id === toolId);
    document.getElementById('ra-context-badge').textContent = meta ? meta.title : 'Tổng quan';
    renderChips();
  };

  setMode('recommend');
  renderChips();
};
