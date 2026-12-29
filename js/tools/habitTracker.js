/**
 * TNT OneHub — Theo dõi Thói quen 7 Ngày (js/tools/habitTracker.js)
 */
window.initHabitTracker = function () {
  const panel = document.getElementById('panel-habit-tracker');
  if (!panel) return;

  const STORAGE_KEY = 'tnt_habit_tracker_v1';
  const DAYS = ['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'];

  function defaultHabits() {
    return [
      { id: 'h1', name: 'Uống đủ 2 lít nước', days: [true, true, false, false, false, false, false] },
      { id: 'h2', name: 'Đọc sách 20 phút', days: [true, false, false, false, false, false, false] },
      { id: 'h3', name: 'Vận động / Đi bộ 30 phút', days: [false, false, false, false, false, false, false] }
    ];
  }

  function loadHabits() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch (_) { /* ignore */ }
    return defaultHabits();
  }

  let habits = loadHabits();

  function save() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(habits));
    } catch (_) { /* ignore */ }
  }

  function esc(s) {
    return String(s || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  function calcBestStreak(days) {
    let best = 0;
    let cur = 0;
    for (let i = 0; i < days.length; i++) {
      if (days[i]) { cur++; if (cur > best) best = cur; }
      else cur = 0;
    }
    return best;
  }

  function render() {
    const tbody = document.getElementById('ht-tbody');
    const summary = document.getElementById('ht-summary');
    const pctEl = document.getElementById('ht-total-pct');
    const barEl = document.getElementById('ht-total-bar');
    if (!tbody) return;

    let doneAll = 0;
    const totalAll = habits.length * 7;

    if (!habits.length) {
      tbody.innerHTML = '<tr><td colspan="10" class="py-6 text-center text-xs text-slate-400">Chưa có thói quen nào. Thêm thói quen đầu tiên ở trên!</td></tr>';
    } else {
      tbody.innerHTML = habits.map(h => {
        const done = h.days.filter(Boolean).length;
        doneAll += done;
        const streak = calcBestStreak(h.days);
        const cells = h.days.map((on, di) => `
          <td class="px-1.5 py-2.5 text-center">
            <button type="button" data-ht-toggle="${h.id}:${di}" class="w-8 h-8 rounded-lg border text-xs font-bold transition ${on ? 'bg-emerald-600 border-emerald-600 text-white' : 'bg-slate-50 border-slate-200 text-slate-400 hover:border-emerald-300'}" aria-label="${esc(h.name)} ${DAYS[di]}">${on ? '✓' : '·'}</button>
          </td>
        `).join('');
        return `
          <tr class="border-t border-slate-100">
            <td class="px-3 py-2.5 text-xs font-bold text-slate-900 min-w-[160px]">${esc(h.name)}</td>
            ${cells}
            <td class="px-2 py-2.5 text-center text-[11px] font-bold text-slate-600 whitespace-nowrap">${done}/7 • ${streak}d</td>
            <td class="px-2 py-2.5 text-right">
              <button type="button" data-ht-del="${h.id}" class="px-2 py-1 rounded-lg text-xs text-slate-400 hover:text-rose-600 hover:bg-rose-50" title="Xóa thói quen">×</button>
            </td>
          </tr>
        `;
      }).join('');
    }

    const pct = totalAll > 0 ? Math.round((doneAll / totalAll) * 100) : 0;
    if (pctEl) pctEl.textContent = `${pct}%`;
    if (barEl) barEl.style.width = `${pct}%`;
    if (summary) summary.textContent = `${doneAll} / ${totalAll} lượt hoàn thành tuần này`;

    tbody.querySelectorAll('[data-ht-toggle]').forEach(btn => {
      btn.addEventListener('click', () => {
        const [id, diStr] = btn.dataset.htToggle.split(':');
        const h = habits.find(x => x.id === id);
        if (!h) return;
        const di = Number(diStr);
        h.days[di] = !h.days[di];
        save();
        render();
      });
    });
    tbody.querySelectorAll('[data-ht-del]').forEach(btn => {
      btn.addEventListener('click', () => {
        habits = habits.filter(x => x.id !== btn.dataset.htDel);
        save();
        render();
      });
    });
  }

  const addBtn = document.getElementById('ht-add-btn');
  const input = document.getElementById('ht-input');
  function addHabit() {
    if (!input) return;
    const name = input.value.trim();
    if (!name) return;
    habits.push({
      id: `h_${Date.now()}_${Math.random().toString(36).slice(2, 5)}`,
      name,
      days: [false, false, false, false, false, false, false]
    });
    input.value = '';
    save();
    render();
  }
  if (addBtn) addBtn.addEventListener('click', addHabit);
  if (input) input.addEventListener('keydown', (e) => { if (e.key === 'Enter') addHabit(); });

  const resetWeekBtn = document.getElementById('ht-reset-week');
  if (resetWeekBtn) {
    resetWeekBtn.addEventListener('click', () => {
      habits.forEach(h => { h.days = [false, false, false, false, false, false, false]; });
      save();
      render();
    });
  }

  render();
};
