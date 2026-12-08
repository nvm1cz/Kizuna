import {courses, getCourse, getNode} from '../core/catalog.js';
import {filterNotes, validateNoteDraft} from '../core/personal-notes.js';
import {deleteOfflineRecord, listOfflineRecords, saveOfflineRecord} from '../core/offline-store.js';
import {state} from '../core/store.js';
import {runtime} from './runtime.js';
import {notify, render} from './render.js';

let requestToken = 0;
const ownerId = () => state.user?.id;
const onNotesPage = () => state.route === 'learning' && state.segments[1] === 'notes';

const offlineNote = (owner, note) => saveOfflineRecord(owner, {
  kind: 'note', id: note.id, courseId: note.courseId, nodeId: note.nodeId,
  title: note.title, updatedAt: note.updatedAt,
  payload: {title: note.title, content: note.content, courseId: note.courseId, nodeId: note.nodeId,
    courseName: getCourse(note.courseId)?.name || note.courseId, nodeTitle: getNode(note.nodeId)?.title || ''}
});

export async function loadPersonalNotes() {
  const owner = ownerId();
  if (!owner) return;
  const token = ++requestToken;
  Object.assign(state.personalNotes, {owner, status: 'loading', error: ''});
  render();
  try {
    const [items, offlineItems] = await Promise.all([
      runtime.backend.personalNotes(),
      listOfflineRecords(owner)
    ]);
    if (ownerId() !== owner || token !== requestToken) return;
    if (!Array.isArray(items)) throw new Error('Máy chủ trả về danh sách ghi chú không hợp lệ.');
    const selectedId = items.some(note => note.id === state.personalNotes.selectedId)
      ? state.personalNotes.selectedId : items[0]?.id || '';
    Object.assign(state.personalNotes, {items, selectedId, status: 'ready', error: ''});
    Object.assign(state.offline, {owner, items: offlineItems});
    state.offline.connection = 'online';
  } catch (error) {
    if (ownerId() !== owner || token !== requestToken) return;
    Object.assign(state.personalNotes, {status: 'error', error: error.message || 'Không tải được ghi chú.'});
    if (globalThis.navigator?.onLine === false) state.offline.connection = 'offline';
    else state.offline.connection = 'error';
  }
  if (onNotesPage()) render();
}

export const personalNotesSubmits = {
  'personal-note': async (data, form) => {
    const owner = ownerId();
    if (!owner) throw new Error('Bạn cần đăng nhập.');
    const courseId = String(data.get('course') || '');
    const nodeId = String(data.get('node') || '');
    const draft = validateNoteDraft({
      title: data.get('title'), content: data.get('content'), courseId, nodeId
    });
    if (!courses.some(course => course.id === courseId)) throw new Error('Môn học không hợp lệ.');
    if (nodeId && getNode(nodeId)?.courseId !== courseId) throw new Error('Node không thuộc môn học đã chọn.');
    const noteId = String(data.get('id') || '') || null;
    const saved = await runtime.backend.savePersonalNote(draft, noteId);
    if (ownerId() !== owner) throw new Error('Phiên đăng nhập đã thay đổi.');
    const items = state.personalNotes.items.filter(note => note.id !== saved.id);
    items.unshift(saved);
    Object.assign(state.personalNotes, {owner, items, selectedId: saved.id, editingId: null, status: 'ready', error: ''});
    let cacheWarning = '';
    if (state.offline.items.some(item => item.kind === 'note' && item.id === saved.id)) {
      try {
        await offlineNote(owner, saved);
        state.offline.items = await listOfflineRecords(owner);
      } catch {
        cacheWarning = ' Ghi chú online đã lưu nhưng bản offline chưa cập nhật được.';
      }
    }
    form?.reset?.();
    render();
    notify(cacheWarning ? cacheWarning.trim() : noteId ? 'Đã cập nhật ghi chú.' : 'Đã tạo ghi chú.', Boolean(cacheWarning));
  }
};

const guarded = fn => async el => {
  if (state.busy) return;
  state.busy = true;
  try { await fn(el); }
  catch (error) { notify(error.message || 'Không thực hiện được thao tác ghi chú.', true); }
  finally { state.busy = false; }
};

export const personalNotesActions = {
  'personal-notes-retry': guarded(() => loadPersonalNotes()),
  'personal-note-new': () => { state.personalNotes.editingId = 'new'; render(); },
  'personal-note-cancel': () => { state.personalNotes.editingId = null; render(); },
  'personal-note-select': el => { state.personalNotes.selectedId = el.dataset.id || ''; state.personalNotes.editingId = null; render(); },
  'personal-note-edit': el => { state.personalNotes.editingId = el.dataset.id || null; render(); },
  'personal-note-delete': guarded(async el => {
    const note = state.personalNotes.items.find(item => item.id === el.dataset.id);
    if (!note) throw new Error('Không tìm thấy ghi chú.');
    if (!window.confirm(`Xóa ghi chú “${note.title}”?`)) return;
    const owner = ownerId();
    await runtime.backend.deletePersonalNote(note.id);
    if (ownerId() !== owner) throw new Error('Phiên đăng nhập đã thay đổi.');
    state.personalNotes.items = state.personalNotes.items.filter(item => item.id !== note.id);
    state.personalNotes.selectedId = state.personalNotes.items[0]?.id || '';
    let cacheWarning = '';
    if (state.offline.items.some(item => item.kind === 'note' && item.id === note.id)) {
      try {
        await deleteOfflineRecord(owner, 'note', note.id);
        state.offline.items = await listOfflineRecords(owner);
      } catch {
        cacheWarning = ' Ghi chú online đã xóa nhưng không xóa được bản offline trên thiết bị.';
      }
    }
    render();
    notify(cacheWarning ? cacheWarning.trim() : 'Đã xóa ghi chú.', Boolean(cacheWarning));
  })
};

export function updatePersonalNoteSearch(value) {
  state.personalNotes.query = value;
}

export function updatePersonalNoteFilter(id, value) {
  if (id === 'personal-note-course-filter') {
    state.personalNotes.courseId = value || 'all';
    state.personalNotes.nodeId = 'all';
  } else if (id === 'personal-note-node-filter') state.personalNotes.nodeId = value || 'all';
  render();
}
