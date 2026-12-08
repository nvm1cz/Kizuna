import {getNode, courses} from '../core/catalog.js';
import {nextReviewInterval} from '../core/spaced-repetition.js';
import {state} from '../core/store.js';
import {runtime} from './runtime.js';
import {notify, render} from './render.js';

let requestToken = 0;
const ownerId = () => state.user?.id;
const onReviewPage = () => state.route === 'learning' && state.segments[1] === 'review';

export async function loadSpacedReview() {
  const owner = ownerId();
  if (!owner) return false;
  const token = ++requestToken;
  Object.assign(state.spacedReview, {owner, status: 'loading', error: ''});
  render();
  try {
    const snapshot = await runtime.backend.spacedReviewSnapshot();
    if (ownerId() !== owner || token !== requestToken) return false;
    if (!Array.isArray(snapshot?.items) || !Array.isArray(snapshot?.history)) {
      throw new Error('Máy chủ trả về lịch ôn tập không hợp lệ.');
    }
    Object.assign(state.spacedReview, {
      owner, items: snapshot.items, history: snapshot.history, status: 'ready', error: ''
    });
    state.offline.connection = 'online';
  } catch (error) {
    if (ownerId() !== owner || token !== requestToken) return false;
    Object.assign(state.spacedReview, {status: 'error', error: error.message || 'Không tải được lịch ôn tập.'});
    state.offline.connection = globalThis.navigator?.onLine === false ? 'offline' : 'error';
    if (onReviewPage()) render();
    return false;
  }
  if (onReviewPage()) render();
  return true;
}

export const spacedRepetitionSubmits = {
  'spaced-add': async data => {
    const nodeId = String(data.get('node') || '');
    const node = getNode(nodeId);
    if (!node) throw new Error('Hãy chọn một Node hợp lệ.');
    const owner = ownerId();
    if (!owner) throw new Error('Bạn cần đăng nhập.');
    const added = await runtime.backend.addSpacedReviewNode(nodeId);
    if (ownerId() !== owner) throw new Error('Phiên đăng nhập đã thay đổi.');
    const loaded = await loadSpacedReview();
    if (!loaded) throw new Error('Đã gửi yêu cầu nhưng chưa tải được lịch ôn tập mới.');
    notify(added ? 'Đã thêm Node vào lịch ôn tập.' : 'Node này đã có trong lịch ôn tập.');
  }
};

const guarded = fn => async el => {
  if (state.busy) return;
  state.busy = true;
  try { await fn(el); }
  catch (error) { notify(error.message || 'Không thực hiện được thao tác ôn tập.', true); }
  finally { state.busy = false; }
};

export const spacedRepetitionActions = {
  'spaced-retry': guarded(() => loadSpacedReview()),
  'spaced-open': el => { location.hash = `#/learning/review/${encodeURIComponent(el.dataset.id || '')}`; },
  'spaced-remove': guarded(async el => {
    const node = getNode(el.dataset.id);
    if (!node) throw new Error('Không tìm thấy Node.');
    if (!window.confirm(`Bỏ “${node.title}” khỏi lịch ôn? Lịch sử cũ sẽ được giữ lại.`)) return;
    const owner = ownerId();
    await runtime.backend.deleteSpacedReviewNode(node.id);
    if (ownerId() !== owner) throw new Error('Phiên đăng nhập đã thay đổi.');
    const loaded = await loadSpacedReview();
    if (!loaded) throw new Error('Đã bỏ Node nhưng chưa tải được lịch ôn tập mới.');
    notify('Đã bỏ Node khỏi lịch ôn; lịch sử vẫn được giữ.');
  }),
  'spaced-rate': guarded(async el => {
    const nodeId = String(el.dataset.id || ''), rating = String(el.dataset.rating || '');
    const item = state.spacedReview.items.find(entry => entry.nodeId === nodeId);
    if (!item || !getNode(nodeId)) throw new Error('Node không còn trong lịch ôn tập.');
    const owner = ownerId();
    const expected = nextReviewInterval(rating, item.repetitionCount, item.intervalSeconds);
    const saved = await runtime.backend.rateSpacedReviewNode(nodeId, rating, expected.intervalSeconds);
    if (ownerId() !== owner) throw new Error('Phiên đăng nhập đã thay đổi.');
    if (saved?.intervalSeconds !== expected.intervalSeconds || saved?.repetitionCount !== expected.repetitionCount) {
      throw new Error('Máy chủ trả về lịch ôn tập không khớp. Hãy tải lại lịch.');
    }
    location.hash = '#/learning/review';
    const loaded = await loadSpacedReview();
    if (!loaded) {
      notify(`Đã lưu đánh giá; chưa tải lại được lịch. Lần ôn tiếp theo sau ${Math.round(expected.intervalSeconds / 3600)} giờ.`, true);
      return;
    }
    notify(`Đã lưu ${rating}. Node sẽ được ôn lại sau ${Math.round(expected.intervalSeconds / 3600)} giờ.`);
  })
};

export function updateSpacedCourse(value) {
  if (!courses.some(course => course.id === value)) state.spacedReview.courseId = 'all';
  else state.spacedReview.courseId = value;
  render();
}
