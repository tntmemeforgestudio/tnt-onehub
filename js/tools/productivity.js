window.initProductivity = function () {
  const { copyText } = window.AppUtils;

  function updateTextStats() {
    const txt = document.getElementById('tt-input').value;
    const words = txt.trim() ? txt.trim().split(/\s+/).length : 0;
    const lines = txt ? txt.split(/\r\n|\r|\n/).length : 0;
    const secs = Math.ceil((words / 200) * 60);
    document.getElementById('tt-words').textContent = words;
    document.getElementById('tt-chars').textContent = txt.length;
    document.getElementById('tt-lines').textContent = lines;
    document.getElementById('tt-read').textContent = secs >= 60 ? `${Math.floor(secs / 60)}p ${secs % 60}s` : `${secs} giây`;
  }
  document.getElementById('tt-input').addEventListener('input', updateTextStats);
  document.querySelectorAll('[data-tt-action]').forEach(btn => {
    btn.addEventListener('click', () => {
      const el = document.getElementById('tt-input');
      const act = btn.dataset.ttAction;
      if (act === 'upper') el.value = el.value.toUpperCase();
      else if (act === 'lower') el.value = el.value.toLowerCase();
      else if (act === 'title') el.value = el.value.toLowerCase().replace(/(^|\s)\S/g, l => l.toUpperCase());
      else if (act === 'clean') el.value = el.value.replace(/[ \t]+/g, ' ').replace(/\n{3,}/g, '\n\n').trim();
      else if (act === 'copy') copyText(el.value);
      updateTextStats();
    });
  });

  function genPassword() {
    const len = Number(document.getElementById('pw-len').value);
    document.getElementById('pw-len-val').textContent = `${len} ký tự`;
    let chars = 'abcdefghijklmnopqrstuvwxyz';
    if (document.getElementById('pw-upper').checked) chars += 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
    if (document.getElementById('pw-num').checked) chars += '0123456789';
    if (document.getElementById('pw-sym').checked) chars += '!@#$%^&*()-_=+[]{}';
    let out = '';
    for (let i = 0; i < len; i++) out += chars[Math.floor(Math.random() * chars.length)];
    document.getElementById('pw-output').value = out;
  }
  document.getElementById('pw-len').addEventListener('input', genPassword);
  document.getElementById('pw-gen-btn').addEventListener('click', genPassword);
  document.getElementById('pw-copy-btn').addEventListener('click', () => copyText(document.getElementById('pw-output').value, 'Đã sao chép mật khẩu!'));
  genPassword();

  function updateColor() {
    const hex = document.getElementById('clr-picker').value;
    document.getElementById('clr-hex').textContent = hex.toUpperCase();
    const r = parseInt(hex.slice(1, 3), 16);
    const g = parseInt(hex.slice(3, 5), 16);
    const b = parseInt(hex.slice(5, 7), 16);
    document.getElementById('clr-rgb').textContent = `rgb(${r}, ${g}, ${b})`;
  }
  document.getElementById('clr-picker').addEventListener('input', updateColor);
  document.getElementById('clr-copy-btn').addEventListener('click', () => copyText(document.getElementById('clr-hex').textContent, 'Đã sao chép mã màu HEX!'));
  updateColor();
};
