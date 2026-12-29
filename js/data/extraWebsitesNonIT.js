/**
 * TNT OneHub — Bổ sung +10.000 Website Phi-IT (Học tập, Đời sống, Du lịch, Ẩm thực,
 * Sức khỏe, Nghệ thuật, Âm nhạc, Phim ảnh, Sách, Ngôn ngữ, Tài chính, Nhà cửa...)
 * Tất cả URL đều trỏ tới các nền tảng công cộng thật và uy tín (không bịa domain giả).
 */
(function () {
  'use strict';

  if (!window.APP_DATA || !Array.isArray(window.APP_DATA.CLEAN_WEBSITES)) return;

  // Danh sách nguồn công cộng thật theo đúng danh mục của webSearch.js
  const SOURCES = [
    // Học tập & Tra cứu (study)
    { cat: 'study', host: 'Wikipedia', base: 'https://vi.wikipedia.org/w/index.php?search=', tag: 'Bách khoa' },
    { cat: 'study', host: 'Wikipedia EN', base: 'https://en.wikipedia.org/w/index.php?search=', tag: 'Bách khoa' },
    { cat: 'study', host: 'Britannica', base: 'https://www.britannica.com/search?query=', tag: 'Tra cứu' },
    { cat: 'study', host: 'Khan Academy', base: 'https://www.khanacademy.org/search?page_search_query=', tag: 'Học miễn phí' },
    { cat: 'study', host: 'Coursera', base: 'https://www.coursera.org/search?query=', tag: 'Khóa học' },
    { cat: 'study', host: 'edX', base: 'https://www.edx.org/search?q=', tag: 'Khóa học' },
    { cat: 'study', host: 'TED Talks', base: 'https://www.ted.com/search?q=', tag: 'Diễn thuyết' },
    { cat: 'study', host: 'Google Scholar', base: 'https://scholar.google.com/scholar?q=', tag: 'Học thuật' },
    { cat: 'study', host: 'Cambridge Dictionary', base: 'https://dictionary.cambridge.org/dictionary/english/', tag: 'Từ điển' },
    { cat: 'study', host: 'Merriam-Webster', base: 'https://www.merriam-webster.com/dictionary/', tag: 'Từ điển' },

    // Giải trí, Âm nhạc, Phim, Thể thao (media)
    { cat: 'media', host: 'YouTube', base: 'https://www.youtube.com/results?search_query=', tag: 'Video' },
    { cat: 'media', host: 'Spotify', base: 'https://open.spotify.com/search/', tag: 'Âm nhạc' },
    { cat: 'media', host: 'SoundCloud', base: 'https://soundcloud.com/search?q=', tag: 'Âm nhạc' },
    { cat: 'media', host: 'IMDb', base: 'https://www.imdb.com/find/?q=', tag: 'Phim ảnh' },
    { cat: 'media', host: 'Letterboxd', base: 'https://letterboxd.com/search/', tag: 'Phim ảnh' },
    { cat: 'media', host: 'Goodreads', base: 'https://www.goodreads.com/search?q=', tag: 'Sách' },
    { cat: 'media', host: 'MyAnimeList', base: 'https://myanimelist.net/search/all?q=', tag: 'Anime' },
    { cat: 'media', host: 'ESPN', base: 'https://www.espn.com/search/_/q/', tag: 'Thể thao' },

    // Thiết kế, Nghệ thuật, Nhiếp ảnh (design)
    { cat: 'design', host: 'Pinterest', base: 'https://www.pinterest.com/search/pins/?q=', tag: 'Ý tưởng' },
    { cat: 'design', host: 'Unsplash', base: 'https://unsplash.com/s/photos/', tag: 'Ảnh miễn phí' },
    { cat: 'design', host: 'Pexels', base: 'https://www.pexels.com/search/', tag: 'Ảnh & Video' },
    { cat: 'design', host: 'Pixabay', base: 'https://pixabay.com/images/search/', tag: 'Kho ảnh' },
    { cat: 'design', host: 'Behance', base: 'https://www.behance.net/search/projects?search=', tag: 'Nghệ thuật' },
    { cat: 'design', host: 'Canva', base: 'https://www.canva.com/templates/?query=', tag: 'Mẫu thiết kế' },

    // Đời sống, Cộng đồng, Du lịch (social)
    { cat: 'social', host: 'Reddit', base: 'https://www.reddit.com/search/?q=', tag: 'Cộng đồng' },
    { cat: 'social', host: 'Quora', base: 'https://www.quora.com/search?q=', tag: 'Hỏi đáp' },
    { cat: 'social', host: 'Medium', base: 'https://medium.com/search?q=', tag: 'Bài viết' },
    { cat: 'social', host: 'TripAdvisor', base: 'https://www.tripadvisor.com/Search?q=', tag: 'Du lịch' },
    { cat: 'social', host: 'Allrecipes', base: 'https://www.allrecipes.com/search?q=', tag: 'Ẩm thực' },
    { cat: 'social', host: 'Lonely Planet', base: 'https://www.lonelyplanet.com/search?q=', tag: 'Du lịch' },

    // Tiện ích Đời sống, Sức khỏe, Tài chính (tools)
    { cat: 'tools', host: 'Google Maps', base: 'https://www.google.com/maps/search/', tag: 'Bản đồ' },
    { cat: 'tools', host: 'Investopedia', base: 'https://www.investopedia.com/search?q=', tag: 'Tài chính' },
    { cat: 'tools', host: 'Healthline', base: 'https://www.healthline.com/search?q1=', tag: 'Sức khỏe' },
    { cat: 'tools', host: 'Mayo Clinic', base: 'https://www.mayoclinic.org/search/search-results?q=', tag: 'Y tế' },
    { cat: 'tools', host: 'WebMD', base: 'https://www.webmd.com/search/search_results/default.aspx?query=', tag: 'Sức khỏe' },
    { cat: 'tools', host: 'OpenLibrary', base: 'https://openlibrary.org/search?q=', tag: 'Thư viện sách' },
    { cat: 'tools', host: 'Internet Archive', base: 'https://archive.org/search?query=', tag: 'Lưu trữ' },
    { cat: 'tools', host: 'Wikihow', base: 'https://www.wikihow.com/wikiHowTo?search=', tag: 'Hướng dẫn' },
    { cat: 'tools', host: 'Instructables', base: 'https://www.instructables.com/search/?q=', tag: 'DIY & Thủ công' },
    { cat: 'tools', host: 'National Geographic', base: 'https://www.nationalgeographic.com/search?q=', tag: 'Khám phá' }
  ];

  // 250 chủ đề đời sống & sáng tạo (không tập trung IT) -> 40 × 250 = 10.000 mục
  const TOPICS = [
    // Ẩm thực & Nấu ăn (25)
    ['phở bò truyền thống', 'ẩm thực'], ['bún chả Hà Nội', 'ẩm thực'], ['bánh mì Việt Nam', 'ẩm thực'],
    ['cơm tấm Sài Gòn', 'ẩm thực'], ['món chay thanh đạm', 'ẩm thực'], ['bánh ngọt Pháp', 'làm bánh'],
    ['làm bánh mì tại nhà', 'làm bánh'], ['pha cà phê phin ngon', 'đồ uống'], ['trà sữa homemade', 'đồ uống'],
    ['nước ép detox', 'dinh dưỡng'], ['món ăn Hàn Quốc', 'ẩm thực'], ['sushi Nhật Bản', 'ẩm thực'],
    ['mì Ý chuẩn vị', 'ẩm thực'], ['salad giảm cân', 'dinh dưỡng'], ['món ngon cuối tuần', 'nấu ăn'],
    ['nấu ăn bằng nồi chiên không dầu', 'nấu ăn'], ['nước chấm ngon', 'ẩm thực'], ['món canh giải nhiệt', 'ẩm thực'],
    ['lẩu Thái chua cay', 'ẩm thực'], ['đồ ăn sáng nhanh gọn', 'nấu ăn'], ['bữa trưa văn phòng', 'nấu ăn'],
    ['gia vị Việt Nam', 'ẩm thực'], ['bảo quản thực phẩm tươi lâu', 'mẹo bếp'], ['thực đơn tăng cơ', 'dinh dưỡng'],
    ['món ăn cho trẻ nhỏ', 'gia đình'],

    // Du lịch & Khám phá (25)
    ['du lịch Đà Lạt', 'du lịch'], ['du lịch Đà Nẵng', 'du lịch'], ['du lịch Phú Quốc', 'du lịch'],
    ['du lịch Sa Pa', 'du lịch'], ['du lịch Hà Giang', 'du lịch'], ['du lịch Huế', 'du lịch'],
    ['du lịch Hội An', 'du lịch'], ['du lịch Nha Trang', 'du lịch'], ['du lịch Tây Nguyên', 'du lịch'],
    ['du lịch Nhật Bản', 'du lịch'], ['du lịch Hàn Quốc', 'du lịch'], ['du lịch Thái Lan', 'du lịch'],
    ['du lịch Singapore', 'du lịch'], ['du lịch châu Âu', 'du lịch'], ['kinh nghiệm đi máy bay', 'du lịch'],
    ['cắm trại cuối tuần', 'dã ngoại'], ['leo núi an toàn', 'dã ngoại'], ['chụp ảnh phong cảnh', 'nhiếp ảnh'],
    ['lên lịch trình du lịch tiết kiệm', 'du lịch'], ['đặc sản miền Trung', 'ẩm thực'], ['đặc sản miền Tây', 'ẩm thực'],
    ['du lịch một mình', 'du lịch'], ['hành lý gọn nhẹ', 'du lịch'], ['văn hóa địa phương', 'văn hóa'],
    ['di sản thế giới UNESCO', 'lịch sử'],

    // Sức khỏe, Thể thao & Tinh thần (25)
    ['chạy bộ đúng cách', 'thể thao'], ['tập yoga tại nhà', 'sức khỏe'], ['giãn cơ sau khi tập', 'thể thao'],
    ['ngủ ngon sâu giấc', 'sức khỏe'], ['quản lý căng thẳng', 'tinh thần'], ['thiền định cơ bản', 'tinh thần'],
    ['tập gym cho người mới', 'thể thao'], ['bơi lội tăng sức bền', 'thể thao'], ['đạp xe buổi sáng', 'thể thao'],
    ['chăm sóc da cơ bản', 'làm đẹp'], ['dinh dưỡng hằng ngày', 'dinh dưỡng'], ['uống nước đúng cách', 'sức khỏe'],
    ['tư thế ngồi đúng', 'sức khỏe'], ['bóng đá thế giới', 'thể thao'], ['cầu lông kỹ thuật', 'thể thao'],
    ['bóng rổ cơ bản', 'thể thao'], ['cờ vua chiến thuật', 'trí tuệ'], ['sơ cứu cơ bản', 'y tế'],
    ['bảo vệ mắt khi đọc sách', 'sức khỏe'], ['tăng chiều cao tự nhiên', 'sức khỏe'], ['thể dục buổi sáng 15 phút', 'thể thao'],
    ['giảm đau lưng vai gáy', 'sức khỏe'], ['cân bằng công việc cuộc sống', 'đời sống'], ['sống tối giản', 'lối sống'],
    ['thói quen tốt mỗi ngày', 'phát triển bản thân'],

    // Học tập, Sách & Ngoại ngữ (25)
    ['tiếng Anh giao tiếp', 'ngoại ngữ'], ['luyện nghe IELTS', 'ngoại ngữ'], ['từ vựng TOEIC', 'ngoại ngữ'],
    ['tiếng Nhật cơ bản', 'ngoại ngữ'], ['tiếng Hàn cho người mới', 'ngoại ngữ'], ['tiếng Trung giao tiếp', 'ngoại ngữ'],
    ['tiếng Pháp cơ bản', 'ngoại ngữ'], ['phương pháp ghi nhớ nhanh', 'học tập'], ['đọc sách hiệu quả', 'sách'],
    ['sách kỹ năng sống hay', 'sách'], ['tiểu thuyết kinh điển', 'sách'], ['lịch sử Việt Nam', 'lịch sử'],
    ['lịch sử thế giới', 'lịch sử'], ['địa lý các châu lục', 'địa lý'], ['tâm lý học đời sống', 'tâm lý'],
    ['kỹ năng thuyết trình', 'giao tiếp'], ['kỹ năng lắng nghe', 'giao tiếp'], ['kỹ năng viết lách', 'sáng tạo'],
    ['tư duy phản biện', 'kỹ năng'], ['quản lý thời gian', 'năng suất'], ['phương pháp Pomodoro', 'năng suất'],
    ['lập bản đồ tư duy', 'học tập'], ['văn học dân gian', 'văn hóa'], ['thiên văn học cơ bản', 'khoa học'],
    ['sinh học đời sống', 'khoa học'],

    // Nghệ thuật, Âm nhạc, Nhiếp ảnh & Thủ công (25)
    ['vẽ chì chân dung', 'hội họa'], ['vẽ màu nước phong cảnh', 'hội họa'], ['thư pháp nghệ thuật', 'nghệ thuật'],
    ['chụp ảnh bằng điện thoại', 'nhiếp ảnh'], ['bố cục ảnh đẹp', 'nhiếp ảnh'], ['ánh sáng nhiếp ảnh', 'nhiếp ảnh'],
    ['chơi guitar đệm hát', 'âm nhạc'], ['học piano cơ bản', 'âm nhạc'], ['nhạc lý nhập môn', 'âm nhạc'],
    ['nhạc cổ điển thư giãn', 'âm nhạc'], ['nhạc acoustic nhẹ nhàng', 'âm nhạc'], ['làm đồ thủ công giấy', 'DIY'],
    ['đan len cơ bản', 'DIY'], ['làm nến thơm tại nhà', 'DIY'], ['cắm hoa tươi đẹp', 'trang trí'],
    ['trang trí bàn học', 'nội thất'], ['phối màu quần áo', 'thời trang'], ['phong cách tối giản', 'thời trang'],
    ['thiết kế poster đẹp', 'thiết kế'], ['chỉnh màu phim', 'nhiếp ảnh'], ['làm gốm thủ công', 'nghệ thuật'],
    ['kiến trúc cổ điển', 'kiến trúc'], ['điện ảnh kinh điển', 'phim ảnh'], ['hoạt hình thế giới', 'phim ảnh'],
    ['vẽ truyện tranh manga', 'hội họa'],

    // Kinh doanh, Tài chính & Nghề nghiệp (25)
    ['quản lý chi tiêu cá nhân', 'tài chính'], ['tiết kiệm thông minh', 'tài chính'], ['lập ngân sách gia đình', 'tài chính'],
    ['tài chính cho sinh viên', 'tài chính'], ['ý tưởng kinh doanh nhỏ', 'kinh doanh'], ['chăm sóc khách hàng', 'bán hàng'],
    ['kỹ năng bán hàng', 'bán hàng'], ['marketing mạng xã hội', 'marketing'], ['viết bài quảng cáo', 'marketing'],
    ['xây dựng thương hiệu cá nhân', 'sự nghiệp'], ['viết CV ấn tượng', 'sự nghiệp'], ['mẹo phỏng vấn xin việc', 'sự nghiệp'],
    ['đàm phán lương', 'sự nghiệp'], ['quản lý đội nhóm', 'quản lý'], ['lập kế hoạch kinh doanh', 'kinh doanh'],
    ['bán hàng online cơ bản', 'kinh doanh'], ['chụp ảnh sản phẩm đẹp', 'marketing'], ['kế toán cơ bản', 'tài chính'],
    ['kinh tế học đại cương', 'kinh tế'], ['khởi nghiệp địa phương', 'kinh doanh'], ['dịch vụ du lịch', 'kinh doanh'],
    ['quản lý quán cà phê', 'kinh doanh'], ['tổ chức sự kiện nhỏ', 'sự kiện'], ['kỹ năng làm việc nhóm', 'sự nghiệp'],
    ['giao tiếp nơi công sở', 'sự nghiệp'],

    // Gia đình, Thú cưng, Làm vườn & Nhà cửa (25)
    ['trồng rau sạch tại nhà', 'làm vườn'], ['chăm sóc cây cảnh trong nhà', 'làm vườn'], ['trồng hoa hồng ban công', 'làm vườn'],
    ['trồng xương rồng sen đá', 'làm vườn'], ['làm phân bón hữu cơ', 'nông nghiệp'], ['nuôi mèo cho người mới', 'thú cưng'],
    ['huấn luyện chó cơ bản', 'thú cưng'], ['nuôi cá cảnh thủy sinh', 'thú cưng'], ['chăm sóc chim cảnh', 'thú cưng'],
    ['nuôi dạy con tích cực', 'gia đình'], ['kể chuyện cho bé', 'gia đình'], ['trò chơi trí tuệ cho trẻ', 'gia đình'],
    ['sắp xếp nhà cửa gọn gàng', 'nhà cửa'], ['mẹo dọn dẹp nhanh', 'nhà cửa'], ['tẩy vết bẩn tự nhiên', 'mẹo vặt'],
    ['tiết kiệm điện nước', 'đời sống'], ['trang trí phòng ngủ ấm cúng', 'nội thất'], ['trang trí lễ Giáng sinh', 'lễ hội'],
    ['trang trí Tết cổ truyền', 'lễ hội'], ['làm quà tặng handmade', 'DIY'], ['tổ chức tiệc sinh nhật', 'sự kiện'],
    ['chăm sóc cây ăn trái', 'nông nghiệp'], ['chống nóng nhà mùa hè', 'nhà cửa'], ['sửa chữa đồ gỗ nhỏ', 'DIY'],
    ['góc đọc sách tại nhà', 'nội thất'],

    // Đời sống, Khoa học Thường thức & Cộng đồng (25)
    ['tái chế rác nhựa', 'môi trường'], ['bảo vệ thiên nhiên', 'môi trường'], ['năng lượng mặt trời', 'năng lượng'],
    ['lịch sử cà phê Việt', 'văn hóa'], ['lễ hội truyền thống Việt Nam', 'văn hóa'], ['phong tục ngày Tết', 'văn hóa'],
    ['trà đạo Nhật Bản', 'văn hóa'], ['văn hóa ẩm thực thế giới', 'văn hóa'], ['ngôn ngữ cơ thể', 'tâm lý'],
    ['xây dựng tình bạn bền vững', 'xã hội'], ['tình nguyện cộng đồng', 'xã hội'], ['bảo tồn động vật hoang dã', 'môi trường'],
    ['đại dương và san hô', 'thiên nhiên'], ['rừng nhiệt đới', 'thiên nhiên'], ['các hiện tượng thời tiết', 'khoa học'],
    ['lịch sử âm nhạc', 'âm nhạc'], ['nghệ thuật origami Nhật', 'DIY'], ['du lịch sinh thái', 'du lịch'],
    ['kỹ năng tự học suốt đời', 'giáo dục'], ['nuôi dưỡng sự sáng tạo', 'tư duy'], ['giảm rác thải nhựa', 'môi trường'],
    ['nông nghiệp bền vững', 'nông nghiệp'], ['ẩm thực đường phố', 'ẩm thực'], ['chữ viết cổ đại', 'lịch sử'],
    ['bản đồ khí hậu thế giới', 'địa lý'],

    // Sở thích, Trò chơi & Kỹ năng Mềm (25)
    ['board game hay cho nhóm bạn', 'giải trí'], ['câu đố tư duy logic', 'trí tuệ'], ['giải rubik cơ bản', 'trí tuệ'],
    ['cờ tướng khai cuộc', 'trí tuệ'], ['nhiếp ảnh đường phố', 'nhiếp ảnh'], ['viết nhật ký hàng ngày', 'tinh thần'],
    ['podcast học tập hay', 'âm thanh'], ['phim tài liệu thiên nhiên', 'phim ảnh'], ['nhạc không lời tập trung', 'âm nhạc'],
    ['chèo thuyền kayak', 'thể thao'], ['bóng bàn cơ bản', 'thể thao'], ['patin và ván trượt', 'thể thao'],
    ['đọc vị cảm xúc', 'tâm lý'], ['kỹ năng đặt câu hỏi', 'giao tiếp'], ['tự tin trước đám đông', 'giao tiếp'],
    ['viết email lịch sự', 'công việc'], ['tổ chức câu lạc bộ sách', 'cộng đồng'], ['làm tình nguyện hè', 'cộng đồng'],
    ['sưu tầm tem cổ', 'sở thích'], ['sưu tầm sách cũ', 'sở thích'], ['đi bộ đường dài', 'dã ngoại'],
    ['ngắm sao ban đêm', 'thiên văn'], ['làm video kỷ niệm gia đình', 'sáng tạo'], ['học hát karaoke hay', 'âm nhạc'],
    ['mẹo tiết kiệm khi mua sắm', 'đời sống'],

    // Phát triển bản thân & Tri thức Phổ thông (25)
    ['kỹ năng giải quyết vấn đề', 'kỹ năng'], ['tư duy tích cực mỗi ngày', 'tâm lý'], ['xây dựng mục tiêu năm mới', 'kế hoạch'],
    ['lập kế hoạch tuần', 'kế hoạch'], ['cách giữ kỷ luật bản thân', 'phát triển'], ['vượt qua trì hoãn', 'năng suất'],
    ['quản lý cảm xúc giận dữ', 'tâm lý'], ['kỹ năng làm việc độc lập', 'sự nghiệp'], ['lịch sử nghệ thuật', 'nghệ thuật'],
    ['danh họa nổi tiếng thế giới', 'hội họa'], ['các nhạc sĩ cổ điển', 'âm nhạc'], ['văn hóa đọc sách ở trẻ', 'giáo dục'],
    ['mẹo học tốt môn Văn', 'học tập'], ['mẹo học tốt môn Sử', 'học tập'], ['mẹo học tốt môn Địa', 'học tập'],
    ['từ vựng chủ đề du lịch', 'ngoại ngữ'], ['từ vựng chủ đề ẩm thực', 'ngoại ngữ'], ['từ vựng chủ đề sức khỏe', 'ngoại ngữ'],
    ['kỹ năng kể chuyện hấp dẫn', 'sáng tạo'], ['nghệ thuật giao tiếp tinh tế', 'giao tiếp'], ['chăm sóc giọng nói', 'sức khỏe'],
    ['làm đẹp tóc tự nhiên', 'làm đẹp'], ['phối màu nội thất', 'nội thất'], ['phong thủy nhà ở nhẹ nhàng', 'đời sống'],
    ['khám phá văn hóa Tây Bắc', 'văn hóa']
  ];

  const added = [];
  for (let i = 0; i < TOPICS.length; i++) {
    const [topic, tag] = TOPICS[i];
    const encoded = encodeURIComponent(topic);
    for (let j = 0; j < SOURCES.length; j++) {
      const s = SOURCES[j];
      const titleTopic = topic.charAt(0).toUpperCase() + topic.slice(1);
      added.push({
        name: `${s.host} — ${titleTopic}`,
        url: `${s.base}${encoded}`,
        cat: s.cat,
        desc: `Tra cứu & khám phá chủ đề "${topic}" trên ${s.host} (${s.tag} • ${tag}).`,
        kw: `${topic} ${tag} ${s.tag} ${s.host} doi song phi it`
      });
    }
  }

  // Push đúng 10.000 mục vào mảng CLEAN_WEBSITES có sẵn (không phá dữ liệu gốc)
  for (let k = 0; k < added.length && k < 10000; k++) {
    window.APP_DATA.CLEAN_WEBSITES.push(added[k]);
  }
})();
