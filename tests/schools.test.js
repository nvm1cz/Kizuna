import test from 'node:test';
import assert from 'node:assert/strict';
import {moreCourses} from '../supabase/seed/more/index.js';
import {majors} from '../supabase/seed/programs.js';
import {boot, user} from './helpers.js';

test('môn của các trường: đủ 10 trường, khoa, mỗi môn có đủ nội dung', () => {
  const school = Object.fromEntries(majors.map(m => [m.id, m.schoolId]));
  const covered = new Set(moreCourses.flatMap(c => c.majors.map(m => school[m])));
  assert.equal(covered.size, 10);
  for (const c of moreCourses) {
    assert.ok(c.nodes.length >= 5, c.code);
    for (const [slug, , title, deps, summary, pitfall, ask, answer, resTitle, url] of c.nodes) {
      assert.ok([title, summary, pitfall, ask, answer, resTitle].every(s => s.trim()), `${c.id}-${slug}`);
      assert.match(url, /^https:\/\//);
      for (const d of deps) assert.ok(c.nodes.some(n => n[0] === d), `${c.id}-${slug} học trước ${d}`);
    }
  }
});

test('ô lọc Trường → Ngành → Năm: chọn lần lượt, hiện tóm tắt, xem được môn của trường khác', async () => {
  const {app, handlers, click} = await boot('#/home', {user});
  const pick = (id, value) => handlers.change({target: {id, value, dataset: {}}});
  const summary = () => app.innerHTML.match(/class="course-filter"[^>]*><summary[^>]*>[\s\S]*?<span>([^<]*)<\/span>/)[1];
  assert.equal(summary(), 'Trường Công nghệ Thông tin và Truyền thông • CNTT: Khoa học Máy tính • Năm 4', 'mặc định theo hồ sơ');

  pick('cf-school', 'seee');
  assert.equal(summary(), 'Trường Điện - Điện tử', 'đổi trường thì bỏ ngành và năm');
  assert.match(app.innerHTML, /id="cf-major" >/, 'chọn trường xong mới chọn được ngành');
  assert.match(app.innerHTML, /id="cf-year" disabled/, 'chưa chọn ngành thì chưa chọn được năm');
  assert.match(app.innerHTML, /Internet of Things/);
  assert.doesNotMatch(app.innerHTML, /Lập trình mạng/, 'môn chỉ của CNTT bị ẩn');

  pick('cf-major', 'ET-E9');
  assert.equal(summary(), 'Trường Điện - Điện tử • Hệ thống nhúng thông minh và IoT');
  assert.match(app.innerHTML, /<option value="3"\s*>Năm 3<\/option>/, 'chỉ liệt kê các năm có môn');
  pick('cf-year', '3');
  assert.equal(summary(), 'Trường Điện - Điện tử • Hệ thống nhúng thông minh và IoT • Năm 3');
  assert.match(app.innerHTML, /Internet of Things/);

  pick('cf-school', 'fed');
  assert.match(app.innerHTML, /Không tìm thấy môn phù hợp/);
  click({action: 'filter-all'});
  assert.equal(summary(), 'Tất cả môn học');
  assert.match(app.innerHTML, /Lập trình mạng/);
  assert.doesNotMatch(app.innerHTML, /course-filter" open/, 'xem tất cả thì đóng ô lọc');

  click({action: 'filter-mine'});
  assert.match(summary(), /Năm 4$/, 'về lại ngành của mình');
});
