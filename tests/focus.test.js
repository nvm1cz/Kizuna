import test from 'node:test';
import assert from 'node:assert/strict';
import {finishFocusSession, focusKey, pauseFocusSession, readFocusSession, remainingFocusMs, resumeFocusSession, startFocusSession} from '../public/js/core/focus.js';
import {computeAnalytics, readStudyLogs, toDayKey} from '../public/js/core/vinh-analytics.js';
import {boot, user} from './helpers.js';

test('khôi phục phiên học, giữ thời lượng khi tạm dừng và lưu kết quả đúng một lần khi thử lại', () => {
  const data = new Map();
  let failWrite = true, failClear = true;
  const storage = {
    getItem: key => data.get(key),
    setItem(key, value) {
      if (key !== focusKey('owner') && failWrite) throw new Error('Không lưu được');
      data.set(key, value);
    },
    removeItem(key) {
      if (failClear) throw new Error('Không xóa được');
      data.delete(key);
    }
  };
  const now = new Date(2026, 11, 8, 23, 30).getTime();
  const entry = startFocusSession('owner', {courseId: 'web', goal: 'Ôn async', minutes: 5}, now, storage);
  assert.equal(readFocusSession('other', storage), null);
  assert.equal(remainingFocusMs(readFocusSession('owner', storage), now + 60_000), 240_000);
  assert.throws(() => pauseFocusSession('owner', 'focus-stale', now + 60_000, storage), /đã thay đổi/);
  pauseFocusSession('owner', entry.id, now + 60_000, storage);
  assert.equal(remainingFocusMs(readFocusSession('owner', storage), now + 120_000), 240_000);
  const resumed = resumeFocusSession('owner', entry.id, now + 120_000, storage);
  assert.equal(finishFocusSession('owner', resumed.endsAt - 1, storage), false);
  const afterMidnight = now + 60 * 60_000;
  assert.throws(() => finishFocusSession('owner', afterMidnight, storage), /Không lưu được/);
  assert.ok(readFocusSession('owner', storage));
  failWrite = false;
  assert.throws(() => finishFocusSession('owner', afterMidnight, storage), /Không xóa được/);
  failClear = false;
  assert.equal(finishFocusSession('owner', afterMidnight, storage), true);
  assert.equal(readFocusSession('owner', storage), null);
  const logs = readStudyLogs('owner', storage);
  assert.deepEqual(logs.map(log => [log.id, log.date, log.minutes, log.note]), [[entry.id, '2026-12-08', 5, 'Ôn async']]);
  assert.equal(computeAnalytics({logs, today: new Date(now)}).buckets.at(-1).minutes, 5);
  assert.equal(toDayKey('2026-02-29'), '');
});

test('giao diện đồng hồ báo hết giờ một lần, kể cả khi lưu lại hoặc hoàn thành ở tab khác', async () => {
  const message = {};
  const alert = {
    open: false, count: 0,
    showModal() { this.open = true; this.count++; },
    close() { this.open = false; }
  };
  const env = await boot('#/team-b/focus', {user, elements: {'tb-focus-alert': alert, 'tb-focus-alert-message': message}});
  assert.match(env.app.innerHTML, /Học tập trung/);
  await env.submit('tb-focus-start', {course: 'web', goal: 'Ôn <async>', minutes: 5});
  const session = readFocusSession(user.id);
  assert.match(env.app.innerHTML, /Ôn &lt;async&gt;/);
  assert.match(env.app.innerHTML, /id="tb-focus-clock"/);
  env.click({action: 'tb-focus-pause', id: session.id});
  assert.equal(readFocusSession(user.id).endsAt, null);
  assert.match(env.app.innerHTML, /Đang tạm dừng/);
  env.click({action: 'tb-focus-resume', id: session.id});
  assert.ok(readFocusSession(user.id).endsAt);

  env.store.set(focusKey(user.id), JSON.stringify({...session, endsAt: Date.now() - 1}));
  env.go('#/team-b/analytics');
  await env.settle();
  assert.equal(readFocusSession(user.id), null);
  assert.equal(readStudyLogs(user.id).length, 1);
  assert.match(env.app.innerHTML, /Ôn &lt;async&gt;/);
  assert.equal(alert.open, true);
  assert.equal(alert.count, 1);
  assert.match(message.textContent, /đã được lưu vào nhật ký/);
  env.go('#/team-b/focus');
  assert.match(env.app.innerHTML, /Ôn &lt;async&gt;/);
  assert.match(env.app.innerHTML, /Bắt đầu phiên học/);
  assert.equal(alert.open, true);
  alert.close();

  await env.submit('tb-focus-start', {course: 'web', goal: 'Ôn bài', minutes: 5});
  const pending = {...readFocusSession(user.id), endsAt: Date.now() - 1};
  env.store.set(focusKey(user.id), JSON.stringify(pending));
  const setItem = localStorage.setItem;
  try {
    localStorage.setItem = () => { throw new Error('Không lưu được'); };
    env.go('#/team-b/focus');
    await env.settle();
    assert.equal(alert.count, 2);
    assert.match(message.textContent, /thử lưu lại/);
    assert.equal(readFocusSession(user.id).id, pending.id);
  } finally {
    localStorage.setItem = setItem;
  }
  alert.close();
  env.click({action: 'tb-focus-save'});
  assert.equal(alert.count, 2);
  assert.equal(readStudyLogs(user.id).length, 2);

  await env.submit('tb-focus-start', {course: 'web', goal: 'Ôn ở tab khác', minutes: 5});
  const expired = {...readFocusSession(user.id), endsAt: Date.now() - 1};
  const key = focusKey(user.id), oldValue = JSON.stringify(expired);
  env.store.set(key, oldValue);
  assert.equal(finishFocusSession(user.id), true);
  const receive = () => env.handlers['window:storage']({key, oldValue, newValue: null});
  receive();
  assert.equal(alert.open, true);
  assert.equal(alert.count, 3);
  alert.close();
  receive();
  assert.equal(alert.count, 3);
});
