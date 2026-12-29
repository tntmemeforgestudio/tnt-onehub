window.initScience = function () {
  const { UNIT_DATA, UNIT_META } = window.APP_DATA;
  const { copyText, escapeHtml } = window.AppUtils;

  function updateTemp(from) {
    const cEl = document.getElementById('temp-c');
    const fEl = document.getElementById('temp-f');
    const kEl = document.getElementById('temp-k');
    const rEl = document.getElementById('temp-r');
    const val = parseFloat(document.getElementById('temp-' + from).value);
    if (isNaN(val)) return;
    let c = from === 'c' ? val : from === 'f' ? (val - 32) * 5 / 9 : from === 'k' ? val - 273.15 : (val - 491.67) * 5 / 9;
    if (from !== 'c') cEl.value = Number(c.toFixed(2));
    if (from !== 'f') fEl.value = Number((c * 9 / 5 + 32).toFixed(2));
    if (from !== 'k') kEl.value = Number((c + 273.15).toFixed(2));
    if (from !== 'r') rEl.value = Number(((c + 273.15) * 9 / 5).toFixed(2));
  }
  ['c', 'f', 'k', 'r'].forEach(u => document.getElementById('temp-' + u).addEventListener('input', () => updateTemp(u)));

  // 18-Category Unit Converter with Card-Grid Popover & Live All-Units Grid
  let activeCat = 'length';
  const catTrigger = document.getElementById('unit-cat-trigger');
  const catPopover = document.getElementById('unit-cat-popover');
  const val1El = document.getElementById('unit-val-1');
  const val2El = document.getElementById('unit-val-2');
  const sel1El = document.getElementById('unit-sel-1');
  const sel2El = document.getElementById('unit-sel-2');
  const allGridEl = document.getElementById('unit-all-grid');

  function formatUnitNumber(num) {
    if (!isFinite(num)) return '';
    if (num === 0) return '0';
    const abs = Math.abs(num);
    if (abs >= 1e9 || abs < 1e-5) return Number(num.toPrecision(6)).toExponential(4).replace(/\.?0+e/, 'e');
    return String(Number(num.toPrecision(7)));
  }

  function convertValue(cat, val, fromUnit, toUnit) {
    if (isNaN(val)) return NaN;
    if (cat === 'fuel') {
      if (val <= 0) return 0;
      const fMap = UNIT_DATA.fuel;
      const fFrom = fMap[fromUnit];
      const fTo = fMap[toUnit];
      // Normalize to km/L first
      let kmPerL = val;
      if (fFrom === 'l_100km') kmPerL = 100 / val;
      else if (fFrom === 'mpg_us') kmPerL = val * 0.425143707;
      else if (fFrom === 'mpg_uk') kmPerL = val * 0.35400619;

      if (fTo === 'km_l') return kmPerL;
      if (fTo === 'l_100km') return kmPerL > 0 ? 100 / kmPerL : 0;
      if (fTo === 'mpg_us') return kmPerL / 0.425143707;
      if (fTo === 'mpg_uk') return kmPerL / 0.35400619;
      return kmPerL;
    }
    const table = UNIT_DATA[cat];
    return (val * table[fromUnit]) / table[toUnit];
  }

  function renderCategoryTrigger() {
    const meta = (UNIT_META || []).find(m => m.id === activeCat) || { name: 'Độ dài', hint: '' };
    const nameEl = catTrigger.querySelector('[data-cat-name]');
    const countEl = catTrigger.querySelector('[data-cat-count]');
    if (nameEl) nameEl.textContent = meta.name;
    if (countEl) countEl.textContent = `${Object.keys(UNIT_DATA[activeCat]).length} đơn vị`;
  }

  function renderCategoryPopover(filter = '') {
    const q = filter.trim().toLowerCase();
    const list = (UNIT_META || []).filter(m => !q || m.name.toLowerCase().includes(q) || m.hint.toLowerCase().includes(q));
    catPopover.innerHTML = `
      <div class="mb-2.5 flex items-center gap-2">
        <input id="unit-cat-search" type="text" value="${escapeHtml(filter)}" placeholder="Tìm nhóm đơn vị (vd: diện tích, sào, mạng, lực)..." class="w-full px-3 py-1.5 rounded-lg border border-slate-200 text-xs focus:outline-none focus:border-indigo-400" />
      </div>
      <div class="grid grid-cols-2 sm:grid-cols-3 gap-2">
        ${list.map(m => {
          const isAct = m.id === activeCat;
          const cnt = Object.keys(UNIT_DATA[m.id] || {}).length;
          return `
            <button type="button" data-pick-cat="${m.id}" class="text-left p-2.5 rounded-xl border transition ${isAct ? 'border-indigo-500 bg-indigo-50/70' : 'border-slate-200 hover:border-indigo-300 hover:bg-slate-50'}">
              <div class="flex items-center justify-between gap-1">
                <span class="text-xs font-bold text-slate-900 truncate">${escapeHtml(m.name)}</span>
                <span class="text-[10px] font-semibold px-1.5 py-0.5 rounded bg-slate-100 text-slate-600">${cnt}</span>
              </div>
              <div class="text-[10px] text-slate-500 truncate mt-0.5">${escapeHtml(m.hint)}</div>
            </button>
          `;
        }).join('')}
      </div>
    `;

    const searchInput = catPopover.querySelector('#unit-cat-search');
    if (searchInput) {
      searchInput.addEventListener('input', (e) => {
        renderCategoryPopover(e.target.value);
        const again = catPopover.querySelector('#unit-cat-search');
        if (again) {
          again.focus();
          again.setSelectionRange(again.value.length, again.value.length);
        }
      });
    }

    catPopover.querySelectorAll('[data-pick-cat]').forEach(btn => {
      btn.addEventListener('click', () => {
        activeCat = btn.dataset.pickCat;
        catPopover.classList.add('hidden');
        populateUnits();
      });
    });
  }

  function populateUnits() {
    renderCategoryTrigger();
    const keys = Object.keys(UNIT_DATA[activeCat]);
    sel1El.innerHTML = keys.map(k => `<option value="${escapeHtml(k)}">${escapeHtml(k)}</option>`).join('');
    sel2El.innerHTML = keys.map(k => `<option value="${escapeHtml(k)}">${escapeHtml(k)}</option>`).join('');
    if (keys.length > 1) sel2El.selectedIndex = 1;
    convertUnits();
  }

  function convertUnits() {
    const v1 = parseFloat(val1El.value);
    const u1 = sel1El.value;
    const u2 = sel2El.value;
    if (isNaN(v1)) {
      val2El.value = '';
      allGridEl.innerHTML = '<div class="col-span-full text-xs text-slate-400">Nhập giá trị ở ô bên trái để quy đổi sang toàn bộ đơn vị.</div>';
      return;
    }
    const res = convertValue(activeCat, v1, u1, u2);
    val2El.value = formatUnitNumber(res);

    const keys = Object.keys(UNIT_DATA[activeCat]);
    allGridEl.innerHTML = keys.map(k => {
      const out = formatUnitNumber(convertValue(activeCat, v1, u1, k));
      const isHighlight = k === u2;
      return `
        <button type="button" data-copy-unit="${escapeHtml(out + ' ' + k)}" title="Bấm để sao chép" class="text-left p-2.5 rounded-xl border transition ${isHighlight ? 'border-indigo-400 bg-indigo-50/70' : 'border-slate-200 bg-slate-50/60 hover:border-indigo-300 hover:bg-white'}">
          <div class="text-[11px] font-semibold text-slate-500 truncate">${escapeHtml(k)}</div>
          <div class="text-sm font-extrabold text-slate-900 font-mono truncate mt-0.5">${escapeHtml(out)}</div>
        </button>
      `;
    }).join('');

    allGridEl.querySelectorAll('[data-copy-unit]').forEach(btn => {
      btn.addEventListener('click', () => copyText(btn.dataset.copyUnit, `Đã sao chép: ${btn.dataset.copyUnit}`));
    });
  }

  catTrigger.addEventListener('click', (e) => {
    e.stopPropagation();
    const isHidden = catPopover.classList.contains('hidden');
    if (isHidden) {
      renderCategoryPopover('');
      catPopover.classList.remove('hidden');
    } else {
      catPopover.classList.add('hidden');
    }
  });

  document.addEventListener('click', (e) => {
    if (!catPopover.contains(e.target) && !catTrigger.contains(e.target)) {
      catPopover.classList.add('hidden');
    }
  });

  document.getElementById('unit-swap-btn').addEventListener('click', () => {
    const tmp = sel1El.value;
    sel1El.value = sel2El.value;
    sel2El.value = tmp;
    convertUnits();
  });

  document.getElementById('unit-copy-btn').addEventListener('click', () => {
    const out = val2El.value;
    if (!out) return;
    copyText(`${out} ${sel2El.value}`, `Đã sao chép: ${out} ${sel2El.value}`);
  });

  val1El.addEventListener('input', convertUnits);
  sel1El.addEventListener('change', convertUnits);
  sel2El.addEventListener('change', convertUnits);
  populateUnits();
};
