/** No.8 — So sánh tài liệu cùng chủ đề (Nguyễn Quang Vinh, Team B). */

export const MIN_COMPARE = 2;
export const MAX_COMPARE = 3;

/** Các tiêu chí chuẩn dùng để đối chiếu 2–3 tài liệu cùng chủ đề. */
export const COMPARE_CRITERIA = [
  ['level', 'Độ khó'],
  ['language', 'Ngôn ngữ'],
  ['format', 'Định dạng'],
  ['duration', 'Thời lượng học'],
  ['focus', 'Trọng tâm'],
  ['prerequisites', 'Yêu cầu kiến thức nền']
];

/**
 * Dữ liệu tiêu chí chuẩn, ưu điểm và đối tượng phù hợp cho các tài liệu học tập.
 * URL trùng với tài liệu sẵn có trên Node sẽ được gộp metadata; mục chưa có trên Node sẽ được bổ sung làm lựa chọn tham khảo.
 */
export const compareCatalog = {
  'net-foundation': [
    {
      id: 'cmp-net-found-beej',
      title: 'Beej — Guide to Network Programming',
      url: 'https://beej.us/guide/bgnet/',
      level: 'Trung bình', language: 'Tiếng Anh', format: 'Sách trực tuyến + mã nguồn C',
      duration: '45 phút / chương', focus: 'Thực hành lập trình socket', prerequisites: 'Biết lập trình C cơ bản',
      pros: ['Giải thích trực quan, giọng văn gần gũi dễ đọc', 'Có ví dụ code C hoàn chỉnh chạy được ngay', 'Chỉ rõ các lỗi thường gặp khi dùng IP và cổng'],
      audience: 'Sinh viên cần nắm nhanh cách cài đặt socket C cho bài tập lớn IT4062.'
    },
    {
      id: 'cmp-net-found-rfc',
      title: 'RFC 9293 — TCP',
      url: 'https://www.rfc-editor.org/rfc/rfc9293',
      level: 'Nâng cao', language: 'Tiếng Anh', format: 'Tài liệu đặc tả chuẩn (RFC)',
      duration: '2+ giờ (tra cứu theo mục)', focus: 'Chuẩn kỹ thuật & định nghĩa chính xác', prerequisites: 'Đã hiểu mô hình TCP/IP cơ bản',
      pros: ['Nguồn chuẩn xác tuyệt đối về giao thức TCP', 'Giải thích đầy đủ trạng thái kết nối và bộ 4 địa chỉ/cổng', 'Hữu ích khi cần kiểm chứng tình huống biên'],
      audience: 'Sinh viên muốn đào sâu cơ chế giao thức hoặc viết báo cáo kỹ thuật chặt chẽ.'
    },
    {
      id: 'cmp-net-found-mdn',
      title: 'MDN — Tổng quan về mạng & giao thức Web',
      url: 'https://developer.mozilla.org/en-US/docs/Learn_web_development/Howto/Web_mechanics/How_the_Internet_works',
      level: 'Cơ bản', language: 'Tiếng Anh', format: 'Bài viết minh họa trực quan',
      duration: '15–20 phút', focus: 'Tư duy tổng quan, dễ nhập môn', prerequisites: 'Không yêu cầu nền tảng trước',
      pros: ['Trình bày ngắn gọn bằng sơ đồ minh họa dễ hình dung', 'Phân biệt rõ IP, cổng và vai trò giao thức', 'Đọc nhanh trước khi bước vào code socket'],
      audience: 'Người mới bắt đầu môn Lập trình mạng, cần nắm khái niệm tổng quan trong 15 phút.'
    }
  ],
  'net-tcp': [
    {
      id: 'cmp-net-tcp-beej',
      title: 'Beej — Guide to Network Programming',
      url: 'https://beej.us/guide/bgnet/',
      level: 'Trung bình', language: 'Tiếng Anh', format: 'Hướng dẫn lập trình C chi tiết',
      duration: '40 phút', focus: 'Vòng đời socket C (bind, listen, accept, send/recv)', prerequisites: 'Con trỏ và struct cơ bản trong C',
      pros: ['Đi sát từng lời gọi hệ thống trong bài giảng HUST', 'Phân tích rất kỹ lỗi partial send/recv trên luồng byte TCP', 'Có sẵn hàm helper xử lý đọc/ghi đủ byte'],
      audience: 'Sinh viên code bài tập lớn server/client bằng C/C++.'
    },
    {
      id: 'cmp-net-tcp-python',
      title: 'Python docs — socket',
      url: 'https://docs.python.org/3/library/socket.html',
      level: 'Cơ bản', language: 'Tiếng Anh', format: 'Tài liệu API + ví dụ ngắn',
      duration: '20 phút', focus: 'Thử nghiệm nhanh client/server TCP', prerequisites: 'Biết Python cơ bản',
      pros: ['Cú pháp ngắn gọn, dựng được server test chỉ trong 15 dòng', 'Tra cứu nhanh cờ lỗi, timeout và ngoại lệ', 'Rất tiện để tạo client kiểm thử server viết bằng C'],
      audience: 'Sinh viên muốn hiểu nhanh luồng TCP hoặc viết script test tự động cho server.'
    },
    {
      id: 'cmp-net-tcp-man',
      title: 'Linux man-pages — tcp(7) & socket(2)',
      url: 'https://man7.org/linux/man-pages/man7/tcp.7.html',
      level: 'Nâng cao', language: 'Tiếng Anh', format: 'Tài liệu tra cứu hệ điều hành Linux',
      duration: '30 phút (tra cứu)', focus: 'Chi tiết kernel, mã lỗi errno và socket options', prerequisites: 'Đã từng chạy chương trình socket trên Linux',
      pros: ['Ghi rõ từng mã lỗi như EAGAIN, EPIPE, ECONNRESET', 'Giải thích chính xác SO_REUSEADDR, Nagle, TCP_NODELAY', 'Luôn khớp với môi trường chấm bài Linux/WSL'],
      audience: 'Sinh viên đang debug lỗi thực tế trên Linux hoặc tối ưu server nhiều kết nối.'
    }
  ],
  'net-concurrency': [
    {
      id: 'cmp-net-conc-select',
      title: 'Linux man page — select',
      url: 'https://man7.org/linux/man-pages/man2/select.2.html',
      level: 'Trung bình', language: 'Tiếng Anh', format: 'Tài liệu man-page chuẩn',
      duration: '25 phút', focus: 'Cơ chế fd_set và vòng lặp select()', prerequisites: 'Hiểu file descriptor và socket TCP',
      pros: ['Giải thích chuẩn xác FD_SET, FD_ZERO và giới hạn FD_SETSIZE', 'Có ví dụ code C ngắn gọn ở cuối trang', 'Trực tiếp phục vụ câu hỏi thi giữa kỳ/cuối kỳ về select'],
      audience: 'Sinh viên cần ôn thi và cài đặt server đa kết nối mức cơ bản bằng select().'
    },
    {
      id: 'cmp-net-conc-epoll',
      title: 'Linux man page — epoll',
      url: 'https://man7.org/linux/man-pages/man7/epoll.7.html',
      level: 'Nâng cao', language: 'Tiếng Anh', format: 'Tài liệu man-page + hỏi đáp kỹ thuật',
      duration: '35 phút', focus: 'Xử lý hàng nghìn kết nối, edge-triggered vs level-triggered', prerequisites: 'Đã hiểu select/poll và non-blocking I/O',
      pros: ['Phân biệt rất rõ Level-triggered và Edge-triggered kèm ví dụ', 'Giải thích vì sao epoll mở rộng tốt hơn select/poll', 'Có mục Q&A trả lời đúng các lỗi hay mắc khi cài đặt'],
      audience: 'Sinh viên muốn nâng cấp đồ án chịu tải cao hoặc so sánh hiệu năng select/poll/epoll.'
    },
    {
      id: 'cmp-net-conc-beej',
      title: 'Beej — Poll & Select cho nhiều Client',
      url: 'https://beej.us/guide/bgnet/html/#poll',
      level: 'Cơ bản', language: 'Tiếng Anh', format: 'Hướng dẫn từng bước kèm code chat server',
      duration: '30 phút', focus: 'Ghép poll()/select() vào ứng dụng chat nhiều người dùng', prerequisites: 'Biết tạo TCP server 1 client',
      pros: ['Đi từ bài toán thực tế (chat server) nên cực dễ hiểu', 'So sánh trực quan ưu/nhược giữa poll và select', 'Dễ áp dụng thẳng vào Node Thực hành TCP chat server'],
      audience: 'Sinh viên lần đầu làm server nhiều client, cần ví dụ chạy được ngay.'
    }
  ],
  'web-html': [
    {
      id: 'cmp-web-html-mdn',
      title: 'MDN — HTML',
      url: 'https://developer.mozilla.org/en-US/docs/Web/HTML',
      level: 'Cơ bản', language: 'Tiếng Anh', format: 'Tài liệu chuẩn web + sandbox thử trực tiếp',
      duration: '30 phút', focus: 'Thẻ ngữ nghĩa, biểu mẫu và khả năng truy cập (a11y)', prerequisites: 'Không cần kiến thức trước',
      pros: ['Nguồn tham chiếu chuẩn mực và cập nhật nhất cho Web', 'Có phần giải thích rõ khi nào dùng button, a, form, section', 'Cho chạy thử mã HTML trực tiếp trên trang'],
      audience: 'Mọi sinh viên học Công nghệ web từ cơ bản đến nâng cao.'
    },
    {
      id: 'cmp-web-css-mdn',
      title: 'MDN — CSS',
      url: 'https://developer.mozilla.org/en-US/docs/Web/CSS',
      level: 'Cơ bản', language: 'Tiếng Anh', format: 'Tài liệu tra cứu thuộc tính + ví dụ tương tác',
      duration: '35 phút', focus: 'Box model, Flexbox, Grid và Responsive', prerequisites: 'Biết cấu trúc HTML cơ bản',
      pros: ['Trực quan hóa Box model, Flex và Grid rất dễ hiểu', 'Có bảng tương thích trình duyệt cho từng thuộc tính', 'Tra cứu nhanh cú pháp media query cho điện thoại'],
      audience: 'Sinh viên cần dàn trang đẹp, không bị vỡ giao diện trên mobile.'
    },
    {
      id: 'cmp-web-webdev',
      title: 'web.dev — Learn HTML & Responsive Design',
      url: 'https://web.dev/learn/html',
      level: 'Cơ bản', language: 'Tiếng Anh', format: 'Khóa học ngắn theo lộ trình từng bài',
      duration: '25 phút / bài', focus: 'Thực hành chuẩn hiện đại từ Google', prerequisites: 'Không cần kiến thức trước',
      pros: ['Trình bày theo từng bài ngắn có câu hỏi ôn tập cuối bài', 'Nhấn mạnh best practice về hiệu năng và SEO', 'Ít lan man, dễ đọc theo mạch từ đầu đến cuối'],
      audience: 'Người thích học theo lộ trình bài bản thay vì tự tra từ điển thuộc tính.'
    }
  ],
  'web-http': [
    {
      id: 'cmp-web-http-mdn',
      title: 'MDN — HTTP',
      url: 'https://developer.mozilla.org/en-US/docs/Web/HTTP',
      level: 'Cơ bản', language: 'Tiếng Anh', format: 'Tài liệu hướng dẫn + bảng tra mã trạng thái',
      duration: '30 phút', focus: 'Request/Response, Method, Header và Status Code', prerequisites: 'Hiểu cơ bản trình duyệt và server',
      pros: ['Phân nhóm rõ ràng 2xx, 3xx, 4xx, 5xx và ý nghĩa từng method', 'Giải thích dễ hiểu về CORS, Cookie, Cache', 'Dễ đối chiếu khi debug tab Network trong DevTools'],
      audience: 'Sinh viên xây dựng frontend/backend cần hiểu chuẩn giao tiếp HTTP.'
    },
    {
      id: 'cmp-web-http-rfc',
      title: 'RFC 9110 — HTTP Semantics',
      url: 'https://www.rfc-editor.org/rfc/rfc9110',
      level: 'Nâng cao', language: 'Tiếng Anh', format: 'Đặc tả chuẩn IETF',
      duration: '1.5+ giờ (tra cứu)', focus: 'Tính an toàn, idempotent của method và ngữ nghĩa chuẩn', prerequisites: 'Đã quen lập trình API HTTP',
      pros: ['Giải thích chính xác sự khác biệt giữa PUT và PATCH, tính idempotent', 'Trả lời dứt khoát các câu hỏi lý thuyết khó khi thi', 'Nguồn trích dẫn chuẩn cho báo cáo đồ án'],
      audience: 'Sinh viên muốn thiết kế REST API chuẩn chỉnh hoặc ôn câu hỏi lý thuyết sâu.'
    },
    {
      id: 'cmp-web-http-rest',
      title: 'REST API Tutorial — Hướng dẫn thiết kế Endpoint',
      url: 'https://restfulapi.net/',
      level: 'Trung bình', language: 'Tiếng Anh', format: 'Cẩm nang thực hành + bảng quy ước',
      duration: '20 phút', focus: 'Đặt tên tài nguyên, phân trang, mã lỗi thực tế', prerequisites: 'Biết GET/POST cơ bản',
      pros: ['Nhiều ví dụ đặt tên endpoint đúng và sai trực diện', 'Tóm gọn quy tắc thiết kế API cho bài tập lớn', 'Đọc nhanh trong 20 phút trước khi viết backend'],
      audience: 'Nhóm làm bài tập lớn cần thống nhất nhanh hợp đồng API giữa FE và BE.'
    }
  ],
  'web-async': [
    {
      id: 'cmp-web-async-mdn',
      title: 'MDN — Fetch API',
      url: 'https://developer.mozilla.org/en-US/docs/Web/API/Fetch_API',
      level: 'Cơ bản', language: 'Tiếng Anh', format: 'Tài liệu API + ví dụ chuẩn',
      duration: '20 phút', focus: 'Gọi HTTP bằng fetch(), đọc JSON và kiểm tra response.ok', prerequisites: 'JavaScript cơ bản',
      pros: ['Chỉ rõ lỗi kinh điển: fetch không reject khi gặp HTTP 404/500', 'Có ví dụ đầy đủ gửi header, body JSON và AbortController', 'Ngắn gọn, dễ tra cứu khi đang code'],
      audience: 'Sinh viên cần kết nối giao diện web với REST API ngay.'
    },
    {
      id: 'cmp-web-async-jsinfo',
      title: 'JavaScript.info — Promises, async/await',
      url: 'https://javascript.info/async',
      level: 'Trung bình', language: 'Tiếng Anh', format: 'Giáo trình tương tác có sơ đồ + bài tập',
      duration: '45 phút', focus: 'Bản chất Promise, chuỗi .then(), xử lý lỗi try/catch', prerequisites: 'Hiểu hàm callback trong JS',
      pros: ['Giải thích từ gốc rễ vì sao sinh ra Promise và async/await', 'Có bài tập tự luyện kèm lời giải ngay bên dưới', 'Phân tích rõ Promise.all vs Promise.allSettled'],
      audience: 'Sinh viên hay bị rối khi dùng async/await hoặc muốn hiểu sâu luồng bất đồng bộ.'
    },
    {
      id: 'cmp-web-async-eventloop',
      title: 'MDN — Event Loop & Microtask Queue',
      url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Event_loop',
      level: 'Nâng cao', language: 'Tiếng Anh', format: 'Bài giải thích cơ chế runtime',
      duration: '25 phút', focus: 'Thứ tự chạy Call Stack, Microtask (Promise) và Macrotask', prerequisites: 'Đã dùng thành thạo Promise',
      pros: ['Giúp dự đoán đúng thứ tự in console.log trong câu hỏi bẫy', 'Hiểu nguyên nhân giao diện bị đơ khi chạy tác vụ nặng', 'Cực hữu ích cho phỏng vấn và thi cuối kỳ'],
      audience: 'Sinh viên muốn nắm chắc cơ chế chạy JS phía sau Promise.'
    }
  ],
  'ml-basics': [
    {
      id: 'cmp-ml-basics-sklearn',
      title: 'scikit-learn — User guide',
      url: 'https://scikit-learn.org/stable/user_guide.html',
      level: 'Trung bình', language: 'Tiếng Anh', format: 'Tài liệu thư viện + ví dụ Python trực quan',
      duration: '30 phút / mục', focus: 'Ánh xạ bài toán (classification, regression, clustering) sang thuật toán', prerequisites: 'Python & NumPy cơ bản',
      pros: ['Gắn liền lý thuyết với code thực thi và đồ thị trực quan', 'Có sơ đồ chọn thuật toán theo dạng dữ liệu', 'Rất sát với bài tập thực hành môn Học máy IT3190'],
      audience: 'Sinh viên cần vừa hiểu khái niệm vừa chạy mô hình mẫu nhanh bằng Python.'
    },
    {
      id: 'cmp-ml-basics-google',
      title: 'Google — Machine Learning Crash Course',
      url: 'https://developers.google.com/machine-learning/crash-course',
      level: 'Cơ bản', language: 'Tiếng Anh', format: 'Bài học ngắn + minh họa tương tác + câu hỏi trắc nghiệm',
      duration: '25 phút / chủ đề', focus: 'Trực giác về học có giám sát, đặc trưng, nhãn và hàm mất mát', prerequisites: 'Toán đại số cơ bản',
      pros: ['Biểu đồ tương tác trực quan, cực dễ hiểu bản chất', 'Có câu hỏi kiểm tra hiểu ngay trong bài', 'Ít ký hiệu toán phức tạp ở bước nhập môn'],
      audience: 'Người mới học Học máy muốn xây trực giác vững trước khi đọc công thức.'
    },
    {
      id: 'cmp-ml-basics-isl',
      title: 'An Introduction to Statistical Learning (ISLP)',
      url: 'https://www.statlearning.com/',
      level: 'Nâng cao', language: 'Tiếng Anh', format: 'Sách giáo khoa học thuật (miễn phí PDF)',
      duration: '1–2 giờ / chương', focus: 'Nền tảng thống kê, đánh đổi Bias–Variance', prerequisites: 'Xác suất thống kê & Đại số tuyến tính',
      pros: ['Giải thích chặt chẽ bản chất toán và thống kê của Học máy', 'Có phiên bản Python (ISLP) kèm bài tập cuối chương', 'Cực tốt để ôn thi lý thuyết tự luận/vấn đáp'],
      audience: 'Sinh viên muốn hiểu sâu cơ sở toán học để đạt điểm cao môn Học máy.'
    }
  ],
  'ml-regression': [
    {
      id: 'cmp-ml-reg-sklearn',
      title: 'scikit-learn — Linear models',
      url: 'https://scikit-learn.org/stable/modules/linear_model.html',
      level: 'Trung bình', language: 'Tiếng Anh', format: 'Tài liệu kèm công thức mục tiêu & code',
      duration: '30 phút', focus: 'Hồi quy tuyến tính, Ridge (L2), Lasso (L1) và độ phức tạp', prerequisites: 'Đại số tuyến tính & Python',
      pros: ['Đặt trực tiếp hàm mục tiêu của OLS, Ridge và Lasso cạnh nhau', 'Chỉ rõ cách chọn siêu tham số alpha bằng Cross-Validation', 'Có đồ thị hệ số co về 0 của Lasso so với Ridge'],
      audience: 'Sinh viên cần vừa nhớ công thức điều chuẩn vừa cài đặt thực nghiệm.'
    },
    {
      id: 'cmp-ml-reg-statquest',
      title: 'StatQuest — Trực quan hóa Ridge & Lasso',
      url: 'https://statquest.org/video-index/',
      level: 'Cơ bản', language: 'Tiếng Anh', format: 'Bài giảng trực quan từng bước',
      duration: '15–20 phút', focus: 'Hiểu trực giác tại sao phạt L1 tạo nghiệm thưa còn L2 thì không', prerequisites: 'Biết phương trình đường thẳng y = ax + b',
      pros: ['Giảng chậm, minh họa bằng ví dụ nhỏ 2–3 điểm dữ liệu', 'Giải thích dễ nhớ sự khác nhau giữa phạt L1 và L2', 'Giúp tránh bẫy nhầm Ridge cũng triệt tiêu hệ số về 0'],
      audience: 'Sinh viên thấy công thức điều chuẩn khó hiểu, cần xem giải thích trực quan trước.'
    },
    {
      id: 'cmp-ml-reg-isl',
      title: 'ISLP — Chương 6: Linear Model Selection & Regularization',
      url: 'https://www.statlearning.com/',
      level: 'Nâng cao', language: 'Tiếng Anh', format: 'Chương sách học thuật chuyên sâu',
      duration: '1.5 giờ', focus: 'Hình học miền ràng buộc L1/L2 và phân tích Bias–Variance', prerequisites: 'Xác suất thống kê & Giải tích nhiều biến',
      pros: ['Chứng minh hình học (hình thoi L1 vs hình tròn L2) kinh điển hay hỏi khi thi', 'Phân tích rõ khi nào Ridge vượt trội Lasso và ngược lại', 'Đầy đủ bài tập lý thuyết và thực hành'],
      audience: 'Sinh viên ôn thi cuối kỳ IT3190 muốn trả lời sâu câu hỏi giải thích bản chất.'
    }
  ],
  'ml-evaluation': [
    {
      id: 'cmp-ml-eval-sklearn',
      title: 'scikit-learn — Model evaluation',
      url: 'https://scikit-learn.org/stable/modules/model_evaluation.html',
      level: 'Trung bình', language: 'Tiếng Anh', format: 'Tài liệu tổng hợp metric + công thức',
      duration: '30 phút', focus: 'Accuracy, Precision, Recall, F1, ROC-AUC, MSE/MAE', prerequisites: 'Hiểu bài toán phân loại và hồi quy',
      pros: ['Liệt kê đầy đủ công thức và hàm gọi tương ứng trong sklearn', 'Phân biệt rõ micro/macro/weighted average cho bài toán nhiều lớp', 'Có cảnh báo khi dữ liệu mất cân bằng nhãn'],
      audience: 'Sinh viên cần chọn đúng metric cho đồ án và bài tập thực hành.'
    },
    {
      id: 'cmp-ml-eval-google',
      title: 'Google MLCC — Classification: Precision & Recall',
      url: 'https://developers.google.com/machine-learning/crash-course/classification/accuracy-precision-recall',
      level: 'Cơ bản', language: 'Tiếng Anh', format: 'Bài học trực quan kèm ví dụ thực tế',
      duration: '15 phút', focus: 'Hiểu ma trận nhầm lẫn và đánh đổi Precision–Recall', prerequisites: 'Không cần nền toán sâu',
      pros: ['Dùng ví dụ trực quan (phân loại spam, phát hiện bệnh) cực dễ nhớ', 'Có thanh kéo ngưỡng (threshold) để thấy Precision/Recall biến đổi', 'Đọc rất nhanh trước giờ kiểm tra'],
      audience: 'Sinh viên mới học metric phân loại hoặc hay nhầm giữa Precision và Recall.'
    },
    {
      id: 'cmp-ml-eval-cv',
      title: 'scikit-learn — Cross-validation: đánh giá hiệu năng mô hình',
      url: 'https://scikit-learn.org/stable/modules/cross_validation.html',
      level: 'Trung bình', language: 'Tiếng Anh', format: 'Hướng dẫn chuyên đề + sơ đồ K-Fold',
      duration: '25 phút', focus: 'K-Fold, Stratified K-Fold và chống data leakage khi đánh giá', prerequisites: 'Biết chia tập train/test',
      pros: ['Sơ đồ tách dữ liệu cực rõ ràng, dễ hiểu', 'Hướng dẫn cách dùng Pipeline để không rò rỉ dữ liệu trong CV', 'Phù hợp cho dữ liệu ít mẫu hoặc dữ liệu mất cân bằng'],
      audience: 'Sinh viên làm bài tập lớn Học máy cần quy trình đánh giá đáng tin cậy.'
    }
  ],
  'iot-intro': [
    {
      id: 'cmp-iot-intro-arduino',
      title: 'Arduino — Documentation',
      url: 'https://docs.arduino.cc/',
      level: 'Cơ bản', language: 'Tiếng Anh', format: 'Tài liệu phần cứng + mạch mẫu',
      duration: '25 phút', focus: 'Thực hành cảm biến, actuator và chân GPIO/ADC', prerequisites: 'Lập trình C/C++ cơ bản',
      pros: ['Có sơ đồ đấu dây và code mẫu dễ làm theo ngay', 'Giải thích trực quan sự khác nhau giữa cảm biến và cơ cấu chấp hành', 'Cộng đồng lớn, dễ tìm giải pháp khi mạch không chạy'],
      audience: 'Sinh viên bắt đầu làm bài thực hành phần cứng IoT.'
    },
    {
      id: 'cmp-iot-intro-aws',
      title: 'Tổng quan kiến trúc hệ thống IoT nhiều tầng',
      url: 'https://docs.aws.amazon.com/iot/latest/developerguide/what-is-aws-iot.html',
      level: 'Trung bình', language: 'Tiếng Anh', format: 'Tài liệu kiến trúc hệ thống',
      duration: '20 phút', focus: 'Luồng dữ liệu đầu-cuối: Thiết bị → Giao thức → Cloud → Dashboard', prerequisites: 'Hiểu cơ bản mạng máy tính và API',
      pros: ['Cho cái nhìn toàn cảnh về hệ thống IoT ngoài phạm vi vi điều khiển', 'Nêu rõ vai trò bảo mật thiết bị và quản lý trạng thái offline', 'Hữu ích khi vẽ sơ đồ kiến trúc báo cáo BTL'],
      audience: 'Sinh viên thiết kế hệ thống IoT hoàn chỉnh có server và dashboard.'
    }
  ],
  'iot-mqtt': [
    {
      id: 'cmp-iot-mqtt-mosquitto',
      title: 'Eclipse Mosquitto — Documentation',
      url: 'https://mosquitto.org/documentation/',
      level: 'Trung bình', language: 'Tiếng Anh', format: 'Tài liệu cài đặt & cấu hình broker',
      duration: '25 phút', focus: 'Cài broker cục bộ, cấu hình ACL và test pub/sub bằng CLI', prerequisites: 'Biết dòng lệnh cơ bản',
      pros: ['Hướng dẫn chạy broker thật ngay trên máy để thử nghiệm BTL', 'Có lệnh mosquitto_pub / mosquitto_sub kiểm thử tức thì', 'Hỗ trợ cấu hình xác thực và TLS'],
      audience: 'Sinh viên cần dựng nhanh MQTT Broker thật cho đồ án IT4735.'
    },
    {
      id: 'cmp-iot-mqtt-hivemq',
      title: 'HiveMQ — MQTT Essentials',
      url: 'https://www.hivemq.com/mqtt-essentials/',
      level: 'Cơ bản', language: 'Tiếng Anh', format: 'Chuỗi bài giảng minh họa trực quan',
      duration: '30 phút', focus: 'Publish/Subscribe, cấu trúc Topic, QoS 0/1/2, Retained Message', prerequisites: 'Không cần biết MQTT trước',
      pros: ['Giải thích QoS 0/1/2 và Retained Message cực kỳ rõ bằng sơ đồ tuần tự', 'Chia từng chủ đề nhỏ dễ đọc và dễ tra lại khi ôn thi', 'Làm rõ lỗi hay nhầm giữa Retained Message và Persistent Session'],
      audience: 'Sinh viên mới tiếp cận MQTT hoặc đang ôn câu hỏi lý thuyết QoS/Topic.'
    },
    {
      id: 'cmp-iot-mqtt-spec',
      title: 'OASIS — MQTT Version 5.0 Specification',
      url: 'https://docs.oasis-open.org/mqtt/mqtt/v5.0/mqtt-v5.0.html',
      level: 'Nâng cao', language: 'Tiếng Anh', format: 'Đặc tả chuẩn giao thức',
      duration: '1.5+ giờ (tra cứu)', focus: 'Cấu trúc gói tin điều khiển, Keep Alive, Session Expiry', prerequisites: 'Đã từng dùng MQTT thực tế',
      pros: ['Định nghĩa chính xác từng cờ trong gói CONNECT, PUBLISH, SUBACK', 'Cập nhật tính năng mới của MQTT 5.0 so với 3.1.1', 'Tài liệu đối chiếu chuẩn khi làm báo cáo chuyên sâu'],
      audience: 'Sinh viên cần tra cứu chi tiết khung gói tin hoặc tính năng nâng cao của MQTT.'
    }
  ]
};

/** Suy luận tiêu chí mặc định cho tài liệu mới trên Node (do admin hoặc sinh viên đóng góp). */
function inferMaterialMeta(resource, index) {
  const title = String(resource.title || '');
  const url = String(resource.url || '').toLowerCase();
  const isFile = Boolean(resource.filePath);
  const isRfc = /\brfc\b/i.test(title) || url.includes('rfc-editor');
  const isMan = url.includes('man7.org') || /\bman page\b/i.test(title);
  const isMdn = url.includes('developer.mozilla.org') || /\bmdn\b/i.test(title);

  return {
    id: `node-res-${index}`,
    title: resource.title,
    url: resource.url || null,
    filePath: resource.filePath || null,
    by: resource.by || '',
    level: isRfc || isMan ? 'Nâng cao' : isMdn ? 'Cơ bản' : 'Trung bình',
    language: isFile || resource.by ? 'Tiếng Việt / Tổng hợp' : 'Tiếng Anh',
    format: isFile ? 'Tệp tài liệu (PDF / Ảnh)' : isRfc ? 'Đặc tả chuẩn (RFC)' : isMan ? 'Tài liệu tra cứu Linux' : 'Tài liệu trực tuyến',
    duration: isRfc ? '1–2 giờ (tra cứu)' : isFile ? '15–30 phút' : '25–40 phút',
    focus: isRfc || isMan ? 'Độ chính xác kỹ thuật & tình huống biên' : resource.by ? 'Tóm tắt thực chiến theo góc nhìn sinh viên' : 'Kiến thức cốt lõi theo chủ đề Node',
    prerequisites: isRfc || isMan ? 'Đã nắm khái niệm nền của chủ đề' : 'Kiến thức các Node tiên quyết',
    pros: resource.by
      ? [`Do sinh viên (${resource.by}) chọn lọc và chia sẻ`, 'Bám sát nhu cầu học và ôn thi tại Bách khoa']
      : ['Được gắn trực tiếp trên Node kiến thức của môn học', 'Đáng tin cậy để đọc song song khi học chủ đề này'],
    audience: resource.by
      ? 'Sinh viên muốn tham khảo thêm góc nhìn và tài liệu tóm tắt từ người học trước.'
      : 'Sinh viên đang theo học chủ đề này trên bản đồ kiến thức.'
  };
}

/**
 * Lấy danh sách tài liệu có thể so sánh của một Node (gộp tài liệu thật của Node + danh mục tiêu chí so sánh).
 */
export function materialsForNode(node) {
  if (!node) return [];
  const preset = compareCatalog[node.id] || [];
  const presetByUrl = new Map(preset.filter(p => p.url).map(p => [p.url.replace(/\/+$/, ''), p]));
  const usedPresetIds = new Set();
  const list = [];

  (node.resources || []).forEach((res, idx) => {
    const key = res.url ? res.url.replace(/\/+$/, '') : '';
    const match = key && presetByUrl.get(key);
    if (match) {
      usedPresetIds.add(match.id);
      list.push({...match, title: res.title || match.title, by: res.by || '', filePath: res.filePath || null, fromNode: true});
    } else {
      list.push({...inferMaterialMeta(res, idx), fromNode: true, metadataEstimated: true});
    }
  });

  for (const item of preset) {
    if (!usedPresetIds.has(item.id)) list.push({...item, by: '', filePath: null, fromNode: false});
  }
  return list;
}

/** Danh sách các Node có từ 2 tài liệu trở lên để có thể so sánh. */
export function comparableNodes(nodes) {
  return (nodes || []).filter(n => materialsForNode(n).length >= MIN_COMPARE);
}

/**
 * Bật/tắt chọn một tài liệu để so sánh, đảm bảo tối đa `max` (mặc định 3) tài liệu.
 */
export function toggleSelection(selectedIds, targetId, max = MAX_COMPARE) {
  const current = [...new Set(selectedIds || [])];
  if (current.includes(targetId)) {
    return {ids: current.filter(id => id !== targetId), limited: false};
  }
  if (current.length >= max) {
    return {ids: current, limited: true};
  }
  return {ids: [...current, targetId], limited: false};
}

/**
 * Lọc danh sách tài liệu đã chọn hợp lệ của cùng một chủ đề và xác định đủ điều kiện so sánh (2–3 tài liệu).
 */
export function pickCompareItems(materials, selectedIds) {
  const byId = new Map((materials || []).map(m => [m.id, m]));
  const items = [];
  for (const id of new Set(selectedIds || [])) {
    const item = byId.get(id);
    if (item && items.length < MAX_COMPARE) items.push(item);
  }
  return {
    items,
    ready: items.length >= MIN_COMPARE && items.length <= MAX_COMPARE,
    tooFew: items.length < MIN_COMPARE
  };
}
