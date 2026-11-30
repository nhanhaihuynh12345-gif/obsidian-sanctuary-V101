/* OISA IndexedDB namespace. Legacy localStorage evidence is intentionally untouched. */
(function (global) {
  'use strict';
  const DB_NAME = 'obsidian_sanctuary_oisa';
  const DB_VERSION = 1;
  const STORES = [
    'profiles', 'sessions', 'inner_maps', 'decision_trials', 'growth_milestones',
    'memory_capsules', 'emotion_checkins', 'scenario_progress', 'safety_events', 'audit_events'
  ];
  let dbPromise;
  function open() {
    if (!('indexedDB' in global)) return Promise.reject(new Error('Trình duyệt không hỗ trợ IndexedDB'));
    if (dbPromise) return dbPromise;
    dbPromise = new Promise((resolve, reject) => {
      const request = indexedDB.open(DB_NAME, DB_VERSION);
      request.onupgradeneeded = () => {
        const database = request.result;
        STORES.forEach(name => {
          if (!database.objectStoreNames.contains(name)) database.createObjectStore(name, { keyPath: 'id' });
        });
      };
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error || new Error('Không thể mở kho dữ liệu OISA'));
      request.onblocked = () => reject(new Error('Kho dữ liệu đang bị khóa bởi tab khác'));
    });
    return dbPromise;
  }
  async function put(store, record) {
    if (!STORES.includes(store)) throw new TypeError('Unknown OISA store');
    if (!record || typeof record.id !== 'string' || !record.id) throw new TypeError('Record requires a string id');
    const db = await open();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(store, 'readwrite');
      tx.objectStore(store).put(record);
      tx.oncomplete = () => resolve(record);
      tx.onerror = () => reject(tx.error || new Error('Không thể lưu dữ liệu'));
      tx.onabort = () => reject(tx.error || new Error('Giao dịch lưu bị hủy'));
    });
  }
  async function getAll(store) {
    if (!STORES.includes(store)) throw new TypeError('Unknown OISA store');
    const db = await open();
    return new Promise((resolve, reject) => {
      const request = db.transaction(store, 'readonly').objectStore(store).getAll();
      request.onsuccess = () => resolve(request.result || []);
      request.onerror = () => reject(request.error || new Error('Không thể đọc dữ liệu'));
    });
  }
  async function remove(store, id) {
    if (!STORES.includes(store)) throw new TypeError('Unknown OISA store');
    const db = await open();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(store, 'readwrite');
      tx.objectStore(store).delete(id);
      tx.oncomplete = () => resolve(true);
      tx.onerror = () => reject(tx.error || new Error('Không thể xóa dữ liệu'));
    });
  }
  global.OISA = global.OISA || {};
  global.OISA.storage = Object.freeze({ dbName: DB_NAME, dbVersion: DB_VERSION, stores: STORES.slice(), open, put, getAll, remove });
})(window);
