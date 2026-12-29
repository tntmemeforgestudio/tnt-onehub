/**
 * TNT OneHub — Đếm ngược Sự kiện & Đồng hồ Toàn màn hình nền đen thuần (#000000)
 */
(function () {
  'use strict';

  function pad(n) {
    return String(Math.max(0, Math.floor(n))).padStart(2, '0');
  }

  window.initEventCountdown = function initEventCountdown() {
    const panel = document.getElementById('panel-event-countdown');
    if (!panel || panel.dataset.ready === '1') return;
    panel.dataset.ready = '1';

    const titleInp = document.getElementById('ec-title-input');
    const dateInp = document.getElementById('ec-date-input');
    const screen = document.getElementById('ec-screen');
    const displayTitle = document.getElementById('ec-display-title');
    const elD = document.getElementById('ec-d');
    const elH = document.getElementById('ec-h');
    const elM = document.getElementById('ec-m');
    const elS = document.getElementById('ec-s');
    const statusEl = document.getElementById('ec-status');
    const fsBtn = document.getElementById('ec-fs-btn');
    const copyBtn = document.getElementById('ec-copy-btn');
    const presetBtns = panel.querySelectorAll('[data-ec-preset]');

    // Mặc định đếm tới Noel 2026
    titleInp.value = 'Giáng sinh (Noel) 2026';
    dateInp.value = '2026-12-25T00:00';

    function tick() {
      displayTitle.textContent = titleInp.value.trim() || 'Sự kiện sắp tới';
      const target = new Date(dateInp.value).getTime();
      if (!Number.isFinite(target)) {
        statusEl.textContent = 'Hãy chọn ngày giờ hợp lệ.';
        return;
      }
      const diff = target - Date.now();
      if (diff <= 0) {
        elD.textContent = '00';
        elH.textContent = '00';
        elM.textContent = '00';
        elS.textContent = '00';
        statusEl.textContent = 'Đã đến thời điểm sự kiện!';
        return;
      }
      statusEl.textContent = '';
      const totalSec = Math.floor(diff / 1000);
      elD.textContent = pad(totalSec / 86400);
      elH.textContent = pad((totalSec % 86400) / 3600);
      elM.textContent = pad((totalSec % 3600) / 60);
      elS.textContent = pad(totalSec % 60);
    }

    presetBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        const key = btn.dataset.ecPreset;
        if (key === 'noel') {
          titleInp.value = 'Giáng sinh (Noel) 2026';
          dateInp.value = '2026-12-25T00:00';
        } else if (key === 'newyear') {
          titleInp.value = 'Chúc mừng Năm mới 2027';
          dateInp.value = '2027-01-01T00:00';
        } else if (key === 'tet') {
          titleInp.value = 'Tết Nguyên Đán Đinh Mùi 2027';
          dateInp.value = '2027-02-06T00:00';
        }
        tick();
      });
    });

    titleInp.addEventListener('input', tick);
    dateInp.addEventListener('input', tick);

    fsBtn.addEventListener('click', () => {
      if (document.fullscreenElement) {
        document.exitFullscreen().catch(() => {});
      } else if (screen.requestFullscreen) {
        screen.requestFullscreen().catch(() => {});
      }
    });

    copyBtn.addEventListener('click', () => {
      const safeName = (titleInp.value || 'Sự kiện').replace(/[<>&]/g, '');
      const iso = dateInp.value || '2026-12-25T00:00';
      const embed = `<div id="cd-widget" style="background:#000;color:#fff;padding:20px;border-radius:14px;text-align:center;font-family:sans-serif">
  <h3 style="margin:0 0 8px;color:#fde047">${safeName}</h3>
  <div id="cd-time" style="font-size:28px;font-weight:900">-- ngày --:--:--</div>
</div>
<script>
(function(){
  var target = new Date('${iso}').getTime();
  var out = document.getElementById('cd-time');
  setInterval(function(){
    var s = Math.max(0, Math.floor((target - Date.now()) / 1000));
    var d = Math.floor(s/86400), h = Math.floor((s%86400)/3600), m = Math.floor((s%3600)/60), sec = s%60;
    out.textContent = d + ' ngày ' + String(h).padStart(2,'0') + ':' + String(m).padStart(2,'0') + ':' + String(sec).padStart(2,'0');
  }, 1000);
})();
</script>`;
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(embed).catch(() => {});
      }
      if (window.AppUtils && typeof window.AppUtils.showToast === 'function') {
        window.AppUtils.showToast('Đã chép mã nhúng đếm ngược HTML!');
      }
    });

    tick();
    setInterval(tick, 1000);
  };
})();
