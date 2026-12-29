window.initTextTools = function () {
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
      else if (act === 'dedup') {
        const seen = new Set();
        el.value = el.value.split(/\r?\n/).filter(line => {
          const k = line.trim();
          if (!k || seen.has(k)) return false;
          seen.add(k); return true;
        }).join('\n');
      }
      else if (act === 'copy') copyText(el.value);
      updateTextStats();
    });
  });
};
