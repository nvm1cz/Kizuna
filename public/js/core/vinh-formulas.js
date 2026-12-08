/** No.14 — Tuyển tập công thức theo môn (Nguyễn Quang Vinh, Team B). */
import {normalizeQuery} from './vinh-glossary.js';

/** Bộ công thức theo từng môn học kèm ký hiệu toán học MathML, ý nghĩa biến số và điều kiện áp dụng. */
export const formulaList = [
  // Học máy (IT3190)
  {
    id: 'f-ml-precision', courseId: 'ml', nodeId: 'ml-evaluation', topic: 'Đánh giá mô hình',
    name: 'Precision (Độ chính xác dương)',
    expression: 'Precision = TP / (TP + FP)',
    mathml: '<math display="block"><mi>Precision</mi><mo>=</mo><mfrac><mi>TP</mi><mrow><mi>TP</mi><mo>+</mo><mi>FP</mi></mrow></mfrac></math>',
    variables: [['TP', 'Số mẫu dương tính dự đoán đúng (True Positive)'], ['FP', 'Số mẫu âm tính nhưng bị đoán nhầm là dương (False Positive)']],
    conditions: 'Áp dụng cho phân loại nhị phân (với TP + FP > 0). Quan trọng khi báo động nhầm gây chi phí cao (ví dụ lọc spam).'
  },
  {
    id: 'f-ml-recall', courseId: 'ml', nodeId: 'ml-evaluation', topic: 'Đánh giá mô hình',
    name: 'Recall (Độ nhạy / Độ phủ)',
    expression: 'Recall = TP / (TP + FN)',
    mathml: '<math display="block"><mi>Recall</mi><mo>=</mo><mfrac><mi>TP</mi><mrow><mi>TP</mi><mo>+</mo><mi>FN</mi></mrow></mfrac></math>',
    variables: [['TP', 'Số mẫu dương tính dự đoán đúng'], ['FN', 'Số mẫu dương tính thật bị bỏ sót (False Negative)']],
    conditions: 'Áp dụng khi TP + FN > 0. Ưu tiên tối đa hóa khi bỏ sót trường hợp dương tính rất nguy hiểm (sàng lọc bệnh, phát hiện lỗi).'
  },
  {
    id: 'f-ml-f1', courseId: 'ml', nodeId: 'ml-evaluation', topic: 'Đánh giá mô hình',
    name: 'F1-Score (Trung bình điều hòa Precision & Recall)',
    expression: 'F1 = 2 · (Precision · Recall) / (Precision + Recall)',
    mathml: '<math display="block"><msub><mi>F</mi><mn>1</mn></msub><mo>=</mo><mfrac><mrow><mn>2</mn><mo>·</mo><mi>P</mi><mo>·</mo><mi>R</mi></mrow><mrow><mi>P</mi><mo>+</mo><mi>R</mi></mrow></mfrac></math>',
    variables: [['P', 'Precision (độ chính xác dương)'], ['R', 'Recall (độ nhạy)']],
    conditions: 'Dùng khi dữ liệu mất cân bằng nhãn và cần cân bằng đồng thời Precision và Recall (với P + R > 0).'
  },
  {
    id: 'f-ml-mse', courseId: 'ml', nodeId: 'ml-regression', topic: 'Hồi quy tuyến tính',
    name: 'MSE (Sai số bình phương trung bình)',
    expression: 'MSE = (1 / n) · Σ (y_i - ŷ_i)²',
    mathml: '<math display="block"><mi>MSE</mi><mo>=</mo><mfrac><mn>1</mn><mi>n</mi></mfrac><munderover><mo>∑</mo><mrow><mi>i</mi><mo>=</mo><mn>1</mn></mrow><mi>n</mi></munderover><msup><mrow><mo>(</mo><msub><mi>y</mi><mi>i</mi></msub><mo>−</mo><msub><mover><mi>y</mi><mo>^</mo></mover><mi>i</mi></msub><mo>)</mo></mrow><mn>2</mn></msup></math>',
    variables: [['n', 'Tổng số mẫu đánh giá (n >= 1)'], ['yᵢ', 'Giá trị nhãn thật của mẫu thứ i'], ['ŷᵢ', 'Giá trị mô hình dự đoán cho mẫu thứ i']],
    conditions: 'Áp dụng cho bài toán hồi quy giá trị số liên tục; nhạy cảm với giá trị ngoại lai (outlier) vì bình phương sai số.'
  },
  {
    id: 'f-ml-ridge', courseId: 'ml', nodeId: 'ml-regression', topic: 'Điều chuẩn mô hình',
    name: 'Hàm mục tiêu Ridge Regression (Phạt L2)',
    expression: 'J(w) = Σ (y_i - ŷ_i)² + λ · Σ w_j²',
    mathml: '<math display="block"><mi>J</mi><mo>(</mo><mi>w</mi><mo>)</mo><mo>=</mo><munderover><mo>∑</mo><mrow><mi>i</mi><mo>=</mo><mn>1</mn></mrow><mi>n</mi></munderover><msup><mrow><mo>(</mo><msub><mi>y</mi><mi>i</mi></msub><mo>−</mo><msub><mover><mi>y</mi><mo>^</mo></mover><mi>i</mi></msub><mo>)</mo></mrow><mn>2</mn></msup><mo>+</mo><mi>λ</mi><munderover><mo>∑</mo><mrow><mi>j</mi><mo>=</mo><mn>1</mn></mrow><mi>p</mi></munderover><msubsup><mi>w</mi><mi>j</mi><mn>2</mn></msubsup></math>',
    variables: [['wⱼ', 'Trọng số của đặc trưng thứ j (không phạt hệ số chặn w₀)'], ['λ', 'Hệ số điều chuẩn không âm (λ >= 0)'], ['p', 'Số lượng đặc trưng']],
    conditions: 'Cần chuẩn hóa thang đo đặc trưng trước khi áp dụng; làm giảm phương sai nhưng hiếm khi đưa trọng số về đúng 0.'
  },
  {
    id: 'f-ml-lasso', courseId: 'ml', nodeId: 'ml-regression', topic: 'Điều chuẩn mô hình',
    name: 'Hàm mục tiêu Lasso Regression (Phạt L1)',
    expression: 'J(w) = Σ (y_i - ŷ_i)² + λ · Σ |w_j|',
    mathml: '<math display="block"><mi>J</mi><mo>(</mo><mi>w</mi><mo>)</mo><mo>=</mo><munderover><mo>∑</mo><mrow><mi>i</mi><mo>=</mo><mn>1</mn></mrow><mi>n</mi></munderover><msup><mrow><mo>(</mo><msub><mi>y</mi><mi>i</mi></msub><mo>−</mo><msub><mover><mi>y</mi><mo>^</mo></mover><mi>i</mi></msub><mo>)</mo></mrow><mn>2</mn></msup><mo>+</mo><mi>λ</mi><munderover><mo>∑</mo><mrow><mi>j</mi><mo>=</mo><mn>1</mn></mrow><mi>p</mi></munderover><mrow><mo>|</mo><msub><mi>w</mi><mi>j</mi></msub><mo>|</mo></mrow></math>',
    variables: [['wⱼ', 'Trọng số của đặc trưng thứ j'], ['λ', 'Hệ số điều chuẩn không âm (λ >= 0)']],
    conditions: 'Phù hợp khi cần chọn lọc đặc trưng tự động (tạo nghiệm thưa nhiều hệ số bằng 0); yêu cầu chuẩn hóa đặc trưng.'
  },
  {
    id: 'f-ml-zscore', courseId: 'ml', nodeId: 'ml-data', topic: 'Tiền xử lý dữ liệu',
    name: 'Chuẩn hóa Z-score (Standardization)',
    expression: 'z = (x - μ) / σ',
    mathml: '<math display="block"><mi>z</mi><mo>=</mo><mfrac><mrow><mi>x</mi><mo>−</mo><mi>μ</mi></mrow><mi>σ</mi></mfrac></math>',
    variables: [['x', 'Giá trị đặc trưng gốc'], ['μ', 'Giá trị trung bình tính trên tập train'], ['σ', 'Độ lệch chuẩn tính trên tập train (σ > 0)']],
    conditions: 'Bắt buộc ước lượng μ và σ chỉ trên tập train rồi áp dụng cho validation/test để tránh data leakage.'
  },
  {
    id: 'f-ml-svm-margin', courseId: 'ml', nodeId: 'ml-svm', topic: 'SVM & Margin',
    name: 'Độ rộng biên phân tách SVM (Margin)',
    expression: 'Margin = 2 / ||w||',
    mathml: '<math display="block"><mi>Margin</mi><mo>=</mo><mfrac><mn>2</mn><mrow><mo>‖</mo><mi>w</mi><mo>‖</mo></mrow></mfrac></math>',
    variables: [['w', 'Véc-tơ pháp tuyến của siêu phẳng phân tách wᵀx + b = 0'], ['‖w‖', 'Chuẩn Euclid (L2 norm) của véc-tơ w']],
    conditions: 'Áp dụng cho SVM tuyến tính tách được; tối đa hóa Margin tương đương tối thiểu hóa ½‖w‖².'
  },

  // Lập trình mạng (IT4062)
  {
    id: 'f-net-bdp', courseId: 'network', nodeId: 'net-tcp', topic: 'Hiệu năng TCP',
    name: 'Bandwidth-Delay Product (BDP)',
    expression: 'BDP = Bandwidth × RTT',
    mathml: '<math display="block"><mi>BDP</mi><mo>=</mo><mi>B</mi><mo>×</mo><mi>RTT</mi></math>',
    variables: [['B', 'Băng thông đường truyền (bit/s hoặc byte/s)'], ['RTT', 'Thời gian khứ hồi Round-Trip Time (giây)']],
    conditions: 'Giúp chọn kích thước cửa sổ TCP (Window Size) để khai thác tối đa băng thông trên đường truyền có độ trễ cao.'
  },
  {
    id: 'f-net-throughput', courseId: 'network', nodeId: 'net-file', topic: 'Truyền tệp qua mạng',
    name: 'Thông lượng truyền tải trung bình (Throughput)',
    expression: 'Throughput = Total Bytes / Transfer Time',
    mathml: '<math display="block"><mi>Throughput</mi><mo>=</mo><mfrac><msub><mi>D</mi><mi>total</mi></msub><mi>T</mi></mfrac></math>',
    variables: [['D_total', 'Tổng lượng dữ liệu ứng dụng nhận thành công (byte hoặc bit)'], ['T', 'Tổng thời gian truyền từ lúc bắt đầu tới lúc nhận đủ (giây)']],
    conditions: 'Đo tốc độ hiệu dụng ở tầng ứng dụng (T > 0), luôn nhỏ hơn hoặc bằng băng thông vật lý.'
  },
  {
    id: 'f-net-rtt', courseId: 'network', nodeId: 'net-tcp', topic: 'Hiệu năng TCP',
    name: 'Ước lượng RTT làm mượt (EWMA trong TCP)',
    expression: 'EstimatedRTT = (1 - α) · EstimatedRTT + α · SampleRTT',
    mathml: '<math display="block"><msub><mi>RTT</mi><mi>est</mi></msub><mo>=</mo><mo>(</mo><mn>1</mn><mo>−</mo><mi>α</mi><mo>)</mo><mo>·</mo><msub><mi>RTT</mi><mi>est</mi></msub><mo>+</mo><mi>α</mi><mo>·</mo><msub><mi>RTT</mi><mi>sample</mi></msub></math>',
    variables: [['α', 'Hệ số làm mượt (thường chọn α = 0.125 theo RFC 6298)'], ['RTT_sample', 'Thời gian khứ hồi vừa đo được từ gói không truyền lại']],
    conditions: 'Chỉ cập nhật với các phân đoạn không bị truyền lại (thuật toán Karn) để tính TimeoutInterval chính xác.'
  },

  // Công nghệ web (IT4409)
  {
    id: 'f-web-cache-hit', courseId: 'web', nodeId: 'web-http', topic: 'Hiệu năng HTTP',
    name: 'Tỷ lệ trúng bộ nhớ đệm (Cache Hit Ratio)',
    expression: 'CHR = Hits / (Hits + Misses) × 100%',
    mathml: '<math display="block"><mi>CHR</mi><mo>=</mo><mfrac><mi>Hits</mi><mrow><mi>Hits</mi><mo>+</mo><mi>Misses</mi></mrow></mfrac><mo>×</mo><mn>100</mn><mo>%</mo></math>',
    variables: [['Hits', 'Số yêu cầu HTTP được phục vụ ngay từ cache'], ['Misses', 'Số yêu cầu phải gọi về máy chủ gốc']],
    conditions: 'Áp dụng khi Hits + Misses > 0; dùng để đánh giá hiệu quả cấu hình header Cache-Control / ETag.'
  },
  {
    id: 'f-web-latency', courseId: 'web', nodeId: 'web-async', topic: 'Độ trễ gọi API',
    name: 'Tổng độ trễ chuỗi gọi tuần tự vs song song',
    expression: 'T_seq = Σ t_k ; T_par = max(t_k)',
    mathml: '<math display="block"><msub><mi>T</mi><mi>seq</mi></msub><mo>=</mo><munderover><mo>∑</mo><mrow><mi>k</mi><mo>=</mo><mn>1</mn></mrow><mi>m</mi></munderover><msub><mi>t</mi><mi>k</mi></msub><mspace width="1.2em"/><mo>;</mo><mspace width="1.2em"/><msub><mi>T</mi><mi>par</mi></msub><mo>=</mo><munder><mo>max</mo><mrow><mn>1</mn><mo>≤</mo><mi>k</mi><mo>≤</mo><mi>m</mi></mrow></munder><msub><mi>t</mi><mi>k</mi></msub></math>',
    variables: [['t_k', 'Thời gian phản hồi của lời gọi fetch thứ k'], ['m', 'Số lời gọi API độc lập']],
    conditions: 'Các yêu cầu độc lập nhau nên chạy song song bằng Promise.all để giảm độ trễ từ T_seq xuống T_par.'
  },

  // Internet of Things (IT4735)
  {
    id: 'f-iot-adc', courseId: 'iot', nodeId: 'iot-hardware', topic: 'Cảm biến & ADC',
    name: 'Độ phân giải bước lượng tử hóa ADC',
    expression: 'ΔV = V_ref / 2^n',
    mathml: '<math display="block"><mo>Δ</mo><mi>V</mi><mo>=</mo><mfrac><msub><mi>V</mi><mi>ref</mi></msub><msup><mn>2</mn><mi>n</mi></msup></mfrac></math>',
    variables: [['V_ref', 'Điện áp tham chiếu của bộ ADC (V)'], ['n', 'Số bit độ phân giải của bộ ADC (ví dụ 10, 12 bit)']],
    conditions: 'Áp dụng cho bộ ADC tuyến tính n-bit; số bit n càng lớn thì sai số lượng tử hóa càng nhỏ.'
  },
  {
    id: 'f-iot-nyquist', courseId: 'iot', nodeId: 'iot-hardware', topic: 'Lấy mẫu tín hiệu',
    name: 'Điều kiện lấy mẫu Nyquist',
    expression: 'f_s >= 2 · f_max',
    mathml: '<math display="block"><msub><mi>f</mi><mi>s</mi></msub><mo>≥</mo><mn>2</mn><mo>·</mo><msub><mi>f</mi><mi>max</mi></msub></math>',
    variables: [['f_s', 'Tần số lấy mẫu của thiết bị (Hz)'], ['f_max', 'Thành phần tần số lớn nhất của tín hiệu cảm biến (Hz)']],
    conditions: 'Điều kiện cần để tránh hiện tượng chồng phổ (aliasing); thực tế thường chọn f_s gấp 5–10 lần f_max.'
  },
  {
    id: 'f-iot-battery', courseId: 'iot', nodeId: 'iot-network', topic: 'Năng lượng thiết bị biên',
    name: 'Ước lượng thời lượng pin thiết bị IoT',
    expression: 'T_pin = (C_pin / I_tb) · η',
    mathml: '<math display="block"><msub><mi>T</mi><mi>pin</mi></msub><mo>=</mo><mfrac><msub><mi>C</mi><mi>pin</mi></msub><msub><mi>I</mi><mi>tb</mi></msub></mfrac><mo>·</mo><mi>η</mi></math>',
    variables: [['C_pin', 'Dung lượng danh định của pin (mAh)'], ['I_tb', 'Dòng tiêu thụ trung bình cả chế độ ngủ và phát sóng (mA)'], ['η', 'Hệ số hiệu suất sử dụng pin (thường 0.7–0.85)']],
    conditions: 'Ước lượng sơ bộ cho thiết bị biên dùng pin (I_tb > 0); cần tính trung bình theo chu kỳ hoạt động (duty cycle).'
  }
];

/** Danh sách chủ đề công thức ứng với môn đang lọc. */
export function formulaTopics(courseId = 'all', items = formulaList) {
  const seen = new Set();
  for (const item of items) {
    if (courseId !== 'all' && item.courseId !== courseId) continue;
    if (item.topic) seen.add(item.topic);
  }
  return [...seen];
}

/** Lọc công thức theo từ khóa (tên, biểu thức, biến số, điều kiện), môn học và chủ đề. */
export function filterFormulas({query = '', courseId = 'all', topic = 'all', items = formulaList} = {}) {
  const tokens = normalizeQuery(query).split(' ').filter(Boolean);
  return items.filter(item => {
    if (courseId !== 'all' && item.courseId !== courseId) return false;
    if (topic !== 'all' && item.topic !== topic) return false;
    if (!tokens.length) return true;
    const varsText = (item.variables || []).map(([sym, mean]) => `${sym} ${mean}`).join(' ');
    const haystack = normalizeQuery(`${item.name} ${item.topic} ${item.expression} ${varsText} ${item.conditions}`);
    return tokens.every(t => haystack.includes(t));
  });
}
