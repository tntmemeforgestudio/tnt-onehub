/**
 * TNT OneHub — Xưởng Tạo CSS Nhanh (Nâng cấp đầy đủ: 5 chế độ + Preset + Xuất .css)
 */
(function () {
  'use strict';

  function hexToRgb(hex) {
    const clean = (hex || '#6366f1').replace('#', '');
    const n = parseInt(clean.length === 3 ? clean.replace(/(.)/g, '$1$1') : clean, 16) || 0;
    return `${(n >> 16) & 255}, ${(n >> 8) & 255}, ${n & 255}`;
  }

  function shiftHex(hex, amount) {
    const clean = (hex || '#1c1c1c').replace('#', '');
    const n = parseInt(clean.length === 3 ? clean.replace(/(.)/g, '$1$1') : clean, 16) || 0;
    const clamp = v => Math.max(0, Math.min(255, v));
    const r = clamp(((n >> 16) & 255) + amount);
    const g = clamp(((n >> 8) & 255) + amount);
    const b = clamp((n & 255) + amount);
    return `#${((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1)}`;
  }

  window.initCssGenerator = function initCssGenerator() {
    const panel = document.getElementById('panel-css-gen');
    if (!panel || panel.dataset.ready === '1') return;
    panel.dataset.ready = '1';

    const modeBtns = panel.querySelectorAll('[data-cg-mode]');
    const stageBtns = panel.querySelectorAll('[data-cg-stage]');
    const presetBtns = panel.querySelectorAll('[data-cg-preset]');
    const stage = document.getElementById('cg-stage');
    const preview = document.getElementById('cg-preview');
    const codeEl = document.getElementById('cg-code');
    const copyBtn = document.getElementById('cg-copy-btn');
    const dlBtn = document.getElementById('cg-dl-btn');

    const ctrlShadow = document.getElementById('cg-ctrl-shadow');
    const ctrlGlass = document.getElementById('cg-ctrl-glass');
    const ctrlBorder = document.getElementById('cg-ctrl-border');
    const ctrlText = document.getElementById('cg-ctrl-text');
    const ctrlNeu = document.getElementById('cg-ctrl-neu');

    const $ = id => document.getElementById(id);
    const val = (id, text) => { const el = $(id); if (el) el.textContent = text; };

    let mode = 'shadow';

    function setStageBackdrop(forGlass) {
      if (forGlass) {
        stage.style.backgroundImage =
          'radial-gradient(circle at 22% 30%, rgba(236,72,153,0.75) 0%, transparent 45%),' +
          'radial-gradient(circle at 78% 72%, rgba(34,211,238,0.72) 0%, transparent 46%),' +
          'radial-gradient(circle at 55% 20%, rgba(99,102,241,0.65) 0%, transparent 42%)';
        stage.style.backgroundSize = '100% 100%';
      } else {
        stage.style.backgroundImage = '';
        stage.style.backgroundSize = '';
      }
    }

    function render() {
      ctrlShadow.style.display = mode === 'shadow' ? 'grid' : 'none';
      ctrlGlass.style.display = mode === 'glass' ? 'grid' : 'none';
      ctrlBorder.style.display = mode === 'border' ? 'grid' : 'none';
      ctrlText.style.display = mode === 'text' ? 'grid' : 'none';
      ctrlNeu.style.display = mode === 'neu' ? 'grid' : 'none';

      setStageBackdrop(mode === 'glass');
      preview.style.cssText = '';
      preview.textContent = 'TNT OneHub UI';
      let cssOut = '';

      if (mode === 'shadow') {
        const x = $('cg-sh-x').value;
        const y = $('cg-sh-y').value;
        const blur = $('cg-sh-blur').value;
        const spread = $('cg-sh-spread').value;
        const a = (Number($('cg-sh-alpha').value) / 100).toFixed(2);
        const rad = $('cg-sh-rad').value;
        const inset = $('cg-sh-inset').checked;
        const bg = $('cg-sh-bg').value;
        const rgb = hexToRgb($('cg-sh-color').value);

        val('cg-sh-x-v', `${x}px`);
        val('cg-sh-y-v', `${y}px`);
        val('cg-sh-blur-v', `${blur}px`);
        val('cg-sh-spread-v', `${spread}px`);
        val('cg-sh-alpha-v', `${$('cg-sh-alpha').value}%`);
        val('cg-sh-rad-v', `${rad}px`);

        const shVal = `${inset ? 'inset ' : ''}${x}px ${y}px ${blur}px ${spread}px rgba(${rgb}, ${a})`;
        preview.style.boxShadow = shVal;
        preview.style.borderRadius = `${rad}px`;
        preview.style.background = bg;
        preview.style.color = '#ffffff';
        preview.style.border = '1px solid #2e2e2e';
        cssOut = `.card-shadow {\n  background: ${bg};\n  border-radius: ${rad}px;\n  box-shadow: ${shVal};\n}`;
      } else if (mode === 'glass') {
        const b = `${$('cg-gl-blur').value}px`;
        const sat = `${$('cg-gl-sat').value}%`;
        const a = (Number($('cg-gl-alpha').value) / 100).toFixed(2);
        const ba = (Number($('cg-gl-ba').value) / 100).toFixed(2);
        const r = `${$('cg-gl-radius').value}px`;
        const rgb = hexToRgb($('cg-gl-tint').value);

        val('cg-gl-blur-v', b);
        val('cg-gl-sat-v', sat);
        val('cg-gl-alpha-v', `${$('cg-gl-alpha').value}%`);
        val('cg-gl-ba-v', `${$('cg-gl-ba').value}%`);
        val('cg-gl-radius-v', r);

        preview.style.background = `rgba(${rgb}, ${a})`;
        preview.style.backdropFilter = `blur(${b}) saturate(${sat})`;
        preview.style.webkitBackdropFilter = `blur(${b}) saturate(${sat})`;
        preview.style.border = `1px solid rgba(255, 255, 255, ${ba})`;
        preview.style.borderRadius = r;
        preview.style.color = stage.classList.contains('et-stage-light') ? '#111111' : '#ffffff';
        preview.style.boxShadow = '0 10px 30px rgba(0, 0, 0, 0.28)';
        cssOut = `.glass-card {\n  background: rgba(${rgb}, ${a});\n  backdrop-filter: blur(${b}) saturate(${sat});\n  -webkit-backdrop-filter: blur(${b}) saturate(${sat});\n  border: 1px solid rgba(255, 255, 255, ${ba});\n  border-radius: ${r};\n}`;
      } else if (mode === 'border') {
        const w = `${$('cg-bd-w').value}px`;
        const r = `${$('cg-bd-r').value}px`;
        const ang = `${$('cg-bd-ang').value}deg`;
        const c1 = $('cg-bd-c1').value;
        const c2 = $('cg-bd-c2').value;
        const bg = $('cg-bd-bg').value;

        val('cg-bd-w-v', w);
        val('cg-bd-r-v', r);
        val('cg-bd-ang-v', ang);

        preview.style.border = `${w} solid transparent`;
        preview.style.borderRadius = r;
        preview.style.background = `linear-gradient(${bg}, ${bg}) padding-box, linear-gradient(${ang}, ${c1}, ${c2}) border-box`;
        preview.style.color = '#ffffff';
        cssOut = `.gradient-border {\n  border: ${w} solid transparent;\n  border-radius: ${r};\n  background:\n    linear-gradient(${bg}, ${bg}) padding-box,\n    linear-gradient(${ang}, ${c1}, ${c2}) border-box;\n}`;
      } else if (mode === 'text') {
        const txt = $('cg-tx-str').value || 'TNT OneHub';
        const c1 = $('cg-tx-c1').value;
        const c2 = $('cg-tx-c2').value;
        const ang = `${$('cg-tx-ang').value}deg`;
        const sz = `${$('cg-tx-size').value}px`;
        val('cg-tx-ang-v', ang);
        val('cg-tx-size-v', sz);

        preview.textContent = txt;
        preview.style.background = `linear-gradient(${ang}, ${c1}, ${c2})`;
        preview.style.webkitBackgroundClip = 'text';
        preview.style.backgroundClip = 'text';
        preview.style.color = 'transparent';
        preview.style.border = 'none';
        preview.style.width = 'auto';
        preview.style.height = 'auto';
        preview.style.fontSize = sz;
        preview.style.fontWeight = '900';
        cssOut = `.text-gradient {\n  font-size: ${sz};\n  font-weight: 900;\n  background: linear-gradient(${ang}, ${c1}, ${c2});\n  -webkit-background-clip: text;\n  background-clip: text;\n  color: transparent;\n}`;
      } else {
        const base = $('cg-nu-base').value;
        const dist = Number($('cg-nu-dist').value);
        const blur = Number($('cg-nu-blur').value);
        const rad = `${$('cg-nu-rad').value}px`;
        const pressed = $('cg-nu-pressed').checked;
        val('cg-nu-dist-v', `${dist}px`);
        val('cg-nu-blur-v', `${blur}px`);
        val('cg-nu-rad-v', rad);

        const lightC = shiftHex(base, 26);
        const darkC = shiftHex(base, -26);
        const inset = pressed ? 'inset ' : '';
        const sh = `${inset}${dist}px ${dist}px ${blur}px ${darkC}, ${inset}-${dist}px -${dist}px ${blur}px ${lightC}`;
        stage.style.backgroundImage = 'none';
        stage.style.backgroundColor = base;
        preview.style.background = base;
        preview.style.boxShadow = sh;
        preview.style.border = 'none';
        preview.style.borderRadius = rad;
        preview.style.color = '#ffffff';
        cssOut = `.neumorphic-card {\n  background: ${base};\n  border-radius: ${rad};\n  box-shadow: ${sh};\n}`;
      }

      if (mode !== 'neu') stage.style.backgroundColor = '';
      codeEl.textContent = cssOut;
    }

    function applyPreset(name) {
      if (name === 'neon') {
        mode = 'shadow';
        $('cg-sh-x').value = 0; $('cg-sh-y').value = 0; $('cg-sh-blur').value = 34;
        $('cg-sh-spread').value = 2; $('cg-sh-alpha').value = 78;
        $('cg-sh-color').value = '#22d3ee'; $('cg-sh-bg').value = '#0a0a0a';
        $('cg-sh-inset').checked = false;
      } else if (name === 'soft') {
        mode = 'neu';
        $('cg-nu-base').value = '#1f1f1f'; $('cg-nu-dist').value = 9;
        $('cg-nu-blur').value = 18; $('cg-nu-rad').value = 20;
        $('cg-nu-pressed').checked = false;
      } else if (name === 'glass-dark') {
        mode = 'glass';
        $('cg-gl-blur').value = 16; $('cg-gl-sat').value = 150;
        $('cg-gl-alpha').value = 14; $('cg-gl-ba').value = 26;
        $('cg-gl-radius').value = 18; $('cg-gl-tint').value = '#000000';
      } else if (name === 'rainbow') {
        mode = 'border';
        $('cg-bd-w').value = 3; $('cg-bd-r').value = 18; $('cg-bd-ang').value = 135;
        $('cg-bd-c1').value = '#6366f1'; $('cg-bd-c2').value = '#ec4899';
        $('cg-bd-bg').value = '#0a0a0a';
      }
      modeBtns.forEach(b => b.classList.toggle('is-active', b.dataset.cgMode === mode));
      render();
    }

    modeBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        mode = btn.dataset.cgMode;
        modeBtns.forEach(b => b.classList.toggle('is-active', b === btn));
        render();
      });
    });

    presetBtns.forEach(btn => {
      btn.addEventListener('click', () => applyPreset(btn.dataset.cgPreset));
    });

    stageBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        const dark = btn.dataset.cgStage === 'dark';
        stageBtns.forEach(b => b.classList.toggle('is-active', b === btn));
        stage.classList.toggle('et-stage-dark', dark);
        stage.classList.toggle('et-stage-light', !dark);
        render();
      });
    });

    panel.querySelectorAll('input').forEach(inp => inp.addEventListener('input', render));

    copyBtn.addEventListener('click', () => {
      const txt = codeEl.textContent;
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(txt).catch(() => {});
      }
      if (window.AppUtils && typeof window.AppUtils.showToast === 'function') {
        window.AppUtils.showToast('Đã sao chép mã CSS!');
      }
    });

    dlBtn.addEventListener('click', () => {
      const blob = new Blob([codeEl.textContent + '\n'], { type: 'text/css;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `tnt-${mode}.css`;
      a.click();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    });

    render();
  };
})();
