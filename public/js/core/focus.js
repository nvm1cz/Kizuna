import {addStudyLog} from './vinh-analytics.js';

const minuteMs = 60_000;
const validMinutes = minutes => Number.isInteger(minutes) && minutes >= 5 && minutes <= 600;

export function focusKey(uid) {
  if (!uid) throw new Error('Bạn cần đăng nhập.');
  return `hustree-team-b-focus-v1:${uid}`;
}

export function readFocusSession(uid, storage = globalThis.localStorage) {
  if (!uid) return null;
  try {
    const session = JSON.parse(storage.getItem(focusKey(uid)) || 'null');
    if (!session || typeof session.id !== 'string' || !session.id.startsWith('focus-')
      || typeof session.courseId !== 'string' || !session.courseId.trim()
      || typeof session.goal !== 'string' || !session.goal.trim() || session.goal.length > 160
      || !validMinutes(session.minutes)
      || (session.endsAt !== null && !Number.isFinite(session.endsAt))
      || !Number.isFinite(session.remainingMs) || session.remainingMs <= 0 || session.remainingMs > session.minutes * minuteMs) return null;
    return session;
  } catch {
    return null;
  }
}

export function remainingFocusMs(session, now = Date.now()) {
  if (!session) return 0;
  if (session.endsAt === null) return session.remainingMs;
  return Math.max(0, Math.min(session.remainingMs, session.endsAt - now));
}

function saveFocusSession(uid, session, storage) {
  storage.setItem(focusKey(uid), JSON.stringify(session));
  return session;
}

function currentSession(uid, id, storage) {
  const session = readFocusSession(uid, storage);
  if (!session || session.id !== id) throw new Error('Phiên học đã thay đổi. Hãy tải lại và thử lại.');
  return session;
}

function clearMatchingSession(uid, id, storage) {
  if (readFocusSession(uid, storage)?.id !== id) return false;
  storage.removeItem(focusKey(uid));
  return true;
}

export function startFocusSession(uid, {courseId, goal, minutes}, now = Date.now(), storage = globalThis.localStorage) {
  if (readFocusSession(uid, storage)) throw new Error('Bạn đang có một phiên học.');
  const course = typeof courseId === 'string' ? courseId.trim() : '';
  const focus = typeof goal === 'string' ? goal.trim() : '';
  if (!course) throw new Error('Hãy chọn môn học.');
  if (!focus || focus.length > 160) throw new Error('Hãy nhập mục tiêu học, tối đa 160 ký tự.');
  if (!validMinutes(minutes)) throw new Error('Thời lượng phải là số phút nguyên từ 5 đến 600.');
  if (!Number.isFinite(now)) throw new Error('Thời điểm bắt đầu không hợp lệ.');

  const remainingMs = minutes * minuteMs;
  return saveFocusSession(uid, {
    id: `focus-${crypto.randomUUID()}`,
    courseId: course,
    goal: focus,
    minutes,
    endsAt: now + remainingMs,
    remainingMs
  }, storage);
}

export function pauseFocusSession(uid, id, now = Date.now(), storage = globalThis.localStorage) {
  const session = currentSession(uid, id, storage);
  if (session.endsAt === null) return session;
  const remainingMs = remainingFocusMs(session, now);
  if (!remainingMs) throw new Error('Phiên học đã hết giờ.');
  return saveFocusSession(uid, {...session, endsAt: null, remainingMs}, storage);
}

export function resumeFocusSession(uid, id, now = Date.now(), storage = globalThis.localStorage) {
  const session = currentSession(uid, id, storage);
  if (session.endsAt !== null) return session;
  if (!Number.isFinite(now)) throw new Error('Thời điểm tiếp tục không hợp lệ.');
  return saveFocusSession(uid, {...session, endsAt: now + session.remainingMs}, storage);
}

export function discardFocusSession(uid, id, storage = globalThis.localStorage) {
  const session = currentSession(uid, id, storage);
  return clearMatchingSession(uid, session.id, storage);
}

export function finishFocusSession(uid, now = Date.now(), storage = globalThis.localStorage) {
  const session = readFocusSession(uid, storage);
  if (!session || session.endsAt === null || !Number.isFinite(now) || now < session.endsAt) return false;

  // The timer may retry if saving the log succeeds but clearing the session fails.
  addStudyLog(uid, {
    id: session.id,
    courseId: session.courseId,
    date: new Date(session.endsAt),
    minutes: session.minutes,
    note: session.goal
  }, storage);
  clearMatchingSession(uid, session.id, storage);
  return true;
}
