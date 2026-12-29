# TNT OneHub v2.0

Nền tảng tiện ích web tĩnh đa năng do **TNT MemeForgeStudio** phát triển (© 2026) — **100% miễn phí**, không cần đăng nhập, chạy trực tiếp trong trình duyệt (phần lớn xử lý tạm trên RAM, không gửi dữ liệu người dùng lên máy chủ).

## Điểm nổi bật
- **40 tiện ích tích hợp**: Tìm Website Nhanh (**100.000+ web sạch**), Kho **20.000 AI Pro Skill Set**, Dịch thuật, Banana 3 Prompt Studio, Ghi âm & Quay Video tách chế độ (Stereo 48 kHz), **Đĩa Nghe Nhạc (TNT Vinyl Studio)** xuất `.tntdisc` / `.html` offline, Vẽ Mỹ thuật, Pixel Art, Code Sandbox, Ghép/Cắt PDF, Bảng tính & Biểu đồ, Tài chính, Đếm ngược, Giờ Thế giới, Thói quen 7 Ngày, Tính BMI/Nước/Calo, Chia Tiền Nhóm, Thư viện Đồ họa (MIT)...
- **Hệ thống 20 ngôn ngữ tách file riêng (`js/i18n/`)**:
  - `js/i18n/index.js` — file mẹ tự nhận diện ngôn ngữ/múi giờ, nạp động (lazy-load) không tải lại trang.
  - `js/i18n/langs/vi.js` 🇻🇳 Tiếng Việt (chủ đạo), `en.js` 🇺🇸 English (100% làm ngôn ngữ quốc tế dự phòng), cùng 18 file ngôn ngữ riêng khác (có lá cờ Emoji, hỗ trợ `RTL` cho tiếng Ả Rập).
- **Bảng chuột phải / nhấn giữ thông minh (`js/contextMenu.js`)**: Dán 2 kiểu trong ô nhập/tìm kiếm, chụp màn hình PNG, đo tốc độ mạng nhanh bằng vòng tròn SVG (Đỏ/Cam/Vàng/Xanh), đổi Sáng/Tối đồng bộ.
- **Thanh tab kiểu trình duyệt**: Lăn chuột ngang, kéo thả chuột trái, vuốt chạm và nút mũi tên `‹` / `›` tự hiện khi tràn.
- **Cấu hình hiệu năng (Thấp / Bình thường / Cao)**: Chọn trong **Cài đặt → Giao diện** để tối ưu RAM/GPU và tự tải lại trang sạch khi đổi mức.
- **TNT Security Shield v1.0.0**: Tích hợp trong **Cài đặt → Quyền & Bảo mật**, tự quét giao thức, CSP, `localStorage`, liên kết `http://`, inline handler và quyền thiết bị.
- **Dark Mode đen thuần trung tính** & **CSP chặt** (không dùng `eval` hay `new Function`).

## Cấu trúc thư mục
- `index.html` — Giao diện chính (40 tiện ích).
- `css/` — Các stylesheet tách riêng (`style.css`, `workspace-shell.css`, `context-menu.css`, `custom-select.css`, `vinyl-player.css`, `i18n.css`).
- `js/` — Mã nguồn chính, `js/tools/` (module từng tiện ích), `js/data/` (100.000 web & 20.000 Skill), `js/i18n/` (file mẹ + `langs/` 20 file nước riêng).
- `assets/` — Logo thương hiệu TNT OneHub.
- `_headers` — Cấu hình HTTP security headers (dành cho **Cloudflare Pages**).
- `.nojekyll` — Giúp **GitHub Pages** phục vụ file tĩnh sạch không qua Jekyll.
- `.gitignore` — Bỏ qua file rác hệ điều hành, IDE và khóa bí mật.
- `LICENSE` — Giấy phép **MIT License**.

## Đưa lên GitHub & GitHub Pages
1. Tạo repository mới trên GitHub (ví dụ: `tnt-onehub`).
2. Giải nén toàn bộ thư mục này vào repo rồi đẩy lên nhánh `main`:
   ```bash
   git init
   git add .
   git commit -m "Release TNT OneHub v2.0"
   git branch -M main
   git remote add origin https://github.com/tntmemeforgestudio/tnt-onehub.git
   git push -u origin main
   ```
3. Bật **GitHub Pages**: vào **Settings → Pages → Build and deployment → Source: Deploy from a branch**, chọn **`main`** và thư mục **`/ (root)`**, bấm **Save**.
4. (Tùy chọn) Nếu dùng **Cloudflare Pages**, chỉ cần kết nối trực tiếp cùng repo GitHub đó — Cloudflare sẽ tự nhận `_headers` để áp dụng đầy đủ CSP bảo mật.

## Bảo mật
- Bật **2FA** cho GitHub và Cloudflare.
- Không commit mật khẩu, API key hoặc file `.pem` / `.env`.
- Bản quyền: **MIT License** — © 2026 **TNT MemeForgeStudio**.

## Hỗ trợ & Tài liệu

- Trang trợ giúp & tài liệu chính thức: https://tnt-help-docs.pages.dev/
- Mã nguồn mở (MIT): https://github.com/tntmemeforgestudio/tnt-onehub
