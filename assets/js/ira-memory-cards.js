(() => {
  "use strict";
  const root = document.querySelector("[data-ira-memory-cards]");
  if (!root || root.dataset.ready) return;
  root.dataset.ready = "true";

  const form = root.querySelector("[data-memory-form]");
  const titleField = root.querySelector("[data-memory-title]");
  const noteField = root.querySelector("[data-memory-note]");
  const photoField = root.querySelector("[data-memory-photo]");
  const list = root.querySelector("[data-memory-list]");
  const status = root.querySelector("[data-memory-status]");
  const submit = form?.querySelector('button[type="submit"]');
  const DB_NAME = "komarova-ira-private-memories";
  const STORE = "cards";
  const MAX_IMAGE_BYTES = 10 * 1024 * 1024;
  let db = null;
  const objectUrls = new Set();

  function announce(message, state = "info") {
    if (!status) return;
    status.textContent = message;
    status.dataset.state = state;
  }
  function openDatabase() {
    return new Promise((resolve, reject) => {
      if (!("indexedDB" in window)) return reject(new Error("Локальное хранилище IndexedDB недоступно в этом браузере."));
      const request = indexedDB.open(DB_NAME, 1);
      request.onupgradeneeded = () => {
        const database = request.result;
        if (!database.objectStoreNames.contains(STORE)) {
          const store = database.createObjectStore(STORE, { keyPath: "id" });
          store.createIndex("createdAt", "createdAt", { unique: false });
        }
      };
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error || new Error("Не удалось открыть локальное хранилище."));
      request.onblocked = () => reject(new Error("Закройте другую вкладку KOMAROVA_CORE и повторите попытку."));
    });
  }
  function transaction(mode, action) {
    return new Promise((resolve, reject) => {
      const tx = db.transaction(STORE, mode);
      const store = tx.objectStore(STORE);
      let request;
      try { request = action(store); }
      catch (error) { reject(error); return; }
      tx.oncomplete = () => resolve(request?.result);
      tx.onerror = () => reject(tx.error || request?.error || new Error("Ошибка локального хранилища."));
      tx.onabort = () => reject(tx.error || new Error("Операция отменена."));
    });
  }
  function makeId() {
    return window.crypto?.randomUUID?.() || ("ira-" + Date.now() + "-" + Math.random().toString(36).slice(2));
  }
  function dateLabel(value) {
    try { return new Intl.DateTimeFormat("ru-RU", { dateStyle: "medium", timeStyle: "short" }).format(new Date(value)); }
    catch (_) { return new Date(value).toLocaleString(); }
  }
  function renderCard(item) {
    const card = document.createElement("article");
    card.className = "ira-memory-card";
    if (item.photo instanceof Blob) {
      const image = document.createElement("img");
      const url = URL.createObjectURL(item.photo);
      objectUrls.add(url);
      image.src = url;
      image.alt = item.title || "Фотография из личной карточки";
      image.loading = "lazy";
      card.appendChild(image);
    }
    const body = document.createElement("div");
    body.className = "ira-memory-card__body";
    const heading = document.createElement("h3");
    heading.textContent = item.title || "Личная заметка";
    const note = document.createElement("p");
    note.textContent = item.note || "Фотография без заметки.";
    const time = document.createElement("time");
    time.dateTime = new Date(item.createdAt).toISOString();
    time.textContent = dateLabel(item.createdAt);
    const remove = document.createElement("button");
    remove.type = "button";
    remove.className = "ira-memory-card__delete";
    remove.textContent = "Удалить карточку";
    remove.addEventListener("click", async () => {
      if (!window.confirm("Удалить эту карточку из локальной памяти Ирочки?")) return;
      remove.disabled = true;
      try {
        await transaction("readwrite", store => store.delete(item.id));
        await refresh();
        announce("Карточка удалена с этого устройства.", "success");
      } catch (error) {
        remove.disabled = false;
        announce(error.message, "error");
      }
    });
    body.append(heading, note, time, remove);
    card.appendChild(body);
    return card;
  }
  async function refresh() {
    for (const url of objectUrls) URL.revokeObjectURL(url);
    objectUrls.clear();
    const records = await transaction("readonly", store => store.getAll());
    records.sort((a, b) => b.createdAt - a.createdAt);
    list.replaceChildren();
    if (!records.length) {
      const empty = document.createElement("div");
      empty.className = "ira-memory-cards__empty";
      empty.textContent = "Здесь будут ваши фотографии и заметки. Они сохраняются только в этом браузере на этом устройстве.";
      list.appendChild(empty);
      return;
    }
    const fragment = document.createDocumentFragment();
    records.forEach(item => fragment.appendChild(renderCard(item)));
    list.appendChild(fragment);
  }
  form?.addEventListener("submit", async event => {
    event.preventDefault();
    if (!db || submit?.disabled) return;
    const photo = photoField?.files?.[0] || null;
    const title = String(titleField?.value || "").trim().slice(0, 100);
    const note = String(noteField?.value || "").trim().slice(0, 2000);
    if (!title && !note && !photo) {
      announce("Добавьте заметку, название или фотографию.", "error");
      return;
    }
    if (photo && !["image/jpeg", "image/png", "image/webp", "image/gif"].includes(photo.type)) {
      announce("Поддерживаются JPG, PNG, WebP и GIF.", "error");
      return;
    }
    if (photo && photo.size > MAX_IMAGE_BYTES) {
      announce("Фотография больше 10 МБ. Выберите файл поменьше.", "error");
      return;
    }
    if (photo && photo.size === 0) {
      announce("Файл пустой или не удалось прочитать фотографию.", "error");
      return;
    }
    if (submit) submit.disabled = true;
    announce("Сохраняю карточку на этом устройстве…");
    try {
      await transaction("readwrite", store => store.add({
        id: makeId(), title, note, photo, createdAt: Date.now()
      }));
      form.reset();
      await refresh();
      announce("Карточка сохранена локально. Фотография никуда не отправлялась.", "success");
    } catch (error) {
      announce(error.message || "Не удалось сохранить карточку.", "error");
    } finally {
      if (submit) submit.disabled = false;
    }
  });
  openDatabase().then(async database => {
    db = database;
    await refresh();
    announce("Личная память готова. Данные хранятся локально в этом браузере.", "success");
  }).catch(error => {
    announce(error.message + " Чат и голос Ирочки продолжают работать независимо.", "error");
    if (submit) submit.disabled = true;
  });
  window.addEventListener("pagehide", () => {
    for (const url of objectUrls) URL.revokeObjectURL(url);
    objectUrls.clear();
  }, { once: true });
})();
