import test from 'node:test';
import assert from 'node:assert/strict';
import {seedContent} from '../supabase/seed/index.js';
import {
  crossSearch,
  countByType,
  normalizeText,
  searchGlossary,
  searchFormulas
} from '../public/js/core/vinh-search.js';
import {boot, user} from './helpers.js';

const {courses, nodes} = seedContent();

test('dữ liệu thuật ngữ và công thức mẫu đều trỏ đúng môn và Node tồn tại', () => {
  const courseIds = new Set(courses.map(c => c.id));
  const nodeMap = new Map(nodes.map(n => [n.id, n]));
  for (const item of [...searchGlossary, ...searchFormulas]) {
    assert.ok(courseIds.has(item.courseId), `sai môn: ${item.id}`);
    assert.ok(nodeMap.has(item.nodeId), `sai node: ${item.id}`);
    assert.equal(nodeMap.get(item.nodeId).courseId, item.courseId, `lệch môn-node: ${item.id}`);
  }
});

test('tìm kiếm xuyên môn hỗ trợ khái niệm, công thức, thuật ngữ, tài liệu và bỏ dấu tiếng Việt', () => {
  assert.equal(normalizeText('Hồi quy & Độ phân giải'), 'hoi quy & do phan giai');

  // Tìm khái niệm / nội dung Node không dấu
  const nodeHits = crossSearch({query: 'hoi quy', courses, nodes});
  assert.ok(nodeHits.some(r => r.type === 'node' && r.nodeId === 'ml-regression' && r.courseName === 'Học máy'));

  // Tìm công thức
  const formulaHits = crossSearch({query: 'TP / (TP + FN)', courses, nodes});
  assert.ok(formulaHits.some(r => r.type === 'formula' && r.id === 'formula:f-ml-recall' && r.courseName === 'Học máy' && r.href === 'node/ml-evaluation'));

  // Tìm thuật ngữ
  const termHits = crossSearch({query: 'overfitting', courses, nodes});
  assert.ok(termHits.some(r => r.type === 'term' && r.id === 'term:term-overfitting' && r.courseName === 'Học máy'));

  // Tìm tài liệu
  const resourceHits = crossSearch({query: 'Beej', courses, nodes});
  assert.ok(resourceHits.some(r => r.type === 'resource' && r.courseName === 'Lập trình mạng' && r.href.startsWith('node/net-')));

  // Kết quả xuyên nhiều môn cho cùng một từ khóa
  const crossHits = crossSearch({query: 'HTTP', courses, nodes});
  const matchedCourses = new Set(crossHits.map(r => r.courseId));
  assert.ok(matchedCourses.has('network') && matchedCourses.has('web'), 'phải tìm thấy HTTP ở cả Lập trình mạng và Công nghệ web');
});

test('bộ lọc theo loại, theo môn và đếm số lượng hoạt động chính xác', () => {
  const all = crossSearch({query: 'TCP', courses, nodes});
  const counts = countByType(all);
  assert.equal(counts.all, all.length);
  assert.equal(counts.node + counts.term + counts.formula + counts.resource, all.length);

  const onlyFormulas = crossSearch({query: 'TCP', type: 'formula', courses, nodes});
  assert.ok(onlyFormulas.length > 0 && onlyFormulas.every(r => r.type === 'formula'));

  const onlyWeb = crossSearch({query: 'HTTP', courseId: 'web', courses, nodes});
  assert.ok(onlyWeb.length > 0 && onlyWeb.every(r => r.courseId === 'web'));

  assert.deepEqual(crossSearch({query: '   ', courses, nodes}), []);
});

test('giao diện tìm kiếm xuyên môn hiển thị tên môn, link chuyển trang và chống XSS', async () => {
  const {app, handlers, click} = await boot('#/team-b/search', {user});
  assert.match(app.innerHTML, /Tìm kiếm xuyên môn/);
  assert.match(app.innerHTML, /Nhập từ khóa để tìm kiếm xuyên môn/);

  // Bấm từ khóa gợi ý nhanh
  click({action: 'tb-search-preset', term: 'Precision'});
  assert.match(app.innerHTML, /IT3190 · Học máy/);
  assert.match(app.innerHTML, /href="#\/node\/ml-evaluation"/);
  assert.match(app.innerHTML, /TP \/ \(TP \+ FP\)/);

  // Lọc sang riêng loại Công thức
  click({action: 'tb-search-type', type: 'formula'});
  assert.match(app.innerHTML, /<mark>Precision<\/mark> \(Độ chính xác dương\)/);

  // Kiểm tra lọc theo môn học (chuyển sang Lập trình mạng -> không có Precision)
  handlers.change({target: {id: 'tb-search-course', value: 'network', dataset: {}, matches: () => false}});
  assert.match(app.innerHTML, /Không tìm thấy kết quả/);

  // Đặt lại bộ lọc
  click({action: 'tb-search-reset'});
  assert.match(app.innerHTML, /Nhập từ khóa để tìm kiếm xuyên môn/);

  // Kiểm tra input có thẻ HTML không gây XSS
  handlers.input({target: {id: 'tb-cross-search', value: '<img src=x onerror=1>', selectionStart: 5}, isComposing: false});
  assert.doesNotMatch(app.innerHTML, /<img src=x/);
  assert.match(app.innerHTML, /&lt;img src=x onerror=1&gt;/);
});
