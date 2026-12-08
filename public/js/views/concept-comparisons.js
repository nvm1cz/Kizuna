import {getNode} from '../core/catalog.js';
import {conceptComparisons} from '../core/concept-comparisons.js';
import {empty, esc, link} from './helpers.js';

const criteria = [
  ['characteristics', 'Đặc điểm'],
  ['application', 'Cách áp dụng'],
  ['example', 'Ví dụ']
];

function comparison({id, title, concepts, nodeIds}) {
  const related = nodeIds.map(getNode).filter(Boolean);
  const headingId = `tb-concepts-${id}`;
  return `<section class="node-step tb-concept" aria-labelledby="${esc(headingId)}">
    <h3 id="${esc(headingId)}">${esc(title)}</h3>
    <div class="tb-cmp-wrap tb-concept-wrap" tabindex="0" role="region" aria-labelledby="${esc(headingId)}">
      <table class="tb-cmp-table tb-concept-table" aria-labelledby="${esc(headingId)}">
        <thead>
          <tr><th scope="col">Tiêu chí</th>${concepts.map(concept => `<th scope="col">${esc(concept.name)}</th>`).join('')}</tr>
        </thead>
        <tbody>${criteria.map(([key, label]) => `<tr><th scope="row">${label}</th>${concepts.map(concept => `<td>${esc(concept[key])}</td>`).join('')}</tr>`).join('')}</tbody>
      </table>
    </div>
    ${related.length ? `<div class="row tb-concept-links"><span class="muted">Chủ đề liên quan</span>${related.map(node => link(`node/${node.id}`, 'text-link', esc(node.title))).join('')}</div>` : ''}
  </section>`;
}

export function conceptComparisonsPage(nodeId) {
  const list = nodeId ? conceptComparisons.filter(item => item.nodeIds.includes(nodeId)) : conceptComparisons;
  const node = getNode(nodeId);
  return `<section class="node-step tb-concept-head">
    <div><h2>So sánh khái niệm</h2>${node ? `<p class="muted">Chủ đề ${esc(node.title)}</p>` : ''}</div>
    ${nodeId ? link('team-b/concepts', 'btn btn-soft', 'Xem tất cả khái niệm') : ''}
  </section>
  ${list.length ? list.map(comparison).join('') : `<section class="node-step">${empty('book', 'Chưa có bảng so sánh cho chủ đề này')}</section>`}`;
}
