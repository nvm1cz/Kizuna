import {courses, getCourse, getNode, nodes} from '../core/catalog.js';
import {getStatus, unlocked, state} from '../core/store.js';
import {reviewDueStatus, sortReviewItems} from '../core/spaced-repetition.js';
import {formatDate, options, esc, link} from './helpers.js';

const ratingLabels = {again: 'Again · Chưa nhớ', hard: 'Hard · Khó nhớ', good: 'Good · Đã nhớ', easy: 'Easy · Rất dễ'};
const dueLabels = {overdue: 'Quá hạn', today: 'Đến hạn hôm nay', upcoming: 'Chưa đến hạn', invalid: 'Ngày ôn không hợp lệ'};

function reviewList(items) {
  const ordered = sortReviewItems(items);
  if (!ordered.length) return '<p class="pl-empty">Chưa có Node trong lịch ôn tập. Hãy tự chọn Node để thêm.</p>';
  return `<ul class="sr-list">${ordered.map(item => {
    const node = getNode(item.nodeId), due = reviewDueStatus(item.nextReviewAt);
    if (!node) return '';
    return `<li class="sr-card">
      <div class="sr-card-main"><h3>${link(`learning/review/${node.id}`, 'text-link', esc(node.title))}</h3>
        <p class="muted">${esc(getCourse(node.courseId)?.name || node.courseId)} · ${esc(dueLabels[due])}</p>
        <p>Lần ôn gần nhất: ${item.lastReviewedAt ? esc(formatDate(item.lastReviewedAt)) : 'Chưa ôn'} · Tiếp theo: ${esc(formatDate(item.nextReviewAt))}</p>
        <small>${item.lastRating ? `Mức gần nhất: ${esc(ratingLabels[item.lastRating] || item.lastRating)}` : 'Chưa có đánh giá'} · ${item.repetitionCount} lần liên tiếp · ${Math.round(item.intervalSeconds / 3600)} giờ</small>
      </div>
      <div class="row"><button class="btn btn-primary" type="button" data-action="spaced-open" data-id="${esc(node.id)}">Ôn ngay</button>
        <button class="btn btn-ghost" type="button" data-action="spaced-remove" data-id="${esc(node.id)}">Bỏ khỏi lịch</button></div>
    </li>`;
  }).join('')}</ul>`;
}

function reviewSession(node, item) {
  if (!node || !item) return '<p class="pl-error" role="alert">Node không có trong lịch ôn tập của bạn.</p>';
  if (!unlocked(node.id)) return `<div class="pl-error"><p>Node đang bị khóa theo tiến độ hiện tại. Nội dung không hiển thị trong phiên ôn này.</p>${link(`node/${node.id}`, 'btn btn-soft', 'Mở trang Node')}</div>`;
  return `<section class="sr-session">
    <header><p class="muted">${esc(getCourse(node.courseId)?.name || node.courseId)}</p><h2>${esc(node.title)}</h2></header>
    <article><h3>Tóm tắt kiến thức</h3><p>${esc(node.summary || 'Chưa có nội dung tóm tắt.')}</p>
      ${node.pitfall ? `<aside class="pl-pitfall"><strong>Lưu ý</strong><p>${esc(node.pitfall)}</p></aside>` : ''}
      ${(node.flash || []).map((card, index) => `<details class="sr-flash"><summary>Flash-check ${index + 1} · ${esc(card.q)}</summary><p>${esc(card.a)}</p></details>`).join('')}
    </article>
    <p class="muted">Sau khi tự nhớ lại nội dung, đánh giá mức độ ghi nhớ:</p>
    <div class="sr-ratings" role="group" aria-label="Đánh giá mức độ ghi nhớ">
      ${Object.entries(ratingLabels).map(([rating, label]) => `<button class="btn ${rating === 'again' ? 'btn-ghost' : 'btn-soft'}" type="button" data-action="spaced-rate" data-id="${esc(node.id)}" data-rating="${rating}">${esc(label)}</button>`).join('')}
    </div>
    <div class="row">${link(`node/${node.id}`, 'btn btn-soft', 'Mở Node')}${link('learning/review', 'btn btn-ghost', 'Quay lại lịch ôn')}</div>
  </section>`;
}

function historyList(history) {
  if (!history.length) return '<p class="pl-empty">Chưa có lần ôn tập nào.</p>';
  return `<div class="pl-table-wrap"><table class="pl-table"><thead><tr><th>Node</th><th>Mức độ</th><th>Đã ôn</th><th>Khoảng tiếp theo</th><th>Ôn tiếp</th></tr></thead><tbody>
    ${history.map(row => `<tr><td>${esc(getNode(row.nodeId)?.title || row.nodeId)}</td><td>${esc(ratingLabels[row.rating] || row.rating)}</td>
      <td>${esc(formatDate(row.reviewedAt))}</td><td>${Math.round(row.nextIntervalSeconds / 3600)} giờ</td><td>${esc(formatDate(row.nextReviewAt))}</td></tr>`).join('')}
  </tbody></table></div>`;
}

export function spacedRepetitionPage() {
  const model = state.spacedReview;
  const selectedNodeId = state.segments[2] || '';
  const selectedItem = model.items.find(item => item.nodeId === selectedNodeId);
  const courseId = model.courseId || 'all';
  const scheduled = new Set(model.items.map(item => item.nodeId));
  const candidates = nodes.filter(node => unlocked(node.id) && !scheduled.has(node.id) && (courseId === 'all' || node.courseId === courseId))
    .sort((a, b) => Number(getStatus(b.id) === 'clear') - Number(getStatus(a.id) === 'clear') ||
      (getCourse(a.courseId)?.name || '').localeCompare(getCourse(b.courseId)?.name || '') || a.title.localeCompare(b.title));
  const loading = model.status === 'loading' ? '<p class="pl-status" role="status">Đang tải lịch ôn tập…</p>' : '';
  const error = model.status === 'error'
    ? `<div class="pl-error" role="alert"><p>${esc(model.error)}</p><button class="btn btn-soft" type="button" data-action="spaced-retry">Thử lại</button></div>`
    : '';
  const review = selectedNodeId ? reviewSession(getNode(selectedNodeId), selectedItem) : '';
  return `<section class="node-step pl-spaced">
    <header class="pl-page-head"><div><h2>間隔反復学習</h2><p class="muted">Tự chọn Node để ôn; Node đã thông suốt được ưu tiên trong danh sách thêm.</p></div>
      <button class="btn btn-ghost" type="button" data-action="spaced-retry">Tải lại</button>
    </header>
    ${loading}${error}${review}
    <section class="sr-add"><h3>Thêm Node vào lịch ôn</h3>
      <div class="pl-note-fields"><label>Môn học<select id="spaced-course-filter">${options([['all', 'Tất cả môn học'], ...courses.map(course => [course.id, `${course.code} · ${course.name}`])], courseId)}</select></label>
      <form data-form="spaced-add"><label>Node<select name="node" required>${options(candidates.map(node => [node.id, `${getStatus(node.id) === 'clear' ? '★ Đã thông suốt · ' : ''}${getCourse(node.courseId)?.name || ''} · ${node.title}`]), '', 'Chọn Node')}</select></label>
        <button class="btn btn-primary" type="submit" ${candidates.length ? '' : 'disabled'}>Thêm Node</button></form></div>
      ${!candidates.length ? '<p class="muted">Không còn Node đang mở phù hợp với bộ lọc đã chọn.</p>' : ''}
    </section>
    <section class="sr-schedules"><h3>Node trong lịch ôn (${model.items.length})</h3>${model.status === 'ready' ? reviewList(model.items) : ''}</section>
    <section class="sr-history"><h3>Lịch sử ôn tập (${model.history.length})</h3>${model.status === 'ready' ? historyList(model.history) : ''}</section>
  </section>`;
}
