/** Giao diện No.8 — So sánh tài liệu cùng chủ đề (Nguyễn Quang Vinh, Team B). */
import {getCourse, getNode, nodes} from '../core/catalog.js';
import {state} from '../core/store.js';
import {
  COMPARE_CRITERIA,
  MAX_COMPARE,
  MIN_COMPARE,
  comparableNodes,
  materialsForNode,
  pickCompareItems
} from '../core/vinh-compare.js';
import {documentLink, empty, esc, link, options} from './helpers.js';
import {ico} from './icons.js';

function nodeOptionLabel(n) {
  const c = getCourse(n.courseId);
  const count = materialsForNode(n).length;
  return `${c ? `${c.code} · ${c.name}` : 'Môn học'} — ${n.title} (${count} tài liệu)`;
}

/** Đồng bộ chủ đề đang xem và danh sách mặc định 2 tài liệu khi người dùng chuyển chủ đề. */
function resolveSelection(routeNodeId, pool) {
  const validIds = new Set(pool.map(n => n.id));
  const desired = (routeNodeId && validIds.has(routeNodeId))
    ? routeNodeId
    : (state.compareNodeId && validIds.has(state.compareNodeId) ? state.compareNodeId : (pool[0]?.id || ''));

  const node = getNode(desired);
  const materials = materialsForNode(node);

  if (state.compareNodeId !== desired) {
    state.compareNodeId = desired;
    state.compareSelected = materials.slice(0, MIN_COMPARE).map(m => m.id);
  } else if (state.compareSelected === null) {
    state.compareSelected = materials.slice(0, MIN_COMPARE).map(m => m.id);
  }
  return {node, materials, selectedIds: state.compareSelected || []};
}

function selectorItem(m, checked, disabled) {
  return `<button type="button" class="tb-pick-card ${checked ? 'is-selected' : ''}" data-action="tb-compare-toggle" data-id="${esc(m.id)}" aria-pressed="${checked}" ${disabled ? 'disabled' : ''}>
    <span class="tb-pick-check" aria-hidden="true">${checked ? ico('check', 16) : ''}</span>
    <span class="tb-pick-body">
      <strong>${esc(m.title)}</strong>
      <small class="muted">${esc(m.level)} · ${esc(m.language)} · ${esc(m.duration)}${m.fromNode ? '' : ' · Tài liệu tham khảo bổ sung'}</small>
    </span>
  </button>`;
}

function comparisonTable(items) {
  const headers = items.map(m => `<th>
    <div class="tb-cmp-colhead">
      <strong>${esc(m.title)}</strong>
      <span class="tag">${esc(m.level)}</span>
      ${(m.url || m.filePath) ? documentLink(m, 'text-link tb-cmp-open', `Mở tài liệu ${ico('external', 15)}`) : ''}
    </div>
  </th>`).join('');

  const rows = COMPARE_CRITERIA.map(([key, label]) => `<tr>
    <th scope="row">${esc(label)}</th>
    ${items.map(m => `<td>${esc(m[key] || 'Chưa có thông tin')}</td>`).join('')}
  </tr>`).join('');

  return `<section class="node-step">
    <h2>Bảng so sánh theo tiêu chí chuẩn</h2>
    <p class="muted">Đối chiếu trực tiếp ${items.length} tài liệu cùng chủ đề theo 6 tiêu chí học tập.</p>
    <div class="tb-cmp-wrap">
      <table class="tb-cmp-table">
        <thead><tr><th scope="col">Tiêu chí</th>${headers}</tr></thead>
        <tbody>${rows}</tbody>
      </table>
    </div>
  </section>`;
}

function highlightsSection(items) {
  return `<section class="node-step">
    <h2>Ưu điểm &amp; đối tượng phù hợp</h2>
    <p class="muted">Gợi ý chọn nhanh tài liệu hợp với mục tiêu và nền tảng hiện tại của bạn.</p>
    <div class="tb-cmp-highlights" style="--cols:${items.length}">
      ${items.map(m => `<article class="tb-cmp-card">
        <header>
          <strong>${esc(m.title)}</strong>
          <span class="tag">${esc(m.level)}</span>
        </header>
        <div class="tb-cmp-block">
          <h3>Ưu điểm nổi bật</h3>
          <ul class="tb-pros">${(m.pros || []).map(p => `<li>${ico('check', 16)}<span>${esc(p)}</span></li>`).join('')}</ul>
        </div>
        <div class="tb-cmp-audience">
          <h3>Đối tượng phù hợp</h3>
          <p>${esc(m.audience || 'Sinh viên đang theo học chủ đề này.')}</p>
        </div>
      </article>`).join('')}
    </div>
  </section>`;
}

export function comparePage(routeNodeId) {
  const pool = comparableNodes(nodes);
  if (!pool.length) {
    return `<section class="node-step">${empty('book', 'Chưa có chủ đề nào đủ tài liệu để so sánh', 'Cần ít nhất 2 tài liệu trong cùng một chủ đề.')}</section>`;
  }

  const {node, materials, selectedIds} = resolveSelection(routeNodeId, pool);
  const picked = pickCompareItems(materials, selectedIds);
  const atLimit = picked.items.length >= MAX_COMPARE;
  const course = getCourse(node.courseId);

  const selector = `<section class="node-step">
    <h2>So sánh tài liệu cùng chủ đề</h2>
    <p class="muted">Chọn <strong>${MIN_COMPARE}–${MAX_COMPARE} tài liệu</strong> trong cùng một chủ đề để đối chiếu tiêu chí, ưu điểm và đối tượng phù hợp.</p>
    <div class="tb-cmp-bar">
      <div class="field">
        <label for="tb-compare-node">Chủ đề (Node) cần so sánh</label>
        <select id="tb-compare-node">${options(pool.map(n => [n.id, nodeOptionLabel(n)]), node.id)}</select>
      </div>
      <div class="tb-cmp-bar-actions">
        ${link(`node/${node.id}`, 'btn btn-soft', `Về Node ${ico('arrow', 16)}`)}
      </div>
    </div>
    <div class="tb-cmp-status">
      <span><strong>${esc(course?.code || '')} · ${esc(node.title)}</strong> — Đã chọn <strong>${picked.items.length}/${MAX_COMPARE}</strong> tài liệu</span>
      <span class="row">
        <button type="button" class="text-link" data-action="tb-compare-reset">Chọn mặc định (${MIN_COMPARE})</button>
        <button type="button" class="text-link" data-action="tb-compare-clear">Bỏ chọn hết</button>
      </span>
    </div>
    ${atLimit ? `<p class="note">Đã đạt mức tối đa ${MAX_COMPARE} tài liệu. Bấm bỏ chọn 1 tài liệu nếu muốn đổi sang tài liệu khác.</p>` : ''}
    <div class="tb-pick-grid">
      ${materials.map(m => {
        const isChecked = picked.items.some(x => x.id === m.id);
        return selectorItem(m, isChecked, !isChecked && atLimit);
      }).join('')}
    </div>
  </section>`;

  if (!picked.ready) {
    return `${selector}<section class="node-step">
      ${empty('book', `Hãy chọn từ ${MIN_COMPARE} đến ${MAX_COMPARE} tài liệu để bắt đầu so sánh`,
        `Hiện bạn mới chọn ${picked.items.length} tài liệu. Bấm vào thêm ${MIN_COMPARE - picked.items.length} tài liệu ở phía trên để hiện bảng so sánh.`,
        '<button type="button" class="btn btn-primary" data-action="tb-compare-reset">Chọn nhanh 2 tài liệu đầu</button>')}
    </section>`;
  }

  return `${selector}${comparisonTable(picked.items)}${highlightsSection(picked.items)}`;
}
