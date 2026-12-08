import test from 'node:test';
import assert from 'node:assert/strict';
import {seedContent} from '../supabase/seed/index.js';
import {
  COMPARE_CRITERIA,
  MAX_COMPARE,
  MIN_COMPARE,
  comparableNodes,
  compareCatalog,
  materialsForNode,
  pickCompareItems,
  toggleSelection
} from '../public/js/core/vinh-compare.js';
import {boot, user} from './helpers.js';

const {nodes} = seedContent();

test('danh mục tài liệu so sánh trỏ đúng Node tồn tại và đủ các trường bắt buộc', () => {
  const byId = new Map(nodes.map(n => [n.id, n]));
  for (const [nodeId, list] of Object.entries(compareCatalog)) {
    assert.ok(byId.has(nodeId), `Node không tồn tại: ${nodeId}`);
    assert.ok(list.length >= MIN_COMPARE, `Node ${nodeId} cần ít nhất 2 tài liệu`);
    for (const item of list) {
      for (const [key] of COMPARE_CRITERIA) assert.ok(item[key], `Thiếu tiêu chí ${key} ở ${item.id}`);
      assert.ok(Array.isArray(item.pros) && item.pros.length >= 2, `Thiếu ưu điểm ở ${item.id}`);
      assert.ok(item.audience, `Thiếu đối tượng phù hợp ở ${item.id}`);
    }
  }
});

test('gộp tài liệu thật của Node không bị trùng và suy luận tiêu chí cho tài liệu đóng góp mới', () => {
  const netTcp = nodes.find(n => n.id === 'net-tcp');
  const merged = materialsForNode(netTcp);
  assert.equal(merged.length, 3);
  assert.equal(merged.filter(m => m.url === 'https://beej.us/guide/bgnet/').length, 1);

  const customNode = {
    id: 'custom-node',
    courseId: 'web',
    title: 'Node mới',
    resources: [
      {title: 'Slide tổng hợp của sinh viên', filePath: 'u1/a.pdf', by: 'Minh'},
      {title: 'MDN Guide', url: 'https://developer.mozilla.org/en-US/docs/Web'}
    ]
  };
  const customList = materialsForNode(customNode);
  assert.equal(customList.length, 2);
  assert.match(customList[0].pros.join(' '), /Minh/);
  assert.equal(customList[1].level, 'Cơ bản');
});

test('chọn 2–3 tài liệu cùng chủ đề, chặn chọn vượt quá 3 tài liệu', () => {
  const materials = materialsForNode(nodes.find(n => n.id === 'ml-regression'));
  assert.equal(materials.length, 3);

  let sel = toggleSelection([], materials[0].id);
  assert.deepEqual(sel, {ids: [materials[0].id], limited: false});
  assert.equal(pickCompareItems(materials, sel.ids).ready, false);

  sel = toggleSelection(sel.ids, materials[1].id);
  assert.equal(pickCompareItems(materials, sel.ids).ready, true);

  sel = toggleSelection(sel.ids, materials[2].id);
  assert.equal(sel.ids.length, MAX_COMPARE);
  assert.equal(pickCompareItems(materials, sel.ids).ready, true);

  // Thử chọn thêm tài liệu thứ 4 -> bị chặn
  const over = toggleSelection(sel.ids, 'extra-4');
  assert.equal(over.limited, true);
  assert.equal(over.ids.length, MAX_COMPARE);

  // Bỏ chọn 1 tài liệu -> còn 2 tài liệu vẫn hợp lệ
  const removed = toggleSelection(sel.ids, materials[0].id);
  assert.equal(removed.limited, false);
  assert.equal(removed.ids.length, 2);
  assert.equal(pickCompareItems(materials, removed.ids).ready, true);

  // Mọi chủ đề trả về bởi comparableNodes đều có >= 2 tài liệu
  const pool = comparableNodes(nodes);
  assert.ok(pool.length >= 10);
  assert.ok(pool.every(n => materialsForNode(n).length >= MIN_COMPARE));
});

test('giao diện so sánh tài liệu hiển thị bảng tiêu chí, ưu điểm, đối tượng phù hợp và đổi chủ đề', async () => {
  const {app, handlers, click} = await boot('#/team-b/compare/net-tcp', {user});
  assert.match(app.innerHTML, /So sánh tài liệu cùng chủ đề/);
  assert.match(app.innerHTML, /Bảng so sánh theo tiêu chí chuẩn/);
  assert.match(app.innerHTML, /Ưu điểm &amp; đối tượng phù hợp/);
  assert.match(app.innerHTML, /Beej — Guide to Network Programming/);
  assert.match(app.innerHTML, /Python docs — socket/);
  assert.match(app.innerHTML, /Đối tượng phù hợp/);

  // Chọn thêm tài liệu thứ 3
  click({action: 'tb-compare-toggle', id: 'cmp-net-tcp-man'});
  assert.match(app.innerHTML, /Linux man-pages — tcp\(7\)/);
  assert.match(app.innerHTML, /Đã chọn <strong>3\/3<\/strong>/);

  // Bỏ chọn hết -> hiện nhắc chọn tối thiểu 2 tài liệu
  click({action: 'tb-compare-clear'});
  assert.match(app.innerHTML, /Hãy chọn từ 2 đến 3 tài liệu/);

  // Chọn mặc định lại -> hiện lại bảng so sánh
  click({action: 'tb-compare-reset'});
  assert.match(app.innerHTML, /Bảng so sánh theo tiêu chí chuẩn/);

  // Đổi sang chủ đề môn Học máy
  handlers.change({target: {id: 'tb-compare-node', value: 'ml-evaluation', dataset: {}, matches: () => false}});
  assert.match(app.innerHTML, /scikit-learn — Model evaluation/);
  assert.match(app.innerHTML, /Google MLCC — Classification: Precision &amp; Recall/);
});
