/** Trang Hỏi đáp. */
import {courses, coursesOfSchool, getCourse, getMajor, getNode, schools} from '../core/catalog.js';
import {state} from '../core/store.js';
import {esc, empty, options} from './helpers.js';
import {ico} from './icons.js';
import {offlineNote, questionCard} from './questions.js';

const courseOf = q => getNode(q.nodeId)?.courseId || q.courseId;

/** Trường đang lọc: chưa chọn thì lấy trường của ngành mình, '' là mọi trường. */
export const communitySchool = () => state.communitySchool ?? (getMajor(state.me?.majorId)?.schoolId || '');

export function communityPage() {
  const school = communitySchool();
  const pool = school ? coursesOfSchool(school) : courses;
  const course = pool.some(c => c.id === state.communityFilter) ? state.communityFilter : 'all';
  const inPool = new Set(pool.map(c => c.id));
  const counts = {};
  for (const x of state.qa.questions) counts[courseOf(x)] = (counts[courseOf(x)] || 0) + 1;

  const q = state.communitySearch.toLowerCase().trim();
  const list = state.qa.questions.filter(x => (course === 'all' ? !school || inPool.has(courseOf(x)) : courseOf(x) === course)
    && [x.title, x.body, getNode(x.nodeId)?.title, getCourse(x.courseId)?.name].join(' ').toLowerCase().includes(q));
  const courseLabel = c => counts[c.id] ? `${c.name} · ${counts[c.id]} câu hỏi` : c.name;

  return `<div class="narrow"><div class="section-head"><h1>Hỏi đáp</h1><button type="button" class="btn btn-primary" data-action="ask">${ico('plus', 18)} Đặt câu hỏi mới</button></div>
  ${state.qaError ? offlineNote() : ''}
  <label class="searchbox wide">${ico('search', 20)}<input id="qa-search" type="search" placeholder="Tìm câu hỏi" value="${esc(state.communitySearch)}" aria-label="Tìm câu hỏi"></label>
  <div class="qa-filters">
    <div class="field"><label for="qa-school">Trường, khoa</label><select id="qa-school">${options(schools.map(s => [s.id, s.name]), school, 'Tất cả trường, khoa')}</select></div>
    <div class="field"><label for="qa-course">Môn học</label><select id="qa-course">${options(pool.map(c => [c.id, courseLabel(c)]), course === 'all' ? '' : course, 'Tất cả môn')}</select></div>
  </div>
  ${list.length ? `<div class="q-list">${list.map(x => questionCard(x, true)).join('')}</div>` : empty('message', 'Chưa có câu hỏi phù hợp', school || course !== 'all' ? 'Thử chọn môn khác hoặc Tất cả trường, khoa.' : '')}</div>`;
}
