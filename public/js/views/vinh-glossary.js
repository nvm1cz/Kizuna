/** Giao diện No.13 — Từ điển thuật ngữ chuyên ngành (Nguyễn Quang Vinh, Team B). */
import {courses, getCourse, getNode} from '../core/catalog.js';
import {state, unlocked} from '../core/store.js';
import {countGlossaryByCourse, filterGlossary, glossaryTerms} from '../core/vinh-glossary.js';
import {empty, esc, link} from './helpers.js';
import {ico} from './icons.js';

function termCard(item, highlighted) {
  const c = getCourse(item.courseId);
  const n = getNode(item.nodeId);
  const badgeStyle = `--c:${esc(c?.color || '#5978d8')};--s:${esc(c?.soft || '#eaf0ff')}`;

  return `<article class="tb-term-card ${highlighted ? 'is-focused' : ''}" id="term-${esc(item.id)}">
    <div class="tb-search-meta">
      <span class="tb-course-pill" style="${badgeStyle}">${esc(c ? `${c.code} · ${c.name}` : item.courseId)}</span>
      ${item.jpTerm ? `<span class="tag tag-public">${esc(item.jpTerm)}</span>` : ''}
    </div>
    <h3 class="tb-term-title">${esc(item.term)}</h3>
    <p class="tb-term-trans"><strong>Bản dịch:</strong> ${esc(item.translation)}</p>
    <p class="tb-term-def">${esc(item.definition)}</p>
    <div class="tb-term-example"><strong>Ví dụ:</strong> ${esc(item.example)}</div>
    ${n ? `<div class="tb-term-foot">${link(`node/${n.id}`, 'text-link', `Xem chủ đề: ${esc(n.title)}${unlocked(n.id) ? '' : ' (chưa mở khóa)'} ${ico('arrow', 15)}`)}</div>` : ''}
  </article>`;
}

export function glossaryPage(focusId = '') {
  const query = state.glossaryQuery || '';
  const courseId = state.glossaryCourse || 'all';
  const counts = countGlossaryByCourse(glossaryTerms);
  const list = filterGlossary({query, courseId, items: glossaryTerms});
  const tabs = [['all', 'Tất cả môn'], ...courses.map(c => [c.id, `${c.code} · ${c.name}`])];

  const controls = `<section class="node-step">
    <h2>Từ điển thuật ngữ chuyên ngành</h2>
    <p class="muted">Tra cứu thuật ngữ, bản dịch tiếng Việt/tiếng Nhật, định nghĩa và ví dụ thực tế theo từng môn học.</p>
    <div class="tb-glossary-bar">
      <label class="searchbox wide">${ico('search', 20)}
        <input id="tb-glossary-search" type="search" value="${esc(query)}" placeholder="Tìm thuật ngữ, bản dịch hoặc từ khóa (VD: Socket, Overfitting, 過学習, luong byte...)" aria-label="Tra cứu thuật ngữ">
      </label>
    </div>
    <div class="tb-search-filters" role="group" aria-label="Lọc thuật ngữ theo môn học">
      ${tabs.map(([id, label]) => `<button type="button" class="tb-filter-btn ${id === courseId ? 'is-active' : ''}" data-action="tb-glossary-course" data-course="${esc(id)}" aria-pressed="${id === courseId}">${esc(label)} <span>${counts[id] || 0}</span></button>`).join('')}
      ${(query.trim() || courseId !== 'all') ? '<button type="button" class="text-link" data-action="tb-glossary-reset">Đặt lại</button>' : ''}
    </div>
  </section>`;

  if (!list.length) {
    return `${controls}<section class="node-step">
      ${empty('book', 'Không tìm thấy thuật ngữ phù hợp', 'Thử từ khóa khác hoặc chuyển bộ lọc sang "Tất cả môn".',
        '<button type="button" class="btn btn-ghost" data-action="tb-glossary-reset">Xem tất cả thuật ngữ</button>')}
    </section>`;
  }

  return `${controls}<section class="node-step">
    <div class="tb-search-summary"><strong>Hiển thị ${list.length} / ${glossaryTerms.length} thuật ngữ</strong><span class="muted">Dữ liệu mẫu phủ đủ 4 môn học</span></div>
    <div class="tb-term-grid">${list.map(item => termCard(item, item.id === focusId)).join('')}</div>
  </section>`;
}
