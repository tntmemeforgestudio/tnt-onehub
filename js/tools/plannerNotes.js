window.initPlannerNotes = function () {
  const { showToast, escapeHtml } = window.AppUtils;

  const LS_TODOS = 'tnt_onehub_todos_v1';
  const LS_NOTES = 'tnt_onehub_notes_v1';
  const LS_EVENTS = 'tnt_onehub_events_v1';

  let todos = [];
  let notes = [];
  let events = [];
  try { todos = JSON.parse(localStorage.getItem(LS_TODOS) || '[]'); } catch (e) {}
  try { notes = JSON.parse(localStorage.getItem(LS_NOTES) || '[]'); } catch (e) {}
  try { events = JSON.parse(localStorage.getItem(LS_EVENTS) || '[]'); } catch (e) {}

  if (!todos.length) {
    todos = [
      { id: 1, text: 'Hoàn thành bài tập / dự án tuần này', prio: 'high', done: false },
      { id: 2, text: 'Ôn tập Flashcards 25 phút', prio: 'med', done: true }
    ];
  }
  if (!notes.length) {
    notes = [
      { id: 1, title: 'Ghi chú mẫu', body: 'Bạn có thể viết ghi chú công việc, ý tưởng học tập tại đây — tự động lưu trên trình duyệt.', pinned: true, updated: new Date().toLocaleDateString('vi-VN') }
    ];
  }
  if (!events.length) {
    const nextWeek = new Date(Date.now() + 7 * 86400000).toISOString().slice(0, 10);
    events = [{ id: 1, name: 'Mục tiêu hoàn thành kế hoạch', date: nextWeek }];
  }

  let todoFilter = 'all';
  let activeNoteId = notes[0].id;

  const saveTodos = () => { try { localStorage.setItem(LS_TODOS, JSON.stringify(todos)); } catch (e) {} };
  const saveNotes = () => { try { localStorage.setItem(LS_NOTES, JSON.stringify(notes)); } catch (e) {} };
  const saveEvents = () => { try { localStorage.setItem(LS_EVENTS, JSON.stringify(events)); } catch (e) {} };

  // 1. Todos
  function renderTodos() {
    const total = todos.length;
    const doneCnt = todos.filter(t => t.done).length;
    const pct = total ? Math.round((doneCnt / total) * 100) : 0;
    document.getElementById('pl-todo-stats').textContent = `${doneCnt}/${total} hoàn thành (${pct}%)`;
    document.getElementById('pl-todo-bar').style.width = `${pct}%`;

    const filtered = todos.filter(t => todoFilter === 'all' ? true : todoFilter === 'done' ? t.done : !t.done);
    const listEl = document.getElementById('pl-todo-list');
    if (!filtered.length) {
      listEl.innerHTML = '<div class="text-xs text-slate-400 text-center py-4">Không có công việc nào trong mục này.</div>';
      return;
    }

    const prioBadge = {
      high: '<span class="px-2 py-0.5 rounded bg-rose-50 text-rose-700 text-[10px] font-bold">Cao</span>',
      med: '<span class="px-2 py-0.5 rounded bg-amber-50 text-amber-700 text-[10px] font-bold">Trung bình</span>',
      low: '<span class="px-2 py-0.5 rounded bg-slate-100 text-slate-600 text-[10px] font-bold">Thấp</span>'
    };

    listEl.innerHTML = filtered.map(t => `
      <div class="flex items-center justify-between gap-2 px-3 py-2.5 rounded-xl border border-slate-200 bg-white hover:border-indigo-200 transition">
        <label class="flex items-center gap-2.5 min-w-0 cursor-pointer flex-1">
          <input type="checkbox" data-todo-toggle="${t.id}" ${t.done ? 'checked' : ''} class="w-4 h-4 accent-indigo-600 rounded" />
          <span class="text-xs font-medium truncate ${t.done ? 'line-through text-slate-400' : 'text-slate-800'}">${escapeHtml(t.text)}</span>
        </label>
        <div class="flex items-center gap-2 shrink-0">
          ${prioBadge[t.prio] || prioBadge.med}
          <button type="button" data-todo-del="${t.id}" class="text-slate-400 hover:text-rose-600 text-xs font-bold px-1">✕</button>
        </div>
      </div>
    `).join('');

    listEl.querySelectorAll('[data-todo-toggle]').forEach(cb => {
      cb.addEventListener('change', () => {
        const item = todos.find(x => x.id === Number(cb.dataset.todoToggle));
        if (item) { item.done = cb.checked; saveTodos(); renderTodos(); }
      });
    });
    listEl.querySelectorAll('[data-todo-del]').forEach(btn => {
      btn.addEventListener('click', () => {
        todos = todos.filter(x => x.id !== Number(btn.dataset.todoDel));
        saveTodos(); renderTodos();
      });
    });
  }

  document.getElementById('pl-todo-add').addEventListener('click', () => {
    const inp = document.getElementById('pl-todo-input');
    const txt = inp.value.trim();
    if (!txt) return showToast('Vui lòng nhập tên công việc!');
    todos.unshift({ id: Date.now(), text: txt, prio: document.getElementById('pl-todo-prio').value, done: false });
    inp.value = '';
    saveTodos(); renderTodos();
  });

  document.querySelectorAll('[data-todo-filter]').forEach(b => {
    b.addEventListener('click', () => {
      todoFilter = b.dataset.todoFilter;
      document.querySelectorAll('[data-todo-filter]').forEach(x => {
        x.className = x.dataset.todoFilter === todoFilter
          ? 'px-3 py-1 rounded-lg text-xs font-bold bg-slate-900 text-white'
          : 'px-3 py-1 rounded-lg text-xs font-semibold bg-slate-100 text-slate-600';
      });
      renderTodos();
    });
  });

  // 2. Quick Notes
  const noteListEl = document.getElementById('pl-note-list');
  const noteTitleEl = document.getElementById('pl-note-title');
  const noteBodyEl = document.getElementById('pl-note-body');

  function renderNotes() {
    const sorted = [...notes].sort((a, b) => (b.pinned ? 1 : 0) - (a.pinned ? 1 : 0));
    noteListEl.innerHTML = sorted.map(n => `
      <div data-note-open="${n.id}" class="flex items-center justify-between gap-2 px-3 py-2 rounded-xl border cursor-pointer text-xs transition ${n.id === activeNoteId ? 'border-indigo-400 bg-indigo-50/70 font-bold text-indigo-900' : 'border-slate-200 bg-slate-50/60 hover:bg-white text-slate-700'}">
        <span class="truncate">${n.pinned ? '★ ' : ''}${escapeHtml(n.title || 'Không tiêu đề')}</span>
        <button type="button" data-note-del="${n.id}" class="text-slate-400 hover:text-rose-600 shrink-0 px-1">✕</button>
      </div>
    `).join('');

    noteListEl.querySelectorAll('[data-note-open]').forEach(row => {
      row.addEventListener('click', (e) => {
        if (e.target.closest('[data-note-del]')) return;
        activeNoteId = Number(row.dataset.noteOpen);
        loadActiveNote();
        renderNotes();
      });
    });
    noteListEl.querySelectorAll('[data-note-del]').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        if (notes.length <= 1) return showToast('Cần giữ lại ít nhất 1 ghi chú!');
        const id = Number(btn.dataset.noteDel);
        notes = notes.filter(x => x.id !== id);
        if (activeNoteId === id) activeNoteId = notes[0].id;
        saveNotes(); loadActiveNote(); renderNotes();
      });
    });
  }

  function loadActiveNote() {
    const cur = notes.find(n => n.id === activeNoteId) || notes[0];
    if (!cur) return;
    noteTitleEl.value = cur.title;
    noteBodyEl.value = cur.body;
    document.getElementById('pl-note-pin').textContent = cur.pinned ? 'Bỏ ghim ★' : 'Ghim ☆';
  }

  [noteTitleEl, noteBodyEl].forEach(el => {
    el.addEventListener('input', () => {
      const cur = notes.find(n => n.id === activeNoteId);
      if (!cur) return;
      cur.title = noteTitleEl.value;
      cur.body = noteBodyEl.value;
      cur.updated = new Date().toLocaleDateString('vi-VN');
      saveNotes(); renderNotes();
    });
  });

  document.getElementById('pl-note-new').addEventListener('click', () => {
    const n = { id: Date.now(), title: `Ghi chú ${notes.length + 1}`, body: '', pinned: false, updated: new Date().toLocaleDateString('vi-VN') };
    notes.unshift(n);
    activeNoteId = n.id;
    saveNotes(); loadActiveNote(); renderNotes();
  });

  document.getElementById('pl-note-pin').addEventListener('click', () => {
    const cur = notes.find(n => n.id === activeNoteId);
    if (!cur) return;
    cur.pinned = !cur.pinned;
    saveNotes(); loadActiveNote(); renderNotes();
  });

  document.getElementById('pl-note-export').addEventListener('click', () => {
    const cur = notes.find(n => n.id === activeNoteId);
    if (!cur) return;
    const blob = new Blob([`${cur.title}\n\n${cur.body}`], { type: 'text/plain;charset=utf-8' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `${(cur.title || 'ghi-chu').replace(/[^a-zA-Z0-9_-]+/g, '-')}.txt`;
    a.click();
    showToast('Đã xuất ghi chú ra tệp .TXT!');
  });

  // 3. Event Countdown
  function renderEvents() {
    const el = document.getElementById('pl-ev-list');
    const now = Date.now();
    el.innerHTML = events.map(ev => {
      const targetMs = new Date(ev.date + 'T00:00:00').getTime();
      const diff = targetMs - now;
      let txt = 'Đã tới ngày!';
      if (diff > 0) {
        const d = Math.floor(diff / 86400000);
        const h = Math.floor((diff % 86400000) / 3600000);
        const m = Math.floor((diff % 3600000) / 60000);
        txt = `Còn ${d} ngày ${h} giờ ${m} phút`;
      }
      return `
        <div class="flex items-center justify-between gap-2 p-3 rounded-xl border border-slate-200 bg-slate-50/70">
          <div>
            <div class="text-xs font-bold text-slate-900">${escapeHtml(ev.name)}</div>
            <div class="text-[11px] text-indigo-600 font-semibold mt-0.5">${txt} (${ev.date})</div>
          </div>
          <button type="button" data-ev-del="${ev.id}" class="text-slate-400 hover:text-rose-600 text-xs font-bold px-2">✕</button>
        </div>
      `;
    }).join('');
    el.querySelectorAll('[data-ev-del]').forEach(b => {
      b.addEventListener('click', () => {
        events = events.filter(x => x.id !== Number(b.dataset.evDel));
        saveEvents(); renderEvents();
      });
    });
  }

  document.getElementById('pl-ev-add').addEventListener('click', () => {
    const name = document.getElementById('pl-ev-name').value.trim();
    const date = document.getElementById('pl-ev-date').value;
    if (!name || !date) return showToast('Nhập tên sự kiện và chọn ngày!');
    events.push({ id: Date.now(), name, date });
    document.getElementById('pl-ev-name').value = '';
    saveEvents(); renderEvents();
  });

  renderTodos();
  loadActiveNote();
  renderNotes();
  renderEvents();
  setInterval(renderEvents, 30000);
};
