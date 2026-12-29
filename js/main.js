document.addEventListener('DOMContentLoaded', () => {
  const { TOOLS_META } = window.APP_DATA;

  function switchTool(toolId) {
    document.querySelectorAll('.tool-panel').forEach(p => p.classList.remove('active'));
    const target = document.getElementById('panel-' + toolId);
    if (target) target.classList.add('active');

    document.querySelectorAll('.nav-item').forEach(btn => {
      btn.classList.toggle('active', btn.dataset.tool === toolId);
    });

    const meta = TOOLS_META.find(t => t.id === toolId);
    const backBtn = document.getElementById('back-home-btn');
    const i18n = window.TNT_I18N;
    if (meta) {
      document.getElementById('breadcrumb-group').textContent = (i18n && i18n.getGroupTitle) ? i18n.getGroupTitle(meta.groupName) : meta.groupName;
      document.getElementById('breadcrumb-title').textContent = (i18n && i18n.getToolTitle) ? i18n.getToolTitle(meta.id, meta.title) : meta.title;
      backBtn.classList.remove('hidden');
      backBtn.classList.add('inline-flex');
    } else {
      document.getElementById('breadcrumb-group').textContent = (i18n && i18n.getGroupTitle) ? i18n.getGroupTitle('Tổng quan') : 'Tổng quan';
      document.getElementById('breadcrumb-title').textContent = (i18n && i18n.getToolTitle) ? i18n.getToolTitle('home', 'Trang chủ Phân mục') : 'Trang chủ Phân mục';
      backBtn.classList.add('hidden');
      backBtn.classList.remove('inline-flex');
    }

    if (window.TntWorkspaceTabs && typeof window.TntWorkspaceTabs.activate === 'function') {
      window.TntWorkspaceTabs.activate(toolId);
    }

    document.getElementById('sidebar').classList.add('-translate-x-full');
    document.getElementById('sidebar-overlay').classList.add('hidden');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  let currentHomeFilter = 'all';
  function renderHomeCards(filterCat = currentHomeFilter) {
    currentHomeFilter = filterCat || 'all';
    const grid = document.getElementById('home-cards-grid');
    if (!grid) return;
    const i18n = window.TNT_I18N;
    const openLabel = (i18n && i18n.t) ? i18n.t('openSection', 'Mở phân mục') : 'Mở phân mục';
    const items = currentHomeFilter === 'all' ? TOOLS_META : TOOLS_META.filter(t => t.group === currentHomeFilter);
    grid.innerHTML = items.map(t => {
      const gLabel = (i18n && i18n.getGroupTitle) ? i18n.getGroupTitle(t.groupName) : t.groupName;
      const tTitle = (i18n && i18n.getToolTitle) ? i18n.getToolTitle(t.id, t.title) : t.title;
      const tDesc = (i18n && i18n.getToolDesc) ? i18n.getToolDesc(t.id, t.desc) : t.desc;
      return `
      <button type="button" data-open-tool="${t.id}" class="text-left bg-white rounded-2xl border border-slate-200 p-5 hover:border-indigo-300 hover:shadow-md transition group flex flex-col justify-between">
        <div>
          <div class="flex items-center justify-between mb-3">
            <div class="w-10 h-10 rounded-xl ${t.color} flex items-center justify-center">
              <i data-lucide="${t.icon}" class="w-5 h-5"></i>
            </div>
            <span class="text-[11px] font-semibold text-slate-400 bg-slate-50 px-2.5 py-1 rounded-full">${gLabel}</span>
          </div>
          <h4 class="text-base font-bold text-slate-900 group-hover:text-indigo-600 transition">${tTitle}</h4>
          <p class="text-xs text-slate-500 mt-1.5 leading-relaxed">${tDesc}</p>
        </div>
        <div class="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs font-bold text-indigo-600">
          <span>${openLabel}</span>
          <i data-lucide="arrow-right" class="w-4 h-4 group-hover:translate-x-1 transition"></i>
        </div>
      </button>
    `;
    }).join('');
    grid.querySelectorAll('[data-open-tool]').forEach(btn => {
      btn.addEventListener('click', () => switchTool(btn.dataset.openTool));
    });
    if (window.lucide) lucide.createIcons();
  }

  document.querySelectorAll('.nav-item').forEach(btn => btn.addEventListener('click', () => switchTool(btn.dataset.tool)));
  document.getElementById('brand-home-btn').addEventListener('click', () => window.location.reload());
  document.getElementById('back-home-btn').addEventListener('click', () => switchTool('home'));
  document.querySelectorAll('[data-jump]').forEach(btn => btn.addEventListener('click', () => switchTool(btn.dataset.jump)));

  document.getElementById('mobile-menu-btn').addEventListener('click', () => {
    document.getElementById('sidebar').classList.remove('-translate-x-full');
    document.getElementById('sidebar-overlay').classList.remove('hidden');
  });
  document.getElementById('close-sidebar-btn').addEventListener('click', () => {
    document.getElementById('sidebar').classList.add('-translate-x-full');
    document.getElementById('sidebar-overlay').classList.add('hidden');
  });
  document.getElementById('sidebar-overlay').addEventListener('click', () => {
    document.getElementById('sidebar').classList.add('-translate-x-full');
    document.getElementById('sidebar-overlay').classList.add('hidden');
  });

  if (typeof window.initWorkspaceShell === 'function') {
    window.initWorkspaceShell(switchTool);
  }

  document.querySelectorAll('.home-cat-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.home-cat-btn').forEach(b => {
        b.className = 'home-cat-btn px-3 py-1.5 rounded-lg text-xs font-semibold bg-white border border-slate-200 text-slate-600 hover:bg-slate-50';
      });
      btn.className = 'home-cat-btn px-3 py-1.5 rounded-lg text-xs font-semibold bg-slate-900 text-white';
      renderHomeCards(btn.dataset.cat);
    });
  });

  window.TntMainApp = { renderHomeCards, getCurrentHomeFilter: () => currentHomeFilter };
  renderHomeCards('all');

  if (window.TntSecurity && typeof window.TntSecurity.runSafeStartup === 'function') {
    window.TntSecurity.runSafeStartup(TOOLS_META);
  }

  const toolInitMap = [
    ['web-search', 'initWebSearch'],
    ['audio-text', 'initAudioToText'],
    ['banana3', 'initBanana3'],
    ['ai-skills', 'initAiSkills'],
    ['translator', 'initTranslator'],
    ['study-hub', 'initStudyHub'],
    ['code-sandbox', 'initCodeSandbox'],
    ['math-sci', 'initMathSci'],
    ['converters', 'initScience'],
    ['color-studio', 'initColorStudio'],
    ['text-tools', 'initTextTools'],
    ['qr-sec', 'initQrSec'],
    ['finance-calc', 'initFinanceCalc'],
    ['image-studio', 'initImageStudio'],
    ['pdf-tools', 'initPdfTools'],
    ['dev-utils', 'initDevUtils'],
    ['planner-notes', 'initPlannerNotes'],
    ['sprite-pixel', 'initSpritePixel'],
    ['audio-synth', 'initAudioSynth'],
    ['data-table', 'initDataTable'],
    ['media-recorder', 'initMediaRecorder'],
    ['media-recorder', 'initMediaStudioTabs'],
    ['media-recorder', 'initVideoEditor'],
    ['art-studio', 'initArtStudio'],
    ['url-inspector', 'initUrlInspector'],
    ['speed-test', 'initSpeedTest'],
    ['video-player', 'initVideoPlayer'],
    ['audio-editor', 'initAudioEditor'],
    ['vinyl-player', 'initVinylPlayer'],
    ['diff-checker', 'initDiffChecker'],
    ['graphics-library', 'initGraphicsLibrary'],
    ['batch-image', 'initBatchImageConvert'],
    ['favicon-gen', 'initFaviconGenerator'],
    ['css-gen', 'initCssGenerator'],
    ['barcode-qr', 'initBarcodeQrTool'],
    ['event-countdown', 'initEventCountdown'],
    ['world-clock', 'initWorldClock'],
    ['habit-tracker', 'initHabitTracker'],
    ['bmi-health', 'initBmiHealth'],
    ['split-bill', 'initSplitBill'],
    ['focus-audio', 'initFocusAudio'],
    ['settings', 'initSettings'],
    ['settings', 'initTroubleshootConsole']
  ];
  toolInitMap.forEach(([toolId, fn]) => {
    if (window.TntSecurity && typeof window.TntSecurity.runSafeInit === 'function') {
      window.TntSecurity.runSafeInit(toolId, fn);
    } else {
      try {
        if (typeof window[fn] === 'function') window[fn]();
      } catch (err) {
        console.error('Init error in ' + fn + ':', err);
      }
    }
  });

  if (window.lucide) lucide.createIcons();
});

/* Register Service Worker for offline PWA support (HTTPS or localhost only) */
if (typeof navigator !== 'undefined' && 'serviceWorker' in navigator) {
  const isLocal = location.hostname === 'localhost' || location.hostname === '127.0.0.1';
  if (location.protocol === 'https:' || isLocal) {
    window.addEventListener('load', () => {
      navigator.serviceWorker.register('./sw.js', { scope: './' }).catch(() => {});
    });
  }
}
