const DB_NAME = 'jonathan_local_db';
const DB_VERSION = 1;

export const STORES = {
  SLOTS: 'slots',
  SLOT_ATTACHMENTS: 'slot_attachments',
  DIARY_ENTRIES: 'diary_entries',
  TIMER_SESSIONS: 'timer_sessions',
  MEDIA_LIBRARY: 'media_library',
  VERSES: 'verses',
  STORIES: 'stories'
};

let dbPromise = null;

/**
 * Generates a unique local ID for records.
 */
export function generateId(prefix = 'id') {
  if (typeof crypto !== 'undefined' && crypto.randomUUID) {
    return `${prefix}_${crypto.randomUUID()}`;
  }
  return `${prefix}_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`;
}

/**
 * Opens (or initializes) the IndexedDB database with all 7 schema stores.
 */
export function openDB() {
  if (dbPromise) return dbPromise;

  dbPromise = new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION);

    request.onupgradeneeded = (event) => {
      const db = event.target.result;

      // 1. Slots: schedule blocks with optional alarm, diary, and timer flags
      if (!db.objectStoreNames.contains(STORES.SLOTS)) {
        const store = db.createObjectStore(STORES.SLOTS, { keyPath: 'id' });
        store.createIndex('by_start_time', 'startTime', { unique: false });
      }

      // 2. Slot attachments: links slots to media items (photos, videos, songs)
      if (!db.objectStoreNames.contains(STORES.SLOT_ATTACHMENTS)) {
        const store = db.createObjectStore(STORES.SLOT_ATTACHMENTS, { keyPath: 'id' });
        store.createIndex('by_slot', 'slotId', { unique: false });
        store.createIndex('by_media', 'mediaId', { unique: false });
      }

      // 3. Diary entries: date, passage read, message received, prayer note
      if (!db.objectStoreNames.contains(STORES.DIARY_ENTRIES)) {
        const store = db.createObjectStore(STORES.DIARY_ENTRIES, { keyPath: 'id' });
        store.createIndex('by_date', 'date', { unique: false });
      }

      // 4. Timer sessions: slot link, start time, end time, duration (seconds)
      if (!db.objectStoreNames.contains(STORES.TIMER_SESSIONS)) {
        const store = db.createObjectStore(STORES.TIMER_SESSIONS, { keyPath: 'id' });
        store.createIndex('by_slot', 'slotId', { unique: false });
        store.createIndex('by_start', 'startTime', { unique: false });
      }

      // 5. Media library: filePath (for Android), blob (for web preview), type, title
      if (!db.objectStoreNames.contains(STORES.MEDIA_LIBRARY)) {
        const store = db.createObjectStore(STORES.MEDIA_LIBRARY, { keyPath: 'id' });
        store.createIndex('by_type', 'type', { unique: false });
      }

      // 6. Verses: reference, text, moodTags, keywords, lastShown
      if (!db.objectStoreNames.contains(STORES.VERSES)) {
        const store = db.createObjectStore(STORES.VERSES, { keyPath: 'id' });
        store.createIndex('by_last_shown', 'lastShown', { unique: false });
      }

      // 7. Stories: title, reference, text, moodTags, keywords, lastShown
      if (!db.objectStoreNames.contains(STORES.STORIES)) {
        const store = db.createObjectStore(STORES.STORIES, { keyPath: 'id' });
        store.createIndex('by_last_shown', 'lastShown', { unique: false });
      }
    };

    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });

  return dbPromise;
}

/**
 * Helper to run an IndexedDB transaction cleanly.
 */
async function runTx(storeName, mode, operation) {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(storeName, mode);
    const store = tx.objectStore(storeName);
    const req = operation(store);

    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

export const db = {
  open: openDB,
  generateId,

  getAll(storeName) {
    return runTx(storeName, 'readonly', (store) => store.getAll());
  },

  getById(storeName, id) {
    return runTx(storeName, 'readonly', (store) => store.get(id));
  },

  getByIndex(storeName, indexName, value) {
    return runTx(storeName, 'readonly', (store) =>
      store.index(indexName).getAll(value)
    );
  },

  put(storeName, item) {
    return runTx(storeName, 'readwrite', (store) => store.put(item));
  },

  delete(storeName, id) {
    return runTx(storeName, 'readwrite', (store) => store.delete(id));
  },

  clear(storeName) {
    return runTx(storeName, 'readwrite', (store) => store.clear());
  },

  async getCounts() {
    const counts = {};
    for (const storeName of Object.values(STORES)) {
      const items = await this.getAll(storeName);
      counts[storeName] = items.length;
    }
    return counts;
  }
};
