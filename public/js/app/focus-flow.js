import {getCourse} from '../core/catalog.js';
import {discardFocusSession, finishFocusSession, focusKey, pauseFocusSession, readFocusSession, remainingFocusMs, resumeFocusSession, startFocusSession} from '../core/focus.js';
import {state} from '../core/store.js';
import {readStudyLogs} from '../core/vinh-analytics.js';
import {formatFocusTime} from '../views/focus.js';
import {notify, render} from './render.js';

const uid = () => state.phase === 'in' ? state.user?.id : null;
const onPage = tab => state.route === 'team-b' && state.segments[1] === tab;
let timer;
let lastAlert;

function showFocusAlert(owner, id, saved) {
  const dialog = document.getElementById('tb-focus-alert');
  const message = document.getElementById('tb-focus-alert-message');
  if (!dialog || !message) return false;
  const shown = lastAlert?.owner === owner && lastAlert.id === id;
  if (shown && !dialog.open) return false;
  message.textContent = saved
    ? 'Phiên học tập trung đã được lưu vào nhật ký.'
    : 'Phiên học đã kết thúc. Hãy mở Học tập trung để thử lưu lại.';
  if (!dialog.open) dialog.showModal();
  lastAlert = {owner, id};
  return !shown;
}

function drawClock(session, ms) {
  const clock = document.getElementById('tb-focus-clock');
  const progress = document.getElementById('tb-focus-progress');
  if (!clock || !progress) return;
  clock.textContent = formatFocusTime(ms);
  progress.value = session.minutes * 60 - Math.ceil(ms / 1000);
}

function showSaveError() {
  const status = document.getElementById('tb-focus-status');
  const retry = document.getElementById('tb-focus-retry');
  const controls = document.getElementById('tb-focus-controls');
  if (status) status.textContent = 'Đã hết giờ. Hãy thử lưu lại phiên học.';
  if (retry) retry.hidden = false;
  if (controls) controls.hidden = true;
}

function saveFinished(owner = uid(), session = readFocusSession(owner)) {
  if (!session || !finishFocusSession(owner)) return false;
  if (onPage('focus') || onPage('analytics')) render();
  if (!showFocusAlert(owner, session.id, true)) notify('Đã lưu phiên học tập trung.');
  return true;
}

function tick(owner) {
  if (uid() !== owner) return;
  const session = readFocusSession(owner);
  if (!session || session.endsAt === null) return;
  const ms = remainingFocusMs(session);
  drawClock(session, ms);
  if (ms > 0) return syncFocusTimer();
  try {
    if (!saveFinished(owner, session)) syncFocusTimer();
  } catch (error) {
    showSaveError();
    showFocusAlert(owner, session.id, false);
    notify(error.message, true);
  }
}

export function syncFocusTimer() {
  clearTimeout(timer);
  const owner = uid();
  if (lastAlert && lastAlert.owner !== owner) {
    const dialog = document.getElementById('tb-focus-alert');
    if (dialog?.open) dialog.close();
    lastAlert = null;
  }
  const session = readFocusSession(owner);
  if (!session || session.endsAt === null) return;
  const ms = remainingFocusMs(session);
  const wait = onPage('focus') && ms > 0 ? ms % 1000 || 1000 : ms;
  timer = setTimeout(() => tick(owner), wait);
  timer?.unref?.();
}

export function focusStorageChanged(event) {
  const owner = uid();
  if (!owner || (event.key !== null && event.key !== focusKey(owner))) return;
  if (onPage('focus') || onPage('analytics')) render();
  else syncFocusTimer();
  if (event.key === null || event.newValue !== null || !event.oldValue) return;
  let oldSession;
  try { oldSession = JSON.parse(event.oldValue); } catch { return; }
  if (typeof oldSession?.endsAt === 'number' && oldSession.endsAt <= Date.now()
    && readStudyLogs(owner).some(log => log.id === oldSession.id)) {
    showFocusAlert(owner, oldSession.id, true);
  }
}

const guarded = fn => el => {
  if (state.busy || !uid()) return;
  try { fn(el); } catch (error) { notify(error.message, true); }
};

export const focusActions = {
  'tb-focus-pause': guarded(el => { pauseFocusSession(uid(), el.dataset.id); render(); }),
  'tb-focus-resume': guarded(el => { resumeFocusSession(uid(), el.dataset.id); render(); }),
  'tb-focus-discard': guarded(el => {
    if (!window.confirm('Hủy phiên học đang mở?')) return;
    discardFocusSession(uid(), el.dataset.id);
    render();
  }),
  'tb-focus-save': guarded(() => saveFinished())
};

export function submitFocusSession(data) {
  const courseId = String(data.get('course') || '');
  if (!getCourse(courseId)) throw new Error('Hãy chọn môn học.');
  startFocusSession(uid(), {courseId, goal: String(data.get('goal') || ''), minutes: Number(data.get('minutes'))});
  render();
}
