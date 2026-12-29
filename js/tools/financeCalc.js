window.initFinanceCalc = function () {
  const { escapeHtml, copyText } = window.AppUtils;

  const CURRENCIES = [
    { code: 'VND', flag: '🇻🇳', sym: '₫', name: 'Việt Nam Đồng', rate: 25450, dec: 0, defLoan: 200000000, defSave: 50000000, defMonthly: 5000000 },
    { code: 'USD', flag: '🇺🇸', sym: '$', name: 'Đô la Mỹ', rate: 1, dec: 2, defLoan: 20000, defSave: 5000, defMonthly: 500 },
    { code: 'EUR', flag: '🇪🇺', sym: '€', name: 'Euro', rate: 0.92, dec: 2, defLoan: 20000, defSave: 5000, defMonthly: 500 },
    { code: 'GBP', flag: '🇬🇧', sym: '£', name: 'Bảng Anh', rate: 0.79, dec: 2, defLoan: 15000, defSave: 4000, defMonthly: 400 },
    { code: 'JPY', flag: '🇯🇵', sym: '¥', name: 'Yên Nhật', rate: 151.5, dec: 0, defLoan: 2000000, defSave: 500000, defMonthly: 50000 },
    { code: 'KRW', flag: '🇰🇷', sym: '₩', name: 'Won Hàn Quốc', rate: 1385, dec: 0, defLoan: 20000000, defSave: 5000000, defMonthly: 500000 },
    { code: 'CNY', flag: '🇨🇳', sym: '¥', name: 'Nhân dân tệ', rate: 7.24, dec: 2, defLoan: 100000, defSave: 30000, defMonthly: 3000 },
    { code: 'SGD', flag: '🇸🇬', sym: 'S$', name: 'Đô la Singapore', rate: 1.34, dec: 2, defLoan: 25000, defSave: 6000, defMonthly: 600 },
    { code: 'AUD', flag: '🇦🇺', sym: 'A$', name: 'Đô la Úc', rate: 1.53, dec: 2, defLoan: 30000, defSave: 8000, defMonthly: 800 },
    { code: 'CAD', flag: '🇨🇦', sym: 'C$', name: 'Đô la Canada', rate: 1.39, dec: 2, defLoan: 25000, defSave: 7000, defMonthly: 700 },
    { code: 'CHF', flag: '🇨🇭', sym: 'Fr', name: 'Franc Thụy Sĩ', rate: 0.88, dec: 2, defLoan: 20000, defSave: 5000, defMonthly: 500 },
    { code: 'THB', flag: '🇹🇭', sym: '฿', name: 'Baht Thái Lan', rate: 34.6, dec: 2, defLoan: 500000, defSave: 100000, defMonthly: 10000 },
    { code: 'TWD', flag: '🇹🇼', sym: 'NT$', name: 'Đài tệ mới', rate: 32.3, dec: 0, defLoan: 500000, defSave: 100000, defMonthly: 10000 },
    { code: 'HKD', flag: '🇭🇰', sym: 'HK$', name: 'Đô la Hồng Kông', rate: 7.78, dec: 2, defLoan: 150000, defSave: 40000, defMonthly: 4000 },
    { code: 'MYR', flag: '🇲🇾', sym: 'RM', name: 'Ringgit Malaysia', rate: 4.46, dec: 2, defLoan: 80000, defSave: 20000, defMonthly: 2000 },
    { code: 'IDR', flag: '🇮🇩', sym: 'Rp', name: 'Rupiah Indonesia', rate: 15850, dec: 0, defLoan: 150000000, defSave: 40000000, defMonthly: 4000000 },
    { code: 'PHP', flag: '🇵🇭', sym: '₱', name: 'Peso Philippines', rate: 58.6, dec: 2, defLoan: 500000, defSave: 100000, defMonthly: 10000 },
    { code: 'INR', flag: '🇮🇳', sym: '₹', name: 'Rupee Ấn Độ', rate: 84.4, dec: 2, defLoan: 1000000, defSave: 250000, defMonthly: 25000 },
    { code: 'NZD', flag: '🇳🇿', sym: 'NZ$', name: 'Đô la New Zealand', rate: 1.69, dec: 2, defLoan: 30000, defSave: 8000, defMonthly: 800 },
    { code: 'AED', flag: '🇦🇪', sym: 'د.إ', name: 'Dirham UAE', rate: 3.67, dec: 2, defLoan: 70000, defSave: 20000, defMonthly: 2000 },
    { code: 'SAR', flag: '🇸🇦', sym: '﷼', name: 'Riyal Ả Rập Xê Út', rate: 3.75, dec: 2, defLoan: 75000, defSave: 20000, defMonthly: 2000 },
    { code: 'SEK', flag: '🇸🇪', sym: 'kr', name: 'Krona Thụy Điển', rate: 10.9, dec: 2, defLoan: 200000, defSave: 50000, defMonthly: 5000 },
    { code: 'NOK', flag: '🇳🇴', sym: 'kr', name: 'Krone Na Uy', rate: 11.0, dec: 2, defLoan: 200000, defSave: 50000, defMonthly: 5000 },
    { code: 'DKK', flag: '🇩🇰', sym: 'kr', name: 'Krone Đan Mạch', rate: 6.88, dec: 2, defLoan: 140000, defSave: 35000, defMonthly: 3500 },
    { code: 'PLN', flag: '🇵🇱', sym: 'zł', name: 'Zloty Ba Lan', rate: 4.05, dec: 2, defLoan: 80000, defSave: 20000, defMonthly: 2000 },
    { code: 'CZK', flag: '🇨🇿', sym: 'Kč', name: 'Koruna Séc', rate: 23.8, dec: 2, defLoan: 450000, defSave: 100000, defMonthly: 10000 },
    { code: 'TRY', flag: '🇹🇷', sym: '₺', name: 'Lira Thổ Nhĩ Kỳ', rate: 34.5, dec: 2, defLoan: 500000, defSave: 100000, defMonthly: 10000 },
    { code: 'BRL', flag: '🇧🇷', sym: 'R$', name: 'Real Brazil', rate: 5.8, dec: 2, defLoan: 100000, defSave: 25000, defMonthly: 2500 },
    { code: 'MXN', flag: '🇲🇽', sym: 'MX$', name: 'Peso Mexico', rate: 20.4, dec: 2, defLoan: 300000, defSave: 80000, defMonthly: 8000 },
    { code: 'ZAR', flag: '🇿🇦', sym: 'R', name: 'Rand Nam Phi', rate: 18.1, dec: 2, defLoan: 300000, defSave: 80000, defMonthly: 8000 },
    { code: 'RUB', flag: '🇷🇺', sym: '₽', name: 'Rúp Nga', rate: 98.5, dec: 2, defLoan: 1500000, defSave: 400000, defMonthly: 40000 },
    { code: 'ILS', flag: '🇮🇱', sym: '₪', name: 'Shekel Israel', rate: 3.72, dec: 2, defLoan: 70000, defSave: 20000, defMonthly: 2000 },
    { code: 'LAK', flag: '🇱🇦', sym: '₭', name: 'Kip Lào', rate: 21900, dec: 0, defLoan: 300000000, defSave: 80000000, defMonthly: 8000000 },
    { code: 'KHR', flag: '🇰🇭', sym: '៛', name: 'Riel Campuchia', rate: 4060, dec: 0, defLoan: 80000000, defSave: 20000000, defMonthly: 2000000 },
    { code: 'BND', flag: '🇧🇳', sym: 'B$', name: 'Đô la Brunei', rate: 1.34, dec: 2, defLoan: 25000, defSave: 6000, defMonthly: 600 },
    { code: 'MMK', flag: '🇲🇲', sym: 'K', name: 'Kyat Myanmar', rate: 2100, dec: 0, defLoan: 40000000, defSave: 10000000, defMonthly: 1000000 }
  ];

  const getCur = (code) => CURRENCIES.find(c => c.code === code) || CURRENCIES[0];

  function fmtMoney(n, code = 'VND') {
    if (!isFinite(n)) return '0';
    const c = getCur(code);
    const val = c.dec === 0 ? Math.round(n) : Number(n.toFixed(c.dec));
    const numStr = val.toLocaleString('en-US', { minimumFractionDigits: c.dec, maximumFractionDigits: c.dec });
    return (c.code === 'VND' || c.code === 'LAK' || c.code === 'KHR') ? `${numStr} ${c.sym}` : `${c.sym}${numStr}`;
  }

  // Reusable Custom Currency Card-Grid Popover
  function bindCurrencyPopover(triggerId, popoverId, initialCode, onPick) {
    let selected = initialCode;
    const trigger = document.getElementById(triggerId);
    const popover = document.getElementById(popoverId);

    function updateTrigger() {
      const c = getCur(selected);
      const fl = trigger.querySelector('[data-cur-flag]');
      const cd = trigger.querySelector('[data-cur-code]');
      const nm = trigger.querySelector('[data-cur-name]');
      if (fl) fl.textContent = c.flag;
      if (cd) cd.textContent = c.code;
      if (nm) nm.textContent = c.name;
    }

    function renderPop(filter = '') {
      const q = filter.trim().toLowerCase();
      const list = CURRENCIES.filter(c => !q || c.code.toLowerCase().includes(q) || c.name.toLowerCase().includes(q));
      popover.innerHTML = `
        <input type="text" data-cur-search value="${escapeHtml(filter)}" placeholder="Tìm tiền tệ (vd: USD, EUR, JPY, VND, bảng Anh)..." class="w-full px-3 py-1.5 mb-2.5 rounded-lg border border-slate-200 text-xs focus:outline-none focus:border-emerald-500" />
        <div class="grid grid-cols-2 sm:grid-cols-3 gap-1.5">
          ${list.map(c => {
            const act = c.code === selected;
            return `
              <button type="button" data-pick-cur="${c.code}" class="flex items-center gap-2 p-2 rounded-xl border text-left transition ${act ? 'border-emerald-500 bg-emerald-50/70' : 'border-slate-200 hover:border-emerald-300 hover:bg-slate-50'}">
                <span class="text-base leading-none shrink-0">${c.flag}</span>
                <div class="min-w-0">
                  <div class="text-xs font-extrabold text-slate-900">${c.code} <span class="text-slate-400 font-normal">${c.sym}</span></div>
                  <div class="text-[10px] text-slate-500 truncate">${escapeHtml(c.name)}</div>
                </div>
              </button>
            `;
          }).join('')}
        </div>
      `;

      const sInp = popover.querySelector('[data-cur-search]');
      if (sInp) {
        sInp.addEventListener('input', (e) => {
          renderPop(e.target.value);
          const again = popover.querySelector('[data-cur-search]');
          if (again) { again.focus(); again.setSelectionRange(again.value.length, again.value.length); }
        });
      }
      popover.querySelectorAll('[data-pick-cur]').forEach(btn => {
        btn.addEventListener('click', () => {
          selected = btn.dataset.pickCur;
          popover.classList.add('hidden');
          updateTrigger();
          onPick(selected);
        });
      });
    }

    trigger.addEventListener('click', (e) => {
      e.stopPropagation();
      const willOpen = popover.classList.contains('hidden');
      document.querySelectorAll('.fin-cur-pop').forEach(p => p.classList.add('hidden'));
      if (willOpen) {
        renderPop('');
        popover.classList.remove('hidden');
      }
    });
    document.addEventListener('click', (e) => {
      if (!popover.contains(e.target) && !trigger.contains(e.target)) popover.classList.add('hidden');
    });

    updateTrigger();
    return {
      get: () => selected,
      set: (code) => { selected = code; updateTrigger(); }
    };
  }

  // Sub-tab switching
  const tabs = document.querySelectorAll('[data-fin-tab]');
  const panels = document.querySelectorAll('.fin-subpanel');
  tabs.forEach(btn => {
    btn.addEventListener('click', () => {
      const target = btn.dataset.finTab;
      tabs.forEach(b => {
        b.className = b.dataset.finTab === target
          ? 'px-4 py-2 rounded-xl text-xs font-bold bg-emerald-600 text-white shadow-sm'
          : 'px-4 py-2 rounded-xl text-xs font-bold bg-white border border-slate-200 text-slate-700 hover:bg-slate-50';
      });
      panels.forEach(p => p.classList.toggle('hidden', p.id !== 'fin-panel-' + target));
    });
  });

  // 1. Loan & Compound Interest Calculator (Multi-Currency!)
  let finMode = 'loan';
  let loanMethod = 'reducing';
  let intCurrency = 'USD';

  const intCurCtrl = bindCurrencyPopover('fin-int-cur-trigger', 'fin-int-cur-pop', intCurrency, (code) => {
    intCurrency = code;
    const c = getCur(code);
    document.getElementById('fin-loan-amt').value = c.defLoan;
    document.getElementById('fin-save-init').value = c.defSave;
    document.getElementById('fin-save-monthly').value = c.defMonthly;
    updateIntLabels();
    calcInterest();
  });

  function updateIntLabels() {
    const c = getCur(intCurrency);
    document.getElementById('fin-loan-amt-lbl').textContent = `Số tiền vay (${c.code} ${c.sym})`;
    document.getElementById('fin-save-init-lbl').textContent = `Vốn ban đầu (${c.code} ${c.sym})`;
    document.getElementById('fin-save-monthly-lbl').textContent = `Góp thêm mỗi tháng (${c.code} ${c.sym})`;
  }

  const modeBtns = document.querySelectorAll('[data-fin-mode]');
  modeBtns.forEach(b => {
    b.addEventListener('click', () => {
      finMode = b.dataset.finMode;
      modeBtns.forEach(x => {
        x.className = x.dataset.finMode === finMode
          ? 'px-3.5 py-1.5 rounded-lg text-xs font-bold bg-slate-900 text-white'
          : 'px-3.5 py-1.5 rounded-lg text-xs font-bold bg-slate-100 text-slate-600 hover:bg-slate-200';
      });
      document.getElementById('fin-loan-box').classList.toggle('hidden', finMode !== 'loan');
      document.getElementById('fin-save-box').classList.toggle('hidden', finMode !== 'save');
      calcInterest();
    });
  });

  const methodBtns = document.querySelectorAll('[data-loan-method]');
  methodBtns.forEach(b => {
    b.addEventListener('click', () => {
      loanMethod = b.dataset.loanMethod;
      methodBtns.forEach(x => {
        x.className = x.dataset.loanMethod === loanMethod
          ? 'flex-1 py-2 rounded-lg text-xs font-bold bg-emerald-600 text-white'
          : 'flex-1 py-2 rounded-lg text-xs font-bold bg-slate-100 text-slate-600 hover:bg-slate-200';
      });
      calcInterest();
    });
  });

  function calcInterest() {
    if (finMode === 'loan') {
      const principal = Math.max(0, Number(document.getElementById('fin-loan-amt').value) || 0);
      const rateYear = Math.max(0, Number(document.getElementById('fin-loan-rate').value) || 0);
      const months = Math.max(1, Math.min(360, Math.round(Number(document.getElementById('fin-loan-months').value) || 12)));
      const r = rateYear / 100 / 12;

      let rows = [];
      let totalInterest = 0;
      let totalPay = 0;
      let firstMonth = 0;
      let lastMonth = 0;

      if (loanMethod === 'reducing') {
        const prinMonthly = principal / months;
        let rem = principal;
        for (let m = 1; m <= months; m++) {
          const interest = rem * r;
          const pay = prinMonthly + interest;
          rem = Math.max(0, rem - prinMonthly);
          totalInterest += interest;
          totalPay += pay;
          if (m === 1) firstMonth = pay;
          if (m === months) lastMonth = pay;
          if (m <= 60) rows.push({ m, prin: prinMonthly, interest, pay, rem });
        }
      } else {
        const emi = r === 0 ? principal / months : (principal * r * Math.pow(1 + r, months)) / (Math.pow(1 + r, months) - 1);
        let rem = principal;
        for (let m = 1; m <= months; m++) {
          const interest = rem * r;
          const prinMonthly = emi - interest;
          rem = Math.max(0, rem - prinMonthly);
          totalInterest += interest;
          totalPay += emi;
          if (m === 1) firstMonth = emi;
          if (m === months) lastMonth = emi;
          if (m <= 60) rows.push({ m, prin: prinMonthly, interest, pay: emi, rem });
        }
      }

      document.getElementById('fin-loan-first').textContent = fmtMoney(firstMonth, intCurrency);
      document.getElementById('fin-loan-last').textContent = fmtMoney(lastMonth, intCurrency);
      document.getElementById('fin-loan-int').textContent = fmtMoney(totalInterest, intCurrency);
      document.getElementById('fin-loan-total').textContent = fmtMoney(totalPay, intCurrency);

      const tbody = document.getElementById('fin-loan-tbody');
      tbody.innerHTML = rows.map(row => `
        <tr class="border-b border-slate-100 hover:bg-slate-50">
          <td class="py-2 px-3 font-semibold text-slate-700">Tháng ${row.m}</td>
          <td class="py-2 px-3 text-right font-mono">${fmtMoney(row.prin, intCurrency)}</td>
          <td class="py-2 px-3 text-right font-mono text-amber-700">${fmtMoney(row.interest, intCurrency)}</td>
          <td class="py-2 px-3 text-right font-mono font-bold text-slate-900">${fmtMoney(row.pay, intCurrency)}</td>
          <td class="py-2 px-3 text-right font-mono text-slate-500">${fmtMoney(row.rem, intCurrency)}</td>
        </tr>
      `).join('') + (months > 60 ? `<tr><td colspan="5" class="py-2 px-3 text-center text-xs text-slate-400">Hiển thị 60 tháng đầu (tổng ${months} tháng)</td></tr>` : '');
    } else {
      const init = Math.max(0, Number(document.getElementById('fin-save-init').value) || 0);
      const monthly = Math.max(0, Number(document.getElementById('fin-save-monthly').value) || 0);
      const rateYear = Math.max(0, Number(document.getElementById('fin-save-rate').value) || 0);
      const years = Math.max(1, Math.min(40, Math.round(Number(document.getElementById('fin-save-years').value) || 5)));
      const r = rateYear / 100 / 12;

      let balance = init;
      let totalContrib = init;
      const yearlyData = [];

      for (let y = 1; y <= years; y++) {
        for (let m = 1; m <= 12; m++) {
          balance = (balance + monthly) * (1 + r);
          totalContrib += monthly;
        }
        yearlyData.push({ y, total: balance, contrib: totalContrib, profit: balance - totalContrib });
      }

      document.getElementById('fin-save-total').textContent = fmtMoney(balance, intCurrency);
      document.getElementById('fin-save-contrib').textContent = fmtMoney(totalContrib, intCurrency);
      document.getElementById('fin-save-profit').textContent = fmtMoney(balance - totalContrib, intCurrency);

      const maxVal = Math.max(1, ...yearlyData.map(d => d.total));
      document.getElementById('fin-save-chart').innerHTML = yearlyData.map(d => {
        const pctContrib = Math.round((d.contrib / maxVal) * 100);
        const pctProfit = Math.max(0, Math.round((d.profit / maxVal) * 100));
        return `
          <div class="flex items-center gap-3 text-xs">
            <span class="w-14 font-semibold text-slate-600 shrink-0">Năm ${d.y}</span>
            <div class="flex-1 h-5 bg-slate-100 rounded-md overflow-hidden flex">
              <div class="bg-sky-500 h-full" style="width:${pctContrib}%"></div>
              <div class="bg-emerald-500 h-full" style="width:${pctProfit}%"></div>
            </div>
            <span class="w-36 text-right font-mono font-bold text-slate-800 shrink-0">${fmtMoney(d.total, intCurrency)}</span>
          </div>
        `;
      }).join('');
    }
  }

  ['fin-loan-amt', 'fin-loan-rate', 'fin-loan-months', 'fin-save-init', 'fin-save-monthly', 'fin-save-rate', 'fin-save-years'].forEach(id => {
    const el = document.getElementById(id);
    if (el) el.addEventListener('input', calcInterest);
  });

  // 2. International Currency Converter (36+ Currencies with Flag Emojis & Popovers)
  const curAmt = document.getElementById('fin-cur-amt');
  const curOut = document.getElementById('fin-cur-out');
  const curStatus = document.getElementById('fin-cur-status');

  const fromCtrl = bindCurrencyPopover('fin-cur-from-trigger', 'fin-cur-from-pop', 'USD', () => convertCurrency());
  const toCtrl = bindCurrencyPopover('fin-cur-to-trigger', 'fin-cur-to-pop', 'VND', () => convertCurrency());

  function convertCurrency() {
    const amt = parseFloat(curAmt.value);
    const f = fromCtrl.get();
    const t = toCtrl.get();
    if (isNaN(amt)) { curOut.value = ''; return; }
    const usd = amt / getCur(f).rate;
    const out = usd * getCur(t).rate;
    curOut.value = out >= 100 ? out.toLocaleString('en-US', { maximumFractionDigits: 2 }) : out.toPrecision(6);

    const grid = document.getElementById('fin-cur-grid');
    grid.innerHTML = CURRENCIES.map(c => {
      const v = usd * c.rate;
      const str = v >= 100 ? Math.round(v).toLocaleString('en-US') : Number(v.toPrecision(5));
      return `
        <button type="button" data-copy-cur="${str} ${c.code}" class="text-left p-2.5 rounded-xl border transition ${c.code === t ? 'border-emerald-400 bg-emerald-50/70' : 'border-slate-200 bg-slate-50/70 hover:bg-white hover:border-emerald-300'}">
          <div class="flex items-center gap-1.5 text-[11px] font-bold text-slate-600">
            <span>${c.flag}</span><span>${c.code}</span>
          </div>
          <div class="text-sm font-extrabold font-mono text-slate-900 truncate mt-0.5">${str}</div>
        </button>
      `;
    }).join('');
    grid.querySelectorAll('[data-copy-cur]').forEach(b => {
      b.addEventListener('click', () => copyText(b.dataset.copyCur, `Đã sao chép ${b.dataset.copyCur}!`));
    });
  }

  document.getElementById('fin-cur-swap').addEventListener('click', () => {
    const f = fromCtrl.get();
    const t = toCtrl.get();
    fromCtrl.set(t);
    toCtrl.set(f);
    convertCurrency();
  });
  curAmt.addEventListener('input', convertCurrency);

  fetch('https://open.er-api.com/v6/latest/USD')
    .then(r => r.ok ? r.json() : null)
    .then(data => {
      if (data && data.rates) {
        CURRENCIES.forEach(c => { if (data.rates[c.code]) c.rate = data.rates[c.code]; });
        if (curStatus) curStatus.textContent = 'Tỷ giá cập nhật trực tuyến';
        convertCurrency();
      }
    })
    .catch(() => {
      if (curStatus) curStatus.textContent = 'Tỷ giá tham khảo ngoại tuyến';
    });

  // 3. Vietnam Gross -> Net & PIT
  function calcSalary() {
    const gross = Math.max(0, Number(document.getElementById('fin-sal-gross').value) || 0);
    const deps = Math.max(0, Math.round(Number(document.getElementById('fin-sal-deps').value) || 0));
    const insBase = Math.min(gross, 46800000);
    const totalIns = insBase * 0.105;
    const beforeTax = Math.max(0, gross - totalIns);
    const taxable = Math.max(0, beforeTax - 11000000 - deps * 4400000);

    const brackets = [[5e6, 0.05], [1e7, 0.10], [18e6, 0.15], [32e6, 0.20], [52e6, 0.25], [80e6, 0.30], [Infinity, 0.35]];
    let tax = 0, prev = 0;
    for (const [limit, rate] of brackets) {
      if (taxable > prev) { tax += (Math.min(taxable, limit) - prev) * rate; prev = limit; }
    }
    const net = Math.max(0, beforeTax - tax);
    document.getElementById('fin-sal-net').textContent = fmtMoney(net, 'VND');
    document.getElementById('fin-sal-ins').textContent = fmtMoney(totalIns, 'VND');
    document.getElementById('fin-sal-taxable').textContent = fmtMoney(taxable, 'VND');
    document.getElementById('fin-sal-tax').textContent = fmtMoney(tax, 'VND');
  }
  ['fin-sal-gross', 'fin-sal-deps'].forEach(id => {
    const el = document.getElementById(id);
    if (el) el.addEventListener('input', calcSalary);
  });

  // Init defaults
  const initCur = getCur(intCurrency);
  document.getElementById('fin-loan-amt').value = initCur.defLoan;
  document.getElementById('fin-save-init').value = initCur.defSave;
  document.getElementById('fin-save-monthly').value = initCur.defMonthly;
  updateIntLabels();
  calcInterest();
  convertCurrency();
  calcSalary();
};
