import test from 'node:test';
import assert from 'node:assert/strict';
import {safeUrl} from '../public/js/views/helpers.js';
import {SPECS} from '../public/js/views/admin/specs.js';

test('safeUrl nhận liên kết web và trang trong Hustree, chặn phần còn lại', () => {
  for (const ok of ['https://hust.edu.vn', 'http://a.b/c', '/de-mau.html?ma=IT3011&ky=mid&nam=20241&de=101', '/'])
    assert.equal(safeUrl(ok), ok, ok);
  for (const bad of ['//evil.com', '/\\evil.com', 'javascript:alert(1)', 'JAVASCRIPT:alert(1)', 'data:text/html,x', 'de-mau.html', ' https://a.b', '', null, undefined])
    assert.equal(safeUrl(bad), '#', String(bad));
});

test('sửa đề trong Quản trị: nhận đề minh họa /de-mau.html, chặn liên kết lạ', () => {
  const field = SPECS.exam.fields('network').find(f => f.key === 'papers').item.find(f => f.key === 'url');
  assert.equal(field.type, 'text', 'ô chữ để trình duyệt không chặn liên kết bắt đầu bằng /');
  const papers = url => ({papers: [{title: 'Đề 1', detail: '', url}], note: '', practice: {questions: []}});
  for (const ok of ['/de-mau.html?ma=IT3011', 'https://drive.google.com/x', '']) assert.doesNotThrow(() => SPECS.exam.check(papers(ok)), ok);
  for (const bad of ['javascript:alert(1)', '//evil.com', 'ftp://x']) assert.throws(() => SPECS.exam.check(papers(bad)), /Đề 1/, bad);
});
