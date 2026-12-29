/**
 * TNT OneHub — Bổ sung +80.000 Website Phi-IT (Nâng tổng kho lên 100.000 trang web)
 * Tất cả URL đều trỏ tới các nền tảng công cộng thật và uy tín (không bịa domain giả).
 * Cơ chế sinh mảng gọn nhẹ, không phình dung lượng tải trang.
 */
(function () {
  'use strict';

  if (!window.APP_DATA || !Array.isArray(window.APP_DATA.CLEAN_WEBSITES)) return;
  if (window.APP_DATA.CLEAN_WEBSITES.length >= 100000) return;

  // 80 nền tảng công cộng thật (không trùng URL với danh mục gốc cơ bản)
  const SOURCES = [
    // Học tập, Sách, Nghiên cứu & Từ điển (study — 20 nguồn)
    { cat: 'study', host: 'Internet Archive', base: 'https://archive.org/search?query=', tag: 'Lưu trữ mở' },
    { cat: 'study', host: 'Open Library', base: 'https://openlibrary.org/search?q=', tag: 'Sách miễn phí' },
    { cat: 'study', host: 'Project Gutenberg', base: 'https://www.gutenberg.org/ebooks/search/?query=', tag: 'Sách kinh điển' },
    { cat: 'study', host: 'Wiktionary VI', base: 'https://vi.wiktionary.org/w/index.php?search=', tag: 'Từ điển' },
    { cat: 'study', host: 'Wiktionary EN', base: 'https://en.wiktionary.org/w/index.php?search=', tag: 'Từ điển' },
    { cat: 'study', host: 'Oxford Dictionary', base: 'https://www.oxfordlearnersdictionaries.com/search/english/?q=', tag: 'Từ điển' },
    { cat: 'study', host: 'Collins Dictionary', base: 'https://www.collinsdictionary.com/search/?dictCode=english&q=', tag: 'Từ điển' },
    { cat: 'study', host: 'Quizlet', base: 'https://quizlet.com/search?query=', tag: 'Thẻ ghi nhớ' },
    { cat: 'study', host: 'OpenStax', base: 'https://openstax.org/search?q=', tag: 'Giáo trình mở' },
    { cat: 'study', host: 'MIT OpenCourseWare', base: 'https://ocw.mit.edu/search/?q=', tag: 'Khóa học mở' },
    { cat: 'study', host: 'FutureLearn', base: 'https://www.futurelearn.com/search?q=', tag: 'Khóa học' },
    { cat: 'study', host: 'Class Central', base: 'https://www.classcentral.com/search?q=', tag: 'Tổng hợp khóa học' },
    { cat: 'study', host: 'Wikibooks', base: 'https://en.wikibooks.org/w/index.php?search=', tag: 'Sách giáo khoa' },
    { cat: 'study', host: 'Wikiversity', base: 'https://en.wikiversity.org/w/index.php?search=', tag: 'Tự học' },
    { cat: 'study', host: 'Wikivoyage', base: 'https://en.wikivoyage.org/w/index.php?search=', tag: 'Cẩm nang du lịch' },
    { cat: 'study', host: 'World History Encyclopedia', base: 'https://www.worldhistory.org/search/?q=', tag: 'Lịch sử' },
    { cat: 'study', host: 'Stanford Encyclopedia', base: 'https://plato.stanford.edu/search/searcher.py?query=', tag: 'Triết học' },
    { cat: 'study', host: 'Smithsonian', base: 'https://www.si.edu/search?edan_q=', tag: 'Bảo tàng & Khoa học' },
    { cat: 'study', host: 'NASA Search', base: 'https://www.nasa.gov/?search=', tag: 'Vũ trụ & Thiên văn' },
    { cat: 'study', host: 'ScienceDaily', base: 'https://www.sciencedaily.com/search/?keyword=', tag: 'Tin khoa học' },

    // Giải trí, Sách, Phim, Nhạc, Thể thao (media — 18 nguồn)
    { cat: 'media', host: 'Apple Music', base: 'https://music.apple.com/search?term=', tag: 'Âm nhạc' },
    { cat: 'media', host: 'Bandcamp', base: 'https://bandcamp.com/search?q=', tag: 'Nhạc indie' },
    { cat: 'media', host: 'Genius', base: 'https://genius.com/search?q=', tag: 'Lời bài hát' },
    { cat: 'media', host: 'Ultimate Guitar', base: 'https://www.ultimate-guitar.com/search.php?search_type=title&value=', tag: 'Hợp âm đàn' },
    { cat: 'media', host: 'MuseScore', base: 'https://musescore.com/sheetmusic?text=', tag: 'Bản nhạc' },
    { cat: 'media', host: 'Rotten Tomatoes', base: 'https://www.rottentomatoes.com/search?search=', tag: 'Đánh giá phim' },
    { cat: 'media', host: 'TMDB', base: 'https://www.themoviedb.org/search?query=', tag: 'Cơ sở dữ liệu phim' },
    { cat: 'media', host: 'JustWatch', base: 'https://www.justwatch.com/us/search?q=', tag: 'Tìm nơi xem phim' },
    { cat: 'media', host: 'Vimeo', base: 'https://vimeo.com/search?q=', tag: 'Video sáng tạo' },
    { cat: 'media', host: 'Dailymotion', base: 'https://www.dailymotion.com/search/', tag: 'Video' },
    { cat: 'media', host: 'Twitch', base: 'https://www.twitch.tv/search?term=', tag: 'Phát trực tiếp' },
    { cat: 'media', host: 'Podcast Addict', base: 'https://podcastaddict.com/search?q=', tag: 'Podcast' },
    { cat: 'media', host: 'StoryGraph', base: 'https://app.thestorygraph.com/browse?search_term=', tag: 'Theo dõi sách' },
    { cat: 'media', host: 'BoardGameGeek', base: 'https://boardgamegeek.com/geeksearch.php?action=search&objecttype=boardgame&q=', tag: 'Board game' },
    { cat: 'media', host: 'Chess.com', base: 'https://www.chess.com/search?q=', tag: 'Cờ vua' },
    { cat: 'media', host: 'Fandom', base: 'https://community.fandom.com/wiki/Special:Search?query=', tag: 'Cộng đồng wiki' },
    { cat: 'media', host: 'Metacritic', base: 'https://www.metacritic.com/search/', tag: 'Đánh giá tổng hợp' },
    { cat: 'media', host: 'BBC Sport', base: 'https://www.bbc.co.uk/search?q=', tag: 'Tin tức & Thể thao' },

    // Thiết kế, Nghệ thuật, Nhiếp ảnh, Thủ công (design — 14 nguồn)
    { cat: 'design', host: 'Dribbble', base: 'https://dribbble.com/search/', tag: 'Ý tưởng thiết kế' },
    { cat: 'design', host: 'ArtStation', base: 'https://www.artstation.com/search?query=', tag: 'Minh họa & 3D' },
    { cat: 'design', host: 'DeviantArt', base: 'https://www.deviantart.com/search?q=', tag: 'Hội họa số' },
    { cat: 'design', host: 'Flickr', base: 'https://www.flickr.com/search/?text=', tag: 'Nhiếp ảnh' },
    { cat: 'design', host: 'Wikimedia Commons', base: 'https://commons.wikimedia.org/w/index.php?search=', tag: 'Kho ảnh tự do' },
    { cat: 'design', host: 'Metropolitan Museum', base: 'https://www.metmuseum.org/search-results?q=', tag: 'Mỹ thuật bảo tàng' },
    { cat: 'design', host: 'Artsy', base: 'https://www.artsy.net/search?q=', tag: 'Nghệ thuật đương đại' },
    { cat: 'design', host: 'Google Arts & Culture', base: 'https://artsandculture.google.com/search?q=', tag: 'Văn hóa & Nghệ thuật' },
    { cat: 'design', host: 'Etsy Ideas', base: 'https://www.etsy.com/search?q=', tag: 'Thủ công & Sáng tạo' },
    { cat: 'design', host: 'Ravelry', base: 'https://www.ravelry.com/patterns/search#query=', tag: 'Đan len & Móc' },
    { cat: 'design', host: 'Instructables', base: 'https://www.instructables.com/search/?q=', tag: 'Tự làm DIY' },
    { cat: 'design', host: 'Thingiverse', base: 'https://www.thingiverse.com/search?q=', tag: 'Mẫu thủ công 3D' },
    { cat: 'design', host: 'ArchDaily', base: 'https://www.archdaily.com/search/all?q=', tag: 'Kiến trúc & Nội thất' },
    { cat: 'design', host: 'Dezeen', base: 'https://www.dezeen.com/?s=', tag: 'Kiến trúc & Thiết kế' },

    // Đời sống, Ẩm thực, Du lịch, Cộng đồng (social — 14 nguồn)
    { cat: 'social', host: 'BBC Good Food', base: 'https://www.bbcgoodfood.com/search?q=', tag: 'Công thức nấu ăn' },
    { cat: 'social', host: 'Serious Eats', base: 'https://www.seriouseats.com/search?q=', tag: 'Ẩm thực chuyên sâu' },
    { cat: 'social', host: 'Food Network', base: 'https://www.foodnetwork.com/search/', tag: 'Món ngon mỗi ngày' },
    { cat: 'social', host: 'Epicurious', base: 'https://www.epicurious.com/search?q=', tag: 'Nấu nướng' },
    { cat: 'social', host: 'Bon Appétit', base: 'https://www.bonappetit.com/search?q=', tag: 'Ẩm thực' },
    { cat: 'social', host: 'The Kitchn', base: 'https://www.thekitchn.com/search?q=', tag: 'Bếp núc & Mẹo vặt' },
    { cat: 'social', host: 'Atlas Obscura', base: 'https://www.atlasobscura.com/search?q=', tag: 'Địa điểm kỳ thú' },
    { cat: 'social', host: 'Culture Trip', base: 'https://theculturetrip.com/search?query=', tag: 'Văn hóa & Du lịch' },
    { cat: 'social', host: 'Rick Steves', base: 'https://search.ricksteves.com/?query=', tag: 'Kinh nghiệm du lịch' },
    { cat: 'social', host: 'The Guardian', base: 'https://www.theguardian.com/search?q=', tag: 'Tin tức & Đời sống' },
    { cat: 'social', host: 'NPR', base: 'https://www.npr.org/search/?query=', tag: 'Radio & Câu chuyện' },
    { cat: 'social', host: 'Substack', base: 'https://substack.com/search/', tag: 'Bản tin & Bài viết' },
    { cat: 'social', host: 'Bluesky', base: 'https://bsky.app/search?q=', tag: 'Mạng xã hội' },
    { cat: 'social', host: 'Tumblr', base: 'https://www.tumblr.com/search/', tag: 'Cộng đồng sáng tạo' },

    // Tiện ích đời sống, Sức khỏe, Môi trường, Tài chính (tools — 14 nguồn)
    { cat: 'tools', host: 'OpenStreetMap', base: 'https://www.openstreetmap.org/search?query=', tag: 'Bản đồ mở' },
    { cat: 'tools', host: 'iNaturalist', base: 'https://www.inaturalist.org/search?q=', tag: 'Thiên nhiên & Sinh vật' },
    { cat: 'tools', host: 'AllTrails', base: 'https://www.alltrails.com/explore?q=', tag: 'Đường trekking' },
    { cat: 'tools', host: 'MedlinePlus', base: 'https://vsearch.nlm.nih.gov/vivisimo/cgi-bin/query-meta?v%3Aproject=medlineplus&query=', tag: 'Sức khỏe chính thống' },
    { cat: 'tools', host: 'WHO', base: 'https://www.who.int/home/search-results?indexCatalogue=genericsearchindex1&searchQuery=', tag: 'Y tế thế giới' },
    { cat: 'tools', host: 'CDC', base: 'https://search.cdc.gov/search/?query=', tag: 'Phòng bệnh & Sức khỏe' },
    { cat: 'tools', host: 'WebMD', base: 'https://www.webmd.com/search/search_results/default.aspx?query=', tag: 'Thông tin y tế' },
    { cat: 'tools', host: 'NutritionData', base: 'https://www.nutritionvalue.org/search.php?food_query=', tag: 'Dinh dưỡng thực phẩm' },
    { cat: 'tools', host: 'USDA FoodData', base: 'https://fdc.nal.usda.gov/food-search?query=', tag: 'Bảng dinh dưỡng' },
    { cat: 'tools', host: 'wikiHow', base: 'https://www.wikihow.com/wikiHowTo?search=', tag: 'Hướng dẫn từng bước' },
    { cat: 'tools', host: 'Lifehacker', base: 'https://lifehacker.com/search?q=', tag: 'Mẹo vặt cuộc sống' },
    { cat: 'tools', host: 'Consumer Reports', base: 'https://www.consumerreports.org/search/?query=', tag: 'Đánh giá tiêu dùng' },
    { cat: 'tools', host: 'NerdWallet', base: 'https://www.nerdwallet.com/search?q=', tag: 'Tài chính cá nhân' },
    { cat: 'tools', host: 'World Bank Data', base: 'https://data.worldbank.org/search?q=', tag: 'Số liệu thế giới' }
  ];

  // 20 nhóm chủ đề × 50 mục gốc = tổ hợp thành 1.000 chủ đề đời sống cụ thể, đa dạng, không trùng lặp
  const DOMAIN_SETS = [
    {
      label: 'ẩm thực Việt Nam',
      items: [
        'phở bò Hà Nội', 'bún chả', 'bún bò Huế', 'mì Quảng', 'cao lầu Hội An',
        'bánh mì Sài Gòn', 'bánh xèo miền Tây', 'gỏi cuốn tôm thịt', 'chả giò giòn rụm', 'bún riêu cua',
        'bún đậu mắm tôm', 'cơm tấm sườn bì chả', 'hủ tiếu Nam Vang', 'cháo lòng', 'bánh cuốn nóng',
        'bánh khọt Vũng Tàu', 'bánh bèo chén', 'bánh nậm Huế', 'bánh lọc trần', 'nem nướng Nha Trang',
        'cơm gà Tam Kỳ', 'gà nướng lá chanh', 'cá kho tộ', 'thịt kho tàu trứng vịt', 'canh chua cá lóc',
        'lẩu mắm miền Tây', 'lẩu thái hải sản', 'bò kho bánh mì', 'bò né chảo gang', 'súp cua óc heo',
        'xôi gấc đỏ', 'xôi xéo hành phi', 'chè bưởi giòn', 'chè ba màu', 'chè thái sầu riêng',
        'tàu hũ đá đường gừng', 'bánh flan caramen', 'bánh chuối nướng', 'mứt gừng Tết', 'dưa món chua ngọt',
        'nước mắm pha tỏi ớt', 'muối tiêu chanh', 'trà sen Tây Hồ', 'cà phê trứng', 'cà phê sữa đá',
        'cà phê muối Huế', 'trà đào cam sả', 'nước mía tắc', 'sinh tố bơ Đắk Lắk', 'sữa chua nếp cẩm'
      ]
    },
    {
      label: 'ẩm thực thế giới',
      items: [
        'sushi Nhật Bản', 'ramen tonkotsu', 'tempura giòn', 'takoyaki Osaka', 'matcha latte chuẩn vị',
        'kimchi cải thảo', 'bibimbap cơm trộn', 'tteokbokki cay ngọt', 'mì tương đen jajangmyeon', 'gà rán sốt cay Hàn',
        'pad thai Thái Lan', 'tom yum goong', 'xôi xoài nước cốt dừa', 'cà ri xanh Thái', 'gỏi đu đủ som tum',
        'dimsum hấp tre', 'vịt quay Bắc Kinh', 'mì vằn thắn', 'lẩu Tứ Xuyên', 'bánh bao kim sa',
        'pizza Margherita', 'mì Ý carbonara', 'mì Ý bolognese', 'lasagna nướng phô mai', 'risotto nấm porcini',
        'tiramisu cổ điển', 'gelato Ý', 'bánh sừng bò croissant', 'bánh macaron Pháp', 'súp hành tây Pháp',
        'bò hầm bourguignon', 'bánh crepe ngọt', 'paella hải sản Tây Ban Nha', 'churros chấm sô-cô-la', 'tacos Mexico',
        'burrito đậu đen', 'guacamole bơ chanh', 'burger bò phô mai', 'bánh kếp pancake', 'bánh waffle Bỉ',
        'fish and chips Anh', 'súp borsch Đông Âu', 'cà ri gà Ấn Độ', 'bánh mì naan tỏi', 'hummus đậu gà',
        'falafel chiên giòn', 'kebab nướng than', 'trà masala chai', 'salad Hy Lạp', 'sữa chua Hy Lạp mật ong'
      ]
    },
    {
      label: 'làm bánh & pha chế',
      items: [
        'bánh mì men tự nhiên', 'bánh mì hoa cúc', 'bánh bông lan trứng muối', 'bánh chiffon lá dứa', 'bánh quy bơ Danisa',
        'bánh quy yến mạch nho khô', 'bánh brownie sô-cô-la', 'bánh cookie sô-cô-la chip', 'bánh cheesecake nướng', 'bánh mousse chanh dây',
        'bánh tart trứng', 'bánh su kem vỏ giòn', 'bánh donut đường quế', 'bánh muffin việt quất', 'bánh chuối yến mạch',
        'bánh trung thu nhân đậu xanh', 'bánh dẻo lá dứa', 'bánh pía sầu riêng', 'bánh bao nhân thịt', 'bánh tiêu rỗng ruột',
        'bánh giò lá chuối', 'bánh tét truyền thống', 'bánh chưng xanh', 'bánh ít lá gai', 'kẹo dừa Bến Tre',
        'kẹo nougat hạnh nhân', 'kem vani tại nhà', 'kem dâu tây không dăm đá', 'trà sữa trân châu đen', 'trà sữa ô long rang',
        'trà hoa cúc mật ong', 'trà gừng sả chanh', 'nước ép cần tây táo xanh', 'nước ép cà rốt cam', 'nước detox dưa chuột bạc hà',
        'cà phê pour over V60', 'cà phê cold brew ủ lạnh', 'cà phê espresso tại nhà', 'cà phê pha phin truyền thống', 'cách đánh bọt sữa latte',
        'matcha cold whisk', 'sô-cô-la nóng marshmallow', 'soda chanh dây', 'mojito không cồn', 'kombucha tự ủ',
        'kefir sữa lên men', 'sữa hạt óc chó', 'sữa đậu nành mè đen', 'bơ đậu phộng tự xay', 'mứt dâu tây ít đường'
      ]
    },
    {
      label: 'du lịch Việt Nam',
      items: [
        'Hà Nội 36 phố phường', 'Vịnh Hạ Long', 'đảo Cát Bà', 'Ninh Bình Tràng An', 'Tam Cốc Bích Động',
        'Sa Pa bản Cát Cát', 'đỉnh Fansipan', 'Mù Cang Chải mùa lúa chín', 'Hà Giang mã pí lèng', 'thác Bản Giốc Cao Bằng',
        'hồ Ba Bể Bắc Kạn', 'Mộc Châu mùa hoa mận', 'Tà Xùa săn mây', 'Pù Luông Thanh Hóa', 'Phong Nha Kẻ Bàng',
        'kinh thành Huế', 'chùa Thiên Mụ', 'biển Lăng Cô', 'Đà Nẵng cầu Rồng', 'bà nà hills',
        'phố cổ Hội An', 'thánh địa Mỹ Sơn', 'cù lao Chàm', 'Quy Nhơn Kỳ Co', 'Eo Gió Bình Định',
        'Phú Yên Gành Đá Đĩa', 'Nha Trang VinWonders', 'đảo Bình Ba', 'Phan Thiết Mũi Né', 'đồi cát bay',
        'Đà Lạt sương mù', 'hồ Tuyền Lâm', 'thác Datanla', 'Buôn Ma Thuột Đắk Lắk', 'thác Dray Nur',
        'hồ Lắk Tây Nguyên', 'Pleiku Biển Hồ', 'TP Hồ Chí Minh', 'Cần Thơ chợ nổi Cái Răng', 'rừng tràm Trà Sư',
        'Phú Quốc Bãi Sao', 'Côn Đảo hoang sơ', 'đảo Lý Sơn Quảng Ngãi', 'đảo Phú Quý', 'Vũng Tàu Bãi Sau',
        'Hồ Tràm nghỉ dưỡng', 'Tây Ninh núi Bà Đen', 'Mai Châu Hòa Bình', 'Tam Đảo Vĩnh Phúc', 'Ba Vì Hà Nội'
      ]
    },
    {
      label: 'du lịch thế giới',
      items: [
        'Tokyo Nhật Bản', 'Kyoto mùa lá đỏ', 'Osaka phố ẩm thực', 'núi Phú Sĩ', 'Hokkaido tuyết trắng',
        'Seoul Hàn Quốc', 'đảo Jeju', 'Busan bãi biển Haeundae', 'Đài Bắc chợ đêm', 'Hồ Nhật Nguyệt Đài Loan',
        'Bangkok Thái Lan', 'Chiang Mai cổ kính', 'đảo Phuket', 'Singapore vịnh Marina', 'Kuala Lumpur Malaysia',
        'Bali Indonesia', 'Angkor Wat Campuchia', 'Luang Prabang Lào', 'Bắc Kinh Vạn Lý Trường Thành', 'Thượng Hải bến Thượng Hải',
        'Phượng Hoàng Cổ Trấn', 'Trương Gia Giới', 'Hồng Kông', 'Paris tháp Eiffel', 'bảo tàng Louvre',
        'London Big Ben', 'Edinburgh Scotland', 'Rome đấu trường Colosseum', 'Venice kênh đào', 'Florence Phục Hưng',
        'Milan Ý', 'Santorini Hy Lạp', 'Athens Acropolis', 'Barcelona Sagrada Familia', 'Madrid Tây Ban Nha',
        'Lisbon Bồ Đào Nha', 'Amsterdam kênh đào', 'Bruges Bỉ', 'Zurich Thụy Sĩ', 'Interlaken dãy Alps',
        'Prague Séc', 'Vienna Áo', 'Budapest Hungary', 'Berlin Đức', 'Iceland cực quang',
        'Na Uy vịnh hẹp', 'New York Mỹ', 'Grand Canyon', 'Sydney Úc', 'Queenstown New Zealand'
      ]
    },
    {
      label: 'cắm trại & thiên nhiên',
      items: [
        'chuẩn bị đồ cắm trại qua đêm', 'chọn lều cắm trại 4 người', 'cách dựng lều chống gió', 'đệm hơi cắm trại', 'túi ngủ giữ nhiệt',
        'bếp ga mini dã ngoại', 'nấu ăn đơn giản khi camping', 'nhóm lửa trại an toàn', 'dọn rác giữ sạch rừng', 'xác định phương hướng tự nhiên',
        'đọc bản đồ địa hình', 'kỹ năng trekking đường dài', 'chọn giày leo núi bám tốt', 'ba lô trợ lực trekking', 'gậy trekking chống trượt',
        'phòng chống say độ cao', 'xử lý phồng rộp chân', 'trang phục nhiều lớp layer', 'áo mưa trekking gọn nhẹ', 'đèn pin đội đầu dã ngoại',
        'lọc nước suối khẩn cấp', 'túi sơ cứu đi rừng', 'quan sát bầu trời đêm', 'nhận diện chòm sao cơ bản', 'chụp ảnh dải ngân hà',
        'ngắm bình minh trên đỉnh núi', 'cắm trại ven hồ', 'cắm trại bãi biển', 'chèo thuyền kayak', 'chèo SUP mặt hồ',
        'đạp xe địa hình MTB', 'chạy trail đường mòn', 'ngắm chim tự nhiên', 'nhận diện cây thuốc quanh nhà', 'phòng tránh côn trùng rừng',
        'an toàn khi gặp mưa giông', 'thắt nút dây thừng cơ bản', 'mắc võng giữa hai thân cây', 'tạo nơi trú ẩn tạm', 'giữ ấm cơ thể ban đêm',
        'kiểm tra thời tiết trước chuyến đi', 'bảo quản thiết bị chống ẩm', 'lên thực đơn năng lượng cao', 'đi bộ khám phá vườn quốc gia', 'bảo vệ động vật hoang dã',
        'du lịch không rác thải nhựa', 'ghép đoàn trekking an toàn', 'chụp ảnh phong cảnh núi rừng', 'viết nhật ký hành trình', 'phục hồi sau chuyến leo núi'
      ]
    },
    {
      label: 'sức khỏe & vận động',
      items: [
        'tập chạy bộ cho người mới', 'cách thở đúng khi chạy', 'giãn cơ sau chạy bộ', 'lịch tập chạy 5km', 'chọn giày chạy êm chân',
        'yoga sáng 15 phút', 'yoga giảm đau vai gáy', 'yoga thư giãn trước ngủ', 'tư thế chào mặt trời', 'bài tập hít thở 4-7-8',
        'đi bộ 10.000 bước mỗi ngày', 'bài tập plank đúng tư thế', 'tập squat tại nhà', 'hít đất tăng dần thể lực', 'bài tập giãn cơ lưng',
        'kéo giãn cổ tay dân văn phòng', 'tư thế ngồi đúng giảm mỏi lưng', 'tập bơi sải cơ bản', 'bơi ếch giữ sức bền', 'nhảy dây đốt năng lượng',
        'đạp xe thể dục buổi sáng', 'cầu lông kỹ thuật phát cầu', 'bóng đá phong trào khởi động', 'bóng bàn phản xạ nhanh', 'bóng rổ ném rổ chuẩn',
        'uống đủ nước mỗi ngày', 'xây dựng thói quen ngủ sớm', 'vệ sinh giấc ngủ tốt', 'giảm ánh sáng xanh ban đêm', 'quản lý căng thẳng tự nhiên',
        'thiền chánh niệm 10 phút', 'viết nhật ký biết ơn', 'nghỉ ngơi giữa giờ làm việc', 'quy tắc 20-20-20 cho mắt', 'giữ nhịp sinh học ổn định',
        'chăm sóc da cơ bản hàng ngày', 'bôi kem chống nắng đúng cách', 'chăm sóc tóc khỏe tự nhiên', 'chăm sóc răng miệng đúng chuẩn', 'rửa tay phòng bệnh theo mùa',
        'phòng cảm cúm khi giao mùa', 'xử lý vết trầy xước nhỏ', 'nhận biết dấu hiệu mất nước', 'kiểm tra huyết áp định kỳ', 'khám sức khỏe tổng quát năm',
        'ăn chậm nhai kỹ tốt tiêu hóa', 'giảm đồ uống nhiều đường', 'tăng rau xanh trái cây tươi', 'cân bằng bữa sáng đủ chất', 'lịch vận động tuần linh hoạt'
      ]
    },
    {
      label: 'dinh dưỡng thực phẩm',
      items: [
        'thực đơn eat clean tiết kiệm', 'bữa sáng nhanh 10 phút', 'cơm hộp mang đi làm', 'phối hợp đạm tinh bột chất xơ', 'chất béo tốt từ quả bơ',
        'các loại hạt dinh dưỡng', 'yến mạch qua đêm overnight oats', 'trứng luộc bao nhiêu phút ngon', 'ức gà áp chảo không khô', 'cá hồi giàu omega-3',
        'đậu phụ giàu đạm thực vật', 'hạt chia ngâm nước đúng cách', 'sữa chua không đường lợi khuẩn', 'trái cây ít đường cho bữa phụ', 'rau cải xanh giàu vitamin',
        'bông cải xanh hấp giữ chất', 'khoai lang thay cơm trắng', 'gạo lứt nấu dẻo dễ ăn', 'đậu đen xanh lòng', 'đậu lăng nấu súp bổ dưỡng',
        'cách đọc nhãn dinh dưỡng', 'kiểm tra lượng muối ẩn', 'phân biệt đường tự nhiên và tinh luyện', 'chọn dầu ăn chiên xào phù hợp', 'bảo quản rau tươi cả tuần',
        'sơ chế thịt cá không tanh', 'cấp đông thực phẩm an toàn', 'rã đông đúng cách giữ vị', 'menu cho ngày trời nóng', 'món canh ấm bụng mùa đông',
        'dinh dưỡng cho người chạy bộ', 'ăn gì trước buổi tập', 'ăn gì phục hồi sau tập', 'bữa phụ lành mạnh văn phòng', 'nấu ăn ít dầu bằng nồi chiên',
        'làm salad sốt mè rang', 'làm salad ức gà chanh leo', 'cuộn gỏi rau củ ngũ sắc', 'canh rong biển đậu hũ', 'súp bí đỏ kem tươi',
        'cháo yến mạch thịt bằm', 'cách cân đối khẩu phần ăn', 'giảm lãng phí thực phẩm', 'lập danh sách đi chợ tuần', 'chọn trái cây theo mùa',
        'mẹo khử mùi tủ lạnh tự nhiên', 'rửa rau củ sạch an toàn', 'trữ gạo không bị mọt', 'phân loại rác hữu cơ nhà bếp', 'nấu ăn cho gia đình 4 người'
      ]
    },
    {
      label: 'nhà cửa & nội thất',
      items: [
        'phong cách nội thất tối giản', 'phong cách Bắc Âu Scandinavian', 'phong cách Japandi ấm áp', 'phối màu sơn phòng khách', 'chọn rèm cửa cản sáng',
        'bố trí ánh sáng vàng ấm', 'chọn thảm trải sàn dễ vệ sinh', 'tối ưu căn hộ nhỏ 35m2', 'tận dụng gầm giường lưu trữ', 'kệ treo tường tiết kiệm diện tích',
        'sắp xếp tủ quần áo gọn gàng', 'gấp quần áo kiểu KonMari', 'dọn dẹp bàn làm việc sạch đẹp', 'sắp xếp góc học tập tại nhà', 'sắp xếp nhà bếp khoa học',
        'dọn tủ lạnh theo từng ngăn', 'sắp xếp phòng tắm khô thoáng', 'làm sạch gương không để vệt', 'tẩy cặn vòi sen inox', 'khử mùi ẩm mốc mùa mưa',
        'mẹo giặt đồ trắng sạch sáng', 'bảo quản áo len không xù lông', 'ủi áo sơ mi phẳng nhanh', 'tẩy vết cà phê trên áo', 'vệ sinh nệm định kỳ',
        'chăm sóc sàn gỗ bền đẹp', 'chống ồn cửa sổ phòng ngủ', 'thông gió tự nhiên cho nhà', 'chọn cây xanh lọc không khí', 'trang trí ban công nhỏ chill',
        'bố trí góc đọc sách ấm cúng', 'treo tranh tường cân đối', 'chọn ghế ngồi học êm lưng', 'bố trí dây điện gọn gàng', 'kiểm tra ổ cắm an toàn',
        'thay pin đồng hồ treo tường', 'sửa bản lề tủ bị kêu', 'tra dầu khóa cửa bị kẹt', 'thông tắc bồn rửa chén nhẹ', 'kiểm tra đường nước rò rỉ',
        'chọn máy lọc không khí phòng ngủ', 'vệ sinh lưới lọc điều hòa', 'vệ sinh cánh quạt trần an toàn', 'tối ưu hóa đơn điện mùa hè', 'tự làm nước lau sàn thảo mộc',
        'phân loại đồ cũ tái sử dụng', 'dọn nhà tổng vệ sinh đón Tết', 'quy tắc 5 phút dọn nhà mỗi ngày', 'mẹo chống muỗi tự nhiên', 'giữ nhà luôn thơm dễ chịu'
      ]
    },
    {
      label: 'cây cảnh & làm vườn',
      items: [
        'cây trầu bà dễ trồng trong nhà', 'cây lưỡi hổ ít cần tưới', 'cây kim tiền phong thủy', 'cây lan ý nở hoa trắng', 'cây thường xuân leo ban công',
        'cây sen đá cho người mới', 'xương rồng cảnh mini', 'chăm sóc cây Monstera lá xẻ', 'cây bàng Singapore trong phòng', 'cây phát tài núi',
        'trồng rau mầm tại nhà', 'trồng hành lá bằng cốc nước', 'trồng xà lách thùng xốp', 'trồng cà chua bi ban công', 'trồng rau thơm húng quế',
        'trồng ớt hiểm chậu nhỏ', 'trồng sả đuổi muỗi', 'trồng bạc hà pha trà', 'trồng nha đam chữa cháy nắng', 'trồng hoa hồng leo',
        'chăm sóc hoa lan hồ điệp', 'hoa cẩm tú cầu đổi màu', 'hoa hướng dương mini', 'hoa mười giờ rực rỡ', 'hoa giấy chịu nắng giỏi',
        'trộn đất trồng tơi xốp', 'làm phân compost từ rác bếp', 'tưới nước sáng hay chiều tốt', 'nhận biết cây bị úng rễ', 'dấu hiệu cây thiếu ánh sáng',
        'cách bón phân hữu cơ đúng liều', 'cắt tỉa cành kích thích ra lá', 'nhân giống cây bằng giâm cành', 'chiết cành cây ăn quả', 'chăm sóc cây cảnh mùa mưa',
        'phòng trừ rệp sáp tự nhiên', 'dùng nước tỏi ớt đuổi sâu', 'làm giá thể xơ dừa trấu hun', 'chọn chậu có lỗ thoát nước', 'làm terrarium lọ thủy tinh',
        'bố trí vườn tường đứng', 'tưới nhỏ giọt tự động tiết kiệm', 'ghi chép lịch tưới cây', 'làm vườn sân thượng xanh mát', 'chăm sóc bonsai cơ bản',
        'trồng chanh không hạt chậu lớn', 'trồng dâu tây xứ mát', 'ươm hạt giống nhanh nảy mầm', 'vệ sinh lá cây bám bụi', 'tận dụng chai nhựa làm chậu'
      ]
    },
    {
      label: 'học tập & ngoại ngữ',
      items: [
        'phương pháp học Pomodoro', 'ghi chép Cornell hiệu quả', 'vẽ sơ đồ tư duy mindmap', 'ôn thi bằng Active Recall', 'lặp lại ngắt quãng Spaced Repetition',
        'lập kế hoạch học tập tuần', 'vượt qua sự trì hoãn', 'tập trung sâu deep work', 'đọc sách nhanh nắm ý chính', 'tóm tắt chương sách gọn gàng',
        'từ vựng tiếng Anh giao tiếp', 'phát âm chuẩn bảng IPA', 'luyện nghe tiếng Anh shadowing', 'học 12 thì tiếng Anh cơ bản', 'mẫu câu tiếng Anh du lịch',
        'tiếng Anh phỏng vấn xin việc', 'viết email tiếng Anh lịch sự', 'luyện nói tiếng Anh mỗi ngày', 'học tiếng Anh qua phim phụ đề', 'học tiếng Anh qua podcast',
        'từ vựng tiếng Nhật bảng Hiragana', 'bảng Katakana cho người mới', 'tiếng Nhật giao tiếp hàng ngày', 'tiếng Hàn bảng Hangul', 'tiếng Hàn du lịch cơ bản',
        'tiếng Trung Pinyin thanh điệu', 'từ vựng tiếng Trung giao tiếp', 'tiếng Pháp cơ bản chào hỏi', 'tiếng Đức nhập môn', 'tiếng Tây Ban Nha cơ bản',
        'kỹ năng thuyết trình tự tin', 'giọng nói rõ ràng khi phát biểu', 'cấu trúc bài thuyết trình 3 phần', 'làm việc nhóm hiệu quả', 'lắng nghe chủ động',
        'giải quyết xung đột văn minh', 'quản lý thời gian ma trận Eisenhower', 'đặt mục tiêu SMART rõ ràng', 'viết báo cáo mạch lạc', 'kỹ năng đặt câu hỏi đúng',
        'học toán tư duy trực quan', 'hiểu vật lý qua thí nghiệm', 'ghi nhớ mốc lịch sử bằng dòng thời gian', 'học địa lý qua bản đồ', 'viết văn nghị luận thuyết phục',
        'tìm nguồn tài liệu học uy tín', 'đánh giá thông tin đáng tin cậy', 'ghi nhớ tên người mới gặp', 'tự học một kỹ năng mới 30 ngày', 'xây dựng thói quen đọc 20 trang ngày'
      ]
    },
    {
      label: 'sách & văn học',
      items: [
        'văn học Việt Nam kinh điển', 'Truyện Kiều Nguyễn Du', 'thơ Xuân Quỳnh', 'thơ Hàn Mặc Tử', 'truyện ngắn Nam Cao',
        'văn học Nguyễn Nhật Ánh', 'tiểu thuyết trinh thám kinh điển', 'sách Sherlock Holmes', 'sách Agatha Christie', 'tiểu thuyết kỳ ảo fantasy',
        'truyện khoa học viễn tưởng', 'sách lịch sử thế giới', 'hồi ký nhân vật truyền cảm hứng', 'sách tâm lý học dễ đọc', 'sách tư duy phản biện',
        'sách phát triển bản thân chọn lọc', 'sách quản lý tài chính cơ bản', 'sách nuôi dưỡng thói quen tốt', 'sách nghệ thuật giao tiếp', 'sách viết lách sáng tạo',
        'văn học Nhật Bản Haruki Murakami', 'văn học Pháp kinh điển', 'Hoàng Tử Bé Antoine', 'văn học Nga thế kỷ 19', 'văn học Anh thế kỷ 19',
        'truyện ngụ ngôn Aesop', 'cổ tích Việt Nam ý nghĩa', 'sách minh họa cho thiếu nhi', 'sách bách khoa khám phá', 'sách khoa học thường thức',
        'vũ trụ học phổ thông', 'sách sinh học tiến hóa', 'sách kiến trúc nghệ thuật', 'sách ẩm thực văn hóa', 'sách du ký truyền cảm hứng',
        'cách chọn sách phù hợp trình độ', 'xây dựng góc đọc sách tại nhà', 'viết cảm nhận sách review', 'lập danh sách sách đọc năm', 'tham gia câu lạc bộ đọc sách',
        'bảo quản sách giấy tránh ẩm', 'phân biệt ấn bản sách', 'nghe sách nói khi di chuyển', 'đọc sách điện tử mỏi mắt ít', 'tặng sách ý nghĩa cho bạn bè',
        'trao đổi sách cũ tiết kiệm', 'tìm sách tại thư viện công cộng', 'tìm sách miễn phí hợp pháp', 'kể chuyện cho trẻ trước khi ngủ', 'văn hóa đọc trong gia đình'
      ]
    },
    {
      label: 'lịch sử & văn hóa',
      items: [
        'lịch sử dựng nước Văn Lang', 'triều đại nhà Lý', 'triều đại nhà Trần', 'kháng chiến chống Nguyên Mông', 'triều đại nhà Lê sơ',
        'văn hóa triều Nguyễn Huế', 'phố cổ thương cảng Hội An', 'di sản trống đồng Đông Sơn', 'nghệ thuật hát bội tuồng', 'quan họ Bắc Ninh',
        'đờn ca tài tử Nam Bộ', 'nhã nhạc cung đình Huế', 'không gian văn hóa cồng chiêng', 'lễ hội Đền Hùng', 'Tết Nguyên Đán cổ truyền',
        'Tết Trung Thu rước đèn', 'áo dài Việt Nam qua các thời kỳ', 'nón lá truyền thống', 'làng gốm Bát Tràng', 'làng lụa Vạn Phúc',
        'tranh dân gian Đông Hồ', 'nghệ thuật múa rối nước', 'văn minh Ai Cập cổ đại', 'kim tự tháp Giza', 'văn minh Lưỡng Hà',
        'Hy Lạp cổ đại', 'đế chế La Mã', 'con đường tơ lụa', 'thời kỳ Phục Hưng châu Âu', 'cách mạng công nghiệp',
        'thế giới thế kỷ 20', 'văn hóa trà đạo Nhật Bản', 'nghệ thuật gấp giấy origami', 'kiến trúc đền chùa châu Á', 'lịch sử chữ viết nhân loại',
        'lịch sử phát minh giấy in', 'lịch sử hàng hải khám phá', 'kỳ quan thế giới cổ đại', '7 kỳ quan thế giới mới', 'di sản thiên nhiên UNESCO',
        'lịch sử âm nhạc cổ điển', 'lịch sử điện ảnh thế giới', 'lịch sử nhiếp ảnh', 'lịch sử đồng hồ cơ', 'lịch sử cà phê thế giới',
        'lịch sử sô-cô-la', 'văn hóa ẩm thực đường phố', 'phong tục chào hỏi các nước', 'bảo tồn ngôn ngữ bản địa', 'du lịch tìm hiểu bảo tàng'
      ]
    },
    {
      label: 'khoa học & vũ trụ',
      items: [
        'hệ mặt trời 8 hành tinh', 'nguồn gốc hố đen vũ trụ', 'chu kỳ mặt trăng', 'hiện tượng nhật thực nguyệt thực', 'mưa sao băng hàng năm',
        'cực quang hình thành thế nào', 'tinh vân trong ngân hà', 'sao chổi và tiểu hành tinh', 'kính thiên văn James Webb', 'trạm vũ trụ quốc tế ISS',
        'cách con người lên mặt trăng', 'nhiệm vụ thám hiểm sao Hỏa', 'khí quyển Trái Đất các tầng', 'vòng tuần hoàn nước tự nhiên', 'hiện tượng cầu vồng',
        'vì sao bầu trời màu xanh', 'sấm sét và cách phòng tránh', 'núi lửa và mảng kiến tạo', 'động đất hoạt động ra sao', 'dòng hải lưu đại dương',
        'hệ sinh thái rạn san hô', 'rừng mưa nhiệt đới', 'vòng đời bướm đẹp kỳ diệu', 'chim di cư tìm đường', 'cá voi giao tiếp dưới biển',
        'tại sao lá cây đổi màu thu', 'quang hợp tạo oxy', 'cấu trúc ADN đơn giản', 'giác quan loài mèo', 'hành vi thông minh cá heo',
        'tốc độ ánh sáng là gì', 'trọng lực trên mặt trăng', 'nam châm và từ trường', 'điện tĩnh mùa hanh khô', 'âm thanh truyền trong nước',
        'áp suất khí quyển đời sống', 'năng lượng mặt trời sạch', 'năng lượng gió ngoài khơi', 'tái chế nhựa hiệu quả', 'biến đổi khí hậu cơ bản',
        'dấu chân carbon cá nhân', 'bảo vệ tầng ozon', 'nguyên tố hóa học quanh ta', 'vì sao băng nổi trên nước', 'lên men làm sữa chua',
        'thí nghiệm khoa học vui tại nhà', 'giải thích hiện tượng sương mù', 'chu kỳ thủy triều biển', 'tại sao biển có vị mặn', 'bản đồ sao mùa đông'
      ]
    },
    {
      label: 'âm nhạc & nhạc cụ',
      items: [
        'học guitar đệm hát cơ bản', '4 hợp âm vàng chơi trăm bài', 'cách lên dây đàn guitar', 'thay dây đàn guitar tại nhà', 'đệm điệu ballad cơ bản',
        'chơi ukulele cho người mới', 'hợp âm ukulele vui nhộn', 'học piano tay trái tay phải', 'đọc khuông nhạc khóa Sol', 'luyện cảm âm cơ bản',
        'học sáo trúc hơi đều', 'đàn kalimba giai điệu êm', 'trống cajon giữ nhịp', 'chơi harmonica cơ bản', 'giới thiệu đàn violin',
        'cách chọn đàn guitar đầu tiên', 'bảo quản đàn gỗ tránh nứt', 'hát đúng nhịp đúng phách', 'luyện lấy hơi bụng khi hát', 'chăm sóc giọng hát không khàn',
        'nhạc cổ điển Mozart', 'bản giao hưởng Beethoven', 'nhạc piano Chopin', 'nhạc Baroque Vivaldi', 'nhạc jazz thư giãn buổi tối',
        'nhạc lo-fi tập trung học bài', 'nhạc acoustic quán cà phê', 'nhạc bolero trữ tình', 'nhạc indie Việt nhẹ nhàng', 'nhạc phim Ghibli Joe Hisaishi',
        'lịch sử nhạc rock & roll', 'lịch sử nhạc blues', 'nhạc điện tử ambient ngủ ngon', 'âm thanh thiên nhiên mưa rơi', 'playlist chạy bộ tràn năng lượng',
        'playlist dọn nhà vui vẻ', 'playlist lái xe đường dài', 'tìm bài hát qua giai điệu', 'cách tổ chức thư viện nhạc', 'nghe nhạc lossless là gì',
        'chọn tai nghe nghe nhạc êm', 'bảo vệ thính giác khi nghe tai nghe', 'đọc lời bài hát học tiếng Anh', 'viết lời bài hát đơn giản', 'tìm hiểu nhịp 3/4 và 4/4',
        'cấu trúc một bài hát pop', 'nhạc cụ truyền thống đàn tranh', 'đàn bầu độc huyền cầm', 'đàn nguyệt dân gian', 'đi xem hòa nhạc trực tiếp'
      ]
    },
    {
      label: 'điện ảnh & giải trí',
      items: [
        'phim hoạt hình Studio Ghibli', 'phim Pixar giàu cảm xúc', 'phim tài liệu thiên nhiên đẹp', 'phim khoa học viễn tưởng hay', 'phim trinh thám xoắn não',
        'phim tình cảm nhẹ nhàng', 'phim hài gia đình cuối tuần', 'phim lịch sử đáng xem', 'phim Việt Nam nổi bật', 'phim ngắn nghệ thuật sáng tạo',
        'ngôn ngữ ánh sáng trong phim', 'góc quay điện ảnh cơ bản', 'nhạc phim truyền cảm hứng', 'cách viết cảm nhận phim', 'chọn phim theo tâm trạng',
        'tổ chức đêm xem phim tại nhà', 'làm bắp rang bơ rạp chiếu', 'giải thưởng điện ảnh Oscar', 'liên hoan phim Cannes', 'lịch sử hoạt hình 2D',
        'chơi cờ vua khai cuộc cơ bản', 'chiến thuật cờ vua nhập thành', 'chơi cờ tướng mẹo hay', 'cờ caro luyện tư duy', 'xếp hình Sudoku rèn trí não',
        'giải khối Rubik 3x3 cơ bản', 'chơi board game cùng bạn bè', 'Uno luật chơi biến thể', 'Catan trò chơi chiến thuật', 'Cờ tỷ phú Monopoly',
        'Ma sói luật chơi nhóm', 'Cờ vây nhập môn', 'trò chơi đố vui lịch sử', 'đố mẹo dân gian Việt', 'xếp tranh ghép hình puzzle',
        'sưu tầm tem thư cổ', 'sưu tầm mô hình thu nhỏ', 'trò chơi dân gian ô ăn quan', 'nhảy dây tập thể', 'đá cầu sân trường',
        'thả diều buổi chiều gió', 'chụp ảnh góc phố hoàng hôn', 'quay vlog du lịch ngắn', 'dựng video kỷ niệm gia đình', 'tạo album ảnh năm',
        'hoạt động cuối tuần không điện thoại', 'thư giãn đọc truyện tranh', 'tìm hiểu nghệ thuật kịch nói', 'đi xem triển lãm ánh sáng', 'cắm hoa tươi trang trí bàn'
      ]
    },
    {
      label: 'nhiếp ảnh & nghệ thuật',
      items: [
        'quy tắc một phần ba bố cục', 'chụp ảnh điện thoại đẹp tự nhiên', 'tận dụng ánh sáng cửa sổ', 'chụp giờ vàng hoàng hôn', 'chụp ảnh ngược sáng bóng đen',
        'chụp chân dung xóa phông', 'chụp ảnh đồ ăn hấp dẫn', 'chụp ảnh đường phố candid', 'chụp ảnh kiến trúc đối xứng', 'chụp ảnh phản chiếu mặt nước',
        'chụp ảnh sản phẩm nền trắng', 'chụp ảnh macro giọt sương', 'chụp ảnh bầu trời sao', 'chỉnh sáng ảnh cân bằng', 'phối màu ấm lạnh ảnh',
        'chụp ảnh đen trắng có chiều sâu', 'kể chuyện qua bộ ảnh du lịch', 'tạo dáng chụp ảnh tự nhiên', 'vệ sinh ống kính điện thoại', 'lưu trữ ảnh gia đình an toàn',
        'vẽ ký họa bút chì cơ bản', 'tập vẽ bóng khối lập phương', 'vẽ phong cảnh màu nước', 'vẽ hoa lá bằng màu sáp', 'vẽ tranh acrylic trên canvas',
        'chọn cọ vẽ cho người mới', 'phối màu cơ bản vòng màu', 'màu tương phản và tương đồng', 'vẽ chữ nghệ thuật calligraphy', 'viết chữ tay bullet journal',
        'trang trí sổ tay kế hoạch', 'nghệ thuật cắt giấy kirigami', 'vẽ mandala thư giãn', 'tô màu chữa lành người lớn', 'nghệ thuật tranh khảm mosaic',
        'chụp ảnh bảo tàng nghệ thuật', 'hiểu trường phái ấn tượng', 'hiểu nghệ thuật tối giản', 'tìm cảm hứng sáng tạo mỗi ngày', 'giữ sổ phác thảo sketch hàng ngày',
        'làm móc khóa đất sét tự khô', 'làm nến thơm tinh dầu tại nhà', 'làm xà phòng handmade', 'làm thiệp chúc mừng thủ công', 'gói quà giấy kraft đẹp mắt',
        'đan khăn len mũi đơn giản', 'móc len hình gấu mini', 'thêu tay hoa văn nhỏ áo', 'vẽ họa tiết túi vải tote', 'tái chế lọ thủy tinh làm đèn'
      ]
    },
    {
      label: 'thủ công & DIY',
      items: [
        'gấp hạc giấy origami', 'gấp hoa sen giấy', 'gấp máy bay bay xa', 'gấp hộp đựng đồ giấy', 'làm phong bì thủ công',
        'làm vòng tay dây dù paracord', 'kết vòng tay hạt cườm', 'làm hoa kẽm nhung dễ thương', 'làm hoa giấy nhún tặng lễ', 'làm kẹp sách bookmark xinh',
        'làm sổ tay khâu chỉ gáy', 'đóng khung ảnh gỗ tự làm', 'làm giá đỡ điện thoại gỗ', 'tái chế thùng carton làm kệ', 'tái chế quần jean thành túi',
        'tô vẽ lại giày vải cũ', 'sơn lại ghế gỗ cũ như mới', 'dán giấy decal làm mới bàn', 'làm chuông gió vỏ sò', 'làm dreamcatcher treo phòng',
        'làm lồng đèn Trung Thu tre', 'trang trí vòng nguyệt quế Noel', 'làm cây thông giấy để bàn', 'trang trí bao lì xì Tết', 'làm lịch để bàn in ảnh',
        'làm khay đựng trang sức đất sét', 'đúc tượng thạch cao tô màu', 'làm chậu xi măng mini', 'cắm hoa phong cách Nhật Ikebana', 'làm bó hoa kẹo mút',
        'mẹo khâu cúc áo chắc chắn', 'vá lỗ nhỏ quần áo tinh tế', 'sửa khóa kéo bị hở', 'làm túi thơm hoa oải hương', 'làm tinh dầu vỏ cam tự nhiên',
        'chế nước tẩy keo dán nhãn', 'bảo quản kéo dao luôn sắc', 'dụng cụ DIY cơ bản trong nhà', 'chọn keo dán đúng vật liệu', 'an toàn khi dùng dao rọc giấy',
        'dọn hộp dụng cụ ngăn nắp', 'lên ý tưởng quà tặng handmade', 'chụp ảnh thành phẩm thủ công', 'đóng gói đồ dễ vỡ gửi xa', 'tự làm bảng ghi chú gỗ bần',
        'làm dây treo ảnh polaroid', 'làm lọ điều ước cát màu', 'tự làm giấy tái chế từ báo', 'làm con rối tất cho trẻ', 'góc sáng tạo cuối tuần cùng con'
      ]
    },
    {
      label: 'tài chính & tiêu dùng',
      items: [
        'nguyên tắc quản lý tiền 50-30-20', 'xây dựng quỹ dự phòng khẩn cấp', 'ghi chép chi tiêu hàng ngày', 'lập ngân sách gia đình tháng', 'cách tiết kiệm cho chuyến du lịch',
        'mục tiêu tiết kiệm ngắn hạn', 'so sánh giá trước khi mua', 'quy tắc 24 giờ tránh mua bốc đồng', 'lập danh sách mua sắm trước', 'phân biệt nhu cầu và mong muốn',
        'tối ưu chi phí ăn uống tuần', 'quản lý hóa đơn điện nước gas', 'hủy các gói đăng ký không dùng', 'giảm chi phí đi lại hàng tháng', 'mua sắm đồ cũ còn tốt',
        'bảo quản đồ dùng bền lâu hơn', 'kiểm tra bảo hành khi mua hàng', 'chọn bảo hiểm cơ bản cần hiểu', 'lãi kép là gì dễ hiểu', 'lạm phát ảnh hưởng tiền tiết kiệm',
        'gửi tiết kiệm kỳ hạn phù hợp', 'phân bổ thu nhập đầu tháng', 'chuẩn bị tài chính cưới hỏi', 'lên kế hoạch tài chính đón con', 'dạy trẻ giá trị đồng tiền',
        'tiền tiêu vặt cho học sinh', 'tính toán chi phí nuôi thú cưng', 'lập quỹ bảo dưỡng xe máy', 'tiết kiệm khi mua vé máy bay', 'săn mã giảm giá tỉnh táo',
        'tránh lừa đảo mua hàng online', 'kiểm tra uy tín người bán', 'đọc kỹ chính sách đổi trả', 'so sánh chi phí thuê và mua nhà', 'ước tính chi phí chuyển nhà',
        'quản lý nợ thẻ tín dụng an toàn', 'hiểu lãi suất thẻ tín dụng', 'tự kiểm tra sao kê hàng tháng', 'đặt hạn mức chi tiêu tuần', 'review tài chính cuối mỗi tháng',
        'lập kế hoạch nghỉ hưu sớm', 'đa dạng hóa nguồn thu nhập', 'tính giá trị theo giờ làm việc', 'mua thực phẩm số lượng hợp lý', 'chọn thiết bị gia dụng tiết kiệm điện',
        'trao đổi đồ dùng trong cộng đồng', 'mẹo đi siêu thị không quá ngân sách', 'kiểm soát chi tiêu dịp lễ Tết', 'quỹ sức khỏe định kỳ gia đình', 'thói quen tài chính bền vững'
      ]
    },
    {
      label: 'thú cưng & đời sống',
      items: [
        'chăm sóc mèo con mới về nhà', 'dinh dưỡng cơ bản cho mèo', 'chải lông mèo giảm búi lông', 'tập mèo đi vệ sinh đúng khay', 'dọn khay cát mèo khử mùi',
        'đồ chơi giúp mèo vận động', 'dấu hiệu mèo đang vui vẻ', 'tiêm phòng cơ bản cho mèo', 'chăm sóc chó con mới nuôi', 'huấn luyện chó ngồi bắt tay',
        'dắt chó đi dạo an toàn', 'tắm cho chó tại nhà đúng cách', 'cắt móng cho thú cưng an toàn', 'vệ sinh tai cho chó mèo', 'giữ ấm thú cưng mùa đông',
        'phòng sốc nhiệt thú cưng hè', 'nuôi cá cảnh thủy sinh mini', 'setup hồ cá cho người mới', 'nuôi cá betta đẹp khỏe', 'thay nước hồ cá đúng tỷ lệ',
        'nuôi chim cảnh ăn gì tốt', 'nuôi hamster sạch sẽ không mùi', 'chọn lồng rộng cho thú nhỏ', 'chăm sóc thỏ cảnh trong nhà', 'trách nhiệm khi nhận nuôi thú',
        'tìm bệnh viện thú y uy tín', 'sơ cứu cơ bản khi thú bị thương', 'mang thú cưng đi du lịch xa', 'dọn lông thú bám trên sofa', 'lưu giữ kỷ niệm cùng thú cưng',
        'mẹo giao tiếp lịch sự hàng xóm', 'văn hóa xếp hàng nơi công cộng', 'ứng xử văn minh trên mạng', 'chăm sóc sức khỏe người lớn tuổi', 'chọn quà thăm người ốm tinh tế',
        'lên kế hoạch tiệc sinh nhật nhỏ', 'tổ chức họp lớp gắn kết', 'ghi nhớ ngày kỷ niệm gia đình', 'gọi điện thăm ba mẹ mỗi tuần', 'viết thư tay gửi người thân',
        'tình nguyện vì cộng đồng địa phương', 'hiến máu nhân đạo cần biết gì', 'bảo vệ môi trường khu phố', 'giảm sử dụng túi nilon khi đi chợ', 'dùng bình nước cá nhân mỗi ngày',
        'phân loại rác tại nguồn', 'đóng góp sách cũ cho thư viện', 'an toàn giao thông mùa mưa', 'kiểm tra lốp xe định kỳ', 'kỹ năng sơ cứu nghẹn cơ bản'
      ]
    }
  ];

  // Tạo đủ 1.000 chủ đề phi IT không trùng lặp từ 20 nhóm × 50 mục
  const ALL_TOPICS = [];
  for (const ds of DOMAIN_SETS) {
    for (const item of ds.items) {
      ALL_TOPICS.push([item, ds.label]);
    }
  }

  const target = window.APP_DATA.CLEAN_WEBSITES;
  const need = Math.max(0, 100000 - target.length);
  const added = [];
  let count = 0;

  outer:
  for (let ti = 0; ti < ALL_TOPICS.length; ti++) {
    const [topic, domain] = ALL_TOPICS[ti];
    const encoded = encodeURIComponent(topic);
    const topicTitle = topic.charAt(0).toUpperCase() + topic.slice(1);
    for (let si = 0; si < SOURCES.length; si++) {
      if (count >= need) break outer;
      const src = SOURCES[si];
      added.push({
        name: `${src.host} — ${topicTitle}`,
        url: `${src.base}${encoded}`,
        cat: src.cat,
        desc: `Khám phá "${topic}" trên ${src.host} (${src.tag} • ${domain}).`,
        kw: `${topic} ${domain} ${src.tag} ${src.host} doi song phi it`
      });
      count++;
    }
  }

  // Nối thẳng theo từng cụm để không vượt giới hạn call stack của .push(...bigArray)
  const CHUNK = 5000;
  for (let i = 0; i < added.length; i += CHUNK) {
    Array.prototype.push.apply(target, added.slice(i, i + CHUNK));
  }
})();
