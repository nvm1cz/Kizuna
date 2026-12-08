import {courses, getCourse, getNode, nodes} from '../core/catalog.js';
import {state} from '../core/store.js';
import {filterNotes} from '../core/personal-notes.js';
import {formatDate, options, esc, link} from './helpers.js';

const nodeLabel = id => getNode(id)?.title || '';
const isDownloaded = id => state.offline.items.some(item => item.kind === 'note' && item.id === id);

function noteEditor(note) {
  const courseId = note?.courseId || state.personalNotes.courseId !== 'all' && state.personalNotes.courseId || '';
  const nodeOptions = options(nodes.filter(node => node.courseId === courseId).map(node => [node.id, node.title]), note?.nodeId, 'Không liên kết Node');
  return `<form class="pl-note-form" data-form="personal-note">
    <input type="hidden" name="id" value="${esc(note?.id || '')}">
    <label>Tiêu đề<input name="title" value="${esc(note?.title || '')}" maxlength="160" required></label>
    <label>Nội dung<textarea name="content" rows="9" maxlength="20000" required>${esc(note?.content || '')}</textarea></label>
    <div class="pl-note-fields">
      <label>Môn học<select id="pl-note-course" name="course" data-topics="pl-note-node" required>
        ${options(courses.map(course => [course.id, `${course.code} · ${course.name}`]), courseId, 'Chọn môn học')}
      </select></label>
      <label>Node (không bắt buộc)<select id="pl-note-node" name="node">${nodeOptions}</select></label>
    </div>
    <div class="row"><button class="btn btn-primary" type="submit">${note ? 'Lưu thay đổi' : 'Tạo ghi chú'}</button>
      <button class="btn btn-ghost" type="button" data-action="personal-note-cancel">Hủy</button></div>
  </form>`;
}

function noteDetail(note) {
  if (!note) return '<p class="muted">Chọn ghi chú để xem nội dung.</p>';
  const course = getCourse(note.courseId);
  const node = getNode(note.nodeId);
  return `<article class="pl-note-detail">
    <header><div><h2>${esc(note.title)}</h2><p class="muted">${esc(course?.name || note.courseId)}${node ? ` · ${esc(node.title)}` : ''}</p>
      <small class="muted">Cập nhật ${esc(formatDate(note.updatedAt))}</small></div></header>
    <pre>${esc(note.content)}</pre>
    <div class="row">
      ${node ? link(`node/${node.id}`, 'btn btn-soft', 'Mở Node') : ''}
      <button type="button" class="btn btn-soft" data-action="personal-note-edit" data-id="${esc(note.id)}">Chỉnh sửa</button>
      <button type="button" class="btn btn-ghost" data-action="personal-note-delete" data-id="${esc(note.id)}">Xóa</button>
      <button type="button" class="btn btn-ghost" data-action="offline-save-note" data-id="${esc(note.id)}">${isDownloaded(note.id) ? 'Cập nhật bản offline' : 'Tải ghi chú offline'}</button>
    </div>
  </article>`;
}

export function personalNotesPage() {
  const model = state.personalNotes;
  const list = filterNotes(model.items, model, {courses, nodes});
  const selected = model.items.find(note => note.id === model.selectedId);
  const editing = model.editingId === 'new' ? null : model.items.find(note => note.id === model.editingId);
  const courseFilter = options([['all', 'Tất cả môn học'], ...courses.map(course => [course.id, `${course.code} · ${course.name}`])], model.courseId);
  const filteredNodes = model.courseId === 'all' ? nodes : nodes.filter(node => node.courseId === model.courseId);
  const nodeFilter = options([['all', 'Tất cả Node'], ...filteredNodes.map(node => [node.id, `${getCourse(node.courseId)?.name || ''} · ${node.title}`])], model.nodeId);
  const loading = model.status === 'loading' ? '<p class="pl-status" role="status">Đang tải ghi chú…</p>' : '';
  const error = model.status === 'error'
    ? `<div class="pl-error" role="alert"><p>${esc(model.error)}</p><button class="btn btn-soft" type="button" data-action="personal-notes-retry">Thử lại</button></div>`
    : '';
  return `<section class="node-step pl-notes">
    <header class="pl-page-head"><div><h2>個人学習ノート</h2><p class="muted">Ghi chú riêng tư của bạn; chỉ chủ tài khoản mới xem và chỉnh sửa được.</p></div>
      <button class="btn btn-primary" type="button" data-action="personal-note-new">Tạo ghi chú</button>
    </header>
    <div class="pl-note-filters">
      <label class="searchbox"><input id="personal-note-search" type="search" value="${esc(model.query)}" placeholder="Tìm tiêu đề, nội dung, môn hoặc Node" aria-label="Tìm ghi chú"></label>
      <select id="personal-note-course-filter" aria-label="Lọc ghi chú theo môn">${courseFilter}</select>
      <select id="personal-note-node-filter" aria-label="Lọc ghi chú theo Node">${nodeFilter}</select>
    </div>
    ${loading}${error}
    ${model.editingId !== null ? `<section class="pl-note-editor"><h3>${editing ? 'Chỉnh sửa ghi chú' : 'Ghi chú mới'}</h3>${noteEditor(editing)}</section>` : ''}
    <p class="pl-count">${list.length} / ${model.items.length} ghi chú</p>
    ${list.length ? `<div class="pl-note-layout">
      <ul class="pl-note-list">${list.map(note => `<li>
        <button type="button" class="pl-note-pick${note.id === model.selectedId ? ' is-selected' : ''}" data-action="personal-note-select" data-id="${esc(note.id)}">
          <strong>${esc(note.title)}</strong><span>${esc(note.content.slice(0, 120))}${note.content.length > 120 ? '…' : ''}</span>
          <small>${esc(getCourse(note.courseId)?.name || note.courseId)}${note.nodeId ? ` · ${esc(nodeLabel(note.nodeId))}` : ''} · ${esc(formatDate(note.updatedAt))}</small>
        </button>
      </li>`).join('')}</ul>
      <div class="pl-note-view">${noteDetail(selected)}</div>
    </div>` : model.status === 'ready'
      ? `<p class="pl-empty">${model.items.length ? 'Không tìm thấy ghi chú phù hợp.' : 'Bạn chưa có ghi chú nào. Hãy tạo ghi chú đầu tiên.'}</p>`
      : ''}
  </section>`;
}
