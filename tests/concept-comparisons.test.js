import test from 'node:test';
import assert from 'node:assert/strict';
import {conceptComparisons} from '../public/js/core/concept-comparisons.js';
import {seedContent} from '../supabase/seed/index.js';
import {boot, user} from './helpers.js';

test('bảng so sánh có đủ thông tin hai khái niệm và đều gắn đúng Node', () => {
  const {nodes} = seedContent();
  const byId = new Map(nodes.map(node => [node.id, node]));
  const courses = new Set();
  for (const item of conceptComparisons) {
    assert.ok(item.nodeIds.length);
    for (const id of item.nodeIds) {
      assert.ok(byId.has(id), id);
      courses.add(byId.get(id).courseId);
    }
    assert.equal(item.concepts.length, 2);
    assert.ok(item.concepts.every(concept => ['name', 'characteristics', 'application', 'example'].every(key => concept[key])));
  }
  assert.equal(courses.size, 4);
});

test('liên kết trên Node mở đúng bảng và có thể quay về danh sách chung', async () => {
  const env = await boot('#/node/net-foundation', {user});
  assert.match(env.app.innerHTML, /#\/team-b\/concepts\/net-foundation/);
  env.go('#/team-b/concepts/net-foundation');
  assert.match(env.app.innerHTML, /id="tb-concepts-ip-port"/);
  assert.doesNotMatch(env.app.innerHTML, /id="tb-concepts-precision-recall"/);
  assert.match(env.app.innerHTML, /#\/node\/net-foundation/);
  env.go('#/team-b/concepts');
  assert.match(env.app.innerHTML, /id="tb-concepts-precision-recall"/);
});
