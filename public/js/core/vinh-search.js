/** No.5 — Tìm kiếm xuyên môn (Nguyễn Quang Vinh, Team B): khái niệm, công thức, thuật ngữ, tài liệu và nội dung Node. */

export const SEARCH_TYPES = [
  ['all', 'Tất cả'],
  ['node', 'Khái niệm & Node'],
  ['term', 'Thuật ngữ'],
  ['formula', 'Công thức'],
  ['resource', 'Tài liệu']
];

export const QUICK_TERMS = ['TCP', 'HTTP', 'Precision', 'Ridge', 'MQTT', 'ADC', 'Overfitting', 'DNS'];

/** Dữ liệu thuật ngữ nền (dùng chung cho tìm kiếm xuyên môn No.5 và từ điển No.13). */
export const searchGlossary = [
  {
    id: 'term-socket', courseId: 'network', nodeId: 'net-tcp',
    term: 'Socket', translation: 'Điểm cuối giao tiếp mạng',
    definition: 'Giao diện lập trình giúp tiến trình gửi và nhận dữ liệu qua mạng theo giao thức TCP hoặc UDP.',
    example: 'Server gọi socket(), bind(), listen(), accept() để chờ kết nối từ client.'
  },
  {
    id: 'term-byte-stream', courseId: 'network', nodeId: 'net-tcp',
    term: 'Byte Stream (Luồng byte)', translation: 'Luồng dữ liệu liên tục không có ranh giới gói',
    definition: 'TCP truyền dữ liệu như một dãy byte liên tiếp nên một lần recv() có thể chỉ nhận một phần thông điệp.',
    example: 'Gửi 2 KB nhưng recv() lần đầu chỉ trả 1 KB; ứng dụng phải đọc lặp và tự phân khung.'
  },
  {
    id: 'term-datagram', courseId: 'network', nodeId: 'net-udp',
    term: 'Datagram', translation: 'Gói tin độc lập (UDP)',
    definition: 'Đơn vị dữ liệu riêng lẻ trong UDP, không bảo đảm thứ tự đến hoặc giao nhận thành công.',
    example: 'Mỗi lần recvfrom() lấy tối đa một datagram UDP.'
  },
  {
    id: 'term-multiplexing', courseId: 'network', nodeId: 'net-concurrency',
    term: 'I/O Multiplexing (select / poll / epoll)', translation: 'Đa hợp vào/ra',
    definition: 'Cơ chế theo dõi đồng thời nhiều file descriptor để biết socket nào sẵn sàng đọc hoặc ghi mà không cần tạo quá nhiều thread.',
    example: 'Một vòng lặp epoll có thể phục vụ hàng nghìn kết nối TCP đồng thời.'
  },
  {
    id: 'term-dns', courseId: 'network', nodeId: 'net-dns',
    term: 'DNS Resolution', translation: 'Phân giải tên miền',
    definition: 'Quá trình chuyển đổi tên miền (hostname) sang địa chỉ IPv4/IPv6 thông qua getaddrinfo() trước khi kết nối.',
    example: 'Trình duyệt phân giải example.com ra địa chỉ IP rồi mới mở kết nối TCP tới cổng 443.'
  },
  {
    id: 'term-dom', courseId: 'web', nodeId: 'web-js',
    term: 'DOM (Document Object Model)', translation: 'Mô hình đối tượng tài liệu',
    definition: 'Biểu diễn dạng cây của trang HTML cho phép JavaScript đọc, sửa cấu trúc và lắng nghe sự kiện.',
    example: 'document.getElementById("app") truy cập phần tử gốc để cập nhật giao diện.'
  },
  {
    id: 'term-rest', courseId: 'web', nodeId: 'web-http',
    term: 'REST API', translation: 'Giao diện lập trình theo tài nguyên HTTP',
    definition: 'Kiến trúc tổ chức endpoint theo tài nguyên và dùng các phương thức HTTP (GET, POST, PUT, PATCH, DELETE) cùng mã trạng thái chuẩn.',
    example: 'POST /notes tạo ghi chú mới và trả về mã 201 Created.'
  },
  {
    id: 'term-promise', courseId: 'web', nodeId: 'web-async',
    term: 'Promise & async/await', translation: 'Đối tượng xử lý bất đồng bộ',
    definition: 'Đại diện cho kết quả sẽ có trong tương lai của tác vụ bất đồng bộ như fetch(), giúp tránh lồng callback sâu.',
    example: 'Dùng await fetch(url) và kiểm tra response.ok vì mã 404 không tự reject Promise.'
  },
  {
    id: 'term-xss', courseId: 'web', nodeId: 'web-backend',
    term: 'XSS (Cross-Site Scripting)', translation: 'Tấn công chèn mã kịch bản',
    definition: 'Lỗ hổng xảy ra khi dữ liệu do người dùng nhập được đưa thẳng vào HTML/innerHTML mà không mã hóa ký tự đặc biệt.',
    example: 'Luôn escape chuỗi bằng esc() trước khi ghép vào template HTML.'
  },
  {
    id: 'term-overfitting', courseId: 'ml', nodeId: 'ml-trees',
    term: 'Overfitting (Quá khớp)', translation: 'Học thuộc nhiễu trên tập huấn luyện',
    definition: 'Mô hình đạt độ chính xác rất cao trên tập train nhưng dự đoán kém trên tập test vì học cả nhiễu.',
    example: 'Cây quyết định không giới hạn max_depth dễ bị overfitting.'
  },
  {
    id: 'term-data-leakage', courseId: 'ml', nodeId: 'ml-data',
    term: 'Data Leakage (Rò rỉ dữ liệu)', translation: 'Lộ thông tin tập kiểm thử vào quá trình huấn luyện',
    definition: 'Xảy ra khi chuẩn hóa hoặc chọn đặc trưng trên toàn bộ dữ liệu trước khi chia train/test, làm kết quả đánh giá lạc quan giả tạo.',
    example: 'Luôn chia train/test trước, sau đó chỉ fit scaler trên tập train.'
  },
  {
    id: 'term-regularization', courseId: 'ml', nodeId: 'ml-regression',
    term: 'Regularization (Ridge L2 & Lasso L1)', translation: 'Điều chuẩn phạt độ lớn hệ số',
    definition: 'Thêm thành phần phạt vào hàm mất mát để hạn chế mô hình quá phức tạp; L1 có thể đưa hệ số về 0 còn L2 thu nhỏ đều các hệ số.',
    example: 'Dùng Lasso khi muốn chọn lọc đặc trưng tự động.'
  },
  {
    id: 'term-support-vector', courseId: 'ml', nodeId: 'ml-svm',
    term: 'Support Vector', translation: 'Véc-tơ hỗ trợ trong SVM',
    definition: 'Các điểm dữ liệu nằm gần biên phân tách nhất có hệ số đối ngẫu khác 0, quyết định trực tiếp siêu phẳng phân loại.',
    example: 'Xóa các điểm nằm xa biên không làm thay đổi biên quyết định của SVM.'
  },
  {
    id: 'term-mqtt-broker', courseId: 'iot', nodeId: 'iot-mqtt',
    term: 'MQTT Broker & Topic', translation: 'Máy chủ trung gian publish/subscribe',
    definition: 'Broker nhận tin nhắn từ thiết bị publish lên một topic phân cấp và chuyển tiếp tới các client đang subscribe topic tương ứng.',
    example: 'Cảm biến gửi nhiệt độ lên topic home/room1/temp qua Eclipse Mosquitto.'
  },
  {
    id: 'term-sampling', courseId: 'iot', nodeId: 'iot-hardware',
    term: 'Sampling & ADC Resolution', translation: 'Lấy mẫu và độ phân giải chuyển đổi tương tự–số',
    definition: 'Quá trình đo tín hiệu liên tục theo chu kỳ và lượng tử hóa thành giá trị số nguyên phụ thuộc số bit của bộ ADC.',
    example: 'ADC 10-bit chia dải điện áp tham chiếu thành 1024 mức rời rạc.'
  }
];

/** Dữ liệu công thức nền (dùng chung cho tìm kiếm xuyên môn No.5 và tuyển tập công thức No.14). */
export const searchFormulas = [
  {
    id: 'f-ml-precision', courseId: 'ml', nodeId: 'ml-evaluation', topic: 'Đánh giá mô hình',
    name: 'Precision (Độ chính xác dương)',
    expression: 'Precision = TP / (TP + FP)',
    variables: 'TP: dương tính thật; FP: dương tính giả',
    conditions: 'Dùng cho bài toán phân loại nhị phân, quan trọng khi báo động nhầm gây chi phí cao.'
  },
  {
    id: 'f-ml-recall', courseId: 'ml', nodeId: 'ml-evaluation', topic: 'Đánh giá mô hình',
    name: 'Recall (Độ nhạy / Độ phủ)',
    expression: 'Recall = TP / (TP + FN)',
    variables: 'TP: dương tính thật; FN: âm tính giả (bỏ sót)',
    conditions: 'Ưu tiên khi không được phép bỏ sót trường hợp dương tính (ví dụ sàng lọc bệnh, cảnh báo lỗi).'
  },
  {
    id: 'f-ml-f1', courseId: 'ml', nodeId: 'ml-evaluation', topic: 'Đánh giá mô hình',
    name: 'F1-Score (Trung bình điều hòa Precision & Recall)',
    expression: 'F1 = 2 · (Precision · Recall) / (Precision + Recall)',
    variables: 'Precision: độ chính xác dương; Recall: độ nhạy',
    conditions: 'Phù hợp khi dữ liệu mất cân bằng nhãn và cần cân đối giữa Precision và Recall.'
  },
  {
    id: 'f-ml-mse', courseId: 'ml', nodeId: 'ml-regression', topic: 'Hồi quy tuyến tính',
    name: 'MSE (Mean Squared Error — Sai số bình phương trung bình)',
    expression: 'MSE = (1 / n) · Σ (y_i - ŷ_i)²',
    variables: 'n: số mẫu; y_i: giá trị thật; ŷ_i: giá trị dự đoán',
    conditions: 'Dùng cho bài toán hồi quy; phạt mạnh các sai số lớn (nhạy với ngoại lai).'
  },
  {
    id: 'f-ml-ridge', courseId: 'ml', nodeId: 'ml-regression', topic: 'Điều chuẩn L2',
    name: 'Hàm mục tiêu Ridge Regression (Phạt L2)',
    expression: 'J(w) = Σ (y_i - ŷ_i)² + λ · Σ w_j²',
    variables: 'w_j: trọng số đặc trưng; λ >= 0: hệ số điều chuẩn',
    conditions: 'Giảm phương sai và đa cộng tuyến; cần chuẩn hóa thang đo đặc trưng trước khi áp dụng.'
  },
  {
    id: 'f-ml-lasso', courseId: 'ml', nodeId: 'ml-regression', topic: 'Điều chuẩn L1',
    name: 'Hàm mục tiêu Lasso Regression (Phạt L1)',
    expression: 'J(w) = Σ (y_i - ŷ_i)² + λ · Σ |w_j|',
    variables: 'w_j: trọng số đặc trưng; λ >= 0: hệ số điều chuẩn',
    conditions: 'Có thể triệt tiêu trọng số ít quan trọng về đúng 0 để chọn đặc trưng.'
  },
  {
    id: 'f-ml-zscore', courseId: 'ml', nodeId: 'ml-data', topic: 'Tiền xử lý dữ liệu',
    name: 'Chuẩn hóa Z-score (Standardization)',
    expression: 'z = (x - μ) / σ',
    variables: 'x: giá trị gốc; μ: trung bình tập train; σ: độ lệch chuẩn tập train (σ > 0)',
    conditions: 'Chỉ ước lượng μ và σ trên tập train để tránh data leakage.'
  },
  {
    id: 'f-net-bdp', courseId: 'network', nodeId: 'net-tcp', topic: 'Hiệu năng TCP',
    name: 'Bandwidth-Delay Product (BDP)',
    expression: 'BDP = Bandwidth × RTT',
    variables: 'Bandwidth: băng thông (bit/s); RTT: thời gian khứ hồi (s)',
    conditions: 'Xác định lượng dữ liệu tối đa đang truyền trên đường truyền để chọn kích thước cửa sổ TCP phù hợp.'
  },
  {
    id: 'f-net-throughput', courseId: 'network', nodeId: 'net-file', topic: 'Truyền tệp qua mạng',
    name: 'Thông lượng truyền tải trung bình (Throughput)',
    expression: 'Throughput = Total Bytes / Transfer Time',
    variables: 'Total Bytes: tổng dung lượng nhận thành công; Transfer Time: tổng thời gian truyền',
    conditions: 'Đo tốc độ truyền thực tế ở tầng ứng dụng, luôn nhỏ hơn hoặc bằng băng thông lý thuyết.'
  },
  {
    id: 'f-iot-adc', courseId: 'iot', nodeId: 'iot-hardware', topic: 'Cảm biến & ADC',
    name: 'Độ phân giải bước lượng tử hóa ADC',
    expression: 'ΔV = V_ref / 2^n',
    variables: 'V_ref: điện áp tham chiếu (V); n: số bit của bộ ADC',
    conditions: 'Áp dụng cho bộ chuyển đổi ADC tuyến tính n-bit; n càng lớn thì sai số lượng tử hóa càng nhỏ.'
  },
  {
    id: 'f-iot-nyquist', courseId: 'iot', nodeId: 'iot-hardware', topic: 'Lấy mẫu tín hiệu',
    name: 'Điều kiện lấy mẫu Nyquist',
    expression: 'f_s >= 2 · f_max',
    variables: 'f_s: tần số lấy mẫu (Hz); f_max: thành phần tần số lớn nhất của tín hiệu (Hz)',
    conditions: 'Cần thỏa mãn để khôi phục tín hiệu không bị hiện tượng chồng phổ (aliasing).'
  },
  {
    id: 'f-iot-battery', courseId: 'iot', nodeId: 'iot-network', topic: 'Năng lượng thiết bị biên',
    name: 'Ước lượng thời lượng pin thiết bị IoT',
    expression: 'T_pin = C_pin / I_tb',
    variables: 'C_pin: dung lượng pin (mAh); I_tb: dòng tiêu thụ trung bình (mA)',
    conditions: 'Ước lượng sơ bộ ở điều kiện xả ổn định; thực tế cần nhân thêm hệ số hiệu suất pin.'
  }
];

/** Chuẩn hóa chuỗi: chữ thường, bỏ dấu tiếng Việt (kể cả đ/Đ), gom khoảng trắng. */
export function normalizeText(value) {
  return String(value ?? '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[đĐ]/g, 'd')
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .trim();
}

function tokensOf(query) {
  const norm = normalizeText(query);
  return norm ? norm.split(' ').filter(Boolean) : [];
}

/** Tính điểm khớp giữa từ khóa tìm kiếm và danh sách các trường có trọng số. */
function scoreFields(fields, rawNorm, tokens) {
  let score = 0;
  let matchedIn = '';
  let matchedText = '';
  const combined = fields.map(f => normalizeText(f.text)).join(' ');
  if (!tokens.every(t => combined.includes(t))) return null;

  for (const field of fields) {
    const norm = normalizeText(field.text);
    if (!norm) continue;
    let fieldScore = 0;
    if (norm === rawNorm) fieldScore += field.weight * 5;
    else if (norm.startsWith(rawNorm)) fieldScore += field.weight * 3.5;
    else if (norm.includes(rawNorm)) fieldScore += field.weight * 2.5;
    for (const token of tokens) {
      if (norm.includes(token)) fieldScore += field.weight;
    }
    if (fieldScore > 0 && !matchedIn) {
      matchedIn = field.label;
      matchedText = field.text;
    }
    score += fieldScore;
  }
  return score > 0 ? {score, matchedIn, matchedText} : null;
}

/** Cắt đoạn trích ngắn xung quanh từ khóa khớp đầu tiên. */
export function makeSnippet(text, query, maxLen = 155) {
  const clean = String(text ?? '').replace(/\s+/g, ' ').trim();
  if (!clean || clean.length <= maxLen) return clean;
  const tokens = tokensOf(query);
  const normClean = normalizeText(clean);
  let pos = normClean.indexOf(normalizeText(query));
  if (pos < 0) pos = tokens.map(t => normClean.indexOf(t)).filter(i => i >= 0).sort((a, b) => a - b)[0] ?? 0;
  const start = Math.max(0, pos - 40);
  const end = Math.min(clean.length, start + maxLen);
  return (start > 0 ? '…' : '') + clean.slice(start, end).trim() + (end < clean.length ? '…' : '');
}

function courseInfo(courseMap, courseId) {
  const c = courseMap.get(courseId);
  return {
    courseId: c?.id || courseId || '',
    courseCode: c?.code || '',
    courseName: c?.name || 'Môn học khác',
    courseColor: c?.color || '#5978d8',
    courseSoft: c?.soft || '#eaf0ff'
  };
}

/**
 * Tìm kiếm xuyên môn theo khái niệm, công thức, thuật ngữ, tài liệu và nội dung Node.
 * Mỗi kết quả đều gắn tên môn học và đường dẫn chuyển tới nội dung tương ứng.
 */
export function crossSearch({
  query = '',
  type = 'all',
  courseId = 'all',
  courses = [],
  nodes = [],
  glossary = searchGlossary,
  formulas = searchFormulas
} = {}) {
  const rawNorm = normalizeText(query);
  const tokens = tokensOf(query);
  if (!tokens.length) return [];

  const courseMap = new Map(courses.map(c => [c.id, c]));
  const nodeMap = new Map(nodes.map(n => [n.id, n]));
  const results = [];

  for (const n of nodes) {
    if (courseId !== 'all' && n.courseId !== courseId) continue;
    const course = courseInfo(courseMap, n.courseId);

    // 1. Khái niệm & nội dung Node
    const flashText = (n.flash || []).map(f => `${f.q || ''} ${f.a || ''}`).join(' · ');
    const nodeHit = scoreFields([
      {label: 'Tiêu đề Node', text: n.title, weight: 6},
      {label: 'Tóm tắt khái niệm', text: n.summary, weight: 3},
      {label: 'Cảnh báo bẫy', text: n.pitfall, weight: 2},
      {label: 'Flash-check', text: flashText, weight: 1.5},
      {label: 'Môn học', text: `${course.courseCode} ${course.courseName}`, weight: 1}
    ], rawNorm, tokens);

    if (nodeHit) {
      const previewSource = nodeHit.matchedIn === 'Tiêu đề Node' || nodeHit.matchedIn === 'Môn học'
        ? (n.summary || n.pitfall || flashText)
        : nodeHit.matchedText;
      results.push({
        id: `node:${n.id}`,
        type: 'node',
        typeLabel: 'Khái niệm & Node',
        title: n.title,
        subtitle: nodeHit.matchedIn === 'Tiêu đề Node' ? 'Nội dung Node' : `Khớp trong ${nodeHit.matchedIn}`,
        snippet: makeSnippet(previewSource, query),
        nodeId: n.id,
        nodeTitle: n.title,
        href: `node/${n.id}`,
        ...course,
        score: nodeHit.score
      });
    }

    // 2. Tài liệu học tập gắn với Node
    for (let i = 0; i < (n.resources || []).length; i++) {
      const r = n.resources[i];
      const resHit = scoreFields([
        {label: 'Tên tài liệu', text: r.title, weight: 5},
        {label: 'Chủ đề liên quan', text: n.title, weight: 2},
        {label: 'Người đóng góp', text: r.by || '', weight: 1},
        {label: 'Môn học', text: `${course.courseCode} ${course.courseName}`, weight: 1}
      ], rawNorm, tokens);
      if (resHit) {
        results.push({
          id: `resource:${n.id}:${i}`,
          type: 'resource',
          typeLabel: 'Tài liệu',
          title: r.title,
          subtitle: `Thuộc chủ đề: ${n.title}${r.by ? ` · ${r.by} đóng góp` : ''}`,
          snippet: makeSnippet(n.summary || `Tài liệu thuộc Node ${n.title}`, query),
          nodeId: n.id,
          nodeTitle: n.title,
          href: `node/${n.id}`,
          url: r.url || null,
          filePath: r.filePath || null,
          ...course,
          score: resHit.score
        });
      }
    }
  }

  // 3. Thuật ngữ chuyên ngành
  for (const item of glossary) {
    if (courseId !== 'all' && item.courseId !== courseId) continue;
    const node = nodeMap.get(item.nodeId);
    const course = courseInfo(courseMap, item.courseId);
    const termHit = scoreFields([
      {label: 'Thuật ngữ', text: item.term, weight: 6},
      {label: 'Bản dịch', text: item.translation, weight: 4},
      {label: 'Định nghĩa', text: item.definition, weight: 3},
      {label: 'Ví dụ', text: item.example, weight: 2},
      {label: 'Môn học', text: `${course.courseCode} ${course.courseName}`, weight: 1}
    ], rawNorm, tokens);

    if (termHit) {
      results.push({
        id: `term:${item.id}`,
        type: 'term',
        typeLabel: 'Thuật ngữ',
        title: item.term,
        subtitle: item.translation,
        snippet: makeSnippet(`${item.definition} Ví dụ: ${item.example}`, query),
        nodeId: node ? node.id : '',
        nodeTitle: node?.title || '',
        href: node ? `node/${node.id}` : `course/${course.courseId}`,
        ...course,
        score: termHit.score
      });
    }
  }

  // 4. Công thức theo môn
  for (const item of formulas) {
    if (courseId !== 'all' && item.courseId !== courseId) continue;
    const node = nodeMap.get(item.nodeId);
    const course = courseInfo(courseMap, item.courseId);
    const formulaHit = scoreFields([
      {label: 'Tên công thức', text: item.name, weight: 6},
      {label: 'Công thức', text: item.expression, weight: 5},
      {label: 'Chủ đề', text: item.topic, weight: 3},
      {label: 'Biến số', text: item.variables, weight: 2.5},
      {label: 'Điều kiện áp dụng', text: item.conditions, weight: 2},
      {label: 'Môn học', text: `${course.courseCode} ${course.courseName}`, weight: 1}
    ], rawNorm, tokens);

    if (formulaHit) {
      results.push({
        id: `formula:${item.id}`,
        type: 'formula',
        typeLabel: 'Công thức',
        title: item.name,
        subtitle: item.topic,
        expression: item.expression,
        snippet: makeSnippet(`${item.variables}. ${item.conditions}`, query),
        nodeId: node ? node.id : '',
        nodeTitle: node?.title || '',
        href: node ? `node/${node.id}` : `course/${course.courseId}`,
        ...course,
        score: formulaHit.score
      });
    }
  }

  results.sort((a, b) => b.score - a.score || a.title.localeCompare(b.title, 'vi'));
  return type === 'all' ? results : results.filter(item => item.type === type);
}

/** Đếm số kết quả theo từng loại để hiển thị trên bộ lọc. */
export function countByType(allResults) {
  const counts = {all: allResults.length, node: 0, term: 0, formula: 0, resource: 0};
  for (const item of allResults) if (Object.hasOwn(counts, item.type)) counts[item.type]++;
  return counts;
}
