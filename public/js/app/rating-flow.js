/** Đánh giá tài liệu của người đã học: tải điểm, chấm sao. */
import {getNode} from '../core/catalog.js';
import {mastered, state} from '../core/store.js';
import {notify, render} from './render.js';
import {runtime} from './runtime.js';

/** Tải điểm của mọi tài liệu. Máy chủ chưa chạy 13_resource_ratings.sql thì ẩn phần đánh giá. */
export async function loadRatings() {
  const uid = state.user?.id;
  try {
    const ratings = await runtime.backend.resourceRatings();
    if (state.user?.id !== uid) return;
    state.ratings = ratings || {};
  } catch {
    state.ratings = null;
  }
  if (state.route === 'node' && state.phase === 'in') render();
}

export async function rate(el) {
  const {id, node, stars} = el.dataset;
  if (state.busy || !state.ratings) return;
  if (!mastered(node)) return notify('Hãy học xong chủ đề (chọn “Đã thông suốt”) rồi mới đánh giá tài liệu.', true);
  state.busy = true;
  try {
    // Máy chủ kiểm tra tiến độ, nên đẩy "Đã thông suốt" vừa chọn lên trước.
    await runtime.sync.flush();
    state.ratings[id] = await runtime.backend.rateResource(id, Number(stars));
    render();
    notify(`Đã ghi nhận đánh giá ${stars} sao cho “${getNode(node)?.resources.find(r => r.id === id)?.title || 'tài liệu'}”.`);
  } catch (e) {
    notify(e.message, true);
  } finally {
    state.busy = false;
  }
}
