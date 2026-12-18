# Lịch sử phiên bản

Chi tiết từng thay đổi xem bằng `git log`. Tài liệu bàn giao cũ (`MVP_HANDOFF.md`) còn trong Git ở commit `3e7088e`.

## Chưa phát hành

- Mỗi tài liệu trong Node có nhãn **Đã kiểm duyệt bởi admin** và điểm **đánh giá của người đã học** (trung bình sao, số người chấm). Chỉ người đã chọn “Đã thông suốt” ở chủ đề mới chấm được 1–5 sao. Cần chạy `13_resource_ratings.sql`; chưa chạy thì chỉ hiện nhãn.

## v2.2 (2026-12-17)

- Thêm `10_all_schools.sql`: 46 môn đại cương và cơ sở cho cả 10 trường, khoa (230 Node, có đề tự luyện). Nội dung do AI soạn, mã môn tham khảo, cần nhóm rà lại.
- Trang chủ thay ba nút Năm / Ngành / Tất cả bằng một ô lọc Trường → Ngành → Năm, mặc định theo hồ sơ; sinh viên ngành nào cũng xem được môn của trường khác. Môn xếp theo năm học rồi mã môn.
- Thêm `11_demo_exams.sql` (tùy chọn): 3 đề minh họa mỗi kỳ cho các môn chưa có đề, mở trang `/de-mau.html` ghi rõ không phải đề thật. Liên kết đề nhận thêm trang trong Hustree bắt đầu bằng `/`; ô liên kết của đề trong Quản trị đổi sang ô chữ có kiểm tra.
- Thêm `12_real_exams.sql` (tùy chọn): 63 liên kết đề thi thật (Google Drive, nguồn tailieuhust.com) cho 10 môn đại cương, thay đề minh họa ở các kỳ đó. Đề thi thử, đề minh họa và bộ câu hỏi ôn đều ghi rõ trong tên hoặc mô tả.
- Trang Hỏi đáp: thay dãy nút của mọi môn bằng hai ô chọn Trường, khoa và Môn học. Mặc định là trường của ngành mình; ô môn ghi số câu hỏi của từng môn.

## v2.1 (2026-12-17)

- Trang môn học chỉ còn **Bản đồ kiến thức** và **Ôn thi**; bỏ mục Bài tập lớn, Giảng viên ở cả trang môn và trang quản trị. Dữ liệu cũ trong database giữ nguyên.
- Bỏ điểm, danh hiệu và bảng xếp hạng. Tài liệu được duyệt vẫn hiện kèm tên người gửi.

## v2.0 (2026-11-25)

- Đổi tên Kizuna thành **Hustree**, logo cây kiến thức.
- Lần đăng nhập đầu chọn trường, ngành, năm học; trang chủ hiện sẵn môn tương ứng.
- Hai vai trò user và admin. Admin quản lý toàn bộ nội dung trên web; môn, Node, giảng viên, đề thi chuyển vào database.
- Tab Đóng góp: gửi liên kết, PDF, ảnh; admin duyệt; điểm, danh hiệu, bảng xếp hạng.
- Thông báo cho người dùng và admin.
- Bảng xếp hạng hiện bên phải mọi trang, và có tab riêng trong Đóng góp.
- Bỏ chữ nhỏ dưới Node khóa, chú thích bản đồ, dòng chân trang.

## v1.7 (2026-11-25)

- Bắt buộc đăng nhập; đăng ký, quên mật khẩu bằng Supabase Auth.
- Tiến độ học và hỏi đáp lưu ở Supabase, có Row Level Security. Bỏ Vercel Blob; dữ liệu Blob cũ không tự chuyển sang.
- Tiến độ cũ trên máy được chuyển vào tài khoản ở lần đăng nhập đầu, nếu tài khoản còn trống.
- Bỏ trang "Của tôi"; đổi tab "Giảng viên & chấm điểm" thành "Giảng viên".
- Sắp xếp lại mã nguồn: web nằm trong `public/`, tách các file lớn.

## v1.6 (2026-11-24)

- Thiết kế lại giao diện, chữ nội dung 16px.
- Node chỉ mở khi mọi Node tiên quyết đã thông suốt.
- Nhóm cung cấp thông tin giảng viên thay cho form review.
- Mục Kiểm tra đổi thành Ôn thi: đề các năm trước và đề tự luyện.

## v1.5 (2026-11-24)

- Bỏ chatbot mô phỏng và gợi ý học tiếp. Node đọc theo 6 mục.
- IT4062 thêm DNS, truyền tệp và HTTP server.

## v1.0 – v1.4 (2026-11-16 đến 2026-11-18)

- Bản đồ kiến thức 4 môn, Flash-check, hỏi đáp ẩn danh, lượt đồng cảm.
- Cẩm nang học phần có dẫn nguồn.
