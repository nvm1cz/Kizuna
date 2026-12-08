export const conceptComparisons = [
  {
    id: 'tcp-udp',
    title: 'TCP và UDP',
    nodeIds: ['net-tcp', 'net-udp', 'net-framing'],
    concepts: [
      {
        name: 'TCP',
        characteristics: 'Truyền luồng byte theo thứ tự qua kết nối và truyền lại dữ liệu thất lạc. Ứng dụng tự xác định ranh giới thông điệp.',
        application: 'Dùng khi ứng dụng cần nhận đủ dữ liệu theo đúng thứ tự.',
        example: 'Ứng dụng họp trực tuyến dùng TCP để tải tệp biên bản cuộc họp.'
      },
      {
        name: 'UDP',
        characteristics: 'Gửi từng datagram với ranh giới riêng. Gói có thể bị mất, trùng hoặc đến sai thứ tự.',
        application: 'Dùng khi ứng dụng ưu tiên độ trễ thấp và có cách xử lý gói đến muộn hoặc thất lạc.',
        example: 'Cùng ứng dụng có thể dùng UDP để truyền âm thanh trực tiếp và bỏ qua gói đến quá muộn.'
      }
    ]
  },
  {
    id: 'ip-port',
    title: 'Địa chỉ IP và cổng',
    nodeIds: ['net-foundation'],
    concepts: [
      {
        name: 'Địa chỉ IP',
        characteristics: 'Định danh một giao diện mạng ở tầng IP để thiết bị mạng định tuyến gói tin đến đích.',
        application: 'Dùng để xác định địa chỉ mạng của bên gửi hoặc bên nhận.',
        example: 'Trong địa chỉ 192.0.2.15:443, địa chỉ IP đích là 192.0.2.15.'
      },
      {
        name: 'Cổng',
        characteristics: 'Số ở tầng vận chuyển giúp phân biệt các điểm cuối TCP hoặc UDP trên cùng một địa chỉ IP.',
        application: 'Dùng cùng địa chỉ IP và giao thức để gửi dữ liệu đến dịch vụ đích.',
        example: 'Trong cùng địa chỉ 192.0.2.15:443, cổng 443 có thể là nơi dịch vụ HTTPS lắng nghe.'
      }
    ]
  },
  {
    id: 'promise-await',
    title: 'Promise.then() và async/await',
    nodeIds: ['web-async'],
    concepts: [
      {
        name: 'Promise.then()',
        characteristics: 'Đăng ký hàm xử lý kết quả và trả về một Promise mới, cho phép nối các bước tiếp theo.',
        application: 'Dùng chuỗi .then() cho các bước biến đổi kết quả. Gắn .catch() để xử lý lỗi của chuỗi.',
        example: 'Tải danh sách bài học bằng loadLessons().then(showLessons).catch(showError).'
      },
      {
        name: 'async/await',
        characteristics: 'await tạm dừng phần thực thi còn lại của hàm async cho đến khi Promise có kết quả. Các tác vụ khác vẫn có thể chạy.',
        application: 'Dùng khi muốn đọc các bước bất đồng bộ theo thứ tự và xử lý lỗi bằng try/catch.',
        example: 'Trong hàm async, gọi showLessons(await loadLessons()) bên trong khối try và gọi showError khi bắt lỗi.'
      }
    ]
  },
  {
    id: 'http-4xx-5xx',
    title: 'Mã HTTP 4xx và 5xx',
    nodeIds: ['web-http', 'web-async', 'net-http'],
    concepts: [
      {
        name: 'HTTP 4xx',
        characteristics: 'Máy chủ báo yêu cầu có vấn đề, chẳng hạn thiếu quyền, dữ liệu sai hoặc tài nguyên đích không tồn tại.',
        application: 'Kiểm tra URL, quyền truy cập hoặc dữ liệu gửi lên theo mã phản hồi cụ thể.',
        example: 'GET /api/lessons/42 trả 404 khi bài học 42 không tồn tại.'
      },
      {
        name: 'HTTP 5xx',
        characteristics: 'Máy chủ báo lỗi hoặc tạm thời không thể xử lý yêu cầu.',
        application: 'Dùng mã cụ thể để báo sự cố phía dịch vụ và kiểm tra trạng thái máy chủ.',
        example: 'Cùng yêu cầu trả 503 khi dịch vụ bài học tạm ngừng để bảo trì.'
      }
    ]
  },
  {
    id: 'classification-regression',
    title: 'Phân loại và hồi quy',
    nodeIds: ['ml-basics', 'ml-regression'],
    concepts: [
      {
        name: 'Phân loại',
        characteristics: 'Dự đoán một nhãn rời rạc. Mô hình cũng có thể trả xác suất cho từng nhãn.',
        application: 'Dùng khi câu hỏi yêu cầu xác định đối tượng thuộc nhóm nào.',
        example: 'Dựa vào các điểm thành phần, dự đoán sinh viên thuộc nhóm qua môn hoặc chưa qua môn.'
      },
      {
        name: 'Hồi quy',
        characteristics: 'Dự đoán giá trị của một đại lượng số, thường biến thiên liên tục.',
        application: 'Dùng khi câu hỏi yêu cầu ước lượng một giá trị, chẳng hạn điểm số hoặc thời lượng.',
        example: 'Dựa vào cùng các điểm thành phần, dự đoán điểm tổng kết trên thang 10.'
      }
    ]
  },
  {
    id: 'precision-recall',
    title: 'Precision và recall',
    nodeIds: ['ml-evaluation'],
    concepts: [
      {
        name: 'Precision',
        characteristics: 'Tỷ lệ dự đoán dương đúng trong toàn bộ dự đoán dương.',
        application: 'Theo dõi khi cần hạn chế cảnh báo nhầm.',
        example: 'Bộ lọc đánh dấu 10 thư là spam, trong đó 8 thư thực sự là spam. Precision là 8/10 = 80%.'
      },
      {
        name: 'Recall',
        characteristics: 'Tỷ lệ trường hợp dương được phát hiện trong toàn bộ trường hợp dương thực tế.',
        application: 'Theo dõi khi cần hạn chế bỏ sót trường hợp dương.',
        example: 'Cùng bộ lọc phát hiện 8 trong tổng số 12 thư spam thực tế. Recall là 8/12 ≈ 67%.'
      }
    ]
  },
  {
    id: 'sensor-actuator',
    title: 'Cảm biến và cơ cấu chấp hành',
    nodeIds: ['iot-intro', 'iot-hardware'],
    concepts: [
      {
        name: 'Cảm biến',
        characteristics: 'Biến đại lượng vật lý thành tín hiệu mà bộ điều khiển có thể đọc.',
        application: 'Dùng để đo môi trường và cung cấp dữ liệu đầu vào.',
        example: 'Trong phòng học, cảm biến nhiệt độ gửi số đo 30 °C đến bộ điều khiển.'
      },
      {
        name: 'Cơ cấu chấp hành',
        characteristics: 'Nhận lệnh điều khiển và tạo ra tác động vật lý.',
        application: 'Dùng để thay đổi trạng thái của thiết bị hoặc môi trường.',
        example: 'Trong cùng phòng học, mô-tơ quạt quay khi nhận lệnh làm mát từ bộ điều khiển.'
      }
    ]
  },
  {
    id: 'mqtt-qos-0-1',
    title: 'MQTT QoS 0 và QoS 1',
    nodeIds: ['iot-mqtt', 'iot-dashboard'],
    concepts: [
      {
        name: 'MQTT QoS 0',
        characteristics: 'Chuyển bản tin nhiều nhất một lần trên một chặng MQTT. Bên gửi không đợi xác nhận ở mức MQTT.',
        application: 'Dùng cho dữ liệu gửi thường xuyên khi hệ thống có thể chấp nhận mất một số bản tin.',
        example: 'Trạm đo gửi nhiệt độ mỗi giây. Mất một lần gửi vẫn còn mẫu kế tiếp.'
      },
      {
        name: 'MQTT QoS 1',
        characteristics: 'Dùng xác nhận PUBACK để chuyển bản tin ít nhất một lần trên một chặng MQTT. Bên nhận có thể nhận bản tin trùng.',
        application: 'Dùng cho sự kiện cần giao tin cậy hơn và xử lý bản tin trùng theo mã sự kiện.',
        example: 'Cùng trạm đo gửi sự kiện vượt ngưỡng nhiệt. Bảng điều khiển ghi nhận mỗi mã sự kiện một lần.'
      }
    ]
  }
];
