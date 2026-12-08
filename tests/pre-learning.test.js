import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import {nodesToReview, validPreLearningItem, validPreLearningQuestion} from '../public/js/core/pre-learning.js';
import {setCatalog} from '../public/js/core/catalog.js';
import {state} from '../public/js/core/store.js';
import {seedContent} from '../supabase/seed/index.js';

const catalog = seedContent();
const node = catalog.nodes.find(item => item.id === 'web-http');
const question = {
  id: 'question-1', nodeId: node.id, prompt: 'HTTP 404 báo điều gì?',
  options: ['Không tìm thấy tài nguyên', 'Lỗi mạng nội bộ', 'Yêu cầu thành công', 'Lỗi xác thực'], correctIndex: 0
};

test('câu hỏi cần có bốn phương án, đáp án đúng và Node trong cùng môn', () => {
  assert.equal(validPreLearningQuestion(question, 'web', catalog.nodes), true);
  assert.equal(validPreLearningItem({...question, correctIndex: undefined}, 'web', catalog.nodes), true);
  assert.equal(validPreLearningQuestion({...question, correctIndex: 4}, 'web', catalog.nodes), false);
  assert.equal(validPreLearningQuestion({...question, nodeId: 'net-tcp'}, 'web', catalog.nodes), false);
  assert.equal(validPreLearningQuestion({...question, options: ['A', '', 'C', 'D']}, 'web', catalog.nodes), false);
});

test('mọi Node có câu sai hoặc bỏ trống đều được đưa vào danh sách xem lại', () => {
  assert.deepEqual(nodesToReview([
    {nodeId: 'web-http', total: 2, correct: 1},
    {nodeId: 'web-js', total: 1, correct: 1},
    {nodeId: 'web-async', total: 1, correct: 0},
    {nodeId: 'broken', total: 0, correct: 0}
  ]), ['web-http', 'web-async']);
});

test('biểu mẫu quản trị giữ các phương án riêng và chặn Node không thuộc môn', async () => {
  const {SPECS} = await import('../public/js/views/admin/specs.js');
  setCatalog(catalog);
  state.segments = ['admin', 'content', 'web'];
  state.admin.preLearningQuestions = [question];
  const loaded = SPECS.preLearningQuestion.load(question.id, 'web');
  assert.equal(loaded.optionA, question.options[0]);
  assert.equal(loaded.correctIndex, question.correctIndex);
  assert.doesNotThrow(() => SPECS.preLearningQuestion.check(loaded));
  assert.throws(() => SPECS.preLearningQuestion.check({...loaded, nodeId: 'net-tcp'}), /Node thuộc môn này/);
  const [, saved] = SPECS.preLearningQuestion.save(loaded, {key: question.id, courseId: 'web'});
  assert.deepEqual(saved.options, question.options);
});

test('luồng làm bài không lộ đáp án, xác nhận câu bỏ trống và chỉ lưu một lần', async () => {
  const {boot, user} = await import('./helpers.js');
  const questions = [
    {id: 'first', nodeId: 'web-http', prompt: '<script>câu 1</script>', options: ['A', 'B', 'C', 'D']},
    {id: 'second', nodeId: 'web-js', prompt: 'Câu thứ hai?', options: ['A', 'B', 'C', 'D']}
  ];
  const saved = {
    id: 'attempt-1', courseId: 'web', total: 2, correct: 1, incorrect: 1, percentage: 50,
    nodeResults: [{nodeId: 'web-http', total: 1, correct: 1}, {nodeId: 'web-js', total: 1, correct: 0}],
    createdAt: '2026-12-08T00:00:00Z'
  };
  const app = await boot('#/pre-learning', {
    user, preLearning: {questions, result: saved},
    options: {recovery: false}
  });
  await app.settle();
  app.click({'action': 'pre-learning-start', course: 'web'});
  await app.settle();
  assert.match(app.app.innerHTML, /Câu 1\/2/);
  assert.doesNotMatch(app.app.innerHTML, /correctIndex|Đáp án đúng/);
  assert.match(app.app.innerHTML, /&lt;script&gt;câu 1&lt;\/script&gt;/);
  assert.match(app.app.innerHTML, /chưa trả lời/);

  window.confirm = () => false;
  app.click({'action': 'pre-learning-submit'});
  await app.settle();
  assert.equal(app.backend.calls.filter(([name]) => name === 'submitPreLearning').length, 0);

  window.confirm = () => true;
  app.click({'action': 'pre-learning-answer', index: '0'});
  app.click({'action': 'pre-learning-submit'});
  await app.settle();
  assert.match(app.app.innerHTML, /50%/);
  assert.match(app.app.innerHTML, /Học lại Node/);
  app.click({'action': 'pre-learning-submit'});
  await app.settle();
  assert.equal(app.backend.calls.filter(([name]) => name === 'submitPreLearning').length, 1);
  const firstAttempt = app.backend.calls.find(([name]) => name === 'submitPreLearning')[2];
  app.click({'action': 'pre-learning-reset'});
  app.click({'action': 'pre-learning-start', course: 'web'});
  await app.settle();
  app.click({'action': 'pre-learning-answer', index: '0'});
  app.click({'action': 'pre-learning-next'});
  app.click({'action': 'pre-learning-answer', index: '1'});
  app.click({'action': 'pre-learning-submit'});
  await app.settle();
  const attempts = app.backend.calls.filter(([name]) => name === 'submitPreLearning');
  assert.equal(attempts.length, 2);
  assert.notEqual(attempts[1][2], firstAttempt);
});

test('RPC và migration giữ quyền truy cập qua user đã xác thực, không truyền user_id', async () => {
  const {createBackend} = await import('../public/js/services/backend.js');
  const calls = [];
  const backend = createBackend({rpc: async (name, args) => { calls.push([name, args]); return {data: [], error: null}; }}, 'https://example.test/');
  await backend.preLearningQuestions('web');
  await backend.preLearningHistory();
  await backend.submitPreLearning('web', 'attempt', []);
  assert.deepEqual(calls.map(([name]) => name), ['pre_learning_questions', 'pre_learning_history', 'pre_learning_submit']);
  assert.ok(calls.every(([, args]) => !Object.hasOwn(args || {}, 'p_user_id')));

  const sql = await fs.readFile(new URL('../supabase/07_pre_learning_diagnostic.sql', import.meta.url), 'utf8');
  for (const table of ['pre_learning_questions', 'pre_learning_attempts']) {
    assert.match(sql, new RegExp(`alter table public\\.${table} enable row level security`));
    assert.match(sql, new RegExp(`revoke all on public\\.${table} from public, anon, authenticated`));
  }
  const functions = [...sql.matchAll(/create or replace function public\.(\w+)[\s\S]*?set search_path = '' as \$\$([\s\S]*?)\$\$/g)];
  assert.equal(functions.length, 6);
  for (const [, name, body] of functions) {
    const definition = sql.slice(sql.indexOf(`create or replace function public.${name}`), sql.indexOf('as $$', sql.indexOf(`create or replace function public.${name}`)));
    assert.match(definition, /security definer/);
    if (name.startsWith('admin_')) assert.match(body, /kizuna\.require_admin\(\)/);
    else assert.match(body, /kizuna\.require_user\(\)/);
  }
  assert.match(sql, /unique \(user_id, course_id, attempt_key\)/);
});
