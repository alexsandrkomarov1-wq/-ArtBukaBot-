/* KOMAROVA_CORE adaptive device profile. Capability hints only; no GPU fingerprinting or forced benchmarks. */
(() => {
  "use strict";
  const root = document.documentElement;
  const nav = window.navigator || {};
  const storageKey = "komarova-core-device-mode-v1";
  const connection = () => nav.connection || nav.mozConnection || nav.webkitConnection || null;
  const motionQuery = window.matchMedia ? window.matchMedia("(prefers-reduced-motion: reduce)") : null;
  let mode = "auto", batteryLow = false, snapshot = null;
  const listeners = new Set();
  try { const saved = localStorage.getItem(storageKey); if (["auto","economy","maximum"].includes(saved)) mode = saved; } catch (_) {}

  const layout = () => { const w = Math.max(0, innerWidth || root.clientWidth || 0); return w < 720 ? "mobile" : w < 1180 ? "tablet" : "desktop"; };
  function detect() {
    const net = connection();
    const memory = Number(nav.deviceMemory) || 0;
    const cores = Number(nav.hardwareConcurrency) || 0;
    const effectiveType = String(net && net.effectiveType || "").toLowerCase();
    const saveData = Boolean(net && net.saveData);
    const slowNetwork = /(^|-)2g$|slow-2g/.test(effectiveType) || (Number(net && net.downlink) > 0 && Number(net.downlink) < 1);
    const reducedMotion = Boolean(motionQuery && motionQuery.matches);
    const touch = Number(nav.maxTouchPoints) > 0 || ("ontouchstart" in window);
    let tier = "balanced";
    if (saveData || slowNetwork || batteryLow || (memory > 0 && memory <= 4) || (cores > 0 && cores <= 4)) tier = "lite";
    else if (memory >= 8 && cores >= 8 && !reducedMotion) tier = "ultra";
    if (mode === "economy") tier = "lite";
    if (mode === "maximum") tier = "ultra";
    const limitedNetwork = saveData || slowNetwork;
    return Object.freeze({
      mode, tier, legacyTier: tier === "lite" ? "economy" : tier === "ultra" ? "enhanced" : "balanced",
      layout: layout(), input: touch ? "touch" : "pointer",
      width: Math.max(0, innerWidth || 0), height: Math.max(0, innerHeight || 0),
      dpr: Math.min(Number(devicePixelRatio) || 1, tier === "lite" ? 1 : tier === "balanced" ? 1.5 : 2),
      memoryGb: memory || null, logicalCores: cores || null,
      effectiveType: effectiveType || "unknown", saveData, slowNetwork, limitedNetwork, batteryLow, reducedMotion,
      motion: reducedMotion ? "reduced" : tier === "lite" ? "subtle" : "full",
      videoMaxHeight: tier === "lite" || limitedNetwork ? 480 : tier === "ultra" ? 1080 : 720,
      syncIntervalMs: limitedNetwork || batteryLow || tier === "lite" ? 60000 : tier === "ultra" ? 10000 : 20000,
      maxConcurrentTasks: tier === "lite" ? 1 : tier === "ultra" ? 3 : 2,
      preloadMedia: tier === "ultra" && !limitedNetwork && !batteryLow,
      webglAllowed: tier !== "lite"
    });
  }
  function publish() {
    snapshot = detect();
    root.dataset.performance = snapshot.legacyTier;
    root.dataset.tier = snapshot.tier;
    root.dataset.layout = snapshot.layout;
    root.dataset.input = snapshot.input;
    root.dataset.motion = snapshot.motion;
    root.dataset.connection = snapshot.limitedNetwork ? "limited" : "normal";
    root.dataset.deviceMode = snapshot.mode;
    root.style.setProperty("--kc-device-dpr", String(snapshot.dpr));
    window.dispatchEvent(new CustomEvent("kcore:device-profile-change", { detail: snapshot }));
    listeners.forEach(fn => { try { fn(snapshot); } catch (error) { console.error("Device profile listener:", error); } });
    return snapshot;
  }
  const api = {
    get: () => snapshot || publish(),
    setMode(next) {
      if (!["auto","economy","maximum"].includes(next)) throw new TypeError("Mode must be auto, economy or maximum");
      mode = next;
      try { if (next === "auto") localStorage.removeItem(storageKey); else localStorage.setItem(storageKey, next); } catch (_) {}
      return publish();
    },
    subscribe(fn) { if (typeof fn !== "function") throw new TypeError("Listener must be a function"); listeners.add(fn); fn(api.get()); return () => listeners.delete(fn); },
    getConcurrencyLimit: () => api.get().maxConcurrentTasks,
    shouldAnimate(kind) { const p = api.get(); return !p.reducedMotion && (p.tier !== "lite" || kind === "essential"); },
    getVideoPreference: () => ({ maxHeight: api.get().videoMaxHeight, preload: api.get().preloadMedia ? "metadata" : "none" })
  };
  window.KomCoreDeviceProfile = api;
  publish();
  if (typeof nav.getBattery === "function") nav.getBattery().then(battery => {
    const update = () => { batteryLow = battery.level <= 0.2 && !battery.charging; publish(); };
    battery.addEventListener("levelchange", update);
    battery.addEventListener("chargingchange", update);
    update();
  }).catch(() => {});
  const net = connection();
  if (net && net.addEventListener) net.addEventListener("change", publish);
  window.addEventListener("resize", publish, { passive: true });
  window.addEventListener("orientationchange", publish, { passive: true });
  if (motionQuery && motionQuery.addEventListener) motionQuery.addEventListener("change", publish);
  document.addEventListener("visibilitychange", () => { if (!document.hidden) publish(); });
})();
