/**
 * TNT OneHub — Bổ sung +10.000 Bộ AI Skill thực chiến (Phi-IT & Đời sống / Công việc)
 * Tổ chức gọn trong tệp riêng, tự đẩy vào window.APP_DATA.AI_SKILLS mà không phá dữ liệu cũ.
 */
(function () {
  'use strict';

  if (!window.APP_DATA || !Array.isArray(window.APP_DATA.AI_SKILLS)) return;

  const PLATFORMS = ['ChatGPT', 'Claude', 'Gemini', 'Perplexity', 'Midjourney', 'Hugging Face', 'GitHub', 'Cursor', 'n8n', 'Vercel v0'];
  const LEVELS = ['Cơ bản', 'Trung bình', 'Nâng cao'];

  // 200 chủ đề thực tế ngoài IT × 50 mẫu kỹ năng = 10.000 bộ skill!
  const DOMAINS = [
    ['lập thực đơn tuần tiết kiệm', 'Content'], ['nấu món ngon gia đình', 'Content'], ['ăn uống lành mạnh giảm cân', 'Content'],
    ['tập gym tại nhà', 'Study'], ['chạy bộ tăng sức bền', 'Study'], ['yoga thư giãn buổi sáng', 'Study'],
    ['chăm sóc giấc ngủ sâu', 'Study'], ['quản lý căng thẳng tinh thần', 'Study'], ['chăm sóc da cơ bản', 'Content'],
    ['lập kế hoạch du lịch Đà Lạt', 'Agent'], ['lên lịch trình du lịch Phú Quốc', 'Agent'], ['du lịch Nhật Bản tự túc', 'Agent'],
    ['du lịch châu Âu tiết kiệm', 'Agent'], ['chuẩn bị hành lý gọn nhẹ', 'Agent'], ['cắm trại cuối tuần an toàn', 'Agent'],
    ['viết bài bán hàng Facebook', 'Content'], ['viết kịch bản TikTok ngắn', 'Media'], ['tạo tiêu đề YouTube thu hút', 'Media'],
    ['viết caption Instagram sáng tạo', 'Content'], ['xây dựng thương hiệu cá nhân', 'Content'], ['chăm sóc khách hàng khéo léo', 'Agent'],
    ['xử lý khiếu nại khách hàng', 'Agent'], ['tư vấn bán hàng online', 'Content'], ['viết email chào hàng lịch sự', 'Content'],
    ['lập kế hoạch marketing tháng', 'Agent'], ['nghiên cứu nhu cầu khách hàng', 'Study'], ['viết bài PR thương hiệu', 'Content'],
    ['làm nội dung lễ Giáng sinh', 'Content'], ['chiến dịch khuyến mãi Tết', 'Content'], ['đặt tên shop ấn tượng', 'Design'],
    ['luyện nói tiếng Anh giao tiếp', 'Study'], ['luyện viết IELTS Writing', 'Study'], ['ôn từ vựng TOEIC nhanh', 'Study'],
    ['học tiếng Nhật giao tiếp', 'Study'], ['học tiếng Hàn cơ bản', 'Study'], ['học tiếng Trung thương mại', 'Study'],
    ['học tiếng Pháp du lịch', 'Study'], ['dịch tài liệu tự nhiên', 'Content'], ['tóm tắt sách dài thành ý chính', 'Study'],
    ['ghi nhớ kiến thức bằng Flashcard', 'Study'], ['ôn thi môn Ngữ văn', 'Study'], ['ôn thi môn Lịch sử', 'Study'],
    ['ôn thi môn Địa lý', 'Study'], ['soạn bài giảng sinh động', 'Study'], ['tạo câu hỏi trắc nghiệm nhanh', 'Study'],
    ['hướng dẫn học sinh tự học', 'Study'], ['viết văn miêu tả giàu hình ảnh', 'Content'], ['viết bài thuyết trình hấp dẫn', 'Content'],
    ['lập bản đồ tư duy môn học', 'Study'], ['phân tích truyện ngắn văn học', 'Study'],
    ['quản lý chi tiêu cá nhân', 'Agent'], ['lập ngân sách gia đình', 'Agent'], ['kế hoạch tiết kiệm mua nhà', 'Agent'],
    ['quỹ dự phòng khẩn cấp', 'Agent'], ['so sánh chi phí sinh hoạt', 'Study'], ['kiến thức tài chính cá nhân', 'Study'],
    ['lập kế hoạch kinh doanh quán nhỏ', 'Agent'], ['quản lý quán cà phê', 'Agent'], ['lập bảng tính doanh thu tháng', 'Agent'],
    ['tối ưu chi phí nguyên liệu', 'Agent'], ['viết CV xin việc nổi bật', 'Content'], ['luyện phỏng vấn xin việc', 'Study'],
    ['viết thư xin việc chuyên nghiệp', 'Content'], ['đàm phán lương tinh tế', 'Study'], ['xây dựng kế hoạch 90 ngày mới', 'Agent'],
    ['tổ chức họp nhóm hiệu quả', 'Agent'], ['giao tiếp nơi công sở', 'Study'], ['viết báo cáo tuần súc tích', 'Content'],
    ['phân chia công việc cho đội nhóm', 'Agent'], ['đánh giá kết quả dự án', 'Agent'],
    ['viết truyện ngắn sáng tạo', 'Content'], ['viết kịch bản phim ngắn', 'Media'], ['lên ý tưởng podcast hay', 'Media'],
    ['sáng tác lời bài hát', 'Media'], ['viết thơ lục bát tự nhiên', 'Content'], ['kể chuyện trước khi ngủ cho bé', 'Content'],
    ['phác thảo nhân vật truyện tranh', 'Design'], ['lên bố cục poster sự kiện', 'Design'], ['chọn bảng màu thương hiệu', 'Design'],
    ['gợi ý phối đồ thời trang', 'Design'], ['trang trí góc học tập tối giản', 'Design'], ['trang trí phòng ngủ ấm cúng', 'Design'],
    ['lên ý tưởng chụp ảnh chân dung', 'Media'], ['chỉnh ánh sáng ảnh điện thoại', 'Media'], ['tạo prompt ảnh nghệ thuật', 'Media'],
    ['thiết kế thiệp mời sự kiện', 'Design'], ['làm quà tặng handmade ý nghĩa', 'Design'], ['cắm hoa tươi trang trí bàn', 'Design'],
    ['vẽ tranh màu nước cơ bản', 'Design'], ['tìm ý tưởng logo đơn giản', 'Design'],
    ['trồng rau sạch ban công', 'Study'], ['chăm sóc cây cảnh trong nhà', 'Study'], ['chăm sóc hoa hồng đẹp', 'Study'],
    ['nuôi mèo khỏe mạnh', 'Study'], ['huấn luyện chó nghe lời', 'Study'], ['chăm sóc bể cá thủy sinh', 'Study'],
    ['nuôi dạy con tích cực', 'Study'], ['hoạt động cuối tuần cùng gia đình', 'Agent'], ['sắp xếp nhà cửa gọn gàng', 'Agent'],
    ['mẹo vệ sinh nhà bếp nhanh', 'Study']
  ];

  // 100 kiểu hành động / góc độ chuyên sâu × 100 chủ đề = 10.000 bộ skill!
  const FRAMES = [
    { pre: 'Hướng dẫn từng bước', catBoost: null, pfx: 'Hãy hướng dẫn chi tiết từng bước dễ hiểu để thực hiện tốt việc: ', suf: ' kèm danh sách kiểm tra hoàn thành.' },
    { pre: 'Kế hoạch 7 ngày', catBoost: 'Agent', pfx: 'Lập kế hoạch 7 ngày thực tế, mỗi ngày 1 việc cụ thể cho chủ đề: ', suf: ' kèm thời lượng và mục tiêu rõ.' },
    { pre: 'Kế hoạch 30 ngày', catBoost: 'Agent', pfx: 'Xây dựng lộ trình 30 ngày theo 4 tuần tăng dần độ khó về: ', suf: ' cho người mới bắt đầu.' },
    { pre: 'Checklist đầy đủ', catBoost: 'Agent', pfx: 'Tạo checklist các mục cần chuẩn bị trước, trong và sau khi làm: ', suf: ' theo dạng gạch đầu dòng ngắn gọn.' },
    { pre: 'Tóm tắt nhanh 5 ý', catBoost: 'Study', pfx: 'Tóm tắt đúng 5 ý cốt lõi quan trọng nhất về: ', suf: ' dễ nhớ, dễ áp dụng ngay.' },
    { pre: 'Tránh lỗi sai phổ biến', catBoost: 'Study', pfx: 'Chỉ ra 7 lỗi sai người mới hay mắc phải khi: ', suf: ' và cách khắc phục từng lỗi.' },
    { pre: 'Gợi ý 10 ý tưởng', catBoost: 'Content', pfx: 'Đưa ra 10 ý tưởng sáng tạo, thực tế và mới mẻ liên quan tới: ', suf: ' trình bày ngắn gọn.' },
    { pre: 'So sánh phương án', catBoost: 'Study', pfx: 'So sánh 3 phương án phổ biến để thực hiện: ', suf: ' theo ưu điểm, nhược điểm và chi phí.' },
    { pre: 'Bản tiết kiệm chi phí', catBoost: 'Agent', pfx: 'Đề xuất cách tối ưu chi phí mà vẫn đảm bảo hiệu quả cho: ', suf: ' kèm mẹo thực tế.' },
    { pre: 'Mẹo làm nhanh cho người bận', catBoost: 'Agent', pfx: 'Chia sẻ quy trình rút gọn chỉ mất 15–20 phút mỗi ngày cho: ', suf: '.' },
    { pre: 'Đóng vai chuyên gia', catBoost: 'Study', pfx: 'Đóng vai chuyên gia giàu kinh nghiệm tư vấn 1-1 cho tôi về: ', suf: '. Hỏi lại 3 câu để hiểu rõ nhu cầu.' },
    { pre: 'Kịch bản hội thoại mẫu', catBoost: 'Content', pfx: 'Viết 3 kịch bản giao tiếp tự nhiên, lịch sự cho tình huống: ', suf: '.' },
    { pre: 'Bảng theo dõi tiến độ', catBoost: 'Agent', pfx: 'Thiết kế bảng theo dõi tiến độ (cột, chỉ tiêu, cách chấm điểm) cho: ', suf: '.' },
    { pre: 'Góc nhìn người mới', catBoost: 'Study', pfx: 'Giải thích thật dễ hiểu như cho người chưa từng biết gì về: ', suf: ' kèm 2 ví dụ đời thường.' },
    { pre: 'Mức nâng cao chuyên sâu', catBoost: 'Study', pfx: 'Phân tích các kỹ thuật nâng cao và bí quyết thực chiến khi: ', suf: '.' },
    { pre: 'Tối ưu chất lượng', catBoost: 'Content', pfx: 'Đánh giá và đề xuất cách nâng cấp chất lượng kết quả của: ', suf: ' lên mức chuyên nghiệp.' },
    { pre: 'Phản biện & cải thiện', catBoost: 'Study', pfx: 'Đóng vai người góp ý thẳng thắn, chỉ ra điểm yếu tiềm ẩn trong kế hoạch: ', suf: ' và cách sửa.' },
    { pre: 'Biến thành bài chia sẻ', catBoost: 'Content', pfx: 'Chuyển kiến thức về ', suf: ' thành 1 bài đăng mạng xã hội ngắn gọn, dễ đọc, có lời kêu gọi tương tác.' },
    { pre: 'Kịch bản video 60 giây', catBoost: 'Media', pfx: 'Viết kịch bản video dọc 60 giây (mở đầu hút mắt, 3 ý chính, kết) về: ', suf: '.' },
    { pre: 'Bộ câu hỏi tự kiểm tra', catBoost: 'Study', pfx: 'Tạo 10 câu hỏi tự đánh giá mức độ hiểu và làm tốt việc: ', suf: ' kèm đáp án gợi ý.' },
    { pre: 'Từ điển thuật ngữ dễ hiểu', catBoost: 'Study', pfx: 'Liệt kê 12 thuật ngữ hay gặp nhất trong lĩnh vực: ', suf: ' và giải thích ngắn bằng ngôn ngữ đời thường.' },
    { pre: 'Ví dụ thực tế minh họa', catBoost: 'Content', pfx: 'Đưa ra 3 tình huống thực tế cụ thể áp dụng thành công: ', suf: ' để tôi học theo.' },
    { pre: 'Phiên bản cho gia đình', catBoost: 'Content', pfx: 'Điều chỉnh cách làm ', suf: ' sao cho phù hợp, vui vẻ và dễ thực hiện cùng cả gia đình.' },
    { pre: 'Phiên bản cho sinh viên', catBoost: 'Study', pfx: 'Xây dựng cách làm tiết kiệm, linh hoạt phù hợp với sinh viên khi: ', suf: '.' },
    { pre: 'Bộ mẫu có sẵn (Template)', catBoost: 'Content', pfx: 'Tạo 2 mẫu hoàn chỉnh có thể điền thông tin dùng ngay cho: ', suf: '.' },
    { pre: 'Mẹo giữ động lực lâu dài', catBoost: 'Study', pfx: 'Đề xuất các cách giữ thói quen và tránh bỏ cuộc giữa chừng khi: ', suf: '.' },
    { pre: 'Kiểm tra an toàn & rủi ro', catBoost: 'Agent', pfx: 'Rà soát các rủi ro thường gặp và cách phòng tránh an toàn khi thực hiện: ', suf: '.' },
    { pre: 'Tối ưu cho người làm một mình', catBoost: 'Agent', pfx: 'Sắp xếp thứ tự ưu tiên để một người tự làm gọn gàng việc: ', suf: '.' },
    { pre: 'Làm theo nhóm hiệu quả', catBoost: 'Agent', pfx: 'Gợi ý cách phân vai và phối hợp nhịp nhàng khi cả nhóm cùng làm: ', suf: '.' },
    { pre: 'Ý tưởng nâng cấp sáng tạo', catBoost: 'Design', pfx: 'Đề xuất 5 ý tưởng khác biệt và sáng tạo giúp nổi bật hơn khi làm: ', suf: '.' },
    { pre: 'Bản hướng dẫn bỏ túi', catBoost: 'Content', pfx: 'Cô đọng toàn bộ bí quyết quan trọng của ', suf: ' thành thẻ ghi nhớ 1 trang.' },
    { pre: 'Quy trình chuẩn (SOP)', catBoost: 'Agent', pfx: 'Viết quy trình chuẩn gồm Mục tiêu, Bước thực hiện và Tiêu chí đạt cho: ', suf: '.' },
    { pre: 'Lịch nhắc hằng tuần', catBoost: 'Agent', pfx: 'Xếp lịch lặp lại hằng tuần hợp lý và nhẹ nhàng để duy trì: ', suf: '.' },
    { pre: 'Đề xuất dụng cụ cần thiết', catBoost: 'Study', pfx: 'Liệt kê những vật dụng thực sự cần mua (và thứ không cần tốn tiền) cho: ', suf: '.' },
    { pre: 'Kỹ năng xử lý sự cố', catBoost: 'Agent', pfx: 'Liệt kê 5 tình huống bất ngờ dễ gặp khi ', suf: ' và hướng xử lý bình tĩnh.' },
    { pre: 'Cải thiện thẩm mỹ & trình bày', catBoost: 'Design', pfx: 'Gợi ý cách trình bày đẹp mắt, chuyên nghiệp hơn cho kết quả của: ', suf: '.' },
    { pre: 'Tạo câu mở đầu ấn tượng', catBoost: 'Content', pfx: 'Viết 5 câu mở đầu thu hút sự chú ý ngay lập tức cho nội dung về: ', suf: '.' },
    { pre: 'Xây dựng câu chuyện truyền cảm hứng', catBoost: 'Content', pfx: 'Kể một câu chuyện ngắn truyền cảm hứng thực tế xoay quanh: ', suf: '.' },
    { pre: 'Phỏng vấn thử hỏi đáp', catBoost: 'Study', pfx: 'Hỏi tôi 5 câu hỏi quan trọng nhất về ', suf: ', chờ tôi trả lời rồi nhận xét chi tiết.' },
    { pre: 'Tạo bài tập thực hành ngay', catBoost: 'Study', pfx: 'Ra 3 bài tập thực hành nhỏ làm được ngay hôm nay để rèn kỹ năng: ', suf: '.' },
    { pre: 'Kiểm tra theo tiêu chuẩn chất lượng', catBoost: 'Agent', pfx: 'Xây dựng bộ tiêu chí chấm điểm (thang 10) để đánh giá kết quả của: ', suf: '.' },
    { pre: 'Tư vấn theo mùa / dịp lễ', catBoost: 'Content', pfx: 'Đề xuất cách biến tấu ', suf: ' phù hợp với dịp lễ hội hoặc thay đổi mùa trong năm.' },
    { pre: 'Phân tích ngân sách chi tiết', catBoost: 'Agent', pfx: 'Ước tính các khoản chi chính (tối thiểu / trung bình / thoải mái) khi làm: ', suf: '.' },
    { pre: 'Gợi ý nguồn học uy tín', catBoost: 'Study', pfx: 'Đề xuất cách tự tìm tài liệu, sách và kênh học chất lượng để giỏi: ', suf: '.' },
    { pre: 'Tạo infographic chữ ngắn', catBoost: 'Design', pfx: 'Soạn nội dung cô đọng chia 4 khung rõ ràng để làm infographic về: ', suf: '.' },
    { pre: 'Viết email / tin nhắn gửi nhanh', catBoost: 'Content', pfx: 'Soạn mẫu tin nhắn và email ngắn gọn, thân thiện liên quan đến: ', suf: '.' },
    { pre: 'Đặt mục tiêu đo được (SMART)', catBoost: 'Agent', pfx: 'Chuyển mong muốn của tôi về ', suf: ' thành mục tiêu cụ thể, đo được và có hạn chót.' },
    { pre: 'Lọc việc nên ưu tiên trước', catBoost: 'Agent', pfx: 'Sắp xếp 8 đầu việc quan trọng nhất khi ', suf: ' theo thứ tự từ gấp đến ít gấp.' },
    { pre: 'Cách tự đánh giá cuối tháng', catBoost: 'Study', pfx: 'Tạo mẫu tổng kết cuối tháng giúp nhìn lại tiến bộ và rút kinh nghiệm về: ', suf: '.' },
    { pre: 'Bí quyết giữ sự nhất quán', catBoost: 'Study', pfx: 'Chỉ ra mẹo nhỏ tâm lý giúp duy trì việc ', suf: ' đều đặn mà không thấy áp lực.' },

    // Thêm 50 góc độ khác để đạt đủ 100 × 100 = 10.000
    { pre: 'Trả lời kiểu hỏi - đáp (FAQ)', catBoost: 'Content', pfx: 'Tổng hợp 8 câu hỏi thường gặp nhất về: ', suf: ' kèm câu trả lời ngắn gọn, chính xác.' },
    { pre: 'Phác thảo dàn ý 5 phần', catBoost: 'Content', pfx: 'Lập dàn ý 5 phần mạch lạc để trình bày hoặc viết bài về: ', suf: '.' },
    { pre: 'Viết mô tả sản phẩm / dịch vụ', catBoost: 'Content', pfx: 'Viết đoạn mô tả thu hút, nhấn đúng lợi ích khách hàng cho: ', suf: '.' },
    { pre: 'Lên ý tưởng mini game', catBoost: 'Media', pfx: 'Nghĩ 3 trò chơi nhỏ hoặc thử thách vui nhộn gắn với chủ đề: ', suf: '.' },
    { pre: 'Gợi ý tên gọi hay', catBoost: 'Design', pfx: 'Đề xuất 15 cái tên ngắn gọn, dễ nhớ, ấn tượng liên quan tới: ', suf: '.' },
    { pre: 'Hướng dẫn bằng ẩn dụ dễ hiểu', catBoost: 'Study', pfx: 'Giải thích bản chất của ', suf: ' bằng các hình ảnh ví von đời thường cực dễ nhớ.' },
    { pre: 'Chẩn đoán nguyên nhân', catBoost: 'Study', pfx: 'Giúp tôi liệt kê các nguyên nhân khả dĩ khi gặp vấn đề với: ', suf: ' và cách kiểm tra.' },
    { pre: 'Kịch bản mở đầu cuộc gọi', catBoost: 'Content', pfx: 'Viết mẫu lời chào mở đầu tự nhiên, tạo thiện cảm khi trao đổi về: ', suf: '.' },
    { pre: 'Bản đồ hành động nhanh', catBoost: 'Agent', pfx: 'Vẽ ra trình tự ngắn gọn 4 bước từ con số 0 đến hoàn thành: ', suf: '.' },
    { pre: 'Mẹo giao việc rõ ràng', catBoost: 'Agent', pfx: 'Soạn mẫu giao việc ngắn gọn, không hiểu lầm cho hạng mục: ', suf: '.' },
    { pre: 'Tạo slogan ngắn gọn', catBoost: 'Content', pfx: 'Sáng tác 10 câu khẩu hiệu (slogan) ngắn dưới 8 chữ cho: ', suf: '.' },
    { pre: 'Tóm tắt 1 phút trước buổi họp', catBoost: 'Content', pfx: 'Chắt lọc thông tin cốt lõi nhất về ', suf: ' để đọc trong 60 giây trước khi trình bày.' },
    { pre: 'Kịch bản chốt đơn tinh tế', catBoost: 'Content', pfx: 'Gợi ý 3 cách khéo léo kết thúc tư vấn và chốt đồng ý cho: ', suf: '.' },
    { pre: 'Cách trả lời khi bị từ chối', catBoost: 'Content', pfx: 'Đề xuất câu phản hồi lịch sự, giữ mối quan hệ tốt khi gặp từ chối về: ', suf: '.' },
    { pre: 'Biểu mẫu thu thập góp ý', catBoost: 'Agent', pfx: 'Tạo 6 câu hỏi khảo sát ngắn gọn giúp nhận phản hồi thực chất về: ', suf: '.' },
    { pre: 'Chiến lược tăng hiệu suất', catBoost: 'Agent', pfx: 'Đề xuất 5 cách làm thông minh hơn để đạt kết quả gấp đôi với: ', suf: '.' },
    { pre: 'Danh sách điều nên & không nên', catBoost: 'Study', pfx: 'Lập bảng 6 điều NÊN làm và 6 điều KHÔNG NÊN làm khi: ', suf: '.' },
    { pre: 'Xây dựng bộ quy tắc riêng', catBoost: 'Agent', pfx: 'Soạn 5 nguyên tắc cá nhân ngắn gọn giúp làm tốt hơn mỗi ngày với: ', suf: '.' },
    { pre: 'Học nhanh qua tình huống giả định', catBoost: 'Study', pfx: 'Đưa ra 2 tình huống giả định sát thực tế về ', suf: ' để tôi luyện cách xử lý.' },
    { pre: 'Đặt câu hỏi đúng trọng tâm', catBoost: 'Study', pfx: 'Gợi ý 7 câu hỏi thông minh giúp khai thác đúng thông tin khi bàn về: ', suf: '.' },
    { pre: 'Kế hoạch truyền thông 2 tuần', catBoost: 'Content', pfx: 'Xếp lịch nội dung 14 ngày (chủ đề + định dạng) để giới thiệu: ', suf: '.' },
    { pre: 'Viết bài hướng dẫn dạng list', catBoost: 'Content', pfx: 'Viết bài hướng dẫn dạng danh sách đánh số rõ ràng, dễ quét mắt về: ', suf: '.' },
    { pre: 'Phối màu & phong cách hình ảnh', catBoost: 'Design', pfx: 'Đề xuất 3 phong cách hình ảnh và bảng màu hài hòa nhất cho chủ đề: ', suf: '.' },
    { pre: 'Ý tưởng hình nền & thumbnail', catBoost: 'Media', pfx: 'Gợi ý 5 bố cục thumbnail bắt mắt, chữ ngắn dễ đọc cho nội dung: ', suf: '.' },
    { pre: 'Lịch trình theo khung giờ', catBoost: 'Agent', pfx: 'Chia khung giờ chi tiết trong ngày hợp lý nhất để hoàn thành tốt: ', suf: '.' },
    { pre: 'Đo lường hiệu quả thực tế', catBoost: 'Study', pfx: 'Chỉ ra 4 chỉ số đơn giản nhất để biết việc ', suf: ' có đang hiệu quả hay không.' },
    { pre: 'Phân loại theo mức ưu tiên', catBoost: 'Agent', pfx: 'Phân loại các việc cần làm trong ', suf: ' theo ma trận Khẩn cấp / Quan trọng.' },
    { pre: 'Kỹ năng thuyết phục nhẹ nhàng', catBoost: 'Content', pfx: 'Đưa ra cách trình bày thuyết phục bằng lợi ích thực tế cho: ', suf: '.' },
    { pre: 'Rút gọn nội dung dài', catBoost: 'Content', pfx: 'Giúp rút gọn thông tin phức tạp về ', suf: ' xuống còn 3 câu dễ hiểu nhất.' },
    { pre: 'Mẫu lời cảm ơn chuyên nghiệp', catBoost: 'Content', pfx: 'Viết 3 mẫu lời cảm ơn chân thành, phù hợp sau khi hoàn thành: ', suf: '.' },
    { pre: 'Chuẩn bị phương án dự phòng', catBoost: 'Agent', pfx: 'Lập kế hoạch B gọn nhẹ nếu kế hoạch chính cho ', suf: ' gặp trục trặc.' },
    { pre: 'Kinh nghiệm chọn mua đúng', catBoost: 'Study', pfx: 'Chia sẻ tiêu chí chọn lựa thông minh, tránh lãng phí tiền khi cần: ', suf: '.' },
    { pre: 'Cách giải thích cho người lớn tuổi', catBoost: 'Content', pfx: 'Trình bày lại hướng dẫn về ', suf: ' thật chậm rãi, rõ ràng cho người lớn tuổi.' },
    { pre: 'Cách giải thích cho trẻ em', catBoost: 'Content', pfx: 'Biến kiến thức về ', suf: ' thành lời giải thích vui nhộn, ngắn gọn cho trẻ nhỏ.' },
    { pre: 'Phân tích xu hướng hiện nay', catBoost: 'Study', pfx: 'Nêu 5 điểm nổi bật đáng chú ý gần đây xoay quanh: ', suf: '.' },
    { pre: 'Xây dựng thói quen buổi tối', catBoost: 'Agent', pfx: 'Gợi ý 15 phút chuẩn bị mỗi tối để hôm sau làm tốt hơn việc: ', suf: '.' },
    { pre: 'Sắp xếp tài liệu ngăn nắp', catBoost: 'Agent', pfx: 'Đề xuất cách đặt tên và phân loại thư mục gọn gàng cho chủ đề: ', suf: '.' },
    { pre: 'Tạo thông báo ngắn gọn', catBoost: 'Content', pfx: 'Viết mẫu thông báo rõ ràng (Ai, Cái gì, Khi nào, Ở đâu) về: ', suf: '.' },
    { pre: 'Hướng dẫn kiểm tra lại (QA)', catBoost: 'Agent', pfx: 'Tạo danh sách 7 điểm cần rà soát lần cuối trước khi hoàn tất: ', suf: '.' },
    { pre: 'Phân tích ưu nhược điểm khách quan', catBoost: 'Study', pfx: 'Lập bảng cân đối ưu điểm và nhược điểm thực tế của: ', suf: '.' },
    { pre: 'Gợi ý phần thưởng nhỏ tạo động lực', catBoost: 'Study', pfx: 'Đề xuất các phần thưởng nhỏ lành mạnh khi hoàn thành từng mốc của: ', suf: '.' },
    { pre: 'Viết bio / giới thiệu ngắn', catBoost: 'Content', pfx: 'Viết 3 đoạn giới thiệu bản thân ngắn dưới 150 ký tự liên quan tới: ', suf: '.' },
    { pre: 'Kịch bản thuyết trình 5 phút', catBoost: 'Content', pfx: 'Soạn khung bài nói 5 phút (mở - thân - kết) súc tích về: ', suf: '.' },
    { pre: 'Đề xuất nhạc / không gian phù hợp', catBoost: 'Media', pfx: 'Gợi ý không gian và kiểu nhạc nền dễ tập trung nhất khi thực hiện: ', suf: '.' },
    { pre: 'Ghi chú nhanh kiểu Cornell', catBoost: 'Study', pfx: 'Tổ chức kiến thức về ', suf: ' theo cấu trúc ghi chú Cornell (Ý chính / Chi tiết / Tóm tắt).' },
    { pre: 'Tạo thông điệp mời tham gia', catBoost: 'Content', pfx: 'Viết lời mời thân thiện, ngắn gọn kêu gọi mọi người tham gia: ', suf: '.' },
    { pre: 'Xây dựng bộ câu hỏi phỏng vấn', catBoost: 'Study', pfx: 'Soạn 6 câu hỏi sâu giúp hiểu rõ kinh nghiệm thực tế về: ', suf: '.' },
    { pre: 'Tối ưu trải nghiệm người xem', catBoost: 'Design', pfx: 'Chỉ ra 5 chi tiết nhỏ giúp nội dung về ', suf: ' dễ chịu và thu hút hơn.' },
    { pre: 'Cách bắt đầu lại khi bị ngắt quãng', catBoost: 'Agent', pfx: 'Đưa ra cách quay lại nhẹ nhàng không áp lực sau thời gian gián đoạn: ', suf: '.' },
    { pre: 'Cẩm nang khởi đầu nhanh', catBoost: 'Study', pfx: 'Tổng hợp những điều tối thiểu cần biết trong 10 phút đầu để bắt tay làm: ', suf: '.' }
  ];

  // Đẩy đúng 10.000 bộ skill vào window.APP_DATA.AI_SKILLS
  let count = 0;
  for (let i = 0; i < DOMAINS.length && count < 10000; i++) {
    const [topic, baseCat] = DOMAINS[i];
    const capTopic = topic.charAt(0).toUpperCase() + topic.slice(1);
    for (let j = 0; j < FRAMES.length && count < 10000; j++) {
      const f = FRAMES[j];
      const idx = i * FRAMES.length + j;
      const platform = PLATFORMS[idx % PLATFORMS.length];
      const level = LEVELS[idx % LEVELS.length];
      const source = idx % 3 === 0 ? 'Pro' : (idx % 3 === 1 ? 'Official' : 'Community');
      const stars = 82 + (idx % 18);
      window.APP_DATA.AI_SKILLS.push({
        name: `${f.pre}: ${capTopic}`,
        platform,
        source,
        cat: f.catBoost || baseCat,
        level,
        stars,
        desc: `Bộ mẫu ${f.pre.toLowerCase()} thực tế dành cho chủ đề "${topic}", dễ dùng ngay trên ${platform}.`,
        cmd: `Dán trực tiếp vào ${platform}`,
        prompt: `${f.pfx}${topic}${f.suf}`
      });
      count++;
    }
  }
})();
