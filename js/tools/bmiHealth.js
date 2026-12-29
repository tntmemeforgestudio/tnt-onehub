/**
 * TNT OneHub — Tính BMI, Nước & Calo Ngày (js/tools/bmiHealth.js)
 */
window.initBmiHealth = function () {
  const panel = document.getElementById('panel-bmi-health');
  if (!panel) return;

  const el = (id) => document.getElementById(id);

  function classifyBmiAsia(bmi) {
    if (bmi < 18.5) return { label: 'Thiếu cân', cls: 'bg-sky-50 text-sky-700 border-sky-200', bar: '#0284c7' };
    if (bmi < 23) return { label: 'Bình thường', cls: 'bg-emerald-50 text-emerald-700 border-emerald-200', bar: '#059669' };
    if (bmi < 25) return { label: 'Thừa cân nhẹ', cls: 'bg-amber-50 text-amber-700 border-amber-200', bar: '#d97706' };
    if (bmi < 30) return { label: 'Tiền béo phì / Béo phì độ I', cls: 'bg-orange-50 text-orange-700 border-orange-200', bar: '#ea580c' };
    return { label: 'Béo phì độ II', cls: 'bg-rose-50 text-rose-700 border-rose-200', bar: '#e11d48' };
  }

  function calculate() {
    const gender = el('bh-gender') ? el('bh-gender').value : 'male';
    const age = Math.max(10, Math.min(100, Number(el('bh-age')?.value) || 22));
    const heightCm = Math.max(100, Math.min(250, Number(el('bh-height')?.value) || 170));
    const weightKg = Math.max(25, Math.min(250, Number(el('bh-weight')?.value) || 65));
    const activity = Number(el('bh-activity')?.value) || 1.375;

    const hM = heightCm / 100;
    const bmi = weightKg / (hM * hM);
    const cat = classifyBmiAsia(bmi);

    // Công thức Mifflin-St Jeor
    const bmr = gender === 'male'
      ? 10 * weightKg + 6.25 * heightCm - 5 * age + 5
      : 10 * weightKg + 6.25 * heightCm - 5 * age - 161;
    const tdee = Math.round(bmr * activity);

    // Khoảng cân nặng bình thường (WHO Châu Á: 18.5 - 22.9)
    const minIdeal = (18.5 * hM * hM).toFixed(1);
    const maxIdeal = (22.9 * hM * hM).toFixed(1);

    // Nước khuyến nghị: ~35 ml / kg + cộng nhẹ theo mức vận động
    const actBonus = activity >= 1.725 ? 0.6 : (activity >= 1.55 ? 0.35 : 0);
    const waterL = Math.max(1.2, (weightKg * 0.035) + actBonus);
    const glasses = Math.round((waterL * 1000) / 250);

    if (el('bh-bmi-val')) el('bh-bmi-val').textContent = bmi.toFixed(1);
    if (el('bh-bmi-badge')) {
      el('bh-bmi-badge').textContent = cat.label;
      el('bh-bmi-badge').className = `px-2.5 py-0.5 rounded-full border text-[11px] font-bold ${cat.cls}`;
    }
    if (el('bh-bmi-bar')) {
      const pct = Math.max(2, Math.min(100, ((bmi - 14) / (36 - 14)) * 100));
      el('bh-bmi-bar').style.width = `${pct}%`;
      el('bh-bmi-bar').style.background = cat.bar;
    }
    if (el('bh-ideal-val')) el('bh-ideal-val').textContent = `${minIdeal} – ${maxIdeal} kg`;
    if (el('bh-tdee-val')) el('bh-tdee-val').textContent = `${tdee.toLocaleString('vi-VN')} kcal`;
    if (el('bh-bmr-val')) el('bh-bmr-val').textContent = `BMR nghỉ: ${Math.round(bmr).toLocaleString('vi-VN')} kcal/ngày`;
    if (el('bh-water-val')) el('bh-water-val').textContent = `${waterL.toFixed(2)} lít`;
    if (el('bh-water-sub')) el('bh-water-sub').textContent = `Khoảng ${glasses} ly (250 ml/ly)`;
    if (el('bh-cal-cut')) el('bh-cal-cut').textContent = `${Math.max(1200, tdee - 400).toLocaleString('vi-VN')} kcal`;
    if (el('bh-cal-keep')) el('bh-cal-keep').textContent = `${tdee.toLocaleString('vi-VN')} kcal`;
    if (el('bh-cal-bulk')) el('bh-cal-bulk').textContent = `${(tdee + 350).toLocaleString('vi-VN')} kcal`;
  }

  ['bh-gender', 'bh-age', 'bh-height', 'bh-weight', 'bh-activity'].forEach(id => {
    const node = el(id);
    if (!node) return;
    node.addEventListener('input', calculate);
    node.addEventListener('change', calculate);
  });

  calculate();
};
