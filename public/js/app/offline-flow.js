import {courses, getCourse, getNode, nodes, setCatalog} from '../core/catalog.js';
import {deleteOfflineRecord, getOfflineRecord, hasOfflineContent, listOfflineRecords, saveOfflineRecord} from '../core/offline-store.js';
import {formulaList} from '../core/vinh-formulas.js';
import {state, unlocked} from '../core/store.js';
import {runtime} from './runtime.js';
import {notify, render} from './render.js';

let initialized = false;
let requestToken = 0;
const ownerId = () => state.user?.id;
const onOfflinePage = () => state.route === 'learning' && state.segments[1] === 'offline';
const refreshIfVisible = () => { if (onOfflinePage()) render(); };

function makeRecord(owner, kind, id) {
  if (kind === 'note') {
    const note = [...state.personalNotes.items, ...state.offline.availableNotes].find(item => item.id === id);
    if (!note) throw new Error('Không tìm thấy ghi chú online để tải.');
    return {
      kind, id: note.id, courseId: note.courseId, nodeId: note.nodeId, title: note.title,
      updatedAt: note.updatedAt,
      payload: {title: note.title, content: note.content, courseId: note.courseId, nodeId: note.nodeId,
        courseName: getCourse(note.courseId)?.name || note.courseId, nodeTitle: getNode(note.nodeId)?.title || ''}
    };
  }
  if (kind === 'formula') {
    const formula = formulaList.find(item => item.id === id);
    if (!formula) throw new Error('Không tìm thấy công thức để tải.');
    return {
      kind, id: formula.id, courseId: formula.courseId, nodeId: formula.nodeId, title: formula.name,
      payload: {name: formula.name, topic: formula.topic, expression: formula.expression,
        variables: formula.variables, conditions: formula.conditions,
        courseName: getCourse(formula.courseId)?.name || formula.courseId}
    };
  }
  if (kind === 'node') {
    const node = getNode(id);
    if (!node || !unlocked(id)) throw new Error('Node chưa được mở theo tiến độ hiện tại.');
    return {
      kind, id: node.id, courseId: node.courseId, nodeId: node.id, title: node.title,
      payload: {title: node.title, summary: node.summary, pitfall: node.pitfall,
        flash: (node.flash || []).map(card => ({q: String(card.q || ''), a: String(card.a || '')})),
        courseName: getCourse(node.courseId)?.name || node.courseId}
    };
  }
  throw new Error('Loại nội dung offline không hợp lệ.');
}

async function updateCachedRecords(owner, content, notes) {
  const cached = await listOfflineRecords(owner);
  const noteById = new Map(notes.map(note => [note.id, note]));
  const nodeById = new Map(content.nodes.map(node => [node.id, node]));
  const courseById = new Map(content.courses.map(course => [course.id, course]));
  let removed = 0;
  for (const old of cached) {
    let updated = null;
    if (old.kind === 'note') {
      const note = noteById.get(old.id);
      if (note) {
        updated = {
          kind: 'note', id: note.id, courseId: note.courseId, nodeId: note.nodeId, title: note.title,
          updatedAt: note.updatedAt,
          payload: {title: note.title, content: note.content, courseId: note.courseId, nodeId: note.nodeId,
            courseName: courseById.get(note.courseId)?.name || note.courseId,
            nodeTitle: content.nodes.find(node => node.id === note.nodeId)?.title || ''}
        };
      }
    } else if (old.kind === 'formula') {
      const formula = formulaList.find(item => item.id === old.id);
      if (formula && courseById.has(formula.courseId)) updated = makeRecord(owner, 'formula', formula.id);
    } else if (old.kind === 'node') {
      const node = nodeById.get(old.id);
      if (node && unlocked(node.id)) {
        updated = {
          kind: 'node', id: node.id, courseId: node.courseId, nodeId: node.id, title: node.title,
          payload: {title: node.title, summary: node.summary, pitfall: node.pitfall,
            flash: (node.flash || []).map(card => ({q: String(card.q || ''), a: String(card.a || '')})),
            courseName: courseById.get(node.courseId)?.name || node.courseId}
        };
      }
    }
    if (updated) await saveOfflineRecord(owner, updated);
    else { await deleteOfflineRecord(owner, old.kind, old.id); removed++; }
  }
  return {items: await listOfflineRecords(owner), removed};
}

export async function refreshOfflineContent(owner = ownerId()) {
  if (!owner || ownerId() !== owner) return false;
  const token = ++requestToken;
  Object.assign(state.offline, {owner, syncing: true, connection: 'syncing', error: ''});
  refreshIfVisible();
  try {
    const [content, notes] = await Promise.all([
      runtime.backend.content(), runtime.backend.personalNotes()
    ]);
    if (ownerId() !== owner || token !== requestToken) return false;
    if (!Array.isArray(content?.nodes) || !Array.isArray(content?.courses) || !Array.isArray(notes)) {
      throw new Error('Máy chủ trả về nội dung offline không hợp lệ.');
    }
    const {items, removed} = await updateCachedRecords(owner, content, notes);
    if (ownerId() !== owner || token !== requestToken) return false;
    Object.assign(state.offline, {
      owner, items, availableNotes: notes, connection: 'online', syncing: false,
      status: 'ready', error: '', lastChecked: new Date().toISOString()
    });
    if (removed) notify(`${removed} nội dung không còn khả dụng đã được gỡ khỏi thư viện offline.`);
    refreshIfVisible();
    if (state.offlineOnly) location.reload?.();
    return true;
  } catch (error) {
    if (ownerId() !== owner || token !== requestToken) return false;
    Object.assign(state.offline, {
      owner, connection: 'error', syncing: false, error: error.message || 'Không cập nhật được nội dung offline.'
    });
    refreshIfVisible();
    return false;
  }
}

export async function loadOfflineLibrary() {
  const owner = ownerId();
  if (!owner) return;
  const token = ++requestToken, [, , kind, id] = state.segments;
  Object.assign(state.offline, {owner, status: 'loading', error: ''});
  refreshIfVisible();
  try {
    const [items, detail] = await Promise.all([
      listOfflineRecords(owner),
      kind && id ? getOfflineRecord(owner, kind, decodeURIComponent(id)) : Promise.resolve(null)
    ]);
    if (ownerId() !== owner || token !== requestToken) return;
    Object.assign(state.offline, {items, detail, status: 'ready'});
  } catch (error) {
    if (ownerId() !== owner || token !== requestToken) return;
    Object.assign(state.offline, {status: 'error', error: error.message || 'Không đọc được thư viện offline.'});
  }
  refreshIfVisible();
  if (globalThis.navigator?.onLine !== false && !state.offlineOnly) await refreshOfflineContent(owner);
  else if (state.offline.status === 'ready') state.offline.connection = 'offline';
}

export function initOfflineSupport() {
  if (initialized) return;
  initialized = true;
  if (!globalThis.navigator?.serviceWorker) {
    state.offline.serviceWorker = 'unsupported';
  } else {
    navigator.serviceWorker.register('/service-worker.js').then(() => {
      state.offline.serviceWorker = 'ready';
      refreshIfVisible();
    }).catch(error => {
      state.offline.serviceWorker = 'error';
      state.offline.error = error.message || 'Không đăng ký được Service Worker.';
      refreshIfVisible();
    });
  }
  window.addEventListener('offline', () => {
    state.offline.connection = 'offline';
    state.offline.syncing = false;
    refreshIfVisible();
  });
  window.addEventListener('online', () => {
    if (ownerId()) refreshOfflineContent(ownerId());
    else { state.offline.connection = 'unknown'; refreshIfVisible(); }
  });
}

const guarded = fn => async el => {
  if (state.busy) return;
  state.busy = true;
  try { await fn(el); }
  catch (error) { notify(error.message || 'Không thực hiện được thao tác offline.', true); }
  finally { state.busy = false; }
};

export const offlineActions = {
  'offline-refresh': guarded(async () => {
    const succeeded = await refreshOfflineContent();
    if (succeeded) notify('Đã kiểm tra máy chủ và cập nhật các nội dung đã tải.');
  }),
  'offline-save': guarded(async el => {
    const owner = ownerId();
    if (!owner) throw new Error('Bạn cần đăng nhập để lưu nội dung offline.');
    const record = makeRecord(owner, String(el.dataset.kind || ''), String(el.dataset.id || ''));
    await saveOfflineRecord(owner, record);
    if (ownerId() !== owner) throw new Error('Phiên đăng nhập đã thay đổi.');
    state.offline.items = await listOfflineRecords(owner);
    notify(`Đã tải “${record.title}” để học offline.`);
    refreshIfVisible();
  }),
  'offline-save-note': guarded(async el => {
    const owner = ownerId();
    if (!owner) throw new Error('Bạn cần đăng nhập để lưu nội dung offline.');
    const record = makeRecord(owner, 'note', String(el.dataset.id || ''));
    await saveOfflineRecord(owner, record);
    if (ownerId() !== owner) throw new Error('Phiên đăng nhập đã thay đổi.');
    state.offline.items = await listOfflineRecords(owner);
    notify(`Đã tải “${record.title}” để học offline.`);
    render();
  }),
  'offline-delete': guarded(async el => {
    const kind = String(el.dataset.kind || ''), id = String(el.dataset.id || '');
    const existing = state.offline.items.find(item => item.kind === kind && item.id === id);
    if (!existing) throw new Error('Không tìm thấy nội dung offline.');
    if (!window.confirm(`Xóa “${existing.title}” khỏi thiết bị? Ghi chú trên Supabase không bị xóa.`)) return;
    const owner = ownerId();
    if (!owner) throw new Error('Bạn cần đăng nhập để xóa nội dung offline.');
    await deleteOfflineRecord(owner, kind, id);
    if (ownerId() !== owner) throw new Error('Phiên đăng nhập đã thay đổi.');
    state.offline.items = await listOfflineRecords(owner);
    if (state.offline.detail?.kind === kind && state.offline.detail?.id === id) state.offline.detail = null;
    notify('Đã xóa bản offline khỏi thiết bị.');
    render();
  })
};

export function updateOfflineFilter(id, value) {
  if (id === 'offline-search') state.offline.query = value;
  else if (id === 'offline-course') state.offline.courseId = courses.some(course => course.id === value) ? value : 'all';
  else if (id === 'offline-kind') state.offline.kind = ['all', 'note', 'formula', 'node'].includes(value) ? value : 'all';
  render();
}

export function hasOfflineAccountContent(owner) {
  return hasOfflineContent(owner);
}
