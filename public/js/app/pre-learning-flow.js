/** Luồng làm bài và lưu kết quả kiểm tra kiến thức nền. */
import {getCourse, getNode, nodes} from '../core/catalog.js';
import {nodesToReview, validPreLearningItem} from '../core/pre-learning.js';
import {isAdmin, state} from '../core/store.js';
import {runtime} from './runtime.js';
import {notify, render} from './render.js';

const blank = () => ({
  mode: 'select', courseId: '', questions: [], answers: {}, index: 0, attemptKey: null,
  result: null, error: '', history: [], historyStatus: 'idle', historyError: ''
});
const owns = uid => state.user?.id === uid;
const visible = () => state.route === 'pre-learning';

export async function loadPreLearningHistory() {
  const uid = state.user?.id;
  if (!uid) return;
  state.preLearning.historyStatus = 'loading';
  state.preLearning.historyError = '';
  if (visible()) render();
  try {
    const history = await runtime.backend.preLearningHistory();
    if (!owns(uid)) return;
    if (!Array.isArray(history)) throw Error('Lịch sử kiểm tra không đúng định dạng.');
    state.preLearning.history = history;
    state.preLearning.historyStatus = 'ready';
  } catch (error) {
    if (!owns(uid)) return;
    state.preLearning.historyStatus = 'error';
    state.preLearning.historyError = error.message || 'Không tải được lịch sử kiểm tra.';
  }
  if (visible()) render();
}

export async function startPreLearning(courseId) {
  const course = getCourse(courseId);
  if (!course || (!course.published && !isAdmin())) return notify('Môn học không tồn tại hoặc bạn không có quyền truy cập.', true);
  const uid = state.user?.id;
  if (!uid) return notify('Bạn cần đăng nhập để làm bài kiểm tra.', true);
  const history = state.preLearning.history, historyStatus = state.preLearning.historyStatus, historyError = state.preLearning.historyError;
  state.preLearning = {...blank(), mode: 'loading', courseId, history, historyStatus, historyError};
  render(false);
  try {
    const questions = await runtime.backend.preLearningQuestions(courseId);
    if (!owns(uid) || state.preLearning.courseId !== courseId) return;
    if (!Array.isArray(questions)) throw Error('Bộ câu hỏi không đúng định dạng.');
    if (!questions.length) {
      state.preLearning.mode = 'empty';
    } else {
      if (!questions.every(question => validPreLearningItem(question, courseId, nodes))) {
        throw Error('Bộ câu hỏi có dữ liệu chưa hợp lệ. Hãy báo quản trị viên kiểm tra.');
      }
      state.preLearning.questions = questions;
      state.preLearning.attemptKey = crypto.randomUUID();
      state.preLearning.mode = 'taking';
    }
    state.preLearning.error = '';
  } catch (error) {
    if (!owns(uid) || state.preLearning.courseId !== courseId) return;
    state.preLearning.mode = 'error';
    state.preLearning.error = error.message || 'Không tải được bộ câu hỏi.';
  }
  if (visible()) render(false);
}

export function choosePreLearningAnswer(index) {
  const assessment = state.preLearning;
  if (assessment.mode !== 'taking' || !Number.isInteger(index) || index < 0 || index > 3) return;
  const question = assessment.questions[assessment.index];
  if (!question) return;
  assessment.answers[question.id] = index;
  render();
}

export function movePreLearningQuestion(step) {
  const assessment = state.preLearning;
  if (assessment.mode !== 'taking' || !Number.isInteger(step)) return;
  assessment.index = Math.max(0, Math.min(assessment.questions.length - 1, assessment.index + step));
  render();
}

export function goToPreLearningQuestion(index) {
  const assessment = state.preLearning;
  if (assessment.mode !== 'taking' || !Number.isInteger(index)) return;
  assessment.index = Math.max(0, Math.min(assessment.questions.length - 1, index));
  render();
}

const validResult = (result, courseId) =>
  result && Number.isInteger(result.total) && result.total > 0 &&
  Number.isInteger(result.correct) && result.correct >= 0 && result.correct <= result.total &&
  Number.isInteger(result.incorrect) && result.incorrect === result.total - result.correct &&
  Number.isInteger(result.percentage) && result.percentage === Math.round(result.correct * 100 / result.total) &&
  result.courseId === courseId && typeof result.id === 'string' &&
  Array.isArray(result.nodeResults) && result.nodeResults.every(node =>
    typeof node.nodeId === 'string' && getNode(node.nodeId)?.courseId === courseId &&
    Number.isInteger(node.total) && node.total > 0 &&
    Number.isInteger(node.correct) && node.correct >= 0 && node.correct <= node.total) &&
  result.nodeResults.reduce((sum, node) => sum + node.total, 0) === result.total &&
  result.nodeResults.reduce((sum, node) => sum + node.correct, 0) === result.correct;

export async function submitPreLearning() {
  const assessment = state.preLearning;
  if (assessment.mode !== 'taking' || !assessment.attemptKey) return;
  const unanswered = assessment.questions.filter(question => !Number.isInteger(assessment.answers[question.id])).length;
  if (unanswered && !window.confirm(`Còn ${unanswered} câu chưa trả lời. Nộp bài và tính các câu này là sai?`)) return;
  const uid = state.user?.id, attemptKey = assessment.attemptKey;
  const answers = assessment.questions.map(question => ({
    id: question.id,
    selectedIndex: Number.isInteger(assessment.answers[question.id]) ? assessment.answers[question.id] : null
  }));
  assessment.mode = 'submitting';
  render();
  try {
    const result = await runtime.backend.submitPreLearning(assessment.courseId, attemptKey, answers);
    if (!owns(uid) || state.preLearning.attemptKey !== attemptKey) return;
    if (!validResult(result, assessment.courseId)) throw Error('Kết quả trả về chưa đúng định dạng.');
    assessment.result = result;
    assessment.mode = 'result';
    assessment.history = [result, ...assessment.history.filter(item => item.id !== result.id)].slice(0, 20);
    assessment.historyStatus = 'ready';
  } catch (error) {
    if (!owns(uid) || state.preLearning.attemptKey !== attemptKey) return;
    assessment.mode = 'taking';
    notify(error.message || 'Không lưu được kết quả. Hãy thử nộp lại.', true);
  }
  if (visible()) render(false);
}

export function resetPreLearning() {
  const {history, historyStatus, historyError} = state.preLearning;
  state.preLearning = {...blank(), history, historyStatus, historyError};
  render(false);
}

export const preLearningActions = {
  'pre-learning-start': el => startPreLearning(el.dataset.course),
  'pre-learning-retry': el => startPreLearning(el.dataset.course),
  'pre-learning-answer': el => choosePreLearningAnswer(Number(el.dataset.index)),
  'pre-learning-previous': () => movePreLearningQuestion(-1),
  'pre-learning-next': () => movePreLearningQuestion(1),
  'pre-learning-go': el => goToPreLearningQuestion(Number(el.dataset.index)),
  'pre-learning-submit': submitPreLearning,
  'pre-learning-reset': resetPreLearning,
  'pre-learning-history-retry': loadPreLearningHistory
};

