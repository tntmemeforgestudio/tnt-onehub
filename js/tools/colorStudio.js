window.initColorStudio = function () {
  const { copyText } = window.AppUtils;

  function hslToHex(h, s, l) {
    l /= 100;
    const a = s * Math.min(l, 1 - l) / 100;
    const f = n => {
      const k = (n + h / 30) % 12;
      const color = l - a * Math.max(Math.min(k - 3, 9 - k, 1), -1);
      return Math.round(255 * color).toString(16).padStart(2, '0');
    };
    return `#${f(0)}${f(8)}${f(4)}`.toUpperCase();
  }

  function hexToHsl(hex) {
    let r = parseInt(hex.slice(1, 3), 16) / 255;
    let g = parseInt(hex.slice(3, 5), 16) / 255;
    let b = parseInt(hex.slice(5, 7), 16) / 255;
    const max = Math.max(r, g, b), min = Math.min(r, g, b);
    let h = 0, s = 0, l = (max + min) / 2;
    if (max !== min) {
      const d = max - min;
      s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
      switch (max) {
        case r: h = (g - b) / d + (g < b ? 6 : 0); break;
        case g: h = (b - r) / d + 2; break;
        case b: h = (r - g) / d + 4; break;
      }
      h *= 60;
    }
    return [Math.round(h), Math.round(s * 100), Math.round(l * 100)];
  }

  function updatePalette() {
    const hex = document.getElementById('clr-picker').value.toUpperCase();
    const scheme = document.getElementById('clr-scheme').value;
    const r = parseInt(hex.slice(1, 3), 16);
    const g = parseInt(hex.slice(3, 5), 16);
    const b = parseInt(hex.slice(5, 7), 16);
    const [h, s, l] = hexToHsl(hex);

    document.getElementById('clr-hex').textContent = hex;
    document.getElementById('clr-rgb').textContent = `rgb(${r}, ${g}, ${b})`;
    document.getElementById('clr-hsl').textContent = `hsl(${h}, ${s}%, ${l}%)`;

    let colors = [];
    if (scheme === 'analogous') {
      colors = [-30, -15, 0, 15, 30].map(off => hslToHex((h + off + 360) % 360, s, l));
    } else if (scheme === 'complementary') {
      colors = [
        hslToHex(h, s, Math.max(18, l - 18)),
        hex,
        hslToHex(h, s, Math.min(88, l + 18)),
        hslToHex((h + 180) % 360, s, l),
        hslToHex((h + 180) % 360, s, Math.max(20, l - 15))
      ];
    } else if (scheme === 'triadic') {
      colors = [
        hex,
        hslToHex((h + 120) % 360, s, l),
        hslToHex((h + 240) % 360, s, l),
        hslToHex(h, Math.max(20, s - 25), Math.min(90, l + 20)),
        hslToHex((h + 120) % 360, s, Math.max(20, l - 15))
      ];
    } else {
      colors = [15, 30, 50, 70, 85].map(light => hslToHex(h, s, light));
    }

    const row = document.getElementById('clr-palette-row');
    row.innerHTML = colors.map(c => `
      <button type="button" data-copy-clr="${c}" class="group rounded-xl overflow-hidden border border-slate-200 text-left hover:scale-[1.02] transition shadow-sm">
        <div class="h-20 w-full" style="background:${c}"></div>
        <div class="p-2 bg-white text-center font-mono text-xs font-bold text-slate-800 group-hover:text-pink-600">${c}</div>
      </button>
    `).join('');
    row.querySelectorAll('[data-copy-clr]').forEach(btn => {
      btn.addEventListener('click', () => copyText(btn.dataset.copyClr, `Đã sao chép màu ${btn.dataset.copyClr}!`));
    });
  }

  function updateGradient() {
    const c1 = document.getElementById('grad-c1').value;
    const c2 = document.getElementById('grad-c2').value;
    const deg = document.getElementById('grad-deg').value;
    document.getElementById('grad-deg-val').textContent = `${deg}°`;
    const css = `linear-gradient(${deg}deg, ${c1}, ${c2})`;
    document.getElementById('grad-preview').style.background = css;
    document.getElementById('grad-css').textContent = `background: ${css};`;
  }

  document.getElementById('clr-picker').addEventListener('input', updatePalette);
  document.getElementById('clr-scheme').addEventListener('change', updatePalette);
  document.getElementById('clr-random-btn').addEventListener('click', () => {
    const rnd = '#' + Math.floor(Math.random() * 16777215).toString(16).padStart(6, '0');
    document.getElementById('clr-picker').value = rnd;
    updatePalette();
  });
  document.getElementById('clr-copy-btn').addEventListener('click', () => copyText(document.getElementById('clr-hex').textContent, 'Đã sao chép mã HEX!'));

  ['grad-c1', 'grad-c2', 'grad-deg'].forEach(id => document.getElementById(id).addEventListener('input', updateGradient));
  document.getElementById('grad-copy-btn').addEventListener('click', () => copyText(document.getElementById('grad-css').textContent, 'Đã sao chép CSS Gradient!'));

  updatePalette();
  updateGradient();
};
