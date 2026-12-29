window.initAiSkills = function () {
  const { AI_SKILLS } = window.APP_DATA;
  const { copyText, removeAccents } = window.AppUtils;

  const BRAND_META = {
    ChatGPT: {
      label: 'ChatGPT (OpenAI)',
      badge: 'bg-emerald-50 text-emerald-800 border-emerald-200',
      iconBg: 'bg-emerald-100 text-emerald-700',
      svg: '<svg class="w-4 h-4 shrink-0" viewBox="0 0 24 24" fill="currentColor"><path d="M22.282 9.821a5.985 5.985 0 0 0-.516-4.91 6.046 6.046 0 0 0-6.51-2.9A6.065 6.065 0 0 0 4.981 4.18a5.985 5.985 0 0 0-3.998 2.9 6.046 6.046 0 0 0 .743 7.097 5.98 5.98 0 0 0 .51 4.911 6.051 6.051 0 0 0 6.515 2.9A5.985 5.985 0 0 0 13.26 24a6.056 6.056 0 0 0 5.772-4.206 5.99 5.99 0 0 0 3.997-2.9 6.056 6.056 0 0 0-.747-7.073zM13.26 22.43a4.476 4.476 0 0 1-2.876-1.04l.141-.081 4.779-2.758a.795.795 0 0 0 .392-.681v-6.737l2.02 1.168a.071.071 0 0 1 .038.052v5.583a4.504 4.504 0 0 1-4.494 4.494zM3.6 18.304a4.47 4.47 0 0 1-.535-3.014l.142.085 4.783 2.759a.771.771 0 0 0 .78 0l5.843-3.369v2.332a.08.08 0 0 1-.033.062L9.74 19.95a4.5 4.5 0 0 1-6.14-1.646zM2.34 7.896a4.485 4.485 0 0 1 2.366-1.973V11.6a.766.766 0 0 0 .388.676l5.815 3.355-2.02 1.168a.076.076 0 0 1-.071 0l-4.83-2.786A4.504 4.504 0 0 1 2.34 7.872zm16.597 3.855l-5.833-3.387L15.119 7.2a.076.076 0 0 1 .071 0l4.83 2.791a4.494 4.494 0 0 1-.676 8.105v-5.678a.79.79 0 0 0-.407-.667zm2.01-3.023l-.141-.085-4.774-2.782a.776.776 0 0 0-.785 0L9.409 9.23V6.897a.066.066 0 0 1 .028-.061l4.83-2.787a4.5 4.5 0 0 1 6.68 4.66zm-12.64 4.135l-2.02-1.164a.08.08 0 0 1-.038-.057V6.075a4.5 4.5 0 0 1 7.375-3.453l-.142.08L8.704 5.46a.795.795 0 0 0-.393.681zm1.097-2.365l2.602-1.5 2.607 1.5v2.999l-2.597 1.5-2.607-1.5z"/></svg>'
    },
    Claude: {
      label: 'Claude (Anthropic)',
      badge: 'bg-orange-50 text-orange-800 border-orange-200',
      iconBg: 'bg-orange-100 text-orange-700',
      svg: '<svg class="w-4 h-4 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M12 2v20"/><path d="M2 12h20"/><path d="m4.93 4.93 14.14 14.14"/><path d="m19.07 4.93-14.14 14.14"/><circle cx="12" cy="12" r="2.5" fill="currentColor"/></svg>'
    },
    Gemini: {
      label: 'Gemini (Google)',
      badge: 'bg-blue-50 text-blue-800 border-blue-200',
      iconBg: 'bg-blue-100 text-blue-700',
      svg: '<svg class="w-4 h-4 shrink-0" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2C12.7 7.4 16.6 11.3 22 12C16.6 12.7 12.7 16.6 12 22C11.3 16.6 7.4 12.7 2 12C7.4 11.3 11.3 7.4 12 2Z"/></svg>'
    },
    GitHub: {
      label: 'GitHub Copilot',
      badge: 'bg-slate-100 text-slate-800 border-slate-300',
      iconBg: 'bg-slate-200 text-slate-800',
      svg: '<svg class="w-4 h-4 shrink-0" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2C6.475 2 2 6.475 2 12a9.994 9.994 0 0 0 6.838 9.488c.5.087.687-.213.687-.476 0-.237-.013-1.024-.013-1.862-2.512.463-3.162-.612-3.362-1.175-.113-.287-.6-1.175-1.025-1.412-.35-.188-.85-.65-.013-.663.788-.012 1.35.725 1.538 1.025.9 1.512 2.338 1.087 2.912.825.088-.65.35-1.087.638-1.337-2.225-.25-4.55-1.113-4.55-4.938 0-1.088.387-1.987 1.025-2.688-.1-.25-.45-1.275.1-2.65 0 0 .837-.262 2.75 1.026a9.28 9.28 0 0 1 2.5-.338c.85 0 1.7.113 2.5.338 1.912-1.3 2.75-1.025 2.75-1.025.55 1.375.2 2.4.1 2.65.637.7 1.025 1.587 1.025 2.687 0 3.838-2.337 4.688-4.562 4.938.362.312.675.912.675 1.85 0 1.337-.013 2.412-.013 2.75 0 .262.188.574.688.474A10.016 10.016 0 0 0 22 12c0-5.525-4.475-10-10-10z"/></svg>'
    },
    Cursor: {
      label: 'Cursor AI IDE',
      badge: 'bg-indigo-50 text-indigo-800 border-indigo-200',
      iconBg: 'bg-indigo-100 text-indigo-700',
      svg: '<svg class="w-4 h-4 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><polygon points="12 2 21 7 21 17 12 22 3 17 3 7 12 2"/><path d="M12 22V12"/><path d="m21 7-9 5-9-5"/><polygon points="12 7 17 10 12 13 7 10" fill="currentColor"/></svg>'
    },
    Perplexity: {
      label: 'Perplexity AI',
      badge: 'bg-teal-50 text-teal-800 border-teal-200',
      iconBg: 'bg-teal-100 text-teal-700',
      svg: '<svg class="w-4 h-4 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2v20"/><path d="M5 7v10l7-5 7 5V7l-7 5-7-5z"/><path d="M3 12h18"/></svg>'
    },
    Midjourney: {
      label: 'Midjourney',
      badge: 'bg-sky-50 text-sky-800 border-sky-200',
      iconBg: 'bg-sky-100 text-sky-700',
      svg: '<svg class="w-4 h-4 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 17c4-8 6-12 8-14 2 4 4 8 8 14H4z"/><path d="M2 20c3-1.5 6-1.5 10 0s7 1.5 10 0"/></svg>'
    },
    'Hugging Face': {
      label: 'Hugging Face',
      badge: 'bg-amber-50 text-amber-800 border-amber-200',
      iconBg: 'bg-amber-100 text-amber-700',
      svg: '<svg class="w-4 h-4 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="9"/><circle cx="9" cy="10" r="1" fill="currentColor"/><circle cx="15" cy="10" r="1" fill="currentColor"/><path d="M8.5 14.5c1 1.5 2.2 2 3.5 2s2.5-.5 3.5-2"/></svg>'
    },
    n8n: {
      label: 'n8n Automation',
      badge: 'bg-rose-50 text-rose-800 border-rose-200',
      iconBg: 'bg-rose-100 text-rose-700',
      svg: '<svg class="w-4 h-4 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="5" cy="12" r="2.5"/><circle cx="19" cy="7" r="2.5"/><circle cx="19" cy="17" r="2.5"/><path d="M7.5 12h4l5-5"/><path d="M11.5 12l5 5"/></svg>'
    },
    'Vercel v0': {
      label: 'Vercel v0',
      badge: 'bg-zinc-100 text-zinc-900 border-zinc-300',
      iconBg: 'bg-zinc-200 text-zinc-900',
      svg: '<svg class="w-4 h-4 shrink-0" viewBox="0 0 24 24" fill="currentColor"><polygon points="12 3 22 20 2 20 12 3"/></svg>'
    }
  };

  const FILTER_DEFS = {
    platform: {
      title: 'Chọn Nền tảng / Hãng AI',
      cols: 'grid-cols-2 sm:grid-cols-3',
      options: [
        { value: 'all', label: 'Tất cả hãng AI', sub: 'Toàn bộ 10 hãng' },
        ...Object.keys(BRAND_META).map((k) => ({ value: k, label: BRAND_META[k].label, sub: `Skill chuẩn ${k}`, brand: k }))
      ]
    },
    source: {
      title: 'Chọn Nguồn Skill',
      cols: 'grid-cols-2',
      options: [
        { value: 'all', label: 'Tất cả nguồn', sub: 'Mở, Pro & Cộng đồng' },
        { value: 'GitHub', label: 'GitHub (Mở)', sub: 'Mã nguồn mở miễn phí' },
        { value: 'Pro', label: 'Gói Pro', sub: 'Chuẩn chuyên gia tối ưu' },
        { value: 'Community', label: 'Cộng đồng', sub: 'Đóng góp thực chiến' }
      ]
    },
    cat: {
      title: 'Chọn Ngành / Lĩnh vực',
      cols: 'grid-cols-2 sm:grid-cols-3',
      options: [
        { value: 'all', label: 'Tất cả ngành', sub: '7 lĩnh vực chuyên sâu' },
        { value: 'Coding', label: 'Lập trình & Data', sub: 'Code, SQL, API, DevOps' },
        { value: 'Game', label: 'Game & 3D', sub: 'Engine, Shader, RPG' },
        { value: 'Media', label: 'Ảnh & Banana 3', sub: 'Poster, Video, Concept' },
        { value: 'Design', label: 'Thiết kế UI/UX', sub: 'Design System, Web/App' },
        { value: 'Agent', label: 'AI Agent', sub: 'Tự động hóa, RAG, Bot' },
        { value: 'Study', label: 'Học tập & Gia sư', sub: 'Ôn thi, Ngoại ngữ, Tóm tắt' },
        { value: 'Content', label: 'Nghiên cứu & Viết', sub: 'SEO, Báo cáo, Marketing' }
      ]
    },
    level: {
      title: 'Chọn Cấp độ sử dụng',
      cols: 'grid-cols-2',
      options: [
        { value: 'all', label: 'Tất cả cấp độ', sub: 'Từ cơ bản đến nâng cao' },
        { value: 'Cơ bản', label: 'Cơ bản', sub: 'Dễ hiểu, dùng ngay' },
        { value: 'Trung cấp', label: 'Trung cấp', sub: 'Quy trình nhiều bước' },
        { value: 'Nâng cao', label: 'Nâng cao', sub: 'Kiến trúc chuyên sâu' }
      ]
    }
  };

  // Thống kê số lượng từng tùy chọn trong 10.000 bộ Skill
  const countsByField = { platform: {}, source: {}, cat: {}, level: {} };
  AI_SKILLS.forEach((s) => {
    countsByField.platform[s.platform] = (countsByField.platform[s.platform] || 0) + 1;
    countsByField.source[s.source] = (countsByField.source[s.source] || 0) + 1;
    countsByField.cat[s.cat] = (countsByField.cat[s.cat] || 0) + 1;
    countsByField.level[s.level] = (countsByField.level[s.level] || 0) + 1;
  });

  const PAGE_SIZE = 36;
  let visibleCount = PAGE_SIZE;
  let currentFiltered = [];

  function closeAllFilterPopovers() {
    Object.keys(FILTER_DEFS).forEach((k) => {
      const pop = document.getElementById(`skill-${k}-popover`);
      if (pop) pop.classList.add('hidden');
    });
  }

  function updateFilterTrigger(key) {
    const def = FILTER_DEFS[key];
    const input = document.getElementById(`skill-${key}`);
    const trigger = document.getElementById(`skill-${key}-trigger`);
    if (!def || !input || !trigger) return;
    const opt = def.options.find((o) => o.value === input.value) || def.options[0];
    const lblEl = trigger.querySelector('[data-sk-lbl]');
    const iconEl = trigger.querySelector('[data-sk-icon]');
    if (lblEl) lblEl.textContent = opt.label;
    if (iconEl && key === 'platform') {
      if (opt.brand && BRAND_META[opt.brand]) {
        iconEl.className = `w-6 h-6 rounded-lg ${BRAND_META[opt.brand].iconBg} flex items-center justify-center shrink-0`;
        iconEl.innerHTML = BRAND_META[opt.brand].svg;
      } else {
        iconEl.className = 'w-6 h-6 rounded-lg bg-violet-100 text-violet-700 flex items-center justify-center shrink-0';
        iconEl.innerHTML = '<svg class="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="4" y="4" width="16" height="16" rx="2"/><rect x="9" y="9" width="6" height="6"/></svg>';
      }
    }
  }

  function renderFilterPopover(key) {
    const def = FILTER_DEFS[key];
    const input = document.getElementById(`skill-${key}`);
    const pop = document.getElementById(`skill-${key}-popover`);
    if (!def || !input || !pop) return;
    const cur = input.value;

    pop.innerHTML = `
      <div class="flex items-center justify-between gap-2 pb-2.5 mb-2.5 border-b border-slate-100">
        <span class="text-xs font-bold text-slate-800">${def.title}</span>
        <span class="text-[11px] font-bold px-2 py-0.5 rounded-full bg-violet-50 text-violet-700">${AI_SKILLS.length.toLocaleString('vi-VN')} Skill</span>
      </div>
      <div class="grid ${def.cols} gap-2">
        ${def.options.map((opt) => {
          const isSel = opt.value === cur;
          const cnt = opt.value === 'all' ? AI_SKILLS.length : (countsByField[key][opt.value] || 0);
          const brandLogo = opt.brand && BRAND_META[opt.brand]
            ? `<span class="w-7 h-7 rounded-lg ${BRAND_META[opt.brand].iconBg} flex items-center justify-center shrink-0">${BRAND_META[opt.brand].svg}</span>`
            : '';
          return `
            <button type="button" data-sk-pick="${opt.value}" class="flex items-center gap-2 p-2.5 rounded-xl border text-left transition ${
              isSel
                ? 'bg-violet-50 border-violet-400 text-violet-950 shadow-xs'
                : 'bg-white border-slate-100 hover:border-violet-200 hover:bg-violet-50/40 text-slate-700'
            }">
              ${brandLogo}
              <span class="min-w-0 flex-1">
                <span class="flex items-center justify-between gap-1">
                  <span class="text-xs font-bold truncate">${opt.label}</span>
                  <span class="text-[10px] font-bold px-1.5 py-0.5 rounded bg-slate-100 text-slate-600 shrink-0">${cnt.toLocaleString('vi-VN')}</span>
                </span>
                <span class="block text-[10px] text-slate-500 truncate mt-0.5">${opt.sub}</span>
              </span>
            </button>
          `;
        }).join('')}
      </div>
    `;

    pop.querySelectorAll('[data-sk-pick]').forEach((btn) => {
      btn.addEventListener('click', () => {
        input.value = btn.getAttribute('data-sk-pick');
        updateFilterTrigger(key);
        if (key === 'platform') renderBrandBar();
        closeAllFilterPopovers();
        visibleCount = PAGE_SIZE;
        renderSkills();
      });
    });
  }

  Object.keys(FILTER_DEFS).forEach((key) => {
    const trigger = document.getElementById(`skill-${key}-trigger`);
    const pop = document.getElementById(`skill-${key}-popover`);
    if (!trigger || !pop) return;
    updateFilterTrigger(key);
    trigger.addEventListener('click', (e) => {
      e.stopPropagation();
      const isOpening = pop.classList.contains('hidden');
      closeAllFilterPopovers();
      if (isOpening) {
        renderFilterPopover(key);
        pop.classList.remove('hidden');
      }
    });
    pop.addEventListener('click', (e) => e.stopPropagation());
  });

  document.addEventListener('click', closeAllFilterPopovers);
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeAllFilterPopovers();
  });

  // Thanh chọn nhanh logo từng hãng AI
  function renderBrandBar() {
    const bar = document.getElementById('skill-brand-bar');
    if (!bar) return;
    const curPlat = document.getElementById('skill-platform').value;
    const chips = [
      { key: 'all', label: 'Tất cả hãng', count: AI_SKILLS.length },
      ...Object.keys(BRAND_META).map((k) => ({ key: k, label: k, count: countsByField.platform[k] || 0 }))
    ];

    bar.innerHTML = chips.map((c) => {
      const isSel = c.key === curPlat;
      const meta = BRAND_META[c.key];
      const logoHtml = meta ? `<span class="inline-flex items-center justify-center">${meta.svg}</span>` : '';
      return `
        <button type="button" data-brand-chip="${c.key}" class="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl border text-xs font-bold transition ${
          isSel
            ? 'bg-violet-600 text-white border-violet-600 shadow-xs'
            : 'bg-white border-slate-200 text-slate-700 hover:border-violet-300 hover:bg-violet-50'
        }">
          ${logoHtml}
          <span>${c.label}</span>
          <span class="text-[10px] px-1.5 py-0.2 rounded-full ${isSel ? 'bg-white/20 text-white' : 'bg-slate-100 text-slate-500'}">${c.count.toLocaleString('vi-VN')}</span>
        </button>
      `;
    }).join('');

    bar.querySelectorAll('[data-brand-chip]').forEach((btn) => {
      btn.addEventListener('click', () => {
        document.getElementById('skill-platform').value = btn.getAttribute('data-brand-chip');
        updateFilterTrigger('platform');
        renderBrandBar();
        visibleCount = PAGE_SIZE;
        renderSkills();
      });
    });
  }

  function renderSkills() {
    const q = removeAccents(document.getElementById('skill-search').value);
    const plat = document.getElementById('skill-platform').value;
    const src = document.getElementById('skill-source').value;
    const cat = document.getElementById('skill-cat').value;
    const lvl = document.getElementById('skill-level').value;

    currentFiltered = AI_SKILLS.filter((s) => {
      if (plat !== 'all' && s.platform !== plat) return false;
      if (src !== 'all' && s.source !== src) return false;
      if (cat !== 'all' && s.cat !== cat) return false;
      if (lvl !== 'all' && s.level !== lvl) return false;
      if (q) {
        const hay = removeAccents(`${s.name} ${s.platform} ${s.desc} ${s.cat} ${s.prompt}`);
        if (!hay.includes(q)) return false;
      }
      return true;
    }).sort((a, b) => b.stars - a.stars);

    document.getElementById('skill-count').textContent = `Tìm thấy ${currentFiltered.length.toLocaleString('vi-VN')} / ${AI_SKILLS.length.toLocaleString('vi-VN')} bộ Skill`;

    const badgeColor = { GitHub: 'bg-slate-900 text-white', Pro: 'bg-amber-100 text-amber-800', Community: 'bg-violet-100 text-violet-800' };
    const grid = document.getElementById('skill-grid');

    if (currentFiltered.length === 0) {
      grid.innerHTML = '<div class="col-span-full bg-white rounded-2xl border border-slate-200 p-8 text-center text-sm text-slate-500">Không có bộ skill nào khớp với bộ lọc hiện tại.</div>';
      return;
    }

    const slice = currentFiltered.slice(0, visibleCount);
    const cardsHtml = slice.map((s, idx) => {
      const brand = BRAND_META[s.platform] || {
        badge: 'bg-slate-100 text-slate-700 border-slate-200',
        iconBg: 'bg-slate-200 text-slate-700',
        svg: '<svg class="w-4 h-4 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9"/></svg>'
      };
      return `
        <div class="bg-white rounded-2xl border border-slate-200 p-5 flex flex-col justify-between hover:border-violet-300 transition shadow-sm">
          <div>
            <div class="flex items-center justify-between gap-2 mb-2.5">
              <div class="flex flex-wrap items-center gap-1.5">
                <span class="inline-flex items-center gap-1.5 pl-1.5 pr-2.5 py-0.5 rounded-full text-[11px] font-bold border ${brand.badge}">
                  <span class="w-5 h-5 rounded-full ${brand.iconBg} inline-flex items-center justify-center">${brand.svg}</span>
                  ${s.platform}
                </span>
                <span class="px-2 py-0.5 rounded-full text-[11px] font-bold ${badgeColor[s.source] || 'bg-slate-100 text-slate-700'}">${s.source}</span>
                <span class="px-2 py-0.5 rounded-full text-[11px] font-semibold bg-slate-100 text-slate-600">${s.level}</span>
              </div>
              <span class="text-xs font-bold text-amber-500 shrink-0">★ ${s.stars}%</span>
            </div>
            <h3 class="text-base font-bold text-slate-900 leading-snug">${s.name}</h3>
            <p class="text-xs text-slate-600 mt-1.5 leading-relaxed">${s.desc}</p>
            <div class="mt-3 p-2.5 rounded-xl bg-violet-50/60 border border-violet-100 text-[11px] text-violet-900 leading-relaxed">
              <span class="font-bold">Cách dùng / Prompt mẫu:</span> ${s.prompt}
            </div>
          </div>
          <div class="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
            <code class="text-[11px] bg-slate-100 text-slate-700 px-2.5 py-1.5 rounded-lg truncate flex-1 font-mono">${s.cmd}</code>
            <button type="button" data-copy-prompt="${idx}" class="px-2.5 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold shrink-0 transition">
              Chép Prompt
            </button>
            <button type="button" data-copy-skill="${idx}" class="px-3 py-1.5 rounded-lg bg-violet-600 hover:bg-violet-700 text-white text-xs font-bold shrink-0 transition">
              Chép Lệnh
            </button>
          </div>
        </div>
      `;
    }).join('');

    const remaining = currentFiltered.length - slice.length;
    const moreHtml = remaining > 0
      ? `<div class="col-span-full flex justify-center pt-2">
           <button id="skill-load-more" type="button" class="px-5 py-2.5 rounded-xl bg-violet-600 hover:bg-violet-700 text-white text-xs font-bold shadow-sm transition">
             Xem thêm ${Math.min(PAGE_SIZE, remaining)} bộ Skill (còn ${remaining.toLocaleString('vi-VN')} bộ)
           </button>
         </div>`
      : '';

    grid.innerHTML = cardsHtml + moreHtml;

    const moreBtn = document.getElementById('skill-load-more');
    if (moreBtn) {
      moreBtn.addEventListener('click', () => {
        visibleCount += PAGE_SIZE;
        renderSkills();
      });
    }

    grid.querySelectorAll('[data-copy-skill]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const item = currentFiltered[Number(btn.dataset.copySkill)];
        if (item) copyText(item.cmd, `Đã sao chép "${item.cmd}"!`);
      });
    });
    grid.querySelectorAll('[data-copy-prompt]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const item = currentFiltered[Number(btn.dataset.copyPrompt)];
        if (item) copyText(item.prompt, `Đã sao chép Prompt "${item.name}"!`);
      });
    });
  }

  document.getElementById('skill-search').addEventListener('input', () => {
    visibleCount = PAGE_SIZE;
    renderSkills();
  });

  renderBrandBar();
  renderSkills();
};
