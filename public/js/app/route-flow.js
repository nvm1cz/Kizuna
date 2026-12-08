/** Việc cần làm mỗi khi vào một trang: tải dữ liệu riêng của trang đó. */
import {state} from '../core/store.js';
import {loadAdmin} from './admin-flow.js';
import {focusQuestion, showFocusedQuestion} from './community-flow.js';
import {loadContribute} from './contribute-flow.js';
import {loadPreLearningHistory} from './pre-learning-flow.js';
import {loadOfflineLibrary} from './offline-flow.js';
import {loadPersonalNotes} from './personal-notes-flow.js';
import {render} from './render.js';
import {loadSpacedReview} from './spaced-repetition-flow.js';
import {loadTodayLearning, refreshTeamB} from './team-b-flow.js';

export function enterRoute() {
  if (state.phase !== 'in') return;
  if (state.offlineOnly && !(state.route === 'learning' && state.segments[1] === 'offline')) {
    location.hash = '#/learning/offline';
    return;
  }
  if (state.route === 'learning') {
    if (!state.segments[1] || state.segments[1] === 'notes') loadPersonalNotes();
    else if (state.segments[1] === 'review') loadSpacedReview();
    else if (state.segments[1] === 'offline') loadOfflineLibrary();
    return;
  }
  focusQuestion();
  if (state.focusQuestion) {
    render(false);
    showFocusedQuestion();
  }
  if (state.route === 'contribute') loadContribute();
  if (state.route === 'pre-learning') loadPreLearningHistory();
  if (state.route === 'admin') loadAdmin();
  if (state.route === 'team-b' && ['mistakes','buddies'].includes(state.segments[1])) refreshTeamB();
  if (state.route === 'team-b' && state.segments[1] === 'plan' && state.segments[2] === 'today') loadTodayLearning();
}
