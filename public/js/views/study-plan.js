import {getCourse, getNode} from '../core/catalog.js';
import {scheduleLastDay, todayKey} from '../core/study-plan.js';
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

function taskRow(task, schedule, lastDay, index) {
  const node = getNode(task.nodeId);
  const title = node?.title || task.nodeId;
  const action = task.done ? 'Đánh dấu chưa hoàn thành' : 'Đánh dấu hoàn thành';
  const status = task.done ? 'Đã hoàn thành' : 'Chưa hoàn thành';
  return `<li class="tb-schedule-task${task.done ? ' is-done' : ''}">
    <div class="tb-schedule-task-head">
      <div>
        <strong>${esc(title)}</strong>
        <div class="tb-schedule-task-meta">
          <span class="tb-schedule-status">${task.done ? ico('check', 14) : ''}${status}</span>
          <span class="muted">${esc(task.minutes)} phút</span>
          ${node ? subjectLink(node, 'Mở chủ đề') : ''}
        </div>
      </div>
      <button type="button" class="btn btn-soft" data-action="tb-schedule-toggle" data-id="${esc(task.nodeId)}" aria-label="${esc(`${action} chủ đề ${title}`)}">${action}</button>
    </div>
    <details class="tb-schedule-edit">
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
    </details>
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

export function studyPlanPage(schedule, todayOnly = false, nodeId) {
  const today = todayKey();
  if (todayOnly && !schedule) {
    return `<section class="node-step tb-schedule">
      <h2>Việc học hôm nay</h2>
      <p class="muted">Tạo kế hoạch để xem các nhiệm vụ trong ngày.</p>
      ${link('team-b/plan', 'btn btn-primary', 'Tạo kế hoạch')}
    </section>`;
  }
  const node = schedule && !todayOnly ? getNode(nodeId) : null;
  return `${todayOnly || node ? '' : scheduleForm(schedule, today)}${schedule ? scheduleAgenda(schedule, today, todayOnly, node) : ''}`;
}
