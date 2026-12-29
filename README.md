<div align="center"> <img src="assets/logo.png" alt="TNT OneHub Logo" width="88" height="88" /> <h1>TNT OneHub</h1> <p><strong>Nền tảng tiện ích web tĩnh đa năng phía trình duyệt (by TNT MemeForgeStudio)</strong></p> <p> Miễn phí · Không đăng nhập · Chạy trực tiếp trên trình duyệt (client-side) · Hỗ trợ 20 ngôn ngữ </p>

<p> <a href="https://tnt-onehub.pages.dev/"><strong>Mở TNT OneHub</strong></a> · <a href="https://tnt-help-docs.pages.dev/">Trang chủ Hỗ trợ</a> · <a href="https://tnt-help-docs.pages.dev/#/onehub/docs">Tài liệu kỹ thuật</a> · <a href="https://tnt-help-docs.pages.dev/#/onehub/support">Khắc phục lỗi</a> · <a href="https://tnt-help-docs.pages.dev/#/privacy">Chính sách bảo mật</a> · <a href="https://github.com/tntmemeforgestudio/tnt-onehub/issues">Báo lỗi (Issues)</a> </p>

<p> <img src="https://img.shields.io/badge/license-MIT-blue?style=flat-square" alt="MIT License" /> <a href="https://tnt-onehub.pages.dev/"><img src="https://img.shields.io/badge/live-tnt--onehub.pages.dev-0b57d0?style=flat-square" alt="Live App" /></a> <img src="https://img.shields.io/badge/release-v2.0-111827?style=flat-square" alt="Release v2.0" /> <img src="https://img.shields.io/badge/architecture-static%20client--side-0f766e?style=flat-square" alt="Static Client-Side" /> <img src="https://img.shields.io/badge/i18n-20%20languages-4338ca?style=flat-square" alt="20 Languages" /> <img src="https://img.shields.io/badge/backend-none-52525b?style=flat-square" alt="No Backend" /> </p> </div>

Lưu ý quan trọng trước khi sử dụng (tránh mất dữ liệu & hiểu nhầm tính năng):

Không có máy chủ lưu trữ tài khoản: toàn bộ ghi chú, danh sách việc cần làm, lịch, thói quen, tab đang mở và cài đặt đều lưu cục bộ trong localStorage của trình duyệt (14 khóa). Nếu bạn xóa dữ liệu duyệt web hoặc mở tab ẩn danh, dữ liệu đó sẽ mất — hãy chủ động sao lưu định kỳ trong Cài đặt → Dữ liệu & Lưu trữ.

Quyền thiết bị cần HTTPS hoặc localhost: Micro, Camera, Quay màn hình, Clipboard và PWA/Service Worker chỉ hoạt động trong ngữ cảnh bảo mật (https:// hoặc http://localhost), không chạy đầy đủ khi mở trực tiếp tệp file://.

Kết nối bên thứ ba (tùy chọn theo công cụ): phần lớn tiện ích xử lý ngay trên RAM, nhưng một số tính năng có gọi dịch vụ ngoài đã khai báo công khai trong _headers (dịch thuật, tỷ giá, đo tốc độ mạng, nhúng YouTube/Vimeo và CDN tải thư viện).

Phần mềm cung cấp nguyên trạng (MIT): không đi kèm bảo đảm tuyệt đối; nếu gặp lỗi, vui lòng mở Issue kèm trình duyệt, bước tái hiện và ảnh chụp màn hình (tránh gửi thông tin cá nhân nhạy cảm).

Tổng quan

TNT OneHub v2.0 là bộ công cụ web tĩnh do TNT MemeForgeStudio phát triển (© 2026) và phát hành theo Giấy phép MIT. Dự án tập trung vào tốc độ, khả năng dùng ngay không cần tạo tài khoản, giao diện Sáng / Tối thuần đen (#000000), thanh tab kéo thả, menu chuột phải thông minh và bảng điều khiển khắc phục lỗi tích hợp sẵn.

Theo bản mã nguồn kiểm toán hiện tại:

101–102 tệp tĩnh, gồm 46 module trong js/tools/ và 80 tệp JavaScript vượt qua kiểm tra cú pháp node --check.

5 nhóm / 39 công cụ hiển thị trên thanh điều hướng (cộng Trang chủ & Cài đặt = 41 mục; README cũ ghi tròn 40 tiện ích).

20 gói ngôn ngữ tách riêng trong js/i18n/langs/ (ar, de, en, es, fr, hi, id, it, ja, ko, nl, pl, pt, ru, sv, th, tr, vi, zh-CN, zh-TW), hỗ trợ RTL cho tiếng Ả Rập.

TNT Security Shield v1.0.0 tích hợp sẵn trong Cài đặt → Quyền & Bảo mật.

Bắt đầu nhanh

1. Chạy thử trên máy (Local)

Khuyến nghị mở qua máy chủ tĩnh cục bộ thay vì nhấp đúp mở file://:

git clone https://github.com/tntmemeforgestudio/tnt-onehub.git
cd tnt-onehub
python3 -m http.server 8080

Sau đó mở http://localhost:8080 trong trình duyệt.

2. Tự triển khai (Deploy miễn phí)

Cloudflare Pages: kéo thả thư mục dự án (hoặc kết nối kho GitHub này). Dự án đã kèm sẵn _headers cấu hình HTTP security headers chuẩn cho Cloudflare Pages.

GitHub Pages: bật Pages từ nhánh main (đã có sẵn tệp .nojekyll).

(Lưu ý: nếu muốn dùng tên miền hoặc đường dẫn gọn không kèm tên cá nhân, ưu tiên *.pages.dev hoặc tên miền riêng.)

Khắc phục lỗi tích hợp sẵn

Mở Cài đặt → Khắc phục lỗi để chạy bảng điều khiển với 16 lệnh thực tế:

Nhóm

Lệnh

Kiểm tra & quét

help, status, scan, logs, about

Bộ nhớ & lưu trữ

check storage, repair storage

Quyền, mạng & ngữ cảnh

check perms, check net, check context

Sửa nhanh theo công cụ

fix all, fix <tool-id>

Đặt lại & dọn dẹp

reset ui, reset media, reset all --confirm, clear

Hướng dẫn xử lý chi tiết cho 7 lỗi thường gặp (cache bản cũ sw.js, quyền Micro/Camera/Clipboard, lỗi dịch MyMemory, Video HD/nhúng, hỏng localStorage, triển khai & _headers, giảm lag) xem tại Trung tâm Hỗ trợ TNT OneHub.

Bảo mật, quyền riêng tư & mạng ngoài

Không cookie theo dõi, không backend nhận dữ liệu cá nhân.

Service Worker (sw.js) chỉ cache tài nguyên cùng nguồn (same-origin).

Danh sách miền bên ngoài khai báo trong _headers: api.mymemory.translated.net (dịch thuật), open.er-api.com (tỷ giá), speed.cloudflare.com (đo tốc độ mạng), www.youtube-nocookie.com, player.vimeo.com (nhúng video), và 3 CDN (cdn.tailwindcss.com, unpkg.com, cdnjs.cloudflare.com).

Lưu ý minh bạch kiểm toán: một số script CDN hiện chưa gắn SRI integrity và còn vài liên kết cũ dùng http:// trong danh mục website js/data.js.

Đọc đầy đủ tại Chính sách bảo mật.

Cấu trúc thư mục chính

tnt-onehub/
├── index.html          # Khung giao diện chính & thanh điều hướng 5 nhóm công cụ
├── css/                # Các stylesheet tách riêng (style, settings, shell, theme, i18n...)
├── js/
│   ├── tools/          # 46 module tiện ích tách biệt
│   ├── data/           # Danh mục website & AI Skill
│   └── i18n/langs/     # 20 gói ngôn ngữ độc lập
├── assets/             # Logo & tài nguyên tĩnh cục bộ
├── sw.js               # Service Worker (chỉ cache cùng nguồn)
├── site.webmanifest    # Cấu hình PWA
├── _headers            # HTTP security headers cho Cloudflare Pages
├── .nojekyll           # Tương thích GitHub Pages
└── LICENSE             # Giấy phép MIT

Báo lỗi & đóng góp

Báo lỗi / góp ý tính năng: mở GitHub Issues. Vui lòng nêu rõ: tên trình duyệt, thiết bị/hệ điều hành, đường dẫn đang chạy (localhost hay https://), bước tái hiện và ảnh lỗi (đã che thông tin cá nhân).

Đóng góp mã nguồn / bản dịch: Fork kho này, tạo nhánh mới, kiểm tra cú pháp (node --check) cho các tệp .js đã sửa rồi gửi Pull Request.

Báo lỗ hổng bảo mật: đừng đăng công khai mã khai thác hoặc dữ liệu nhạy cảm lên Issue công khai — hãy mô tả khái quát hoặc dùng kênh liên hệ bảo mật khi dự án bổ sung.

Giấy phép

Phát hành theo Giấy phép MIT — Copyright (c) 2026 TNT MemeForgeStudio.
