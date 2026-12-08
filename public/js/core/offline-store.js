const DB_NAME = 'hustree-offline-v1';
const STORE = 'content';
const KINDS = new Set(['note', 'formula', 'node']);
let dbPromise;

function openDb() {
  if (!globalThis.indexedDB) return Promise.reject(new Error('Trình duyệt không hỗ trợ IndexedDB.'));
  if (dbPromise) return dbPromise;
  dbPromise = new Promise((resolve, reject) => {
    const request = globalThis.indexedDB.open(DB_NAME, 1);
    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(STORE)) {
        const store = db.createObjectStore(STORE, {keyPath: 'key'});
        store.createIndex('owner', 'owner', {unique: false});
      }
    };
    request.onsuccess = () => {
      const db = request.result;
      db.onversionchange = () => { db.close(); dbPromise = null; };
      resolve(db);
    };
    request.onerror = () => { dbPromise = null; reject(request.error || new Error('Không mở được kho offline.')); };
    request.onblocked = () => { dbPromise = null; reject(new Error('Kho offline đang được một tab khác sử dụng. Hãy tải lại trang.')); };
  }).catch(error => {
    dbPromise = null;
    throw error;
  });
  return dbPromise;
}

function recordKey(owner, kind, id) {
  if (!owner || !KINDS.has(kind) || !id) throw new Error('Nội dung offline không hợp lệ.');
  return `${owner}:${kind}:${id}`;
}

export function makeOfflineRecord(owner, {kind, id, courseId = '', nodeId = '', title, payload, updatedAt = null}) {
  if (!title || !payload || typeof payload !== 'object') throw new Error('Thiếu nội dung cần lưu offline.');
  return {
    key: recordKey(owner, kind, String(id)), owner, kind, id: String(id),
    courseId: String(courseId || ''), nodeId: String(nodeId || ''),
    title: String(title), payload, updatedAt, cachedAt: new Date().toISOString()
  };
}

export async function saveOfflineRecord(owner, content) {
  const record = makeOfflineRecord(owner, content);
  const db = await openDb();
  return new Promise((resolve, reject) => {
    const transaction = db.transaction(STORE, 'readwrite');
    transaction.objectStore(STORE).put(record);
    transaction.oncomplete = () => resolve(record);
    transaction.onerror = () => reject(transaction.error || new Error('Không lưu được nội dung offline.'));
    transaction.onabort = () => reject(transaction.error || new Error('Đã hủy thao tác lưu offline.'));
  });
}

export async function listOfflineRecords(owner) {
  if (!owner) throw new Error('Bạn cần đăng nhập để xem nội dung offline.');
  const db = await openDb();
  return new Promise((resolve, reject) => {
    const transaction = db.transaction(STORE, 'readonly');
    const request = transaction.objectStore(STORE).index('owner').getAll(IDBKeyRange.only(owner));
    request.onsuccess = () => resolve(request.result.sort((a, b) => b.cachedAt.localeCompare(a.cachedAt)));
    request.onerror = () => reject(request.error || new Error('Không đọc được kho offline.'));
    transaction.onabort = () => reject(transaction.error || new Error('Không đọc được kho offline.'));
  });
}

export async function getOfflineRecord(owner, kind, id) {
  const key = recordKey(owner, kind, String(id));
  const db = await openDb();
  return new Promise((resolve, reject) => {
    const transaction = db.transaction(STORE, 'readonly');
    const request = transaction.objectStore(STORE).get(key);
    request.onsuccess = () => resolve(request.result?.owner === owner ? request.result : null);
    request.onerror = () => reject(request.error || new Error('Không đọc được nội dung offline.'));
  });
}

export async function deleteOfflineRecord(owner, kind, id) {
  const key = recordKey(owner, kind, String(id));
  const db = await openDb();
  return new Promise((resolve, reject) => {
    const transaction = db.transaction(STORE, 'readwrite');
    const store = transaction.objectStore(STORE);
    const request = store.get(key);
    request.onsuccess = () => {
      if (request.result?.owner === owner) store.delete(key);
    };
    request.onerror = () => reject(request.error || new Error('Không xóa được nội dung offline.'));
    transaction.oncomplete = () => resolve(Boolean(request.result?.owner === owner));
    transaction.onerror = () => reject(transaction.error || new Error('Không xóa được nội dung offline.'));
    transaction.onabort = () => reject(transaction.error || new Error('Đã hủy thao tác xóa offline.'));
  });
}

export async function hasOfflineContent(owner) {
  return (await listOfflineRecords(owner)).length > 0;
}
