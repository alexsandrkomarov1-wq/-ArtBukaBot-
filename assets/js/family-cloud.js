(() => {
  "use strict";
  const roots = Array.from(document.querySelectorAll("[data-family-cloud]"));
  if (!roots.length) return;
  const state = { apiUrl: "", accessLoginUrl: "", configured: false, accessReady: false, authorized: false };
  const text = (node, value) => { if (node) node.textContent = value; };
  const setStatus = (root, value, error = false) => {
    const node = root.querySelector("[data-fc-status]");
    text(node, value);
    if (node) node.dataset.state = error ? "error" : "ok";
  };
  function loginUrl() {
    if (!state.accessLoginUrl) return "";
    try {
      const url = new URL(state.accessLoginUrl);
      url.searchParams.set("redirect_url", window.location.href);
      return url.toString();
    } catch (_) {
      return "";
    }
  }
  function updateAuth(root) {
    const signIn = root.querySelector("[data-fc-signin]");
    if (signIn) {
      signIn.href = loginUrl() || "#";
      signIn.hidden = state.authorized || !state.configured || !state.accessReady;
    }
    const signOut = root.querySelector("[data-fc-signout]");
    if (signOut) signOut.hidden = !state.authorized;
    root.querySelectorAll("[data-fc-private]").forEach(node => { node.hidden = !state.authorized || !state.configured; });
  }
  function updateAll() {
    roots.forEach(updateAuth);
  }
  async function api(path, options = {}) {
    const response = await fetch(state.apiUrl + path, { ...options, credentials: "include", cache: "no-store" });
    if (response.redirected || (response.url && response.url.includes("/cdn-cgi/access/login"))) {
      state.authorized = false;
      updateAll();
      throw new Error("Требуется вход через Cloudflare Access. Нажмите кнопку входа в семейное облако.");
    }
    const isJson = (response.headers.get("content-type") || "").includes("application/json");
    const payload = isJson ? await response.json() : null;
    if (response.status === 401) {
      state.authorized = false;
      updateAll();
      throw new Error("Сеанс Cloudflare Access не подтверждён. Войдите в семейное облако.");
    }
    if (response.status === 403) {
      state.authorized = false;
      updateAll();
      throw new Error("Этот адрес электронной почты не включён в семейный список доступа.");
    }
    if (!response.ok) throw new Error(payload?.error || ("Ошибка семейного облака: HTTP " + response.status));
    if (!isJson) throw new Error("Worker вернул неожиданный ответ. Проверьте Cloudflare Access и адрес API.");
    state.authorized = true;
    updateAll();
    return payload;
  }
  async function loadConfiguration(root) {
    state.apiUrl = (root.dataset.apiUrl || "").replace(/\/+$/, "");
    if (!state.apiUrl) throw new Error("Адрес семейного Worker не задан.");
    const response = await fetch(state.apiUrl + "/health", { cache: "no-store" });
    if (!response.ok) throw new Error("Семейный Worker пока не отвечает.");
    const health = await response.json();
    state.configured = Boolean(health.archiveConfigured);
    state.accessReady = Boolean(health.familyAccessConfigured && health.familyAccessLoginUrl);
    state.accessLoginUrl = health.familyAccessLoginUrl || "";
    updateAll();
    if (!state.configured) {
      roots.forEach(item => setStatus(item, "Cloudflare R2 ещё не привязан к Worker. Загрузка выключена; Google Drive остаётся отдельной временной точкой обмена."));
      return;
    }
    if (!state.accessReady) {
      roots.forEach(item => setStatus(item, "Вход Cloudflare Access ещё не настроен. Семейный архив закрыт; Google-вход для Drive не используется как вход в R2."));
      return;
    }
    roots.forEach(item => {
      if (item.querySelector("[data-fc-items]")) void refreshMedia(item);
      if (item.querySelector("[data-wc-list]")) void refreshWalks(item);
    });
  }
  async function upload(file, meta = {}) {
    const query = new URLSearchParams({
      filename: file.name,
      title: meta.title || file.name,
      category: meta.category || "family",
      capturedAt: meta.capturedAt || "",
      walkId: meta.walkId || ""
    });
    return api("/api/archive/upload?" + query.toString(), {
      method: "POST",
      headers: { "Content-Type": file.type || "application/octet-stream" },
      body: file
    });
  }
  async function mediaBlob(id) {
    const response = await fetch(state.apiUrl + "/api/archive/content/" + encodeURIComponent(id), {
      credentials: "include",
      cache: "no-store"
    });
    if (response.redirected || response.status === 401 || response.status === 403) {
      state.authorized = false;
      updateAll();
      throw new Error("Для чтения семейного оригинала требуется действующий вход Cloudflare Access.");
    }
    if (!response.ok) throw new Error("Не удалось открыть оригинал: HTTP " + response.status);
    return response.blob();
  }
  async function refreshMedia(root) {
    const list = root.querySelector("[data-fc-items]");
    if (!list) return;
    try {
      const result = await api("/api/archive/items");
      list.replaceChildren();
      if (!result.items.length) {
        const empty = document.createElement("p");
        empty.textContent = "В семейном облаке пока нет материалов.";
        list.append(empty);
      }
      result.items.forEach(item => {
        const row = document.createElement("article");
        row.className = "fc-item";
        const info = document.createElement("div");
        const title = document.createElement("strong");
        title.textContent = item.title || item.name;
        const meta = document.createElement("small");
        meta.textContent = [item.category, item.contentType, Math.ceil(item.size / 1048576) + " МБ", item.capturedAt || ""].filter(Boolean).join(" · ");
        info.append(title, meta);
        const actions = document.createElement("div");
        actions.className = "fc-actions";
        const download = document.createElement("button");
        download.type = "button";
        download.textContent = "Скачать";
        download.addEventListener("click", async () => {
          download.disabled = true;
          try {
            const blob = await mediaBlob(item.id);
            const objectUrl = URL.createObjectURL(blob);
            const anchor = document.createElement("a");
            anchor.href = objectUrl;
            anchor.download = item.name || "family-file";
            anchor.click();
            window.setTimeout(() => URL.revokeObjectURL(objectUrl), 60000);
          } catch (error) {
            setStatus(root, error.message, true);
          } finally {
            download.disabled = false;
          }
        });
        actions.append(download);
        if (item.contentType.startsWith("image/") && item.size <= 30 * 1024 * 1024) {
          const open = document.createElement("button");
          open.type = "button";
          open.textContent = "Просмотр";
          open.addEventListener("click", async () => {
            try {
              const blob = await mediaBlob(item.id);
              const objectUrl = URL.createObjectURL(blob);
              const preview = root.querySelector("[data-fc-preview]");
              if (preview.dataset.objectUrl) URL.revokeObjectURL(preview.dataset.objectUrl);
              preview.dataset.objectUrl = objectUrl;
              preview.replaceChildren();
              const image = document.createElement("img");
              image.src = objectUrl;
              image.alt = item.title || item.name;
              preview.append(image);
              preview.hidden = false;
            } catch (error) {
              setStatus(root, error.message, true);
            }
          });
          actions.append(open);
        }
        row.append(info, actions);
        list.append(row);
      });
      setStatus(root, "Семейный архив R2 · материалов: " + result.items.length + (result.truncated ? " · список неполный" : "") + ".");
    } catch (error) {
      setStatus(root, error.message, true);
    }
  }
  async function refreshWalks(root) {
    const list = root.querySelector("[data-wc-list]");
    if (!list) return;
    try {
      const result = await api("/api/walks");
      list.replaceChildren();
      if (!result.walks.length) {
        const empty = document.createElement("p");
        empty.textContent = "Сохранённых семейных прогулок пока нет.";
        list.append(empty);
      }
      result.walks.forEach(walk => {
        const card = document.createElement("article");
        card.className = "fc-item";
        const info = document.createElement("div");
        const title = document.createElement("strong");
        title.textContent = walk.title;
        const meta = document.createElement("small");
        meta.textContent = [walk.city, walk.date, walk.stops?.length ? walk.stops.length + " остановок" : "", walk.mediaIds?.length ? walk.mediaIds.length + " файлов" : ""].filter(Boolean).join(" · ");
        const description = document.createElement("p");
        description.textContent = walk.description || "";
        info.append(title, meta, description);
        card.append(info);
        list.append(card);
      });
      text(root.querySelector("[data-wc-status]"), "Семейных прогулок: " + result.walks.length + (result.truncated ? " · список неполный" : "") + ".");
    } catch (error) {
      text(root.querySelector("[data-wc-status]"), error.message);
    }
  }
  async function saveWalk(root) {
    const title = root.querySelector("[data-wc-title]")?.value.trim();
    const city = root.querySelector("[data-wc-city]")?.value.trim();
    const description = root.querySelector("[data-wc-description]")?.value.trim();
    const date = root.querySelector("[data-wc-date]")?.value;
    const stops = (root.querySelector("[data-wc-stops]")?.value || "").split("\n").map(line => line.trim()).filter(Boolean).slice(0, 40).map((line, index) => ({ id: String(index + 1), title: line, description: "" }));
    const files = Array.from(root.querySelector("[data-wc-files]")?.files || []);
    const button = root.querySelector("[data-wc-save]");
    button.disabled = true;
    try {
      const result = await api("/api/walks", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ title, city, description, date, stops, mediaIds: [] }) });
      const mediaIds = [];
      for (let index = 0; index < files.length; index += 1) {
        text(root.querySelector("[data-wc-status]"), "Сохраняем материалы прогулки: " + (index + 1) + " из " + files.length + ".");
        const saved = await upload(files[index], { title: files[index].name, category: "travel", capturedAt: date, walkId: result.walk.id });
        mediaIds.push(saved.item.id);
      }
      if (mediaIds.length) {
        await api("/api/walks/" + result.walk.id, { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ...result.walk, mediaIds }) });
      }
      if (root.querySelector("[data-wc-files]")) root.querySelector("[data-wc-files]").value = "";
      text(root.querySelector("[data-wc-status]"), "Прогулка сохранена в общем облаке: " + result.walk.title + ".");
      await refreshWalks(root);
    } catch (error) {
      text(root.querySelector("[data-wc-status]"), error.message);
      await refreshWalks(root);
    } finally {
      button.disabled = false;
    }
  }
  roots.forEach(root => {
    root.querySelector("[data-fc-signout]")?.addEventListener("click", () => {
      const url = new URL("/cdn-cgi/access/logout", state.apiUrl);
      url.searchParams.set("redirect_url", window.location.href);
      window.location.href = url.toString();
    });
    root.querySelector("[data-fc-refresh]")?.addEventListener("click", () => void refreshMedia(root));
    root.querySelector("[data-fc-upload]")?.addEventListener("click", async () => {
      const input = root.querySelector("[data-fc-file]");
      const files = Array.from(input?.files || []);
      if (!files.length) return setStatus(root, "Сначала выберите фото, видео или аудио.", true);
      const button = root.querySelector("[data-fc-upload]");
      button.disabled = true;
      let done = 0;
      try {
        for (const file of files) {
          setStatus(root, "Передаём оригиналы в R2: " + (done + 1) + " из " + files.length + ".");
          await upload(file, {
            title: root.querySelector("[data-fc-title]")?.value.trim() || file.name,
            category: root.querySelector("[data-fc-category]")?.value,
            capturedAt: root.querySelector("[data-fc-date]")?.value
          });
          done += 1;
        }
        input.value = "";
        if (root.querySelector("[data-fc-title]")) root.querySelector("[data-fc-title]").value = "";
        await refreshMedia(root);
        setStatus(root, "В R2 сохранено файлов: " + done + ". Исходники на устройстве не изменены.");
      } catch (error) {
        setStatus(root, "Загружено " + done + " из " + files.length + ". " + error.message, true);
        await refreshMedia(root);
      } finally {
        button.disabled = false;
      }
    });
    root.querySelector("[data-wc-refresh]")?.addEventListener("click", () => void refreshWalks(root));
    root.querySelector("[data-wc-save]")?.addEventListener("click", () => void saveWalk(root));
    updateAuth(root);
  });
  const primaryRoot = roots[0];
  void loadConfiguration(primaryRoot).catch(error => roots.forEach(root => setStatus(root, error.message, true)));
  window.FamilyCloud = { api, upload, mediaBlob, refreshMedia, refreshWalks, get configured() { return state.configured && state.accessReady; } };
})();