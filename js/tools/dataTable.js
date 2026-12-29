window.initDataTable = function () {
  const tableEl = document.getElementById('dt-table');
  const chartCanvas = document.getElementById('dt-chart-canvas');
  if (!tableEl || !chartCanvas) return;

  const { showToast, copyText, escapeHtml } = window.AppUtils;

  const SAMPLES = {
    revenue: [
      ['Tháng', 'Doanh thu', 'Chi phí', 'Lợi nhuận'],
      ['Tháng 1', '120', '75', '45'],
      ['Tháng 2', '150', '82', '68'],
      ['Tháng 3', '195', '95', '100'],
      ['Tháng 4', '230', '110', '120']
    ],
    game: [
      ['Nhân vật', 'HP', 'Tấn công', 'Tốc độ'],
      ['Chiến binh', '240', '45', '18'],
      ['Pháp sư', '130', '72', '24'],
      ['Sát thủ', '150', '64', '38'],
      ['Xạ thủ', '165', '58', '30']
    ],
    scores: [
      ['Học sinh', 'Toán', 'Lý', 'Anh'],
      ['Minh Anh', '9.0', '8.5', '9.2'],
      ['Gia Bảo', '8.2', '9.0', '7.8'],
      ['Khánh Linh', '9.5', '8.8', '9.4']
    ]
  };

  let grid = SAMPLES.revenue.map(r => r.slice());
  let chartType = 'bar'; // bar | line | pie
  let exportFormat = 'csv';

  const CHART_COLORS = ['#4F46E5', '#10B981', '#F59E0B', '#EC4899', '#06B6D4', '#8B5CF6'];

  function renderTable() {
    const thead = tableEl.querySelector('thead');
    const tbody = tableEl.querySelector('tbody');
    const headers = grid[0] || [];

    thead.innerHTML = `<tr>
      <th class="w-10 px-2 py-2 bg-slate-100 text-slate-400 text-[11px] font-bold text-center border-b border-r border-slate-200">#</th>
      ${headers.map((h, c) => `
        <th class="p-1 bg-slate-100 border-b border-r border-slate-200 min-w-[110px]">
          <div class="flex items-center gap-1">
            <input type="text" data-dt-cell="0,${c}" value="${escapeHtml(h)}" class="w-full px-2 py-1 bg-transparent text-xs font-extrabold text-slate-800 focus:bg-white focus:outline-none rounded" />
            ${headers.length > 2 ? `<button type="button" data-dt-delcol="${c}" title="Xóa cột" class="text-slate-400 hover:text-rose-600 text-xs font-bold px-1">×</button>` : ''}
          </div>
        </th>
      `).join('')}
      <th class="w-10 px-2 py-2 bg-slate-100 border-b border-slate-200"></th>
    </tr>`;

    tbody.innerHTML = grid.slice(1).map((row, rIdx) => {
      const r = rIdx + 1;
      return `<tr class="hover:bg-slate-50/80">
        <td class="px-2 py-1.5 text-center text-[11px] font-bold text-slate-400 border-b border-r border-slate-200">${r}</td>
        ${row.map((val, c) => `
          <td class="p-1 border-b border-r border-slate-200">
            <input type="text" data-dt-cell="${r},${c}" value="${escapeHtml(val)}" class="w-full px-2 py-1 bg-transparent text-xs text-slate-800 focus:bg-white focus:outline-none rounded" />
          </td>
        `).join('')}
        <td class="px-1 py-1 text-center border-b border-slate-200">
          ${grid.length > 2 ? `<button type="button" data-dt-delrow="${r}" title="Xóa hàng" class="text-slate-400 hover:text-rose-600 text-xs font-bold px-1.5 py-0.5 rounded">×</button>` : ''}
        </td>
      </tr>`;
    }).join('');

    tableEl.querySelectorAll('[data-dt-cell]').forEach(inp => {
      inp.addEventListener('input', (e) => {
        const [r, c] = e.target.dataset.dtCell.split(',').map(Number);
        grid[r][c] = e.target.value;
        updateDerived();
      });
    });

    tableEl.querySelectorAll('[data-dt-delrow]').forEach(btn => {
      btn.addEventListener('click', () => {
        const r = parseInt(btn.dataset.dtDelrow, 10);
        grid.splice(r, 1);
        renderTable();
      });
    });

    tableEl.querySelectorAll('[data-dt-delcol]').forEach(btn => {
      btn.addEventListener('click', () => {
        const c = parseInt(btn.dataset.dtDelcol, 10);
        grid.forEach(row => row.splice(c, 1));
        renderTable();
      });
    });

    updateDerived();
  }

  function updateDerived() {
    renderStats();
    renderChart();
    renderExportPreview();
  }

  function renderStats() {
    const box = document.getElementById('dt-stats');
    const headers = grid[0] || [];
    const cards = [];
    for (let c = 1; c < headers.length; c++) {
      const nums = grid.slice(1).map(r => parseFloat(String(r[c]).replace(/,/g, ''))).filter(n => !isNaN(n));
      if (!nums.length) continue;
      const sum = nums.reduce((a, b) => a + b, 0);
      const avg = sum / nums.length;
      const min = Math.min(...nums);
      const max = Math.max(...nums);
      cards.push(`
        <div class="p-3 rounded-xl bg-slate-50 border border-slate-200 text-xs">
          <div class="font-bold text-slate-800 truncate mb-1">${escapeHtml(headers[c])}</div>
          <div class="grid grid-cols-2 gap-x-2 gap-y-0.5 text-[11px] text-slate-600">
            <span>Tổng: <strong class="text-slate-900">${sum.toLocaleString('vi-VN', { maximumFractionDigits: 2 })}</strong></span>
            <span>TB: <strong class="text-indigo-700">${avg.toLocaleString('vi-VN', { maximumFractionDigits: 2 })}</strong></span>
            <span>Min: <strong>${min.toLocaleString('vi-VN')}</strong></span>
            <span>Max: <strong>${max.toLocaleString('vi-VN')}</strong></span>
          </div>
        </div>
      `);
    }
    box.innerHTML = cards.length ? cards.join('') : '<div class="text-xs text-slate-400">Nhập số vào các cột để xem thống kê tự động.</div>';
  }

  function renderChart() {
    const ctx = chartCanvas.getContext('2d');
    const w = chartCanvas.width, h = chartCanvas.height;
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, w, h);

    const labels = grid.slice(1).map(r => r[0] || '');
    const seriesNames = grid[0].slice(1);
    const series = seriesNames.map((_, sIdx) =>
      grid.slice(1).map(r => {
        const v = parseFloat(String(r[sIdx + 1]).replace(/,/g, ''));
        return isNaN(v) ? 0 : v;
      })
    );

    const title = document.getElementById('dt-chart-title').value.trim() || 'Biểu đồ Dữ liệu';
    ctx.fillStyle = '#0F172A';
    ctx.font = 'bold 15px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(title, w / 2, 26);

    if (!labels.length || !series.length) return;

    if (chartType === 'pie') {
      const vals = series[0].map(v => Math.max(0, v));
      const total = vals.reduce((a, b) => a + b, 0) || 1;
      const cx = w * 0.38, cy = h * 0.54, radius = Math.min(w, h) * 0.3;
      let startAngle = -Math.PI / 2;
      vals.forEach((v, i) => {
        const slice = (v / total) * Math.PI * 2;
        ctx.fillStyle = CHART_COLORS[i % CHART_COLORS.length];
        ctx.beginPath();
        ctx.moveTo(cx, cy);
        ctx.arc(cx, cy, radius, startAngle, startAngle + slice);
        ctx.closePath();
        ctx.fill();
        startAngle += slice;
      });
      // Donut hole
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.arc(cx, cy, radius * 0.45, 0, Math.PI * 2);
      ctx.fill();

      // Legend
      ctx.textAlign = 'left';
      ctx.font = '12px sans-serif';
      labels.forEach((lbl, i) => {
        const ly = 66 + i * 22;
        if (ly > h - 16) return;
        ctx.fillStyle = CHART_COLORS[i % CHART_COLORS.length];
        ctx.fillRect(w * 0.68, ly - 10, 12, 12);
        ctx.fillStyle = '#334155';
        const pct = ((vals[i] / total) * 100).toFixed(1);
        ctx.fillText(`${lbl} (${pct}%)`, w * 0.68 + 18, ly);
      });
      return;
    }

    const padL = 56, padR = 24, padT = 52, padB = 56;
    const plotW = w - padL - padR;
    const plotH = h - padT - padB;
    const maxVal = Math.max(1, ...series.flat());

    // Gridlines
    ctx.strokeStyle = '#E2E8F0';
    ctx.lineWidth = 1;
    ctx.fillStyle = '#64748B';
    ctx.font = '11px sans-serif';
    ctx.textAlign = 'right';
    for (let i = 0; i <= 4; i++) {
      const y = padT + (plotH * i) / 4;
      const val = Math.round(maxVal * (1 - i / 4));
      ctx.beginPath();
      ctx.moveTo(padL, y); ctx.lineTo(w - padR, y);
      ctx.stroke();
      ctx.fillText(val.toLocaleString('vi-VN'), padL - 8, y + 4);
    }

    const groupW = plotW / labels.length;

    if (chartType === 'bar') {
      const barW = Math.max(8, Math.min(36, (groupW * 0.72) / series.length));
      labels.forEach((lbl, i) => {
        const gx = padL + i * groupW + (groupW - barW * series.length) / 2;
        series.forEach((ser, sIdx) => {
          const bh = (Math.max(0, ser[i]) / maxVal) * plotH;
          const bx = gx + sIdx * barW;
          const by = padT + plotH - bh;
          ctx.fillStyle = CHART_COLORS[sIdx % CHART_COLORS.length];
          ctx.fillRect(bx, by, barW - 2, bh);
        });
        ctx.fillStyle = '#334155';
        ctx.textAlign = 'center';
        ctx.fillText(lbl.slice(0, 12), padL + i * groupW + groupW / 2, padT + plotH + 18);
      });
    } else if (chartType === 'line') {
      series.forEach((ser, sIdx) => {
        ctx.strokeStyle = CHART_COLORS[sIdx % CHART_COLORS.length];
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ser.forEach((v, i) => {
          const px = padL + i * groupW + groupW / 2;
          const py = padT + plotH - (Math.max(0, v) / maxVal) * plotH;
          if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
        });
        ctx.stroke();
        ser.forEach((v, i) => {
          const px = padL + i * groupW + groupW / 2;
          const py = padT + plotH - (Math.max(0, v) / maxVal) * plotH;
          ctx.fillStyle = CHART_COLORS[sIdx % CHART_COLORS.length];
          ctx.beginPath();
          ctx.arc(px, py, 4, 0, Math.PI * 2);
          ctx.fill();
        });
      });
      ctx.fillStyle = '#334155';
      ctx.textAlign = 'center';
      labels.forEach((lbl, i) => {
        ctx.fillText(lbl.slice(0, 12), padL + i * groupW + groupW / 2, padT + plotH + 18);
      });
    }

    // Bottom legend
    ctx.textAlign = 'left';
    ctx.font = '11px sans-serif';
    let lx = padL;
    seriesNames.forEach((name, sIdx) => {
      ctx.fillStyle = CHART_COLORS[sIdx % CHART_COLORS.length];
      ctx.fillRect(lx, h - 18, 10, 10);
      ctx.fillStyle = '#334155';
      ctx.fillText(name, lx + 14, h - 9);
      lx += ctx.measureText(name).width + 32;
    });
  }

  function buildExport(fmt) {
    if (fmt === 'csv') {
      return grid.map(r => r.map(c => `"${String(c).replace(/"/g, '""')}"`).join(',')).join('\n');
    }
    if (fmt === 'json') {
      const headers = grid[0] || [];
      const objs = grid.slice(1).map(r => {
        const obj = {};
        headers.forEach((h, i) => {
          const raw = r[i] ?? '';
          const num = Number(raw);
          obj[h || `col_${i + 1}`] = raw !== '' && !isNaN(num) ? num : raw;
        });
        return obj;
      });
      return JSON.stringify(objs, null, 2);
    }
    if (fmt === 'md') {
      const headers = grid[0] || [];
      const sep = headers.map(() => '---');
      const lines = [
        '| ' + headers.join(' | ') + ' |',
        '| ' + sep.join(' | ') + ' |',
        ...grid.slice(1).map(r => '| ' + r.join(' | ') + ' |')
      ];
      return lines.join('\n');
    }
    if (fmt === 'html') {
      const headers = grid[0] || [];
      return `<table>\n  <thead>\n    <tr>${headers.map(h => `<th>${escapeHtml(h)}</th>`).join('')}</tr>\n  </thead>\n  <tbody>\n${grid.slice(1).map(r => `    <tr>${r.map(c => `<td>${escapeHtml(c)}</td>`).join('')}</tr>`).join('\n')}\n  </tbody>\n</table>`;
    }
    return '';
  }

  function renderExportPreview() {
    document.getElementById('dt-export-out').value = buildExport(exportFormat);
  }

  document.getElementById('dt-add-row').addEventListener('click', () => {
    const cols = grid[0].length;
    grid.push(Array.from({ length: cols }, (_, i) => i === 0 ? `Mục ${grid.length}` : '0'));
    renderTable();
  });

  document.getElementById('dt-add-col').addEventListener('click', () => {
    grid[0].push(`Cột ${grid[0].length + 1}`);
    for (let r = 1; r < grid.length; r++) grid[r].push('0');
    renderTable();
  });

  document.querySelectorAll('[data-dt-sample]').forEach(btn => {
    btn.addEventListener('click', () => {
      const key = btn.dataset.dtSample;
      if (SAMPLES[key]) {
        grid = SAMPLES[key].map(r => r.slice());
        renderTable();
      }
    });
  });

  document.getElementById('dt-import-btn').addEventListener('click', () => {
    const raw = document.getElementById('dt-import-raw').value.trim();
    if (!raw) return;
    const lines = raw.split(/\r?\n/).filter(Boolean);
    const sep = lines[0].includes('\t') ? '\t' : ',';
    const parsed = lines.map(l => l.split(sep).map(c => c.trim().replace(/^"|"$/g, '')));
    const maxCols = Math.max(...parsed.map(r => r.length));
    grid = parsed.map(r => {
      while (r.length < maxCols) r.push('');
      return r;
    });
    renderTable();
    showToast('Đã nhập dữ liệu vào bảng!');
  });

  document.querySelectorAll('[data-dt-chart]').forEach(btn => {
    btn.addEventListener('click', () => {
      chartType = btn.dataset.dtChart;
      document.querySelectorAll('[data-dt-chart]').forEach(b => {
        b.className = b === btn
          ? 'px-3 py-1.5 rounded-lg text-xs font-bold bg-indigo-600 text-white'
          : 'px-3 py-1.5 rounded-lg text-xs font-bold bg-slate-100 text-slate-700';
      });
      renderChart();
    });
  });

  document.getElementById('dt-chart-title').addEventListener('input', renderChart);

  document.getElementById('dt-download-chart').addEventListener('click', () => {
    const a = document.createElement('a');
    a.href = chartCanvas.toDataURL('image/png');
    a.download = `bieu-do-${chartType}.png`;
    a.click();
  });

  document.querySelectorAll('[data-dt-fmt]').forEach(btn => {
    btn.addEventListener('click', () => {
      exportFormat = btn.dataset.dtFmt;
      document.querySelectorAll('[data-dt-fmt]').forEach(b => {
        b.className = b === btn
          ? 'px-3 py-1.5 rounded-lg text-xs font-bold bg-slate-900 text-white'
          : 'px-3 py-1.5 rounded-lg text-xs font-bold bg-slate-100 text-slate-700';
      });
      renderExportPreview();
    });
  });

  document.getElementById('dt-copy-export').addEventListener('click', () => {
    copyText(document.getElementById('dt-export-out').value, `Đã sao chép định dạng ${exportFormat.toUpperCase()}!`);
  });

  document.getElementById('dt-download-csv').addEventListener('click', () => {
    const csv = '\uFEFF' + buildExport('csv');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'bang-du-lieu.csv';
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  });

  renderTable();
};
