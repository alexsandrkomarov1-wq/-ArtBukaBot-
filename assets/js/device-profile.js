/* Capability-based device profile. No user-agent sniffing or forced GPU use. */
(() => {
  const root = document.documentElement;
  const nav = window.navigator || {};
  const connection = nav.connection || nav.mozConnection || nav.webkitConnection || null;
  const memory = Number(nav.deviceMemory) || 0;
  const cores = Number(nav.hardwareConcurrency) || 0;
  const saveData = Boolean(connection && connection.saveData);
  const slowConnection = Boolean(connection && /(^|-)2g$|slow-2g/i.test(connection.effectiveType || ""));
  const reducedMotion = Boolean(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);

  let tier = "balanced";
  if (saveData || slowConnection || (memory > 0 && memory <= 4) || (cores > 0 && cores <= 4)) {
    tier = "economy";
  } else if (memory >= 8 && cores >= 8) {
    tier = "enhanced";
  }

  root.dataset.performance = tier;
  root.dataset.motion = reducedMotion ? "reduced" : "full";
  root.dataset.connection = saveData || slowConnection ? "limited" : "normal";

  // Deliberately do not infer dedicated GPU memory: browsers do not expose it reliably.
  // Optional 3D modules must perform their own feature checks only when the user opens them.
})();
