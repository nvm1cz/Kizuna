/** Chọn môn, làm bài kiểm tra và xem đánh giá kiến thức nền. */
import {courses, getCourse, getNode} from '../core/catalog.js';
import {nodesToReview} from '../core/pre-learning.js';
import {isAdmin, state} from '../core/store.js';
import {empty, esc, formatDate, link} from './helpers.js';

function historyList() {
  const {historyStatus, historyError, history} = state.preLearning;
  if (historyStatus === 'loading') return '<p class="sub" role="status">Đang tải lịch sử kiểm tra…</p>';
  if (historyStatus === 'error') return `<div class="pl-history-error"><p role="alert">${esc(historyError)}</p><button type="button" class="btn btn-ghost" data-action="pre-learning-history-retry">Thử tải lại lịch sử</button></div>`;
  if (!history.length) return '<p class="sub">Bạn chưa có lần kiểm tra nào.</p>';
  return `<ul class="pl-history">${history.map(item => {
    const course = getCourse(item.courseId);
    return `<li><div><strong>${esc(course?.name || item.courseId)}</strong><small>${esc(formatDate(item.createdAt))}</small></div>
      <span>${item.correct}/${item.total} câu · ${item.percentage}%</span></li>`;
  }).join('')}</ul>`;
}

function selectCourse() {
  const visibleCourses = courses.filter(course => course.published !== false || isAdmin());
  return `<section class="pl-intro"><p>Chọn một môn để kiểm tra kiến thức nền trước khi bắt đầu học. Đáp án chỉ được chấm sau khi nộp bài.</p></section>
  ${visibleCourses.length ? `<div class="pl-course-grid">${visibleCourses.map(course => `<article class="pl-course-card" style="--course-color:${esc(course.color)};--course-soft:${esc(course.soft)}">
      <div><small>${esc(course.code)}</small><h2>${esc(course.name)}</h2>${course.short ? `<p>${esc(course.short)}</p>` : ''}</div>
      <button type="button" class="btn btn-primary" data-action="pre-learning-start" data-course="${esc(course.id)}">Chọn môn</button>
    </article>`).join('')}</div>` : empty('book', 'Chưa có môn học để kiểm tra')}
  <section class="pl-history-panel"><h2>Lịch sử kiểm tra</h2>${historyList()}</section>`;
}

function currentAssessment() {
  const assessment = state.preLearning, course = getCourse(assessment.courseId);
  const title = course ? `${esc(course.code)} · ${esc(course.name)}` : 'Kiểm tra kiến thức nền';
  if (assessment.mode === 'loading') return `<section class="pl-message" role="status"><h2>${title}</h2><p>Đang tải câu hỏi…</p></section>`;
  if (assessment.mode === 'error') return `<section class="pl-message" role="alert"><h2>${title}</h2><p>${esc(assessment.error)}</p>
    <button type="button" class="btn btn-primary" data-action="pre-learning-retry" data-course="${esc(assessment.courseId)}">Thử tải lại</button>
    <button type="button" class="btn btn-ghost" data-action="pre-learning-reset">Chọn môn khác</button></section>`;
  if (assessment.mode === 'empty') return `<section class="pl-message"><h2>${title}</h2>${empty('help', 'Môn học chưa có câu hỏi kiểm tra', 'Quản trị viên cần biên soạn câu hỏi và gắn với Node trước khi sinh viên có thể làm bài.')}
    ${link(`course/${assessment.courseId}`, 'btn btn-soft', 'Mở trang môn học')}
    <button type="button" class="btn btn-ghost" data-action="pre-learning-reset">Chọn môn khác</button></section>`;
  if (assessment.mode === 'result') return resultPage(assessment.result, course);
  return questionPage(assessment, course, title);
}

function questionPage(assessment, course, title) {
  const question = assessment.questions[assessment.index];
  const node = getNode(question.nodeId);
  const answered = assessment.questions.filter(item => Number.isInteger(assessment.answers[item.id])).length;
  const progress = Math.round((assessment.index + 1) * 100 / assessment.questions.length);
  return `<section class="pl-test">
    <header class="pl-test-head"><div><p class="eyebrow">${esc(course?.code || '')}</p><h2>${esc(course?.name || title)}</h2></div>
      <p class="pl-progress-label">Câu ${assessment.index + 1}/${assessment.questions.length}</p></header>
    <progress class="pl-progress" max="100" value="${progress}" aria-label="Tiến độ làm bài">${progress}%</progress>
    <p class="pl-answer-count">${answered}/${assessment.questions.length} câu đã trả lời</p>
    <nav class="pl-question-nav" aria-label="Trạng thái câu hỏi">${assessment.questions.map((item, index) => {
      const isAnswered = Number.isInteger(assessment.answers[item.id]), current = index === assessment.index;
      return `<button type="button" class="${isAnswered ? 'is-answered' : 'is-unanswered'}${current ? ' is-current' : ''}" data-action="pre-learning-go" data-index="${index}" aria-current="${current ? 'step' : 'false'}" aria-label="Câu ${index + 1}, ${isAnswered ? 'đã trả lời' : 'chưa trả lời'}">Câu ${index + 1}</button>`;
    }).join('')}</nav>
    <article class="pl-question"><p class="pl-question-index">Câu ${assessment.index + 1}</p><h3>${esc(question.prompt)}</h3>
      <p class="pl-node-label">Chủ đề: ${esc(node?.title || 'Node')}</p>
      <div class="pl-options" role="group" aria-label="Các phương án trả lời">${question.options.map((option, index) => {
        const selected = assessment.answers[question.id] === index;
        return `<button type="button" class="pl-option${selected ? ' is-selected' : ''}" data-action="pre-learning-answer" data-index="${index}" aria-pressed="${selected}">
          <span>${String.fromCharCode(65 + index)}</span>${esc(option)}</button>`;
      }).join('')}</div>
    </article>
    <footer class="pl-controls">
      <button type="button" class="btn btn-ghost" data-action="pre-learning-previous" ${assessment.index === 0 ? 'disabled' : ''}>Câu trước</button>
      ${assessment.index < assessment.questions.length - 1
        ? '<button type="button" class="btn btn-primary" data-action="pre-learning-next">Câu tiếp theo</button>'
        : `<button type="button" class="btn btn-primary" data-action="pre-learning-submit" ${assessment.mode === 'submitting' ? 'disabled' : ''}>${assessment.mode === 'submitting' ? 'Đang nộp…' : 'Nộp bài'}</button>`}
    </footer>
    ${assessment.index < assessment.questions.length - 1 ? `<button type="button" class="pl-submit-link" data-action="pre-learning-submit" ${assessment.mode === 'submitting' ? 'disabled' : ''}>Nộp bài</button>` : ''}
  </section>`;
}

function resultPage(result, course) {
  const weakIds = new Set(nodesToReview(result.nodeResults));
  const weak = result.nodeResults.filter(item => weakIds.has(item.nodeId));
  return `<section class="pl-result">
    <p class="eyebrow">Kết quả kiểm tra</p><h2>${esc(course?.name || 'Kiểm tra kiến thức nền')}</h2>
    <div class="pl-score"><strong>${result.percentage}%</strong><span>Điểm đạt được</span></div>
    <dl class="pl-stats"><div><dt>Tổng số câu</dt><dd>${result.total}</dd></div><div><dt>Trả lời đúng</dt><dd>${result.correct}</dd></div><div><dt>Trả lời sai hoặc bỏ trống</dt><dd>${result.incorrect}</dd></div></dl>
    <section class="pl-review"><h3>Node cần xem lại</h3>${weak.length ? `<ul>${weak.map(item => {
      const node = getNode(item.nodeId);
      return `<li><div><strong>${esc(node?.title || item.nodeId)}</strong><small>Đúng ${item.correct}/${item.total} câu (${Math.round(item.correct * 100 / item.total)}%)</small></div>
        ${node ? link(`node/${node.id}`, 'btn btn-soft', 'Học lại Node') : ''}</li>`;
    }).join('')}</ul>` : '<p class="sub">Bạn đã trả lời đúng toàn bộ câu hỏi của các Node này. Rất tốt!</p>'}</section>
    <button type="button" class="btn btn-primary" data-action="pre-learning-reset">Chọn môn khác</button>
  </section>`;
}

export function preLearningPage() {
  const assessment = state.preLearning;
  return `<div class="pl-page"><header class="pl-page-head"><p class="eyebrow">事前知識診断</p><h1>Kiểm tra kiến thức nền</h1>
    <p>Đánh giá nhanh những gì bạn đã nắm vững và tìm các Node nên ôn lại.</p></header>
    ${assessment.mode === 'select' ? selectCourse() : currentAssessment()}</div>`;
}
