/**
 * TNT OneHub — Custom Select Enhancer (js/customSelect.js)
 * Nâng cấp toàn bộ thẻ <select> mặc định thô sơ thành menu thả xuống hiện đại,
 * giữ nguyên 100% logic, id, value và sự kiện change của từng tiện ích.
 */
(function () {
  'use strict';

  const ENHANCED = new WeakMap();
  let activeInstance = null;

  function isDarkContext(el) {
    if (document.documentElement.classList.contains('dark')) return true;
    return !!(el && el.closest && el.closest('.mr-dark'));
  }

  function closeActive(restoreFocus) {
    if (!activeInstance) return;
    const inst = activeInstance;
    activeInstance = null;
    inst.wrap.classList.remove('is-open');
    inst.trigger.setAttribute('aria-expanded', 'false');
    if (inst.menu && inst.menu.parentNode) {
      inst.menu.classList.remove('is-visible');
      const m = inst.menu;
      inst.menu = null;
      setTimeout(() => {
        if (m.parentNode) m.parentNode.removeChild(m);
      }, 160);
    }
    if (restoreFocus && inst.trigger) {
      inst.trigger.focus({ preventScroll: true });
    }
  }

  function positionMenu(inst) {
    if (!inst.menu) return;
    const rect = inst.trigger.getBoundingClientRect();
    const menu = inst.menu;
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const spaceBelow = vh - rect.bottom - 10;
    const spaceAbove = rect.top - 10;
    const desiredH = Math.min(290, menu.scrollHeight || 220);
    const openUp = spaceBelow < Math.min(desiredH, 180) && spaceAbove > spaceBelow;

    menu.style.minWidth = `${Math.max(160, Math.round(rect.width))}px`;
    menu.style.maxWidth = `${Math.max(220, vw - 16)}px`;
    menu.style.maxHeight = `${Math.max(120, Math.min(290, openUp ? spaceAbove : spaceBelow))}px`;

    let left = rect.left;
    const actualW = menu.offsetWidth || rect.width;
    if (left + actualW > vw - 8) left = Math.max(8, vw - actualW - 8);
    menu.style.left = `${Math.round(left)}px`;

    if (openUp) {
      menu.classList.add('is-up');
      menu.style.top = 'auto';
      menu.style.bottom = `${Math.round(vh - rect.top + 6)}px`;
    } else {
      menu.classList.remove('is-up');
      menu.style.bottom = 'auto';
      menu.style.top = `${Math.round(rect.bottom + 6)}px`;
    }
  }

  function syncLabel(inst) {
    const sel = inst.select;
    const opt = sel.options[sel.selectedIndex];
    inst.labelEl.textContent = opt ? opt.textContent.trim() : 'Chọn mục...';
    inst.trigger.disabled = !!sel.disabled;
  }

  function buildMenuOptions(inst) {
    const menu = inst.menu;
    if (!menu) return;
    menu.textContent = '';
    const sel = inst.select;
    let visibleIdx = 0;

    for (let i = 0; i < sel.options.length; i++) {
      const opt = sel.options[i];
      if (opt.hidden) continue;

      const btn = document.createElement('button');
      btn.type = 'button';
      btn.role = 'option';
      btn.dataset.optIndex = String(i);
      const isSelected = i === sel.selectedIndex;
      btn.className = 'tnt-cs-option' + (isSelected ? ' is-selected' : '');
      btn.setAttribute('aria-selected', isSelected ? 'true' : 'false');
      if (opt.disabled) btn.disabled = true;

      const textSpan = document.createElement('span');
      textSpan.className = 'tnt-cs-option-text';
      textSpan.textContent = opt.textContent.trim();

      const check = document.createElement('span');
      check.className = 'tnt-cs-check';
      check.setAttribute('aria-hidden', 'true');

      btn.appendChild(textSpan);
      btn.appendChild(check);

      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        if (opt.disabled) return;
        const changed = sel.value !== opt.value || sel.selectedIndex !== i;
        sel.selectedIndex = i;
        syncLabel(inst);
        closeActive(true);
        if (changed) {
          sel.dispatchEvent(new Event('change', { bubbles: true }));
          sel.dispatchEvent(new Event('input', { bubbles: true }));
        }
      });

      menu.appendChild(btn);
      if (isSelected) inst.focusedIdx = visibleIdx;
      visibleIdx++;
    }
  }

  function openMenu(inst) {
    if (inst.select.disabled) return;
    if (activeInstance === inst) {
      closeActive(false);
      return;
    }
    closeActive(false);

    const menu = document.createElement('div');
    menu.className = 'tnt-cs-menu' + (isDarkContext(inst.wrap) ? ' is-dark' : '');
    menu.setAttribute('role', 'listbox');
    inst.menu = menu;
    inst.focusedIdx = -1;

    buildMenuOptions(inst);
    document.body.appendChild(menu);
    positionMenu(inst);

    inst.wrap.classList.add('is-open');
    inst.trigger.setAttribute('aria-expanded', 'true');
    activeInstance = inst;

    requestAnimationFrame(() => {
      if (inst.menu === menu) {
        menu.classList.add('is-visible');
        const selBtn = menu.querySelector('.tnt-cs-option.is-selected');
        if (selBtn && typeof selBtn.scrollIntoView === 'function') {
          selBtn.scrollIntoView({ block: 'nearest' });
        }
      }
    });
  }

  function moveFocus(inst, delta) {
    if (!inst.menu) return;
    const items = Array.from(inst.menu.querySelectorAll('.tnt-cs-option:not(:disabled)'));
    if (!items.length) return;
    let next = inst.focusedIdx + delta;
    if (next < 0) next = items.length - 1;
    if (next >= items.length) next = 0;
    items.forEach((el, idx) => el.classList.toggle('is-focused', idx === next));
    inst.focusedIdx = next;
    if (typeof items[next].scrollIntoView === 'function') {
      items[next].scrollIntoView({ block: 'nearest' });
    }
  }

  function enhanceSelect(select) {
    if (!select || ENHANCED.has(select)) return;
    if (select.multiple || (select.size && select.size > 1)) return;
    if (select.dataset.nativeSelect === '1') return;
    if (select.closest('.gl-dd')) return;

    const wrap = document.createElement('div');
    wrap.className = 'tnt-cs-wrap';

    const trigger = document.createElement('button');
    trigger.type = 'button';
    trigger.className = 'tnt-cs-trigger';
    trigger.setAttribute('aria-haspopup', 'listbox');
    trigger.setAttribute('aria-expanded', 'false');

    const labelEl = document.createElement('span');
    labelEl.className = 'tnt-cs-label';

    const arrow = document.createElement('span');
    arrow.className = 'tnt-cs-arrow';
    arrow.setAttribute('aria-hidden', 'true');

    trigger.appendChild(labelEl);
    trigger.appendChild(arrow);

    select.parentNode.insertBefore(wrap, select);
    wrap.appendChild(select);
    wrap.appendChild(trigger);
    select.classList.add('tnt-cs-native');
    select.tabIndex = -1;

    const inst = { select, wrap, trigger, labelEl, menu: null, focusedIdx: -1 };
    ENHANCED.set(select, inst);
    syncLabel(inst);

    trigger.addEventListener('click', (e) => {
      e.preventDefault();
      e.stopPropagation();
      openMenu(inst);
    });

    trigger.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
        e.preventDefault();
        if (activeInstance !== inst) openMenu(inst);
        else moveFocus(inst, e.key === 'ArrowDown' ? 1 : -1);
      } else if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        if (activeInstance === inst && inst.menu) {
          const focused = inst.menu.querySelector('.tnt-cs-option.is-focused');
          if (focused) focused.click();
          else closeActive(true);
        } else {
          openMenu(inst);
        }
      } else if (e.key === 'Escape') {
        closeActive(true);
      }
    });

    select.addEventListener('change', () => syncLabel(inst));

    // Theo dõi khi JS khác cập nhật danh sách option động (vd: #mr-format, #fc-deck-select)
    if (typeof MutationObserver === 'function') {
      const mo = new MutationObserver(() => {
        syncLabel(inst);
        if (activeInstance === inst && inst.menu) {
          buildMenuOptions(inst);
          positionMenu(inst);
        }
      });
      mo.observe(select, { childList: true, subtree: true, attributes: true, attributeFilter: ['disabled', 'hidden', 'selected'] });
    }
  }

  function enhanceAll(root) {
    const scope = root && root.querySelectorAll ? root : document;
    scope.querySelectorAll('select').forEach(enhanceSelect);
  }

  document.addEventListener('click', (e) => {
    if (!activeInstance) return;
    if (activeInstance.wrap.contains(e.target)) return;
    if (activeInstance.menu && activeInstance.menu.contains(e.target)) return;
    closeActive(false);
  });

  window.addEventListener('resize', () => {
    if (activeInstance) positionMenu(activeInstance);
  });

  window.addEventListener('scroll', () => {
    if (activeInstance) positionMenu(activeInstance);
  }, true);

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && activeInstance) {
      closeActive(true);
    }
  });

  // Expose helper để dùng khi JS sinh thêm <select> mới
  window.TNTCusSelect = {
    enhanceAll,
    syncAll: () => {
      document.querySelectorAll('select').forEach((s) => {
        const inst = ENHANCED.get(s);
        if (inst) syncLabel(inst);
      });
    }
  };

  function boot() {
    enhanceAll(document);
    // Đợi các script init hoàn tất populate option động (vd: mediaRecorder, flashcards)
    setTimeout(() => window.TNTCusSelect.syncAll(), 80);
    setTimeout(() => window.TNTCusSelect.syncAll(), 350);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();
