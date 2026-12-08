import test from 'node:test';
import assert from 'node:assert/strict';
import {matchingMaterials} from '../public/js/core/materials.js';
import {seedContent} from '../supabase/seed/index.js';
import {boot, user} from './helpers.js';

test('lọc kết hợp độ khó, ngôn ngữ, thời lượng tối đa và mục đích', () => {
  const {nodes} = seedContent();
  const items = matchingMaterials(nodes, {
    course: 'network', nodeId: 'net-foundation', level: 'Cơ bản', language: 'Tiếng Anh', maxMinutes: '20', purpose: 'foundation'
  });
  assert.deepEqual(items.map(({material}) => material.id), ['cmp-net-found-mdn']);
  assert.equal(matchingMaterials(nodes, {nodeId: 'net-foundation', maxMinutes: '120'}).some(({material}) => material.id === 'cmp-net-found-rfc'), false);
  assert.ok(matchingMaterials(nodes, {purpose: 'review'}).some(({material}) => material.id === 'cmp-ml-reg-isl'));

  const uploads = [{id: 'uploaded', courseId: 'web', resources: [{title: 'Bài nộp', filePath: 'x/slides.pdf'}]}];
  const [{material}] = matchingMaterials(uploads, {language: 'Chưa xác định', maxMinutes: '30'});
  assert.equal(material.filePath, 'x/slides.pdf');
  assert.equal(material.estimated, true);
});

test('mở trình lọc từ Node, áp dụng điều kiện và xóa bộ lọc', async () => {
  const env = await boot('#/node/net-foundation', {user});
  assert.match(env.app.innerHTML, /#\/team-b\/materials\/net-foundation/);
  assert.match(env.app.innerHTML, /Tiếng Anh/);
  env.go('#/team-b/materials/net-foundation');
  assert.match(env.app.innerHTML, /Beej — Guide to Network Programming/);
  await env.submit('tb-material-filters', {level: 'Cơ bản', maxMinutes: '20'});
  assert.doesNotMatch(env.app.innerHTML, /Beej — Guide to Network Programming/);
  assert.match(env.app.innerHTML, /MDN — Tổng quan về mạng/);
  env.click({action: 'tb-material-reset'});
  assert.match(env.app.innerHTML, /Beej — Guide to Network Programming/);
});
