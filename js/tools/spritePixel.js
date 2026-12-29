window.initSpritePixel = function () {
  const canvas = document.getElementById('px-canvas');
  const previewCanvas = document.getElementById('px-anim-canvas');
  if (!canvas || !previewCanvas) return;

  const ctx = canvas.getContext('2d');
  const pCtx = previewCanvas.getContext('2d');
  const { showToast, copyText } = window.AppUtils;

  const PALETTES = {
    pico8: ['#000000', '#1D2B53', '#7E2553', '#008751', '#AB5236', '#5F574F', '#C2C3C7', '#FFF1E8', '#FF004D', '#FFA300', '#FFEC27', '#00E436', '#29ADFF', '#83769C', '#FF77A8', '#FFCCAA'],
    gameboy: ['#0F380F', '#306230', '#8BAC0F', '#9BBC0F'],
    cyber: ['#0D0221', '#261447', '#FF3864', '#FF6C11', '#F9C80E', '#2DE2E6', '#035EE8', '#FFFFFF'],
    pastel: ['#2B2D42', '#8D99AE', '#EDF2F4', '#EF233C', '#FFD6E0', '#FFEF9F', '#C1FBA4', '#7BF1A8', '#90F1EF', '#CDB4DB', '#FFC8DD', '#BDE0FE']
  };

  let gridSize = 16;
  let currentColor = '#FF004D';
  let currentTool = 'pencil'; // pencil | eraser | bucket | picker | rect
  let showGrid = true;
  let mirrorX = false;
  let mirrorY = false;
  let frames = [createEmptyFrame(gridSize)];
  let activeFrame = 0;
  let undoStack = [];
  let redoStack = [];
  let isDrawing = false;
  let rectStart = null;
  let snapshotBeforeStroke = null;
  let animPlaying = true;
  let animFps = 6;
  let animIndex = 0;
  let animTimer = null;

  function createEmptyFrame(size) {
    return Array.from({ length: size }, () => Array(size).fill(null));
  }

  function cloneFrame(frame) {
    return frame.map(row => row.slice());
  }

  function pushUndo() {
    undoStack.push({ frameIdx: activeFrame, data: cloneFrame(frames[activeFrame]) });
    if (undoStack.length > 35) undoStack.shift();
    redoStack = [];
  }

  function renderPalette(name = 'pico8') {
    const box = document.getElementById('px-palette');
    const cols = PALETTES[name] || PALETTES.pico8;
    box.innerHTML = cols.map(c => `
      <button type="button" data-px-col="${c}" title="${c}" class="w-7 h-7 rounded-lg border-2 transition ${currentColor.toUpperCase() === c.toUpperCase() ? 'border-slate-900 scale-110 shadow-sm' : 'border-slate-200 hover:scale-105'}" style="background:${c}"></button>
    `).join('');
    box.querySelectorAll('[data-px-col]').forEach(btn => {
      btn.addEventListener('click', () => {
        setColor(btn.dataset.pxCol);
        if (currentTool === 'eraser' || currentTool === 'picker') setTool('pencil');
      });
    });
  }

  function setColor(hex) {
    currentColor = hex;
    const picker = document.getElementById('px-color-picker');
    const hexLbl = document.getElementById('px-color-hex');
    if (picker) picker.value = hex;
    if (hexLbl) hexLbl.textContent = hex.toUpperCase();
    renderPalette(document.querySelector('[data-px-pal].bg-slate-900')?.dataset.pxPal || 'pico8');
  }

  function setTool(tool) {
    currentTool = tool;
    document.querySelectorAll('[data-px-tool]').forEach(b => {
      const active = b.dataset.pxTool === tool;
      b.className = active
        ? 'px-3 py-1.5 rounded-xl text-xs font-bold bg-indigo-600 text-white shadow-sm flex items-center gap-1.5'
        : 'px-3 py-1.5 rounded-xl text-xs font-bold bg-slate-100 text-slate-700 hover:bg-slate-200 flex items-center gap-1.5';
    });
  }

  function drawCheckerboard(targetCtx, w, h, cell) {
    for (let y = 0; y < h; y += cell) {
      for (let x = 0; x < w; x += cell) {
        const even = ((x / cell) + (y / cell)) % 2 === 0;
        targetCtx.fillStyle = even ? '#F8FAFC' : '#E2E8F0';
        targetCtx.fillRect(x, y, cell, cell);
      }
    }
  }

  function renderCanvas(previewRect = null) {
    const w = canvas.width;
    const h = canvas.height;
    const cell = w / gridSize;
    ctx.clearRect(0, 0, w, h);
    drawCheckerboard(ctx, w, h, Math.max(8, cell / 2));

    const frame = frames[activeFrame];
    for (let y = 0; y < gridSize; y++) {
      for (let x = 0; x < gridSize; x++) {
        const col = frame[y][x];
        if (col) {
          ctx.fillStyle = col;
          ctx.fillRect(x * cell, y * cell, Math.ceil(cell), Math.ceil(cell));
        }
      }
    }

    if (previewRect) {
      const { x0, y0, x1, y1 } = previewRect;
      const minX = Math.min(x0, x1), maxX = Math.max(x0, x1);
      const minY = Math.min(y0, y1), maxY = Math.max(y0, y1);
      ctx.fillStyle = currentColor;
      ctx.globalAlpha = 0.7;
      for (let y = minY; y <= maxY; y++) {
        for (let x = minX; x <= maxX; x++) {
          ctx.fillRect(x * cell, y * cell, Math.ceil(cell), Math.ceil(cell));
        }
      }
      ctx.globalAlpha = 1;
    }

    if (showGrid && cell >= 6) {
      ctx.strokeStyle = 'rgba(15, 23, 42, 0.12)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      for (let i = 0; i <= gridSize; i++) {
        const pos = Math.round(i * cell) + 0.5;
        ctx.moveTo(pos, 0); ctx.lineTo(pos, h);
        ctx.moveTo(0, pos); ctx.lineTo(w, pos);
      }
      ctx.stroke();
    }

    if (mirrorX) {
      ctx.strokeStyle = 'rgba(239, 68, 68, 0.55)';
      ctx.lineWidth = 1.5;
      ctx.setLineDash([4, 4]);
      ctx.beginPath();
      ctx.moveTo(w / 2, 0); ctx.lineTo(w / 2, h);
      ctx.stroke();
      ctx.setLineDash([]);
    }
    if (mirrorY) {
      ctx.strokeStyle = 'rgba(59, 130, 246, 0.55)';
      ctx.lineWidth = 1.5;
      ctx.setLineDash([4, 4]);
      ctx.beginPath();
      ctx.moveTo(0, h / 2); ctx.lineTo(w, h / 2);
      ctx.stroke();
      ctx.setLineDash([]);
    }
  }

  function renderFramesBar() {
    const list = document.getElementById('px-frames-list');
    list.innerHTML = frames.map((fr, idx) => `
      <div class="relative group shrink-0">
        <button type="button" data-px-frame="${idx}" class="p-1.5 rounded-xl border-2 transition ${idx === activeFrame ? 'border-indigo-600 bg-indigo-50 shadow-sm' : 'border-slate-200 bg-white hover:border-slate-300'}">
          <canvas data-px-thumb="${idx}" width="48" height="48" class="block rounded-lg" style="image-rendering:pixelated"></canvas>
          <div class="text-[10px] font-bold text-slate-600 mt-1 text-center">F${idx + 1}</div>
        </button>
        ${frames.length > 1 ? `<button type="button" data-px-del-frame="${idx}" title="Xóa frame" class="absolute -top-1.5 -right-1.5 w-5 h-5 rounded-full bg-rose-600 text-white text-[10px] font-bold opacity-90 sm:opacity-0 group-hover:opacity-100 transition flex items-center justify-center">×</button>` : ''}
      </div>
    `).join('');

    list.querySelectorAll('[data-px-thumb]').forEach(tc => {
      const idx = parseInt(tc.dataset.pxThumb, 10);
      const tCtx = tc.getContext('2d');
      drawCheckerboard(tCtx, tc.width, tc.height, 8);
      const cell = tc.width / gridSize;
      const fr = frames[idx];
      for (let y = 0; y < gridSize; y++) {
        for (let x = 0; x < gridSize; x++) {
          if (fr[y][x]) {
            tCtx.fillStyle = fr[y][x];
            tCtx.fillRect(x * cell, y * cell, Math.ceil(cell), Math.ceil(cell));
          }
        }
      }
    });

    list.querySelectorAll('[data-px-frame]').forEach(btn => {
      btn.addEventListener('click', () => {
        activeFrame = parseInt(btn.dataset.pxFrame, 10);
        renderCanvas();
        renderFramesBar();
      });
    });

    list.querySelectorAll('[data-px-del-frame]').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        if (frames.length <= 1) return;
        const idx = parseInt(btn.dataset.pxDelFrame, 10);
        frames.splice(idx, 1);
        if (activeFrame >= frames.length) activeFrame = frames.length - 1;
        renderCanvas();
        renderFramesBar();
      });
    });
  }

  function renderAnimPreview() {
    if (!frames.length) return;
    if (animIndex >= frames.length) animIndex = 0;
    const fr = frames[animIndex];
    const w = previewCanvas.width, h = previewCanvas.height;
    const cell = w / gridSize;
    pCtx.clearRect(0, 0, w, h);
    drawCheckerboard(pCtx, w, h, 8);
    for (let y = 0; y < gridSize; y++) {
      for (let x = 0; x < gridSize; x++) {
        if (fr[y][x]) {
          pCtx.fillStyle = fr[y][x];
          pCtx.fillRect(x * cell, y * cell, Math.ceil(cell), Math.ceil(cell));
        }
      }
    }
    const lbl = document.getElementById('px-anim-lbl');
    if (lbl) lbl.textContent = `Frame ${animIndex + 1}/${frames.length} • ${animFps} FPS`;
  }

  function restartAnimTimer() {
    if (animTimer) clearInterval(animTimer);
    if (!animPlaying) { renderAnimPreview(); return; }
    animTimer = setInterval(() => {
      animIndex = (animIndex + 1) % frames.length;
      renderAnimPreview();
    }, Math.max(40, Math.round(1000 / animFps)));
  }

  function paintPixel(x, y, val) {
    const fr = frames[activeFrame];
    if (x < 0 || y < 0 || x >= gridSize || y >= gridSize) return;
    fr[y][x] = val;
    if (mirrorX) fr[y][gridSize - 1 - x] = val;
    if (mirrorY) fr[gridSize - 1 - y][x] = val;
    if (mirrorX && mirrorY) fr[gridSize - 1 - y][gridSize - 1 - x] = val;
  }

  function floodFill(sx, sy, newCol) {
    const fr = frames[activeFrame];
    const target = fr[sy][sx];
    if (target === newCol) return;
    const queue = [[sx, sy]];
    const seen = new Set();
    while (queue.length) {
      const [x, y] = queue.shift();
      const key = x + ',' + y;
      if (seen.has(key) || x < 0 || y < 0 || x >= gridSize || y >= gridSize) continue;
      if (fr[y][x] !== target) continue;
      seen.add(key);
      fr[y][x] = newCol;
      queue.push([x + 1, y], [x - 1, y], [x, y + 1], [x, y - 1]);
    }
  }

  function getCellFromEvent(e) {
    const rect = canvas.getBoundingClientRect();
    const clientX = e.touches ? e.touches[0].clientX : e.clientX;
    const clientY = e.touches ? e.touches[0].clientY : e.clientY;
    const x = Math.floor(((clientX - rect.left) / rect.width) * gridSize);
    const y = Math.floor(((clientY - rect.top) / rect.height) * gridSize);
    return { x: Math.max(0, Math.min(gridSize - 1, x)), y: Math.max(0, Math.min(gridSize - 1, y)) };
  }

  function handleStart(e) {
    e.preventDefault();
    const { x, y } = getCellFromEvent(e);
    if (currentTool === 'picker') {
      const picked = frames[activeFrame][y][x];
      if (picked) { setColor(picked); setTool('pencil'); showToast('Đã hút màu ' + picked); }
      return;
    }
    if (currentTool === 'bucket') {
      pushUndo();
      floodFill(x, y, currentColor);
      renderCanvas();
      renderFramesBar();
      return;
    }
    if (currentTool === 'rect') {
      isDrawing = true;
      rectStart = { x, y };
      return;
    }
    isDrawing = true;
    snapshotBeforeStroke = cloneFrame(frames[activeFrame]);
    paintPixel(x, y, currentTool === 'eraser' ? null : currentColor);
    renderCanvas();
  }

  function handleMove(e) {
    if (!isDrawing) return;
    e.preventDefault();
    const { x, y } = getCellFromEvent(e);
    if (currentTool === 'rect' && rectStart) {
      renderCanvas({ x0: rectStart.x, y0: rectStart.y, x1: x, y1: y });
      return;
    }
    paintPixel(x, y, currentTool === 'eraser' ? null : currentColor);
    renderCanvas();
  }

  function handleEnd(e) {
    if (!isDrawing) return;
    isDrawing = false;
    if (currentTool === 'rect' && rectStart) {
      const rect = canvas.getBoundingClientRect();
      const touch = e.changedTouches ? e.changedTouches[0] : e;
      const x1 = Math.max(0, Math.min(gridSize - 1, Math.floor(((touch.clientX - rect.left) / rect.width) * gridSize)));
      const y1 = Math.max(0, Math.min(gridSize - 1, Math.floor(((touch.clientY - rect.top) / rect.height) * gridSize)));
      pushUndo();
      const minX = Math.min(rectStart.x, x1), maxX = Math.max(rectStart.x, x1);
      const minY = Math.min(rectStart.y, y1), maxY = Math.max(rectStart.y, y1);
      for (let yy = minY; yy <= maxY; yy++) {
        for (let xx = minX; xx <= maxX; xx++) {
          paintPixel(xx, yy, currentColor);
        }
      }
      rectStart = null;
      renderCanvas();
      renderFramesBar();
      return;
    }
    if (snapshotBeforeStroke) {
      undoStack.push({ frameIdx: activeFrame, data: snapshotBeforeStroke });
      if (undoStack.length > 35) undoStack.shift();
      redoStack = [];
      snapshotBeforeStroke = null;
    }
    renderFramesBar();
  }

  canvas.addEventListener('mousedown', handleStart);
  window.addEventListener('mousemove', handleMove);
  window.addEventListener('mouseup', handleEnd);
  canvas.addEventListener('touchstart', handleStart, { passive: false });
  canvas.addEventListener('touchmove', handleMove, { passive: false });
  canvas.addEventListener('touchend', handleEnd);

  document.querySelectorAll('[data-px-tool]').forEach(b => b.addEventListener('click', () => setTool(b.dataset.pxTool)));
  document.querySelectorAll('[data-px-pal]').forEach(b => {
    b.addEventListener('click', () => {
      document.querySelectorAll('[data-px-pal]').forEach(x => x.className = 'px-2.5 py-1 rounded-lg text-[11px] font-bold bg-slate-100 text-slate-600');
      b.className = 'px-2.5 py-1 rounded-lg text-[11px] font-bold bg-slate-900 text-white';
      renderPalette(b.dataset.pxPal);
    });
  });

  document.getElementById('px-color-picker').addEventListener('input', (e) => {
    setColor(e.target.value);
    if (currentTool === 'eraser') setTool('pencil');
  });

  document.querySelectorAll('[data-px-size]').forEach(b => {
    b.addEventListener('click', () => {
      const nextSize = parseInt(b.dataset.pxSize, 10);
      if (nextSize === gridSize) return;
      gridSize = nextSize;
      frames = [createEmptyFrame(gridSize)];
      activeFrame = 0;
      undoStack = [];
      redoStack = [];
      document.querySelectorAll('[data-px-size]').forEach(x => x.className = 'px-2.5 py-1 rounded-lg text-xs font-bold bg-slate-100 text-slate-600');
      b.className = 'px-2.5 py-1 rounded-lg text-xs font-bold bg-slate-900 text-white';
      renderCanvas();
      renderFramesBar();
      renderAnimPreview();
    });
  });

  document.getElementById('px-toggle-grid').addEventListener('click', (e) => {
    showGrid = !showGrid;
    e.currentTarget.classList.toggle('bg-slate-900', showGrid);
    e.currentTarget.classList.toggle('text-white', showGrid);
    e.currentTarget.classList.toggle('bg-slate-100', !showGrid);
    e.currentTarget.classList.toggle('text-slate-700', !showGrid);
    renderCanvas();
  });

  document.getElementById('px-mirror-x').addEventListener('click', (e) => {
    mirrorX = !mirrorX;
    e.currentTarget.classList.toggle('bg-rose-600', mirrorX);
    e.currentTarget.classList.toggle('text-white', mirrorX);
    e.currentTarget.classList.toggle('bg-slate-100', !mirrorX);
    e.currentTarget.classList.toggle('text-slate-700', !mirrorX);
    renderCanvas();
  });

  document.getElementById('px-mirror-y').addEventListener('click', (e) => {
    mirrorY = !mirrorY;
    e.currentTarget.classList.toggle('bg-sky-600', mirrorY);
    e.currentTarget.classList.toggle('text-white', mirrorY);
    e.currentTarget.classList.toggle('bg-slate-100', !mirrorY);
    e.currentTarget.classList.toggle('text-slate-700', !mirrorY);
    renderCanvas();
  });

  document.getElementById('px-undo').addEventListener('click', () => {
    if (!undoStack.length) return;
    const prev = undoStack.pop();
    redoStack.push({ frameIdx: prev.frameIdx, data: cloneFrame(frames[prev.frameIdx]) });
    activeFrame = prev.frameIdx;
    frames[activeFrame] = prev.data;
    renderCanvas();
    renderFramesBar();
  });

  document.getElementById('px-redo').addEventListener('click', () => {
    if (!redoStack.length) return;
    const nxt = redoStack.pop();
    undoStack.push({ frameIdx: nxt.frameIdx, data: cloneFrame(frames[nxt.frameIdx]) });
    activeFrame = nxt.frameIdx;
    frames[activeFrame] = nxt.data;
    renderCanvas();
    renderFramesBar();
  });

  document.getElementById('px-clear').addEventListener('click', () => {
    pushUndo();
    frames[activeFrame] = createEmptyFrame(gridSize);
    renderCanvas();
    renderFramesBar();
  });

  document.getElementById('px-add-frame').addEventListener('click', () => {
    frames.push(createEmptyFrame(gridSize));
    activeFrame = frames.length - 1;
    renderCanvas();
    renderFramesBar();
  });

  document.getElementById('px-dup-frame').addEventListener('click', () => {
    frames.splice(activeFrame + 1, 0, cloneFrame(frames[activeFrame]));
    activeFrame += 1;
    renderCanvas();
    renderFramesBar();
  });

  document.getElementById('px-anim-toggle').addEventListener('click', (e) => {
    animPlaying = !animPlaying;
    e.currentTarget.textContent = animPlaying ? 'Tạm dừng' : 'Phát thử';
    restartAnimTimer();
  });

  document.getElementById('px-anim-fps').addEventListener('input', (e) => {
    animFps = parseInt(e.target.value, 10) || 6;
    restartAnimTimer();
  });

  document.getElementById('px-import-img').addEventListener('change', (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const img = new Image();
    img.onload = () => {
      const off = document.createElement('canvas');
      off.width = gridSize; off.height = gridSize;
      const oCtx = off.getContext('2d');
      oCtx.imageSmoothingEnabled = false;
      oCtx.drawImage(img, 0, 0, gridSize, gridSize);
      const data = oCtx.getImageData(0, 0, gridSize, gridSize).data;
      pushUndo();
      for (let y = 0; y < gridSize; y++) {
        for (let x = 0; x < gridSize; x++) {
          const i = (y * gridSize + x) * 4;
          if (data[i + 3] < 40) {
            frames[activeFrame][y][x] = null;
          } else {
            const hex = '#' + [data[i], data[i + 1], data[i + 2]].map(v => v.toString(16).padStart(2, '0')).join('');
            frames[activeFrame][y][x] = hex;
          }
        }
      }
      renderCanvas();
      renderFramesBar();
      showToast('Đã chuyển ảnh thành Pixel Art ' + gridSize + '×' + gridSize);
      URL.revokeObjectURL(img.src);
    };
    img.src = URL.createObjectURL(file);
  });

  function downloadDataUrl(url, filename) {
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
  }

  document.getElementById('px-export-png').addEventListener('click', () => {
    const scale = parseInt(document.querySelector('[data-px-scale].bg-slate-900')?.dataset.pxScale || '8', 10);
    const out = document.createElement('canvas');
    out.width = gridSize * scale;
    out.height = gridSize * scale;
    const oCtx = out.getContext('2d');
    const fr = frames[activeFrame];
    for (let y = 0; y < gridSize; y++) {
      for (let x = 0; x < gridSize; x++) {
        if (fr[y][x]) {
          oCtx.fillStyle = fr[y][x];
          oCtx.fillRect(x * scale, y * scale, scale, scale);
        }
      }
    }
    downloadDataUrl(out.toDataURL('image/png'), `pixel-sprite-f${activeFrame + 1}-${gridSize * scale}px.png`);
  });

  document.querySelectorAll('[data-px-scale]').forEach(b => {
    b.addEventListener('click', () => {
      document.querySelectorAll('[data-px-scale]').forEach(x => x.className = 'px-2 py-1 rounded-lg text-[11px] font-bold bg-slate-100 text-slate-600');
      b.className = 'px-2 py-1 rounded-lg text-[11px] font-bold bg-slate-900 text-white';
    });
  });

  document.getElementById('px-export-sheet').addEventListener('click', () => {
    const scale = parseInt(document.querySelector('[data-px-scale].bg-slate-900')?.dataset.pxScale || '4', 10);
    const fw = gridSize * scale;
    const out = document.createElement('canvas');
    out.width = fw * frames.length;
    out.height = fw;
    const oCtx = out.getContext('2d');
    const meta = { frameWidth: fw, frameHeight: fw, frameCount: frames.length, fps: animFps, frames: [] };
    frames.forEach((fr, idx) => {
      const ox = idx * fw;
      for (let y = 0; y < gridSize; y++) {
        for (let x = 0; x < gridSize; x++) {
          if (fr[y][x]) {
            oCtx.fillStyle = fr[y][x];
            oCtx.fillRect(ox + x * scale, y * scale, scale, scale);
          }
        }
      }
      meta.frames.push({ name: `frame_${idx}`, x: ox, y: 0, w: fw, h: fw });
    });
    downloadDataUrl(out.toDataURL('image/png'), `spritesheet-${frames.length}f-${fw}px.png`);
    document.getElementById('px-json-out').value = JSON.stringify(meta, null, 2);
    showToast('Đã xuất Sprite Sheet PNG + JSON!');
  });

  document.getElementById('px-copy-json').addEventListener('click', () => {
    const val = document.getElementById('px-json-out').value;
    if (val) copyText(val, 'Đã sao chép JSON Sprite Sheet!');
  });

  // Seed a cute starter heart/slime pixel icon on 16x16
  const starter = [
    [5,3,'#2DE2E6'],[6,3,'#2DE2E6'],[7,3,'#2DE2E6'],[8,3,'#2DE2E6'],[9,3,'#2DE2E6'],[10,3,'#2DE2E6'],
    [4,4,'#2DE2E6'],[5,4,'#29ADFF'],[6,4,'#29ADFF'],[7,4,'#29ADFF'],[8,4,'#29ADFF'],[9,4,'#29ADFF'],[10,4,'#29ADFF'],[11,4,'#2DE2E6'],
    [3,5,'#2DE2E6'],[4,5,'#29ADFF'],[5,5,'#FFFFFF'],[6,5,'#29ADFF'],[7,5,'#29ADFF'],[8,5,'#29ADFF'],[9,5,'#29ADFF'],[10,5,'#29ADFF'],[11,5,'#29ADFF'],[12,5,'#2DE2E6'],
    [3,6,'#2DE2E6'],[4,6,'#29ADFF'],[5,6,'#29ADFF'],[6,6,'#29ADFF'],[7,6,'#29ADFF'],[8,6,'#29ADFF'],[9,6,'#29ADFF'],[10,6,'#29ADFF'],[11,6,'#29ADFF'],[12,6,'#2DE2E6'],
    [3,7,'#2DE2E6'],[4,7,'#29ADFF'],[5,7,'#1D2B53'],[6,7,'#29ADFF'],[7,7,'#29ADFF'],[8,7,'#29ADFF'],[9,7,'#29ADFF'],[10,7,'#1D2B53'],[11,7,'#29ADFF'],[12,7,'#2DE2E6'],
    [3,8,'#2DE2E6'],[4,8,'#29ADFF'],[5,8,'#1D2B53'],[6,8,'#29ADFF'],[7,8,'#FF77A8'],[8,8,'#FF77A8'],[9,8,'#29ADFF'],[10,8,'#1D2B53'],[11,8,'#29ADFF'],[12,8,'#2DE2E6'],
    [3,9,'#2DE2E6'],[4,9,'#29ADFF'],[5,9,'#29ADFF'],[6,9,'#29ADFF'],[7,9,'#29ADFF'],[8,9,'#29ADFF'],[9,9,'#29ADFF'],[10,9,'#29ADFF'],[11,9,'#29ADFF'],[12,9,'#2DE2E6'],
    [4,10,'#2DE2E6'],[5,10,'#1D2B53'],[6,10,'#1D2B53'],[7,10,'#1D2B53'],[8,10,'#1D2B53'],[9,10,'#1D2B53'],[10,10,'#1D2B53'],[11,10,'#2DE2E6']
  ];
  starter.forEach(([x, y, c]) => { frames[0][y][x] = c; });

  setColor('#FF004D');
  setTool('pencil');
  renderCanvas();
  renderFramesBar();
  restartAnimTimer();
};
