/** Trang Đóng góp: gửi tài liệu và theo dõi bài đã gửi. */
import {getCourse, getNode} from '../core/catalog.js';
import {state} from '../core/store.js';
import {courseOptions, documentLink, empty, esc, formatDate, link, topicOptions} from './helpers.js';
import {dropzone} from './dropzone.js';
import {ico} from './icons.js';

const TABS = [['send', 'Gửi tài liệu'], ['mine', 'Đã gửi']];
const STATUS_TAG = {pending: ['tag-sample', 'Chờ duyệt'], approved: ['tag-ok', 'Đã đăng'], rejected: ['tag-bad', 'Chưa duyệt']};
export const contributeTab = () => TABS.some(([id]) => id === state.segments[1]) ? state.segments[1] : 'send';

function sendTab() {
  const node = getNode(state.segments[2]), courseId = node?.courseId || '';
  return `<div class="contribute-layout"><form id="contribute-form" class="panel">
    <div class="field-pair"><div class="field"><label for="cb-course">Môn học</label><select id="cb-course" data-topics="cb-node" required>${courseOptions(courseId)}</select></div>
    <div class="field"><label for="cb-node">Chủ đề</label><select id="cb-node" name="nodeId" required ${courseId ? '' : 'disabled'}>${topicOptions(courseId, node?.id)}</select></div></div>
    <div class="field"><label for="cb-title">Tên tài liệu</label><input id="cb-title" name="title" required minlength="4" maxlength="160"></div>
    <fieldset class="choice"><legend>Loại tài liệu</legend><div class="segmented"><label><input type="radio" name="kind" value="link" checked><span>Liên kết</span></label><label><input type="radio" name="kind" value="file"><span>PDF hoặc ảnh</span></label></div></fieldset>
    <div class="field when-link"><label for="cb-url">Liên kết</label><input id="cb-url" name="url" type="url" maxlength="1000" placeholder="https://"></div>
    <div class="field when-file"><span class="field-label">Tệp</span>${dropzone('cb-file')}</div>
    <div class="field"><label for="cb-note">Vì sao nên dùng tài liệu này?</label><textarea id="cb-note" name="note" maxlength="600"></textarea></div>
    <label class="consent"><input type="checkbox" name="rights" required><span>Tôi được phép chia sẻ tài liệu này và nó không chứa thông tin cá nhân của người khác.</span></label>
    <button type="submit" class="btn btn-primary">${ico('send', 18)} Gửi quản trị viên duyệt</button>
    <p class="note contribute-hint">Tài liệu được duyệt sẽ hiện trong chủ đề, kèm tên bạn.</p></form></div>`;
}

function mineTab() {
  const list = state.contribute.mine;
  if (!list) return '<p class="note">Đang tải</p>';
  if (!list.length) return empty('gift', 'Bạn chưa gửi tài liệu nào', '', link('contribute', 'btn btn-primary', 'Gửi tài liệu đầu tiên'));
  return `<ul class="rows">${list.map(c => {
    const node = getNode(c.nodeId), [cls, label] = STATUS_TAG[c.status];
    return `<li class="row-item"><div><strong>${esc(c.title)}</strong><p class="sub">${node ? `${esc(getCourse(node.courseId)?.name)} · ${esc(node.title)}` : 'Chủ đề đã bị xóa'} · ${formatDate(c.createdAt)}</p>${c.reason ? `<p class="reason">${esc(c.reason)}</p>` : ''}</div>
      <span class="tag ${cls}">${label}</span>${documentLink(c, 'text-link', `Mở ${ico('external', 15)}`)}</li>`;
  }).join('')}</ul>`;
}

export function contributePage() {
  const tab = contributeTab();
  return `<h1>Đóng góp</h1><nav class="tabs" aria-label="Mục đóng góp">${TABS.map(([id, name]) =>
    link(`contribute${id === 'send' ? '' : '/' + id}`, 'tab', name, id === tab ? 'aria-current="page"' : '')).join('')}</nav>${{send: sendTab, mine: mineTab}[tab]()}`;
}
