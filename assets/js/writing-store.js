(() => {
  "use strict";
  const DB_NAME = "komarova-core-writing";
  const STORE = "entries";
  let connection;
  function open() {
    if (connection) return connection;
    connection = new Promise((resolve, reject) => {
      if (!("indexedDB" in window)) { reject(new Error("Локальное хранилище IndexedDB недоступно в этом браузере.")); return; }
      const request = indexedDB.open(DB_NAME, 1);
      request.onupgradeneeded = () => {
        const db = request.result;
        if (!db.objectStoreNames.contains(STORE)) {
          const store = db.createObjectStore(STORE, { keyPath: "id" });
          store.createIndex("area", "area", { unique: false });
          store.createIndex("updatedAt", "updatedAt", { unique: false });
        }
      };
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error || new Error("Не удалось открыть локальную библиотеку."));
    });
    return connection;
  }
  async function transact(mode, action) {
    const db = await open();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(STORE, mode);
      const store = tx.objectStore(STORE);
      let result;
      try { result = action(store); } catch (error) { reject(error); return; }
      tx.oncomplete = () => resolve(result && result.result !== undefined ? result.result : result);
      tx.onerror = () => reject(tx.error || new Error("Ошибка локального сохранения."));
      tx.onabort = () => reject(tx.error || new Error("Операция сохранения отменена."));
    });
  }
  async function save(entry) { await transact("readwrite", store => store.put(entry)); return entry; }
  async function list(area) {
    const db = await open();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(STORE, "readonly");
      const request = tx.objectStore(STORE).index("area").getAll(area);
      request.onsuccess = () => resolve((request.result || []).sort((a,b) => (b.updatedAt || "").localeCompare(a.updatedAt || "")));
      request.onerror = () => reject(request.error || new Error("Не удалось прочитать библиотеку."));
    });
  }
  async function archive(id, area) {
    const db = await open();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(STORE, "readwrite");
      const store = tx.objectStore(STORE);
      const get = store.get(id);
      get.onsuccess = () => {
        if (get.result && get.result.area === area) store.put({ ...get.result, archived: true, updatedAt: new Date().toISOString() });
      };
      tx.oncomplete = resolve;
      tx.onerror = () => reject(tx.error || new Error("Не удалось переместить запись в архив."));
    });
  }
  window.KCoreWritingStore = { open, save, list, archive };
})();
