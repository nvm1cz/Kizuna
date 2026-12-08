import {getCourse} from '../core/catalog.js';
import {readFocusSession, remainingFocusMs} from '../core/focus.js';
import {state} from '../core/store.js';
import {readStudyLogs} from '../core/vinh-analytics.js';
import {courseOptions, esc, link} from './helpers.js';

export function formatFocusTime(milliseconds) {
  const seconds = Math.ceil(milliseconds / 1000);
  return [Math.floor(seconds / 60), seconds % 60].map(value => String(value).padStart(2, '0')).join(':');
}

function focusForm() {
  return `<form class="tb-focus-form" data-form="tb-focus-start">
    <div class="field">
      <label for="tb-focus-goal">Mục tiêu phiên học</label>
      <input id="tb-focus-goal" name="goal" maxlength="160" placeholder="Ví dụ: Giải hai bài tập hồi quy" required>
    </div>
    <div class="tb-focus-fields">
      <div class="field">
        <label for="tb-focus-course">Môn học</label>
        <select id="tb-focus-course" name="course" required>${courseOptions()}</select>
      </div>
      <div class="field">
        <label for="tb-focus-minutes">Thời lượng (phút)</label>
        <input id="tb-focus-minutes" name="minutes" type="number" min="5" max="600" value="25" step="1" required>
      </div>
    </div>
    <button type="submit" class="btn btn-primary">Bắt đầu phiên học</button>
  </form>`;
}

function focusTimer(session) {
  const ms = remainingFocusMs(session);
  const paused = session.endsAt === null;
  const finished = ms <= 0;
  const status = finished ? 'Đã hết giờ' : paused ? 'Đang tạm dừng' : 'Đang tập trung';
  const id = esc(session.id);
  return `<div class="tb-focus-timer">
    <span class="muted" id="tb-focus-status" role="status">${status}</span>
    <output id="tb-focus-clock" role="timer" aria-label="Thời gian còn lại">${formatFocusTime(ms)}</output>
    <h3>${esc(session.goal)}</h3>
    <p class="muted">${esc(getCourse(session.courseId)?.name || session.courseId)} · ${esc(session.minutes)} phút</p>
    <progress id="tb-focus-progress" max="${session.minutes * 60}" value="${session.minutes * 60 - Math.ceil(ms / 1000)}" aria-label="Thời lượng phiên đã hoàn thành"></progress>
    <div class="row" id="tb-focus-controls"${finished ? ' hidden' : ''}>
      ${paused ? `<button type="button" class="btn btn-primary" data-action="tb-focus-resume" data-id="${id}">Tiếp tục</button>`
      : `<button type="button" class="btn btn-primary" data-action="tb-focus-pause" data-id="${id}">Tạm dừng</button>`}
      <button type="button" class="btn btn-ghost" data-action="tb-focus-discard" data-id="${id}">Hủy phiên</button>
    </div>
    <button type="button" id="tb-focus-retry" class="btn btn-primary" data-action="tb-focus-save"${finished ? '' : ' hidden'}>Lưu phiên học</button>
  </div>`;
}

export function focusPage() {
  const uid = state.user?.id;
  const session = readFocusSession(uid);
  const logs = readStudyLogs(uid).filter(log => log.id?.startsWith('focus-')).slice(0, 8);
  return `<section class="node-step tb-focus">
    <h2>Học tập trung</h2>
    <p class="muted">Phiên hoàn thành sẽ được lưu vào nhật ký học tập trên trình duyệt này.</p>
    ${session ? focusTimer(session) : focusForm()}
  </section>
  <section class="node-step tb-focus">
    <header class="tb-focus-head">
      <h2>Phiên tập trung gần đây</h2>
      ${link('team-b/analytics', 'btn btn-soft', 'Xem phân tích học tập')}
    </header>
    ${logs.length ? `<ul class="tb-focus-logs">${logs.map(log => `<li>
      <strong>${esc(log.note)}</strong>
      <span class="muted">${esc(getCourse(log.courseId)?.name || log.courseId)} · ${esc(log.minutes)} phút · <time datetime="${esc(log.date)}">${esc(log.date.split('-').reverse().join('/'))}</time></span>
    </li>`).join('')}</ul>` : '<p class="muted">Chưa có phiên học tập trung đã lưu.</p>'}
  </section>`;
}
