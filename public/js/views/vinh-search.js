/** Giao diện No.5 — Tìm kiếm xuyên môn (Nguyễn Quang Vinh, Team B). */
import {courses, nodes} from '../core/catalog.js';
import {state, unlocked} from '../core/store.js';
import {SEARCH_TYPES, QUICK_TERMS, countByType, crossSearch, normalizeText} from '../core/vinh-search.js';
import {empty, esc, options} from './helpers.js';
import {ico} from './icons.js';

/** Tô sáng từ khóa khớp trong văn bản sau khi đã escape chống XSS. */
function highlightText(text, query) {
  const raw = String(text ?? '');
  const tokens = normalizeText(query).split(' ').filter(t => t.length >= 2);
  if (!raw || !tokens.length) return esc(raw);

  // Ánh xạ vị trí giữa chuỗi gốc và chuỗi bỏ dấu để tô sáng chính xác chữ có dấu tiếng Việt.
  const chars = [...raw];
  const map = [];
  let norm = '';
  for (let i = 0; i < chars.length; i++) {
    const piece = normalizeText(chars[i]);
    for (let k = 0; k < piece.length; k++) {
      norm += piece[k];
      map.push(i);
    }
  }

  const marks = new Array(chars.length).fill(false);
  for (const token of tokens) {
    let from = 0;
    while (from < norm.length) {
      const idx = norm.indexOf(token, from);
      if (idx < 0) break;
      const start = map[idx];
      const end = map[idx + token.length - 1];
      for (let p = start; p <= end; p++) marks[p] = true;
      from = idx + token.length;
    }
  }

  let out = '';
  let open = false;
  for (let i = 0; i < chars.length; i++) {
    if (marks[i] && !open) { out += '<mark>'; open = true; }
    if (!marks[i] && open) { out += '</mark>'; open = false; }
    out += esc(chars[i]);
  }
  if (open) out += '</mark>';
  return out;
}

function resultCard(item, query) {
  const isLocked = item.nodeId && !unlocked(item.nodeId);
  const badgeStyle = `--c:${esc(item.courseColor)};--s:${esc(item.courseSoft)}`;
  const destLabel = item.nodeTitle
    ? `Đi tới Node: ${item.nodeTitle}${isLocked ? ' (chưa mở khóa)' : ''}`
    : `Đi tới môn ${item.courseName}`;

  return `<article class="tb-search-card">
    <a class="tb-search-link" href="#/${esc(item.href)}">
      <div class="tb-search-meta">
        <span class="tag tb-type-${esc(item.type)}">${esc(item.typeLabel)}</span>
        <span class="tb-course-pill" style="${badgeStyle}">${esc(item.courseCode ? `${item.courseCode} · ` : '')}${esc(item.courseName)}</span>
        ${isLocked ? `<span class="tag tag-public">${ico('lock', 14)} Chưa mở khóa</span>` : ''}
      </div>
      <strong class="tb-search-title">${highlightText(item.title, query)}</strong>
      ${item.subtitle ? `<p class="tb-search-sub">${highlightText(item.subtitle, query)}</p>` : ''}
      ${item.expression ? `<div class="tb-formula-box"><code>${highlightText(item.expression, query)}</code></div>` : ''}
      ${item.snippet ? `<p class="tb-search-snippet">${highlightText(item.snippet, query)}</p>` : ''}
      <span class="tb-search-cta">${esc(destLabel)} ${ico('arrow', 16)}</span>
    </a>
  </article>`;
}

export function crossSearchPage() {
  const query = state.crossQuery || '';
  const type = state.crossType || 'all';
  const courseId = state.crossCourse || 'all';

  const allMatches = crossSearch({query, type: 'all', courseId, courses, nodes});
  const counts = countByType(allMatches);
  const shown = type === 'all' ? allMatches : allMatches.filter(item => item.type === type);
  const courseOpts = options([['all', 'Tất cả môn học'], ...courses.map(c => [c.id, `${c.code} · ${c.name}`])], courseId);

  const controls = `<section class="node-step">
    <h2>Tìm kiếm xuyên môn</h2>
    <p class="muted">Tra cứu đồng thời khái niệm, công thức, thuật ngữ chuyên ngành, tài liệu và nội dung Node trên tất cả các môn học.</p>
    <div class="tb-search-bar">
      <label class="searchbox wide">${ico('search', 20)}
        <input id="tb-cross-search" type="search" value="${esc(query)}" placeholder="Nhập khái niệm, công thức, thuật ngữ (VD: TCP, Precision, Ridge, MQTT, ADC...)" aria-label="Tìm kiếm xuyên môn">
      </label>
      <select id="tb-search-course" class="tb-search-select" aria-label="Lọc theo môn học">${courseOpts}</select>
    </div>
    <div class="chips" aria-label="Từ khóa gợi ý">
      ${QUICK_TERMS.map(term => `<button type="button" class="chip" data-action="tb-search-preset" data-term="${esc(term)}">${esc(term)}</button>`).join('')}
    </div>
    ${query.trim() ? `<div class="tb-search-filters" role="group" aria-label="Lọc theo loại nội dung">
      ${SEARCH_TYPES.map(([key, label]) => `<button type="button" class="tb-filter-btn ${key === type ? 'is-active' : ''}" data-action="tb-search-type" data-type="${esc(key)}" aria-pressed="${key === type}">${esc(label)} <span>${counts[key] ?? 0}</span></button>`).join('')}
      <button type="button" class="text-link" data-action="tb-search-reset">Xóa tìm kiếm</button>
    </div>` : ''}
  </section>`;

  if (!query.trim()) {
    return `${controls}<section class="node-step">
      ${empty('search', 'Nhập từ khóa để tìm kiếm xuyên môn', 'Bạn có thể tìm tiếng Việt có dấu hoặc không dấu (ví dụ: "hoi quy", "luong tcp", "do phan giai adc").')}
    </section>`;
  }

  if (!shown.length) {
    return `${controls}<section class="node-step">
      ${empty('search', `Không tìm thấy kết quả cho "${esc(query.trim())}"`, 'Thử từ khóa ngắn hơn, đổi sang "Tất cả môn học" hoặc chọn lại loại nội dung.',
        '<button type="button" class="btn btn-ghost" data-action="tb-search-reset">Đặt lại bộ lọc</button>')}
    </section>`;
  }

  return `${controls}<section class="node-step">
    <div class="tb-search-summary"><strong>Tìm thấy ${shown.length} kết quả</strong><span class="muted">Bấm vào từng mục để mở nội dung tương ứng</span></div>
    <div class="tb-search-list">${shown.map(item => resultCard(item, query)).join('')}</div>
  </section>`;
}
