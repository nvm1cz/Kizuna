import {planLearning} from './team-b.js';

export function todayKey(date = new Date()) {
  return [date.getFullYear(), date.getMonth() + 1, date.getDate()]
    .map((part, index) => String(part).padStart(index ? 2 : 4, '0')).join('-');
}

export function hoChiMinhTodayKey(date = new Date()) {
  const parts = Object.fromEntries(new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Ho_Chi_Minh', year: 'numeric', month: '2-digit', day: '2-digit'
  }).formatToParts(date).map(({type, value}) => [type, value]));
  return `${parts.year}-${parts.month}-${parts.day}`;
}

function validDay(value) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(`${value}T00:00:00Z`);
  return Number.isFinite(date.getTime()) && date.toISOString().slice(0, 10) === value;
}

function nextDay(value) {
  const date = new Date(`${value}T00:00:00Z`);
  date.setUTCDate(date.getUTCDate() + 1);
  return date.toISOString().slice(0, 10);
}

export const scheduleLastDay = ({examDate, deadline}) => examDate < deadline ? examDate : deadline;

export function makeStudySchedule({courseId, examDate, deadline, dailyMinutes, startDate = todayKey()}, nodes, progress, weak = []) {
  if (![examDate, deadline].every(day => validDay(day) && day >= startDate)) {
    throw new Error('Ngày thi và hạn chót phải từ hôm nay trở đi.');
  }
  if (!Number.isInteger(dailyMinutes) || dailyMinutes < 5 || dailyMinutes > 1440) {
    throw new Error('Thời gian rảnh mỗi ngày phải từ 5 đến 1440 phút.');
  }

  const schedule = {courseId, examDate, deadline, dailyMinutes, startDate, tasks: [], unplanned: []};
  const lastDay = scheduleLastDay(schedule);
  const {planned, blocked} = planLearning(nodes, progress, weak, 'exam', Infinity);
  const byNode = new Map(nodes.map(node => [node.id, node]));
  const candidates = new Set(planned.map(task => task.id));
  const scheduled = new Map();
  const used = new Map();
  for (const {id, minutes} of planned) {
    const deps = (byNode.get(id).deps || []).filter(dep => candidates.has(dep));
    if (minutes > dailyMinutes || deps.some(dep => !scheduled.has(dep))) {
      schedule.unplanned.push(id);
      continue;
    }
    let date = deps.reduce((day, dep) => day > scheduled.get(dep) ? day : scheduled.get(dep), startDate);
    while ((used.get(date) || 0) + minutes > dailyMinutes && date < lastDay) date = nextDay(date);
    if ((used.get(date) || 0) + minutes > dailyMinutes) {
      schedule.unplanned.push(id);
      continue;
    }
    scheduled.set(id, date);
    used.set(date, (used.get(date) || 0) + minutes);
    schedule.tasks.push({nodeId: id, date, minutes, done: false});
  }
  schedule.unplanned.push(...blocked);
  return schedule;
}

export function editStudyTask(schedule, {nodeId, date, minutes}, nodes) {
  const task = schedule?.tasks.find(item => item.nodeId === nodeId);
  if (!task) throw new Error('Không tìm thấy nhiệm vụ.');
  if (!validDay(date) || date < schedule.startDate || date > scheduleLastDay(schedule)) {
    throw new Error('Ngày học phải nằm trong khoảng ngày của kế hoạch.');
  }
  if (!Number.isInteger(minutes) || minutes < 1 || minutes > schedule.dailyMinutes) {
    throw new Error(`Thời lượng phải từ 1 đến ${schedule.dailyMinutes} phút.`);
  }
  const remaining = schedule.tasks.filter(item => item.nodeId !== nodeId);
  const dailyTotal = remaining.reduce((sum, item) => sum + (item.date === date ? item.minutes : 0), minutes);
  if (dailyTotal > schedule.dailyMinutes) throw new Error('Ngày này đã đủ thời gian học. Hãy chọn ngày khác hoặc giảm thời lượng.');

  const deps = nodes.find(node => node.id === nodeId)?.deps || [];
  const followers = new Set(nodes.filter(node => node.deps?.includes(nodeId)).map(node => node.id));
  if (remaining.some(item => deps.includes(item.nodeId) && item.date > date || followers.has(item.nodeId) && item.date < date)) {
    throw new Error('Thứ tự học phải giữ đúng các chủ đề tiên quyết.');
  }
  return {...schedule, tasks: schedule.tasks.map(item => item === task ? {...item, date, minutes} : item)};
}
