import test from 'node:test';
import assert from 'node:assert/strict';
import {seedContent} from '../supabase/seed/index.js';
import {filterFormulas, formulaList, formulaTopics} from '../public/js/core/vinh-formulas.js';
import {boot, user} from './helpers.js';

const {courses, nodes} = seedContent();

test('dữ liệu công thức đủ 4 môn, có MathML, biến số và điều kiện áp dụng', () => {
  const courseIds = new Set(courses.map(c => c.id));
  const nodeMap = new Map(nodes.map(n => [n.id, n]));

  for (const c of courses) {
    assert.ok(formulaList.some(f => f.courseId === c.id), `Thiếu công thức cho môn ${c.id}`);
  }
  for (const f of formulaList) {
    assert.ok(courseIds.has(f.courseId));
    assert.ok(nodeMap.has(f.nodeId));
    assert.equal(nodeMap.get(f.nodeId).courseId, f.courseId);
    assert.match(f.mathml, /<math display="block">[\s\S]+<\/math>/);
    assert.ok(Array.isArray(f.variables) && f.variables.length >= 2);
    assert.ok(f.conditions && f.topic && f.expression);
  }
});

test('tìm kiếm và phân loại công thức theo môn hoặc chủ đề hoạt động đúng', () => {
  const mlTopics = formulaTopics('ml');
  assert.ok(mlTopics.includes('Đánh giá mô hình'));
  assert.ok(mlTopics.includes('Điều chuẩn mô hình'));

  const byTopic = filterFormulas({courseId: 'ml', topic: 'Điều chuẩn mô hình'});
  assert.equal(byTopic.length, 2);
  assert.ok(byTopic.every(f => f.topic === 'Điều chuẩn mô hình'));

  const byVar = filterFormulas({query: 'nyquist'});
  assert.equal(byVar.length, 1);
  assert.equal(byVar[0].id, 'f-iot-nyquist');

  const byNoAccent = filterFormulas({query: 'do phan giai adc'});
  assert.ok(byNoAccent.some(f => f.id === 'f-iot-adc'));
});

test('giao diện tuyển tập công thức hiển thị ký hiệu toán học MathML và lọc theo môn/chủ đề', async () => {
  const {app, handlers, click} = await boot('#/team-b/formulas', {user});
  assert.match(app.innerHTML, /Tuyển tập công thức theo môn/);
  assert.match(app.innerHTML, /<math display="block">/);
  assert.match(app.innerHTML, /Ý nghĩa biến số/);
  assert.match(app.innerHTML, /Điều kiện áp dụng:/);

  handlers.change({target: {id: 'tb-formula-course', value: 'iot', dataset: {}, matches: () => false}});
  assert.match(app.innerHTML, /Độ phân giải bước lượng tử hóa ADC/);
  assert.doesNotMatch(app.innerHTML, /Precision \(Độ chính xác dương\)/);

  handlers.change({target: {id: 'tb-formula-topic', value: 'Lấy mẫu tín hiệu', dataset: {}, matches: () => false}});
  assert.match(app.innerHTML, /Điều kiện lấy mẫu Nyquist/);
  assert.doesNotMatch(app.innerHTML, /Ước lượng thời lượng pin/);

  click({action: 'tb-formula-reset'});
  assert.match(app.innerHTML, /Precision \(Độ chính xác dương\)/);
});
