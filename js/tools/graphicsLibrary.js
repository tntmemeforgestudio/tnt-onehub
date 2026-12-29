/**
 * TNT OneHub — Thư viện Đồ họa (Tổ chức theo từng Bộ sưu tập / Sự kiện)
 * Chỉ xem & sao chép mã nguồn cho khách. Chủ trang chỉ cần thêm/sửa trong
 * mảng GRAPHICS_PACKS và GRAPHICS_ITEMS ngay bên dưới.
 * Bảo mật: Mã nguồn luôn hiển thị bằng textContent (không bao giờ thực thi JS).
 */
(function () {
  'use strict';

  const GRAPHICS_PACKS = [
  {
    "id": "noel",
    "name": "Bộ Noel — Giáng sinh 2026",
    "badge": "Sự kiện",
    "badgeColor": "#dc2626",
    "swatch": "linear-gradient(90deg, #dc2626, #fde047, #16a34a)",
    "desc": "Gồm banner tuyết rơi, đèn thủy tinh, nút kính đỏ, coupon vé, bokeh lễ hội, khung đếm ngược và tiêu đề vàng kim."
  },
  {
    "id": "buttons",
    "name": "Bộ Nút bấm (Buttons)",
    "badge": "UI Cơ bản",
    "badgeColor": "#4f46e5",
    "swatch": "linear-gradient(90deg, #6366f1, #a855f7, #ec4899)",
    "desc": "Các nút bấm Gradient, Neon, 3D nhấn lún, Kính mờ, Viên thuốc mũi tên và Gạch chân động."
  },
  {
    "id": "effects",
    "name": "Bộ Hiệu ứng CSS (Effects)",
    "badge": "Hiệu ứng",
    "badgeColor": "#0891b2",
    "swatch": "linear-gradient(90deg, #22d3ee, #6366f1)",
    "desc": "Thẻ Glassmorphism, viền Gradient xoay, chữ Shimmer chạy mượt, hiệu ứng Lift Glow và quầng sáng Aurora."
  },
  {
    "id": "loaders",
    "name": "Bộ Tải trang & Nhãn",
    "badge": "Trạng thái",
    "badgeColor": "#059669",
    "swatch": "linear-gradient(90deg, #10b981, #22d3ee)",
    "desc": "Vòng xoay kép, 3 chấm nhảy, thanh tiến trình sọc chạy và nhãn LIVE nhấp nháy."
  },
  {
    "id": "svg",
    "name": "Bộ Đồ họa & Thẻ UI",
    "badge": "Bố cục",
    "badgeColor": "#d97706",
    "swatch": "linear-gradient(90deg, #f59e0b, #ef4444)",
    "desc": "Thẻ KPI, hộp Toast thông báo, sóng ngăn cách section và huy hiệu khiên vector."
  }
];

  const GRAPHICS_ITEMS = [
  {
    "id": "noel-tree-svg",
    "name": "Cây thông Noel Phát sáng (SVG)",
    "category": "noel",
    "catLabel": "Noel",
    "desc": "Cây thông đổ bóng nhiều lớp, dây kim tuyến vàng, quả châu bóng kính và ngôi sao tỏa sáng.",
    "previewHtml": "<svg width=\"106\" height=\"122\" viewBox=\"0 0 120 136\" xmlns=\"http://www.w3.org/2000/svg\">\n        <defs>\n          <radialGradient id=\"glTrGlow\" cx=\"50%\" cy=\"15%\" r=\"45%\"><stop offset=\"0%\" stop-color=\"#fde047\" stop-opacity=\"0.75\"/><stop offset=\"100%\" stop-color=\"#fde047\" stop-opacity=\"0\"/></radialGradient>\n          <linearGradient id=\"glPineA\" x1=\"0\" y1=\"0\" x2=\"1\" y2=\"1\"><stop stop-color=\"#22c55e\"/><stop offset=\"1\" stop-color=\"#14532d\"/></linearGradient>\n          <linearGradient id=\"glPineB\" x1=\"0\" y1=\"0\" x2=\"1\" y2=\"1\"><stop stop-color=\"#16a34a\"/><stop offset=\"1\" stop-color=\"#052e16\"/></linearGradient>\n          <linearGradient id=\"glTrunk\" x1=\"0\" y1=\"0\" x2=\"1\" y2=\"0\"><stop stop-color=\"#92400e\"/><stop offset=\"1\" stop-color=\"#451a03\"/></linearGradient>\n        </defs>\n        <ellipse cx=\"60\" cy=\"124\" rx=\"36\" ry=\"6\" fill=\"#000\" fill-opacity=\"0.45\"/>\n        <circle cx=\"60\" cy=\"20\" r=\"24\" fill=\"url(#glTrGlow)\" class=\"gl-noel-twinkle\"/>\n        <rect x=\"52\" y=\"108\" width=\"16\" height=\"18\" rx=\"3\" fill=\"url(#glTrunk)\"/>\n        <path d=\"M60 56 Q80 86 102 108 Q60 118 18 108 Q40 86 60 56Z\" fill=\"url(#glPineB)\"/>\n        <path d=\"M60 36 Q78 62 94 82 Q60 92 26 82 Q42 62 60 36Z\" fill=\"url(#glPineA)\"/>\n        <path d=\"M60 18 Q72 40 84 56 Q60 65 36 56 Q48 40 60 18Z\" fill=\"url(#glPineA)\"/>\n        <path d=\"M41 51 Q60 60 79 49\" fill=\"none\" stroke=\"#fde047\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-dasharray=\"3 4\"/>\n        <path d=\"M32 76 Q60 88 88 73\" fill=\"none\" stroke=\"#fde047\" stroke-width=\"2.2\" stroke-linecap=\"round\" stroke-dasharray=\"3 4\"/>\n        <path d=\"M25 101 Q60 114 95 98\" fill=\"none\" stroke=\"#fde047\" stroke-width=\"2.4\" stroke-linecap=\"round\" stroke-dasharray=\"3 4\"/>\n        <circle cx=\"48\" cy=\"48\" r=\"4.2\" fill=\"#ef4444\" class=\"gl-noel-twinkle\"/>\n        <circle cx=\"71\" cy=\"52\" r=\"3.6\" fill=\"#38bdf8\" class=\"gl-noel-twinkle d2\"/>\n        <circle cx=\"40\" cy=\"73\" r=\"4.5\" fill=\"#fde047\" class=\"gl-noel-twinkle d3\"/>\n        <circle cx=\"62\" cy=\"77\" r=\"4.2\" fill=\"#f43f5e\" class=\"gl-noel-twinkle\"/>\n        <circle cx=\"80\" cy=\"71\" r=\"3.8\" fill=\"#a855f7\" class=\"gl-noel-twinkle d4\"/>\n        <circle cx=\"34\" cy=\"99\" r=\"4.8\" fill=\"#ef4444\" class=\"gl-noel-twinkle d2\"/>\n        <circle cx=\"56\" cy=\"103\" r=\"4.2\" fill=\"#fde047\" class=\"gl-noel-twinkle d4\"/>\n        <circle cx=\"78\" cy=\"98\" r=\"4.5\" fill=\"#38bdf8\" class=\"gl-noel-twinkle d3\"/>\n        <path d=\"M60 4 L63.6 13.4 L73.5 14 L65.8 20.4 L68.3 30 L60 24.4 L51.7 30 L54.2 20.4 L46.5 14 L56.4 13.4 Z\" fill=\"#fde047\" stroke=\"#fef9c3\" stroke-width=\"0.8\"/>\n      </svg>",
    "html": "<svg width=\"140\" height=\"160\" viewBox=\"0 0 120 136\" xmlns=\"http://www.w3.org/2000/svg\">\n  <defs>\n    <radialGradient id=\"trGlow\" cx=\"50%\" cy=\"15%\" r=\"45%\"><stop offset=\"0%\" stop-color=\"#fde047\" stop-opacity=\"0.75\"/><stop offset=\"100%\" stop-color=\"#fde047\" stop-opacity=\"0\"/></radialGradient>\n    <linearGradient id=\"pineA\" x1=\"0\" y1=\"0\" x2=\"1\" y2=\"1\"><stop stop-color=\"#22c55e\"/><stop offset=\"1\" stop-color=\"#14532d\"/></linearGradient>\n    <linearGradient id=\"pineB\" x1=\"0\" y1=\"0\" x2=\"1\" y2=\"1\"><stop stop-color=\"#16a34a\"/><stop offset=\"1\" stop-color=\"#052e16\"/></linearGradient>\n  </defs>\n  <circle cx=\"60\" cy=\"20\" r=\"24\" fill=\"url(#trGlow)\" class=\"noel-twinkle\"/>\n  <rect x=\"52\" y=\"108\" width=\"16\" height=\"18\" rx=\"3\" fill=\"#78350f\"/>\n  <path d=\"M60 56 Q80 86 102 108 Q60 118 18 108 Q40 86 60 56Z\" fill=\"url(#pineB)\"/>\n  <path d=\"M60 36 Q78 62 94 82 Q60 92 26 82 Q42 62 60 36Z\" fill=\"url(#pineA)\"/>\n  <path d=\"M60 18 Q72 40 84 56 Q60 65 36 56 Q48 40 60 18Z\" fill=\"url(#pineA)\"/>\n  <path d=\"M32 76 Q60 88 88 73\" fill=\"none\" stroke=\"#fde047\" stroke-width=\"2.2\" stroke-linecap=\"round\" stroke-dasharray=\"3 4\"/>\n  <circle cx=\"48\" cy=\"48\" r=\"4.2\" fill=\"#ef4444\" class=\"noel-twinkle\"/>\n  <circle cx=\"71\" cy=\"52\" r=\"3.6\" fill=\"#38bdf8\" class=\"noel-twinkle d2\"/>\n  <circle cx=\"40\" cy=\"73\" r=\"4.5\" fill=\"#fde047\" class=\"noel-twinkle d3\"/>\n  <path d=\"M60 4 L63.6 13.4 L73.5 14 L65.8 20.4 L68.3 30 L60 24.4 L51.7 30 L54.2 20.4 L46.5 14 L56.4 13.4 Z\" fill=\"#fde047\"/>\n</svg>",
    "css": ".noel-twinkle { animation: svgTwinkle 1.8s ease-in-out infinite alternate; }\n.noel-twinkle.d2 { animation-delay: 0.45s; }\n.noel-twinkle.d3 { animation-delay: 0.9s; }\n@keyframes svgTwinkle { 0% { opacity: 0.42; } 100% { opacity: 1; } }"
  },
  {
    "id": "noel-wreath-svg",
    "name": "Vòng Nguyệt quế Hoàng kim (SVG)",
    "category": "noel",
    "catLabel": "Noel",
    "desc": "Lá thông nhiều lớp có chiều sâu, vòng hạt vàng, quả mọng đỏ và nơ ruy băng lụa.",
    "previewHtml": "<svg width=\"104\" height=\"104\" viewBox=\"0 0 120 120\" xmlns=\"http://www.w3.org/2000/svg\">\n        <defs>\n          <radialGradient id=\"glWrLeaf\" cx=\"50%\" cy=\"50%\" r=\"50%\"><stop offset=\"55%\" stop-color=\"#14532d\"/><stop offset=\"100%\" stop-color=\"#22c55e\"/></radialGradient>\n          <linearGradient id=\"glBow\" x1=\"0\" y1=\"0\" x2=\"1\" y2=\"1\"><stop stop-color=\"#f87171\"/><stop offset=\"0.5\" stop-color=\"#dc2626\"/><stop offset=\"1\" stop-color=\"#7f1d1d\"/></linearGradient>\n        </defs>\n        <circle cx=\"60\" cy=\"64\" r=\"34\" fill=\"none\" stroke=\"url(#glWrLeaf)\" stroke-width=\"18\"/>\n        <circle cx=\"60\" cy=\"64\" r=\"34\" fill=\"none\" stroke=\"#16a34a\" stroke-width=\"11\" stroke-dasharray=\"6 7\" stroke-linecap=\"round\"/>\n        <circle cx=\"60\" cy=\"64\" r=\"26\" fill=\"none\" stroke=\"#fde047\" stroke-width=\"1.6\" stroke-dasharray=\"2 6\"/>\n        <circle cx=\"30\" cy=\"48\" r=\"4.2\" fill=\"#ef4444\"/><circle cx=\"35\" cy=\"43\" r=\"3.2\" fill=\"#dc2626\"/>\n        <circle cx=\"90\" cy=\"48\" r=\"4.2\" fill=\"#ef4444\"/><circle cx=\"85\" cy=\"43\" r=\"3.2\" fill=\"#dc2626\"/>\n        <circle cx=\"28\" cy=\"78\" r=\"4\" fill=\"#fde047\"/><circle cx=\"92\" cy=\"78\" r=\"4\" fill=\"#fde047\"/>\n        <circle cx=\"60\" cy=\"98\" r=\"4.6\" fill=\"#ef4444\"/><circle cx=\"53\" cy=\"97\" r=\"3\" fill=\"#dc2626\"/><circle cx=\"67\" cy=\"97\" r=\"3\" fill=\"#dc2626\"/>\n        <path d=\"M56 30 L42 52 L48 55 L58 34 Z\" fill=\"url(#glBow)\"/>\n        <path d=\"M64 30 L78 52 L72 55 L62 34 Z\" fill=\"url(#glBow)\"/>\n        <path d=\"M60 28 C44 12 28 22 36 34 C44 40 54 35 60 28 Z\" fill=\"url(#glBow)\"/>\n        <path d=\"M60 28 C76 12 92 22 84 34 C76 40 66 35 60 28 Z\" fill=\"url(#glBow)\"/>\n        <circle cx=\"60\" cy=\"28\" r=\"6\" fill=\"#fde047\" stroke=\"#92400e\" stroke-width=\"1\"/>\n      </svg>",
    "html": "<svg width=\"120\" height=\"120\" viewBox=\"0 0 120 120\" xmlns=\"http://www.w3.org/2000/svg\">\n  <defs>\n    <linearGradient id=\"bowGrad\" x1=\"0\" y1=\"0\" x2=\"1\" y2=\"1\"><stop stop-color=\"#f87171\"/><stop offset=\"0.5\" stop-color=\"#dc2626\"/><stop offset=\"1\" stop-color=\"#7f1d1d\"/></linearGradient>\n  </defs>\n  <circle cx=\"60\" cy=\"64\" r=\"34\" fill=\"none\" stroke=\"#14532d\" stroke-width=\"18\"/>\n  <circle cx=\"60\" cy=\"64\" r=\"34\" fill=\"none\" stroke=\"#16a34a\" stroke-width=\"11\" stroke-dasharray=\"6 7\" stroke-linecap=\"round\"/>\n  <circle cx=\"60\" cy=\"64\" r=\"26\" fill=\"none\" stroke=\"#fde047\" stroke-width=\"1.6\" stroke-dasharray=\"2 6\"/>\n  <circle cx=\"30\" cy=\"48\" r=\"4.2\" fill=\"#ef4444\"/><circle cx=\"90\" cy=\"48\" r=\"4.2\" fill=\"#ef4444\"/>\n  <circle cx=\"60\" cy=\"98\" r=\"4.6\" fill=\"#ef4444\"/>\n  <path d=\"M56 30 L42 52 L48 55 L58 34 Z\" fill=\"url(#bowGrad)\"/>\n  <path d=\"M64 30 L78 52 L72 55 L62 34 Z\" fill=\"url(#bowGrad)\"/>\n  <path d=\"M60 28 C44 12 28 22 36 34 C44 40 54 35 60 28 Z\" fill=\"url(#bowGrad)\"/>\n  <path d=\"M60 28 C76 12 92 22 84 34 C76 40 66 35 60 28 Z\" fill=\"url(#bowGrad)\"/>\n  <circle cx=\"60\" cy=\"28\" r=\"6\" fill=\"#fde047\"/>\n</svg>",
    "css": "/* SVG vector sắc nét mọi kích thước, không cần JS */"
  },
  {
    "id": "noel-fairy-lights",
    "name": "Dây đèn Thủy tinh Phát sáng",
    "category": "noel",
    "catLabel": "Noel",
    "desc": "Dây cong chân thực với đui kim loại, bóng thủy tinh có ánh lóe và hào quang dịu mắt.",
    "previewHtml": "<svg width=\"236\" height=\"84\" viewBox=\"0 0 260 88\" xmlns=\"http://www.w3.org/2000/svg\">\n        <defs>\n          <radialGradient id=\"glLbR\"><stop offset=\"0%\" stop-color=\"#ff6b6b\" stop-opacity=\"0.9\"/><stop offset=\"100%\" stop-color=\"#ef4444\" stop-opacity=\"0\"/></radialGradient>\n          <radialGradient id=\"glLbY\"><stop offset=\"0%\" stop-color=\"#fef08a\" stop-opacity=\"0.9\"/><stop offset=\"100%\" stop-color=\"#eab308\" stop-opacity=\"0\"/></radialGradient>\n          <radialGradient id=\"glLbG\"><stop offset=\"0%\" stop-color=\"#86efac\" stop-opacity=\"0.9\"/><stop offset=\"100%\" stop-color=\"#22c55e\" stop-opacity=\"0\"/></radialGradient>\n          <radialGradient id=\"glLbB\"><stop offset=\"0%\" stop-color=\"#7dd3fc\" stop-opacity=\"0.9\"/><stop offset=\"100%\" stop-color=\"#0ea5e9\" stop-opacity=\"0\"/></radialGradient>\n        </defs>\n        <path d=\"M4 12 Q65 40 130 22 Q195 6 256 26\" fill=\"none\" stroke=\"#525252\" stroke-width=\"2.4\"/>\n        <g class=\"gl-noel-twinkle\"><circle cx=\"38\" cy=\"46\" r=\"22\" fill=\"url(#glLbR)\"/><rect x=\"34\" y=\"21\" width=\"8\" height=\"7\" rx=\"1.5\" fill=\"#404040\"/><ellipse cx=\"38\" cy=\"40\" rx=\"6.5\" ry=\"11\" fill=\"#ef4444\"/><ellipse cx=\"35.5\" cy=\"36\" rx=\"1.8\" ry=\"4\" fill=\"#fff\" fill-opacity=\"0.55\"/></g>\n        <g class=\"gl-noel-twinkle d2\"><circle cx=\"88\" cy=\"52\" r=\"22\" fill=\"url(#glLbY)\"/><rect x=\"84\" y=\"27\" width=\"8\" height=\"7\" rx=\"1.5\" fill=\"#404040\"/><ellipse cx=\"88\" cy=\"46\" rx=\"6.5\" ry=\"11\" fill=\"#facc15\"/><ellipse cx=\"85.5\" cy=\"42\" rx=\"1.8\" ry=\"4\" fill=\"#fff\" fill-opacity=\"0.65\"/></g>\n        <g class=\"gl-noel-twinkle d3\"><circle cx=\"138\" cy=\"44\" r=\"22\" fill=\"url(#glLbG)\"/><rect x=\"134\" y=\"19\" width=\"8\" height=\"7\" rx=\"1.5\" fill=\"#404040\"/><ellipse cx=\"138\" cy=\"38\" rx=\"6.5\" ry=\"11\" fill=\"#22c55e\"/><ellipse cx=\"135.5\" cy=\"34\" rx=\"1.8\" ry=\"4\" fill=\"#fff\" fill-opacity=\"0.55\"/></g>\n        <g class=\"gl-noel-twinkle d4\"><circle cx=\"188\" cy=\"40\" r=\"22\" fill=\"url(#glLbB)\"/><rect x=\"184\" y=\"15\" width=\"8\" height=\"7\" rx=\"1.5\" fill=\"#404040\"/><ellipse cx=\"188\" cy=\"34\" rx=\"6.5\" ry=\"11\" fill=\"#38bdf8\"/><ellipse cx=\"185.5\" cy=\"30\" rx=\"1.8\" ry=\"4\" fill=\"#fff\" fill-opacity=\"0.6\"/></g>\n        <g class=\"gl-noel-twinkle d2\"><circle cx=\"232\" cy=\"46\" r=\"22\" fill=\"url(#glLbR)\"/><rect x=\"228\" y=\"21\" width=\"8\" height=\"7\" rx=\"1.5\" fill=\"#404040\"/><ellipse cx=\"232\" cy=\"40\" rx=\"6.5\" ry=\"11\" fill=\"#f43f5e\"/><ellipse cx=\"229.5\" cy=\"36\" rx=\"1.8\" ry=\"4\" fill=\"#fff\" fill-opacity=\"0.55\"/></g>\n      </svg>",
    "html": "<svg class=\"noel-garland\" viewBox=\"0 0 260 88\" xmlns=\"http://www.w3.org/2000/svg\">\n  <path d=\"M4 12 Q65 40 130 22 Q195 6 256 26\" fill=\"none\" stroke=\"#525252\" stroke-width=\"2.4\"/>\n  <g class=\"noel-twinkle\"><rect x=\"34\" y=\"21\" width=\"8\" height=\"7\" rx=\"1.5\" fill=\"#404040\"/><ellipse cx=\"38\" cy=\"40\" rx=\"6.5\" ry=\"11\" fill=\"#ef4444\"/></g>\n  <g class=\"noel-twinkle d2\"><rect x=\"84\" y=\"27\" width=\"8\" height=\"7\" rx=\"1.5\" fill=\"#404040\"/><ellipse cx=\"88\" cy=\"46\" rx=\"6.5\" ry=\"11\" fill=\"#facc15\"/></g>\n  <g class=\"noel-twinkle d3\"><rect x=\"134\" y=\"19\" width=\"8\" height=\"7\" rx=\"1.5\" fill=\"#404040\"/><ellipse cx=\"138\" cy=\"38\" rx=\"6.5\" ry=\"11\" fill=\"#22c55e\"/></g>\n  <g class=\"noel-twinkle d4\"><rect x=\"184\" y=\"15\" width=\"8\" height=\"7\" rx=\"1.5\" fill=\"#404040\"/><ellipse cx=\"188\" cy=\"34\" rx=\"6.5\" ry=\"11\" fill=\"#38bdf8\"/></g>\n</svg>",
    "css": ".noel-garland { width: 100%; max-width: 520px; height: auto; }\n.noel-twinkle { animation: svgTwinkle 1.8s ease-in-out infinite alternate; }\n.noel-twinkle.d2 { animation-delay: 0.45s; }\n.noel-twinkle.d3 { animation-delay: 0.9s; }\n.noel-twinkle.d4 { animation-delay: 1.35s; }\n@keyframes svgTwinkle { 0% { opacity: 0.42; } 100% { opacity: 1; } }"
  },
  {
    "id": "noel-snowflake-svg",
    "name": "Bông tuyết Pha lê 6 cánh",
    "category": "noel",
    "catLabel": "Noel",
    "desc": "Hoa tuyết đối xứng tinh xảo xoay chậm nhẹ nhàng, phát ánh xanh băng nổi bật trên nền đen.",
    "previewHtml": "<svg class=\"gl-noel-flake\" width=\"86\" height=\"86\" viewBox=\"0 0 100 100\" fill=\"none\" stroke=\"#bae6fd\" stroke-width=\"2.6\" stroke-linecap=\"round\" xmlns=\"http://www.w3.org/2000/svg\">\n        <g id=\"arm\"><line x1=\"50\" y1=\"50\" x2=\"50\" y2=\"10\"/><path d=\"M50 24 L40 16 M50 24 L60 16 M50 36 L38 28 M50 36 L62 28\"/></g>\n        <use href=\"#arm\" transform=\"rotate(60 50 50)\"/><use href=\"#arm\" transform=\"rotate(120 50 50)\"/>\n        <use href=\"#arm\" transform=\"rotate(180 50 50)\"/><use href=\"#arm\" transform=\"rotate(240 50 50)\"/>\n        <use href=\"#arm\" transform=\"rotate(300 50 50)\"/><circle cx=\"50\" cy=\"50\" r=\"5\" fill=\"#e0f2fe\"/>\n      </svg>",
    "html": "<svg class=\"noel-flake\" width=\"90\" height=\"90\" viewBox=\"0 0 100 100\" fill=\"none\" stroke=\"#bae6fd\" stroke-width=\"2.6\" stroke-linecap=\"round\" xmlns=\"http://www.w3.org/2000/svg\">\n  <g id=\"sfArm\"><line x1=\"50\" y1=\"50\" x2=\"50\" y2=\"10\"/><path d=\"M50 24 L40 16 M50 24 L60 16 M50 36 L38 28 M50 36 L62 28\"/></g>\n  <use href=\"#sfArm\" transform=\"rotate(60 50 50)\"/>\n  <use href=\"#sfArm\" transform=\"rotate(120 50 50)\"/>\n  <use href=\"#sfArm\" transform=\"rotate(180 50 50)\"/>\n  <use href=\"#sfArm\" transform=\"rotate(240 50 50)\"/>\n  <use href=\"#sfArm\" transform=\"rotate(300 50 50)\"/>\n  <circle cx=\"50\" cy=\"50\" r=\"5\" fill=\"#e0f2fe\"/>\n</svg>",
    "css": ".noel-flake {\n  animation: flakeSpin 16s linear infinite;\n  filter: drop-shadow(0 0 8px rgba(125, 211, 252, 0.7));\n}\n@keyframes flakeSpin { to { transform: rotate(360deg); } }"
  },
  {
    "id": "noel-countdown-ui",
    "name": "Khung Đếm ngược Noel",
    "category": "noel",
    "catLabel": "Noel",
    "desc": "Cụm ô số đếm ngược viền vàng kim trên nền đen sang trọng, gắn banner sự kiện rất đẹp.",
    "previewHtml": "<div class=\"gl-noel-countdown\"><div class=\"gl-noel-cd-box\"><strong>04</strong><small>Ngày</small></div><span class=\"gl-noel-cd-sep\">:</span><div class=\"gl-noel-cd-box\"><strong>02</strong><small>Giờ</small></div><span class=\"gl-noel-cd-sep\">:</span><div class=\"gl-noel-cd-box\"><strong>18</strong><small>Phút</small></div><span class=\"gl-noel-cd-sep\">:</span><div class=\"gl-noel-cd-box\"><strong>45</strong><small>Giây</small></div></div>",
    "html": "<div class=\"noel-cd\">\n  <div class=\"cd-box\"><strong>04</strong><small>Ngày</small></div><span class=\"sep\">:</span>\n  <div class=\"cd-box\"><strong>02</strong><small>Giờ</small></div><span class=\"sep\">:</span>\n  <div class=\"cd-box\"><strong>18</strong><small>Phút</small></div><span class=\"sep\">:</span>\n  <div class=\"cd-box\"><strong>45</strong><small>Giây</small></div>\n</div>",
    "css": ".noel-cd {\n  display: inline-flex; align-items: center; gap: 6px; padding: 10px 14px;\n  border-radius: 14px; background: #0d0d0d; border: 1px solid rgba(253,224,71,.4);\n}\n.cd-box {\n  min-width: 40px; padding: 6px; border-radius: 8px; text-align: center;\n  background: linear-gradient(180deg, #1f1f1f, #111111); border: 1px solid #333333; color: #fde047;\n}\n.cd-box strong { display: block; font-size: 15px; }\n.cd-box small { font-size: 9px; color: #d4d4d4; text-transform: uppercase; }\n.sep { color: #ef4444; font-weight: 900; }"
  },
  {
    "id": "noel-gold-text",
    "name": "Chữ Vàng Ánh kim (Gold Foil)",
    "category": "noel",
    "catLabel": "Noel",
    "desc": "Tiêu đề hiệu ứng vàng kim lấp lánh chạy mượt, dùng cho banner Giáng sinh sang trọng.",
    "previewHtml": "<div class=\"gl-noel-gold-text\">MERRY CHRISTMAS</div>",
    "html": "<h2 class=\"noel-gold\">MERRY CHRISTMAS</h2>",
    "css": ".noel-gold {\n  font-size: 26px; font-weight: 900; letter-spacing: 0.08em;\n  background: linear-gradient(90deg, #b45309, #fde047, #fef9c3, #f59e0b, #b45309);\n  background-size: 240% auto; -webkit-background-clip: text; background-clip: text;\n  color: transparent; animation: goldFoil 3.4s linear infinite;\n}\n@keyframes goldFoil { to { background-position: 240% center; } }"
  },
  {
    "id": "noel-ice-btn",
    "name": "Nút Pha lê Băng (Frosted Ice)",
    "category": "noel",
    "catLabel": "Noel",
    "desc": "Nút kính xanh băng mờ kèm vệt sáng lướt qua khi rê chuột.",
    "previewHtml": "<button type=\"button\" class=\"gl-noel-ice-btn\">Khám phá Mùa Đông</button>",
    "html": "<button type=\"button\" class=\"noel-ice-btn\">Khám phá Mùa Đông</button>",
    "css": ".noel-ice-btn {\n  position: relative; overflow: hidden; padding: 11px 24px; border-radius: 12px;\n  border: 1px solid rgba(186,230,253,.75);\n  background: linear-gradient(135deg, rgba(14,165,233,.3), rgba(56,189,248,.14));\n  backdrop-filter: blur(8px); color: #e0f2fe; font-weight: 800; cursor: pointer;\n  box-shadow: 0 0 20px rgba(56,189,248,.28); transition: transform .2s;\n}\n.noel-ice-btn:hover { transform: translateY(-2px); box-shadow: 0 0 26px rgba(56,189,248,.55); }"
  },
  {
    "id": "noel-candy-progress",
    "name": "Thanh Tiến độ Gậy Kẹo",
    "category": "noel",
    "catLabel": "Noel",
    "desc": "Thanh loading sọc đỏ-trắng-xanh lá chuyển động liên tục, đậm chất lễ hội.",
    "previewHtml": "<div class=\"gl-noel-progress\"><div class=\"gl-noel-progress-fill\"></div></div>",
    "html": "<div class=\"noel-progress\">\n  <div class=\"noel-progress-fill\" style=\"width: 78%\"></div>\n</div>",
    "css": ".noel-progress {\n  width: 240px; height: 14px; padding: 2px; border-radius: 9999px;\n  background: #171717; border: 1px solid #333333; overflow: hidden;\n}\n.noel-progress-fill {\n  height: 100%; border-radius: 9999px;\n  background: repeating-linear-gradient(-45deg, #dc2626, #dc2626 9px, #fef2f2 9px, #fef2f2 16px, #16a34a 16px, #16a34a 25px);\n  background-size: 35px 35px; animation: candyBar 1.1s linear infinite;\n}\n@keyframes candyBar { to { background-position: 35px 0; } }"
  },
  {
    "id": "noel-snow-banner",
    "name": "Khung Tuyết rơi Noel (CSS)",
    "category": "noel",
    "catLabel": "Noel",
    "desc": "Banner đêm Giáng sinh với 2 lớp tuyết rơi mượt bằng CSS thuần, không tốn JS.",
    "previewHtml": "<div class=\"gl-noel-snow-box\"><div class=\"gl-noel-snow-layer\"></div><strong>Merry Christmas</strong><small>2026 &bull; Mùa lễ an lành</small></div>",
    "html": "<div class=\"noel-snow-box\">\n  <div class=\"noel-snow-layer\"></div>\n  <strong>Merry Christmas</strong>\n  <small>2026 &bull; Mùa lễ an lành</small>\n</div>",
    "css": ".noel-snow-box {\n  position: relative; width: 320px; height: 150px; border-radius: 14px; overflow: hidden;\n  background: linear-gradient(180deg, #071324 0%, #102a43 60%, #194569 100%);\n  display: flex; flex-direction: column; align-items: center; justify-content: center; color: #fff;\n}\n.noel-snow-layer, .noel-snow-layer::before {\n  content: \"\"; position: absolute; inset: -40px 0 0 0;\n  background-image: radial-gradient(2px 2px at 18px 22px, #fff 95%, transparent), radial-gradient(2.5px 2.5px at 74px 48px, #fff 95%, transparent), radial-gradient(2px 2px at 132px 18px, #fff 95%, transparent);\n  background-size: 220px 110px; animation: snowFall 6s linear infinite; pointer-events: none;\n}\n.noel-snow-layer::before { opacity: 0.55; animation-duration: 9.5s; }\n@keyframes snowFall { from { transform: translateY(0); } to { transform: translateY(110px); } }"
  },
  {
    "id": "noel-candy-btn",
    "name": "Nút Giáng sinh Sọc đỏ",
    "category": "noel",
    "catLabel": "Noel",
    "desc": "Nút bấm lễ hội với sọc kẹo gậy chạy mượt khi rê chuột, hợp làm nút CTA.",
    "previewHtml": "<button type=\"button\" class=\"gl-noel-candy-btn\">Nhận quà Noel</button>",
    "html": "<button type=\"button\" class=\"noel-candy-btn\">Nhận quà Noel</button>",
    "css": ".noel-candy-btn {\n  padding: 11px 24px; border-radius: 9999px; border: 2px solid #fff;\n  background: repeating-linear-gradient(-45deg, #dc2626, #dc2626 10px, #b91c1c 10px, #b91c1c 20px);\n  background-size: 28px 28px; color: #fff; font-weight: 800; cursor: pointer;\n  box-shadow: 0 6px 20px rgba(220,38,38,.45); transition: transform .2s;\n}\n.noel-candy-btn:hover { transform: translateY(-2px); animation: candyMove .8s linear infinite; }\n@keyframes candyMove { to { background-position: 28px 0; } }"
  },
  {
    "id": "noel-badge-ribbon",
    "name": "Nhãn Sự kiện NOEL 2026",
    "category": "noel",
    "catLabel": "Noel",
    "desc": "Huy hiệu đỏ-vàng kim sang trọng dùng đánh dấu ưu đãi hoặc mục Giáng sinh.",
    "previewHtml": "<span class=\"gl-noel-badge\">&#10052; NOEL 2026</span>",
    "html": "<span class=\"noel-badge\">&#10052; NOEL 2026</span>",
    "css": ".noel-badge {\n  display: inline-flex; align-items: center; gap: 7px; padding: 7px 16px; border-radius: 9999px;\n  background: linear-gradient(135deg, #991b1b, #dc2626); border: 1.5px solid #fde047;\n  color: #fef9c3; font-size: 12px; font-weight: 800; letter-spacing: 0.06em;\n}"
  },
  {
    "id": "noel-greeting-card",
    "name": "Thiệp Chúc mừng Giáng sinh",
    "category": "noel",
    "catLabel": "Noel",
    "desc": "Khối thẻ gradient đỏ-xanh lá thông kết hợp viền vàng ánh kim ấm áp.",
    "previewHtml": "<div class=\"gl-noel-card\"><strong>Giáng Sinh An Lành</strong><span>Chúc bạn một mùa lễ ấm áp &amp; trọn vẹn niềm vui!</span></div>",
    "html": "<div class=\"noel-card\">\n  <strong>Giáng Sinh An Lành</strong>\n  <span>Chúc bạn một mùa lễ ấm áp &amp; trọn vẹn niềm vui!</span>\n</div>",
    "css": ".noel-card {\n  width: 240px; padding: 18px 20px; border-radius: 14px;\n  background: linear-gradient(145deg, rgba(153,27,27,.94), rgba(20,83,45,.94));\n  border: 1px solid rgba(253,224,71,.7); color: #fff; text-align: center;\n}\n.noel-card strong { display: block; font-size: 16px; color: #fde047; margin-bottom: 6px; }"
  },
  {
    "id": "noel-gift-hover",
    "name": "Hộp quà Mở nắp khi Rê chuột",
    "category": "noel",
    "catLabel": "Noel",
    "desc": "Biểu tượng hộp quà đỏ nơ vàng, rê chuột vào nắp tự bật mở sinh động.",
    "previewHtml": "<div class=\"gl-noel-gift\" title=\"Rê chuột để mở\"><div class=\"gl-noel-gift-body\"></div><div class=\"gl-noel-gift-lid\"></div></div>",
    "html": "<div class=\"noel-gift\">\n  <div class=\"gift-body\"></div>\n  <div class=\"gift-lid\"></div>\n</div>",
    "css": ".noel-gift { position: relative; width: 64px; height: 58px; cursor: pointer; }\n.gift-body { position: absolute; bottom: 0; left: 4px; width: 56px; height: 40px; border-radius: 6px; background: #dc2626; border: 2px solid #991b1b; }\n.gift-lid { position: absolute; top: 4px; left: 0; width: 64px; height: 16px; border-radius: 5px; background: #ef4444; border: 2px solid #991b1b; transition: transform .3s; transform-origin: left bottom; }\n.noel-gift:hover .gift-lid { transform: translateY(-10px) rotate(-14deg); }"
  },
  {
    "id": "btn-glow",
    "name": "Nút Gradient Phát sáng",
    "category": "buttons",
    "catLabel": "Nút bấm",
    "desc": "Nút chuyển sắc tím-hồng nổi bật, rê chuột nhấc nhẹ và tỏa bóng.",
    "previewHtml": "<button type=\"button\" class=\"gl-btn-glow\">Bắt đầu ngay</button>",
    "html": "<button type=\"button\" class=\"btn-glow\">Bắt đầu ngay</button>",
    "css": ".btn-glow {\n  padding: 11px 24px;\n  border: none;\n  border-radius: 12px;\n  background: linear-gradient(135deg, #6366f1, #a855f7, #ec4899);\n  color: #ffffff;\n  font-weight: 700;\n  font-size: 13px;\n  cursor: pointer;\n  box-shadow: 0 6px 20px rgba(168, 85, 247, 0.45);\n  transition: transform 0.2s ease, box-shadow 0.2s ease;\n}\n.btn-glow:hover {\n  transform: translateY(-2px);\n  box-shadow: 0 10px 28px rgba(168, 85, 247, 0.65);\n}"
  },
  {
    "id": "btn-neon",
    "name": "Nút Viền Neon",
    "category": "buttons",
    "catLabel": "Nút bấm",
    "desc": "Viền xanh cyan sắc nét, rê chuột lấp đầy nền và phát sáng kiểu cyberpunk.",
    "previewHtml": "<button type=\"button\" class=\"gl-btn-neon\">KHÁM PHÁ</button>",
    "html": "<button type=\"button\" class=\"btn-neon\">KHÁM PHÁ</button>",
    "css": ".btn-neon {\n  padding: 10px 22px;\n  border-radius: 10px;\n  border: 2px solid #22d3ee;\n  background: transparent;\n  color: #22d3ee;\n  font-weight: 700;\n  font-size: 13px;\n  letter-spacing: 0.04em;\n  cursor: pointer;\n  transition: background-color 0.2s, color 0.2s, box-shadow 0.2s;\n}\n.btn-neon:hover {\n  background-color: #22d3ee;\n  color: #000000;\n  box-shadow: 0 0 18px rgba(34, 211, 238, 0.65);\n}"
  },
  {
    "id": "btn-3d",
    "name": "Nút Đẩy 3D (Tactile)",
    "category": "buttons",
    "catLabel": "Nút bấm",
    "desc": "Cảm giác nhấn lún xuống thật như phím cơ nhờ bóng đáy cứng.",
    "previewHtml": "<button type=\"button\" class=\"gl-btn-3d\">Nhấn thử tôi</button>",
    "html": "<button type=\"button\" class=\"btn-3d\">Nhấn thử tôi</button>",
    "css": ".btn-3d {\n  padding: 10px 24px;\n  border: none;\n  border-radius: 12px;\n  background: #10b981;\n  color: #ffffff;\n  font-weight: 800;\n  font-size: 13px;\n  cursor: pointer;\n  box-shadow: 0 5px 0 #047857;\n  transition: transform 0.1s ease, box-shadow 0.1s ease;\n}\n.btn-3d:active {\n  transform: translateY(4px);\n  box-shadow: 0 1px 0 #047857;\n}"
  },
  {
    "id": "btn-glass",
    "name": "Nút Kính mờ (Glass)",
    "category": "buttons",
    "catLabel": "Nút bấm",
    "desc": "Trong suốt mờ backdrop-filter, hợp với ảnh nền hoặc nền chấm lưới.",
    "previewHtml": "<button type=\"button\" class=\"gl-btn-glass\">Kính mờ UI</button>",
    "html": "<button type=\"button\" class=\"btn-glass\">Kính mờ UI</button>",
    "css": ".btn-glass {\n  padding: 10px 22px;\n  border-radius: 12px;\n  border: 1px solid rgba(255, 255, 255, 0.28);\n  background: rgba(255, 255, 255, 0.12);\n  backdrop-filter: blur(10px);\n  -webkit-backdrop-filter: blur(10px);\n  color: #ffffff;\n  font-weight: 700;\n  font-size: 13px;\n  cursor: pointer;\n  transition: background 0.2s, transform 0.2s;\n}\n.btn-glass:hover {\n  transform: translateY(-1px);\n  background: rgba(99, 102, 241, 0.25);\n}"
  },
  {
    "id": "btn-pill",
    "name": "Nút Viên thuốc Mũi tên",
    "category": "buttons",
    "catLabel": "Nút bấm",
    "desc": "Mũi tên trượt dài mượt khi rê chuột, rất hợp cho nút kêu gọi hành động.",
    "previewHtml": "<button type=\"button\" class=\"gl-btn-pill\"><span>Xem thêm</span><span>&rarr;</span></button>",
    "html": "<button type=\"button\" class=\"btn-pill\">\n  <span>Xem thêm</span>\n  <span>&rarr;</span>\n</button>",
    "css": ".btn-pill {\n  display: inline-flex;\n  align-items: center;\n  gap: 8px;\n  padding: 10px 20px;\n  border-radius: 9999px;\n  border: none;\n  background: #f97316;\n  color: #ffffff;\n  font-weight: 700;\n  font-size: 13px;\n  cursor: pointer;\n  transition: gap 0.2s ease, background 0.2s ease;\n}\n.btn-pill:hover {\n  gap: 13px;\n  background: #ea580c;\n}"
  },
  {
    "id": "btn-underline",
    "name": "Nút Chữ Gạch chân Động",
    "category": "buttons",
    "catLabel": "Nút bấm",
    "desc": "Tối giản cho thanh menu, đường gạch gradient chạy từ trái sang phải.",
    "previewHtml": "<button type=\"button\" class=\"gl-btn-underline\">Liên kết nổi bật</button>",
    "html": "<button type=\"button\" class=\"btn-underline\">Liên kết nổi bật</button>",
    "css": ".btn-underline {\n  position: relative;\n  background: transparent;\n  border: none;\n  color: inherit;\n  font-weight: 800;\n  font-size: 14px;\n  padding: 6px 4px;\n  cursor: pointer;\n}\n.btn-underline::after {\n  content: \"\";\n  position: absolute;\n  left: 0;\n  bottom: 0;\n  width: 0;\n  height: 2.5px;\n  border-radius: 2px;\n  background: linear-gradient(90deg, #6366f1, #ec4899);\n  transition: width 0.25s ease;\n}\n.btn-underline:hover::after {\n  width: 100%;\n}"
  },
  {
    "id": "card-glass",
    "name": "Thẻ Kính mờ Nổi",
    "category": "effects",
    "catLabel": "Hiệu ứng",
    "desc": "Thẻ nội dung hiệu ứng Glassmorphism hiện đại, gọn nhẹ không dùng JS.",
    "previewHtml": "<div class=\"gl-card-glass\"><strong>Thẻ Glass Card</strong><span>Trong suốt kèm làm mờ nền.</span></div>",
    "html": "<div class=\"card-glass\">\n  <strong>Thẻ Glass Card</strong>\n  <span>Trong suốt kèm làm mờ nền.</span>\n</div>",
    "css": ".card-glass {\n  width: 220px;\n  padding: 16px;\n  border-radius: 14px;\n  background: rgba(255, 255, 255, 0.1);\n  border: 1px solid rgba(255, 255, 255, 0.22);\n  backdrop-filter: blur(12px);\n  -webkit-backdrop-filter: blur(12px);\n  color: #ffffff;\n  font-size: 13px;\n}\n.card-glass strong {\n  display: block;\n  margin-bottom: 4px;\n}"
  },
  {
    "id": "card-border-anim",
    "name": "Viền Chuyển động Gradient",
    "category": "effects",
    "catLabel": "Hiệu ứng",
    "desc": "Viền cầu vồng chạy mượt liên tục quanh khung nội dung.",
    "previewHtml": "<div class=\"gl-card-border-anim\"><div class=\"gl-card-border-inner\">Viền Gradient Động</div></div>",
    "html": "<div class=\"border-anim\">\n  <div class=\"border-inner\">Viền Gradient Động</div>\n</div>",
    "css": ".border-anim {\n  display: inline-block;\n  padding: 2px;\n  border-radius: 14px;\n  background: linear-gradient(90deg, #6366f1, #ec4899, #22d3ee, #6366f1);\n  background-size: 300% 300%;\n  animation: borderFlow 3.5s linear infinite;\n}\n.border-inner {\n  padding: 12px 22px;\n  border-radius: 12px;\n  background: #0a0a0a;\n  color: #ffffff;\n  font-size: 13px;\n  font-weight: 700;\n}\n@keyframes borderFlow {\n  0% { background-position: 0% 50%; }\n  100% { background-position: 300% 50%; }\n}"
  },
  {
    "id": "text-shimmer",
    "name": "Chữ Chuyển sắc Chạy mượt",
    "category": "effects",
    "catLabel": "Hiệu ứng",
    "desc": "Tiêu đề gradient óng ánh chuyển động liên tục, hợp cho hero banner.",
    "previewHtml": "<div class=\"gl-text-shimmer\">TNT OneHub</div>",
    "html": "<h2 class=\"text-shimmer\">TNT OneHub</h2>",
    "css": ".text-shimmer {\n  font-size: 28px;\n  font-weight: 900;\n  letter-spacing: 0.02em;\n  background: linear-gradient(90deg, #6366f1, #ec4899, #f59e0b, #6366f1);\n  background-size: 250% auto;\n  -webkit-background-clip: text;\n  background-clip: text;\n  color: transparent;\n  animation: shimmer 3s linear infinite;\n}\n@keyframes shimmer {\n  to { background-position: 250% center; }\n}"
  },
  {
    "id": "card-lift",
    "name": "Thẻ Nổi & Sáng Viền",
    "category": "effects",
    "catLabel": "Hiệu ứng",
    "desc": "Rê chuột vào thẻ sẽ nâng cao nhẹ, đổi màu viền và tỏa bóng mượt.",
    "previewHtml": "<div class=\"gl-card-lift\"><strong>Rê chuột vào đây</strong><div style=\"opacity:.7;margin-top:4px;\">Hiệu ứng Lift Glow</div></div>",
    "html": "<div class=\"card-lift\">\n  <strong>Rê chuột vào đây</strong>\n  <p>Hiệu ứng Lift Glow</p>\n</div>",
    "css": ".card-lift {\n  width: 200px;\n  padding: 16px;\n  border-radius: 14px;\n  background: #141414;\n  border: 1px solid #2a2a2a;\n  color: #ffffff;\n  transition: transform 0.25s ease, box-shadow 0.25s ease, border-color 0.25s ease;\n}\n.card-lift:hover {\n  transform: translateY(-6px);\n  border-color: #6366f1;\n  box-shadow: 0 14px 28px rgba(99, 102, 241, 0.28);\n}"
  },
  {
    "id": "aurora-blob",
    "name": "Quầng sáng Cực quang",
    "category": "effects",
    "catLabel": "Hiệu ứng",
    "desc": "Khối nền tối với luồng sáng mờ di chuyển chậm đầy chiều sâu.",
    "previewHtml": "<div class=\"gl-aurora-demo\"><span>Aurora Glow</span></div>",
    "html": "<div class=\"aurora-box\">\n  <span>Aurora Glow</span>\n</div>",
    "css": ".aurora-box {\n  position: relative;\n  width: 240px;\n  height: 110px;\n  border-radius: 14px;\n  overflow: hidden;\n  display: flex;\n  align-items: center;\n  justify-content: center;\n  background: #0a0a0a;\n  color: #ffffff;\n  border: 1px solid #262626;\n}\n.aurora-box::before {\n  content: \"\";\n  position: absolute;\n  width: 140px;\n  height: 140px;\n  border-radius: 50%;\n  background: radial-gradient(circle, rgba(99, 102, 241, 0.75), rgba(236, 72, 153, 0.35), transparent 70%);\n  filter: blur(20px);\n  animation: auroraMove 4s ease-in-out infinite alternate;\n}\n.aurora-box span { position: relative; z-index: 1; font-weight: 800; }\n@keyframes auroraMove {\n  from { transform: translate(-40px, -14px); }\n  to { transform: translate(40px, 14px); }\n}"
  },
  {
    "id": "loader-dual",
    "name": "Vòng Xoay Kép",
    "category": "loaders",
    "catLabel": "Tải trang & Nhãn",
    "desc": "Spinner 2 màu đối xứng cực nhẹ, chỉ vài dòng CSS thuần.",
    "previewHtml": "<div class=\"gl-loader-dual\" aria-label=\"Đang tải\"></div>",
    "html": "<div class=\"loader-dual\" aria-label=\"Đang tải\"></div>",
    "css": ".loader-dual {\n  width: 42px;\n  height: 42px;\n  border-radius: 50%;\n  border: 4px solid transparent;\n  border-top-color: #6366f1;\n  border-bottom-color: #ec4899;\n  animation: dualSpin 0.9s linear infinite;\n}\n@keyframes dualSpin {\n  to { transform: rotate(360deg); }\n}"
  },
  {
    "id": "loader-dots",
    "name": "Ba Chấm Nhảy",
    "category": "loaders",
    "catLabel": "Tải trang & Nhãn",
    "desc": "Hiệu ứng loading 3 chấm nối tiếp, hợp cho khung chat hoặc AI phản hồi.",
    "previewHtml": "<div class=\"gl-loader-dots\"><span></span><span></span><span></span></div>",
    "html": "<div class=\"loader-dots\">\n  <span></span><span></span><span></span>\n</div>",
    "css": ".loader-dots {\n  display: inline-flex;\n  gap: 8px;\n}\n.loader-dots span {\n  width: 11px;\n  height: 11px;\n  border-radius: 50%;\n  background: #22d3ee;\n  animation: dotBounce 1.1s infinite ease-in-out;\n}\n.loader-dots span:nth-child(2) { animation-delay: 0.16s; background: #6366f1; }\n.loader-dots span:nth-child(3) { animation-delay: 0.32s; background: #ec4899; }\n@keyframes dotBounce {\n  0%, 80%, 100% { transform: scale(0.55); opacity: 0.5; }\n  40% { transform: scale(1.1); opacity: 1; }\n}"
  },
  {
    "id": "progress-striped",
    "name": "Thanh Tiến trình Sọc Chạy",
    "category": "loaders",
    "catLabel": "Tải trang & Nhãn",
    "desc": "Thanh tiến độ sọc chéo chuyển động mượt, dễ đổi % bằng width.",
    "previewHtml": "<div class=\"gl-progress-track\"><div class=\"gl-progress-bar\"></div></div>",
    "html": "<div class=\"progress-track\">\n  <div class=\"progress-bar\" style=\"width: 72%\"></div>\n</div>",
    "css": ".progress-track {\n  width: 240px;\n  height: 12px;\n  border-radius: 9999px;\n  overflow: hidden;\n  background: rgba(128, 128, 128, 0.25);\n}\n.progress-bar {\n  height: 100%;\n  background: repeating-linear-gradient(\n    -45deg,\n    #6366f1,\n    #6366f1 10px,\n    #818cf8 10px,\n    #818cf8 20px\n  );\n  background-size: 28px 28px;\n  animation: stripeMove 0.9s linear infinite;\n}\n@keyframes stripeMove {\n  to { background-position: 28px 0; }\n}"
  },
  {
    "id": "badge-live",
    "name": "Nhãn LIVE Nhấp nháy",
    "category": "loaders",
    "catLabel": "Tải trang & Nhãn",
    "desc": "Nhãn trạng thái trực tiếp với chấm tròn lan sóng đỏ.",
    "previewHtml": "<span class=\"gl-badge-live\"><i></i>LIVE</span>",
    "html": "<span class=\"badge-live\"><i></i>LIVE</span>",
    "css": ".badge-live {\n  display: inline-flex;\n  align-items: center;\n  gap: 8px;\n  padding: 6px 14px;\n  border-radius: 9999px;\n  background: rgba(239, 68, 68, 0.15);\n  border: 1px solid rgba(239, 68, 68, 0.4);\n  color: #ef4444;\n  font-size: 12px;\n  font-weight: 800;\n  letter-spacing: 0.05em;\n}\n.badge-live i {\n  width: 8px;\n  height: 8px;\n  border-radius: 50%;\n  background: #ef4444;\n  animation: pulseDot 1.3s ease-out infinite;\n}\n@keyframes pulseDot {\n  0% { box-shadow: 0 0 0 0 rgba(239, 68, 68, 0.7); }\n  100% { box-shadow: 0 0 0 10px rgba(239, 68, 68, 0); }\n}"
  },
  {
    "id": "svg-shield",
    "name": "Huy hiệu Khiên Vector SVG",
    "category": "svg",
    "catLabel": "Đồ họa SVG & UI",
    "desc": "Biểu tượng bảo mật sắc nét ở mọi kích thước, dùng trực tiếp trong HTML.",
    "previewHtml": "<svg width=\"58\" height=\"58\" viewBox=\"0 0 64 64\" fill=\"none\" xmlns=\"http://www.w3.org/2000/svg\"><defs><linearGradient id=\"glSh\" x1=\"0\" y1=\"0\" x2=\"64\" y2=\"64\"><stop stop-color=\"#6366f1\"/><stop offset=\"1\" stop-color=\"#22d3ee\"/></linearGradient></defs><path d=\"M32 6L10 15V31C10 45 19.5 55.5 32 59C44.5 55.5 54 45 54 31V15L32 6Z\" fill=\"url(#glSh)\" fill-opacity=\"0.2\" stroke=\"url(#glSh)\" stroke-width=\"3\"/><path d=\"M23 32L29 38L42 25\" stroke=\"#22d3ee\" stroke-width=\"4\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/></svg>",
    "html": "<svg width=\"64\" height=\"64\" viewBox=\"0 0 64 64\" fill=\"none\" xmlns=\"http://www.w3.org/2000/svg\">\n  <defs>\n    <linearGradient id=\"shieldGrad\" x1=\"0\" y1=\"0\" x2=\"64\" y2=\"64\">\n      <stop stop-color=\"#6366f1\"/>\n      <stop offset=\"1\" stop-color=\"#22d3ee\"/>\n    </linearGradient>\n  </defs>\n  <path d=\"M32 6L10 15V31C10 45 19.5 55.5 32 59C44.5 55.5 54 45 54 31V15L32 6Z\"\n        fill=\"url(#shieldGrad)\" fill-opacity=\"0.2\"\n        stroke=\"url(#shieldGrad)\" stroke-width=\"3\"/>\n  <path d=\"M23 32L29 38L42 25\" stroke=\"#22d3ee\" stroke-width=\"4\"\n        stroke-linecap=\"round\" stroke-linejoin=\"round\"/>\n</svg>",
    "css": "/* SVG vector thuần — đổi width/height để phóng to tùy ý không vỡ nét */"
  },
  {
    "id": "svg-wave",
    "name": "Sóng Ngăn cách Section SVG",
    "category": "svg",
    "catLabel": "Đồ họa SVG & UI",
    "desc": "Đường sóng chuyển tiếp giữa hai khối trang web, co giãn 100% chiều rộng.",
    "previewHtml": "<svg viewBox=\"0 0 400 80\" width=\"220\" height=\"44\" preserveAspectRatio=\"none\" xmlns=\"http://www.w3.org/2000/svg\"><path d=\"M0,40 C100,85 200,-5 400,45 L400,80 L0,80 Z\" fill=\"#6366f1\" fill-opacity=\"0.85\"/><path d=\"M0,55 C120,20 260,90 400,50 L400,80 L0,80 Z\" fill=\"#ec4899\" fill-opacity=\"0.55\"/></svg>",
    "html": "<svg class=\"wave-divider\" viewBox=\"0 0 1440 120\" preserveAspectRatio=\"none\" xmlns=\"http://www.w3.org/2000/svg\">\n  <path d=\"M0,60 C360,125 720,-5 1440,65 L1440,120 L0,120 Z\" fill=\"#6366f1\" fill-opacity=\"0.85\"/>\n  <path d=\"M0,82 C420,30 920,130 1440,75 L1440,120 L0,120 Z\" fill=\"#ec4899\" fill-opacity=\"0.55\"/>\n</svg>",
    "css": ".wave-divider {\n  display: block;\n  width: 100%;\n  height: 80px;\n}"
  },
  {
    "id": "kpi-card",
    "name": "Thẻ Thống kê KPI Gọn",
    "category": "svg",
    "catLabel": "Đồ họa SVG & UI",
    "desc": "Khối hiển thị chỉ số dashboard rõ ràng, tương phản cao trên nền tối.",
    "previewHtml": "<div class=\"gl-kpi-card\"><div class=\"gl-kpi-label\">Lượt truy cập</div><div class=\"gl-kpi-val\">12.4K</div><div class=\"gl-kpi-up\">&#9650; +18.2% tuần này</div></div>",
    "html": "<div class=\"kpi-card\">\n  <div class=\"kpi-label\">Lượt truy cập</div>\n  <div class=\"kpi-val\">12.4K</div>\n  <div class=\"kpi-up\">&#9650; +18.2% tuần này</div>\n</div>",
    "css": ".kpi-card {\n  width: 200px;\n  padding: 16px;\n  border-radius: 14px;\n  background: #141414;\n  border: 1px solid #2a2a2a;\n  color: #ffffff;\n}\n.kpi-label { font-size: 12px; opacity: 0.65; }\n.kpi-val { font-size: 24px; font-weight: 900; margin-top: 4px; }\n.kpi-up { font-size: 12px; font-weight: 700; color: #10b981; margin-top: 4px; }"
  },
  {
    "id": "toast-callout",
    "name": "Hộp Thông báo (Toast)",
    "category": "svg",
    "catLabel": "Đồ họa SVG & UI",
    "desc": "Hộp thông báo trạng thái thành công viền trái nổi bật.",
    "previewHtml": "<div class=\"gl-toast-demo\"><span style=\"color:#10b981;\">&#10004;</span><span>Đã sao chép mã nguồn!</span></div>",
    "html": "<div class=\"toast-ok\">\n  <span class=\"toast-icon\">&#10004;</span>\n  <span>Đã sao chép mã nguồn!</span>\n</div>",
    "css": ".toast-ok {\n  display: inline-flex;\n  align-items: center;\n  gap: 10px;\n  padding: 12px 16px;\n  border-radius: 12px;\n  background: #141414;\n  border: 1px solid #2a2a2a;\n  border-left: 4px solid #10b981;\n  color: #ffffff;\n  font-size: 13px;\n  font-weight: 600;\n}\n.toast-icon { color: #10b981; }"
  },
  {
    "id": "noel-velvet-btn",
    "name": "Nút Kính Đỏ Ánh kim",
    "category": "noel",
    "catLabel": "Noel",
    "desc": "Nút đỏ rượu vang viền vàng kim có độ bóng nhẹ, sang trọng cho trang sự kiện.",
    "previewHtml": "<button type=\"button\" class=\"gl-noel-velvet-btn\">Khám phá ưu đãi Noel</button>",
    "html": "<button type=\"button\" class=\"noel-velvet-btn\">Khám phá ưu đãi Noel</button>",
    "css": ".noel-velvet-btn {\n  padding: 11px 24px;\n  border-radius: 12px;\n  border: 1px solid rgba(253, 224, 71, 0.72);\n  background: linear-gradient(135deg, rgba(153, 27, 27, 0.88), rgba(220, 38, 38, 0.78));\n  color: #fef9c3;\n  font-weight: 800;\n  cursor: pointer;\n  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.25), 0 8px 22px rgba(185, 28, 28, 0.45);\n  transition: transform 0.2s ease, box-shadow 0.2s ease;\n}\n.noel-velvet-btn:hover { transform: translateY(-2px); box-shadow: 0 12px 28px rgba(220, 38, 38, 0.65); }"
  },
  {
    "id": "noel-promo-strip",
    "name": "Banner Khuyến mãi Noel",
    "category": "noel",
    "catLabel": "Noel",
    "desc": "Thanh banner ngang đỏ-xanh lá thông kèm nút hành động màu vàng nổi bật.",
    "previewHtml": "<div class=\"gl-noel-promo\"><div class=\"gl-noel-promo-text\"><strong>NOEL 2026</strong><span>Ưu đãi mùa lễ lên tới 50%</span></div><button type=\"button\" class=\"gl-noel-promo-cta\">Xem ngay</button></div>",
    "html": "<div class=\"noel-promo\">\n  <div>\n    <strong>NOEL 2026</strong>\n    <span>Ưu đãi mùa lễ lên tới 50%</span>\n  </div>\n  <button type=\"button\">Xem ngay</button>\n</div>",
    "css": ".noel-promo {\n  display: flex; align-items: center; justify-content: space-between; gap: 16px;\n  padding: 12px 18px; border-radius: 12px;\n  background: linear-gradient(90deg, #7f1d1d, #991b1b, #14532d);\n  border: 1px solid rgba(253, 224, 71, 0.55); color: #ffffff;\n}\n.noel-promo strong { display: block; color: #fde047; font-size: 14px; }\n.noel-promo span { font-size: 12px; opacity: 0.9; }\n.noel-promo button { padding: 7px 14px; border-radius: 8px; border: none; background: #fde047; color: #111; font-weight: 800; cursor: pointer; }"
  },
  {
    "id": "noel-pricing-tier",
    "name": "Thẻ Gói Noel Nổi bật",
    "category": "noel",
    "catLabel": "Noel",
    "desc": "Thẻ hiển thị giá sự kiện nền đen sâu điểm ánh đỏ và nhãn vàng kim.",
    "previewHtml": "<div class=\"gl-noel-tier\"><span class=\"gl-noel-tier-tag\">NOEL SPECIAL</span><div class=\"gl-noel-tier-price\">199.000đ</div><div class=\"gl-noel-tier-desc\">Trọn bộ giao diện mùa lễ 2026</div></div>",
    "html": "<div class=\"noel-tier\">\n  <span class=\"tier-tag\">NOEL SPECIAL</span>\n  <div class=\"tier-price\">199.000đ</div>\n  <p class=\"tier-desc\">Trọn bộ giao diện mùa lễ 2026</p>\n</div>",
    "css": ".noel-tier {\n  width: 240px; padding: 18px; border-radius: 14px;\n  background: linear-gradient(160deg, #160909 0%, #0d0d0d 70%);\n  border: 1px solid rgba(239, 68, 68, 0.55); color: #ffffff;\n}\n.tier-tag {\n  display: inline-block; padding: 3px 10px; border-radius: 9999px;\n  background: rgba(253, 224, 71, 0.16); border: 1px solid rgba(253, 224, 71, 0.55);\n  color: #fde047; font-size: 10px; font-weight: 800;\n}\n.tier-price { font-size: 24px; font-weight: 900; margin-top: 8px; }\n.tier-desc { font-size: 12px; color: #d4d4d4; margin-top: 4px; }"
  },
  {
    "id": "noel-announcement-bar",
    "name": "Thanh Thông báo Đầu trang",
    "category": "noel",
    "catLabel": "Noel",
    "desc": "Dải thông báo mảnh có vệt ánh sáng lướt qua, đặt trên đỉnh website cực gọn.",
    "previewHtml": "<div class=\"gl-noel-topbar\">Chúc mừng Giáng sinh 2026 &bull; Nhập mã NOEL26</div>",
    "html": "<div class=\"noel-topbar\">Chúc mừng Giáng sinh 2026 &bull; Nhập mã NOEL26</div>",
    "css": ".noel-topbar {\n  position: relative; overflow: hidden; padding: 9px 16px; border-radius: 9999px;\n  background: #991b1b; color: #fef9c3; font-size: 13px; font-weight: 700; text-align: center;\n  border: 1px solid rgba(253, 224, 71, 0.45);\n}\n.noel-topbar::after {\n  content: \"\"; position: absolute; inset: 0;\n  background: linear-gradient(90deg, transparent, rgba(255,255,255,.28), transparent);\n  transform: translateX(-100%); animation: topShimmer 2.8s infinite;\n}\n@keyframes topShimmer { to { transform: translateX(100%); } }"
  },
  {
    "id": "noel-glow-frame",
    "name": "Viền Hào quang Đỏ-Vàng-Xanh",
    "category": "noel",
    "catLabel": "Noel",
    "desc": "Khung nội dung viền 3 màu Giáng sinh chuyển động êm ái không tốn JS.",
    "previewHtml": "<div class=\"gl-noel-glow-frame\"><div class=\"gl-noel-glow-inner\">Khung Viền Lễ Hội</div></div>",
    "html": "<div class=\"noel-glow-frame\">\n  <div class=\"noel-glow-inner\">Khung Viền Lễ Hội</div>\n</div>",
    "css": ".noel-glow-frame {\n  display: inline-block; padding: 2px; border-radius: 14px;\n  background: linear-gradient(120deg, #dc2626, #fde047, #16a34a, #dc2626);\n  background-size: 300% 300%; animation: noelGlow 4s ease infinite;\n}\n.noel-glow-inner { padding: 14px 24px; border-radius: 12px; background: #0a0a0a; color: #fff; font-weight: 800; }\n@keyframes noelGlow { 0% { background-position: 0% 50%; } 50% { background-position: 100% 50%; } 100% { background-position: 0% 50%; } }"
  },
  {
    "id": "noel-neon-sign",
    "name": "Chữ Đèn Neon Giáng sinh",
    "category": "noel",
    "catLabel": "Noel",
    "desc": "Tiêu đề phát sáng đỏ neon nổi bật trên nền đen thuần.",
    "previewHtml": "<div class=\"gl-noel-neon-sign\">NOEL 2026</div>",
    "html": "<h2 class=\"noel-neon\">NOEL 2026</h2>",
    "css": ".noel-neon {\n  font-size: 32px; font-weight: 900; letter-spacing: 0.12em; color: #fee2e2;\n  text-shadow: 0 0 8px #ef4444, 0 0 20px #dc2626, 0 0 36px #991b1b;\n  animation: neonPulse 2s ease-in-out infinite alternate;\n}\n@keyframes neonPulse { from { opacity: 0.85; } to { opacity: 1; } }"
  },
  {
    "id": "noel-coupon-ticket",
    "name": "Vé Mã giảm giá Noel",
    "category": "noel",
    "catLabel": "Noel",
    "desc": "Khung mã coupon viền nét đứt vàng kim chia 2 khoang rõ ràng, dễ copy mã.",
    "previewHtml": "<div class=\"gl-noel-coupon\"><div class=\"gl-noel-coupon-left\">GIẢM 30%</div><div class=\"gl-noel-coupon-right\">NOEL2026</div></div>",
    "html": "<div class=\"noel-coupon\">\n  <div class=\"coupon-left\">GIẢM 30%</div>\n  <div class=\"coupon-right\">NOEL2026</div>\n</div>",
    "css": ".noel-coupon {\n  display: inline-flex; align-items: center; border-radius: 12px; overflow: hidden;\n  border: 1.5px dashed #fde047; background: #141414; color: #fff;\n}\n.coupon-left { padding: 10px 14px; background: #b91c1c; font-weight: 900; color: #fef9c3; font-size: 12px; }\n.coupon-right { padding: 10px 14px; font-family: monospace; font-weight: 800; letter-spacing: 0.08em; color: #fde047; }"
  },
  {
    "id": "noel-holiday-toast",
    "name": "Thông báo Toast Mùa Lễ",
    "category": "noel",
    "catLabel": "Noel",
    "desc": "Hộp thông báo tối giản nền đen viền trái vàng kim sắc nét.",
    "previewHtml": "<div class=\"gl-noel-toast\"><strong>Quà Giáng sinh đã sẵn sàng</strong><span>Bấm vào mục Noel để nhận ưu đãi.</span></div>",
    "html": "<div class=\"noel-toast\">\n  <strong>Quà Giáng sinh đã sẵn sàng</strong>\n  <span>Bấm vào mục Noel để nhận ưu đãi.</span>\n</div>",
    "css": ".noel-toast {\n  width: 260px; padding: 12px 15px; border-radius: 12px;\n  background: #111111; border: 1px solid #2e2e2e; border-left: 4px solid #facc15; color: #fff;\n}\n.noel-toast strong { display: block; font-size: 13px; color: #fde047; }\n.noel-toast span { display: block; font-size: 11px; color: #d4d4d4; margin-top: 2px; }"
  },
  {
    "id": "noel-bokeh-backdrop",
    "name": "Nền Bokeh Lễ hội (CSS)",
    "category": "noel",
    "catLabel": "Noel",
    "desc": "Hiệu ứng quầng sáng mờ đỏ-vàng-xanh lá trôi chậm, làm nền hero banner rất đẹp.",
    "previewHtml": "<div class=\"gl-noel-bokeh\"><span>Bokeh Background</span></div>",
    "html": "<div class=\"noel-bokeh\">\n  <span>Nội dung Hero ở đây</span>\n</div>",
    "css": ".noel-bokeh {\n  position: relative; width: 320px; height: 150px; border-radius: 14px; overflow: hidden;\n  background: #080808; border: 1px solid #2a2a2a; display: flex; align-items: center; justify-content: center; color: #fff;\n}\n.noel-bokeh::before, .noel-bokeh::after { content: \"\"; position: absolute; border-radius: 50%; filter: blur(22px); opacity: 0.65; }\n.noel-bokeh::before { width: 120px; height: 120px; background: #dc2626; top: -20px; left: -10px; animation: bokehFloat 5s ease-in-out infinite alternate; }\n.noel-bokeh::after { width: 130px; height: 130px; background: #16a34a; bottom: -24px; right: -10px; box-shadow: -80px -24px 32px rgba(250,204,21,.45); animation: bokehFloat 6s ease-in-out infinite alternate-reverse; }\n.noel-bokeh span { position: relative; z-index: 1; font-weight: 800; }\n@keyframes bokehFloat { from { transform: translate(0, 0); } to { transform: translate(20px, 12px); } }"
  },
  {
    "id": "noel-luxury-frame",
    "name": "Khung Lời chúc Đôi Viền Vàng",
    "category": "noel",
    "catLabel": "Noel",
    "desc": "Khung chữ tối giản hai lớp viền mảnh kiểu thiệp cao cấp, dễ đặt lên banner tối.",
    "previewHtml": "<div class=\"gl-noel-luxury\"><div class=\"gl-noel-luxury-inner\"><strong>Season&#39;s Greetings</strong><small>GIÁNG SINH AN LÀNH &bull; 2026</small></div></div>",
    "html": "<div class=\"noel-luxury\">\n  <div class=\"noel-luxury-inner\">\n    <strong>Season&#39;s Greetings</strong>\n    <small>GIÁNG SINH AN LÀNH &bull; 2026</small>\n  </div>\n</div>",
    "css": ".noel-luxury { display: inline-block; padding: 6px; border-radius: 12px; border: 1px solid rgba(253,224,71,.55); background: #0a0a0a; }\n.noel-luxury-inner { padding: 14px 24px; border-radius: 8px; border: 1px solid rgba(253,224,71,.35); text-align: center; }\n.noel-luxury-inner strong { display: block; font-size: 15px; letter-spacing: 0.14em; text-transform: uppercase; color: #fde047; }\n.noel-luxury-inner small { display: block; font-size: 11px; color: #d4d4d4; margin-top: 4px; letter-spacing: 0.08em; }"
  }
];

  const SKIP_SVG_IDS = new Set([
    'noel-tree-svg',
    'noel-wreath-svg',
    'noel-snowflake-svg',
    'noel-fairy-lights',
    'svg-shield',
    'svg-wave'
  ]);

  const ALL_PACKS = (Array.isArray(window.GL_EXTRA_PACKS) && window.GL_EXTRA_PACKS.length)
    ? window.GL_EXTRA_PACKS
    : GRAPHICS_PACKS;

  const ALL_ITEMS = [
    ...GRAPHICS_ITEMS.filter(it => !SKIP_SVG_IDS.has(it.id) && it.category !== 'svg'),
    ...(Array.isArray(window.GL_EXTRA_ITEMS) ? window.GL_EXTRA_ITEMS : [])
  ];

  window.initGraphicsLibrary = function initGraphicsLibrary() {
    const panel = document.getElementById('panel-graphics-library');
    if (!panel || panel.dataset.glReady === '1') return;
    panel.dataset.glReady = '1';

    const packsGrid = document.getElementById('gl-packs-grid');
    const itemsGrid = document.getElementById('gl-grid');
    const ddWrap = document.getElementById('gl-dd');
    const ddTrigger = document.getElementById('gl-dd-trigger');
    const ddLabel = document.getElementById('gl-dd-label');
    const ddMenu = document.getElementById('gl-dd-menu');
    const backBtn = document.getElementById('gl-back-packs');
    const mitOpen = document.getElementById('gl-mit-open');
    const mitModal = document.getElementById('gl-license-modal');
    const mitClose = document.getElementById('gl-lic-close');
    const mitCopy = document.getElementById('gl-lic-copy');
    const mitText = document.getElementById('gl-lic-text');
    const searchInput = document.getElementById('gl-search');
    const countLabel = document.getElementById('gl-count');
    const stageBtns = panel.querySelectorAll('.gl-stage-btn');

    const modal = document.getElementById('gl-modal');
    const modalTitle = document.getElementById('gl-modal-title');
    const modalStage = document.getElementById('gl-modal-stage');
    const modalCode = document.getElementById('gl-modal-code');
    const modalClose = document.getElementById('gl-modal-close');
    const modalCopy = document.getElementById('gl-modal-copy');
    const codeTabs = panel.querySelectorAll('.gl-code-tab');

    const pgWrap = document.getElementById('gl-pagination');
    const prevBtn = document.getElementById('gl-prev-page');
    const nextBtn = document.getElementById('gl-next-page');
    const pageInfo = document.getElementById('gl-page-info');
    const PAGE_SIZE = 24;

    let currentPack = '';
    let currentStage = 'dark';
    let currentQuery = '';
    let currentPage = 1;
    let activeItem = null;
    let activeCodeTab = 'combined';

    function closeDropdown() {
      ddWrap.classList.remove('is-open');
      ddTrigger.setAttribute('aria-expanded', 'false');
    }

    function updateDropdownUI() {
      const pack = ALL_PACKS.find(p => p.id === currentPack);
      ddLabel.textContent = pack ? pack.name : 'Chọn bộ sưu tập';
      ddMenu.querySelectorAll('.gl-dd-option').forEach(btn => {
        btn.classList.toggle('is-active', btn.dataset.packId === currentPack);
      });
    }

    // Nạp danh sách Bộ vào custom dropdown đẹp (không có mục "Tất cả")
    ALL_PACKS.forEach(p => {
      const n = ALL_ITEMS.filter(it => it.category === p.id).length;
      const opt = document.createElement('button');
      opt.type = 'button';
      opt.className = 'gl-dd-option';
      opt.dataset.packId = p.id;
      opt.setAttribute('role', 'option');

      const left = document.createElement('span');
      left.className = 'gl-dd-left';
      const dot = document.createElement('span');
      dot.className = 'gl-dd-dot';
      dot.style.backgroundColor = p.badgeColor;
      const name = document.createElement('span');
      name.textContent = p.name;
      left.appendChild(dot);
      left.appendChild(name);

      const cnt = document.createElement('span');
      cnt.className = 'gl-dd-count';
      cnt.textContent = `${n}`;

      opt.appendChild(left);
      opt.appendChild(cnt);
      opt.addEventListener('click', () => {
        closeDropdown();
        selectPack(p.id);
      });
      ddMenu.appendChild(opt);
    });

    function copyText(text, triggerBtn, defaultLabel) {
      const done = () => {
        if (window.AppUtils && typeof window.AppUtils.showToast === 'function') {
          window.AppUtils.showToast('Đã sao chép mã nguồn!');
        }
        if (triggerBtn) {
          triggerBtn.textContent = 'Đã chép ✓';
          setTimeout(() => { triggerBtn.textContent = defaultLabel; }, 1400);
        }
      };
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(done).catch(() => {
          if (window.AppUtils && typeof window.AppUtils.fallbackCopy === 'function') {
            window.AppUtils.fallbackCopy(text);
          }
          done();
        });
      } else {
        if (window.AppUtils && typeof window.AppUtils.fallbackCopy === 'function') {
          window.AppUtils.fallbackCopy(text);
        }
        done();
      }
    }

    function getCodeForTab(item, tab) {
      if (tab === 'html') return item.html;
      if (tab === 'css') return item.css;
      const jsHint = item.category === 'inputs' || item.category === 'buttons' || item.category === 'banners'
        ? `\n\n<!-- Gợi ý nối sự kiện JS (tùy chọn) -->\n<script>\n// Gắn addEventListener('click', ...) hoặc 'submit' vào phần tử trên để xử lý logic của bạn.\n</script>`
        : '';
      return `<!-- HTML (dán thẳng vào trang web của bạn) -->\n${item.html}\n\n<style>\n/* Dễ dàng đổi màu / kích thước ngay trong các thuộc tính bên dưới */\n${item.css}\n</style>${jsHint}`;
    }

    function updateModalCode() {
      if (!activeItem) return;
      modalCode.textContent = getCodeForTab(activeItem, activeCodeTab);
      codeTabs.forEach(t => t.classList.toggle('is-active', t.dataset.glTab === activeCodeTab));
    }

    function openModal(item) {
      activeItem = item;
      activeCodeTab = 'combined';
      modalTitle.textContent = `${item.name} — ${item.catLabel}`;
      modalStage.className = `gl-stage gl-modal-stage gl-stage-${currentStage}`;
      modalStage.innerHTML = item.previewHtml;
      updateModalCode();
      modal.classList.add('is-open');
    }

    function closeModal() {
      modal.classList.remove('is-open');
      activeItem = null;
    }

    function selectPack(packId) {
      currentPack = packId || '';
      updateDropdownUI();
      searchInput.value = '';
      currentQuery = '';
      currentPage = 1;
      render();
    }

    function renderPacks() {
      const q = currentQuery.trim().toLowerCase();
      const matched = ALL_PACKS.filter(p =>
        !q || p.name.toLowerCase().includes(q) || p.desc.toLowerCase().includes(q) || p.badge.toLowerCase().includes(q)
      );
      packsGrid.classList.remove('gl-hidden');
      itemsGrid.classList.add('gl-hidden');
      backBtn.classList.add('gl-hidden');
      if (pgWrap) pgWrap.classList.add('gl-hidden');
      countLabel.textContent = `${matched.length} bộ sưu tập • Tổng cộng ${ALL_ITEMS.length} mẫu`;
      packsGrid.textContent = '';

      if (matched.length === 0) {
        const empty = document.createElement('div');
        empty.className = 'gl-empty';
        empty.textContent = 'Không tìm thấy bộ sưu tập phù hợp.';
        packsGrid.appendChild(empty);
        return;
      }

      matched.forEach(p => {
        const n = ALL_ITEMS.filter(it => it.category === p.id).length;
        const card = document.createElement('button');
        card.type = 'button';
        card.className = 'gl-pack-card gl-pack-' + p.id;
        card.dataset.packId = p.id;
        const isNoelPack = /noel|giang|christmas/i.test(p.id + ' ' + p.name);
        if (isNoelPack) card.classList.add('gl-pack-is-noel');

        const swatch = document.createElement('div');
        swatch.className = 'gl-pack-swatch';
        swatch.style.background = p.swatch;

        const top = document.createElement('div');
        top.className = 'gl-pack-top';
        const badge = document.createElement('span');
        badge.className = 'gl-pack-badge';
        badge.style.backgroundColor = p.badgeColor;
        badge.textContent = p.badge;
        const cnt = document.createElement('span');
        cnt.className = 'gl-pack-count';
        cnt.textContent = `${n} mẫu`;
        top.appendChild(badge);
        top.appendChild(cnt);

        const title = document.createElement('h3');
        title.className = 'gl-pack-name';
        title.textContent = p.name;

        const desc = document.createElement('p');
        desc.className = 'gl-pack-desc';
        desc.textContent = p.desc;

        const footer = document.createElement('div');
        footer.className = 'gl-pack-footer';
        const openTxt = document.createElement('span');
        openTxt.textContent = 'Mở bộ sưu tập';
        const arrow = document.createElement('span');
        arrow.textContent = '→';
        footer.appendChild(openTxt);
        footer.appendChild(arrow);

        card.appendChild(swatch);
        card.appendChild(top);
        if (isNoelPack) {
          const decor = document.createElement('div');
          decor.className = 'gl-noel-code-decor';
          decor.setAttribute('aria-hidden', 'true');
          decor.innerHTML = [
            '<div class="gl-noel-snow-clip"><div class="gl-noel-snow-layer"></div><div class="gl-noel-snow-layer gl-noel-snow-slow"></div><span class="gl-noel-snow-flake-dot f1">&#10052;</span><span class="gl-noel-snow-flake-dot f2">&#10053;</span><span class="gl-noel-snow-flake-dot f3">&#10052;</span><span class="gl-noel-snow-flake-dot f4">&#10053;</span></div>',
            // Mũ Noel vẽ gọn mượt ôm đúng góc trên trái
            '<svg class="gl-noel-hat-exact" viewBox="0 0 64 56" fill="none">',
            '<path d="M10 38 C12 16, 30 6, 49 24 L26 35 C20 38, 14 40, 10 38 Z" fill="#dc2626" stroke="#991b1b" stroke-width="1.6" stroke-linejoin="round"/>',
            '<path d="M17 26 C24 14, 34 12, 42 20" stroke="#fca5a5" stroke-width="2" stroke-linecap="round" opacity="0.5"/>',
            '<path d="M22 33 C31 24, 44 21, 52 24 C55 25, 56 29, 53 31 C45 29, 34 32, 26 39 C22 41, 19 37, 22 33 Z" fill="#ffffff" stroke="#94a3b8" stroke-width="1.4"/>',
            '<circle cx="11" cy="40" r="6.5" fill="#ffffff" stroke="#94a3b8" stroke-width="1.4"/>',
            '</svg>',
            // Dây đèn nhỏ võng ở giữa mép trên
            '<svg class="gl-noel-garland" viewBox="0 0 160 28" fill="none">',
            '<path d="M4 2 Q80 26 156 2" stroke="#166534" stroke-width="1.5" stroke-linecap="round"/>',
            '<circle cx="30" cy="11" r="3.4" fill="#16a34a" stroke="#14532d" stroke-width="0.8"/>',
            '<circle cx="56" cy="16" r="3.4" fill="#dc2626" stroke="#991b1b" stroke-width="0.8"/>',
            '<circle cx="80" cy="18" r="3.4" fill="#facc15" stroke="#ca8a04" stroke-width="0.8"/>',
            '<circle cx="104" cy="16" r="3.4" fill="#38bdf8" stroke="#0284c7" stroke-width="0.8"/>',
            '<circle cx="130" cy="11" r="3.4" fill="#dc2626" stroke="#991b1b" stroke-width="0.8"/>',
            '</svg>',
            // Lá tầm gửi & 3 quả đỏ góc trên phải
            '<svg class="gl-noel-holly-exact" viewBox="0 0 56 44" fill="none">',
            '<path d="M28 20 C22 10, 12 8, 6 12 C10 18, 8 24, 14 26 C18 22, 23 22, 28 20 Z" fill="#15803d" stroke="#052e16" stroke-width="1.2" stroke-linejoin="round"/>',
            '<path d="M28 20 C34 10, 44 8, 50 12 C46 18, 48 24, 42 26 C38 22, 33 22, 28 20 Z" fill="#16a34a" stroke="#052e16" stroke-width="1.2" stroke-linejoin="round"/>',
            '<path d="M28 20 L13 15 M28 20 L43 15" stroke="#86efac" stroke-width="1" stroke-linecap="round" opacity="0.55"/>',
            '<circle cx="24" cy="24" r="4" fill="#dc2626" stroke="#7f1d1d" stroke-width="1"/>',
            '<circle cx="32" cy="24" r="4" fill="#dc2626" stroke="#7f1d1d" stroke-width="1"/>',
            '<circle cx="28" cy="19" r="4" fill="#ef4444" stroke="#7f1d1d" stroke-width="1"/>',
            '</svg>',
            // Hộp quà đỏ nhỏ gọn góc dưới trái (không chạm chữ)
            '<svg class="gl-noel-gift-exact" viewBox="0 0 40 42" fill="none">',
            '<rect x="6" y="16" width="28" height="22" rx="2.5" fill="#dc2626" stroke="#7f1d1d" stroke-width="1.4"/>',
            '<rect x="4" y="11" width="32" height="7" rx="2" fill="#ef4444" stroke="#7f1d1d" stroke-width="1.4"/>',
            '<rect x="17" y="11" width="6" height="27" fill="#facc15"/>',
            '<path d="M20 11 C15 3, 9 6, 13 11 Z" fill="#facc15" stroke="#ca8a04" stroke-width="1"/>',
            '<path d="M20 11 C25 3, 31 6, 27 11 Z" fill="#fde047" stroke="#ca8a04" stroke-width="1"/>',
            '</svg>',
            // Bông tuyết trắng đặt lệch trái mũi tên (không đè lên →)
            '<svg class="gl-noel-flake-lg" viewBox="0 0 40 40" fill="none" stroke="rgba(255,255,255,0.92)" stroke-width="1.8" stroke-linecap="round">',
            '<g transform="translate(20 20)">',
            '<path d="M0-14V14M-12.1-7L12.1 7M-12.1 7L12.1-7"/>',
            '<path d="M-3-9L0-12L3-9M-3 9L0 12L3 9M-9-2.5L-10.5-6.5L-6.5-7M9 2.5L10.5 6.5L6.5 7M-9 2.5L-10.5 6.5L-6.5 7M9-2.5L10.5-6.5L6.5-7"/>',
            '</g>',
            '</svg>',
            '<svg class="gl-noel-flake-sm" viewBox="0 0 24 24" fill="#eab308" opacity="0.65">',
            '<path d="M12 2 L14.2 9.8 L22 12 L14.2 14.2 L12 22 L9.8 14.2 L2 12 L9.8 9.8 Z"/>',
            '</svg>'
          ].join('');
          card.appendChild(decor);
        }
        if (!isNoelPack) {
          const previewMap = {
            buttons: '<div class="gl-mini-ui"><span class="gl-mini-btn-fill"></span><span class="gl-mini-btn-out"></span></div>',
            effects: '<div class="gl-mini-ui"><span class="gl-mini-orb"></span><span class="gl-mini-card-line"></span></div>',
            typography: '<div class="gl-mini-ui"><span class="gl-mini-aa">Aa</span><span class="gl-mini-sublines"><i></i><i></i></span></div>',
            cards: '<div class="gl-mini-ui"><span class="gl-mini-tile"></span><span class="gl-mini-tile"></span></div>',
            loaders: '<div class="gl-mini-ui"><span class="gl-mini-ring"></span><span class="gl-mini-dots"><i></i><i></i><i></i></span></div>',
            badges: '<div class="gl-mini-ui"><span class="gl-mini-pill">NEW</span><span class="gl-mini-pill is-dot">• LIVE</span></div>',
            backgrounds: '<div class="gl-mini-ui"><span class="gl-mini-grid"></span></div>',
            inputs: '<div class="gl-mini-ui"><span class="gl-mini-input"></span><span class="gl-mini-toggle"></span></div>',
            banners: '<div class="gl-mini-ui"><span class="gl-mini-ticket"></span></div>'
          };
          const pv = document.createElement('div');
          pv.className = 'gl-pack-preview';
          pv.innerHTML = previewMap[p.id] || '<div class="gl-mini-ui"><span class="gl-mini-tile"></span></div>';
          card.appendChild(pv);
        }
        card.appendChild(title);
        card.appendChild(desc);
        card.appendChild(footer);
        card.addEventListener('click', () => selectPack(p.id));
        packsGrid.appendChild(card);
      });
    }

    function renderItemsInPack() {
      const pack = ALL_PACKS.find(p => p.id === currentPack);
      const q = currentQuery.trim().toLowerCase();
      const inPack = ALL_ITEMS.filter(it => it.category === currentPack);
      const filtered = inPack.filter(it =>
        !q || it.name.toLowerCase().includes(q) || it.desc.toLowerCase().includes(q)
      );

      packsGrid.classList.add('gl-hidden');
      itemsGrid.classList.remove('gl-hidden');
      backBtn.classList.remove('gl-hidden');
      countLabel.textContent = `${pack ? pack.name : ''} • Đang hiển thị ${filtered.length} / ${inPack.length} mẫu`;
      itemsGrid.textContent = '';

      if (filtered.length === 0) {
        const empty = document.createElement('div');
        empty.className = 'gl-empty';
        empty.textContent = 'Không tìm thấy mẫu phù hợp trong bộ này.';
        itemsGrid.appendChild(empty);
        return;
      }

      const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
      if (currentPage > totalPages) currentPage = totalPages;
      if (currentPage < 1) currentPage = 1;
      const start = (currentPage - 1) * PAGE_SIZE;
      const pageItems = filtered.slice(start, start + PAGE_SIZE);
      if (pgWrap) {
        pgWrap.classList.toggle('gl-hidden', filtered.length <= PAGE_SIZE);
        pageInfo.textContent = `Trang ${currentPage} / ${totalPages} (${filtered.length} mẫu)`;
        prevBtn.disabled = currentPage <= 1;
        nextBtn.disabled = currentPage >= totalPages;
      }

      pageItems.forEach(item => {
        const card = document.createElement('article');
        card.className = 'gl-card';

        const stage = document.createElement('div');
        stage.className = `gl-stage gl-stage-${currentStage}`;
        stage.innerHTML = item.previewHtml;

        const body = document.createElement('div');
        body.className = 'gl-card-body';

        const meta = document.createElement('div');
        meta.className = 'gl-card-meta';
        const tag = document.createElement('span');
        tag.className = 'gl-cat-tag';
        tag.textContent = item.catLabel;
        meta.appendChild(tag);

        const title = document.createElement('h4');
        title.className = 'gl-card-name';
        title.textContent = item.name;

        const desc = document.createElement('p');
        desc.className = 'gl-card-desc';
        desc.textContent = item.desc;

        const actions = document.createElement('div');
        actions.className = 'gl-card-actions';

        const viewBtn = document.createElement('button');
        viewBtn.type = 'button';
        viewBtn.className = 'gl-btn-action gl-primary';
        viewBtn.textContent = 'Xem & Lấy mã';
        viewBtn.addEventListener('click', () => openModal(item));

        const quickCopyBtn = document.createElement('button');
        quickCopyBtn.type = 'button';
        quickCopyBtn.className = 'gl-btn-action';
        quickCopyBtn.textContent = 'Chép nhanh';
        quickCopyBtn.addEventListener('click', () => {
          copyText(getCodeForTab(item, 'combined'), quickCopyBtn, 'Chép nhanh');
        });

        actions.appendChild(viewBtn);
        actions.appendChild(quickCopyBtn);
        body.appendChild(meta);
        body.appendChild(title);
        body.appendChild(desc);
        body.appendChild(actions);
        card.appendChild(stage);
        card.appendChild(body);
        itemsGrid.appendChild(card);
      });
    }

    function render() {
      if (!currentPack) renderPacks();
      else renderItemsInPack();
    }

    ddTrigger.addEventListener('click', e => {
      e.stopPropagation();
      const willOpen = !ddWrap.classList.contains('is-open');
      ddWrap.classList.toggle('is-open', willOpen);
      ddTrigger.setAttribute('aria-expanded', String(willOpen));
    });
    document.addEventListener('click', e => {
      if (!ddWrap.contains(e.target)) closeDropdown();
    });
    if (mitOpen && mitModal) {
      mitOpen.addEventListener('click', () => mitModal.classList.add('is-open'));
      mitClose.addEventListener('click', () => mitModal.classList.remove('is-open'));
      mitModal.addEventListener('click', e => {
        if (e.target === mitModal) mitModal.classList.remove('is-open');
      });
      mitCopy.addEventListener('click', () => {
        copyText(mitText.textContent, mitCopy, 'Sao chép giấy phép');
      });
    }
    backBtn.addEventListener('click', () => selectPack(''));
    if (prevBtn && nextBtn) {
      prevBtn.addEventListener('click', () => {
        if (currentPage > 1) { currentPage--; renderItemsInPack(); }
      });
      nextBtn.addEventListener('click', () => {
        currentPage++;
        renderItemsInPack();
      });
    }

    stageBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        currentStage = btn.dataset.glStage;
        stageBtns.forEach(b => b.classList.toggle('is-active', b === btn));
        panel.querySelectorAll('.gl-stage').forEach(el => {
          el.classList.toggle('gl-stage-dark', currentStage === 'dark');
          el.classList.toggle('gl-stage-light', currentStage === 'light');
        });
      });
    });

    searchInput.addEventListener('input', () => {
      currentQuery = searchInput.value;
      currentPage = 1;
      render();
    });

    codeTabs.forEach(tab => {
      tab.addEventListener('click', () => {
        activeCodeTab = tab.dataset.glTab;
        updateModalCode();
      });
    });

    modalCopy.addEventListener('click', () => {
      if (!activeItem) return;
      copyText(getCodeForTab(activeItem, activeCodeTab), modalCopy, 'Sao chép mã');
    });

    modalClose.addEventListener('click', closeModal);
    modal.addEventListener('click', e => {
      if (e.target === modal) closeModal();
    });
    document.addEventListener('keydown', e => {
      if (e.key === 'Escape') { closeDropdown(); if (modal.classList.contains('is-open')) closeModal(); if (mitModal && mitModal.classList.contains('is-open')) mitModal.classList.remove('is-open'); }
    });


    // Cho phép tương tác thật (bật/tắt toggle, bấm thử nút) ngay trong khung xem trước
    panel.addEventListener('click', e => {
      const stage = e.target.closest('.gl-stage');
      if (!stage) return;
      const tgl = e.target.closest('[data-gl-toggle]');
      if (tgl) {
        const isOff = tgl.classList.toggle('is-off');
        tgl.setAttribute('aria-checked', String(!isOff));
        return;
      }
      const btn = e.target.closest('button');
      if (btn && window.AppUtils && typeof window.AppUtils.showToast === 'function') {
        const txt = (btn.textContent || 'Nút').trim().slice(0, 24);
        window.AppUtils.showToast(`Bạn vừa bấm thử: "${txt}"`);
      }
    });

    render();
  };
})();
