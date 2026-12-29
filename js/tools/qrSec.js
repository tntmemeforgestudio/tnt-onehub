window.initQrSec = function () {
  const { copyText, showToast } = window.AppUtils;

  function renderQR() {
    const val = document.getElementById('qr-input').value.trim() || 'https://gemini.google.com';
    const box = document.getElementById('qr-box');
    box.innerHTML = '';
    if (window.QRCode) {
      new window.QRCode(box, { text: val, width: 170, height: 170, colorDark: '#0f172a', colorLight: '#ffffff' });
    } else {
      box.innerHTML = '<div class="text-xs text-slate-500 p-4">Đang tải thư viện QR...</div>';
    }
  }
  document.getElementById('qr-input').addEventListener('input', renderQR);
  document.getElementById('qr-dl-btn').addEventListener('click', () => {
    const img = document.querySelector('#qr-box img');
    const cvs = document.querySelector('#qr-box canvas');
    const url = cvs ? cvs.toDataURL('image/png') : (img ? img.src : '');
    if (!url) return showToast('Chưa tạo được mã QR');
    const a = document.createElement('a');
    a.href = url;
    a.download = 'ma-qr.png';
    a.click();
  });
  renderQR();

  // Password Warning Toggle
  const warnBtn = document.getElementById('pw-warn-btn');
  const warnBox = document.getElementById('pw-warn-box');
  const warnClose = document.getElementById('pw-warn-close');
  if (warnBtn && warnBox) {
    warnBtn.addEventListener('click', () => warnBox.classList.toggle('hidden'));
  }
  if (warnClose && warnBox) {
    warnClose.addEventListener('click', () => warnBox.classList.add('hidden'));
  }

  function updateStrength(pw, setsCount) {
    const bar = document.getElementById('pw-strength-bar');
    const label = document.getElementById('pw-strength-label');
    if (!bar || !label) return;
    let score = 0;
    if (pw.length >= 12) score++;
    if (pw.length >= 16) score++;
    if (setsCount >= 3) score++;
    if (setsCount >= 4 && pw.length >= 14) score++;

    const levels = [
      { w: '25%', cls: 'bg-rose-500', text: 'Yếu — nên tăng độ dài >= 12 ký tự', tCls: 'text-rose-600' },
      { w: '50%', cls: 'bg-amber-500', text: 'Trung bình — nên bật thêm chữ hoa/số/ký tự', tCls: 'text-amber-600' },
      { w: '75%', cls: 'bg-emerald-500', text: 'Mạnh — an toàn cho tài khoản thông thường', tCls: 'text-emerald-600' },
      { w: '100%', cls: 'bg-emerald-600', text: 'Rất mạnh — chuẩn bảo mật cao', tCls: 'text-emerald-700' }
    ];
    const lv = levels[Math.min(3, Math.max(0, score - 1))];
    bar.className = `h-1.5 rounded-full transition-all ${lv.cls}`;
    bar.style.width = lv.w;
    label.className = `text-[11px] font-semibold ${lv.tCls}`;
    label.textContent = lv.text;
  }

  function secureRandomIndex(max) {
    if (window.crypto && window.crypto.getRandomValues) {
      const arr = new Uint32Array(1);
      window.crypto.getRandomValues(arr);
      return arr[0] % max;
    }
    return Math.floor(Math.random() * max);
  }

  function genPassword() {
    const len = Number(document.getElementById('pw-len').value);
    document.getElementById('pw-len-val').textContent = `${len} ký tự`;
    let chars = 'abcdefghijklmnopqrstuvwxyz';
    let setsCount = 1;
    if (document.getElementById('pw-upper').checked) { chars += 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'; setsCount++; }
    if (document.getElementById('pw-num').checked) { chars += '0123456789'; setsCount++; }
    if (document.getElementById('pw-sym').checked) { chars += '!@#$%^&*()-_=+[]{}'; setsCount++; }
    let out = '';
    for (let i = 0; i < len; i++) out += chars[secureRandomIndex(chars.length)];
    document.getElementById('pw-output').value = out;
    updateStrength(out, setsCount);
  }

  document.getElementById('pw-len').addEventListener('input', genPassword);
  ['pw-upper', 'pw-num', 'pw-sym'].forEach(id => {
    document.getElementById(id).addEventListener('change', genPassword);
  });
  document.getElementById('pw-gen-btn').addEventListener('click', genPassword);
  document.getElementById('pw-copy-btn').addEventListener('click', () => copyText(document.getElementById('pw-output').value, 'Đã sao chép mật khẩu!'));
  genPassword();
};
