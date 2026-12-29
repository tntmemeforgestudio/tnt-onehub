/**
 * TNT OneHub — Điều hướng con cho Ghi âm / Quay Video / Sửa Video + Chế độ Sáng/Tối
 * Tách rõ từng chức năng độc lập, không trộn nút cấp phép và chế độ của mục khác.
 */
window.initMediaStudioTabs = function () {
  const panel = document.getElementById('panel-media-recorder');
  if (!panel) return;

  const tabBtns = panel.querySelectorAll('[data-mr-tab]');
  const permCard = document.getElementById('mr-card-perms');
  const modeCard = document.getElementById('mr-card-mode');
  const controlCard = document.getElementById('mr-card-control');
  const outputCard = document.getElementById('mr-output-wrap');
  const editorCard = document.getElementById('mr-editor-wrap');
  const includeMicWrap = document.getElementById('mr-include-mic-wrap');

  const permTitle = document.getElementById('mr-perm-title');
  const permDesc = document.getElementById('mr-perm-desc');
  const permCardMic = document.getElementById('mr-perm-card-mic');
  const permCardCam = document.getElementById('mr-perm-card-cam');
  const permCardScreen = document.getElementById('mr-perm-card-screen');
  const permScreenLabel = document.getElementById('mr-perm-screen-label');
  const permScreenBtn = document.getElementById('mr-perm-screen');
  const modeTitle = document.getElementById('mr-mode-title');
  const meterWrap = document.getElementById('mr-meter-wrap');
  const meterLabel = document.getElementById('mr-meter-label');
  const bitrateEl = document.getElementById('mr-bitrate');

  const AUDIO_MODES = ['audio-mic', 'audio-screen', 'audio-mix'];
  const VIDEO_MODES = ['video-cam', 'video-screen'];

  function applyModeVisibility(tab) {
    const isAudio = tab === 'audio';
    const modeBtns = panel.querySelectorAll('.mr-mode-btn');
    let activeModeBtn = null;
    let firstVisibleBtn = null;

    modeBtns.forEach(btn => {
      const m = btn.dataset.mode;
      const show = isAudio ? AUDIO_MODES.includes(m) : VIDEO_MODES.includes(m);
      btn.classList.toggle('hidden', !show);
      if (show && !firstVisibleBtn) firstVisibleBtn = btn;
      if (show && btn.classList.contains('bg-slate-900')) activeModeBtn = btn;
    });

    // Chuyển chế độ ghi sang lựa chọn đầu tiên của tab nếu chế độ cũ thuộc tab khác
    if (!activeModeBtn && firstVisibleBtn) {
      firstVisibleBtn.click();
    }

    // Tách rõ thẻ cấp phép theo đúng chức năng
    if (permCardMic) permCardMic.classList.toggle('hidden', !isAudio);
    if (permCardCam) permCardCam.classList.toggle('hidden', isAudio);
    if (permCardScreen) permCardScreen.classList.remove('hidden');

    if (permTitle) {
      permTitle.textContent = isAudio
        ? '1. Nguồn âm thanh cần cấp phép'
        : '1. Thiết bị quay hình cần cấp phép';
    }
    if (permDesc) {
      permDesc.textContent = isAudio
        ? 'Chọn Micro để thu giọng nói, hoặc chọn Tab / Nguồn để thu âm thanh nguyên bản Stereo 48kHz (tự động tắt lọc giọng nói gây rè nhạc).'
        : 'Cấp phép Camera hoặc Màn hình để quay video. Nếu muốn thu kèm giọng nói hãy bật tùy chọn Micro bên dưới.';
    }
    if (permScreenLabel) {
      permScreenLabel.textContent = isAudio ? 'Âm thanh Tab / Hệ thống' : 'Màn hình / Ứng dụng';
    }
    if (permScreenBtn) {
      permScreenBtn.textContent = isAudio ? 'Chọn Tab / Nguồn' : 'Cấp phép Màn hình';
    }
    if (modeTitle) {
      modeTitle.textContent = isAudio
        ? '2. Chọn chế độ ghi âm & định dạng xuất'
        : '2. Chọn chế độ quay video & định dạng xuất';
    }
    if (meterWrap) {
      meterWrap.classList.toggle('hidden', !isAudio);
    }
    if (meterLabel && isAudio) {
      meterLabel.textContent = 'Mức tín hiệu âm thanh đang thu';
    }

    // Ẩn tùy chọn "Video nét cao (2.5 Mbps)" khi chỉ Ghi âm
    if (bitrateEl) {
      const videoOpt = bitrateEl.querySelector('option[value="2500000"]');
      if (videoOpt) videoOpt.hidden = isAudio;
      if (isAudio && bitrateEl.value === '2500000') {
        bitrateEl.value = '256000';
      }
    }

    if (includeMicWrap) {
      includeMicWrap.classList.toggle('hidden', isAudio);
    }

    // Ẩn khung xem trước camera/màn hình khi ở tab Ghi âm cho gọn mắt
    const previewBox = document.getElementById('mr-preview-box');
    if (previewBox) {
      previewBox.classList.toggle('hidden', isAudio);
    }
  }

  function switchTab(tab) {
    tabBtns.forEach(btn => {
      const isActive = btn.dataset.mrTab === tab;
      btn.setAttribute('aria-selected', isActive ? 'true' : 'false');
      btn.classList.toggle('mr-tab-active', isActive);
    });

    const isEditor = tab === 'editor';
    if (permCard) permCard.classList.toggle('hidden', isEditor);
    if (modeCard) modeCard.classList.toggle('hidden', isEditor);
    if (controlCard) controlCard.classList.toggle('hidden', isEditor);
    if (editorCard) editorCard.classList.toggle('hidden', !isEditor);

    if (isEditor && outputCard) {
      outputCard.dataset.wasHiddenByEditor = outputCard.classList.contains('hidden') ? '1' : '0';
      outputCard.classList.add('hidden');
    } else if (outputCard && outputCard.dataset.wasHiddenByEditor === '0') {
      outputCard.classList.remove('hidden');
      delete outputCard.dataset.wasHiddenByEditor;
    }

    if (!isEditor) {
      applyModeVisibility(tab);
    }

    if (tab === 'editor' && typeof window.__veSyncLatestRecording === 'function') {
      window.__veSyncLatestRecording();
    }
  }

  tabBtns.forEach(btn => {
    btn.addEventListener('click', () => switchTab(btn.dataset.mrTab));
  });

  // Nút chuyển giao diện Sáng / Tối riêng cho khu vực Media Studio
  const lightBtn = document.getElementById('mr-theme-light');
  const darkBtn = document.getElementById('mr-theme-dark');

  function setTheme(theme) {
    const isDark = theme === 'dark';
    panel.classList.toggle('mr-dark', isDark);
    if (lightBtn) {
      lightBtn.classList.toggle('mr-theme-active', !isDark);
      lightBtn.setAttribute('aria-pressed', !isDark ? 'true' : 'false');
    }
    if (darkBtn) {
      darkBtn.classList.toggle('mr-theme-active', isDark);
      darkBtn.setAttribute('aria-pressed', isDark ? 'true' : 'false');
    }
  }

  if (lightBtn) lightBtn.addEventListener('click', () => setTheme('light'));
  if (darkBtn) darkBtn.addEventListener('click', () => setTheme('dark'));

  // Khởi tạo mặc định: Sáng & tab Ghi âm
  setTheme('light');
  switchTab('audio');
};
