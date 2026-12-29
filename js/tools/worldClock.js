/**
 * TNT OneHub — Giờ Thế giới & Quy đổi Múi giờ (js/tools/worldClock.js)
 */
window.initWorldClock = function () {
  const panel = document.getElementById('panel-world-clock');
  if (!panel) return;

  const ZONES = [
    { city: 'Việt Nam', sub: 'Hà Nội / TP.HCM', tz: 'Asia/Ho_Chi_Minh' },
    { city: 'Nhật Bản', sub: 'Tokyo', tz: 'Asia/Tokyo' },
    { city: 'Hàn Quốc', sub: 'Seoul', tz: 'Asia/Seoul' },
    { city: 'Singapore', sub: 'Singapore', tz: 'Asia/Singapore' },
    { city: 'Anh', sub: 'London', tz: 'Europe/London' },
    { city: 'Pháp / Đức', sub: 'Paris', tz: 'Europe/Paris' },
    { city: 'Mỹ (Đông)', sub: 'New York', tz: 'America/New_York' },
    { city: 'Mỹ (Tây)', sub: 'Los Angeles', tz: 'America/Los_Angeles' }
  ];

  function getOffsetMinutes(date, tz) {
    const parts = new Intl.DateTimeFormat('en-US', {
      timeZone: tz,
      year: 'numeric', month: '2-digit', day: '2-digit',
      hour: '2-digit', minute: '2-digit', second: '2-digit',
      hour12: false
    }).formatToParts(date);
    const map = {};
    parts.forEach(p => { map[p.type] = p.value; });
    const h = map.hour === '24' ? 0 : Number(map.hour);
    const asUtc = Date.UTC(Number(map.year), Number(map.month) - 1, Number(map.day), h, Number(map.minute), Number(map.second));
    return Math.round((asUtc - date.getTime()) / 60000);
  }

  function renderClocks() {
    const grid = document.getElementById('wc-grid');
    if (!grid) return;

    const customInput = document.getElementById('wc-custom-time');
    const isCustom = customInput && customInput.value;
    let baseDate = new Date();
    if (isCustom) {
      const parsed = new Date(customInput.value);
      if (!Number.isNaN(parsed.getTime())) baseDate = parsed;
    }

    const vnOff = getOffsetMinutes(baseDate, 'Asia/Ho_Chi_Minh');

    grid.innerHTML = ZONES.map(z => {
      const timeStr = new Intl.DateTimeFormat('vi-VN', {
        timeZone: z.tz, hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false
      }).format(baseDate);
      const dateStr = new Intl.DateTimeFormat('vi-VN', {
        timeZone: z.tz, weekday: 'short', day: '2-digit', month: '2-digit'
      }).format(baseDate);
      const hourNum = Number(new Intl.DateTimeFormat('en-US', {
        timeZone: z.tz, hour: '2-digit', hour12: false
      }).format(baseDate)) % 24;
      const isDay = hourNum >= 6 && hourNum < 18;
      const diffHours = (getOffsetMinutes(baseDate, z.tz) - vnOff) / 60;
      const diffLabel = diffHours === 0 ? 'Giờ VN' : `${diffHours > 0 ? '+' : ''}${diffHours}g so với VN`;

      return `
        <div class="rounded-2xl border border-slate-200 bg-white p-4 space-y-1.5">
          <div class="flex items-center justify-between gap-2">
            <div class="min-w-0">
              <div class="text-xs font-bold text-slate-900 truncate">${z.city}</div>
              <div class="text-[11px] text-slate-500 truncate">${z.sub}</div>
            </div>
            <span class="px-2 py-0.5 rounded-full text-[10px] font-bold border ${isDay ? 'bg-amber-50 text-amber-700 border-amber-200' : 'bg-slate-900 text-white border-slate-700'}">${isDay ? 'Ngày' : 'Đêm'}</span>
          </div>
          <div class="font-mono text-2xl font-extrabold text-slate-900 tracking-tight">${timeStr}</div>
          <div class="flex items-center justify-between text-[11px] text-slate-500">
            <span>${dateStr}</span>
            <span class="font-semibold text-sky-700">${diffLabel}</span>
          </div>
        </div>
      `;
    }).join('');
  }

  const customInput = document.getElementById('wc-custom-time');
  const nowBtn = document.getElementById('wc-reset-now');
  if (customInput) customInput.addEventListener('input', renderClocks);
  if (nowBtn) {
    nowBtn.addEventListener('click', () => {
      if (customInput) customInput.value = '';
      renderClocks();
    });
  }

  renderClocks();
  setInterval(() => {
    if (panel.classList.contains('active')) renderClocks();
  }, 1000);
};
