window.initStudyHub = function () {
  const { FLASHCARD_DECKS } = window.APP_DATA;
  const { showToast } = window.AppUtils;

  let currentDeck = [...FLASHCARD_DECKS.english];
  let cardIdx = 0;
  let flipped = false;

  function renderCard() {
    if (currentDeck.length === 0) {
      document.getElementById('fc-progress').textContent = '0 / 0 thẻ';
      document.getElementById('fc-side-badge').textContent = 'TRỐNG';
      document.getElementById('fc-content').textContent = 'Chưa có thẻ nào. Hãy thêm thẻ mới ở bên dưới!';
      return;
    }
    if (cardIdx >= currentDeck.length) cardIdx = currentDeck.length - 1;
    const card = currentDeck[cardIdx];
    document.getElementById('fc-progress').textContent = `Thẻ ${cardIdx + 1} / ${currentDeck.length}`;
    document.getElementById('fc-side-badge').textContent = flipped ? 'ĐÁP ÁN / NGHĨA' : 'CÂU HỎI / TỪ KHÓA';
    document.getElementById('fc-content').textContent = flipped ? card.a : card.q;
    const box = document.getElementById('fc-card-box');
    box.className = flipped
      ? 'cursor-pointer rounded-2xl border-2 border-blue-400 bg-blue-50/70 p-8 min-h-[190px] flex flex-col items-center justify-center text-center transition shadow-sm'
      : 'cursor-pointer rounded-2xl border-2 border-slate-200 bg-white p-8 min-h-[190px] flex flex-col items-center justify-center text-center transition shadow-sm hover:border-blue-300';
  }

  document.getElementById('fc-deck-select').addEventListener('change', (e) => {
    currentDeck = [...(FLASHCARD_DECKS[e.target.value] || FLASHCARD_DECKS.english)];
    cardIdx = 0; flipped = false;
    renderCard();
  });
  document.getElementById('fc-card-box').addEventListener('click', () => {
    if (currentDeck.length === 0) return;
    flipped = !flipped; renderCard();
  });
  document.getElementById('fc-prev-btn').addEventListener('click', () => {
    if (currentDeck.length === 0) return;
    cardIdx = (cardIdx - 1 + currentDeck.length) % currentDeck.length;
    flipped = false; renderCard();
  });
  document.getElementById('fc-next-btn').addEventListener('click', () => {
    if (currentDeck.length === 0) return;
    cardIdx = (cardIdx + 1) % currentDeck.length;
    flipped = false; renderCard();
  });
  document.getElementById('fc-shuffle-btn').addEventListener('click', () => {
    if (currentDeck.length < 2) return;
    for (let i = currentDeck.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [currentDeck[i], currentDeck[j]] = [currentDeck[j], currentDeck[i]];
    }
    cardIdx = 0; flipped = false;
    renderCard();
    showToast('Đã xáo trộn bộ thẻ!');
  });
  document.getElementById('fc-del-btn').addEventListener('click', () => {
    if (currentDeck.length === 0) return showToast('Không còn thẻ để xóa!');
    currentDeck.splice(cardIdx, 1);
    if (cardIdx >= currentDeck.length && cardIdx > 0) cardIdx--;
    flipped = false;
    renderCard();
    showToast('Đã xóa thẻ hiện tại!');
  });
  document.getElementById('fc-add-btn').addEventListener('click', () => {
    const q = document.getElementById('fc-new-q').value.trim();
    const a = document.getElementById('fc-new-a').value.trim();
    if (!q || !a) return showToast('Vui lòng nhập đủ Mặt trước và Mặt sau!');
    currentDeck.push({ q, a });
    cardIdx = currentDeck.length - 1;
    flipped = false;
    document.getElementById('fc-new-q').value = '';
    document.getElementById('fc-new-a').value = '';
    renderCard();
    showToast('Đã thêm thẻ học mới!');
  });
  renderCard();

  // Pomodoro Timer with Custom Free Time Input & Standalone Floating Clock
  let pomoBaseMinutes = 25;
  let pomoSeconds = 25 * 60;
  let pomoTimer = null;
  let pomoRunning = false;
  let pomoDone = 0;
  let pipWin = null;

  const startBtn = document.getElementById('pomo-start-btn');
  const popoutBtn = document.getElementById('pomo-popout-btn');

  function playBell() {
    try {
      const ctx = new (window.AudioContext || window.webkitAudioContext)();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(880, ctx.currentTime);
      gain.gain.setValueAtTime(0.25, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.8);
      osc.connect(gain); gain.connect(ctx.destination);
      osc.start(); osc.stop(ctx.currentTime + 0.8);
    } catch (e) {}
  }

  function formatTime(sec) {
    const m = String(Math.floor(sec / 60)).padStart(2, '0');
    const s = String(sec % 60).padStart(2, '0');
    return `${m}:${s}`;
  }

  function syncPopout() {
    if (!pipWin || pipWin.closed) return;
    try {
      const tEl = pipWin.document.getElementById('pip-time');
      const bEl = pipWin.document.getElementById('pip-toggle');
      if (tEl) tEl.textContent = formatTime(pomoSeconds);
      if (bEl) {
        bEl.textContent = pomoRunning ? 'Tạm dừng' : (pomoSeconds < pomoBaseMinutes * 60 && pomoSeconds > 0 ? 'Tiếp tục' : 'Bắt đầu');
        bEl.style.background = pomoRunning ? '#334155' : '#e11d48';
      }
    } catch (e) {}
  }

  function updatePopoutButton() {
    if (!popoutBtn) return;
    const active = !!(pipWin && !pipWin.closed);
    popoutBtn.className = active
      ? 'inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-rose-300 bg-rose-50 text-rose-700 text-xs font-semibold transition'
      : 'inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-slate-200 bg-slate-50 hover:bg-slate-100 text-slate-700 text-xs font-semibold transition';
    const lbl = popoutBtn.querySelector('[data-popout-label]');
    if (lbl) lbl.textContent = active ? 'Đóng đồng hồ nổi' : 'Tách đồng hồ nổi';
  }

  function closePopout() {
    if (pipWin && !pipWin.closed) {
      try { pipWin.close(); } catch (e) {}
    }
    pipWin = null;
    updatePopoutButton();
  }

  function renderPomo() {
    document.getElementById('pomo-display').textContent = formatTime(pomoSeconds);
    document.getElementById('pomo-count').textContent = `Đã hoàn thành: ${pomoDone} phiên`;
    syncPopout();
  }

  function setCustomMinutes(mins) {
    const val = Math.max(1, Math.min(180, Number(mins) || 25));
    pomoBaseMinutes = val;
    clearInterval(pomoTimer);
    pomoRunning = false;
    pomoSeconds = Math.round(val * 60);
    startBtn.textContent = 'Bắt đầu';
    renderPomo();
  }

  function togglePomo() {
    if (pomoRunning) {
      clearInterval(pomoTimer);
      pomoRunning = false;
      startBtn.textContent = 'Tiếp tục';
      syncPopout();
      return;
    }
    if (pomoSeconds <= 0) {
      pomoSeconds = Math.round(pomoBaseMinutes * 60);
    }
    pomoRunning = true;
    startBtn.textContent = 'Tạm dừng';
    syncPopout();
    pomoTimer = setInterval(() => {
      if (pomoSeconds > 0) {
        pomoSeconds--;
        renderPomo();
      } else {
        clearInterval(pomoTimer);
        pomoRunning = false;
        pomoDone++;
        playBell();
        startBtn.textContent = 'Bắt đầu';
        showToast('Hết giờ! Đã hoàn thành 1 phiên tập trung.');
        renderPomo();
      }
    }, 1000);
  }

  async function openPopoutClock() {
    if (pipWin && !pipWin.closed) {
      closePopout();
      return;
    }

    let win = null;
    try {
      if ('documentPictureInPicture' in window && window.documentPictureInPicture) {
        win = await window.documentPictureInPicture.requestWindow({ width: 250, height: 146 });
      }
    } catch (e) {
      win = null;
    }

    if (!win) {
      try {
        win = window.open('', 'pomo_floating_clock', 'width=260,height=165,resizable=yes');
      } catch (e) {
        win = null;
      }
    }

    if (!win) {
      showToast('Trình duyệt đang chặn cửa sổ bật lên. Hãy cho phép popup để tách đồng hồ.');
      return;
    }

    pipWin = win;
    const doc = pipWin.document;
    doc.title = 'Đồng hồ Tập trung';
    doc.head.innerHTML = `<style>
      * { box-sizing: border-box; }
      body {
        margin: 0;
        background: #0f172a;
        color: #ffffff;
        font-family: system-ui, -apple-system, Segoe UI, Roboto, sans-serif;
        height: 100vh;
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        gap: 12px;
        padding: 12px;
        user-select: none;
      }
      #pip-time {
        font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
        font-size: 42px;
        font-weight: 800;
        letter-spacing: 2px;
        line-height: 1;
      }
      .pip-actions {
        display: flex;
        gap: 8px;
        width: 100%;
        max-width: 210px;
      }
      button {
        flex: 1;
        border: 0;
        border-radius: 8px;
        padding: 7px 10px;
        font-size: 12px;
        font-weight: 700;
        color: #ffffff;
        cursor: pointer;
      }
      #pip-toggle { background: #e11d48; }
      #pip-reset { background: #1e293b; color: #cbd5e1; }
      button:hover { opacity: 0.92; }
    </style>`;

    doc.body.innerHTML = `
      <div id="pip-time">${formatTime(pomoSeconds)}</div>
      <div class="pip-actions">
        <button id="pip-toggle" type="button">Bắt đầu</button>
        <button id="pip-reset" type="button">Đặt lại</button>
      </div>
    `;

    doc.getElementById('pip-toggle').addEventListener('click', togglePomo);
    doc.getElementById('pip-reset').addEventListener('click', () => setCustomMinutes(pomoBaseMinutes));

    pipWin.addEventListener('pagehide', () => {
      pipWin = null;
      updatePopoutButton();
    });
    pipWin.addEventListener('unload', () => {
      pipWin = null;
      updatePopoutButton();
    });

    syncPopout();
    updatePopoutButton();
  }

  window.addEventListener('pagehide', closePopout);
  window.addEventListener('beforeunload', closePopout);

  startBtn.addEventListener('click', togglePomo);
  if (popoutBtn) popoutBtn.addEventListener('click', openPopoutClock);

  document.querySelectorAll('[data-pomo-min]').forEach(btn => {
    btn.addEventListener('click', () => setCustomMinutes(btn.dataset.pomoMin));
  });
  document.getElementById('pomo-set-custom').addEventListener('click', () => {
    const m = document.getElementById('pomo-custom-min').value;
    setCustomMinutes(m);
    showToast(`Đã đặt đồng hồ ${Math.max(1, Math.min(180, Number(m) || 25))} phút!`);
  });
  renderPomo();
};
