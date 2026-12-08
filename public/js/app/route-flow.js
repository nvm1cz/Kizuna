/** Việc cần làm mỗi khi vào một trang: tải dữ liệu riêng của trang đó. */
import {state} from '../core/store.js';
import {loadAdmin} from './admin-flow.js';
import {focusQuestion, showFocusedQuestion} from './community-flow.js';
import {loadContribute} from './contribute-flow.js';
import {loadPreLearningHistory} from './pre-learning-flow.js';
import {render} from './render.js';
import {loadTodayLearning, refreshTeamB} from './team-b-flow.js';

export function enterRoute() {
  if (state.phase !== 'in') return;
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
