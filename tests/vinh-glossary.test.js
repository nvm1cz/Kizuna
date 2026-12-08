import test from 'node:test';
import assert from 'node:assert/strict';
import {seedContent} from '../supabase/seed/index.js';
import {countGlossaryByCourse, filterGlossary, glossaryTerms} from '../public/js/core/vinh-glossary.js';
import {boot, user} from './helpers.js';

const {courses, nodes} = seedContent();

test('dữ liệu từ điển thuật ngữ đủ 4 môn và có đầy đủ định nghĩa, bản dịch, ví dụ', () => {
  const courseIds = new Set(courses.map(c => c.id));
  const nodeMap = new Map(nodes.map(n => [n.id, n]));
  const counts = countGlossaryByCourse(glossaryTerms);

  for (const c of courses) assert.ok((counts[c.id] || 0) >= 5, `Môn ${c.id} cần ít nhất 5 thuật ngữ`);
  assert.equal(counts.all, glossaryTerms.length);

  for (const item of glossaryTerms) {
    assert.ok(courseIds.has(item.courseId));
    assert.ok(nodeMap.has(item.nodeId));
    assert.equal(nodeMap.get(item.nodeId).courseId, item.courseId);
    assert.ok(item.term && item.translation && item.definition && item.example);
  }
});

test('tra cứu thuật ngữ hỗ trợ tiếng Việt không dấu, tiếng Nhật và lọc theo môn', () => {
  const byViNoAccent = filterGlossary({query: 'luong byte'});
  assert.ok(byViNoAccent.some(x => x.id === 'term-byte-stream'));

  const byJapanese = filterGlossary({query: '過学習'});
  assert.ok(byJapanese.some(x => x.id === 'term-overfitting'));

  const onlyIoT = filterGlossary({courseId: 'iot'});
  assert.ok(onlyIoT.length >= 5 && onlyIoT.every(x => x.courseId === 'iot'));

  const combined = filterGlossary({query: 'mqtt', courseId: 'iot'});
  assert.ok(combined.length >= 2 && combined.every(x => x.courseId === 'iot'));

  assert.equal(filterGlossary({query: 'mqtt', courseId: 'web'}).length, 0);
});

test('giao diện từ điển thuật ngữ tra cứu, lọc môn và hiển thị ví dụ', async () => {
  const {app, handlers, click} = await boot('#/team-b/glossary', {user});
  assert.match(app.innerHTML, /Từ điển thuật ngữ chuyên ngành/);
  assert.match(app.innerHTML, /Socket/);
  assert.match(app.innerHTML, /Bản dịch:/);
  assert.match(app.innerHTML, /Ví dụ:/);

  click({action: 'tb-glossary-course', course: 'ml'});
  assert.match(app.innerHTML, /Overfitting/);
  assert.doesNotMatch(app.innerHTML, /MQTT Broker/);

  handlers.input({target: {id: 'tb-glossary-search', value: 'rò rỉ', selectionStart: 5}, isComposing: false});
  assert.match(app.innerHTML, /Data Leakage/);

  click({action: 'tb-glossary-reset'});
  assert.match(app.innerHTML, /MQTT Broker/);
});
