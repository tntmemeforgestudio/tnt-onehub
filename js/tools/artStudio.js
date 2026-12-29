window.initArtStudio = function () {
  const { showToast } = window.AppUtils || {};
  const notify = (msg) => {
    if (typeof showToast === 'function') showToast(msg);
  };

  const $ = (id) => document.getElementById(id);
  const displayCanvas = $('art-canvas');
  if (!displayCanvas) return;
  const displayCtx = displayCanvas.getContext('2d', { willReadFrequently: true });

  const MAX_FLOOD_FILL_PIXELS = 4 * 1024 * 1024; // 4 MP guard against tab freeze on low-spec devices
  const MAX_HISTORY_STEPS = 20;
  const MAX_HISTORY_BYTES = 32 * 1024 * 1024; // 32 MB COMBINED cap for Undo + Redo

  const state = {
    width: 800,
    height: 600,
    tool: 'brush', // pencil | brush | spray | flat | eraser | fill | line | rect | circle | eyedropper
    color: '#1e293b',
    size: 8,
    opacity: 1,
    bgColor: '#ffffff',
    showGrid: false,
    fillShape: false,
    layers: [], // { id, name, visible, opacity, canvas, ctx }
    activeLayerIdx: 0,
    nextLayerId: 1,
    hasEdits: false,
    drawing: false,
    startX: 0,
    startY: 0,
    lastX: 0,
    lastY: 0,
    snapshotBeforeStroke: null,
    undoStack: [], // { layerId, data, bytes }
    redoStack: [],
    undoBytes: 0,
    redoBytes: 0,
    maxHistory: MAX_HISTORY_STEPS,
    maxHistoryBytes: MAX_HISTORY_BYTES
  };

  const PALETTE = [
    '#0f172a', '#475569', '#ffffff', '#dc2626', '#ea580c',
    '#f59e0b', '#eab308', '#16a34a', '#0d9488', '#0284c7',
    '#2563eb', '#4f46e5', '#7c3aed', '#db2777', '#92400e', '#f472b6'
  ];

  const elPalette = $('art-palette');
  const elColor = $('art-color');
  const elSize = $('art-size');
  const elSizeVal = $('art-size-val');
  const elOpacity = $('art-opacity');
  const elOpacityVal = $('art-opacity-val');
  const elBg = $('art-bg');
  const elCanvasSize = $('art-canvas-size');
  const elFillShape = $('art-fill-shape');
  const elGrid = $('art-grid-toggle');
  const elLayers = $('art-layers-list');
  const elStatus = $('art-status');
  const btnUndo = $('art-undo');
  const btnRedo = $('art-redo');
  const btnClearLayer = $('art-clear-layer');
  const btnAddLayer = $('art-add-layer');
  const btnExportPng = $('art-export-png');
  const btnExportJpg = $('art-export-jpg');
  const btnExportWebp = $('art-export-webp');

  function makeLayer(name) {
    const c = document.createElement('canvas');
    c.width = state.width;
    c.height = state.height;
    return {
      id: state.nextLayerId++,
      name: name || `Lớp ${state.nextLayerId - 1}`,
      visible: true,
      opacity: 1,
      canvas: c,
      ctx: c.getContext('2d', { willReadFrequently: true })
    };
  }

  function activeLayer() {
    return state.layers[state.activeLayerIdx] || state.layers[0];
  }

  function renderComposite() {
    displayCtx.save();
    displayCtx.clearRect(0, 0, state.width, state.height);

    if (state.bgColor !== 'transparent') {
      displayCtx.fillStyle = state.bgColor;
      displayCtx.fillRect(0, 0, state.width, state.height);
    } else {
      const sq = 16;
      for (let y = 0; y < state.height; y += sq) {
        for (let x = 0; x < state.width; x += sq) {
          displayCtx.fillStyle = ((x / sq + y / sq) % 2 === 0) ? '#e2e8f0' : '#f8fafc';
          displayCtx.fillRect(x, y, sq, sq);
        }
      }
    }

    for (const layer of state.layers) {
      if (!layer.visible) continue;
      displayCtx.globalAlpha = layer.opacity;
      displayCtx.drawImage(layer.canvas, 0, 0);
    }

    displayCtx.globalAlpha = 1;
    if (state.showGrid) {
      displayCtx.strokeStyle = 'rgba(100,116,139,0.22)';
      displayCtx.lineWidth = 1;
      for (let x = 0; x <= state.width; x += 40) {
        displayCtx.beginPath();
        displayCtx.moveTo(x + 0.5, 0);
        displayCtx.lineTo(x + 0.5, state.height);
        displayCtx.stroke();
      }
      for (let y = 0; y <= state.height; y += 40) {
        displayCtx.beginPath();
        displayCtx.moveTo(0, y + 0.5);
        displayCtx.lineTo(state.width, y + 0.5);
        displayCtx.stroke();
      }
    }
    displayCtx.restore();
  }

  function renderLayersUI() {
    if (!elLayers) return;
    elLayers.innerHTML = state.layers.map((layer, idx) => {
      const isAct = idx === state.activeLayerIdx;
      return `
        <div class="flex items-center justify-between gap-2 px-2.5 py-2 rounded-xl border ${isAct ? 'border-indigo-500 bg-indigo-50' : 'border-slate-200 bg-white'}">
          <button type="button" data-layer-select="${idx}" class="flex-1 text-left text-xs font-bold ${isAct ? 'text-indigo-700' : 'text-slate-700'} truncate">${layer.name}</button>
          <button type="button" data-layer-vis="${idx}" class="px-2 py-0.5 rounded-lg text-[10px] font-bold ${layer.visible ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-200 text-slate-600'}">${layer.visible ? 'Hiện' : 'Ẩn'}</button>
          ${state.layers.length > 1 ? `<button type="button" data-layer-del="${idx}" class="px-2 py-0.5 rounded-lg text-[10px] font-bold bg-rose-50 text-rose-600 hover:bg-rose-100">Xóa</button>` : ''}
        </div>
      `;
    }).reverse().join('');

    elLayers.querySelectorAll('[data-layer-select]').forEach((b) => {
      b.addEventListener('click', () => {
        state.activeLayerIdx = Number(b.dataset.layerSelect);
        renderLayersUI();
      });
    });
    elLayers.querySelectorAll('[data-layer-vis]').forEach((b) => {
      b.addEventListener('click', () => {
        const i = Number(b.dataset.layerVis);
        state.layers[i].visible = !state.layers[i].visible;
        renderComposite();
        renderLayersUI();
      });
    });
    elLayers.querySelectorAll('[data-layer-del]').forEach((b) => {
      b.addEventListener('click', () => {
        if (state.layers.length <= 1) return;
        const i = Number(b.dataset.layerDel);
        state.layers.splice(i, 1);
        state.activeLayerIdx = Math.max(0, Math.min(state.activeLayerIdx, state.layers.length - 1));
        clearHistory();
        renderComposite();
        renderLayersUI();
      });
    });
  }

  function clearHistory() {
    state.undoStack = [];
    state.redoStack = [];
    state.undoBytes = 0;
    state.redoBytes = 0;
    updateHistoryButtons();
  }

  function totalHistoryBytes() {
    return state.undoBytes + state.redoBytes;
  }

  function dropOldest(stack, byteKey) {
    if (!stack.length) return false;
    const oldest = stack.shift();
    state[byteKey] = Math.max(0, state[byteKey] - oldest.bytes);
    return true;
  }

  // Enforce maxHistory steps per stack AND combined Undo + Redo <= maxHistoryBytes (32 MB)
  function enforceHistoryLimits(dropFirstStackName) {
    while (state.undoStack.length > state.maxHistory) {
      dropOldest(state.undoStack, 'undoBytes');
    }
    while (state.redoStack.length > state.maxHistory) {
      dropOldest(state.redoStack, 'redoBytes');
    }

    const firstIsRedo = dropFirstStackName === 'redo';
    while (totalHistoryBytes() > state.maxHistoryBytes) {
      const dropped = firstIsRedo
        ? (dropOldest(state.redoStack, 'redoBytes') || dropOldest(state.undoStack, 'undoBytes'))
        : (dropOldest(state.undoStack, 'undoBytes') || dropOldest(state.redoStack, 'redoBytes'));
      if (!dropped) break;
    }
  }

  function updateHistoryButtons() {
    if (btnUndo) btnUndo.disabled = state.undoStack.length === 0;
    if (btnRedo) btnRedo.disabled = state.redoStack.length === 0;
  }

  function pushUndo() {
    const layer = activeLayer();
    if (!layer) return;
    state.hasEdits = true;
    const imgData = layer.ctx.getImageData(0, 0, state.width, state.height);
    const bytes = imgData.data.byteLength;

    // Clear redo branch on new action
    state.redoStack = [];
    state.redoBytes = 0;

    if (bytes > state.maxHistoryBytes) {
      // Single snapshot exceeds entire 32 MB budget: do not store it in RAM
      state.undoStack = [];
      state.undoBytes = 0;
      updateHistoryButtons();
      notify('Ảnh quá lớn (>32 MB cho một bước) — bỏ qua lưu lịch sử Hoàn tác để bảo vệ bộ nhớ.');
      return;
    }

    state.undoStack.push({ layerId: layer.id, data: imgData, bytes });
    state.undoBytes += bytes;
    enforceHistoryLimits('undo');
    updateHistoryButtons();
  }

  function applyHistory(fromStack, fromByteKey, toStack, toByteKey, dropOtherName) {
    if (!fromStack.length) return;
    const entry = fromStack.pop();
    state[fromByteKey] = Math.max(0, state[fromByteKey] - entry.bytes);
    const layer = state.layers.find((l) => l.id === entry.layerId);
    if (!layer) {
      updateHistoryButtons();
      return;
    }

    const curData = layer.ctx.getImageData(0, 0, state.width, state.height);
    const curBytes = curData.data.byteLength;
    if (curBytes <= state.maxHistoryBytes) {
      toStack.push({ layerId: layer.id, data: curData, bytes: curBytes });
      state[toByteKey] += curBytes;
      enforceHistoryLimits(dropOtherName);
    } else {
      notify('Bước hiện tại vượt quá 32 MB — không lưu vào lịch sử đối ứng.');
    }

    layer.ctx.putImageData(entry.data, 0, 0);
    updateHistoryButtons();
    renderComposite();
  }

  function getPointerPos(ev) {
    const rect = displayCanvas.getBoundingClientRect();
    const scaleX = state.width / rect.width;
    const scaleY = state.height / rect.height;
    return {
      x: (ev.clientX - rect.left) * scaleX,
      y: (ev.clientY - rect.top) * scaleY
    };
  }

  function hexToRgba(hex, alpha = 1) {
    const clean = hex.replace('#', '');
    const r = parseInt(clean.substring(0, 2), 16) || 0;
    const g = parseInt(clean.substring(2, 4), 16) || 0;
    const b = parseInt(clean.substring(4, 6), 16) || 0;
    return [r, g, b, Math.round(alpha * 255)];
  }

  // Memory-efficient scanline flood fill with growable typed Int32Array stack (no upfront totalPixels stack allocation)
  function floodFill(layer, startX, startY, fillRgba) {
    const w = state.width;
    const h = state.height;
    const totalPixels = w * h;
    if (totalPixels > MAX_FLOOD_FILL_PIXELS) {
      notify(`Canvas quá lớn (${w}×${h}) để tô màu an toàn trên máy cấu hình thấp (giới hạn tối đa ${(MAX_FLOOD_FILL_PIXELS / 1e6).toFixed(1)} MP).`);
      return false;
    }

    const x0 = Math.floor(startX);
    const y0 = Math.floor(startY);
    if (x0 < 0 || y0 < 0 || x0 >= w || y0 >= h) return false;

    const img = layer.ctx.getImageData(0, 0, w, h);
    const d = img.data;
    const idx0 = (y0 * w + x0) * 4;
    const sr = d[idx0], sg = d[idx0 + 1], sb = d[idx0 + 2], sa = d[idx0 + 3];
    const [fr, fg, fb, fa] = fillRgba;
    if (Math.abs(sr - fr) <= 2 && Math.abs(sg - fg) <= 2 && Math.abs(sb - fb) <= 2 && Math.abs(sa - fa) <= 2) return false;

    const tol = 24;
    const matches = (pos) => {
      const i = pos * 4;
      return (
        Math.abs(d[i] - sr) <= tol &&
        Math.abs(d[i + 1] - sg) <= tol &&
        Math.abs(d[i + 2] - sb) <= tol &&
        Math.abs(d[i + 3] - sa) <= tol
      );
    };

    const visited = new Uint8Array(totalPixels);
    let stackCap = Math.min(Math.max(1024, w * 2), totalPixels);
    let stack = new Int32Array(stackCap);
    let sp = 0;

    const pushSeed = (pos) => {
      if (sp >= stack.length) {
        const nextCap = Math.min(totalPixels, stack.length * 2);
        const grown = new Int32Array(nextCap > stack.length ? nextCap : stack.length + 1024);
        grown.set(stack);
        stack = grown;
      }
      stack[sp++] = pos;
    };

    pushSeed(y0 * w + x0);

    while (sp > 0) {
      const seed = stack[--sp];
      if (visited[seed]) continue;
      const y = Math.floor(seed / w);
      const x = seed - y * w;
      const rowOffset = y * w;

      // Expand left along current scanline
      let left = x;
      while (left > 0 && !visited[rowOffset + (left - 1)] && matches(rowOffset + (left - 1))) {
        left--;
      }

      // Fill right along scanline & push above/below seeds once per contiguous span
      let pushAbove = false;
      let pushBelow = false;
      for (let cx = left; cx < w; cx++) {
        const pos = rowOffset + cx;
        if (visited[pos] || !matches(pos)) break;
        visited[pos] = 1;
        const i = pos * 4;
        d[i] = fr;
        d[i + 1] = fg;
        d[i + 2] = fb;
        d[i + 3] = fa;

        if (y > 0) {
          const up = pos - w;
          const upMatch = !visited[up] && matches(up);
          if (upMatch && !pushAbove) {
            pushSeed(up);
            pushAbove = true;
          } else if (!upMatch) {
            pushAbove = false;
          }
        }
        if (y < h - 1) {
          const dn = pos + w;
          const dnMatch = !visited[dn] && matches(dn);
          if (dnMatch && !pushBelow) {
            pushSeed(dn);
            pushBelow = true;
          } else if (!dnMatch) {
            pushBelow = false;
          }
        }
      }
    }

    layer.ctx.putImageData(img, 0, 0);
    return true;
  }

  function pickColor(x, y) {
    const px = displayCtx.getImageData(Math.floor(x), Math.floor(y), 1, 1).data;
    const toHex = (n) => n.toString(16).padStart(2, '0');
    const hex = `#${toHex(px[0])}${toHex(px[1])}${toHex(px[2])}`;
    state.color = hex;
    if (elColor) elColor.value = hex;
    notify(`Đã hút màu ${hex.toUpperCase()}`);
  }

  function drawStrokeSegment(ctx, x1, y1, x2, y2) {
    ctx.save();
    ctx.globalAlpha = state.opacity;
    if (state.tool === 'eraser') {
      ctx.globalCompositeOperation = 'destination-out';
      ctx.strokeStyle = 'rgba(0,0,0,1)';
      ctx.lineWidth = state.size * 1.4;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.lineTo(x2, y2);
      ctx.stroke();
    } else if (state.tool === 'pencil') {
      ctx.strokeStyle = state.color;
      ctx.lineWidth = Math.max(1, Math.round(state.size * 0.45));
      ctx.lineCap = 'round';
      ctx.globalAlpha = Math.min(1, state.opacity * 0.85);
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.lineTo(x2, y2);
      ctx.stroke();
    } else if (state.tool === 'brush') {
      ctx.strokeStyle = state.color;
      ctx.lineWidth = state.size;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.lineTo(x2, y2);
      ctx.stroke();
    } else if (state.tool === 'flat') {
      ctx.strokeStyle = state.color;
      ctx.lineWidth = Math.max(2, Math.round(state.size * 0.5));
      ctx.lineCap = 'butt';
      const offset = state.size * 0.65;
      for (let i = -2; i <= 2; i++) {
        ctx.beginPath();
        ctx.moveTo(x1 + i * (offset / 4), y1 - i * (offset / 4));
        ctx.lineTo(x2 + i * (offset / 4), y2 - i * (offset / 4));
        ctx.stroke();
      }
    } else if (state.tool === 'spray') {
      ctx.fillStyle = state.color;
      const density = Math.max(8, Math.round(state.size * 1.8));
      const r = state.size * 1.6;
      for (let i = 0; i < density; i++) {
        const ang = Math.random() * Math.PI * 2;
        const rad = Math.random() * r;
        ctx.fillRect(x2 + Math.cos(ang) * rad, y2 + Math.sin(ang) * rad, 1.8, 1.8);
      }
    }
    ctx.restore();
  }

  function drawShape(ctx, x1, y1, x2, y2) {
    ctx.save();
    ctx.globalAlpha = state.opacity;
    ctx.strokeStyle = state.color;
    ctx.fillStyle = state.color;
    ctx.lineWidth = Math.max(1, state.size);
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    if (state.tool === 'line') {
      ctx.moveTo(x1, y1);
      ctx.lineTo(x2, y2);
      ctx.stroke();
    } else if (state.tool === 'rect') {
      if (state.fillShape) ctx.fillRect(x1, y1, x2 - x1, y2 - y1);
      else ctx.strokeRect(x1, y1, x2 - x1, y2 - y1);
    } else if (state.tool === 'circle') {
      const rx = Math.abs(x2 - x1) / 2;
      const ry = Math.abs(y2 - y1) / 2;
      const cx = (x1 + x2) / 2;
      const cy = (y1 + y2) / 2;
      ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
      if (state.fillShape) ctx.fill();
      else ctx.stroke();
    }
    ctx.restore();
  }

  function isShapeTool(t) {
    return t === 'line' || t === 'rect' || t === 'circle';
  }

  displayCanvas.addEventListener('pointerdown', (ev) => {
    ev.preventDefault();
    displayCanvas.setPointerCapture(ev.pointerId);
    const pos = getPointerPos(ev);
    const layer = activeLayer();
    if (!layer) return;

    if (state.tool === 'eyedropper') {
      pickColor(pos.x, pos.y);
      return;
    }
    if (state.tool === 'fill') {
      if (state.width * state.height > MAX_FLOOD_FILL_PIXELS) {
        notify(`Canvas quá lớn (${state.width}×${state.height}) để tô màu an toàn (tối đa ${(MAX_FLOOD_FILL_PIXELS / 1e6).toFixed(1)} MP).`);
        return;
      }
      pushUndo();
      floodFill(layer, pos.x, pos.y, hexToRgba(state.color, state.opacity));
      renderComposite();
      return;
    }

    pushUndo();
    state.drawing = true;
    state.startX = pos.x;
    state.startY = pos.y;
    state.lastX = pos.x;
    state.lastY = pos.y;
    if (isShapeTool(state.tool)) {
      state.snapshotBeforeStroke = layer.ctx.getImageData(0, 0, state.width, state.height);
    } else {
      drawStrokeSegment(layer.ctx, pos.x, pos.y, pos.x + 0.1, pos.y + 0.1);
      renderComposite();
    }
  });

  displayCanvas.addEventListener('pointermove', (ev) => {
    const pos = getPointerPos(ev);
    if (elStatus) elStatus.textContent = `${Math.round(pos.x)}×${Math.round(pos.y)} px • ${state.width}×${state.height}`;
    if (!state.drawing) return;
    ev.preventDefault();
    const layer = activeLayer();
    if (!layer) return;

    if (isShapeTool(state.tool)) {
      if (state.snapshotBeforeStroke) layer.ctx.putImageData(state.snapshotBeforeStroke, 0, 0);
      drawShape(layer.ctx, state.startX, state.startY, pos.x, pos.y);
    } else {
      drawStrokeSegment(layer.ctx, state.lastX, state.lastY, pos.x, pos.y);
      state.lastX = pos.x;
      state.lastY = pos.y;
    }
    renderComposite();
  });

  const endDraw = () => {
    state.drawing = false;
    state.snapshotBeforeStroke = null;
  };
  displayCanvas.addEventListener('pointerup', endDraw);
  displayCanvas.addEventListener('pointercancel', endDraw);
  displayCanvas.addEventListener('pointerleave', () => {
    if (state.drawing && !isShapeTool(state.tool)) endDraw();
  });

  function resizeCanvas(newW, newH) {
    state.width = newW;
    state.height = newH;
    displayCanvas.width = newW;
    displayCanvas.height = newH;
    state.layers = [makeLayer('Lớp nền 1')];
    state.activeLayerIdx = 0;
    state.hasEdits = false;
    clearHistory();
    renderLayersUI();
    renderComposite();
    if (elStatus) elStatus.textContent = `Khổ giấy: ${newW}×${newH} px`;
  }

  function exportImage(format) {
    const out = document.createElement('canvas');
    out.width = state.width;
    out.height = state.height;
    const octx = out.getContext('2d');
    if (format === 'image/jpeg') {
      octx.fillStyle = state.bgColor === 'transparent' ? '#ffffff' : state.bgColor;
      octx.fillRect(0, 0, state.width, state.height);
    } else if (state.bgColor !== 'transparent') {
      octx.fillStyle = state.bgColor;
      octx.fillRect(0, 0, state.width, state.height);
    }
    for (const layer of state.layers) {
      if (!layer.visible) continue;
      octx.globalAlpha = layer.opacity;
      octx.drawImage(layer.canvas, 0, 0);
    }

    let actualFormat = format;
    let url = out.toDataURL(format, 0.92);
    // Verify actual MIME returned (never save PNG data with a .webp extension!)
    if (format === 'image/webp' && !url.startsWith('data:image/webp')) {
      actualFormat = 'image/png';
      url = out.toDataURL('image/png');
      notify('Trình duyệt không hỗ trợ xuất WEBP trực tiếp — đã xuất đúng định dạng .PNG.');
    }

    const ext = actualFormat === 'image/jpeg' ? 'jpg' : actualFormat === 'image/webp' ? 'webp' : 'png';
    const a = document.createElement('a');
    a.href = url;
    a.download = `tnt-onehub-art-${Date.now()}.${ext}`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    if (actualFormat === format) notify(`Đã xuất ảnh .${ext.toUpperCase()}`);
  }

  // Tool selector buttons
  document.querySelectorAll('.art-tool-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.tool = btn.dataset.toolName;
      document.querySelectorAll('.art-tool-btn').forEach((b) => {
        const active = b === btn;
        b.className = active
          ? 'art-tool-btn px-2.5 py-2 rounded-xl text-xs font-bold bg-slate-900 text-white border border-slate-900 transition'
          : 'art-tool-btn px-2.5 py-2 rounded-xl text-xs font-semibold bg-white text-slate-700 border border-slate-200 hover:bg-slate-50 transition';
      });
    });
  });

  if (elPalette) {
    elPalette.innerHTML = PALETTE.map(
      (hex) => `<button type="button" data-swatch="${hex}" title="${hex}" class="w-6 h-6 rounded-lg border border-slate-300 shadow-sm hover:scale-110 transition" style="background:${hex}"></button>`
    ).join('');
    elPalette.querySelectorAll('[data-swatch]').forEach((b) => {
      b.addEventListener('click', () => {
        state.color = b.dataset.swatch;
        if (elColor) elColor.value = state.color;
      });
    });
  }

  if (elColor) elColor.addEventListener('input', () => { state.color = elColor.value; });
  if (elSize) elSize.addEventListener('input', () => {
    state.size = Number(elSize.value);
    if (elSizeVal) elSizeVal.textContent = `${state.size} px`;
  });
  if (elOpacity) elOpacity.addEventListener('input', () => {
    state.opacity = Number(elOpacity.value) / 100;
    if (elOpacityVal) elOpacityVal.textContent = `${elOpacity.value}%`;
  });
  if (elBg) elBg.addEventListener('change', () => {
    state.bgColor = elBg.value;
    renderComposite();
  });
  if (elCanvasSize) elCanvasSize.addEventListener('change', () => {
    const [w, h] = elCanvasSize.value.split('x').map(Number);
    if (!w || !h) return;
    if (w === state.width && h === state.height) return;
    if (state.hasEdits) {
      const ok = window.confirm(
        `Đổi khổ giấy sang ${w}×${h} px sẽ xóa toàn bộ tranh đang vẽ, các lớp và lịch sử Hoàn tác/Làm lại.\n\nBạn có chắc chắn muốn tiếp tục?`
      );
      if (!ok) {
        elCanvasSize.value = `${state.width}x${state.height}`;
        return;
      }
    }
    resizeCanvas(w, h);
  });
  if (elFillShape) elFillShape.addEventListener('change', () => { state.fillShape = elFillShape.checked; });
  if (elGrid) elGrid.addEventListener('change', () => {
    state.showGrid = elGrid.checked;
    renderComposite();
  });

  if (btnUndo) btnUndo.addEventListener('click', () => applyHistory(state.undoStack, 'undoBytes', state.redoStack, 'redoBytes', 'undo'));
  if (btnRedo) btnRedo.addEventListener('click', () => applyHistory(state.redoStack, 'redoBytes', state.undoStack, 'undoBytes', 'redo'));
  if (btnClearLayer) btnClearLayer.addEventListener('click', () => {
    const layer = activeLayer();
    if (!layer) return;
    pushUndo();
    layer.ctx.clearRect(0, 0, state.width, state.height);
    renderComposite();
    notify(`Đã xóa nội dung ${layer.name}`);
  });
  if (btnAddLayer) btnAddLayer.addEventListener('click', () => {
    if (state.layers.length >= 4) {
      notify('Tối đa 4 lớp để mượt trên điện thoại và máy cấu hình thấp.');
      return;
    }
    state.layers.push(makeLayer(`Lớp ${state.nextLayerId}`));
    state.activeLayerIdx = state.layers.length - 1;
    renderLayersUI();
  });

  if (btnExportPng) btnExportPng.addEventListener('click', () => exportImage('image/png'));
  if (btnExportJpg) btnExportJpg.addEventListener('click', () => exportImage('image/jpeg'));
  if (btnExportWebp) btnExportWebp.addEventListener('click', () => exportImage('image/webp'));

  // Keyboard shortcuts when panel is active
  document.addEventListener('keydown', (ev) => {
    const panel = $('panel-art-studio');
    if (!panel || !panel.classList.contains('active')) return;
    if ((ev.ctrlKey || ev.metaKey) && ev.key.toLowerCase() === 'z') {
      ev.preventDefault();
      if (ev.shiftKey) applyHistory(state.redoStack, 'redoBytes', state.undoStack, 'undoBytes', 'redo');
      else applyHistory(state.undoStack, 'undoBytes', state.redoStack, 'redoBytes', 'undo');
    }
  });

  resizeCanvas(800, 600);
};
