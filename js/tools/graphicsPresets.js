/**
 * TNT OneHub — Kho 1.000+ mẫu UI/CSS Web (Thuần HTML/CSS, không vector xấu)
 * Tổ chức theo 10 Bộ sưu tập rõ ràng, mỗi mẫu đều có mã HTML + CSS độc lập
 * có thể chép dán thẳng vào bất kỳ website nào.
 */
(function () {
  'use strict';

  // 25 bảng màu thiết kế hiện đại, tương phản đẹp trên cả nền đen #000000 lẫn nền sáng
  const PALETTES = [
    { name: 'Indigo Violet', a: '#6366f1', b: '#a855f7', c: '#ec4899', fg: '#ffffff' },
    { name: 'Cyber Cyan', a: '#06b6d4', b: '#22d3ee', c: '#3b82f6', fg: '#000000' },
    { name: 'Emerald Mint', a: '#10b981', b: '#34d399', c: '#059669', fg: '#000000' },
    { name: 'Sunset Coral', a: '#f97316', b: '#fb7185', c: '#ef4444', fg: '#ffffff' },
    { name: 'Champagne Gold', a: '#b45309', b: '#fde047', c: '#f59e0b', fg: '#111111' },
    { name: 'Ruby Velvet', a: '#991b1b', b: '#dc2626', c: '#f43f5e', fg: '#ffffff' },
    { name: 'Arctic Ice', a: '#0284c7', b: '#7dd3fc', c: '#bae6fd', fg: '#001829' },
    { name: 'Rose Quartz', a: '#db2777', b: '#f472b6', c: '#c084fc', fg: '#ffffff' },
    { name: 'Electric Lime', a: '#65a30d', b: '#a3e635', c: '#22c55e', fg: '#0a0a0a' },
    { name: 'Royal Blue', a: '#2563eb', b: '#38bdf8', c: '#6366f1', fg: '#ffffff' },
    { name: 'Amber Fire', a: '#d97706', b: '#fbbf24', c: '#ef4444', fg: '#111111' },
    { name: 'Obsidian Silver', a: '#262626', b: '#737373', c: '#e5e5e5', fg: '#ffffff' },
    { name: 'Magenta Pulse', a: '#c026d3', b: '#ec4899', c: '#8b5cf6', fg: '#ffffff' },
    { name: 'Teal Horizon', a: '#0d9488', b: '#2dd4bf', c: '#0284c7', fg: '#001a1a' },
    { name: 'Crimson Glow', a: '#be123c', b: '#fb7185', c: '#fde047', fg: '#ffffff' },
    { name: 'Deep Nebula', a: '#4338ca', b: '#7c3aed', c: '#06b6d4', fg: '#ffffff' },
    { name: 'Peach Bloom', a: '#ea580c', b: '#fdba74', c: '#f472b6', fg: '#1a0b05' },
    { name: 'Jade Frost', a: '#047857', b: '#6ee7b7', c: '#38bdf8', fg: '#001a14' },
    { name: 'Solar Flare', a: '#e11d48', b: '#f97316', c: '#facc15', fg: '#ffffff' },
    { name: 'Violet Mist', a: '#7c3aed', b: '#c4b5fd', c: '#38bdf8', fg: '#0f0728' },
    { name: 'Titanium Steel', a: '#3f3f46', b: '#a1a1aa', c: '#f4f4f5', fg: '#ffffff' },
    { name: 'Forest Luxe', a: '#14532d', b: '#22c55e', c: '#fde047', fg: '#ffffff' },
    { name: 'Candy Pop', a: '#ec4899', b: '#fb923c', c: '#fde047', fg: '#111111' },
    { name: 'Sky Aurora', a: '#0ea5e9', b: '#a855f7', c: '#22c55e', fg: '#ffffff' },
    { name: 'Noel Classic', a: '#b91c1c', b: '#fde047', c: '#15803d', fg: '#ffffff' }
  ];

  const PACKS = [
    {
      id: 'noel',
      name: 'Bộ Noel — Giáng sinh 2026',
      badge: 'Sự kiện',
      badgeColor: '#dc2626',
      swatch: 'linear-gradient(90deg, #dc2626, #fde047, #16a34a)',
      desc: 'Đầy đủ nút kính đỏ, bokeh lễ hội, khung viền hào quang, neon sign, coupon vé, banner khuyến mãi và chữ vàng kim.'
    },
    {
      id: 'buttons',
      name: 'Bộ Nút bấm Sáng tạo',
      badge: 'Buttons',
      badgeColor: '#4f46e5',
      swatch: 'linear-gradient(90deg, #6366f1, #a855f7, #ec4899)',
      desc: 'Nút Gradient Glow, Neon Outline, 3D Tactile, Kính mờ, Viên thuốc, Đôi viền và Nút phát sáng theo 25 bảng màu.'
    },
    {
      id: 'effects',
      name: 'Bộ Hiệu ứng CSS',
      badge: 'Effects',
      badgeColor: '#0891b2',
      swatch: 'linear-gradient(90deg, #22d3ee, #6366f1, #ec4899)',
      desc: 'Viền gradient xoay, khung aurora mờ, thẻ spotlight, thẻ bóng đổ nổi, kính mờ backdrop và viền ánh sáng.'
    },
    {
      id: 'typography',
      name: 'Bộ Chữ & Tiêu đề',
      badge: 'Typography',
      badgeColor: '#db2777',
      swatch: 'linear-gradient(90deg, #f472b6, #fde047)',
      desc: 'Chữ chuyển sắc, đèn neon phát sáng, chữ vàng kim, tiêu đề có gạch nhấn và nhãn hero banner.'
    },
    {
      id: 'cards',
      name: 'Bộ Thẻ Giao diện & KPI',
      badge: 'Cards',
      badgeColor: '#7c3aed',
      swatch: 'linear-gradient(90deg, #8b5cf6, #38bdf8)',
      desc: 'Thẻ số liệu KPI, thẻ gói giá nổi bật, trích dẫn glassmorphism và thẻ giới thiệu tính năng gọn gàng.'
    },
    {
      id: 'loaders',
      name: 'Bộ Tải trang & Tiến trình',
      badge: 'Loaders',
      badgeColor: '#059669',
      swatch: 'linear-gradient(90deg, #10b981, #22d3ee)',
      desc: 'Vòng xoay kép, 3 chấm nhịp sóng, thanh tiến trình sọc chéo, thanh gradient phát sáng và skeleton.'
    },
    {
      id: 'badges',
      name: 'Bộ Nhãn & Thông báo',
      badge: 'Badges',
      badgeColor: '#d97706',
      swatch: 'linear-gradient(90deg, #f59e0b, #ef4444)',
      desc: 'Nhãn LIVE nhấp nháy, huy hiệu viền sáng, thông báo Toast viền màu và chip trạng thái chuyên nghiệp.'
    },
    {
      id: 'backgrounds',
      name: 'Bộ Nền Web & Mesh',
      badge: 'Backgrounds',
      badgeColor: '#2563eb',
      swatch: 'linear-gradient(90deg, #2563eb, #06b6d4, #a855f7)',
      desc: 'Nền chấm lưới dot matrix, lưới blueprint, sọc ánh sáng chéo, cực quang aurora và mesh gradient.'
    },
    {
      id: 'inputs',
      name: 'Bộ Ô nhập & Thanh công cụ',
      badge: 'Inputs',
      badgeColor: '#0d9488',
      swatch: 'linear-gradient(90deg, #14b8a6, #6366f1)',
      desc: 'Ô tìm kiếm kính mờ, input viền sáng, thanh command bar và công tắc trạng thái hiện đại.'
    },
    {
      id: 'banners',
      name: 'Bộ Banner & Coupon',
      badge: 'Banners',
      badgeColor: '#e11d48',
      swatch: 'linear-gradient(90deg, #e11d48, #f97316, #facc15)',
      desc: 'Dải thông báo đầu trang, vé mã giảm giá nét đứt, banner khuyến mãi ngang và khối CTA thu hút.'
    }
  ];

  function hexA(hex, alpha) {
    const clean = (hex || '#6366f1').replace('#', '');
    const n = parseInt(clean, 16) || 0;
    return `rgba(${(n >> 16) & 255}, ${(n >> 8) & 255}, ${n & 255}, ${alpha})`;
  }

  function makeItems() {
    const items = [];
    let seq = 1;
    const push = (category, catLabel, name, desc, previewHtml, html, css) => {
      items.push({ id: `gl-gen-${category}-${seq++}`, category, catLabel, name, desc, previewHtml, html, css });
    };

    // --- 1. BUTTONS (125 mẫu: 5 kiểu × 25 màu) ---
    PALETTES.forEach(p => {
      const g = `linear-gradient(135deg, ${p.a}, ${p.b})`;
      push('buttons', 'Buttons', `Nút Gradient Glow — ${p.name}`, 'Nút chuyển sắc tỏa bóng dịu, hợp làm CTA chính.',
        `<button type="button" style="padding:10px 22px;border:none;border-radius:12px;background:${g};color:#fff;font-weight:800;font-size:12.5px;box-shadow:0 8px 22px ${hexA(p.a, 0.5)};cursor:pointer;">Bắt đầu ngay</button>`,
        `<button type="button" class="btn-glow">Bắt đầu ngay</button>`,
        `.btn-glow {\n  padding: 11px 24px;\n  border: none;\n  border-radius: 12px;\n  background: ${g};\n  color: #fff;\n  font-weight: 800;\n  cursor: pointer;\n  box-shadow: 0 8px 22px ${hexA(p.a, 0.5)};\n  transition: transform .2s, box-shadow .2s;\n}\n.btn-glow:hover { transform: translateY(-2px); box-shadow: 0 12px 28px ${hexA(p.b, 0.65)}; }`
      );
      push('buttons', 'Buttons', `Nút Viền Neon — ${p.name}`, 'Viền phát sáng sắc nét, nổi bật trên nền tối.',
        `<button type="button" style="padding:9px 22px;border-radius:10px;border:2px solid ${p.b};background:transparent;color:${p.b};font-weight:800;font-size:12.5px;box-shadow:0 0 14px ${hexA(p.b, 0.35)};cursor:pointer;">KHÁM PHÁ</button>`,
        `<button type="button" class="btn-neon">KHÁM PHÁ</button>`,
        `.btn-neon {\n  padding: 10px 24px;\n  border-radius: 10px;\n  border: 2px solid ${p.b};\n  background: transparent;\n  color: ${p.b};\n  font-weight: 800;\n  cursor: pointer;\n  box-shadow: 0 0 14px ${hexA(p.b, 0.35)};\n  transition: all .2s;\n}\n.btn-neon:hover { background: ${p.b}; color: ${p.fg}; box-shadow: 0 0 22px ${hexA(p.b, 0.7)}; }`
      );
      push('buttons', 'Buttons', `Nút 3D Nhấn lún — ${p.name}`, 'Phím nổi chắc tay với cạnh đáy cứng.',
        `<button type="button" style="padding:9px 22px;border:none;border-radius:11px;background:${p.a};color:#fff;font-weight:800;font-size:12.5px;box-shadow:0 5px 0 ${hexA(p.a, 0.45)};cursor:pointer;">Xác nhận</button>`,
        `<button type="button" class="btn-3d">Xác nhận</button>`,
        `.btn-3d {\n  padding: 10px 24px;\n  border: none;\n  border-radius: 11px;\n  background: ${p.a};\n  color: #fff;\n  font-weight: 800;\n  box-shadow: 0 5px 0 ${hexA(p.a, 0.45)};\n  cursor: pointer;\n  transition: transform .1s, box-shadow .1s;\n}\n.btn-3d:active { transform: translateY(4px); box-shadow: 0 1px 0 ${hexA(p.a, 0.45)}; }`
      );
      push('buttons', 'Buttons', `Nút Kính mờ Pill — ${p.name}`, 'Bo tròn viên thuốc, nền trong suốt nhuộm màu nhẹ.',
        `<button type="button" style="padding:9px 22px;border-radius:9999px;border:1px solid ${hexA(p.b, 0.55)};background:${hexA(p.a, 0.18)};color:${p.b};font-weight:800;font-size:12.5px;backdrop-filter:blur(8px);cursor:pointer;">Xem chi tiết &rarr;</button>`,
        `<button type="button" class="btn-glass-pill">Xem chi tiết &rarr;</button>`,
        `.btn-glass-pill {\n  padding: 10px 24px;\n  border-radius: 9999px;\n  border: 1px solid ${hexA(p.b, 0.55)};\n  background: ${hexA(p.a, 0.18)};\n  color: ${p.b};\n  font-weight: 800;\n  backdrop-filter: blur(8px);\n  cursor: pointer;\n}`
      );
      push('buttons', 'Buttons', `Nút Kép Viền Sáng — ${p.name}`, 'Hai lớp viền tương phản kiểu giao diện công nghệ.',
        `<button type="button" style="padding:9px 20px;border-radius:10px;border:1px solid ${p.b};outline:2px solid ${hexA(p.a, 0.35)};outline-offset:3px;background:#0d0d0d;color:#fff;font-weight:800;font-size:12px;cursor:pointer;">Dùng thử ngay</button>`,
        `<button type="button" class="btn-double">Dùng thử ngay</button>`,
        `.btn-double {\n  padding: 10px 22px;\n  border-radius: 10px;\n  border: 1px solid ${p.b};\n  outline: 2px solid ${hexA(p.a, 0.35)};\n  outline-offset: 3px;\n  background: #0d0d0d;\n  color: #fff;\n  font-weight: 800;\n  cursor: pointer;\n}`
      );
    });

    // --- 2. EFFECTS (125 mẫu: 5 kiểu × 25 màu) ---
    PALETTES.forEach(p => {
      push('effects', 'Effects', `Viền Gradient — ${p.name}`, 'Khung viền chuyển sắc nổi bật trên nền tối.',
        `<div style="padding:2px;border-radius:14px;background:linear-gradient(135deg,${p.a},${p.b},${p.c});"><div style="padding:14px 20px;border-radius:12px;background:#0a0a0a;color:#fff;font-size:12px;font-weight:800;">Glow Frame</div></div>`,
        `<div class="glow-frame"><div class="glow-inner">Nội dung nổi bật</div></div>`,
        `.glow-frame { padding: 2px; border-radius: 14px; background: linear-gradient(135deg, ${p.a}, ${p.b}, ${p.c}); }\n.glow-inner { padding: 16px 24px; border-radius: 12px; background: #0a0a0a; color: #fff; font-weight: 800; }`
      );
      push('effects', 'Effects', `Hộp Spotlight Góc — ${p.name}`, 'Quầng sáng tỏa nhẹ từ góc trên trái thẻ.',
        `<div style="width:196px;padding:14px 16px;border-radius:14px;border:1px solid ${hexA(p.b, 0.4)};background:radial-gradient(circle at 0% 0%, ${hexA(p.a, 0.42)}, #0d0d0d 65%);color:#fff;font-size:11.5px;"><strong>Spotlight Card</strong><div style="opacity:.72;margin-top:3px;">${p.name}</div></div>`,
        `<div class="spotlight-card"><strong>Spotlight Card</strong><p>Hiệu ứng ánh sáng góc</p></div>`,
        `.spotlight-card {\n  padding: 18px;\n  border-radius: 14px;\n  border: 1px solid ${hexA(p.b, 0.4)};\n  background: radial-gradient(circle at 0% 0%, ${hexA(p.a, 0.42)}, #0d0d0d 65%);\n  color: #fff;\n}`
      );
      push('effects', 'Effects', `Viền Trái Phát sáng — ${p.name}`, 'Đường nhấn màu phát sáng cạnh trái thẻ thông tin.',
        `<div style="width:196px;padding:12px 14px;border-radius:10px;background:#111;border:1px solid #262626;border-left:4px solid ${p.b};box-shadow:-4px 0 16px ${hexA(p.b, 0.25)};color:#fff;font-size:11.5px;font-weight:700;">Accent Beam • ${p.name}</div>`,
        `<div class="accent-beam">Nội dung nổi bật</div>`,
        `.accent-beam {\n  padding: 14px 18px;\n  border-radius: 10px;\n  background: #111;\n  border: 1px solid #262626;\n  border-left: 4px solid ${p.b};\n  box-shadow: -4px 0 16px ${hexA(p.b, 0.25)};\n  color: #fff;\n}`
      );
      push('effects', 'Effects', `Thẻ Kính Sương — ${p.name}`, 'Kính mờ pha sắc nhẹ tạo chiều sâu hiện đại.',
        `<div style="width:190px;padding:14px;border-radius:14px;background:linear-gradient(135deg,${hexA(p.a, 0.28)},${hexA(p.c, 0.14)});border:1px solid ${hexA(p.b, 0.45)};backdrop-filter:blur(10px);color:#fff;font-size:11.5px;"><strong>Frosted Tint</strong><div style="opacity:.8;margin-top:2px;">Glass UI</div></div>`,
        `<div class="frosted-tint"><strong>Frosted Tint</strong><p>Glassmorphism</p></div>`,
        `.frosted-tint {\n  padding: 16px;\n  border-radius: 14px;\n  background: linear-gradient(135deg, ${hexA(p.a, 0.28)}, ${hexA(p.c, 0.14)});\n  border: 1px solid ${hexA(p.b, 0.45)};\n  backdrop-filter: blur(10px);\n  color: #fff;\n}`
      );
      push('effects', 'Effects', `Khung Bóng Màu Mềm — ${p.name}`, 'Hiệu ứng lơ lửng bằng bóng lan sắc dịu.',
        `<div style="padding:13px 22px;border-radius:14px;background:#121212;border:1px solid ${hexA(p.a, 0.35)};box-shadow:0 12px 30px ${hexA(p.a, 0.48)};color:#fff;font-size:12px;font-weight:800;">Soft Shadow</div>`,
        `<div class="soft-shadow-box">Soft Shadow</div>`,
        `.soft-shadow-box {\n  padding: 16px 24px;\n  border-radius: 14px;\n  background: #121212;\n  border: 1px solid ${hexA(p.a, 0.35)};\n  box-shadow: 0 12px 30px ${hexA(p.a, 0.48)};\n  color: #fff;\n}`
      );
    });

    // --- 3. TYPOGRAPHY (100 mẫu: 4 kiểu × 25 màu) ---
    PALETTES.forEach(p => {
      push('typography', 'Typography', `Chữ Gradient — ${p.name}`, 'Tiêu đề chuyển sắc đậm nét cho hero banner.',
        `<div style="font-size:19px;font-weight:900;background:linear-gradient(90deg,${p.a},${p.b},${p.c});-webkit-background-clip:text;background-clip:text;color:transparent;">ONEHUB 2026</div>`,
        `<h2 class="grad-title">ONEHUB 2026</h2>`,
        `.grad-title {\n  font-size: 32px; font-weight: 900;\n  background: linear-gradient(90deg, ${p.a}, ${p.b}, ${p.c});\n  -webkit-background-clip: text; background-clip: text;\n  color: transparent;\n}`
      );
      push('typography', 'Typography', `Chữ Neon Tỏa sáng — ${p.name}`, 'Chữ phát sáng kiểu biển hiệu neon hiện đại.',
        `<div style="font-size:18px;font-weight:900;letter-spacing:.1em;color:#fff;text-shadow:0 0 8px ${p.b},0 0 22px ${p.a};">DESIGN</div>`,
        `<h2 class="neon-text">DESIGN</h2>`,
        `.neon-text {\n  font-size: 32px; font-weight: 900; letter-spacing: .1em;\n  color: #fff;\n  text-shadow: 0 0 8px ${p.b}, 0 0 22px ${p.a};\n}`
      );
      push('typography', 'Typography', `Chữ Highlight Nền — ${p.name}`, 'Nhấn từ khóa quan trọng bằng dải nền chuyển sắc.',
        `<div style="font-size:15px;font-weight:800;color:#fff;">Tạo web <span style="padding:2px 8px;border-radius:6px;background:linear-gradient(90deg,${p.a},${p.b});color:${p.fg};">siêu nhanh</span></div>`,
        `<h3 class="hl-head">Tạo web <span>siêu nhanh</span></h3>`,
        `.hl-head span {\n  padding: 2px 8px; border-radius: 6px;\n  background: linear-gradient(90deg, ${p.a}, ${p.b});\n  color: ${p.fg};\n}`
      );
      push('typography', 'Typography', `Tiêu đề Gạch chân — ${p.name}`, 'Gạch nhấn mảnh sắc sảo dưới dòng tiêu đề.',
        `<div style="font-size:16px;font-weight:900;color:#fff;padding-bottom:5px;border-bottom:3px solid ${p.b};letter-spacing:.04em;">${p.name}</div>`,
        `<h3 class="under-head">${p.name}</h3>`,
        `.under-head {\n  display: inline-block; font-weight: 900;\n  padding-bottom: 6px;\n  border-bottom: 3px solid ${p.b};\n}`
      );
    });

    // --- 4. CARDS & KPI (100 mẫu: 4 kiểu × 25 màu) ---
    PALETTES.forEach(p => {
      push('cards', 'Cards', `Thẻ KPI Gradient — ${p.name}`, 'Hiển thị chỉ số nổi bật kèm vạch nhấn trên cùng.',
        `<div style="width:190px;padding:12px 14px;border-radius:12px;background:#111;border:1px solid #262626;border-top:3px solid ${p.b};color:#fff;"><div style="font-size:10px;opacity:.65;">Người dùng mới</div><div style="font-size:20px;font-weight:900;color:${p.b};">24.8K</div><div style="font-size:10px;color:#10b981;">&#9650; +14.2%</div></div>`,
        `<div class="kpi-top"><small>Người dùng mới</small><strong>24.8K</strong><span>&#9650; +14.2%</span></div>`,
        `.kpi-top { width: 220px; padding: 16px; border-radius: 12px; background: #111; border: 1px solid #262626; border-top: 3px solid ${p.b}; color: #fff; }\n.kpi-top strong { display: block; font-size: 24px; color: ${p.b}; }`
      );
      push('cards', 'Cards', `Thẻ Gói Giá — ${p.name}`, 'Khối giá dịch vụ tối giản tương phản rõ.',
        `<div style="width:186px;padding:12px 14px;border-radius:12px;background:linear-gradient(160deg,${hexA(p.a, 0.2)},#0d0d0d);border:1px solid ${hexA(p.b, 0.4)};color:#fff;"><div style="font-size:9px;font-weight:800;color:${p.b};text-transform:uppercase;">PRO PLAN</div><div style="font-size:18px;font-weight:900;">149.000đ</div><div style="font-size:9.5px;opacity:.72;">Mỗi tháng • Full tính năng</div></div>`,
        `<div class="price-card"><span class="tag">PRO PLAN</span><h3>149.000đ</h3><p>Mỗi tháng • Full tính năng</p></div>`,
        `.price-card { width: 220px; padding: 18px; border-radius: 14px; background: linear-gradient(160deg, ${hexA(p.a, 0.2)}, #0d0d0d); border: 1px solid ${hexA(p.b, 0.4)}; color: #fff; }\n.price-card .tag { font-size: 10px; font-weight: 800; color: ${p.b}; }`
      );
      push('cards', 'Cards', `Thẻ Trích dẫn — ${p.name}`, 'Khung đánh giá/testimonial gọn và sang trọng.',
        `<div style="width:205px;padding:12px 14px;border-radius:12px;background:#111;border:1px solid #2a2a2a;color:#fff;font-size:10.5px;"><span style="color:${p.b};font-size:16px;font-weight:900;line-height:0;">“</span> Thiết kế gọn, đẹp và tải cực nhanh!</div>`,
        `<blockquote class="quote-card">Thiết kế gọn, đẹp và tải cực nhanh!</blockquote>`,
        `.quote-card { padding: 16px 20px; border-radius: 12px; background: #111; border: 1px solid #2a2a2a; border-left: 3px solid ${p.b}; color: #fff; }`
      );
      push('cards', 'Cards', `Thẻ Tính năng Mini — ${p.name}`, 'Ô biểu tượng vuông màu kèm tiêu đề ngắn.',
        `<div style="width:202px;display:flex;align-items:center;gap:10px;padding:10px 12px;border-radius:12px;background:#111;border:1px solid #262626;color:#fff;"><span style="width:32px;height:32px;border-radius:9px;background:linear-gradient(135deg,${p.a},${p.b});display:flex;align-items:center;justify-content:center;font-weight:900;font-size:13px;">&#9889;</span><div style="font-size:11px;"><strong>Tốc độ cao</strong><div style="opacity:.65;font-size:9.5px;">Không cần backend</div></div></div>`,
        `<div class="feat-mini"><span class="ico">&#9889;</span><div><strong>Tốc độ cao</strong><small>Không cần backend</small></div></div>`,
        `.feat-mini { display: flex; align-items: center; gap: 12px; padding: 12px 14px; border-radius: 12px; background: #111; border: 1px solid #262626; color: #fff; }\n.feat-mini .ico { width: 34px; height: 34px; border-radius: 10px; background: linear-gradient(135deg, ${p.a}, ${p.b}); display: flex; align-items: center; justify-content: center; }`
      );
    });

    // --- 5. LOADERS & PROGRESS (100 mẫu: 4 kiểu × 25 màu) ---
    PALETTES.forEach(p => {
      push('loaders', 'Loaders', `Vòng Xoay Kép — ${p.name}`, 'Spinner đối xứng 2 màu bằng CSS thuần.',
        `<div class="gl-loader-dual" style="border-top-color:${p.a};border-bottom-color:${p.b};"></div>`,
        `<div class="spinner-dual"></div>`,
        `.spinner-dual { width: 42px; height: 42px; border-radius: 50%; border: 4px solid transparent; border-top-color: ${p.a}; border-bottom-color: ${p.b}; animation: spin .9s linear infinite; }\n@keyframes spin { to { transform: rotate(360deg); } }`
      );
      push('loaders', 'Loaders', `Ba Chấm Nhảy — ${p.name}`, 'Hiệu ứng đang phản hồi cực hợp khung chat.',
        `<div class="gl-loader-dots"><span style="background:${p.a}"></span><span style="background:${p.b}"></span><span style="background:${p.c}"></span></div>`,
        `<div class="dots"><span></span><span></span><span></span></div>`,
        `.dots { display: inline-flex; gap: 8px; }\n.dots span { width: 10px; height: 10px; border-radius: 50%; background: ${p.b}; animation: b 1.1s infinite ease-in-out; }\n.dots span:nth-child(1){background:${p.a};}\n.dots span:nth-child(3){background:${p.c};animation-delay:.3s;}\n@keyframes b { 0%,80%,100%{transform:scale(.55);opacity:.5} 40%{transform:scale(1.1);opacity:1} }`
      );
      push('loaders', 'Loaders', `Thanh Tiến trình Glow — ${p.name}`, 'Thanh % chuyển sắc phát sáng đẹp mắt.',
        `<div style="width:196px;height:10px;border-radius:9999px;background:#1f1f1f;overflow:hidden;"><div style="width:74%;height:100%;border-radius:9999px;background:linear-gradient(90deg,${p.a},${p.b});box-shadow:0 0 12px ${p.b};"></div></div>`,
        `<div class="bar"><div class="fill" style="width:74%"></div></div>`,
        `.bar { width: 240px; height: 10px; border-radius: 9999px; background: #1f1f1f; overflow: hidden; }\n.fill { height: 100%; border-radius: 9999px; background: linear-gradient(90deg, ${p.a}, ${p.b}); box-shadow: 0 0 12px ${p.b}; }`
      );
      push('loaders', 'Loaders', `Sóng Thanh Nhạc — ${p.name}`, 'Cụm 4 cột equalizer nhấp nhô mượt mà.',
        `<div style="display:flex;align-items:flex-end;gap:5px;height:30px;"><span style="width:6px;height:14px;border-radius:3px;background:${p.a};"></span><span style="width:6px;height:28px;border-radius:3px;background:${p.b};"></span><span style="width:6px;height:20px;border-radius:3px;background:${p.c};"></span><span style="width:6px;height:24px;border-radius:3px;background:${p.b};"></span></div>`,
        `<div class="eq"><i></i><i></i><i></i><i></i></div>`,
        `.eq { display: flex; align-items: flex-end; gap: 5px; height: 32px; }\n.eq i { width: 6px; height: 100%; border-radius: 3px; background: ${p.b}; animation: eq 1s ease-in-out infinite alternate; }\n.eq i:nth-child(2){animation-delay:.2s;background:${p.a};}\n.eq i:nth-child(3){animation-delay:.4s;background:${p.c};}\n@keyframes eq { from{height:25%} to{height:100%} }`
      );
    });

    // --- 6. BADGES & TOASTS (100 mẫu: 4 kiểu × 25 màu) ---
    PALETTES.forEach(p => {
      push('badges', 'Badges', `Nhãn Trạng thái Mờ — ${p.name}`, 'Pill badge trong suốt kèm chấm tròn màu.',
        `<span style="display:inline-flex;align-items:center;gap:6px;padding:5px 12px;border-radius:9999px;background:${hexA(p.a, 0.18)};border:1px solid ${hexA(p.b, 0.5)};color:${p.b};font-size:11.5px;font-weight:800;"><i style="width:7px;height:7px;border-radius:50%;background:${p.b};"></i>ACTIVE</span>`,
        `<span class="pill-badge"><i></i>ACTIVE</span>`,
        `.pill-badge { display: inline-flex; align-items: center; gap: 6px; padding: 5px 12px; border-radius: 9999px; background: ${hexA(p.a, 0.18)}; border: 1px solid ${hexA(p.b, 0.5)}; color: ${p.b}; font-size: 12px; font-weight: 800; }\n.pill-badge i { width: 7px; height: 7px; border-radius: 50%; background: ${p.b}; }`
      );
      push('badges', 'Badges', `Toast Thông báo — ${p.name}`, 'Hộp thông báo viền trái màu nổi bật.',
        `<div style="width:205px;padding:10px 12px;border-radius:10px;background:#121212;border:1px solid #2a2a2a;border-left:4px solid ${p.b};color:#fff;font-size:11px;font-weight:700;">Đã lưu thay đổi!</div>`,
        `<div class="toast-msg">Đã lưu thay đổi!</div>`,
        `.toast-msg { padding: 12px 16px; border-radius: 10px; background: #121212; border: 1px solid #2a2a2a; border-left: 4px solid ${p.b}; color: #fff; font-weight: 700; }`
      );
      push('badges', 'Badges', `Phím tắt Keycap — ${p.name}`, 'Kiểu nút bàn phím Ctrl+K gọn sắc.',
        `<span style="display:inline-flex;align-items:center;gap:4px;font-family:monospace;font-size:12px;font-weight:800;padding:4px 9px;border-radius:7px;background:#161616;border:1px solid ${hexA(p.b, 0.55)};border-bottom-width:3px;color:${p.b};">Ctrl + K</span>`,
        `<kbd class="keycap">Ctrl + K</kbd>`,
        `.keycap { font-family: monospace; font-weight: 800; padding: 4px 9px; border-radius: 7px; background: #161616; border: 1px solid ${hexA(p.b, 0.55)}; border-bottom-width: 3px; color: ${p.b}; }`
      );
      push('badges', 'Badges', `Huy hiệu Gradient — ${p.name}`, 'Nhãn dán HOT / NEW siêu nổi bật.',
        `<span style="padding:5px 13px;border-radius:9999px;background:linear-gradient(90deg,${p.a},${p.b});color:${p.fg};font-size:11px;font-weight:900;letter-spacing:.06em;box-shadow:0 4px 14px ${hexA(p.a, 0.45)};">NEW 2026</span>`,
        `<span class="hot-tag">NEW 2026</span>`,
        `.hot-tag { padding: 5px 13px; border-radius: 9999px; background: linear-gradient(90deg, ${p.a}, ${p.b}); color: ${p.fg}; font-size: 11px; font-weight: 900; letter-spacing: .06em; }`
      );
    });

    // --- 7. BACKGROUNDS (100 mẫu: 4 kiểu × 25 màu) ---
    PALETTES.forEach(p => {
      push('backgrounds', 'Backgrounds', `Aurora Mesh — ${p.name}`, 'Nền quầng sáng mờ nhiều lớp cho hero section.',
        `<div style="width:210px;height:96px;border-radius:12px;border:1px solid #262626;background:radial-gradient(circle at 18% 25%,${hexA(p.a, 0.55)},transparent 55%),radial-gradient(circle at 82% 75%,${hexA(p.b, 0.5)},transparent 55%),#050505;"></div>`,
        `<div class="bg-aurora"></div>`,
        `.bg-aurora {\n  min-height: 320px;\n  background:\n    radial-gradient(circle at 18% 25%, ${hexA(p.a, 0.55)}, transparent 55%),\n    radial-gradient(circle at 82% 75%, ${hexA(p.b, 0.5)}, transparent 55%),\n    #050505;\n}`
      );
      push('backgrounds', 'Backgrounds', `Dot Matrix — ${p.name}`, 'Nền chấm lưới tối giản đậm chất lập trình.',
        `<div style="width:210px;height:96px;border-radius:12px;border:1px solid #262626;background-color:#060606;background-image:radial-gradient(${hexA(p.b, 0.6)} 1.2px,transparent 1.2px);background-size:14px 14px;"></div>`,
        `<div class="bg-dots"></div>`,
        `.bg-dots {\n  min-height: 320px;\n  background-color: #060606;\n  background-image: radial-gradient(${hexA(p.b, 0.6)} 1.2px, transparent 1.2px);\n  background-size: 16px 16px;\n}`
      );
      push('backgrounds', 'Backgrounds', `Blueprint Grid — ${p.name}`, 'Lưới kẻ mảnh kỹ thuật rất hợp trang tài liệu.',
        `<div style="width:210px;height:96px;border-radius:12px;border:1px solid #262626;background-color:#050505;background-image:linear-gradient(${hexA(p.b, 0.2)} 1px,transparent 1px),linear-gradient(90deg,${hexA(p.b, 0.2)} 1px,transparent 1px);background-size:20px 20px;"></div>`,
        `<div class="bg-grid"></div>`,
        `.bg-grid {\n  min-height: 320px;\n  background-color: #050505;\n  background-image: linear-gradient(${hexA(p.b, 0.2)} 1px, transparent 1px), linear-gradient(90deg, ${hexA(p.b, 0.2)} 1px, transparent 1px);\n  background-size: 24px 24px;\n}`
      );
      push('backgrounds', 'Backgrounds', `Sọc Chéo Mờ — ${p.name}`, 'Vân sọc chéo tinh tế tạo nhịp điệu cho banner.',
        `<div style="width:210px;height:96px;border-radius:12px;border:1px solid #262626;background:repeating-linear-gradient(-45deg,#090909,#090909 10px,${hexA(p.a, 0.22)} 10px,${hexA(p.a, 0.22)} 12px);"></div>`,
        `<div class="bg-stripes"></div>`,
        `.bg-stripes {\n  min-height: 220px;\n  background: repeating-linear-gradient(-45deg, #090909, #090909 10px, ${hexA(p.a, 0.22)} 10px, ${hexA(p.a, 0.22)} 12px);\n}`
      );
    });

    // --- 8. INPUTS & TOOLBARS (100 mẫu: 4 kiểu × 25 màu) ---
    PALETTES.forEach(p => {
      push('inputs', 'Inputs', `Ô Nhập Viền Sáng — ${p.name}`, 'Input bo góc gọn với hiệu ứng sáng viền.',
        `<input type="text" placeholder="Nhập email..." style="width:196px;padding:8px 12px;border-radius:10px;border:1.5px solid ${p.b};background:#0e0e0e;color:#fff;font-size:11.5px;box-shadow:0 0 12px ${hexA(p.b, 0.28)};outline:none;" />`,
        `<input class="glow-input" type="text" placeholder="Nhập email..." />`,
        `.glow-input { padding: 10px 14px; border-radius: 10px; border: 1.5px solid ${p.b}; background: #0e0e0e; color: #fff; outline: none; }\n.glow-input:focus { box-shadow: 0 0 14px ${hexA(p.b, 0.45)}; }`
      );
      push('inputs', 'Inputs', `Thanh Tìm kiếm Pill — ${p.name}`, 'Search bar kèm nút bấm cùng tông màu.',
        `<div style="display:flex;align-items:center;width:212px;padding:3px 3px 3px 12px;border-radius:9999px;background:#111;border:1px solid #303030;"><input type="text" placeholder="Gõ tìm thử..." style="flex:1;min-width:0;background:transparent;border:none;color:#fff;font-size:10.5px;outline:none;" /><button type="button" style="padding:5px 11px;border-radius:9999px;border:none;background:${p.a};color:#fff;font-size:10px;font-weight:800;cursor:pointer;">Tìm</button></div>`,
        `<form class="pill-search"><input placeholder="Tìm nhanh..."/><button>Tìm</button></form>`,
        `.pill-search { display: flex; padding: 4px 4px 4px 14px; border-radius: 9999px; background: #111; border: 1px solid #303030; }\n.pill-search input { flex: 1; background: transparent; border: none; color: #fff; outline: none; }\n.pill-search button { padding: 6px 14px; border-radius: 9999px; border: none; background: ${p.a}; color: #fff; font-weight: 800; }`
      );
      push('inputs', 'Inputs', `Công tắc Toggle Bật — ${p.name}`, 'Nút gạt bật/tắt gọn đẹp không cần thư viện.',
        `<div data-gl-toggle="1" role="switch" aria-checked="true" title="Bấm để bật / tắt thử" style="width:48px;height:26px;border-radius:9999px;background:${p.a};padding:3px;display:flex;justify-content:flex-end;box-shadow:0 0 12px ${hexA(p.a, 0.5)};"><span style="width:20px;height:20px;border-radius:50%;background:#fff;transition:transform .2s;"></span></div>`,
        `<div class="toggle on"><span></span></div>`,
        `.toggle { width: 48px; height: 26px; border-radius: 9999px; background: #333; padding: 3px; cursor: pointer; }\n.toggle.on { background: ${p.a}; box-shadow: 0 0 12px ${hexA(p.a, 0.5)}; }\n.toggle span { display: block; width: 20px; height: 20px; border-radius: 50%; background: #fff; }`
      );
      push('inputs', 'Inputs', `Thanh Lệnh Ctrl+K — ${p.name}`, 'Thanh command palette kiểu ứng dụng SaaS.',
        `<div style="width:210px;display:flex;align-items:center;justify-content:space-between;padding:8px 11px;border-radius:10px;background:#0f0f0f;border:1px solid ${hexA(p.b, 0.35)};color:#a3a3a3;font-size:10.5px;"><span>Chuyển nhanh...</span><span style="padding:2px 6px;border-radius:5px;background:#1f1f1f;color:${p.b};font-family:monospace;font-weight:800;">⌘K</span></div>`,
        `<button class="cmd-bar"><span>Chuyển nhanh...</span><kbd>⌘K</kbd></button>`,
        `.cmd-bar { display: flex; align-items: center; justify-content: space-between; width: 240px; padding: 9px 12px; border-radius: 10px; background: #0f0f0f; border: 1px solid ${hexA(p.b, 0.35)}; color: #a3a3a3; }\n.cmd-bar kbd { padding: 2px 6px; border-radius: 5px; background: #1f1f1f; color: ${p.b}; font-weight: 800; }`
      );
    });

    // --- 9. BANNERS & COUPONS (75 mẫu: 3 kiểu × 25 màu) ---
    PALETTES.forEach(p => {
      push('banners', 'Banners', `Dải Thông báo — ${p.name}`, 'Thanh announcement đặt trên đỉnh website.',
        `<div style="width:218px;padding:8px 10px;border-radius:9999px;background:linear-gradient(90deg,${p.a},${p.b});color:${p.fg};font-size:10.5px;font-weight:800;text-align:center;">Phiên bản 2.0 đã ra mắt &rarr;</div>`,
        `<div class="announce-bar">Phiên bản 2.0 đã ra mắt &rarr;</div>`,
        `.announce-bar { padding: 9px 16px; border-radius: 9999px; background: linear-gradient(90deg, ${p.a}, ${p.b}); color: ${p.fg}; font-weight: 800; text-align: center; }`
      );
      push('banners', 'Banners', `Vé Mã giảm giá — ${p.name}`, 'Thẻ coupon nét đứt chia 2 khoang rõ ràng.',
        `<div style="display:inline-flex;border-radius:10px;overflow:hidden;border:1.5px dashed ${p.b};background:#111;color:#fff;"><span style="padding:8px 10px;background:${p.a};font-size:10.5px;font-weight:900;">-30%</span><span style="padding:8px 11px;font-family:monospace;font-size:11px;font-weight:800;color:${p.b};">SAVE30</span></div>`,
        `<div class="coupon"><b>-30%</b><code>SAVE30</code></div>`,
        `.coupon { display: inline-flex; border-radius: 10px; overflow: hidden; border: 1.5px dashed ${p.b}; background: #111; }\n.coupon b { padding: 9px 12px; background: ${p.a}; color: #fff; }\n.coupon code { padding: 9px 14px; color: ${p.b}; font-weight: 800; }`
      );
      push('banners', 'Banners', `Banner Ngang Mini — ${p.name}`, 'Khối banner ngang có nút hành động nhỏ.',
        `<div style="width:218px;display:flex;align-items:center;justify-content:space-between;padding:10px 12px;border-radius:12px;background:#111;border:1px solid ${hexA(p.b, 0.45)};color:#fff;"><div style="font-size:10.5px;"><strong style="color:${p.b};">Ưu đãi hôm nay</strong><div style="opacity:.7;font-size:9px;">Nhấn xem chi tiết</div></div><span style="padding:5px 9px;border-radius:7px;background:${p.b};color:${p.fg};font-size:9.5px;font-weight:900;">Mở</span></div>`,
        `<div class="promo-strip"><div><strong>Ưu đãi hôm nay</strong><small>Nhấn xem chi tiết</small></div><button>Mở</button></div>`,
        `.promo-strip { display: flex; align-items: center; justify-content: space-between; padding: 12px 16px; border-radius: 12px; background: #111; border: 1px solid ${hexA(p.b, 0.45)}; color: #fff; }\n.promo-strip button { padding: 6px 12px; border-radius: 8px; border: none; background: ${p.b}; color: ${p.fg}; font-weight: 900; }`
      );
    });

    // --- 10. NOEL BỔ SUNG (75 mẫu UI/CSS lễ hội đẹp, 0 vector thô) ---
    const NOEL_THEMES = [
      { n: 'Ruby Gold', a: '#991b1b', b: '#fde047', c: '#dc2626' },
      { n: 'Pine Emerald', a: '#14532d', b: '#fde047', c: '#22c55e' },
      { n: 'Winter Ice', a: '#0369a1', b: '#bae6fd', c: '#38bdf8' },
      { n: 'Velvet Rose', a: '#9f1239', b: '#fecdd3', c: '#fb7185' },
      { n: 'Champagne Noir', a: '#1f1f1f', b: '#fde047', c: '#f59e0b' },
      { n: 'Peppermint', a: '#b91c1c', b: '#ffffff', c: '#ef4444' },
      { n: 'Midnight Snow', a: '#0b192c', b: '#7dd3fc', c: '#38bdf8' },
      { n: 'Cranberry', a: '#881337', b: '#fde047', c: '#e11d48' },
      { n: 'Evergreen', a: '#064e3b', b: '#a7f3d0', c: '#10b981' },
      { n: 'Starlight', a: '#1e1b4b', b: '#fef08a', c: '#818cf8' },
      { n: 'Frost Silver', a: '#262626', b: '#e5e5e5', c: '#94a3b8' },
      { n: 'Gingerbread', a: '#78350f', b: '#fcd34d', c: '#d97706' },
      { n: 'Holly Berry', a: '#7f1d1d', b: '#22c55e', c: '#ef4444' },
      { n: 'Nordic Pine', a: '#134e4a', b: '#fef9c3', c: '#14b8a6' },
      { n: 'Crimson Gold', a: '#be123c', b: '#facc15', c: '#fb7185' }
    ];
    NOEL_THEMES.forEach(t => {
      push('noel', 'Noel', `Nút Lễ hội — ${t.n}`, 'Nút sự kiện Giáng sinh viền ánh kim sang trọng.',
        `<button type="button" style="padding:10px 22px;border-radius:12px;border:1.5px solid ${t.b};background:linear-gradient(135deg,${t.a},${t.c});color:#fff;font-weight:800;font-size:12px;box-shadow:0 8px 20px ${hexA(t.c, 0.42)};cursor:pointer;">Noel 2026</button>`,
        `<button class="noel-btn">Noel 2026</button>`,
        `.noel-btn { padding: 11px 24px; border-radius: 12px; border: 1.5px solid ${t.b}; background: linear-gradient(135deg, ${t.a}, ${t.c}); color: #fff; font-weight: 800; box-shadow: 0 8px 20px ${hexA(t.c, 0.42)}; cursor: pointer; }`
      );
      push('noel', 'Noel', `Khung Thiệp — ${t.n}`, 'Thẻ lời chúc 2 viền thanh lịch hợp đặt lên nền tối.',
        `<div style="padding:4px;border-radius:12px;border:1px solid ${hexA(t.b, 0.6)};background:${t.a};"><div style="padding:10px 18px;border-radius:8px;border:1px solid ${hexA(t.b, 0.3)};text-align:center;color:${t.b};font-size:11.5px;font-weight:800;letter-spacing:.08em;">MERRY CHRISTMAS</div></div>`,
        `<div class="noel-frame"><div>MERRY CHRISTMAS</div></div>`,
        `.noel-frame { display: inline-block; padding: 5px; border-radius: 12px; border: 1px solid ${hexA(t.b, 0.6)}; background: ${t.a}; }\n.noel-frame div { padding: 12px 22px; border-radius: 8px; border: 1px solid ${hexA(t.b, 0.3)}; color: ${t.b}; font-weight: 800; letter-spacing: .08em; }`
      );
      push('noel', 'Noel', `Banner Noel — ${t.n}`, 'Dải sự kiện mùa lễ gọn đẹp, nổi bật mã ưu đãi.',
        `<div style="width:218px;padding:10px 12px;border-radius:12px;background:linear-gradient(90deg,${t.a},${t.c});border:1px solid ${hexA(t.b, 0.65)};color:#fff;display:flex;align-items:center;justify-content:space-between;"><strong style="font-size:11px;color:${t.b};">NOEL 2026</strong><span style="padding:3px 8px;border-radius:9999px;background:${t.b};color:#111;font-size:9.5px;font-weight:900;">XEM NGAY</span></div>`,
        `<div class="noel-banner"><strong>NOEL 2026</strong><span>XEM NGAY</span></div>`,
        `.noel-banner { display: flex; align-items: center; justify-content: space-between; padding: 12px 16px; border-radius: 12px; background: linear-gradient(90deg, ${t.a}, ${t.c}); border: 1px solid ${hexA(t.b, 0.65)}; }\n.noel-banner strong { color: ${t.b}; }\n.noel-banner span { padding: 4px 10px; border-radius: 9999px; background: ${t.b}; color: #111; font-weight: 900; font-size: 11px; }`
      );
      push('noel', 'Noel', `Coupon Mùa Lễ — ${t.n}`, 'Vé giảm giá nét đứt mang sắc màu lễ hội.',
        `<div style="display:inline-flex;border-radius:10px;overflow:hidden;border:1.5px dashed ${t.b};background:#0d0d0d;"><span style="padding:8px 10px;background:${t.a};color:#fff;font-size:10.5px;font-weight:900;">GIFT</span><span style="padding:8px 12px;color:${t.b};font-family:monospace;font-size:11px;font-weight:800;">NOEL26</span></div>`,
        `<div class="noel-coupon"><b>GIFT</b><code>NOEL26</code></div>`,
        `.noel-coupon { display: inline-flex; border-radius: 10px; overflow: hidden; border: 1.5px dashed ${t.b}; background: #0d0d0d; }\n.noel-coupon b { padding: 9px 12px; background: ${t.a}; color: #fff; }\n.noel-coupon code { padding: 9px 14px; color: ${t.b}; font-weight: 800; }`
      );
      push('noel', 'Noel', `Nền Bokeh Đêm — ${t.n}`, 'Nền ánh đèn lễ hội mờ dịu cực hợp đặt chữ lên trên.',
        `<div style="width:210px;height:96px;border-radius:12px;border:1px solid #262626;background:radial-gradient(circle at 22% 28%,${hexA(t.c, 0.62)},transparent 52%),radial-gradient(circle at 76% 68%,${hexA(t.b, 0.5)},transparent 48%),#070707;display:flex;align-items:center;justify-content:center;color:#fff;font-size:11px;font-weight:800;">${t.n}</div>`,
        `<div class="noel-bokeh">Noel 2026</div>`,
        `.noel-bokeh { min-height: 220px; background: radial-gradient(circle at 22% 28%, ${hexA(t.c, 0.62)}, transparent 52%), radial-gradient(circle at 76% 68%, ${hexA(t.b, 0.5)}, transparent 48%), #070707; }`
      );
    });

    return items;
  }

  window.GL_EXTRA_PACKS = PACKS;
  window.GL_EXTRA_ITEMS = makeItems();
})();
