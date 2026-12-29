/**
 * TNT OneHub — Chia Tiền Nhóm & Chi phí Chuyến đi (js/tools/splitBill.js)
 */
window.initSplitBill = function () {
  const panel = document.getElementById('panel-split-bill');
  if (!panel) return;

  const state = {
    expenses: [
      { id: 'e1', payer: 'An', desc: 'Ăn tối', amount: 450000 },
      { id: 'e2', payer: 'Bình', desc: 'Cà phê & nước', amount: 150000 }
    ]
  };

  function esc(s) {
    return String(s || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  function fmt(n) {
    return `${Math.round(n).toLocaleString('vi-VN')} đ`;
  }

  function getPeople() {
    const raw = (document.getElementById('sb-people')?.value || '');
    return Array.from(new Set(raw.split(/[,\n]+/).map(s => s.trim()).filter(Boolean)));
  }

  function syncPayerOptions(people) {
    const sel = document.getElementById('sb-payer');
    if (!sel) return;
    const prev = sel.value;
    sel.innerHTML = people.map(p => `<option value="${esc(p)}">${esc(p)}</option>`).join('');
    if (people.includes(prev)) sel.value = prev;
    if (window.TNTCusSelect && typeof window.TNTCusSelect.syncAll === 'function') {
      window.TNTCusSelect.syncAll();
    }
  }

  function computeSettlements(balances) {
    const debtors = [];
    const creditors = [];
    Object.entries(balances).forEach(([name, bal]) => {
      if (bal < -1) debtors.push({ name, amt: -bal });
      else if (bal > 1) creditors.push({ name, amt: bal });
    });
    debtors.sort((a, b) => b.amt - a.amt);
    creditors.sort((a, b) => b.amt - a.amt);

    const tx = [];
    let i = 0;
    let j = 0;
    while (i < debtors.length && j < creditors.length) {
      const pay = Math.min(debtors[i].amt, creditors[j].amt);
      if (pay > 1) {
        tx.push({ from: debtors[i].name, to: creditors[j].name, amt: pay });
      }
      debtors[i].amt -= pay;
      creditors[j].amt -= pay;
      if (debtors[i].amt <= 1) i++;
      if (creditors[j].amt <= 1) j++;
    }
    return tx;
  }

  function render() {
    const people = getPeople();
    syncPayerOptions(people);

    const listEl = document.getElementById('sb-expense-list');
    const totalEl = document.getElementById('sb-total');
    const avgEl = document.getElementById('sb-avg');
    const settleEl = document.getElementById('sb-settlements');

    const total = state.expenses.reduce((s, e) => s + (Number(e.amount) || 0), 0);
    const avg = people.length > 0 ? total / people.length : 0;

    if (totalEl) totalEl.textContent = fmt(total);
    if (avgEl) avgEl.textContent = fmt(avg);

    if (listEl) {
      if (!state.expenses.length) {
        listEl.innerHTML = '<div class="text-xs text-slate-400 text-center py-4">Chưa có khoản chi nào.</div>';
      } else {
        listEl.innerHTML = state.expenses.map(e => `
          <div class="flex items-center justify-between gap-2 px-3 py-2 rounded-xl border border-slate-200 bg-white text-xs">
            <div class="min-w-0">
              <div class="font-bold text-slate-900 truncate">${esc(e.desc)}</div>
              <div class="text-[11px] text-slate-500">Trả bởi <b>${esc(e.payer)}</b></div>
            </div>
            <div class="flex items-center gap-2 shrink-0">
              <span class="font-mono font-bold text-slate-900">${fmt(e.amount)}</span>
              <button type="button" data-sb-del="${e.id}" class="px-1.5 py-0.5 rounded text-slate-400 hover:text-rose-600 hover:bg-rose-50">×</button>
            </div>
          </div>
        `).join('');
        listEl.querySelectorAll('[data-sb-del]').forEach(btn => {
          btn.addEventListener('click', () => {
            state.expenses = state.expenses.filter(x => x.id !== btn.dataset.sbDel);
            render();
          });
        });
      }
    }

    const balances = {};
    people.forEach(p => { balances[p] = -avg; });
    state.expenses.forEach(e => {
      if (balances[e.payer] === undefined) balances[e.payer] = 0;
      balances[e.payer] += Number(e.amount) || 0;
    });

    const tx = computeSettlements(balances);
    if (settleEl) {
      if (!people.length) {
        settleEl.innerHTML = '<div class="text-xs text-slate-400">Nhập ít nhất 2 người tham gia để tính cách chia.</div>';
      } else if (!tx.length) {
        settleEl.innerHTML = '<div class="text-xs text-emerald-700 font-semibold">Mọi người đã chia đều, không cần chuyển thêm!</div>';
      } else {
        settleEl.innerHTML = tx.map(t => `
          <div class="flex items-center justify-between gap-2 px-3 py-2 rounded-xl bg-amber-50/70 border border-amber-200 text-xs">
            <span class="text-slate-800"><b>${esc(t.from)}</b> chuyển cho <b>${esc(t.to)}</b></span>
            <span class="font-mono font-extrabold text-amber-700">${fmt(t.amt)}</span>
          </div>
        `).join('');
      }
    }

    window.__sbLatestSummary = () => {
      const lines = [
        `Tóm tắt chia tiền nhóm (${people.length} người):`,
        `Tổng chi: ${fmt(total)} | Trung bình/người: ${fmt(avg)}`,
        ...(tx.length ? tx.map(t => `- ${t.from} chuyển cho ${t.to}: ${fmt(t.amt)}`) : ['- Đã cân bằng'])
      ];
      return lines.join('\n');
    };
  }

  const peopleEl = document.getElementById('sb-people');
  if (peopleEl) peopleEl.addEventListener('input', render);

  const addBtn = document.getElementById('sb-add-btn');
  if (addBtn) {
    addBtn.addEventListener('click', () => {
      const payer = document.getElementById('sb-payer')?.value || '';
      const desc = (document.getElementById('sb-desc')?.value || '').trim() || 'Khoản chi chung';
      const amount = Number(document.getElementById('sb-amount')?.value) || 0;
      if (!payer || amount <= 0) return;
      state.expenses.push({ id: `e_${Date.now()}_${Math.random().toString(36).slice(2, 5)}`, payer, desc, amount });
      document.getElementById('sb-desc').value = '';
      document.getElementById('sb-amount').value = '';
      render();
    });
  }

  const copyBtn = document.getElementById('sb-copy-btn');
  if (copyBtn) {
    copyBtn.addEventListener('click', () => {
      const text = typeof window.__sbLatestSummary === 'function' ? window.__sbLatestSummary() : '';
      if (!text) return;
      if (window.AppUtils && typeof window.AppUtils.copyText === 'function') {
        window.AppUtils.copyText(text, 'Đã sao chép bảng chia tiền!');
      } else if (navigator.clipboard) {
        navigator.clipboard.writeText(text).catch(() => {});
      }
    });
  }

  render();
};
