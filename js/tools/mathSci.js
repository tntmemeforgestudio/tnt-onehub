window.initMathSci = function () {
  // Sub-tab switching inside Math & Physics
  document.querySelectorAll('[data-ms-tab]').forEach(btn => {
    btn.addEventListener('click', () => {
      const target = btn.dataset.msTab;
      document.querySelectorAll('[data-ms-tab]').forEach(b => {
        b.className = b.dataset.msTab === target
          ? 'px-4 py-2 rounded-xl text-xs font-bold bg-indigo-600 text-white shadow-sm'
          : 'px-4 py-2 rounded-xl text-xs font-bold bg-white border border-slate-200 text-slate-700 hover:bg-slate-50';
      });
      document.querySelectorAll('.ms-subpanel').forEach(p => {
        p.classList.toggle('hidden', p.id !== 'ms-panel-' + target);
      });
    });
  });

  // 1. Scientific Calculator Simulator (with ANS & %)
  let calcExpr = '';
  let lastAns = 0;
  const disp = document.getElementById('calc-display');
  const hist = document.getElementById('calc-history');

  function updateCalc() { disp.value = calcExpr || '0'; }

  function evalExpr(raw) {
    let s = String(raw || '')
      .replace(/\s+/g, '')
      .replace(/ANS/g, `(${lastAns})`)
      .replace(/×/g, '*')
      .replace(/÷/g, '/')
      .replace(/−/g, '-');
    if (!s) return 0;

    // Tokenize safely (no Function / eval — strictly CSP-compliant)
    const tokens = [];
    let i = 0;
    while (i < s.length) {
      const ch = s[i];
      if ((ch >= '0' && ch <= '9') || ch === '.') {
        let num = '';
        let dots = 0;
        while (i < s.length && ((s[i] >= '0' && s[i] <= '9') || s[i] === '.')) {
          if (s[i] === '.') dots += 1;
          if (dots > 1) throw new Error('Invalid number');
          num += s[i++];
        }
        // Scientific notation (e.g. 1e-5, 2.5E+3)
        if (i < s.length && (s[i] === 'e' || s[i] === 'E') &&
            (i + 1 < s.length && ((s[i + 1] >= '0' && s[i + 1] <= '9') || s[i + 1] === '+' || s[i + 1] === '-'))) {
          num += s[i++];
          if (s[i] === '+' || s[i] === '-') num += s[i++];
          if (i >= s.length || s[i] < '0' || s[i] > '9') throw new Error('Invalid exponent');
          while (i < s.length && s[i] >= '0' && s[i] <= '9') num += s[i++];
        }
        const parsed = Number(num);
        if (!Number.isFinite(parsed)) throw new Error('Invalid number');
        tokens.push({ type: 'num', value: parsed });
      } else if (ch === 'π') {
        tokens.push({ type: 'num', value: Math.PI });
        i += 1;
      } else if (ch === 'e') {
        tokens.push({ type: 'num', value: Math.E });
        i += 1;
      } else if (ch === '√') {
        tokens.push({ type: 'fn', value: 'sqrt' });
        i += 1;
      } else if (/[a-zA-Z]/.test(ch)) {
        let id = '';
        while (i < s.length && /[a-zA-Z]/.test(s[i])) id += s[i++];
        if (id === 'sin' || id === 'cos' || id === 'tan' || id === 'log' || id === 'ln' || id === 'sqrt') {
          tokens.push({ type: 'fn', value: id });
        } else if (id === 'pi') {
          tokens.push({ type: 'num', value: Math.PI });
        } else {
          throw new Error('Unknown identifier: ' + id);
        }
      } else if (ch === '+' || ch === '-' || ch === '*' || ch === '/' || ch === '^' || ch === '%' || ch === '(' || ch === ')') {
        tokens.push({ type: 'op', value: ch });
        i += 1;
      } else {
        throw new Error('Unexpected character: ' + ch);
      }
    }

    // Balance unclosed opening parentheses
    let depth = 0;
    for (const t of tokens) {
      if (t.type === 'op' && t.value === '(') depth += 1;
      else if (t.type === 'op' && t.value === ')') depth -= 1;
      if (depth < 0) throw new Error('Mismatched parenthesis');
    }
    while (depth > 0) {
      tokens.push({ type: 'op', value: ')' });
      depth -= 1;
    }

    let pos = 0;
    function peek() { return tokens[pos]; }
    function consume() { return tokens[pos++]; }

    function parseAddSub() {
      let left = parseMulDiv();
      while (peek() && peek().type === 'op' && (peek().value === '+' || peek().value === '-')) {
        const op = consume().value;
        const right = parseMulDiv();
        left = op === '+' ? left + right : left - right;
      }
      return left;
    }

    function parseMulDiv() {
      let left = parseUnary();
      while (peek() && peek().type === 'op' && (peek().value === '*' || peek().value === '/')) {
        const op = consume().value;
        const right = parseUnary();
        left = op === '*' ? left * right : left / right;
      }
      return left;
    }

    function parseUnary() {
      if (peek() && peek().type === 'op' && (peek().value === '+' || peek().value === '-')) {
        const op = consume().value;
        const val = parseUnary();
        return op === '-' ? -val : val;
      }
      return parsePower();
    }

    function parsePower() {
      const base = parsePostfix();
      if (peek() && peek().type === 'op' && peek().value === '^') {
        consume();
        const exp = parseUnary();
        return Math.pow(base, exp);
      }
      return base;
    }

    function parsePostfix() {
      let val = parsePrimary();
      while (peek() && peek().type === 'op' && peek().value === '%') {
        consume();
        val = val / 100;
      }
      return val;
    }

    function parsePrimary() {
      const t = peek();
      if (!t) throw new Error('Unexpected end of expression');
      if (t.type === 'num') {
        consume();
        return t.value;
      }
      if (t.type === 'fn') {
        consume();
        if (!peek() || peek().type !== 'op' || peek().value !== '(') {
          throw new Error('Expected "(" after function');
        }
        consume(); // '('
        const arg = parseAddSub();
        if (!peek() || peek().type !== 'op' || peek().value !== ')') {
          throw new Error('Expected ")"');
        }
        consume(); // ')'
        if (t.value === 'sqrt') return Math.sqrt(arg);
        if (t.value === 'sin') return Math.sin((Math.PI / 180) * arg);
        if (t.value === 'cos') return Math.cos((Math.PI / 180) * arg);
        if (t.value === 'tan') return Math.tan((Math.PI / 180) * arg);
        if (t.value === 'log') return Math.log10(arg);
        if (t.value === 'ln') return Math.log(arg);
        throw new Error('Unknown function: ' + t.value);
      }
      if (t.type === 'op' && t.value === '(') {
        consume();
        const val = parseAddSub();
        if (!peek() || peek().type !== 'op' || peek().value !== ')') {
          throw new Error('Expected ")"');
        }
        consume();
        return val;
      }
      throw new Error('Unexpected token');
    }

    const result = parseAddSub();
    if (pos !== tokens.length) throw new Error('Unexpected trailing input');
    return result;
  }

  document.querySelectorAll('[data-calc]').forEach(btn => {
    btn.addEventListener('click', () => {
      const k = btn.dataset.calc;
      if (k === 'AC') { calcExpr = ''; hist.textContent = ''; }
      else if (k === 'DEL') { calcExpr = calcExpr.slice(0, -1); }
      else if (k === '=') {
        try {
          const val = evalExpr(calcExpr || '0');
          hist.textContent = `${calcExpr} =`;
          if (Number.isFinite(val)) {
            lastAns = Number(val.toPrecision(10));
            calcExpr = String(lastAns);
          } else {
            calcExpr = 'Lỗi';
          }
        } catch (e) { calcExpr = 'Lỗi cú pháp'; }
      } else {
        if (calcExpr === 'Lỗi' || calcExpr === 'Lỗi cú pháp') calcExpr = '';
        calcExpr += k;
      }
      updateCalc();
    });
  });

  // 2. Quadratic Solver + Parabola Vertex
  function solveQuad() {
    const a = parseFloat(document.getElementById('eq-a').value) || 0;
    const b = parseFloat(document.getElementById('eq-b').value) || 0;
    const c = parseFloat(document.getElementById('eq-c').value) || 0;
    const out = document.getElementById('eq-result');
    if (a === 0) {
      out.textContent = b === 0 ? (c === 0 ? 'Phương trình vô số nghiệm.' : 'Phương trình vô nghiệm.') : `Phương trình bậc 1: x = ${(-c / b).toFixed(4)}`;
      return;
    }
    const delta = b * b - 4 * a * c;
    const vx = -b / (2 * a);
    const vy = a * vx * vx + b * vx + c;
    const vertex = ` | Đỉnh Parabol I(${vx.toFixed(2)}, ${vy.toFixed(2)})`;
    if (delta > 0) {
      out.textContent = `Δ = ${delta.toFixed(2)} > 0 → x₁ = ${((-b + Math.sqrt(delta)) / (2 * a)).toFixed(4)}, x₂ = ${((-b - Math.sqrt(delta)) / (2 * a)).toFixed(4)}${vertex}`;
    } else if (delta === 0) {
      out.textContent = `Δ = 0 → Nghiệm kép x₁ = x₂ = ${vx.toFixed(4)}${vertex}`;
    } else {
      const im = (Math.sqrt(-delta) / (2 * a)).toFixed(3);
      out.textContent = `Δ = ${delta.toFixed(2)} < 0 → Nghiệm phức: ${vx.toFixed(3)} ± ${im}i${vertex}`;
    }
  }
  ['eq-a', 'eq-b', 'eq-c'].forEach(id => document.getElementById(id).addEventListener('input', solveQuad));
  solveQuad();

  // 3. 2x2 Linear System Solver
  function solveSys() {
    const a1 = parseFloat(document.getElementById('sys-a1').value) || 0;
    const b1 = parseFloat(document.getElementById('sys-b1').value) || 0;
    const c1 = parseFloat(document.getElementById('sys-c1').value) || 0;
    const a2 = parseFloat(document.getElementById('sys-a2').value) || 0;
    const b2 = parseFloat(document.getElementById('sys-b2').value) || 0;
    const c2 = parseFloat(document.getElementById('sys-c2').value) || 0;
    const D = a1 * b2 - a2 * b1;
    const Dx = c1 * b2 - c2 * b1;
    const Dy = a1 * c2 - a2 * c1;
    const out = document.getElementById('sys-result');
    if (D !== 0) {
      out.textContent = `Nghiệm duy nhất: x = ${(Dx / D).toFixed(4)}, y = ${(Dy / D).toFixed(4)} (D = ${D.toFixed(2)})`;
    } else if (Dx === 0 && Dy === 0) {
      out.textContent = 'Hệ phương trình có vô số nghiệm.';
    } else {
      out.textContent = 'Hệ phương trình vô nghiệm.';
    }
  }
  ['sys-a1', 'sys-b1', 'sys-c1', 'sys-a2', 'sys-b2', 'sys-c2'].forEach(id => document.getElementById(id).addEventListener('input', solveSys));
  solveSys();

  // 4. Geometry Calculator
  function calcTriangle() {
    const a = parseFloat(document.getElementById('geo-a').value) || 0;
    const b = parseFloat(document.getElementById('geo-b').value) || 0;
    const c = parseFloat(document.getElementById('geo-c').value) || 0;
    const out = document.getElementById('geo-tri-res');
    if (a <= 0 || b <= 0 || c <= 0 || a + b <= c || a + c <= b || b + c <= a) {
      out.textContent = '3 cạnh không tạo thành tam giác hợp lệ (tổng 2 cạnh phải > cạnh còn lại).';
      return;
    }
    const p = (a + b + c) / 2;
    const area = Math.sqrt(p * (p - a) * (p - b) * (p - c));
    const r = area / p;
    const R = (a * b * c) / (4 * area);
    out.textContent = `Chu vi P = ${(2 * p).toFixed(2)} | Diện tích S = ${area.toFixed(3)} | Bán kính nội tiếp r = ${r.toFixed(3)} | Ngoại tiếp R = ${R.toFixed(3)}`;
  }
  ['geo-a', 'geo-b', 'geo-c'].forEach(id => document.getElementById(id).addEventListener('input', calcTriangle));
  calcTriangle();

  function calcRound() {
    const r = parseFloat(document.getElementById('geo-r').value) || 0;
    const h = parseFloat(document.getElementById('geo-h').value) || 0;
    const out = document.getElementById('geo-round-res');
    if (r <= 0) { out.textContent = 'Bán kính R phải > 0.'; return; }
    const cCircle = 2 * Math.PI * r;
    const sCircle = Math.PI * r * r;
    const vSphere = (4 / 3) * Math.PI * r * r * r;
    const vCyl = sCircle * h;
    out.textContent = `Hình tròn: Chu vi = ${cCircle.toFixed(2)}, Diện tích = ${sCircle.toFixed(2)} | Hình cầu: V = ${vSphere.toFixed(2)} | Hình trụ (cao ${h}): V = ${vCyl.toFixed(2)}`;
  }
  ['geo-r', 'geo-h'].forEach(id => document.getElementById(id).addEventListener('input', calcRound));
  calcRound();

  // 5. Practical Physics (8 modules)
  function renderPhysics(mode) {
    document.querySelectorAll('.phy-tab').forEach(b => {
      b.className = b.dataset.phy === mode
        ? 'phy-tab px-3 py-2 rounded-xl text-xs font-bold bg-cyan-600 text-white shadow-sm'
        : 'phy-tab px-3 py-2 rounded-xl text-xs font-bold bg-white border border-slate-200 text-slate-700 hover:bg-slate-100';
    });
    const body = document.getElementById('phy-body');

    if (mode === 'kinematics') {
      body.innerHTML = `
        <div class="text-sm font-bold text-slate-800 mb-3">Chuyển động thẳng biến đổi đều: v = v₀ + a·t | s = v₀·t + ½·a·t²</div>
        <div class="grid grid-cols-1 sm:grid-cols-4 gap-3 items-end">
          <div><label class="text-xs font-semibold text-slate-600">Vận tốc đầu v₀ (m/s)</label><input id="p-v0" type="number" value="2" class="w-full mt-1 px-3 py-2 rounded-lg border border-slate-200 bg-white font-bold" /></div>
          <div><label class="text-xs font-semibold text-slate-600">Gia tốc a (m/s²)</label><input id="p-a" type="number" value="1.5" class="w-full mt-1 px-3 py-2 rounded-lg border border-slate-200 bg-white font-bold" /></div>
          <div><label class="text-xs font-semibold text-slate-600">Thời gian t (s)</label><input id="p-t" type="number" value="10" class="w-full mt-1 px-3 py-2 rounded-lg border border-slate-200 bg-white font-bold" /></div>
          <div class="p-2.5 rounded-lg bg-cyan-50 border border-cyan-200"><div class="text-[11px] text-cyan-700 font-semibold">Kết quả</div><div id="p-res" class="text-xs font-extrabold text-cyan-900"></div></div>
        </div>`;
      const calc = () => {
        const v0 = parseFloat(document.getElementById('p-v0').value) || 0;
        const a = parseFloat(document.getElementById('p-a').value) || 0;
        const t = parseFloat(document.getElementById('p-t').value) || 0;
        const v = v0 + a * t;
        const s = v0 * t + 0.5 * a * t * t;
        document.getElementById('p-res').textContent = `v = ${v.toFixed(2)} m/s (${(v*3.6).toFixed(1)} km/h) | s = ${s.toFixed(2)} m`;
      };
      ['p-v0','p-a','p-t'].forEach(id => document.getElementById(id).addEventListener('input', calc));
      calc();
    } else if (mode === 'freefall') {
      body.innerHTML = `
        <div class="text-sm font-bold text-slate-800 mb-3">Rơi tự do (g = 9.81 m/s²): t = √(2h/g) | v = √(2gh)</div>
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-3 items-end">
          <div><label class="text-xs font-semibold text-slate-600">Độ cao thả vật h (m)</label><input id="p-h" type="number" value="45" class="w-full mt-1 px-3 py-2 rounded-lg border border-slate-200 bg-white font-bold" /></div>
          <div class="p-3 rounded-lg bg-cyan-50 border border-cyan-200"><div class="text-[11px] text-cyan-700 font-semibold">Thời gian rơi & Vận tốc chạm đất</div><div id="p-res" class="text-sm font-extrabold text-cyan-900"></div></div>
        </div>`;
      const calc = () => {
        const h = Math.max(0, parseFloat(document.getElementById('p-h').value) || 0);
        const t = Math.sqrt((2 * h) / 9.81);
        const v = Math.sqrt(2 * 9.81 * h);
        document.getElementById('p-res').textContent = `t = ${t.toFixed(2)} giây | v = ${v.toFixed(2)} m/s (${(v*3.6).toFixed(1)} km/h)`;
      };
      document.getElementById('p-h').addEventListener('input', calc);
      calc();
    } else if (mode === 'force') {
      body.innerHTML = `
        <div class="text-sm font-bold text-slate-800 mb-3">Định luật II Newton & Ma sát: F = m·a | P = m·g | Fms = μ·m·g</div>
        <div class="grid grid-cols-1 sm:grid-cols-4 gap-3 items-end">
          <div><label class="text-xs font-semibold text-slate-600">Khối lượng m (kg)</label><input id="p-m" type="number" value="15" class="w-full mt-1 px-3 py-2 rounded-lg border border-slate-200 bg-white font-bold" /></div>
          <div><label class="text-xs font-semibold text-slate-600">Gia tốc a (m/s²)</label><input id="p-a" type="number" value="2" class="w-full mt-1 px-3 py-2 rounded-lg border border-slate-200 bg-white font-bold" /></div>
          <div><label class="text-xs font-semibold text-slate-600">Hệ số ma sát μ</label><input id="p-mu" type="number" step="0.05" value="0.2" class="w-full mt-1 px-3 py-2 rounded-lg border border-slate-200 bg-white font-bold" /></div>
          <div class="p-2.5 rounded-lg bg-cyan-50 border border-cyan-200"><div class="text-[11px] text-cyan-700 font-semibold">Kết quả</div><div id="p-res" class="text-xs font-extrabold text-cyan-900"></div></div>
        </div>`;
      const calc = () => {
        const m = parseFloat(document.getElementById('p-m').value) || 0;
        const a = parseFloat(document.getElementById('p-a').value) || 0;
        const mu = parseFloat(document.getElementById('p-mu').value) || 0;
        document.getElementById('p-res').textContent = `F = ${(m*a).toFixed(1)} N | Trọng lực P = ${(m*9.81).toFixed(1)} N | Fms = ${(mu*m*9.81).toFixed(1)} N`;
      };
      ['p-m','p-a','p-mu'].forEach(id => document.getElementById(id).addEventListener('input', calc));
      calc();
    } else if (mode === 'energy') {
      body.innerHTML = `
        <div class="text-sm font-bold text-slate-800 mb-3">Động năng Eđ = ½mv² | Thế năng Et = mgh | Cơ năng W = Eđ + Et</div>
        <div class="grid grid-cols-1 sm:grid-cols-4 gap-3 items-end">
          <div><label class="text-xs font-semibold text-slate-600">Khối lượng m (kg)</label><input id="p-m" type="number" value="5" class="w-full mt-1 px-3 py-2 rounded-lg border border-slate-200 bg-white font-bold" /></div>
          <div><label class="text-xs font-semibold text-slate-600">Vận tốc v (m/s)</label><input id="p-v" type="number" value="4" class="w-full mt-1 px-3 py-2 rounded-lg border border-slate-200 bg-white font-bold" /></div>
          <div><label class="text-xs font-semibold text-slate-600">Độ cao h (m)</label><input id="p-h" type="number" value="10" class="w-full mt-1 px-3 py-2 rounded-lg border border-slate-200 bg-white font-bold" /></div>
          <div class="p-2.5 rounded-lg bg-cyan-50 border border-cyan-200"><div class="text-[11px] text-cyan-700 font-semibold">Năng lượng</div><div id="p-res" class="text-xs font-extrabold text-cyan-900"></div></div>
        </div>`;
      const calc = () => {
        const m = parseFloat(document.getElementById('p-m').value) || 0;
        const v = parseFloat(document.getElementById('p-v').value) || 0;
        const h = parseFloat(document.getElementById('p-h').value) || 0;
        const ek = 0.5 * m * v * v, ep = m * 9.81 * h;
        document.getElementById('p-res').textContent = `Eđ = ${ek.toFixed(1)} J | Et = ${ep.toFixed(1)} J | W = ${(ek+ep).toFixed(1)} J`;
      };
      ['p-m','p-v','p-h'].forEach(id => document.getElementById(id).addEventListener('input', calc));
      calc();
    } else if (mode === 'ohm') {
      body.innerHTML = `
        <div class="text-sm font-bold text-slate-800 mb-3">Định luật Ôm (I = U/R) & Tính điện năng tiêu thụ thực tế (kWh/tháng)</div>
        <div class="grid grid-cols-1 sm:grid-cols-4 gap-3 items-end">
          <div><label class="text-xs font-semibold text-slate-600">Hiệu điện thế U (V)</label><input id="p-u" type="number" value="220" class="w-full mt-1 px-3 py-2 rounded-lg border border-slate-200 bg-white font-bold" /></div>
          <div><label class="text-xs font-semibold text-slate-600">Điện trở R (Ω)</label><input id="p-r" type="number" value="44" class="w-full mt-1 px-3 py-2 rounded-lg border border-slate-200 bg-white font-bold" /></div>
          <div><label class="text-xs font-semibold text-slate-600">Số giờ bật / ngày</label><input id="p-hr" type="number" value="4" class="w-full mt-1 px-3 py-2 rounded-lg border border-slate-200 bg-white font-bold" /></div>
          <div class="p-2.5 rounded-lg bg-cyan-50 border border-cyan-200"><div class="text-[11px] text-cyan-700 font-semibold">Kết quả</div><div id="p-res" class="text-xs font-extrabold text-cyan-900"></div></div>
        </div>`;
      const calc = () => {
        const u = parseFloat(document.getElementById('p-u').value) || 0;
        const r = parseFloat(document.getElementById('p-r').value) || 0;
        const hr = parseFloat(document.getElementById('p-hr').value) || 0;
        if (r === 0) { document.getElementById('p-res').textContent = 'R phải ≠ 0'; return; }
        const i = u / r, p = u * i, kwhMonth = (p / 1000) * hr * 30;
        document.getElementById('p-res').textContent = `I = ${i.toFixed(2)} A | P = ${p.toFixed(0)} W | ~${kwhMonth.toFixed(1)} số điện/tháng`;
      };
      ['p-u','p-r','p-hr'].forEach(id => document.getElementById(id).addEventListener('input', calc));
      calc();
    } else if (mode === 'wave') {
      body.innerHTML = `
        <div class="text-sm font-bold text-slate-800 mb-3">Sóng cơ & Âm thanh: Chu kỳ T = 1/f | Vận tốc v = λ · f</div>
        <div class="grid grid-cols-1 sm:grid-cols-3 gap-3 items-end">
          <div><label class="text-xs font-semibold text-slate-600">Tần số f (Hz)</label><input id="p-f" type="number" value="440" class="w-full mt-1 px-3 py-2 rounded-lg border border-slate-200 bg-white font-bold" /></div>
          <div><label class="text-xs font-semibold text-slate-600">Bước sóng λ (m)</label><input id="p-lam" type="number" step="0.01" value="0.78" class="w-full mt-1 px-3 py-2 rounded-lg border border-slate-200 bg-white font-bold" /></div>
          <div class="p-2.5 rounded-lg bg-cyan-50 border border-cyan-200"><div class="text-[11px] text-cyan-700 font-semibold">Chu kỳ & Vận tốc</div><div id="p-res" class="text-xs font-extrabold text-cyan-900"></div></div>
        </div>`;
      const calc = () => {
        const f = parseFloat(document.getElementById('p-f').value) || 0;
        const lam = parseFloat(document.getElementById('p-lam').value) || 0;
        document.getElementById('p-res').textContent = f <= 0 ? 'f phải > 0' : `T = ${(1/f).toFixed(5)} s | v = ${(lam*f).toFixed(2)} m/s`;
      };
      ['p-f','p-lam'].forEach(id => document.getElementById(id).addEventListener('input', calc));
      calc();
    } else if (mode === 'fluid') {
      body.innerHTML = `
        <div class="text-sm font-bold text-slate-800 mb-3">Áp suất chất lỏng (p = ρ·g·h) & Lực đẩy Ác-si-mét (Fₐ = ρ·g·V)</div>
        <div class="grid grid-cols-1 sm:grid-cols-4 gap-3 items-end">
          <div><label class="text-xs font-semibold text-slate-600">Khối lượng riêng ρ (kg/m³)</label><input id="p-rho" type="number" value="1000" class="w-full mt-1 px-3 py-2 rounded-lg border border-slate-200 bg-white font-bold" /></div>
          <div><label class="text-xs font-semibold text-slate-600">Độ sâu h (m)</label><input id="p-h" type="number" value="5" class="w-full mt-1 px-3 py-2 rounded-lg border border-slate-200 bg-white font-bold" /></div>
          <div><label class="text-xs font-semibold text-slate-600">Thể tích chìm V (m³)</label><input id="p-v" type="number" step="0.01" value="0.05" class="w-full mt-1 px-3 py-2 rounded-lg border border-slate-200 bg-white font-bold" /></div>
          <div class="p-2.5 rounded-lg bg-cyan-50 border border-cyan-200"><div class="text-[11px] text-cyan-700 font-semibold">Kết quả</div><div id="p-res" class="text-xs font-extrabold text-cyan-900"></div></div>
        </div>`;
      const calc = () => {
        const rho = parseFloat(document.getElementById('p-rho').value) || 0;
        const h = parseFloat(document.getElementById('p-h').value) || 0;
        const v = parseFloat(document.getElementById('p-v').value) || 0;
        document.getElementById('p-res').textContent = `Áp suất p = ${(rho*9.81*h).toFixed(0)} Pa | Fₐ = ${(rho*9.81*v).toFixed(1)} N`;
      };
      ['p-rho','p-h','p-v'].forEach(id => document.getElementById(id).addEventListener('input', calc));
      calc();
    } else {
      body.innerHTML = `
        <div class="text-sm font-bold text-slate-800 mb-3">Nhiệt học (Nhiệt lượng thu vào / tỏa ra): Q = m · c · Δt</div>
        <div class="grid grid-cols-1 sm:grid-cols-4 gap-3 items-end">
          <div><label class="text-xs font-semibold text-slate-600">Khối lượng m (kg)</label><input id="p-m" type="number" value="2" class="w-full mt-1 px-3 py-2 rounded-lg border border-slate-200 bg-white font-bold" /></div>
          <div><label class="text-xs font-semibold text-slate-600">Chất (Nhiệt dung riêng c)</label>
            <select id="p-c" class="w-full mt-1 px-2 py-2 rounded-lg border border-slate-200 bg-white text-xs font-bold">
              <option value="4200">Nước (4200 J/kg.K)</option>
              <option value="880">Nhôm (880 J/kg.K)</option>
              <option value="460">Sắt (460 J/kg.K)</option>
              <option value="380">Đồng (380 J/kg.K)</option>
            </select>
          </div>
          <div><label class="text-xs font-semibold text-slate-600">Độ tăng nhiệt Δt (°C)</label><input id="p-dt" type="number" value="75" class="w-full mt-1 px-3 py-2 rounded-lg border border-slate-200 bg-white font-bold" /></div>
          <div class="p-2.5 rounded-lg bg-cyan-50 border border-cyan-200"><div class="text-[11px] text-cyan-700 font-semibold">Nhiệt lượng Q</div><div id="p-res" class="text-xs font-extrabold text-cyan-900"></div></div>
        </div>`;
      const calc = () => {
        const m = parseFloat(document.getElementById('p-m').value) || 0;
        const c = parseFloat(document.getElementById('p-c').value) || 0;
        const dt = parseFloat(document.getElementById('p-dt').value) || 0;
        const q = m * c * dt;
        document.getElementById('p-res').textContent = `Q = ${q.toLocaleString('vi-VN')} J (${(q/1000).toFixed(2)} kJ)`;
      };
      ['p-m','p-c','p-dt'].forEach(id => document.getElementById(id).addEventListener('change', calc));
      ['p-m','p-dt'].forEach(id => document.getElementById(id).addEventListener('input', calc));
      calc();
    }
  }

  document.querySelectorAll('.phy-tab').forEach(b => b.addEventListener('click', () => renderPhysics(b.dataset.phy)));
  renderPhysics('kinematics');
};
