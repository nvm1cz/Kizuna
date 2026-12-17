import test from 'node:test';
import assert from 'node:assert/strict';
import {boot, user} from './helpers.js';

const q = (id, title, nodeId, courseId) => ({id, title, body: '', nodeId, courseId, alias: 'Mèo Tò Mò', createdAt: new Date().toISOString(), empathyCount: 0});
const questions = [
  q('q1', 'Vì sao recv trả về ít byte?', 'net-tcp', 'network'),
  q('q2', 'Cảm biến đọc sai khi nối dây dài', null, 'iot'),
  q('q3', 'Câu hỏi chung không gắn môn', null, '')
];

test('Hỏi đáp lọc theo trường rồi theo môn, mặc định là trường của mình', async () => {
  const {app, handlers} = await boot('#/community', {user, questions});
  const change = (id, value) => handlers.change({target: {id, value, dataset: {}}});
  const shown = () => [...app.innerHTML.matchAll(/id="q-(q\d)"/g)].map(m => m[1]);

  // Không còn dãy nút của mọi môn; có hai ô chọn.
  assert.doesNotMatch(app.innerHTML, /data-action="qa-filter"/);
  assert.match(app.innerHTML, /<select id="qa-school">/);
  // Sinh viên IT1 thấy sẵn Trường CNTT&TT, ô môn chỉ có môn của trường này và đếm số câu hỏi.
  assert.match(app.innerHTML, /<option value="soict" selected>/);
  assert.match(app.innerHTML, /<option value="network" >Lập trình mạng · 1 câu hỏi<\/option>/);
  assert.deepEqual(shown(), ['q1', 'q2']);

  // Trường Điện - Điện tử chỉ có môn IoT (ngành ET-E9).
  change('qa-school', 'seee');
  assert.doesNotMatch(app.innerHTML, /<option value="network"/);
  assert.deepEqual(shown(), ['q2']);

  change('qa-school', 'soict');
  change('qa-course', 'network');
  assert.deepEqual(shown(), ['q1']);
  // Đổi trường thì bỏ chọn môn.
  change('qa-school', 'seee');
  assert.deepEqual(shown(), ['q2']);

  // Tất cả trường, khoa: thấy cả câu không gắn môn.
  change('qa-school', '');
  assert.doesNotMatch(app.innerHTML.split('qa-course')[0], /<option value="\w+" selected>/, 'ô trường đứng ở Tất cả trường, khoa');
  assert.deepEqual(shown(), ['q1', 'q2', 'q3']);
});
