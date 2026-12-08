import {courses, getCourse, getNode, nodes} from '../core/catalog.js';
import {formulaList} from '../core/vinh-formulas.js';
import {unlocked, state} from '../core/store.js';
import {formatDate, options, esc, link} from './helpers.js';

const kindLabels = {note: 'Ghi chú', formula: 'Công thức', node: 'Node'};
const statusLabels = {online: 'Online · Máy chủ đã phản hồi', offline: 'Offline · Đang dùng nội dung đã tải',
  syncing: 'Đang kiểm tra và cập nhật nội dung', error: 'Có lỗi kết nối hoặc cập nhật', unknown: 'Chưa kiểm tra máy chủ'};
const includes = (record, query) => {
  const text = JSON.stringify([record.title, record.payload, record.courseId, record.nodeId]).toLocaleLowerCase('vi');
  return text.includes(query.trim().toLocaleLowerCase('vi'));
};
const downloaded = (kind, id) => state.offline.items.some(item => item.kind === kind && item.id === id);

function detailPage(record) {
  if (!record) return `<div class="pl-error" role="alert"><p>Nội dung chưa được tải, đã bị xóa hoặc không thuộc tài khoản hiện tại.</p>${link('learning/offline', 'btn btn-soft', 'Về thư viện offline')}</div>`;
  const payload = record.payload || {};
  const content = record.kind === 'note'
    ? `<p class="muted">${esc(payload.courseName || getCourse(record.courseId)?.name || record.courseId)}${record.nodeId ? ` · ${esc(payload.nodeTitle || getNode(record.nodeId)?.title || record.nodeId)}` : ''}</p><pre>${esc(payload.content || '')}</pre>`
    : record.kind === 'node'
      ? `<p>${esc(payload.summary || 'Chưa có nội dung tóm tắt.')}</p>${payload.pitfall ? `<aside class="pl-pitfall"><strong>Lưu ý</strong><p>${esc(payload.pitfall)}</p></aside>` : ''}${(payload.flash || []).map((card, i) => `<details class="sr-flash"><summary>Flash-check ${i + 1} · ${esc(card.q)}</summary><p>${esc(card.a)}</p></details>`).join('')}`
      : `<p><strong>${esc(payload.expression || '')}</strong></p><p>${esc(payload.topic || '')}</p>
        <ul>${(payload.variables || []).map(([symbol, meaning]) => `<li><code>${esc(symbol)}</code> · ${esc(meaning)}</li>`).join('')}</ul>
        <p>${esc(payload.conditions || '')}</p>`;
  return `<article class="pl-offline-detail"><header><p class="muted">${esc(kindLabels[record.kind])} · ${esc(payload.courseName || getCourse(record.courseId)?.name || record.courseId)}</p>
    <h2>${esc(record.title)}</h2><small class="muted">Đã tải ${esc(formatDate(record.cachedAt))}</small></header>
    ${content}
    ${record.nodeId ? link(`node/${record.nodeId}`, 'btn btn-soft', 'Mở Node khi có kết nối') : ''}
    ${link('learning/offline', 'btn btn-ghost', 'Quay lại nội dung đã tải')}
  </article>`;
}

function candidateLists(model) {
  const courseId = model.courseId;
  const query = model.query;
  const allowedCourse = id => courseId === 'all' || id === courseId;
  const notes = model.availableNotes.filter(note => allowedCourse(note.courseId) && includes({title: note.title, payload: note.content, courseId: note.courseId, nodeId: note.nodeId}, query));
  const formulas = formulaList.filter(formula => courses.some(course => course.id === formula.courseId) &&
    allowedCourse(formula.courseId) && includes({title: formula.name, payload: formula, courseId: formula.courseId, nodeId: formula.nodeId}, query));
  const topics = nodes.filter(node => unlocked(node.id) && allowedCourse(node.courseId) && includes({title: node.title, payload: [node.summary, node.pitfall, node.flash], courseId: node.courseId, nodeId: node.id}, query));
  return {notes, formulas, topics};
}

function candidateRow(kind, item, id, title, courseId, nodeId = '') {
  const saved = downloaded(kind, id);
  return `<li><div><strong>${esc(title)}</strong><small>${esc(getCourse(courseId)?.name || courseId)}${nodeId ? ` · ${esc(getNode(nodeId)?.title || nodeId)}` : ''}</small></div>
    <button class="btn btn-soft" type="button" data-action="offline-save" data-kind="${kind}" data-id="${esc(id)}">${saved ? 'Cập nhật bản tải' : 'Tải offline'}</button></li>`;
}

function savedList(model) {
  const list = model.items.filter(item => (model.kind === 'all' || item.kind === model.kind) &&
    (model.courseId === 'all' || item.courseId === model.courseId) && includes(item, model.query));
  if (model.status !== 'ready') return '';
  return list.length ? `<ul class="pl-offline-list">${list.map(item => `<li><div>
    ${link(`learning/offline/${item.kind}/${encodeURIComponent(item.id)}`, 'text-link', esc(item.title))}
    <small>${esc(kindLabels[item.kind])} · ${esc(getCourse(item.courseId)?.name || item.courseId)} · Tải ${esc(formatDate(item.cachedAt))}</small>
    </div><button class="btn btn-ghost" type="button" data-action="offline-delete" data-kind="${esc(item.kind)}" data-id="${esc(item.id)}">Xóa bản offline</button></li>`).join('')}</ul>`
    : '<p class="pl-empty">Chưa có nội dung offline phù hợp. Hãy tải nội dung bạn cần từ danh sách bên dưới.</p>';
}

export function offlineLearningPage() {
  const model = state.offline;
  const [, , kind, id] = state.segments;
  if (kind && id) return `<section class="node-step pl-offline">${detailPage(model.detail)}</section>`;
  const candidates = candidateLists(model);
  const loading = model.status === 'loading' ? '<p class="pl-status" role="status">Đang đọc thư viện offline…</p>' : '';
  const error = model.error ? `<div class="pl-error" role="alert"><p>${esc(model.error)}</p></div>` : '';
  const notes = candidates.notes.length ? candidates.notes.map(note => candidateRow('note', note, note.id, note.title, note.courseId, note.nodeId)).join('') : '<li class="pl-empty">Không có ghi chú online phù hợp để tải.</li>';
  const formulas = candidates.formulas.length ? candidates.formulas.map(formula => candidateRow('formula', formula, formula.id, formula.name, formula.courseId, formula.nodeId)).join('') : '<li class="pl-empty">Không có công thức phù hợp.</li>';
  const topics = candidates.topics.length ? candidates.topics.map(node => candidateRow('node', node, node.id, node.title, node.courseId, node.id)).join('') : '<li class="pl-empty">Không có Node đang mở phù hợp để tải.</li>';
  const connection = model.syncing || model.connection === 'syncing' ? 'syncing'
    : model.connection === 'online' ? 'online' : model.connection === 'offline' ? 'offline'
      : model.connection === 'error' ? 'error' : 'unknown';
  return `<section class="node-step pl-offline">
    <header class="pl-page-head"><div><h2>オフライン学習</h2><p class="muted">${esc(statusLabels[connection])}</p>
      <small class="muted">Service Worker: ${esc(model.serviceWorker === 'ready' ? 'sẵn sàng' : model.serviceWorker === 'error' ? 'không khả dụng' : model.serviceWorker === 'unsupported' ? 'trình duyệt không hỗ trợ' : 'đang khởi tạo')}
      ${model.lastChecked ? ` · Kiểm tra gần nhất ${esc(formatDate(model.lastChecked))}` : ''}</small>
    </div><button class="btn btn-soft" type="button" data-action="offline-refresh">Kiểm tra kết nối và cập nhật</button></header>
    ${loading}${error}
    <div class="pl-offline-filters">
      <label class="searchbox"><input id="offline-search" type="search" value="${esc(model.query)}" placeholder="Tìm trong nội dung đã tải và danh sách" aria-label="Tìm nội dung offline"></label>
      <select id="offline-course" aria-label="Lọc theo môn">${options([['all', 'Tất cả môn học'], ...courses.map(course => [course.id, `${course.code} · ${course.name}`])], model.courseId)}</select>
      <select id="offline-kind" aria-label="Lọc nội dung đã tải">${options([['all', 'Tất cả loại'], ...Object.entries(kindLabels)], model.kind)}</select>
    </div>
    <section><h3>Nội dung đã tải (${model.items.length})</h3>${savedList(model)}</section>
    <section class="pl-offline-candidates"><h3>Tải nội dung đã chọn</h3>
      <details open><summary>Ghi chú cá nhân</summary><ul>${notes}</ul></details>
      <details><summary>Công thức học tập</summary><ul>${formulas}</ul></details>
      <details><summary>Node kiến thức đang mở</summary><ul>${topics}</ul></details>
    </section>
  </section>`;
}
