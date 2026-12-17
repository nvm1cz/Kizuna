import test from 'node:test';
import assert from 'node:assert/strict';
import {boot, user} from './helpers.js';

test('trang môn học chỉ có bản đồ và ôn thi, Node hiển thị đúng phần', async () => {
  const {app, go, click} = await boot('#/course/network', {user});
  for (const tab of ['Bản đồ kiến thức', 'Ôn thi']) assert.ok(app.innerHTML.includes(`>${tab}</a>`), tab);
  assert.doesNotMatch(app.innerHTML, />Bài tập lớn<|>Giảng viên<|Của tôi/);
  assert.doesNotMatch(app.innerHTML, />Kiểm tra</);

  go('#/course/network/lecturers');
  assert.match(app.innerHTML, /class="map-track"/, 'đường dẫn cũ quay về bản đồ');
  assert.doesNotMatch(app.innerHTML, /Bùi Trọng Tùng|Xây dựng một chatroom TCP/);

  go('#/course/network/exams');
  assert.match(app.innerHTML, /Giữa kỳ 20121/);
  assert.doesNotMatch(app.innerHTML, /Cuối kỳ 20132/);
  click({action: 'exam-term', term: 'final'});
  assert.match(app.innerHTML, /Cuối kỳ 20132/);
  assert.doesNotMatch(app.innerHTML, /class="answer"/);
  click({action: 'exam-answer', key: 'network:final:0'});
  assert.match(app.innerHTML, /class="answer"/);
  go('#/course/iot/exams');
  assert.match(app.innerHTML, /Chưa có đề cuối kỳ các năm trước/);

  go('#/node/net-foundation');
  for (const heading of ['Tóm tắt khái niệm', 'Tài liệu chọn lọc', 'Cảnh báo bẫy', 'Flash-check', 'Hỏi đáp', 'Tự đánh giá']) assert.ok(app.innerHTML.includes(heading), heading);
  assert.equal((app.innerHTML.match(/class="node-step"/g) || []).length, 6);
  assert.doesNotMatch(app.innerHTML, /data-action="save"/);

  const routes = [['#/home', 'Học từng nhánh'], ['#/courses', 'Học từng nhánh'], ['#/my', 'Học từng nhánh'], ['#/help', 'Góp ý cho Hustree'], ['#/contribute', 'Gửi quản trị viên duyệt'], ['#/profile', 'Hồ sơ học tập'], ['#/admin', 'Không tìm thấy trang'], ['#/node/sai', 'Không tìm thấy trang'], ['#/constructor', 'Không tìm thấy trang']];
  for (const [hash, text] of routes) {
    go(hash);
    assert.ok(app.innerHTML.includes(text), hash);
  }
});
