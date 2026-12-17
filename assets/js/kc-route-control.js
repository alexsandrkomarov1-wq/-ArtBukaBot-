(() => {
  "use strict";
  const root = document.querySelector("[data-kc-route-control]");
  if (!root) return;
  const WORKER_ORIGIN = "https://artbukabot.alexsandr-komarov1.workers.dev";
  const PAGES_ORIGIN = "https://alexsandrkomarov1-wq.github.io";
  const PAGES_PREFIX = "/-ArtBukaBot-";
  const status = root.querySelector("[data-kc-route-status]");
  const buttons = [...root.querySelectorAll("[data-kc-route]")];

  function routeState() {
    if (location.origin === WORKER_ORIGIN) return "worker";
    if (location.origin === PAGES_ORIGIN && (location.pathname === PAGES_PREFIX || location.pathname.startsWith(PAGES_PREFIX + "/"))) return "pages";
    return null;
  }

  function destination(route) {
    const currentPath = location.pathname;
    let path;
    if (route === "pages") {
      path = currentPath.startsWith(PAGES_PREFIX) ? currentPath : PAGES_PREFIX + (currentPath.startsWith("/") ? currentPath : "/" + currentPath);
    } else {
      path = currentPath.startsWith(PAGES_PREFIX) ? currentPath.slice(PAGES_PREFIX.length) || "/" : currentPath;
      if (!path.startsWith("/")) path = "/" + path;
    }
    const target = new URL(route === "pages" ? PAGES_ORIGIN : WORKER_ORIGIN);
    target.pathname = path;
    target.search = location.search;
    target.hash = location.hash;
    return target.href;
  }

  const current = routeState();
  buttons.forEach(button => {
    const route = button.dataset.kcRoute;
    const active = route === current;
    button.setAttribute("aria-pressed", String(active));
    button.disabled = !current || active;
    button.textContent = route === "worker"
      ? (active ? "Основной маршрут · выбран" : "Включить основной Worker")
      : (active ? "Резерв Pages · выбран" : "Включить резерв Pages");
    button.addEventListener("click", () => {
      if (!current || route === current) return;
      button.disabled = true;
      if (status) status.textContent = "Переходим на выбранную публикацию…";
      location.assign(destination(route));
    });
  });

  if (status) {
    if (current === "worker") status.textContent = "Активен основной адрес Cloudflare Worker.";
    else if (current === "pages") status.textContent = "Активен резерв статических страниц GitHub Pages.";
    else status.textContent = "Адрес не распознан. Переключение отключено во избежание неверного перехода.";
    const localStatus = status.textContent;
    Promise.all([
      fetch(PAGES_ORIGIN + PAGES_PREFIX + "/release.json?_" + Date.now(), { cache: "no-store" }).then(r => { if (!r.ok) throw new Error("Pages release unavailable"); return r.json(); }),
      fetch(WORKER_ORIGIN + "/release.json?_" + Date.now(), { cache: "no-store" }).then(r => { if (!r.ok) throw new Error("Worker release unavailable"); return r.json(); })
    ]).then(([pages, worker]) => {
      if (!pages.commit_sha || !worker.commit_sha || pages.project_uid !== worker.project_uid) throw new Error("Release identity mismatch");
      const a = pages.commit_sha.slice(0, 8), b = worker.commit_sha.slice(0, 8);
      status.textContent = pages.commit_sha === worker.commit_sha
        ? localStatus + " Обе публикации синхронизированы · " + a + "."
        : localStatus + " ВЕРСИИ РАСХОДЯТСЯ · Pages " + a + " · Worker " + b + ".";
      root.dataset.kcoreReleaseSync = pages.commit_sha === worker.commit_sha ? "synced" : "different";
    }).catch(() => {
      status.textContent = localStatus + " Общий реестр версий временно недоступен.";
      root.dataset.kcoreReleaseSync = "unavailable";
    });
  }
})();
