/** No.19 — Phân tích học tập (Nguyễn Quang Vinh, Team B): tổng hợp thời gian học, ôn tập, lỗi sai và tỷ lệ hoàn thành kế hoạch. */

const STORAGE_PREFIX = 'hustree-team-b-analytics-v1:';

function storageKey(uid) {
  if (!uid) throw new Error('Bạn cần đăng nhập.');
  return STORAGE_PREFIX + uid;
}

/** Chuyển Date hoặc chuỗi ISO thành khóa ngày YYYY-MM-DD theo giờ địa phương. */
export function toDayKey(input = new Date()) {
  if (typeof input === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(input)) {
    const day = new Date(`${input}T00:00:00Z`);
    return Number.isFinite(day.getTime()) && day.toISOString().slice(0, 10) === input ? input : '';
  }
  const d = input instanceof Date ? input : new Date(input);
  if (Number.isNaN(d.getTime())) return '';
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

function addDays(baseDate, offset) {
  const d = new Date(baseDate.getFullYear(), baseDate.getMonth(), baseDate.getDate());
  d.setDate(d.getDate() + offset);
  return d;
}

function shortDayLabel(d) {
  return `${String(d.getDate()).padStart(2, '0')}/${String(d.getMonth() + 1).padStart(2, '0')}`;
}

/** Đọc nhật ký phiên học/ôn tập riêng của từng tài khoản. */
export function readStudyLogs(uid, storage = globalThis.localStorage) {
  if (!uid) return [];
  try {
    const raw = JSON.parse(storage.getItem(storageKey(uid)) || '[]');
    return Array.isArray(raw) ? raw : [];
  } catch {
    return [];
  }
}

export function saveStudyLogs(uid, logs, storage = globalThis.localStorage) {
  storage.setItem(storageKey(uid), JSON.stringify(logs));
}

export function addStudyLog(uid, entry, storage = globalThis.localStorage) {
  const minutes = Number(entry.minutes);
  const reviews = Number(entry.reviews || 0);
  if (!entry.courseId) throw new Error('Hãy chọn môn học.');
  if (!Number.isFinite(minutes) || minutes < 5 || minutes > 600) throw new Error('Thời gian học phải từ 5 đến 600 phút.');
  if (!Number.isFinite(reviews) || reviews < 0 || reviews > 100) throw new Error('Số lượt ôn tập phải từ 0 đến 100.');
  const date = toDayKey(entry.date || new Date());
  if (!date) throw new Error('Ngày ghi nhận không hợp lệ.');

  const logs = readStudyLogs(uid, storage);
  if (entry.id && logs.some(log => log.id === entry.id)) return logs;
  const item = {
    id: entry.id || crypto.randomUUID(),
    date,
    courseId: String(entry.courseId),
    minutes: Math.round(minutes),
    reviews: Math.round(reviews),
    note: String(entry.note || '').trim().slice(0, 160),
    sample: Boolean(entry.sample)
  };
  const next = [item, ...logs];
  saveStudyLogs(uid, next, storage);
  return next;
}

export function removeStudyLog(uid, id, storage = globalThis.localStorage) {
  const next = readStudyLogs(uid, storage).filter(x => x.id !== id);
  saveStudyLogs(uid, next, storage);
  return next;
}

/** Tạo bộ dữ liệu mẫu 14 ngày (gắn nhãn sample: true để phân biệt và xóa dễ dàng). */
export function buildSampleLogs(courses, today = new Date()) {
  const ids = (courses || []).map(c => c.id);
  const pick = i => ids[i % ids.length] || 'network';
  const pattern = [
    [0, 55, 4, 'Ôn tập Flash-check và hệ thống hóa khái niệm'],
    [-1, 40, 3, 'Thực hành bài tập chủ đề mới'],
    [-2, 65, 5, 'Tổng ôn công thức và tự kiểm tra'],
    [-3, 30, 2, 'Đọc tài liệu chọn lọc'],
    [-4, 50, 4, 'Làm đề tự luyện và xem lại lỗi sai'],
    [-5, 25, 1, 'Ôn nhanh trước giờ lên lớp'],
    [-6, 70, 5, 'Học sâu bài tập lớn'],
    [-8, 45, 3, 'Ôn lại các Node còn yếu'],
    [-10, 60, 4, 'Học nhánh kiến thức mới'],
    [-12, 35, 2, 'Luyện bài ví dụ từng bước'],
    [-13, 50, 3, 'Đọc tóm tắt và ghi chú lỗi sai']
  ];
  return pattern.map(([offset, minutes, reviews, note], i) => ({
    id: `sample-log-${i}`,
    date: toDayKey(addDays(today, offset)),
    courseId: pick(i),
    minutes,
    reviews,
    note,
    sample: true
  }));
}

export function seedSampleLogs(uid, courses, today = new Date(), storage = globalThis.localStorage) {
  const real = readStudyLogs(uid, storage).filter(x => !x.sample);
  const next = [...buildSampleLogs(courses, today), ...real];
  saveStudyLogs(uid, next, storage);
  return next;
}

export function clearSampleLogs(uid, storage = globalThis.localStorage) {
  const next = readStudyLogs(uid, storage).filter(x => !x.sample);
  saveStudyLogs(uid, next, storage);
  return next;
}

/**
 * Tổng hợp dữ liệu thời gian học, ôn tập, lỗi sai theo ngày (7 ngày) hoặc tuần (4 tuần),
 * đồng thời tính tỷ lệ hoàn thành kế hoạch học tập và tiến độ từng môn.
 */
export function computeAnalytics({
  logs = [],
  mistakes = [],
  progress = {},
  answers = {},
  guideChecks = {},
  plan = null,
  schedule = null,
  courses = [],
  nodes = [],
  period = 'day',
  today = new Date()
} = {}) {
  const base = new Date(today.getFullYear(), today.getMonth(), today.getDate());
  const buckets = [];

  if (period === 'week') {
    // 4 tuần gần nhất (mỗi tuần 7 ngày kết thúc vào ngày hiện tại)
    for (let w = 3; w >= 0; w--) {
      const start = addDays(base, -(w * 7 + 6));
      const end = addDays(base, -(w * 7));
      buckets.push({
        key: `w-${w}`,
        label: w === 0 ? 'Tuần này' : `${shortDayLabel(start)}–${shortDayLabel(end)}`,
        shortLabel: w === 0 ? 'Tuần này' : `T-${w}`,
        startKey: toDayKey(start),
        endKey: toDayKey(end),
        minutes: 0,
        reviews: 0,
        mistakes: 0
      });
    }
  } else {
    // 7 ngày gần nhất
    for (let i = 6; i >= 0; i--) {
      const d = addDays(base, -i);
      const dayKey = toDayKey(d);
      buckets.push({
        key: dayKey,
        label: i === 0 ? 'Hôm nay' : shortDayLabel(d),
        shortLabel: shortDayLabel(d),
        startKey: dayKey,
        endKey: dayKey,
        minutes: 0,
        reviews: 0,
        mistakes: 0
      });
    }
  }

  const findBucket = dayKey => buckets.find(b => dayKey >= b.startKey && dayKey <= b.endKey);

  let totalMinutes = 0;
  let totalReviews = 0;
  for (const log of logs) {
    const mins = Number(log.minutes || 0);
    const revs = Number(log.reviews || 0);
    totalMinutes += mins;
    totalReviews += revs;
    const b = findBucket(toDayKey(log.date));
    if (b) {
      b.minutes += mins;
      b.reviews += revs;
    }
  }

  // Cộng thêm số lượt tự kiểm tra Flash-check đã mở từ tài khoản vào thống kê ôn tập tổng
  const flashOpened = Object.values(answers || {}).reduce((sum, list) => sum + (Array.isArray(list) ? list.length : 0), 0);
  const checkedGuides = Object.values(guideChecks || {}).filter(Boolean).length;

  for (const m of mistakes) {
    const dayKey = toDayKey(m.updatedAt || m.createdAt || base);
    const b = findBucket(dayKey);
    if (b) b.mistakes += 1;
  }

  const scheduledTasks = Array.isArray(schedule?.tasks) ? schedule.tasks : null;
  const plannedIds = Array.isArray(plan?.result?.planned) ? plan.result.planned.map(p => p.id) : [];
  const hasPersonalPlan = plannedIds.length > 0;
  const planTotal = scheduledTasks?.length ?? (hasPersonalPlan ? plannedIds.length : nodes.length);
  const planDone = scheduledTasks ? scheduledTasks.filter(task => task.done).length : hasPersonalPlan
    ? plannedIds.filter(id => progress[id] === 'clear').length
    : nodes.filter(n => progress[n.id] === 'clear').length;
  const planRate = planTotal ? Math.round((planDone / planTotal) * 100) : 0;

  // Thống kê theo từng môn học
  const byCourse = courses.map(c => {
    const cNodes = nodes.filter(n => n.courseId === c.id);
    const done = cNodes.filter(n => progress[n.id] === 'clear').length;
    const stuck = cNodes.filter(n => progress[n.id] === 'stuck').length;
    const minutes = logs.filter(l => l.courseId === c.id).reduce((s, l) => s + Number(l.minutes || 0), 0);
    const courseMistakes = mistakes.filter(m => cNodes.some(n => n.id === m.nodeId)).length;
    return {
      id: c.id,
      code: c.code,
      name: c.name,
      color: c.color,
      soft: c.soft,
      done,
      stuck,
      total: cNodes.length,
      rate: cNodes.length ? Math.round((done / cNodes.length) * 100) : 0,
      minutes,
      mistakes: courseMistakes
    };
  });

  const stuckNodes = nodes.filter(n => progress[n.id] === 'stuck');
  const periodMinutes = buckets.reduce((s, b) => s + b.minutes, 0);
  const periodReviews = buckets.reduce((s, b) => s + b.reviews, 0);
  const periodMistakes = buckets.reduce((s, b) => s + b.mistakes, 0);

  return {
    period,
    buckets,
    totals: {
      minutes: totalMinutes,
      reviews: totalReviews + flashOpened,
      loggedReviews: totalReviews,
      flashOpened,
      checkedGuides,
      mistakes: mistakes.length,
      periodMinutes,
      periodReviews,
      periodMistakes,
      hasSample: logs.some(l => l.sample)
    },
    plan: {
      hasPersonalPlan: Boolean(scheduledTasks) || hasPersonalPlan,
      isScheduled: Boolean(scheduledTasks),
      courseId: (scheduledTasks ? schedule.courseId : plan?.courseId) || '',
      done: planDone,
      total: planTotal,
      rate: planRate,
      budgetMinutes: scheduledTasks ? scheduledTasks.reduce((sum, task) => sum + task.minutes, 0) : Number(plan?.minutes || 0)
    },
    byCourse,
    stuckNodes
  };
}
