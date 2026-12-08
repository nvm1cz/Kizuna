/** No.13 — Từ điển thuật ngữ chuyên ngành (Nguyễn Quang Vinh, Team B). */

/** Chuẩn hóa chuỗi tiếng Việt không dấu để tra cứu linh hoạt. */
export function normalizeQuery(value) {
  return String(value ?? '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[đĐ]/g, 'd')
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .trim();
}

/** Bộ 24 thuật ngữ chuyên ngành phủ đủ 4 môn hiện có trong catalog. */
export const glossaryTerms = [
  // Lập trình mạng (IT4062)
  {
    id: 'term-socket', courseId: 'network', nodeId: 'net-tcp',
    term: 'Socket', jpTerm: 'ソケット',
    translation: 'Điểm cuối giao tiếp mạng',
    definition: 'Giao diện lập trình do hệ điều hành cung cấp giúp tiến trình gửi và nhận dữ liệu qua mạng theo giao thức TCP hoặc UDP.',
    example: 'Server gọi tuần tự socket(), bind(), listen(), accept() để chờ kết nối từ client.'
  },
  {
    id: 'term-byte-stream', courseId: 'network', nodeId: 'net-tcp',
    term: 'Byte Stream (Luồng byte)', jpTerm: 'バイトストリーム',
    translation: 'Luồng dữ liệu liên tục không có ranh giới gói',
    definition: 'TCP truyền dữ liệu như một dãy byte liên tiếp nên một lần recv() có thể chỉ nhận một phần hoặc gộp nhiều thông điệp.',
    example: 'Gửi 2 KB nhưng recv() lần đầu chỉ trả 1 KB; ứng dụng phải đọc lặp và tự phân khung.'
  },
  {
    id: 'term-datagram', courseId: 'network', nodeId: 'net-udp',
    term: 'Datagram', jpTerm: 'データグラム',
    translation: 'Gói tin độc lập (UDP)',
    definition: 'Đơn vị dữ liệu riêng lẻ trong giao thức UDP, không bảo đảm thứ tự đến đích hoặc giao nhận thành công.',
    example: 'Mỗi lần gọi recvfrom() chỉ nhận tối đa một datagram UDP trọn vẹn.'
  },
  {
    id: 'term-framing', courseId: 'network', nodeId: 'net-framing',
    term: 'Message Framing', jpTerm: 'メッセージフレーミング',
    translation: 'Phân khung thông điệp',
    definition: 'Quy ước xác định điểm bắt đầu và kết thúc của một thông điệp trên luồng byte TCP, thường dùng tiền tố độ dài hoặc ký tự phân cách.',
    example: 'Giao thức HTTP dùng cặp dòng trống CRLF CRLF để đánh dấu hết phần header.'
  },
  {
    id: 'term-multiplexing', courseId: 'network', nodeId: 'net-concurrency',
    term: 'I/O Multiplexing (select / poll / epoll)', jpTerm: 'I/O多重化',
    translation: 'Đa hợp vào/ra trên nhiều kết nối',
    definition: 'Cơ chế theo dõi đồng thời nhiều file descriptor để biết socket nào sẵn sàng đọc/ghi mà không phải tạo một thread cho mỗi client.',
    example: 'Một vòng lặp epoll trên Linux có thể phục vụ hàng nghìn kết nối TCP đồng thời.'
  },
  {
    id: 'term-dns', courseId: 'network', nodeId: 'net-dns',
    term: 'DNS Resolution', jpTerm: '名前解決',
    translation: 'Phân giải tên miền',
    definition: 'Quá trình chuyển đổi tên miền (hostname) sang địa chỉ IPv4/IPv6 thông qua getaddrinfo() trước khi thiết lập kết nối.',
    example: 'Ứng dụng phân giải tên miền example.com lấy địa chỉ IP rồi mới gọi connect() tới cổng 443.'
  },

  // Công nghệ web (IT4409)
  {
    id: 'term-semantic-html', courseId: 'web', nodeId: 'web-html',
    term: 'Semantic HTML', jpTerm: 'セマンティックHTML',
    translation: 'HTML ngữ nghĩa',
    definition: 'Sử dụng các thẻ mô tả đúng vai trò nội dung (<header>, <nav>, <main>, <article>, <button>) giúp dễ bảo trì, tốt cho SEO và trình đọc màn hình.',
    example: 'Dùng <button> cho hành động nội bộ và <a href="..."> cho điều hướng trang thay vì dùng <div>.'
  },
  {
    id: 'term-dom', courseId: 'web', nodeId: 'web-js',
    term: 'DOM (Document Object Model)', jpTerm: 'DOM（ドキュメントオブジェクトモデル）',
    translation: 'Mô hình đối tượng tài liệu',
    definition: 'Biểu diễn dạng cây của trang HTML trong bộ nhớ trình duyệt, cho phép JavaScript đọc, cập nhật giao diện và lắng nghe sự kiện.',
    example: 'document.getElementById("app") truy cập phần tử gốc để vẽ giao diện ứng dụng.'
  },
  {
    id: 'term-rest', courseId: 'web', nodeId: 'web-http',
    term: 'REST API', jpTerm: 'REST API',
    translation: 'Giao diện lập trình theo tài nguyên HTTP',
    definition: 'Phong cách thiết kế dịch vụ web định danh tài nguyên bằng URI và thao tác thông qua phương thức HTTP chuẩn (GET, POST, PUT, PATCH, DELETE).',
    example: 'POST /notes tạo ghi chú mới và trả về mã 201 Created.'
  },
  {
    id: 'term-idempotent', courseId: 'web', nodeId: 'web-http',
    term: 'Idempotency (Tính lũy đẳng)', jpTerm: '冪等性',
    translation: 'Gọi lặp nhiều lần cho cùng kết quả trạng thái',
    definition: 'Tính chất của phương thức HTTP (như GET, PUT, DELETE) mà việc thực hiện một lần hay nhiều lần giống nhau tạo cùng trạng thái trên máy chủ.',
    example: 'Gửi lặp PUT /users/1 với cùng dữ liệu vẫn chỉ cập nhật đúng user 1, còn POST có thể tạo trùng.'
  },
  {
    id: 'term-promise', courseId: 'web', nodeId: 'web-async',
    term: 'Promise & async/await', jpTerm: '非同期処理（Promise）',
    translation: 'Đối tượng xử lý bất đồng bộ',
    definition: 'Đại diện cho kết quả tương lai của tác vụ bất đồng bộ như fetch(), giúp tổ chức mã tuần tự và bắt lỗi rõ ràng bằng try/catch.',
    example: 'Dùng await fetch(url) và kiểm tra response.ok vì phản hồi HTTP 404 không tự reject Promise.'
  },
  {
    id: 'term-xss', courseId: 'web', nodeId: 'web-backend',
    term: 'XSS (Cross-Site Scripting)', jpTerm: 'クロスサイトスクリプティング',
    translation: 'Tấn công chèn mã kịch bản',
    definition: 'Lỗ hổng bảo mật xảy ra khi dữ liệu người dùng nhập được đưa trực tiếp vào HTML/innerHTML mà không escape ký tự đặc biệt.',
    example: 'Luôn chuyển <, >, &, ", \' sang thực thể HTML (hàm esc()) trước khi render.'
  },

  // Học máy (IT3190)
  {
    id: 'term-supervised', courseId: 'ml', nodeId: 'ml-basics',
    term: 'Supervised vs Unsupervised Learning', jpTerm: '教師あり学習・教師なし学習',
    translation: 'Học có giám sát và học không giám sát',
    definition: 'Học có giám sát huấn luyện từ dữ liệu đã gắn nhãn (phân loại, hồi quy); học không giám sát tự tìm cấu trúc hoặc cụm trên dữ liệu không nhãn.',
    example: 'Dự đoán giá nhà là hồi quy có giám sát; gom nhóm khách hàng theo hành vi là clustering không giám sát.'
  },
  {
    id: 'term-data-leakage', courseId: 'ml', nodeId: 'ml-data',
    term: 'Data Leakage (Rò rỉ dữ liệu)', jpTerm: 'データリーク',
    translation: 'Lộ thông tin tập kiểm thử vào quá trình huấn luyện',
    definition: 'Xảy ra khi chuẩn hóa hoặc chọn đặc trưng trên toàn bộ tập dữ liệu trước khi tách train/test, làm kết quả đánh giá tốt giả tạo.',
    example: 'Chia train/test trước, chỉ fit StandardScaler trên tập train rồi transform tập test.'
  },
  {
    id: 'term-regularization', courseId: 'ml', nodeId: 'ml-regression',
    term: 'Regularization (Ridge L2 & Lasso L1)', jpTerm: '正則化（L1/L2）',
    translation: 'Điều chuẩn phạt độ lớn hệ số',
    definition: 'Thêm thành phần phạt vào hàm mất mát để kiểm soát độ phức tạp mô hình; L1 có thể đưa hệ số về đúng 0, còn L2 thu nhỏ đều các hệ số.',
    example: 'Dùng Lasso khi muốn tự động loại bỏ đặc trưng ít ảnh hưởng.'
  },
  {
    id: 'term-overfitting', courseId: 'ml', nodeId: 'ml-trees',
    term: 'Overfitting (Quá khớp)', jpTerm: '過学習',
    translation: 'Học thuộc nhiễu trên tập huấn luyện',
    definition: 'Mô hình khớp quá sát tập train (kể cả nhiễu) dẫn tới sai số rất thấp khi huấn luyện nhưng tổng quát hóa kém trên dữ liệu mới.',
    example: 'Cây quyết định không giới hạn max_depth thường bị overfitting.'
  },
  {
    id: 'term-support-vector', courseId: 'ml', nodeId: 'ml-svm',
    term: 'Support Vector', jpTerm: 'サポートベクター',
    translation: 'Véc-tơ hỗ trợ trong SVM',
    definition: 'Các điểm dữ liệu nằm sát biên phân tách nhất có hệ số đối ngẫu khác 0, trực tiếp quyết định siêu phẳng phân loại tối ưu.',
    example: 'Loại bỏ các điểm nằm xa biên không làm thay đổi mặt phân cách của SVM.'
  },
  {
    id: 'term-cross-validation', courseId: 'ml', nodeId: 'ml-evaluation',
    term: 'K-Fold Cross-Validation', jpTerm: '交差検証',
    translation: 'Kiểm định chéo K phần',
    definition: 'Chia dữ liệu huấn luyện thành K phần bằng nhau, lần lượt dùng 1 phần làm tập kiểm định và K-1 phần để huấn luyện nhằm ước lượng hiệu năng ổn định hơn.',
    example: 'Dùng 5-Fold Stratified Cross-Validation cho tập dữ liệu phân loại có ít mẫu.'
  },

  // Internet of Things (IT4735)
  {
    id: 'term-sensor-actuator', courseId: 'iot', nodeId: 'iot-intro',
    term: 'Sensor & Actuator', jpTerm: 'センサ・アクチュエータ',
    translation: 'Cảm biến và cơ cấu chấp hành',
    definition: 'Sensor đo đại lượng vật lý (nhiệt độ, độ ẩm, ánh sáng) chuyển thành tín hiệu điện; Actuator nhận lệnh điều khiển để tác động ra môi trường.',
    example: 'Cảm biến DHT22 đo nhiệt độ phòng; rơ-le đóng/ngắt quạt làm mát là actuator.'
  },
  {
    id: 'term-sampling', courseId: 'iot', nodeId: 'iot-hardware',
    term: 'Sampling & ADC Resolution', jpTerm: 'サンプリング・ADC分解能',
    translation: 'Lấy mẫu và độ phân giải chuyển đổi tương tự–số',
    definition: 'Quá trình đo tín hiệu tương tự theo chu kỳ rời rạc và lượng tử hóa thành giá trị số nguyên phụ thuộc số bit của bộ ADC.',
    example: 'Bộ ADC 10-bit chia dải điện áp tham chiếu thành 1024 mức rời rạc (0–1023).'
  },
  {
    id: 'term-edge-offline', courseId: 'iot', nodeId: 'iot-network',
    term: 'Edge Buffering & Retry', jpTerm: 'エッジバッファリング',
    translation: 'Lưu đệm và gửi lại ở thiết bị biên',
    definition: 'Cơ chế lưu tạm số đo trên bộ nhớ thiết bị khi mạng Wi-Fi/4G gián đoạn và tự đồng bộ lại khi kết nối phục hồi.',
    example: 'Thiết bị lưu các bản ghi kèm timestamp vào hàng đợi vòng và gửi bù khi có Wi-Fi.'
  },
  {
    id: 'term-mqtt-broker', courseId: 'iot', nodeId: 'iot-mqtt',
    term: 'MQTT Broker & Topic', jpTerm: 'MQTTブローカー・トピック',
    translation: 'Máy chủ trung gian publish/subscribe',
    definition: 'Broker nhận tin nhắn do thiết bị publish lên một topic phân cấp và chuyển tiếp tới các client đang subscribe topic khớp mẫu.',
    example: 'Cảm biến gửi nhiệt độ lên topic home/room1/temp thông qua Eclipse Mosquitto.'
  },
  {
    id: 'term-mqtt-qos', courseId: 'iot', nodeId: 'iot-mqtt',
    term: 'MQTT QoS (0 / 1 / 2)', jpTerm: 'サービス品質（QoS）',
    translation: 'Mức bảo đảm giao nhận thông điệp MQTT',
    definition: 'QoS 0: tối đa 1 lần (nhanh, có thể mất); QoS 1: ít nhất 1 lần (có thể trùng); QoS 2: đúng 1 lần (chính xác nhưng tốn băng thông nhất).',
    example: 'Dữ liệu nhiệt độ cập nhật liên tục thường dùng QoS 0 hoặc 1 để tiết kiệm pin.'
  },
  {
    id: 'term-telemetry', courseId: 'iot', nodeId: 'iot-dashboard',
    term: 'Telemetry & Timestamp', jpTerm: 'テレメトリ・タイムスタンプ',
    translation: 'Dữ liệu đo từ xa kèm dấu thời gian',
    definition: 'Chuỗi dữ liệu số đo kèm thời điểm đo, đơn vị và trạng thái kết nối giúp phát hiện độ trễ hoặc dữ liệu đã quá hạn trên dashboard.',
    example: 'Dashboard gắn nhãn "Cập nhật 2 phút trước" và báo đỏ nếu quá 5 phút không có gói mới.'
  }
];

/** Lọc thuật ngữ theo từ khóa (hỗ trợ không dấu, tiếng Anh, tiếng Việt, tiếng Nhật) và theo môn học. */
export function filterGlossary({query = '', courseId = 'all', items = glossaryTerms} = {}) {
  const tokens = normalizeQuery(query).split(' ').filter(Boolean);
  return items.filter(item => {
    if (courseId !== 'all' && item.courseId !== courseId) return false;
    if (!tokens.length) return true;
    const haystack = normalizeQuery(`${item.term} ${item.jpTerm || ''} ${item.translation} ${item.definition} ${item.example}`);
    return tokens.every(t => haystack.includes(t));
  });
}

/** Đếm số thuật ngữ theo từng môn học. */
export function countGlossaryByCourse(items = glossaryTerms) {
  const counts = {all: items.length};
  for (const item of items) counts[item.courseId] = (counts[item.courseId] || 0) + 1;
  return counts;
}
