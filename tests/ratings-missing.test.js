import test from 'node:test';
import assert from 'node:assert/strict';
import {boot, user} from './helpers.js';

// File riêng vì app chỉ khởi động một lần trong mỗi file test.
test('máy chủ chưa có phần đánh giá: vẫn hiện nhãn kiểm duyệt, ẩn phần chấm sao', async () => {
  const {app} = await boot('#/node/net-foundation', {user});
  assert.match(app.innerHTML, /Đã kiểm duyệt bởi admin/);
  assert.doesNotMatch(app.innerHTML, /người đã học|data-action="rate"|Học xong chủ đề này/);
});
