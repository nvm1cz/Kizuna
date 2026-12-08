/** Giao diện No.14 — Tuyển tập công thức theo môn (Nguyễn Quang Vinh, Team B). */
import {courses, getCourse, getNode} from '../core/catalog.js';
import {state, unlocked} from '../core/store.js';
import {filterFormulas, formulaList, formulaTopics} from '../core/vinh-formulas.js';
import {empty, esc, link, options} from './helpers.js';
import {ico} from './icons.js';

function formulaCard(item, highlighted) {
  const c = getCourse(item.courseId);
  const n = getNode(item.nodeId);
  const badgeStyle = `--c:${esc(c?.color || '#5978d8')};--s:${esc(c?.soft || '#eaf0ff')}`;

  return `<article class="tb-formula-card ${highlighted ? 'is-focused' : ''}" id="formula-${esc(item.id)}">
    <div class="tb-search-meta">
      <span class="tb-course-pill" style="${badgeStyle}">${esc(c ? `${c.code} · ${c.name}` : item.courseId)}</span>
      <span class="tag tb-type-formula">${esc(item.topic)}</span>
    </div>
    <h3 class="tb-term-title">${esc(item.name)}</h3>
    <div class="tb-math-display" aria-label="${esc(item.expression)}">${item.mathml || `<code>${esc(item.expression)}</code>`}</div>
    <div class="tb-var-block">
      <strong>Ý nghĩa biến số</strong>
      <ul class="tb-var-list">
        ${(item.variables || []).map(([sym, meaning]) => `<li><code>${esc(sym)}</code><span>${esc(meaning)}</span></li>`).join('')}
      </ul>
    </div>
    <div class="tb-cond-box"><strong>Điều kiện áp dụng:</strong> ${esc(item.conditions)}</div>
    ${n ? `<div class="tb-term-foot">${link(`node/${n.id}`, 'text-link', `Ôn lại Node: ${esc(n.title)}${unlocked(n.id) ? '' : ' (chưa mở khóa)'} ${ico('arrow', 15)}`)}</div>` : ''}
  </article>`;
}

export function formulasPage(focusId = '') {
  const query = state.formulaQuery || '';
  const courseId = state.formulaCourse || 'all';
  const topics = formulaTopics(courseId, formulaList);
  const topic = topics.includes(state.formulaTopic) ? state.formulaTopic : 'all';
  const list = filterFormulas({query, courseId, topic, items: formulaList});

  const courseOpts = options([['all', 'Tất cả môn học'], ...courses.map(c => [c.id, `${c.code} · ${c.name}`])], courseId);
  const topicOpts = options([['all', 'Tất cả chủ đề'], ...topics.map(t => [t, t])], topic);

  const controls = `<section class="node-step">
    <h2>Tuyển tập công thức theo môn</h2>
    <p class="muted">Tra cứu công thức hiển thị bằng ký hiệu toán học kèm ý nghĩa từng biến số và điều kiện áp dụng.</p>
    <div class="tb-formula-controls">
      <label class="searchbox wide">${ico('search', 20)}
        <input id="tb-formula-search" type="search" value="${esc(query)}" placeholder="Tìm tên công thức, ký hiệu hoặc biến (VD: Precision, Ridge, Nyquist, BDP, ADC...)" aria-label="Tìm công thức">
      </label>
      <select id="tb-formula-course" class="tb-search-select" aria-label="Lọc công thức theo môn học">${courseOpts}</select>
      <select id="tb-formula-topic" class="tb-search-select" aria-label="Lọc công thức theo chủ đề">${topicOpts}</select>
    </div>
    ${(query.trim() || courseId !== 'all' || topic !== 'all') ? `<div class="tb-search-filters">
      <button type="button" class="text-link" data-action="tb-formula-reset">Đặt lại bộ lọc</button>
    </div>` : ''}
  </section>`;

  if (!list.length) {
    return `${controls}<section class="node-step">
      ${empty('search', 'Không tìm thấy công thức phù hợp', 'Thử từ khóa khác hoặc chọn lại "Tất cả môn học" / "Tất cả chủ đề".',
        '<button type="button" class="btn btn-ghost" data-action="tb-formula-reset">Xem tất cả công thức</button>')}
    </section>`;
  }

  return `${controls}<section class="node-step">
    <div class="tb-search-summary"><strong>Hiển thị ${list.length} / ${formulaList.length} công thức</strong><span class="muted">Phân loại theo môn học và chủ đề</span></div>
    <div class="tb-formula-grid">${list.map(item => formulaCard(item, item.id === focusId)).join('')}</div>
  </section>`;
}
