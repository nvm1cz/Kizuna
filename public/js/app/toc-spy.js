/** Trang Node: gạch chân mục đang xem ở mục lục bên trái khi cuộn trang. */

let frame = 0;
let pinned = null; // mục vừa bấm ở mục lục; giữ nguyên tới khi người dùng tự cuộn

function setCurrent(buttons, active) {
  buttons.forEach((b, i) => i === active ? b.setAttribute('aria-current', 'true') : b.removeAttribute('aria-current'));
}

export function markToc() {
  const buttons = [...document.querySelectorAll('.toc [data-target]')];
  if (!buttons.length) return;
  const chosen = pinned ? buttons.findIndex(b => b.dataset.target === pinned) : -1;
  if (chosen >= 0) return setCurrent(buttons, chosen);
  const sections = buttons.map(b => document.getElementById(b.dataset.target));
  // Mục đang xem: mục cuối cùng có đầu đã cuộn qua vạch ở khoảng 1/3 màn hình.
  const line = Math.max(160, window.innerHeight * 0.3);
  let active = 0;
  sections.forEach((s, i) => { if (s && s.getBoundingClientRect().top <= line) active = i; });
  // Cuộn tới cuối trang thì chọn mục cuối, vì mục ngắn ở cuối không bao giờ chạm được vạch.
  if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2) active = sections.length - 1;
  setCurrent(buttons, active);
}

/** Bấm một mục ở mục lục: gạch chân ngay mục đó, kể cả khi trang không cuộn tới được. */
export function pinToc(id) {
  pinned = id;
  markToc();
}

/** Người dùng tự cuộn (chuột, cảm ứng, phím) thì quay lại theo vị trí cuộn. */
export function releaseToc() {
  if (pinned) { pinned = null; onScroll(); }
}

/** Gộp nhiều sự kiện cuộn trong một khung hình. */
export function onScroll() {
  if (frame) return;
  frame = requestAnimationFrame(() => { frame = 0; markToc(); });
}
