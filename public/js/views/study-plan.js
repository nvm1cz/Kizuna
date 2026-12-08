import {getCourse, getNode} from '../core/catalog.js';
import {hoChiMinhTodayKey, scheduleLastDay, todayKey} from '../core/study-plan.js';
import {courseOptions, esc, link} from './helpers.js';
import {ico} from './icons.js';

const dateLabel = date => date.split('-').reverse().join('/');

function subjectLink(node, label) {
  return link(`node/${node.id}`, 'text-link', esc(label), `aria-label="${esc(`Mở chủ đề ${node.title}`)}"`);
}

function scheduleForm(schedule, today) {
  return `<section class="node-step tb-schedule">
    <header class="tb-schedule-head">
      <div>
        <h2>Kế hoạch học tập</h2>
        <p class="muted">Lịch bắt đầu hôm nay và kết thúc vào mốc gần hơn giữa ngày thi và hạn chót, tính cả ngày cuối. Kế hoạch được lưu trên trình duyệt này theo tài khoản.</p>
      </div>
      ${link('team-b/plan/today', 'btn btn-soft', 'Việc học hôm nay')}
    </header>
    <form class="tb-schedule-form" data-form="tb-schedule">
      <div class="tb-schedule-fields">
        <div class="field">
          <label for="tb-schedule-course">Môn học</label>
          <select id="tb-schedule-course" name="course" required>${courseOptions(schedule?.courseId)}</select>
        </div>
        <div class="field">
          <label for="tb-schedule-exam">Ngày thi</label>
          <input id="tb-schedule-exam" name="examDate" type="date" value="${esc(schedule?.examDate)}" min="${esc(today)}" required>
        </div>
        <div class="field">
          <label for="tb-schedule-deadline">Hạn chót</label>
          <input id="tb-schedule-deadline" name="deadline" type="date" value="${esc(schedule?.deadline)}" min="${esc(today)}" required>
        </div>
        <div class="field">
          <label for="tb-schedule-daily">Số phút rảnh mỗi ngày</label>
          <input id="tb-schedule-daily" name="dailyMinutes" type="number" min="5" max="1440" step="1" value="${esc(schedule?.dailyMinutes ?? 60)}" required>
        </div>
      </div>
      <button type="submit" class="btn btn-primary">${schedule ? 'Xếp lại lịch học' : 'Tạo kế hoạch'}</button>
    </form>
  </section>`;
}

function taskRow(task, schedule, lastDay, index, {todayOnly = false, completed = task.done, disabled = false} = {}) {
  const node = getNode(task.nodeId);
  const title = node?.title || task.nodeId;
  const action = completed ? 'Đánh dấu chưa hoàn thành' : 'Đánh dấu hoàn thành';
  const status = completed ? 'Đã hoàn thành' : 'Chưa hoàn thành';
  const details = todayOnly ? '' : `<details class="tb-schedule-edit">
      <summary aria-label="${esc(`Chỉnh lịch chủ đề ${title}`)}">Chỉnh lịch</summary>
      <form class="tb-schedule-edit-fields" data-form="tb-schedule-edit">
        <input type="hidden" name="node" value="${esc(task.nodeId)}">
        <div class="field">
          <label for="tb-schedule-task-date-${index}">Ngày học</label>
          <input id="tb-schedule-task-date-${index}" name="date" type="date" min="${esc(schedule.startDate)}" max="${esc(lastDay)}" value="${esc(task.date)}" required>
        </div>
        <div class="field">
          <label for="tb-schedule-task-minutes-${index}">Số phút học</label>
          <input id="tb-schedule-task-minutes-${index}" name="minutes" type="number" min="1" max="${esc(schedule.dailyMinutes)}" step="1" value="${esc(task.minutes)}" required>
        </div>
        <button class="btn btn-primary" type="submit">Lưu thay đổi</button>
      </form>
    </details>`;
  return `<li class="tb-schedule-task${completed ? ' is-done' : ''}">
    <div class="tb-schedule-task-head">
      <div>
        <strong>${esc(title)}</strong>
        <div class="tb-schedule-task-meta">
          <span class="tb-schedule-status">${completed ? ico('check', 14) : ''}${status}</span>
          <span class="muted">${esc(task.minutes)} phút</span>
          ${node ? subjectLink(node, 'Mở chủ đề') : ''}
        </div>
      </div>
      <button type="button" class="btn btn-soft" data-action="${todayOnly ? 'today-task-toggle' : 'tb-schedule-toggle'}" data-id="${esc(task.nodeId)}"${todayOnly ? ` data-course="${esc(schedule.courseId)}" data-date="${esc(task.date)}"${disabled ? ' disabled' : ''}` : ''} aria-label="${esc(`${action} chủ đề ${title}`)}">${action}</button>
    </div>
    ${details}
  </li>`;
}

function scheduleAgenda(schedule, today, todayOnly, node) {
  const groups = new Map();
  const dailyTotals = new Map();
  for (const task of schedule.tasks) {
    dailyTotals.set(task.date, (dailyTotals.get(task.date) || 0) + task.minutes);
    if (todayOnly && task.date !== today) continue;
    if (node && task.nodeId !== node.id) continue;
    if (!groups.has(task.date)) groups.set(task.date, []);
    groups.get(task.date).push(task);
  }
  const lastDay = scheduleLastDay(schedule);
  let taskIndex = 0;
  const days = [...groups].sort(([a], [b]) => a.localeCompare(b)).map(([date, tasks]) => {
    return `<section class="tb-schedule-day${date === today ? ' is-today' : ''}">
      <header class="tb-schedule-day-head">
        <h3>${date === today ? 'Hôm nay, ' : ''}<time datetime="${esc(date)}">${esc(dateLabel(date))}</time></h3>
        <span class="muted">${esc(dailyTotals.get(date))} / ${esc(schedule.dailyMinutes)} phút</span>
      </header>
      <ul>${tasks.map(task => taskRow(task, schedule, lastDay, ++taskIndex)).join('')}</ul>
    </section>`;
  }).join('');
  const unscheduled = todayOnly ? [] : schedule.unplanned.filter(id => !node || id === node.id);
  const heading = todayOnly ? 'Việc học hôm nay' : node ? `Lịch học: ${node.title}` : 'Lịch học theo ngày';
  return `<section class="node-step tb-schedule" aria-labelledby="tb-schedule-agenda">
    <header class="tb-schedule-head">
      <div>
        <h2 id="tb-schedule-agenda">${esc(heading)}</h2>
        <p class="muted">${esc(getCourse(schedule.courseId)?.name || schedule.courseId)} · ${esc(dateLabel(schedule.startDate))} đến ${esc(dateLabel(lastDay))}</p>
      </div>
      ${todayOnly || node ? link('team-b/plan', 'btn btn-soft', 'Xem cả kế hoạch') : ''}
    </header>
    ${days ? `<div class="tb-schedule-days">${days}</div>` : `<p class="tb-schedule-empty muted">${todayOnly ? 'Hôm nay không có nhiệm vụ trong kế hoạch.' : node ? 'Chủ đề này chưa có nhiệm vụ được xếp lịch.' : 'Chưa có nhiệm vụ nào được xếp lịch.'}</p>`}
    ${unscheduled.length ? `<aside class="tb-schedule-unplanned">
      <h3>${unscheduled.length} chủ đề chưa xếp lịch</h3>
      <p>Kiểm tra thời gian rảnh, mốc kết thúc và các chủ đề tiên quyết.</p>
      <ul>${unscheduled.map(id => {
        const subject = getNode(id);
        return `<li>${subject ? subjectLink(subject, subject.title) : esc(id)}</li>`;
      }).join('')}</ul>
    </aside>` : ''}
  </section>`;
}

export function studyPlanPage(schedule, todayOnly = false, nodeId, todayState) {
  const today = todayOnly ? hoChiMinhTodayKey() : todayKey();
  if (todayOnly) return todayPage(schedule, today, todayState);
  const node = schedule && !todayOnly ? getNode(nodeId) : null;
  return `${node ? '' : scheduleForm(schedule, today)}${schedule ? scheduleAgenda(schedule, today, false, node) : ''}`;
}

function todayPage(schedule, today, todayState) {
  const tasks = (schedule?.tasks || []).filter(task => task.date === today);
  const current = todayState?.date === today ? todayState : null;
  const completion = task => current && Object.hasOwn(current.completion || {}, task.nodeId)
    ? current.completion[task.nodeId] === true : task.done === true;
  const completed = tasks.filter(completion).length;
  const remaining = tasks.length - completed;
  const canToggle = current?.status === 'ready';
  const rows = tasks.map((task, index) => taskRow(task, schedule, '', index + 1, {
    todayOnly: true, completed: completion(task),
    disabled: !canToggle || current.savingNodes?.includes(task.nodeId)
  })).join('');
  const loading = current?.status === 'loading' ? '<p class="tb-today-message" role="status">Đang tải trạng thái nhiệm vụ…</p>' : '';
  const error = current?.status === 'error'
    ? `<div class="tb-today-error" role="alert"><p>${esc(current.error || 'Không tải được trạng thái nhiệm vụ.')}</p><button class="btn btn-soft" type="button" data-action="today-refresh">Thử lại</button></div>`
    : '';
  const course = schedule ? `<p class="muted">${esc(getCourse(schedule.courseId)?.name || schedule.courseId)}</p>` : '';
  return `<section class="node-step tb-schedule tb-today" aria-labelledby="tb-today-title">
    <header class="tb-schedule-head">
      <div>
        <h2 id="tb-today-title">今日の学習</h2>
        <p class="muted"><time datetime="${esc(today)}">${esc(dateLabel(today))}</time></p>
        ${course}
      </div>
      ${link('team-b/plan', 'btn btn-soft', 'Xem kế hoạch học tập')}
    </header>
    <div class="tb-today-summary" aria-label="Thống kê nhiệm vụ hôm nay">
      <div><strong>${tasks.length}</strong><span>Tổng nhiệm vụ</span></div>
      <div><strong>${completed}</strong><span>Đã hoàn thành</span></div>
      <div><strong>${remaining}</strong><span>Chưa hoàn thành</span></div>
    </div>
    <progress class="tb-today-progress" max="${Math.max(tasks.length, 1)}" value="${completed}" aria-label="Tiến độ nhiệm vụ">${completed}/${tasks.length}</progress>
    ${loading}${error}
    ${tasks.length ? `<ul class="tb-today-tasks">${rows}</ul>` : '<p class="tb-schedule-empty muted">Hôm nay chưa có nhiệm vụ học tập.</p>'}
  </section>`;
}
