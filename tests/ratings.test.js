import test from 'node:test';
import assert from 'node:assert/strict';
import {boot, user} from './helpers.js';

const ratings = {'net-foundation-r0': {avg: 4.6, count: 12, mine: null}};

test('tài liệu có nhãn kiểm duyệt, điểm của người đã học, chỉ người đã thông suốt mới chấm được', async () => {
  const {app, backend, click, settle} = await boot('#/node/net-foundation', {user, ratings});
  assert.equal((app.innerHTML.match(/Đã kiểm duyệt bởi admin/g) || []).length, 2, 'mỗi tài liệu một nhãn');
  assert.match(app.innerHTML, /<strong>4,6<\/strong>\/5 · 12 người đã học đánh giá/);
  assert.match(app.innerHTML, /Chưa có đánh giá của người đã học/, 'tài liệu chưa ai chấm');
  assert.match(app.innerHTML, /Học xong chủ đề này/);
  assert.doesNotMatch(app.innerHTML, /data-action="rate"/, 'chưa thông suốt thì chưa chấm được');

  click({action: 'rate', id: 'net-foundation-r0', node: 'net-foundation', stars: '5'});
  await settle();
  assert.equal(backend.calls.some(c => c[0] === 'rateResource'), false, 'chặn cả khi gọi trực tiếp');

  click({action: 'set-status', id: 'net-foundation', status: 'clear'});
  await settle();
  assert.equal((app.innerHTML.match(/data-action="rate"/g) || []).length, 10, '5 sao cho mỗi tài liệu');
  click({action: 'rate', id: 'net-foundation-r1', node: 'net-foundation', stars: '4'});
  await settle();
  const saveAt = backend.calls.findIndex(c => c[0] === 'saveProgress'), rateAt = backend.calls.findIndex(c => c[0] === 'rateResource');
  assert.deepEqual(backend.calls[rateAt].slice(1), ['net-foundation-r1', 4]);
  assert.ok(saveAt >= 0 && saveAt < rateAt, 'đẩy "Đã thông suốt" lên máy chủ trước khi chấm');
  assert.match(app.innerHTML, /Bạn đã chấm/);
  assert.match(app.innerHTML, /data-id="net-foundation-r1" data-node="net-foundation" data-stars="4" aria-label="4 sao" aria-pressed="true"/);
});
