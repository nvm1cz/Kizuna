# Team B — phần Nguyễn Vũ Minh

## Task 2: lộ trình
- Lộ trình sắp xếp Node theo tiên quyết, mục tiêu, tổng thời lượng, tiến độ và các Node yếu.
- Hợp đồng tích hợp task 1: gọi recordDiagnosticResult(uid, {courseId, nodes: [{nodeId, score}]}, nodes) từ public/js/core/team-b.js. score là tỷ lệ 0..1; dưới 0,7 ưu tiên học. Lưu riêng theo UID/môn. Có thể nhập JSON thủ công trên trang lộ trình để kiểm thử.
- Chưa nối trực tiếp với giao diện chẩn đoán của thành viên khác (chưa có source trên team-b lúc làm).

## Task 6, 9
- Liên kết liên môn hai chiều có giải thích, không thay đổi quy tắc khóa Node; 13 quan hệ mẫu cho bốn môn hiện có.
- Ví dụ có cấu trúc đề bài và bước giải mở/ẩn, 12 ví dụ mẫu cho bốn môn, dùng cùng schema cho mọi môn. Nội dung mẫu không phải đề chính thức; có thể mở rộng dữ liệu khi thêm môn.

## Task 15, 17: backend
- File supabase/06_team_b.sql tạo ba bảng mới tb_mistakes, tb_buddy_profiles, tb_buddy_requests với RLS và quyền tối thiểu.
- Nhật ký thêm/sửa/xóa theo tài khoản; nếu backend chưa hoạt động, lỗi mới được lưu theo UID trên trình duyệt, có nút đồng bộ khi backend sẵn sàng. Không đồng bộ ngầm các lỗi đã xóa.
- Tìm bạn học dùng hồ sơ tự nguyện đăng (biệt danh, môn, chủ đề, mục tiêu), lọc người thật theo môn/chủ đề, gửi/chấp nhận/từ chối/hủy yêu cầu. Gỡ hồ sơ xóa yêu cầu liên quan. Không công khai email. Không hiển thị dữ liệu giả như dữ liệu thật.
- SQL **chưa được áp dụng** do tài khoản kết nối không có quyền với Supabase Hustree. Chủ project nên áp dụng trên database test sau khi xem xét, không chạy vào production tùy tiện.

## Kiểm thử trước khi nghiệm thu
1. npm run check; npm test.
2. Trên preview, đăng nhập và thử lộ trình với ngân sách ngắn/dài và JSON chẩn đoán hợp lệ/sai.
3. Mở liên kết liên môn, thử ẩn/hiện ví dụ và CRUD lỗi sai.
4. Sau khi áp dụng SQL trên môi trường test, dùng hai tài khoản A/B đăng hồ sơ cùng môn. A gửi yêu cầu, B nhận, chấp nhận/từ chối; A tải lại để thấy trạng thái; thử gỡ hồ sơ.
5. Dùng tài khoản thứ ba C để xác nhận RLS không cho đọc/sửa lỗi hoặc yêu cầu của A/B. Thử truy cập khi chưa đăng nhập. Thử lỗi mạng và kiểm tra đồng bộ lỗi từ thiết bị.
