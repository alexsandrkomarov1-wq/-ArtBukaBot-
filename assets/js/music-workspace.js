(() => {
  "use strict";
  const $ = (id) => document.getElementById(id);
  const input = $("music-files");
  if (!input) return;

  const ui = {
    playlistName: $("music-playlist-name"),
    save: $("music-save-files"),
    importStatus: $("music-import-status"),
    playlistFilter: $("music-playlist-filter"),
    search: $("music-search"),
    list: $("music-track-list"),
    count: $("music-track-count"),
    audio: $("music-audio"),
    title: $("music-player-title"),
    meta: $("music-player-meta"),
    previous: $("music-previous"),
    toggle: $("music-toggle"),
    next: $("music-next"),
    seek: $("music-seek"),
    currentTime: $("music-current-time"),
    duration: $("music-duration"),
    volume: $("music-volume"),
    playerStatus: $("music-player-status")
  };
  const DB_NAME = "komarova-core-music-library";
  const STORE = "tracks";
  let db = null;
  let pending = [];
  let tracks = [];
  let visible = [];
  let currentId = null;
  let currentUrl = null;

  const openDb = () => new Promise((resolve, reject) => {
    if (!("indexedDB" in window)) return reject(new Error("Браузер не поддерживает локальную библиотеку IndexedDB."));
    const request = indexedDB.open(DB_NAME, 1);
    request.onupgradeneeded = () => {
      const database = request.result;
      if (!database.objectStoreNames.contains(STORE)) database.createObjectStore(STORE, { keyPath: "id" });
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error || new Error("Не удалось открыть локальную библиотеку."));
  });

  const transaction = (mode, action) => new Promise((resolve, reject) => {
    const tx = db.transaction(STORE, mode);
    const store = tx.objectStore(STORE);
    let result;
    try { result = action(store); } catch (error) { reject(error); return; }
    tx.oncomplete = () => resolve(result && result.result !== undefined ? result.result : result);
    tx.onerror = () => reject(tx.error || new Error("Ошибка локального хранилища."));
    tx.onabort = () => reject(tx.error || new Error("Операция отменена."));
  });

  const formatTime = (seconds) => {
    if (!Number.isFinite(seconds) || seconds < 0) return "0:00";
    const value = Math.floor(seconds);
    return Math.floor(value / 60) + ":" + String(value % 60).padStart(2, "0");
  };
  const formatSize = (bytes) => {
    if (bytes < 1024) return bytes + " Б";
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(0) + " КБ";
    return (bytes / 1024 / 1024).toFixed(1) + " МБ";
  };
  const titleFromName = (name) => name.replace(/\.[^.]+$/, "").replace(/[_-]+/g, " ").trim();

  async function loadTracks() {
    tracks = await transaction("readonly", (store) => store.getAll());
    tracks.sort((a, b) => b.addedAt - a.addedAt);
    render();
  }

  function renderPlaylists() {
    const selected = ui.playlistFilter.value || "all";
    const names = [...new Set(tracks.map((track) => track.playlist).filter(Boolean))].sort((a, b) => a.localeCompare(b, "ru"));
    ui.playlistFilter.replaceChildren();
    const all = document.createElement("option");
    all.value = "all";
    all.textContent = "Все композиции";
    ui.playlistFilter.append(all);
    names.forEach((name) => {
      const option = document.createElement("option");
      option.value = name;
      option.textContent = name;
      ui.playlistFilter.append(option);
    });
    ui.playlistFilter.value = names.includes(selected) ? selected : "all";
  }

  function render() {
    renderPlaylists();
    const query = ui.search.value.trim().toLocaleLowerCase("ru");
    const playlist = ui.playlistFilter.value;
    visible = tracks.filter((track) =>
      (playlist === "all" || track.playlist === playlist) &&
      (!query || (track.title + " " + track.fileName + " " + track.playlist).toLocaleLowerCase("ru").includes(query))
    );
    ui.count.textContent = tracks.length + (tracks.length === 1 ? " композиция" : tracks.length >= 2 && tracks.length <= 4 ? " композиции" : " композиций");
    ui.list.replaceChildren();
    if (!visible.length) {
      const empty = document.createElement("p");
      empty.className = "music-empty";
      empty.textContent = tracks.length ? "По этому фильтру ничего не найдено." : "Пока нет сохранённых композиций. Добавь аудиофайлы выше.";
      ui.list.append(empty);
      return;
    }
    visible.forEach((track) => {
      const row = document.createElement("article");
      row.className = "music-track-row" + (track.id === currentId ? " is-playing" : "");
      const play = document.createElement("button");
      play.type = "button";
      play.className = "music-track-select";
      play.textContent = track.id === currentId && !ui.audio.paused ? "Ⅱ" : "▶";
      play.setAttribute("aria-label", "Воспроизвести " + track.title);
      play.addEventListener("click", () => {
        if (track.id === currentId && !ui.audio.paused) ui.audio.pause();
        else void playTrack(track, true);
      });
      const info = document.createElement("span");
      info.className = "music-track-info";
      const title = document.createElement("strong");
      title.textContent = track.title;
      const meta = document.createElement("small");
      meta.textContent = (track.playlist || "Без подборки") + " · " + formatSize(track.size) + " · " + new Date(track.addedAt).toLocaleDateString("ru-RU");
      info.append(title, meta);
      const remove = document.createElement("button");
      remove.type = "button";
      remove.className = "music-track-remove";
      remove.textContent = "Удалить";
      remove.addEventListener("click", () => void removeTrack(track));
      row.append(play, info, remove);
      ui.list.append(row);
    });
  }

  async function playTrack(track, autoplay) {
    if (currentUrl) URL.revokeObjectURL(currentUrl);
    currentUrl = URL.createObjectURL(track.blob);
    currentId = track.id;
    ui.audio.src = currentUrl;
    ui.audio.load();
    ui.title.textContent = track.title;
    ui.meta.textContent = (track.playlist || "Без подборки") + " · " + track.fileName;
    ui.toggle.disabled = false;
    ui.previous.disabled = visible.length < 2;
    ui.next.disabled = visible.length < 2;
    ui.seek.disabled = false;
    ui.playerStatus.textContent = "Файл воспроизводится локально на этом устройстве.";
    render();
    if (autoplay) {
      try { await ui.audio.play(); }
      catch (_) { ui.playerStatus.textContent = "Браузер не запустил воспроизведение. Нажми «Слушать» ещё раз."; }
    }
  }

  async function removeTrack(track) {
    if (currentId === track.id) {
      ui.audio.pause();
      ui.audio.removeAttribute("src");
      ui.audio.load();
      currentId = null;
      if (currentUrl) URL.revokeObjectURL(currentUrl);
      currentUrl = null;
      ui.title.textContent = "Ничего не выбрано";
      ui.meta.textContent = "Выбери композицию из библиотеки.";
      ui.toggle.disabled = true;
    }
    await transaction("readwrite", (store) => store.delete(track.id));
    await loadTracks();
    ui.playerStatus.textContent = "Локальная копия удалена из библиотеки этого браузера.";
  }

  function moveTrack(direction) {
    const index = visible.findIndex((track) => track.id === currentId);
    if (!visible.length) return;
    const nextIndex = index < 0 ? 0 : (index + direction + visible.length) % visible.length;
    void playTrack(visible[nextIndex], true);
  }

  input.addEventListener("change", () => {
    pending = Array.from(input.files || []).filter((file) => file.type.startsWith("audio/") || /\.(mp3|m4a|aac|wav|ogg|opus|flac)$/i.test(file.name));
    ui.save.disabled = pending.length === 0;
    ui.importStatus.textContent = pending.length
      ? "Подготовлено аудиофайлов: " + pending.length + ". Укажи название подборки и сохрани их."
      : "Поддерживаемые аудиофайлы не найдены.";
  });

  ui.save.addEventListener("click", async () => {
    if (!pending.length) return;
    ui.save.disabled = true;
    const playlist = ui.playlistName.value.trim().slice(0, 80);
    try {
      const records = pending.map((file) => ({
        id: crypto.randomUUID(),
        title: titleFromName(file.name),
        fileName: file.name,
        type: file.type || "application/octet-stream",
        size: file.size,
        playlist,
        addedAt: Date.now(),
        blob: file
      }));
      await transaction("readwrite", (store) => records.forEach((record) => store.add(record)));
      pending = [];
      input.value = "";
      ui.importStatus.textContent = "Сохранено в локальную библиотеку: " + records.length + ". Файлы не отправлялись в облако.";
      await loadTracks();
    } catch (error) {
      ui.importStatus.textContent = "Не удалось сохранить файлы: " + (error && error.name === "QuotaExceededError" ? "недостаточно места в хранилище браузера." : error.message);
    } finally {
      ui.save.disabled = pending.length === 0;
    }
  });

  ui.playlistFilter.addEventListener("change", render);
  ui.search.addEventListener("input", render);
  ui.previous.addEventListener("click", () => moveTrack(-1));
  ui.next.addEventListener("click", () => moveTrack(1));
  ui.toggle.addEventListener("click", async () => {
    if (!ui.audio.src) return;
    if (ui.audio.paused) {
      try { await ui.audio.play(); } catch (_) { ui.playerStatus.textContent = "Не удалось запустить этот аудиофайл."; }
    } else ui.audio.pause();
  });
  ui.audio.addEventListener("play", () => { ui.toggle.textContent = "Ⅱ Пауза"; render(); });
  ui.audio.addEventListener("pause", () => { ui.toggle.textContent = "▶ Слушать"; render(); });
  ui.audio.addEventListener("ended", () => moveTrack(1));
  ui.audio.addEventListener("loadedmetadata", () => {
    ui.seek.max = String(Math.max(1, Math.floor(ui.audio.duration || 0)));
    ui.seek.value = "0";
    ui.duration.textContent = formatTime(ui.audio.duration);
  });
  ui.audio.addEventListener("timeupdate", () => {
    ui.seek.value = String(Math.floor(ui.audio.currentTime || 0));
    ui.currentTime.textContent = formatTime(ui.audio.currentTime);
  });
  ui.audio.addEventListener("error", () => {
    ui.playerStatus.textContent = "Браузер не поддерживает кодек этого файла или файл повреждён.";
  });
  ui.seek.addEventListener("input", () => {
    if (Number.isFinite(ui.audio.duration)) ui.audio.currentTime = Number(ui.seek.value);
  });
  ui.volume.addEventListener("input", () => { ui.audio.volume = Number(ui.volume.value) / 100; });
  ui.audio.volume = Number(ui.volume.value) / 100;

  window.addEventListener("pagehide", () => {
    ui.audio.pause();
    if (currentUrl) URL.revokeObjectURL(currentUrl);
  });

  openDb().then(async (database) => {
    db = database;
    await loadTracks();
    ui.playerStatus.textContent = "Локальная музыкальная библиотека готова.";
  }).catch((error) => {
    ui.importStatus.textContent = error.message;
    ui.save.disabled = true;
  });
})();
