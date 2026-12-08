import test from 'node:test';
import assert from 'node:assert/strict';
import {editStudyTask, hoChiMinhTodayKey, makeStudySchedule, todayKey} from '../public/js/core/study-plan.js';
import {readWorkspace} from '../public/js/core/team-b.js';
import {studyPlanPage} from '../public/js/views/study-plan.js';
import {boot, user} from './helpers.js';

const nodes = [
  {id: 'a', stage: 0, deps: [], duration: '15 phút'},
  {id: 'b', stage: 1, deps: ['a'], duration: '15 phút'},
  {id: 'c', stage: 2, deps: ['b'], duration: '25 phút'},
  {id: 'd', stage: 3, deps: ['c'], duration: '5 phút'}
];
const options = {courseId: 'web', examDate: '2028-03-02', deadline: '2028-03-01', dailyMinutes: 20, startDate: '2028-02-29'};

test('ngày cho màn hình hôm nay được xác định theo múi giờ TP. Hồ Chí Minh', () => {
  assert.equal(hoChiMinhTodayKey(new Date('2024-01-01T16:59:59.000Z')), '2024-01-01');
  assert.equal(hoChiMinhTodayKey(new Date('2024-01-01T17:00:00.000Z')), '2024-01-02');
});

test('màn hình hôm nay hiển thị empty state khi chưa có kế hoạch', () => {
  const html = studyPlanPage(null, true, undefined, {date: hoChiMinhTodayKey(), status: 'ready', completion: {}});
  assert.match(html, /今日の学習/);
  assert.match(html, /Hôm nay chưa có nhiệm vụ học tập/);
  assert.match(html, /<strong>0<\/strong>/);
});

test('xếp lịch qua ngày nhuận, giữ giờ rảnh và ngày giới hạn sớm hơn', () => {
  const schedule = makeStudySchedule(options, nodes, {});
  assert.deepEqual(schedule.tasks.map(({nodeId, date}) => [nodeId, date]), [['a', '2028-02-29'], ['b', '2028-03-01']]);
  assert.deepEqual(schedule.unplanned, ['c', 'd']);
  assert.throws(() => makeStudySchedule({...options, deadline: '2028-02-30'}, nodes, {}), /Ngày thi và hạn chót/);
  assert.throws(() => editStudyTask(schedule, {nodeId: 'b', date: '2028-02-29', minutes: 15}, nodes), /đủ thời gian/);
  assert.throws(() => editStudyTask(schedule, {nodeId: 'b', date: '2028-03-02', minutes: 15}, nodes), /khoảng ngày/);
  const updated = editStudyTask(schedule, {nodeId: 'b', date: '2028-02-29', minutes: 5}, nodes);
  assert.equal(updated.tasks[1].date, '2028-02-29');
  assert.equal(schedule.tasks[1].date, '2028-03-01');
  assert.throws(() => editStudyTask(updated, {nodeId: 'a', date: '2028-03-01', minutes: 15}, nodes), /tiên quyết/);
});

test('tạo, sửa và đánh dấu nhiệm vụ qua màn hình, giữ lộ trình cũ và cập nhật thống kê', async () => {
  const env = await boot('#/team-b/roadmap', {user});
  await env.submit('tb-plan', {course: 'web', goal: 'exam', minutes: 30});
  const roadmap = readWorkspace(user.id).plan;
  assert.ok(roadmap.result.planned.length);

  env.go('#/team-b/plan');
  assert.match(env.app.innerHTML, /Kế hoạch học tập/);
  const date = hoChiMinhTodayKey();
  await env.submit('tb-schedule', {course: 'web', examDate: date, deadline: date, dailyMinutes: 60});
  const {schedule, plan} = readWorkspace(user.id);
  assert.deepEqual(plan, roadmap);
  assert.ok(schedule.tasks.length);
  assert.equal(readWorkspace('other-account').schedule, null);

  const [first, locked] = schedule.tasks;
  env.go('#/team-b/plan/today');
  await env.settle();
  assert.match(env.app.innerHTML, /今日の学習/);
  assert.match(env.app.innerHTML, /Tổng nhiệm vụ/);
  assert.match(env.app.innerHTML, /today-task-toggle/);
  assert.doesNotMatch(env.app.innerHTML, /data-form="tb-schedule-edit"/);
  assert.match(env.app.innerHTML, /class="tb-schedule-status">Chưa hoàn thành/);
  assert.ok(env.app.innerHTML.includes(`href="#/node/${first.nodeId}"`));
  env.go('#/team-b/plan');
  await env.settle();
  await env.submit('tb-schedule-edit', {node: first.nodeId, date, minutes: first.minutes - 1});
  env.go('#/team-b/plan/today');
  await env.settle();
  env.click({action: 'today-task-toggle', id: first.nodeId, course: 'web', date});
  await env.settle();
  assert.deepEqual(readWorkspace(user.id).schedule.tasks[0], {...first, minutes: first.minutes - 1, done: true});
  assert.match(env.app.innerHTML, /class="tb-schedule-task is-done"/);
  assert.ok(env.backend.calls.some(([name, course, taskDate, nodeId, done]) =>
    name === 'setTodayStudyDone' && course === 'web' && taskDate === date && nodeId === first.nodeId && done));

  env.go('#/team-b/plan');
  env.go('#/team-b/plan/today');
  await env.settle();
  assert.match(env.app.innerHTML, /class="tb-schedule-status">.*?Đã hoàn thành/);
  const saveTodayStatus = env.backend.setTodayStudyDone;
  env.backend.setTodayStudyDone = async () => { throw Error('offline'); };
  env.click({action: 'today-task-toggle', id: first.nodeId, course: 'web', date});
  await env.settle();
  assert.equal(readWorkspace(user.id).schedule.tasks[0].done, true);
  assert.match(env.app.innerHTML, /class="tb-schedule-task is-done"/);
  env.backend.setTodayStudyDone = saveTodayStatus;
  const loadTodayStatuses = env.backend.todayStudyStatuses;
  env.backend.todayStudyStatuses = async () => { throw Error('offline'); };
  env.go('#/team-b/plan');
  env.go('#/team-b/plan/today');
  await env.settle();
  assert.match(env.app.innerHTML, /role="alert"/);
  assert.match(env.app.innerHTML, /today-task-toggle[^>]* disabled/);
  env.backend.todayStudyStatuses = loadTodayStatuses;
  env.go('#/team-b/plan');
  env.go('#/team-b/plan/today');
  await env.settle();

  env.go(`#/node/${first.nodeId}`);
  assert.ok(env.app.innerHTML.includes(`href="#/team-b/plan/node/${first.nodeId}"`));
  env.go(`#/team-b/plan/node/${first.nodeId}`);
  assert.match(env.app.innerHTML, /Xem cả kế hoạch/);
  assert.equal((env.app.innerHTML.match(/data-action="tb-schedule-toggle"/g) || []).length, 1);
  env.go(`#/node/${locked.nodeId}`);
  assert.match(env.app.innerHTML, /class="locked-page"/);
  assert.ok(env.app.innerHTML.includes(`href="#/team-b/plan/node/${locked.nodeId}"`));

  env.go('#/team-b/analytics');
  assert.match(env.app.innerHTML, new RegExp(`1/${schedule.tasks.length} nhiệm vụ đã hoàn thành`));
});
