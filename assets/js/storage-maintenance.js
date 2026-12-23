(() => {
  "use strict";
  const $ = id => document.getElementById(id);
  const status = $("kc-storage-status");
  const format = bytes => {
    if (!Number.isFinite(bytes) || bytes < 0) return "нет данных";
    if (bytes < 1024) return bytes + " Б";
    const units = ["КиБ","МиБ","ГиБ","ТиБ"];
    let value = bytes / 1024, unit = 0;
    while (value >= 1024 && unit < units.length - 1) { value /= 1024; unit++; }
    return value.toFixed(1) + " " + units[unit];
  };
  const setText = (id, value) => { const node = $(id); if (node) node.textContent = value; };
  async function measureBrowser() {
    let cacheBytes = 0, cacheCount = 0;
    if ("caches" in window) {
      const keys = await caches.keys();
      const appKeys = keys.filter(key => /^(komarova-core-offline-|komarova-core-pwa-|ira-komarova-)/.test(key));
      cacheCount = appKeys.length;
      for (const key of appKeys) {
        try {
          const cache = await caches.open(key);
          const requests = await cache.keys();
          for (const request of requests) {
            const response = await cache.match(request);
            if (!response) continue;
            const header = Number(response.headers.get("content-length") || 0);
            if (header) cacheBytes += header;
            else { try { cacheBytes += (await response.clone().blob()).size; } catch (_) {} }
          }
        } catch (_) {}
      }
    }
    const estimate = navigator.storage && navigator.storage.estimate ? await navigator.storage.estimate().catch(() => ({})) : {};
    setText("kc-storage-browser-cache", format(cacheBytes));
    setText("kc-storage-browser-cache-count", String(cacheCount));
    setText("kc-storage-origin-usage", format(Number(estimate.usage || 0)));
    setText("kc-storage-origin-quota", format(Number(estimate.quota || 0)));
    const pct = estimate.quota ? Math.round((estimate.usage || 0) / estimate.quota * 100) : null;
    setText("kc-storage-origin-percent", pct === null ? "не поддерживается" : pct + "%");
  }
  async function measureDesktop() {
    const api = window.komarovaDesktop;
    if (!api || typeof api.storageDiagnostics !== "function") {
      setText("kc-storage-desktop-cache", "не настольное приложение");
      setText("kc-storage-desktop-path", "Доступно только в Windows/macOS/Linux приложении");
      return;
    }
    const result = await api.storageDiagnostics();
    setText("kc-storage-desktop-cache", result?.ok ? format(Number(result.cacheBytes || 0)) : "нет данных");
    setText("kc-storage-desktop-path", result?.ok ? result.cachePath : (result?.message || "Ошибка диагностики"));
  }
  async function measureGithub() {
    setText("kc-storage-github-status", "Проверяем GitHub Actions…");
    try {
      const response = await fetch("https://api.github.com/repos/alexsandrkomarov1-wq/-ArtBukaBot-/actions/artifacts?per_page=100", {
        headers: { Accept: "application/vnd.github+json" }, cache: "no-store"
      });
      if (!response.ok) throw new Error("GitHub API HTTP " + response.status);
      const data = await response.json();
      const sample = Array.isArray(data.artifacts) ? data.artifacts : [];
      const sampleBytes = sample.reduce((sum, item) => sum + Number(item.size_in_bytes || 0), 0);
      setText("kc-storage-github-count", Number(data.total_count || 0).toLocaleString("ru-RU"));
      setText("kc-storage-github-sample", format(sampleBytes) + " / " + sample.length + " последних записей");
      setText("kc-storage-github-status", "Доступен. Показаны последние " + sample.length + " записей; полный объём проверяется в отчёте GitHub Actions.");
      const warning = 750 * 1024 * 1024, limit = 1024 * 1024 * 1024;
      if (sampleBytes >= limit) status.textContent = "Критический уровень: только выборка GitHub Actions превышает 1 ГиБ. Открой полный отчёт очистки.";
      else if (sampleBytes >= warning) status.textContent = "Предупреждение: выборка GitHub уже превысила 750 МиБ. Проверь полный отчёт очистки.";
      else if (Number(data.total_count || 0) > sample.length) status.textContent = "ВНИМАНИЕ: GitHub API показал только часть артефактов. Полный объём неизвестен до отчёта Actions, поэтому не считай выборку итоговой статистикой.";
    } catch (error) {
      setText("kc-storage-github-count", "недоступно");
      setText("kc-storage-github-sample", "нет данных");
      setText("kc-storage-github-status", "Не удалось получить статистику: " + error.message);
    }
  }
  async function refresh() {
    status.textContent = "Обновляем измерения…";
    await Promise.all([measureBrowser().catch(error => { status.textContent = "Ошибка измерения браузера: " + error.message; }), measureDesktop().catch(error => setText("kc-storage-desktop-path", error.message)), measureGithub()]);
    if (!/Предупреждение|Критический/.test(status.textContent)) status.textContent = "Измерения обновлены. Личные файлы и резервные копии не затрагивались.";
  }
  async function clearCache() {
    const confirmed = window.confirm("Очистить только кэш KOMAROVA_CORE в этом браузере? Офлайн-страницы и ресурсы будут загружены заново. Фото, документы, IndexedDB, localStorage и семейный архив не удаляются.");
    if (!confirmed) return;
    const button = $("kc-storage-clear-cache");
    button.disabled = true;
    status.textContent = "Очищаем только кэш приложения…";
    try {
      let removed = 0;
      if ("caches" in window) {
        const keys = await caches.keys();
        const appKeys = keys.filter(key => /^(komarova-core-offline-|komarova-core-pwa-|ira-komarova-)/.test(key));
        const results = await Promise.all(appKeys.map(key => caches.delete(key)));
        removed = results.filter(Boolean).length;
      }
      let desktopMessage = "настольный кэш недоступен в браузере";
      const desktopApi = window.komarovaDesktop;
      if (desktopApi && typeof desktopApi.clearRuntimeCache === "function") {
        const desktopResult = await desktopApi.clearRuntimeCache();
        desktopMessage = desktopResult?.ok
          ? (desktopResult.message || "сетевой кэш настольной программы очищен")
          : (desktopResult?.message || "очистка кэша настольной программы не выполнена");
      }
      const completionMessage = "Готово: удалено кэш-хранилищ браузера " + removed + "; " + desktopMessage + ". IndexedDB, localStorage, документы, фото и семейный архив не затронуты.";
      await refresh();
      if (!/Предупреждение|Критический|ВНИМАНИЕ/.test(status.textContent)) status.textContent = completionMessage;
    } catch (error) {
      status.textContent = "Очистка не завершена: " + error.message;
    } finally { button.disabled = false; }
  }
  $("kc-storage-refresh")?.addEventListener("click", refresh);
  $("kc-storage-clear-cache")?.addEventListener("click", clearCache);
  refresh();
})();