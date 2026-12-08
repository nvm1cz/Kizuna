import test from 'node:test';
import assert from 'node:assert/strict';
import {filterNotes, validateNoteDraft} from '../public/js/core/personal-notes.js';
import {MAX_REVIEW_INTERVAL_SECONDS, nextReviewInterval, reviewDueStatus, sortReviewItems} from '../public/js/core/spaced-repetition.js';
import {courses, nodes} from '../public/js/core/catalog.js';
import {listOfflineRecords, saveOfflineRecord} from '../public/js/core/offline-store.js';
import {createBackend} from '../public/js/services/backend.js';
import {state, unlocked} from '../public/js/core/store.js';
import {boot, settle, user} from './helpers.js';

test('personal notes validate and filter by content and catalog labels', () => {
  const notes = [
    {id: 'n1', title: 'HTTP caching', content: 'ETag and cache control', courseId: 'network', nodeId: 'net-http'},
    {id: 'n2', title: 'Database', content: 'Index notes', courseId: 'db', nodeId: ''}
  ];
  assert.throws(() => validateNoteDraft({title: ' ', content: 'x', courseId: 'network'}), /Tiêu đề/);
  assert.throws(() => validateNoteDraft({title: 'Good', content: '', courseId: 'network'}), /Nội dung/);
  assert.deepEqual(validateNoteDraft({title: '  Good  ', content: ' body ', courseId: 'network'}), {
    title: 'Good', content: 'body', courseId: 'network', nodeId: ''
  });
  assert.deepEqual(filterNotes(notes, {query: 'HTTP'}).map(note => note.id), ['n1']);
  assert.deepEqual(filterNotes(notes, {courseId: 'db'}).map(note => note.id), ['n2']);
});

test('spaced repetition intervals, reset, cap, and due ordering are consistent', () => {
  const day = 86400;
  assert.deepEqual(nextReviewInterval('again', 4, 20 * day), {repetitionCount: 0, intervalSeconds: 600});
  assert.deepEqual(nextReviewInterval('hard'), {repetitionCount: 1, intervalSeconds: day});
  assert.deepEqual(nextReviewInterval('good'), {repetitionCount: 1, intervalSeconds: 3 * day});
  assert.deepEqual(nextReviewInterval('easy'), {repetitionCount: 1, intervalSeconds: 7 * day});
  assert.deepEqual(nextReviewInterval('hard', 1, day), {repetitionCount: 2, intervalSeconds: Math.round(day * 1.2)});
  assert.equal(nextReviewInterval('easy', 10, MAX_REVIEW_INTERVAL_SECONDS).intervalSeconds, MAX_REVIEW_INTERVAL_SECONDS);
  assert.throws(() => nextReviewInterval('unknown'), /không hợp lệ/i);
  const now = Date.parse('2025-02-02T03:00:00Z');
  assert.equal(reviewDueStatus('2025-02-01T00:00:00Z', now), 'overdue');
  assert.equal(reviewDueStatus('2025-02-02T04:00:00Z', now), 'today');
  assert.equal(reviewDueStatus('2025-02-03T00:00:00Z', now), 'upcoming');
  const items = [
    {nodeId: 'upcoming', nextReviewAt: '2025-02-03T00:00:00Z'},
    {nodeId: 'overdue', nextReviewAt: '2025-02-01T00:00:00Z'},
    {nodeId: 'today', nextReviewAt: '2025-02-02T04:00:00Z'}
  ];
  assert.deepEqual(sortReviewItems(items, now).map(item => item.nodeId), ['overdue', 'today', 'upcoming']);
});

test('private feature services use only their authenticated RPCs and never accept a frontend owner ID', async () => {
  const calls = [];
  const backend = createBackend({
    rpc(name, args) {
      calls.push({name, args});
      return Promise.resolve({data: null, error: null});
    }
  }, '/');
  await backend.personalNotes();
  await backend.savePersonalNote({title: 'Title', content: 'Body', courseId: 'course', nodeId: ''});
  await backend.deletePersonalNote('note-uuid');
  await backend.spacedReviewSnapshot();
  await backend.addSpacedReviewNode('node-id');
  await backend.rateSpacedReviewNode('node-id', 'good', 259200);
  await backend.deleteSpacedReviewNode('node-id');
  assert.deepEqual(calls.map(call => call.name), [
    'personal_notes', 'personal_note_save', 'personal_note_delete',
    'spaced_repetition_snapshot', 'spaced_repetition_add', 'spaced_repetition_rate',
    'spaced_repetition_delete'
  ]);
  assert.ok(calls.every(({args}) => !Object.keys(args || {}).some(key => /user.?id/i.test(key))));
});

test('notes, review schedule, and explicitly selected offline content work through the app', async t => {
  const databases = new Map(), objectStores = new Map();
  const fakeIndexedDb = {
    open(name) {
      const request = {};
      setTimeout(() => {
        let upgraded = false;
        if (!databases.has(name)) {
          upgraded = true;
          databases.set(name, {name});
          objectStores.set(name, new Map());
        }
        const storeData = objectStores.get(name);
        request.result = {
          objectStoreNames: {contains: store => storeData.has(store)},
          createObjectStore(store) {
            const rows = new Map();
            storeData.set(store, rows);
            return {createIndex() {}};
          },
          transaction(storeName) {
            const rows = storeData.get(storeName);
            const operations = [];
            const objectStore = {
              put(row) { operations.push(() => rows.set(row.key, row)); },
              get(key) {
                const result = {};
                queueMicrotask(() => { result.result = rows.get(key); result.onsuccess?.(); });
                return result;
              },
              delete(key) { operations.push(() => rows.delete(key)); },
              index() {
                return {getAll(range) {
                  const result = {};
                  queueMicrotask(() => { result.result = [...rows.values()].filter(row => row.owner === range); result.onsuccess?.(); });
                  return result;
                }};
              }
            };
            const transaction = {objectStore: () => objectStore};
            setTimeout(() => {
              for (const operation of operations) operation();
              transaction.oncomplete?.();
            }, 0);
            return transaction;
          },
          close() {}
        };
        if (upgraded) request.onupgradeneeded?.();
        request.onsuccess?.();
      }, 0);
      return request;
    }
  };
  Object.defineProperty(globalThis, 'indexedDB', {value: fakeIndexedDb, configurable: true});
  Object.defineProperty(globalThis, 'IDBKeyRange', {value: {only: value => value}, configurable: true});
  t.after(() => {
    delete globalThis.indexedDB;
    delete globalThis.IDBKeyRange;
  });

  const env = await boot('#/learning/notes', {user});
  const course = courses[0];
  const node = nodes.find(item => unlocked(item.id));
  assert.ok(course && node);
  await env.submit('personal-note', {title: 'Ôn mạng', content: 'Ghi chú của tôi', course: course.id, node: ''});
  assert.match(env.app.innerHTML, /Ôn mạng/);
  const note = env.backend.calls.find(call => call[0] === 'savePersonalNote');
  assert.equal(note[1].title, 'Ôn mạng');

  env.go('#/learning/review');
  await settle();
  await env.submit('spaced-add', {node: node.id});
  assert.ok(env.backend.calls.some(call => call[0] === 'addSpacedReviewNode' && call[1] === node.id));
  env.go(`#/learning/review/${node.id}`);
  await settle();
  assert.match(env.app.innerHTML, /Đánh giá mức độ ghi nhớ/);
  env.click({action: 'spaced-rate', id: node.id, rating: 'good'});
  await settle();
  const rating = env.backend.calls.find(call => call[0] === 'rateSpacedReviewNode');
  assert.deepEqual(rating.slice(1), [node.id, 'good', 3 * 86400]);

  env.go('#/learning/offline');
  await settle();
  env.click({action: 'offline-save', kind: 'note', id: 'note-1'});
  await settle();
  assert.ok(state.offline.items.some(item => item.kind === 'note' && item.id === 'note-1'));
  await saveOfflineRecord('another-account', {kind: 'note', id: 'note-1', title: 'Private other note', payload: {content: 'separate'}});
  assert.equal((await listOfflineRecords('another-account'))[0].title, 'Private other note');
  assert.equal((await listOfflineRecords(user.id))[0].title, 'Ôn mạng');
  env.go('#/learning/offline/note/note-1');
  await settle();
  assert.match(env.app.innerHTML, /Ghi chú của tôi/);
  assert.doesNotMatch(env.app.innerHTML, /personal_note_save|access_token/i);
});
