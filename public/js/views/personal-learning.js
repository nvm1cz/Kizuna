import {state} from '../core/store.js';
import {esc, link} from './helpers.js';
import {offlineLearningPage} from './offline-learning.js';
import {personalNotesPage} from './personal-notes.js';
import {spacedRepetitionPage} from './spaced-repetition.js';

const pages = {
  notes: personalNotesPage,
  review: spacedRepetitionPage,
  offline: offlineLearningPage
};
const labels = {notes: 'Ghi chú cá nhân', review: 'Ôn ngắt quãng', offline: 'Học offline'};

export function personalLearningPage() {
  const tab = pages[state.segments[1]] ? state.segments[1] : 'notes';
  const tabs = (state.offlineOnly ? ['offline'] : Object.keys(pages)).map(key =>
    link(`learning/${key}`, 'tab', esc(labels[key]), key === tab ? 'aria-current="page"' : '')).join('');
  return `<section class="pl-workspace stack">
    <header><span class="tag">Học cá nhân</span><h1>Không gian học tập cá nhân</h1>
      <p class="muted">Ghi chú riêng tư, lịch ôn tập và nội dung đã chọn để đọc ngoại tuyến.</p>
    </header>
    <nav class="tabs pl-tabs" aria-label="Công cụ học tập cá nhân">${tabs}</nav>
    ${pages[tab]()}
  </section>`;
}
