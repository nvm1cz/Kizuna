/** Trang chọn môn học: một ô lọc Trường → Ngành → Năm, mặc định theo hồ sơ của người dùng. */
import {courses, coursesFor, coursesOfSchool, getMajor, majorsOf, schools} from '../core/catalog.js';
import {state} from '../core/store.js';
import {heroArt} from './brand.js';
import {esc, link, empty, options} from './helpers.js';
import {ico} from './icons.js';
import {progressOf, progressBar} from './progress.js';

/** Bộ lọc đang dùng. Chưa chọn gì thì lấy trường, ngành, năm trong hồ sơ. */
export function courseFilter() {
  if (state.courseFilter) return state.courseFilter;
  const {majorId = '', studyYear = ''} = state.me || {};
  return {school: getMajor(majorId)?.schoolId || '', major: majorId || '', year: studyYear ? String(studyYear) : ''};
}

/** Các năm có môn của ngành này. */
const yearsOf = majorId => [...new Set(courses.flatMap(c => c.majors.filter(m => m.major === majorId).map(m => m.year)))].sort((a, b) => a - b);

function filterLabel({school, major, year}) {
  if (!school) return 'Tất cả môn học';
  return [schools.find(s => s.id === school)?.name, getMajor(major)?.name, year && `Năm ${year}`].filter(Boolean).join(' • ');
}

/** Môn theo bộ lọc, xếp theo năm học rồi đến mã môn. */
function filteredCourses({school, major, year}) {
  const pool = major ? coursesFor(major, year ? Number(year) : null) : school ? coursesOfSchool(school) : courses;
  const yearOf = c => Math.min(...c.majors.filter(m => !major || m.major === major).map(m => m.year), 99);
  return [...pool].sort((a, b) => yearOf(a) - yearOf(b) || a.code.localeCompare(b.code));
}

function filterBox(f) {
  const label = filterLabel(f), years = f.major ? yearsOf(f.major).map(y => [y, `Năm ${y}`]) : [];
  return `<details class="course-filter" ${state.filterOpen ? 'open' : ''}><summary title="${esc(label)}">${ico('compass', 18)}<span>${esc(label)}</span>${ico('chevron', 18)}</summary>
    <div class="menu filter-menu">
      <div class="field"><label for="cf-school">Trường, khoa</label><select id="cf-school">${options(schools.map(s => [s.id, s.name]), f.school, 'Tất cả trường, khoa')}</select></div>
      <div class="field"><label for="cf-major">Ngành</label><select id="cf-major" ${f.school ? '' : 'disabled'}>${options(majorsOf(f.school).map(m => [m.id, `${m.id} · ${m.name}`]), f.major, 'Tất cả ngành')}</select></div>
      <div class="field"><label for="cf-year">Năm học</label><select id="cf-year" ${f.major ? '' : 'disabled'}>${options(years, f.year, 'Tất cả các năm')}</select></div>
      <div class="row"><button type="button" class="btn btn-soft" data-action="filter-mine">Ngành của tôi</button><button type="button" class="btn btn-ghost" data-action="filter-all">Xem tất cả môn</button><button type="button" class="btn btn-primary" data-action="filter-close">Xong</button></div>
    </div></details>`;
}

function courseCard(c) {
  const p = progressOf(c.id);
  return link(`course/${c.id}`, 'course-card', `
    <span class="course-icon" style="--c:${esc(c.color)};--s:${esc(c.soft)}">${ico(c.icon, 28)}</span>
    <span class="course-code">${esc(c.code)}${c.published ? '' : ' · Đang ẩn'}</span>
    <strong class="course-name">${esc(c.name)}</strong>
    <span class="course-foot">${progressBar(p)}<span>${p.done}/${p.total} chủ đề</span></span>`);
}

export function homePage() {
  const f = courseFilter(), q = state.search.toLowerCase().trim();
  const list = filteredCourses(f).filter(c => `${c.name} ${c.code} ${c.short}`.toLowerCase().includes(q));
  const none = q || f.school
    ? empty('search', 'Không tìm thấy môn phù hợp', f.school ? 'Thử bỏ bớt điều kiện lọc hoặc xem tất cả môn.' : '', `<button type="button" class="btn btn-ghost" data-action="filter-all">Xem tất cả môn</button>`)
    : empty('book', 'Chưa có môn học nào');
  return `<section class="hero"><div><h1>Học từng nhánh,<br>lớn cả cây.</h1><p>${esc(getMajor(state.me?.majorId)?.name || '')}</p></div>${heroArt}</section>
  <div class="section-head">${filterBox(f)}
    <label class="searchbox">${ico('search', 20)}<input id="course-search" type="search" value="${esc(state.search)}" placeholder="Tên môn hoặc mã môn" aria-label="Tìm môn học"></label></div>
  <p class="sub course-count">${list.length} môn</p>
  ${list.length ? `<div class="course-grid">${list.map(courseCard).join('')}</div>` : none}`;
}
