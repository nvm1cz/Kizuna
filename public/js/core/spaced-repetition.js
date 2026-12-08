export const MAX_REVIEW_INTERVAL_SECONDS = 60 * 24 * 60 * 60;
const DAY = 24 * 60 * 60;
const FIRST_INTERVALS = {hard: DAY, good: 3 * DAY, easy: 7 * DAY};
const MULTIPLIERS = {hard: 1.2, good: 2, easy: 2.5};

export function nextReviewInterval(rating, repetitionCount = 0, previousIntervalSeconds = 0) {
  if (!['again', 'hard', 'good', 'easy'].includes(rating)) throw new Error('Mức độ ôn tập không hợp lệ.');
  if (!Number.isInteger(repetitionCount) || repetitionCount < 0 ||
      !Number.isFinite(previousIntervalSeconds) || previousIntervalSeconds < 0) {
    throw new Error('Dữ liệu lịch ôn tập không hợp lệ.');
  }
  if (rating === 'again') return {repetitionCount: 0, intervalSeconds: 10 * 60};
  const intervalSeconds = repetitionCount === 0
    ? FIRST_INTERVALS[rating]
    : Math.max(rating === 'hard' ? DAY : 0, Math.round(previousIntervalSeconds * MULTIPLIERS[rating]));
  return {
    repetitionCount: repetitionCount + 1,
    intervalSeconds: Math.min(MAX_REVIEW_INTERVAL_SECONDS, intervalSeconds)
  };
}

const dateInHoChiMinh = timestamp => {
  const parts = Object.fromEntries(new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Ho_Chi_Minh', year: 'numeric', month: '2-digit', day: '2-digit'
  }).formatToParts(new Date(timestamp)).map(({type, value}) => [type, value]));
  return `${parts.year}-${parts.month}-${parts.day}`;
};

export function reviewDueStatus(nextReviewAt, now = Date.now()) {
  const next = Date.parse(nextReviewAt);
  if (!Number.isFinite(next)) return 'invalid';
  const today = dateInHoChiMinh(now);
  const dueDay = dateInHoChiMinh(next);
  if (next <= now && dueDay < today) return 'overdue';
  if (next <= now || dueDay === today) return 'today';
  return 'upcoming';
}

export function sortReviewItems(items, now = Date.now()) {
  const order = {overdue: 0, today: 1, upcoming: 2, invalid: 3};
  return [...(items || [])].sort((a, b) =>
    order[reviewDueStatus(a.nextReviewAt, now)] - order[reviewDueStatus(b.nextReviewAt, now)] ||
    (Date.parse(a.nextReviewAt) || 0) - (Date.parse(b.nextReviewAt) || 0));
}
