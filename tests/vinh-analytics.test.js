import test from 'node:test';
import assert from 'node:assert/strict';
import {seedContent} from '../supabase/seed/index.js';
import {
  addStudyLog,
  clearSampleLogs,
  computeAnalytics,
  readStudyLogs,
  removeStudyLog,
  seedSampleLogs,
  toDayKey
} from '../public/js/core/vinh-analytics.js';
import {boot, user} from './helpers.js';

const {courses, nodes} = seedContent();

function memoryStorage() {
  const m = new Map();
  return {getItem: k => m.get(k) ?? null, setItem: (k, v) => m.set(k, v), removeItem: k => m.delete(k)};
}

test('lưu trữ nhật ký học tập tách riêng theo tài khoản và kiểm tra đầu vào hợp lệ', () => {
  const storage = memoryStorage();
  addStudyLog('alice', {courseId: 'ml', date: '2026-12-08', minutes: 50, reviews: 4, note: 'Ôn hồi quy'}, storage);
  assert.equal(readStudyLogs('alice', storage).length, 1);
  assert.equal(readStudyLogs('bob', storage).length, 0);

  assert.throws(() => addStudyLog('alice', {courseId: 'ml', date: '2026-12-08', minutes: 2, reviews: 0}, storage));
  assert.throws(() => addStudyLog('alice', {courseId: '', date: '2026-12-08', minutes: 30, reviews: 1}, storage));

  const id = readStudyLogs('alice', storage)[0].id;
  removeStudyLog('alice', id, storage);
  assert.equal(readStudyLogs('alice', storage).length, 0);

  seedSampleLogs('alice', courses, new Date(2026, 11, 8), storage);
  assert.ok(readStudyLogs('alice', storage).length >= 10);
  clearSampleLogs('alice', storage);
  assert.equal(readStudyLogs('alice', storage).length, 0);
});

test('tổng hợp thời gian học, ôn tập, lỗi sai theo ngày/tuần và tính tỷ lệ hoàn thành kế hoạch', () => {
  const today = new Date(2026, 11, 8); // 2026-12-08
  const logs = [
    {id: '1', date: toDayKey(today), courseId: 'ml', minutes: 60, reviews: 4},
    {id: '2', date: '2026-12-06', courseId: 'network', minutes: 30, reviews: 2},
    {id: '3', date: '2026-11-28', courseId: 'web', minutes: 45, reviews: 3}
  ];
  const mistakes = [
    {id: 'm1', nodeId: 'ml-regression', updatedAt: '2026-12-08T10:00:00'},
    {id: 'm2', nodeId: 'net-tcp', updatedAt: '2026-12-06T12:00:00'}
  ];
  const plan = {
    courseId: 'ml',
    minutes: 60,
    result: {planned: [{id: 'ml-basics'}, {id: 'ml-data'}, {id: 'ml-regression'}, {id: 'ml-trees'}]}
  };
  const progress = {'ml-basics': 'clear', 'ml-data': 'clear', 'ml-regression': 'stuck'};
  const answers = {'ml-basics': [0, 1]};

  const daily = computeAnalytics({logs, mistakes, progress, answers, plan, courses, nodes, period: 'day', today});
  assert.equal(daily.buckets.length, 7);
  assert.equal(daily.totals.periodMinutes, 90);
  assert.equal(daily.totals.minutes, 135);
  assert.equal(daily.totals.reviews, 11); // 4+2+3 logged + 2 flash-check
  assert.equal(daily.totals.mistakes, 2);
  assert.equal(daily.plan.hasPersonalPlan, true);
  assert.equal(daily.plan.done, 2);
  assert.equal(daily.plan.total, 4);
  assert.equal(daily.plan.rate, 50);
  assert.equal(daily.stuckNodes.length, 1);

  const weekly = computeAnalytics({logs, mistakes, progress, answers, plan, courses, nodes, period: 'week', today});
  assert.equal(weekly.buckets.length, 4);
  assert.equal(weekly.totals.periodMinutes, 135);
});

test('giao diện phân tích học tập vẽ biểu đồ SVG theo ngày/tuần và cho ghi nhận phiên học', async () => {
  const {app, click, submit} = await boot('#/team-b/analytics', {
    user,
    remote: {progress: {'net-foundation': 'clear', 'ml-basics': 'stuck'}, answers: {'net-foundation': [0]}, guideChecks: {}}
  });

  assert.match(app.innerHTML, /Phân tích học tập/);
  assert.match(app.innerHTML, /Tỷ lệ hoàn thành kế hoạch học tập/);
  assert.match(app.innerHTML, /Biểu đồ thời gian học \(7 ngày gần nhất\)/);
  assert.match(app.innerHTML, /<svg class="tb-chart-svg"/);
  assert.match(app.innerHTML, /Học có giám sát &amp; không giám sát/); // Node đang Cần gỡ rối

  // Chuyển sang thống kê theo tuần
  click({action: 'tb-analytics-period', period: 'week'});
  assert.match(app.innerHTML, /Biểu đồ thời gian học \(4 tuần gần nhất\)/);

  // Nạp dữ liệu mẫu 14 ngày
  click({action: 'tb-analytics-seed'});
  assert.match(app.innerHTML, /Đang hiển thị kèm dữ liệu mẫu 14 ngày/);

  // Ghi nhận thêm một phiên học thật
  await submit('tb-study-log', {course: 'ml', date: toDayKey(), minutes: '55', reviews: '4', note: 'Ôn công thức Ridge'}, {form: 'tb-study-log'});
  assert.match(app.innerHTML, /Ôn công thức Ridge/);
});
