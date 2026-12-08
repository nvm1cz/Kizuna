/** Kiểm tra cấu trúc câu hỏi và xác định Node cần xem lại từ kết quả máy chủ. */
const validQuestionContent = (question, courseId, nodes) =>
  Boolean(
    question &&
    typeof question.id === 'string' &&
    typeof question.prompt === 'string' &&
    question.prompt.trim().length >= 5 &&
    Array.isArray(question.options) &&
    question.options.length === 4 &&
    question.options.every(option => typeof option === 'string' && option.trim().length > 0) &&
    new Set(question.options.map(option => option.trim().toLocaleLowerCase())).size === question.options.length &&
    nodes.some(node => node.id === question.nodeId && node.courseId === courseId)
  );

export function validPreLearningQuestion(question, courseId, nodes) {
  return validQuestionContent(question, courseId, nodes) &&
    Number.isInteger(question.correctIndex) &&
    question.correctIndex >= 0 &&
    question.correctIndex < question.options.length;
}

export const validPreLearningItem = (item, courseId, nodes) =>
  validQuestionContent(item, courseId, nodes);

export const nodesToReview = nodeResults =>
  (Array.isArray(nodeResults) ? nodeResults : [])
    .filter(result => Number.isInteger(result.total) && result.total > 0 &&
      Number.isInteger(result.correct) && result.correct >= 0 && result.correct < result.total)
    .map(result => result.nodeId);
