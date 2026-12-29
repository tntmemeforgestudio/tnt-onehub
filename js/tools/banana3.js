window.initBanana3 = function () {
  const { copyText } = window.AppUtils;

  const PICKER_CONFIG = {
    style: {
      title: 'Chọn Phong cách nghệ thuật',
      cols: 'grid-cols-2 sm:grid-cols-3',
      badgeColor: 'bg-amber-100 text-amber-700',
      iconSvg: '<svg class="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 19l7-7 3 3-7 7-3-3z"/><path d="M18 13l-1.5-7.5L2 2l3.5 14.5L13 18l5-5z"/><path d="M2 2l7.586 7.586"/></svg>',
      items: [
        { value: 'Chụp ảnh chân thực 8K (Photorealistic)', label: 'Chân thực 8K', sub: 'Ảnh chụp sắc nét như thật' },
        { value: 'Điện ảnh Hollywood (Cinematic Still)', label: 'Điện ảnh', sub: 'Khung hình phim màn ảnh rộng' },
        { value: 'Anime Nhật Bản sắc nét', label: 'Anime Nhật Bản', sub: 'Nét vẽ Ghibli / Shinkai' },
        { value: '3D Render Pixar / Unreal Engine 5', label: '3D Pixar / UE5', sub: 'Khối 3D mịn, ánh sáng thật' },
        { value: 'Cyberpunk Neon tương lai', label: 'Cyberpunk Neon', sub: 'Khoa học viễn tưởng rực rỡ' },
        { value: 'Tranh sơn dầu cổ điển (Oil Painting)', label: 'Tranh sơn dầu', sub: 'Nét cọ dày nghệ thuật' },
        { value: 'Tranh màu nước nhẹ nhàng (Watercolor)', label: 'Màu nước', sub: 'Mềm mại, loang màu tự nhiên' },
        { value: 'Tranh thủy mặc Á Đông', label: 'Thủy mặc Á Đông', sub: 'Mực tàu, tối giản thi vị' },
        { value: 'Pixel Art 16-bit cổ điển', label: 'Pixel Art 16-bit', sub: 'Phong cách game retro' },
        { value: 'Low Poly 3D hiện đại', label: 'Low Poly 3D', sub: 'Đa giác hiện đại tinh gọn' },
        { value: 'Tối giản (Minimalist)', label: 'Tối giản', sub: 'Thoáng đãng, sang trọng' },
        { value: 'Vector phẳng (Flat Illustration)', label: 'Vector phẳng', sub: 'Đồ họa UI/UX sắc cạnh' },
        { value: 'Ký họa chì nghệ thuật (Pencil Sketch)', label: 'Ký họa chì', sub: 'Nét phác thảo tay tinh tế' },
        { value: 'Pop Art rực rỡ', label: 'Pop Art', sub: 'Truyện tranh tương phản cao' },
        { value: 'Steampunk cơ khí cổ điển', label: 'Steampunk', sub: 'Bánh răng đồng cổ điển' }
      ]
    },
    light: {
      title: 'Chọn Ánh sáng',
      cols: 'grid-cols-2 sm:grid-cols-3',
      badgeColor: 'bg-orange-100 text-orange-700',
      iconSvg: '<svg class="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2"/><path d="M12 20v2"/><path d="m4.93 4.93 1.41 1.41"/><path d="m17.66 17.66 1.41 1.41"/><path d="M2 12h2"/><path d="M20 12h2"/><path d="m6.34 17.66-1.41 1.41"/><path d="m19.07 4.93-1.41 1.41"/></svg>',
      items: [
        { value: 'Ánh nắng vàng điện ảnh (Golden Hour)', label: 'Nắng vàng hoàng hôn', sub: 'Ấm áp, bóng đổ dài' },
        { value: 'Ánh sáng Studio chuyên nghiệp', label: 'Studio chuyên nghiệp', sub: 'Softbox đều, tách nền tốt' },
        { value: 'Đèn Neon ban đêm rực rỡ', label: 'Đèn Neon ban đêm', sub: 'Phản chiếu tím xanh đô thị' },
        { value: 'Ánh sáng tự nhiên ban ngày', label: 'Tự nhiên ban ngày', sub: 'Trong trẻo, cân bằng sáng' },
        { value: 'Ngược sáng kịch tính (Rim Light)', label: 'Ngược sáng Rim Light', sub: 'Viền sáng nổi bật chủ thể' },
        { value: 'Ánh trăng huyền ảo ban đêm', label: 'Ánh trăng huyền ảo', sub: 'Ánh bạc dịu, tĩnh lặng' },
        { value: 'Giờ xanh chạng vạng (Blue Hour)', label: 'Giờ xanh Blue Hour', sub: 'Bầu trời xanh thẫm dịu' },
        { value: 'Sương mù xuyên nắng (Volumetric Fog)', label: 'Tia nắng xuyên sương', sub: 'Hiệu ứng luồng sáng 3D' },
        { value: 'Ánh sáng tương phản mạnh (Chiaroscuro)', label: 'Tương phản mạnh', sub: 'Sáng tối kịch tính' }
      ]
    },
    ratio: {
      title: 'Chọn Tỷ lệ khung hình',
      cols: 'grid-cols-2 sm:grid-cols-3',
      badgeColor: 'bg-sky-100 text-sky-700',
      iconSvg: '<svg class="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="5" width="18" height="14" rx="2"/></svg>',
      items: [
        { value: '1:1', label: '1:1 (Vuông)', sub: 'Avatar, Instagram, Logo', ratioBox: 'w-5 h-5' },
        { value: '16:9', label: '16:9 (Ngang)', sub: 'YouTube, Hình nền PC', ratioBox: 'w-7 h-4' },
        { value: '9:16', label: '9:16 (Dọc)', sub: 'TikTok, Reels, Story', ratioBox: 'w-4 h-7' },
        { value: '4:3', label: '4:3 (Chuẩn)', sub: 'Slide thuyết trình, TV', ratioBox: 'w-6 h-4.5' },
        { value: '3:4', label: '3:4 (Poster)', sub: 'Chân dung, Bìa sách', ratioBox: 'w-4.5 h-6' },
        { value: '21:9', label: '21:9 (Siêu rộng)', sub: 'Điện ảnh Ultrawide', ratioBox: 'w-8 h-3.5' },
        { value: '3:2', label: '3:2 (DSLR)', sub: 'Ảnh máy ảnh truyền thống', ratioBox: 'w-6.5 h-4.5' }
      ]
    },
    camera: {
      title: 'Chọn Góc máy & Bố cục',
      cols: 'grid-cols-2 sm:grid-cols-3',
      badgeColor: 'bg-indigo-100 text-indigo-700',
      iconSvg: '<svg class="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14.5 4h-5L7 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3l-2.5-3z"/><circle cx="12" cy="13" r="3"/></svg>',
      items: [
        { value: 'Tự động hài hòa', label: 'Tự động hài hòa', sub: 'AI tự chọn bố cục đẹp nhất' },
        { value: 'Cận cảnh (Close-up)', label: 'Cận cảnh Close-up', sub: 'Đặc tả khuôn mặt, chi tiết' },
        { value: 'Chân dung trung cảnh (Medium Shot)', label: 'Trung cảnh 85mm', sub: 'Xóa phông tự nhiên' },
        { value: 'Toàn cảnh góc rộng (Wide Angle)', label: 'Góc rộng Wide Angle', sub: 'Bao quát không gian lớn' },
        { value: 'Flycam từ trên cao (Aerial / Drone)', label: 'Flycam từ trên cao', sub: 'Góc nhìn toàn cảnh từ trời' },
        { value: 'Góc thấp hùng vĩ (Low Angle)', label: 'Góc thấp hùng vĩ', sub: 'Tôn dáng uy nghi, đồ sộ' },
        { value: 'Góc nhìn thứ nhất (POV)', label: 'Góc nhìn POV', sub: 'Nhập vai trực tiếp' },
        { value: 'Chụp Macro siêu cận', label: 'Macro siêu cận', sub: 'Giọt nước, côn trùng, trang sức' },
        { value: 'Đối xứng trung tâm (Symmetrical)', label: 'Đối xứng trung tâm', sub: 'Cân đối kiến trúc, logo' }
      ]
    },
    mood: {
      title: 'Chọn Tông màu & Không khí',
      cols: 'grid-cols-2 sm:grid-cols-3',
      badgeColor: 'bg-purple-100 text-purple-700',
      iconSvg: '<svg class="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="13.5" cy="6.5" r=".5"/><circle cx="17.5" cy="10.5" r=".5"/><circle cx="8.5" cy="7.5" r=".5"/><circle cx="6.5" cy="12.5" r=".5"/><path d="M12 2C6.5 2 2 6.5 2 12s4.5 10 10 10c.926 0 1.648-.746 1.648-1.688 0-.437-.18-.835-.437-1.125-.29-.289-.438-.652-.438-1.125a1.64 1.64 0 0 1 1.668-1.668h1.996c3.051 0 5.555-2.503 5.555-5.554C21.965 6.012 17.461 2 12 2z"/></svg>',
      items: [
        { value: 'Tự nhiên cân bằng', label: 'Tự nhiên cân bằng', sub: 'Màu trung thực dễ nhìn', swatch: 'from-sky-400 to-emerald-400' },
        { value: 'Rực rỡ sống động (Vibrant)', label: 'Rực rỡ sống động', sub: 'Bắt mắt, độ bão hòa cao', swatch: 'from-rose-500 to-amber-400' },
        { value: 'Ấm áp hoài niệm (Warm Vintage)', label: 'Ấm áp hoài niệm', sub: 'Màu phim xưa nhẹ nhàng', swatch: 'from-amber-600 to-orange-300' },
        { value: 'Lạnh lẽo tương lai (Cool Futuristic)', label: 'Lạnh lẽo tương lai', sub: 'Tông xanh băng công nghệ', swatch: 'from-cyan-500 to-blue-700' },
        { value: 'Pastel dịu nhẹ', label: 'Pastel dịu nhẹ', sub: 'Nhẹ nhàng, trẻ trung', swatch: 'from-pink-300 to-indigo-200' },
        { value: 'Đen trắng nghệ thuật (Monochrome)', label: 'Đen trắng nghệ thuật', sub: 'Tương phản cổ điển', swatch: 'from-slate-900 to-slate-300' },
        { value: 'Tối u ám điện ảnh (Moody Dark)', label: 'Tối u ám điện ảnh', sub: 'Chiều sâu bí ẩn', swatch: 'from-slate-900 to-indigo-900' },
        { value: 'Mơ màng cổ tích (Dreamy)', label: 'Mơ màng cổ tích', sub: 'Huyền ảo lung linh', swatch: 'from-violet-400 to-fuchsia-300' },
        { value: 'Sang trọng tối giản (Luxury)', label: 'Sang trọng Luxury', sub: 'Đen, vàng kim, tinh tế', swatch: 'from-stone-800 to-amber-500' }
      ]
    },
    quality: {
      title: 'Chọn Chất lượng & Chi tiết',
      cols: 'grid-cols-1 sm:grid-cols-2',
      badgeColor: 'bg-emerald-100 text-emerald-700',
      iconSvg: '<svg class="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>',
      items: [
        { value: 'Siêu nét 8K Ultra HD', label: 'Siêu nét 8K Ultra HD', sub: 'Độ chi tiết tối đa cho mọi cảnh' },
        { value: 'Chuẩn máy ảnh DSLR 85mm f/1.8', label: 'DSLR 85mm f/1.8', sub: 'Xóa phông quang học chân thực' },
        { value: 'Minh họa 4K sắc nét', label: 'Minh họa 4K sắc nét', sub: 'Tối ưu cho tranh vẽ, anime, 2D' },
        { value: 'Thiết kế Logo / Icon sạch sẽ', label: 'Logo / Icon sạch sẽ', sub: 'Nét gọn, nền tách bạch dễ dùng' },
        { value: 'Phim nhựa 35mm Film Grain', label: 'Phim nhựa 35mm', sub: 'Hạt phim Kodak tự nhiên' }
      ]
    }
  };

  const STYLE_EN = {
    'Chụp ảnh chân thực 8K (Photorealistic)': 'Photorealistic 8K photography, hyper-detailed, realistic textures',
    'Điện ảnh Hollywood (Cinematic Still)': 'Cinematic movie still, dramatic film color grading, anamorphic lens',
    'Anime Nhật Bản sắc nét': 'High-quality Japanese anime style, Studio Ghibli & Makoto Shinkai inspired, crisp lineart',
    '3D Render Pixar / Unreal Engine 5': '3D render, Pixar & Unreal Engine 5 style, octane render, subsurface scattering',
    'Cyberpunk Neon tương lai': 'Cyberpunk futuristic sci-fi style, glowing neon accents, wet reflective surfaces',
    'Tranh sơn dầu cổ điển (Oil Painting)': 'Classic oil painting on canvas, expressive rich brushstrokes, fine art texture',
    'Tranh màu nước nhẹ nhàng (Watercolor)': 'Delicate watercolor illustration, soft pigment washes, textured paper',
    'Tranh thủy mặc Á Đông': 'Traditional East Asian ink wash painting, minimalist brushwork, poetic atmosphere',
    'Pixel Art 16-bit cổ điển': 'Crisp 16-bit pixel art style, retro game aesthetic, clean color palette',
    'Low Poly 3D hiện đại': 'Modern geometric low-poly 3D art, clean faceted surfaces, isometric charm',
    'Tối giản (Minimalist)': 'Clean minimalist design, generous negative space, modern refined aesthetic',
    'Vector phẳng (Flat Illustration)': 'Modern flat vector illustration, clean geometric shapes, crisp edges',
    'Ký họa chì nghệ thuật (Pencil Sketch)': 'Detailed graphite pencil sketch on fine paper, cross-hatching shading',
    'Pop Art rực rỡ': 'Vibrant Pop Art comic style, bold outlines, halftone dots, high contrast',
    'Steampunk cơ khí cổ điển': 'Intricate Steampunk aesthetic, brass gears, Victorian mechanical details'
  };

  const LIGHT_EN = {
    'Ánh nắng vàng điện ảnh (Golden Hour)': 'golden hour warm sunlight, long soft shadows',
    'Ánh sáng Studio chuyên nghiệp': 'professional softbox studio lighting, clean key and rim light',
    'Đèn Neon ban đêm rực rỡ': 'vibrant night neon lighting, colorful reflections',
    'Ánh sáng tự nhiên ban ngày': 'bright natural daylight, soft balanced ambient light',
    'Ngược sáng kịch tính (Rim Light)': 'dramatic backlighting, glowing rim light silhouette',
    'Ánh trăng huyền ảo ban đêm': 'mystical moonlight, cool silver night glow',
    'Giờ xanh chạng vạng (Blue Hour)': 'blue hour twilight atmosphere, serene dusk glow',
    'Sương mù xuyên nắng (Volumetric Fog)': 'volumetric god rays piercing through atmospheric mist',
    'Ánh sáng tương phản mạnh (Chiaroscuro)': 'dramatic chiaroscuro lighting, deep shadows and bright highlights'
  };

  const CAMERA_EN = {
    'Tự động hài hòa': 'well-balanced composition',
    'Cận cảnh (Close-up)': 'intimate close-up shot, shallow depth of field',
    'Chân dung trung cảnh (Medium Shot)': 'medium portrait shot, 85mm lens bokeh',
    'Toàn cảnh góc rộng (Wide Angle)': 'expansive wide-angle lens shot, sweeping depth',
    'Flycam từ trên cao (Aerial / Drone)': 'high-angle aerial drone view looking down',
    'Góc thấp hùng vĩ (Low Angle)': 'heroic low-angle perspective looking up',
    'Góc nhìn thứ nhất (POV)': 'immersive first-person POV perspective',
    'Chụp Macro siêu cận': 'extreme macro photography, razor-sharp micro details',
    'Đối xứng trung tâm (Symmetrical)': 'perfectly symmetrical centered composition'
  };

  const MOOD_EN = {
    'Tự nhiên cân bằng': 'natural balanced colors',
    'Rực rỡ sống động (Vibrant)': 'vibrant vivid color palette, high energy',
    'Ấm áp hoài niệm (Warm Vintage)': 'warm nostalgic vintage film tones',
    'Lạnh lẽo tương lai (Cool Futuristic)': 'cool cyan and steel futuristic tones',
    'Pastel dịu nhẹ': 'soft dreamy pastel color palette',
    'Đen trắng nghệ thuật (Monochrome)': 'timeless high-contrast black and white monochrome',
    'Tối u ám điện ảnh (Moody Dark)': 'moody dark atmospheric tones',
    'Mơ màng cổ tích (Dreamy)': 'ethereal dreamy fairytale atmosphere',
    'Sang trọng tối giản (Luxury)': 'sleek luxury editorial color grading'
  };

  const QUALITY_EN = {
    'Siêu nét 8K Ultra HD': '8K resolution, ultra-detailed, razor-sharp focus, masterpiece',
    'Chuẩn máy ảnh DSLR 85mm f/1.8': 'shot on full-frame DSLR 85mm f/1.8, natural bokeh, crisp focus',
    'Minh họa 4K sắc nét': '4K ultra crisp digital illustration, clean details',
    'Thiết kế Logo / Icon sạch sẽ': 'clean vector-ready design, sharp edges, solid background clarity',
    'Phim nhựa 35mm Film Grain': 'authentic 35mm Kodak Portra film grain, organic texture'
  };

  const RANDOM_IDEAS = [
    'Một quán cà phê sách ấm cúng giữa rừng thông Đà Lạt buổi sáng sương mù, ánh nắng xuyên qua cửa kính',
    'Chú mèo phi hành gia mặc đồ du hành vũ trụ đang trôi nổi trước tinh vân đầy màu sắc',
    'Chiếc đồng hồ cơ khí sang trọng đặt trên mặt đá cẩm thạch đen với giọt nước đọng lấp lánh',
    'Khu phố cổ Hội An lung linh đèn lồng phản chiếu xuống mặt sông Hoài lúc chạng vạng',
    'Phòng làm việc tối giản phong cách Bắc Âu bên cửa sổ lớn nhìn ra biển xanh',
    'Nhân vật chiến binh công nghệ mặc áo giáp sợi carbon phát sáng xanh đứng trên đỉnh tòa nhà chọc trời',
    'Tách trà matcha latte nghệ thuật với bánh ngọt đặt trên bàn gỗ sồi ngập nắng sớm',
    'Logo tối giản hình chim phượng hoàng cách điệu bằng đường nét vàng kim trên nền xanh đậm'
  ];

  let promptLang = 'vi';
  let historyList = [];
  try {
    historyList = JSON.parse(localStorage.getItem('b3_prompt_history') || '[]');
  } catch (_) {
    historyList = [];
  }

  function closeAllPopovers() {
    Object.keys(PICKER_CONFIG).forEach((key) => {
      const pop = document.getElementById(`b3-${key}-popover`);
      if (pop) pop.classList.add('hidden');
    });
  }

  function updatePickerTrigger(key) {
    const cfg = PICKER_CONFIG[key];
    const input = document.getElementById(`b3-${key}`);
    const trigger = document.getElementById(`b3-${key}-trigger`);
    if (!cfg || !input || !trigger) return;
    const found = cfg.items.find((it) => it.value === input.value) || cfg.items[0];
    const labelEl = trigger.querySelector('[data-b3-val]');
    if (labelEl) labelEl.textContent = found.label;
  }

  function renderPopover(key) {
    const cfg = PICKER_CONFIG[key];
    const input = document.getElementById(`b3-${key}`);
    const pop = document.getElementById(`b3-${key}-popover`);
    if (!cfg || !input || !pop) return;

    const currentVal = input.value;
    pop.innerHTML = `
      <div class="flex items-center justify-between gap-2 pb-2.5 mb-2.5 border-b border-slate-100">
        <span class="text-xs font-bold text-slate-800 flex items-center gap-1.5">
          <span class="w-6 h-6 rounded-lg ${cfg.badgeColor} inline-flex items-center justify-center">${cfg.iconSvg}</span>
          ${cfg.title}
        </span>
        <span class="text-[11px] font-bold px-2 py-0.5 rounded-full bg-slate-100 text-slate-500">${cfg.items.length} lựa chọn</span>
      </div>
      <div class="grid ${cfg.cols} gap-2">
        ${cfg.items.map((it) => {
          const isSel = it.value === currentVal;
          const visual = it.ratioBox
            ? `<span class="w-8 h-8 rounded-lg bg-slate-50 border border-slate-200 flex items-center justify-center shrink-0"><span class="${it.ratioBox} border-2 ${isSel ? 'border-amber-500 bg-amber-100' : 'border-slate-400 bg-slate-200/70'} rounded-xs"></span></span>`
            : it.swatch
            ? `<span class="w-5 h-5 rounded-full bg-gradient-to-br ${it.swatch} border border-white shadow-xs shrink-0"></span>`
            : '';
          return `
            <button type="button" data-b3-pick="${it.value.replace(/"/g, '&quot;')}" class="flex items-center gap-2 p-2.5 rounded-xl border text-left transition ${
              isSel
                ? 'bg-amber-50 border-amber-400 text-amber-950 shadow-xs'
                : 'bg-white border-slate-100 hover:border-amber-200 hover:bg-amber-50/40 text-slate-700'
            }">
              ${visual}
              <span class="min-w-0 flex-1">
                <span class="block text-xs font-bold truncate">${it.label}</span>
                <span class="block text-[10px] text-slate-500 truncate mt-0.5">${it.sub}</span>
              </span>
            </button>
          `;
        }).join('')}
      </div>
    `;

    pop.querySelectorAll('[data-b3-pick]').forEach((btn) => {
      btn.addEventListener('click', () => {
        input.value = btn.getAttribute('data-b3-pick');
        updatePickerTrigger(key);
        closeAllPopovers();
        buildPrompt();
      });
    });
  }

  Object.keys(PICKER_CONFIG).forEach((key) => {
    const trigger = document.getElementById(`b3-${key}-trigger`);
    const pop = document.getElementById(`b3-${key}-popover`);
    if (!trigger || !pop) return;
    updatePickerTrigger(key);
    trigger.addEventListener('click', (e) => {
      e.stopPropagation();
      const isOpening = pop.classList.contains('hidden');
      closeAllPopovers();
      if (isOpening) {
        renderPopover(key);
        pop.classList.remove('hidden');
      }
    });
    pop.addEventListener('click', (e) => e.stopPropagation());
  });

  document.addEventListener('click', closeAllPopovers);
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeAllPopovers();
  });

  function getSelectedNegatives() {
    const picked = [];
    document.querySelectorAll('[data-b3-neg].b3-neg-active').forEach((btn) => {
      picked.push(btn.getAttribute('data-b3-neg'));
    });
    return picked;
  }

  function updateRatioPreview(ratio) {
    const box = document.getElementById('b3-ratio-box');
    const lbl = document.getElementById('b3-ratio-label');
    if (!box || !lbl) return;
    const dims = {
      '1:1': 'w-6 h-6',
      '16:9': 'w-8 h-4.5',
      '9:16': 'w-4.5 h-8',
      '4:3': 'w-7 h-5',
      '3:4': 'w-5 h-7',
      '21:9': 'w-9 h-4',
      '3:2': 'w-7 h-4.5'
    };
    box.className = `border-2 border-amber-500 bg-amber-100/70 rounded transition-all ${dims[ratio] || 'w-6 h-6'}`;
    lbl.textContent = ratio;
  }

  function buildPrompt() {
    const subject = document.getElementById('b3-prompt').value.trim() || 'một khung cảnh thiên nhiên tuyệt đẹp';
    const style = document.getElementById('b3-style').value;
    const light = document.getElementById('b3-light').value;
    const ratio = document.getElementById('b3-ratio').value;
    const camera = document.getElementById('b3-camera').value;
    const mood = document.getElementById('b3-mood').value;
    const quality = document.getElementById('b3-quality').value;
    const textInImg = document.getElementById('b3-text-overlay').value.trim();
    const noExtraText = document.getElementById('b3-no-text').checked;
    const negatives = getSelectedNegatives();

    updateRatioPreview(ratio);

    let full = '';
    if (promptLang === 'vi') {
      const parts = [
        `Hãy tạo hình ảnh chất lượng cao với chủ thể: ${subject}.`,
        `Phong cách: ${style}.`,
        `Ánh sáng: ${light}.`,
        camera !== 'Tự động hài hòa' ? `Góc máy & Bố cục: ${camera}.` : '',
        mood !== 'Tự nhiên cân bằng' ? `Tông màu & Không khí: ${mood}.` : '',
        `Chất lượng: ${quality}.`,
        textInImg ? `Hiển thị rõ dòng chữ "${textInImg}" với phông chữ đẹp, đúng chính tả.` : '',
        noExtraText && !textInImg ? 'Không chèn chữ hoặc ký tự thừa trong ảnh.' : '',
        `Tỷ lệ khung hình: ${ratio}.`,
        negatives.length ? `Tránh các lỗi: ${negatives.join(', ')}.` : ''
      ];
      full = parts.filter(Boolean).join(' ');
    } else {
      const negMap = {
        'mờ nhòe': 'blurry, out of focus',
        'biến dạng tay/mặt': 'deformed hands, extra fingers, distorted face',
        'watermark / logo lạ': 'watermark, signature, unwanted logo',
        'nhiễu hạt nặng': 'heavy noise, jpeg artifacts',
        'bố cục cắt xén': 'cropped frame, bad framing'
      };
      const enNegs = negatives.map((n) => negMap[n] || n);
      const parts = [
        `${subject},`,
        `${STYLE_EN[style] || style},`,
        `${LIGHT_EN[light] || light},`,
        `${CAMERA_EN[camera] || camera},`,
        `${MOOD_EN[mood] || mood},`,
        `${QUALITY_EN[quality] || quality},`,
        textInImg ? `featuring crisp legible typography text "${textInImg}",` : '',
        noExtraText && !textInImg ? 'no unwanted text, clean composition,' : '',
        `aspect ratio ${ratio}`
      ];
      full = parts.filter(Boolean).join(' ');
      if (enNegs.length) {
        full += ` --no ${enNegs.join(', ')}`;
      }
    }

    const outEl = document.getElementById('b3-built-prompt');
    outEl.value = full;
    const countEl = document.getElementById('b3-char-count');
    if (countEl) countEl.textContent = `${full.length} ký tự`;
    return full;
  }

  function renderHistory() {
    const wrap = document.getElementById('b3-history-list');
    if (!wrap) return;
    if (!historyList.length) {
      wrap.innerHTML = '<span class="text-[11px] text-slate-400">Chưa có prompt nào được lưu. Bấm "Lưu mẫu" để lưu lại dùng sau.</span>';
      return;
    }
    wrap.innerHTML = historyList
      .map((item, idx) => `
        <div class="flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-lg bg-white border border-slate-200 text-[11px]">
          <button type="button" data-b3-use-hist="${idx}" class="text-left text-slate-700 hover:text-blue-700 font-medium truncate flex-1">${item}</button>
          <button type="button" data-b3-del-hist="${idx}" class="text-slate-400 hover:text-rose-600 font-bold px-1 shrink-0" title="Xóa">×</button>
        </div>
      `)
      .join('');

    wrap.querySelectorAll('[data-b3-use-hist]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const idx = Number(btn.getAttribute('data-b3-use-hist'));
        if (historyList[idx]) {
          document.getElementById('b3-built-prompt').value = historyList[idx];
          copyText(historyList[idx], 'Đã nạp lại & sao chép Prompt!');
        }
      });
    });

    wrap.querySelectorAll('[data-b3-del-hist]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const idx = Number(btn.getAttribute('data-b3-del-hist'));
        historyList.splice(idx, 1);
        try { localStorage.setItem('b3_prompt_history', JSON.stringify(historyList)); } catch (_) {}
        renderHistory();
      });
    });
  }

  ['b3-prompt', 'b3-text-overlay', 'b3-no-text'].forEach((id) => {
    const el = document.getElementById(id);
    if (!el) return;
    el.addEventListener('input', buildPrompt);
    el.addEventListener('change', buildPrompt);
  });

  document.querySelectorAll('[data-b3-preset]').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.getElementById('b3-prompt').value = btn.dataset.b3Preset;
      if (btn.dataset.b3Style) {
        document.getElementById('b3-style').value = btn.dataset.b3Style;
        updatePickerTrigger('style');
      }
      if (btn.dataset.b3Ratio) {
        document.getElementById('b3-ratio').value = btn.dataset.b3Ratio;
        updatePickerTrigger('ratio');
      }
      buildPrompt();
    });
  });

  document.querySelectorAll('[data-b3-neg]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const active = btn.classList.toggle('b3-neg-active');
      if (active) {
        btn.classList.remove('bg-white', 'text-slate-600', 'border-slate-200');
        btn.classList.add('bg-rose-50', 'text-rose-700', 'border-rose-300');
      } else {
        btn.classList.add('bg-white', 'text-slate-600', 'border-slate-200');
        btn.classList.remove('bg-rose-50', 'text-rose-700', 'border-rose-300');
      }
      buildPrompt();
    });
  });

  const langViBtn = document.getElementById('b3-lang-vi');
  const langEnBtn = document.getElementById('b3-lang-en');
  function setPromptLang(lang) {
    promptLang = lang;
    [langViBtn, langEnBtn].forEach((b) => {
      b.classList.remove('bg-slate-900', 'text-white', 'border-slate-900');
      b.classList.add('bg-white', 'text-slate-600', 'border-slate-200');
    });
    const activeBtn = lang === 'vi' ? langViBtn : langEnBtn;
    activeBtn.classList.remove('bg-white', 'text-slate-600', 'border-slate-200');
    activeBtn.classList.add('bg-slate-900', 'text-white', 'border-slate-900');
    buildPrompt();
  }
  langViBtn.addEventListener('click', () => setPromptLang('vi'));
  langEnBtn.addEventListener('click', () => setPromptLang('en'));

  document.getElementById('b3-random-btn').addEventListener('click', () => {
    const cur = document.getElementById('b3-prompt').value.trim();
    const pool = RANDOM_IDEAS.filter((x) => x !== cur);
    document.getElementById('b3-prompt').value = pool[Math.floor(Math.random() * pool.length)];
    buildPrompt();
  });

  document.getElementById('b3-clear-btn').addEventListener('click', () => {
    document.getElementById('b3-prompt').value = '';
    document.getElementById('b3-text-overlay').value = '';
    document.getElementById('b3-prompt').focus();
    buildPrompt();
  });

  document.getElementById('b3-save-btn').addEventListener('click', () => {
    const p = buildPrompt();
    if (!historyList.includes(p)) {
      historyList.unshift(p);
      historyList = historyList.slice(0, 8);
      try { localStorage.setItem('b3_prompt_history', JSON.stringify(historyList)); } catch (_) {}
      renderHistory();
    }
    copyText(p, 'Đã lưu & sao chép Prompt!');
  });

  document.getElementById('b3-copy-btn').addEventListener('click', () => {
    copyText(document.getElementById('b3-built-prompt').value || buildPrompt(), 'Đã chép Prompt chuẩn!');
  });

  document.getElementById('b3-gemini-btn').addEventListener('click', () => {
    copyText(document.getElementById('b3-built-prompt').value || buildPrompt(), 'Đã chép Prompt! Đang mở Google Gemini (Banana 3)...');
    window.open('https://gemini.google.com/app', '_blank', 'noopener,noreferrer');
  });

  buildPrompt();
  renderHistory();
};
