(() => {
  "use strict";
  const stage = document.querySelector(".assistant-avatar");
  const canvas = stage?.querySelector("canvas[data-ira-3d]");
  const portrait = stage?.querySelector(".assistant-fullbody");
  const figure = stage?.querySelector(".assistant-figure");
  if (!stage || !canvas || !portrait || !figure) return;
  const ctx = canvas.getContext("2d", { alpha: true });
  if (!ctx) return;
  const looks = [
    { id: "natural", label: "Естественный", filter: "none" },
    { id: "warm", label: "Тёплый", filter: "sepia(.12) saturate(1.08) brightness(1.02)" },
    { id: "lavender", label: "Лавандовый", filter: "hue-rotate(-8deg) saturate(.92) brightness(1.04)" }
  ];
  const camera = { x: 0, y: 0, zoom: 1 };
  const pointers = new Map();
  const appearanceButton = stage.querySelector("[data-ira-appearance]");
  let appearanceIndex = 0, drag = null, pinch = 0, raf = 0, lastFrame = 0, width = 0, height = 0;
  const clamp = (value, min, max) => Math.max(min, Math.min(max, value));
  function syncState() {
    canvas.dataset.rotationX = camera.x.toFixed(3);
    canvas.dataset.rotationY = camera.y.toFixed(3);
    canvas.dataset.zoom = camera.zoom.toFixed(2);
    canvas.dataset.appearance = looks[appearanceIndex].id;
    stage.dataset.appearance = looks[appearanceIndex].id;
    if (appearanceButton) appearanceButton.textContent = "Образ: " + looks[appearanceIndex].label;
  }
  function resize() {
    const profile = window.KomCoreDeviceProfile?.get?.();
    const cap = profile?.tier === "lite" ? 1 : profile?.tier === "balanced" ? 1.25 : 1.5;
    const rect = canvas.getBoundingClientRect(), dpr = Math.min(window.devicePixelRatio || 1, cap);
    const nextWidth = Math.max(1, Math.round(rect.width * dpr)), nextHeight = Math.max(1, Math.round(rect.height * dpr));
    if (nextWidth === width && nextHeight === height) return;
    width = nextWidth; height = nextHeight; canvas.width = width; canvas.height = height;
  }
  function render(now) {
    raf = requestAnimationFrame(render);
    const profile = window.KomCoreDeviceProfile?.get?.();
    const tier = profile?.tier || "balanced";
    const frameInterval = tier === "lite" ? 100 : tier === "balanced" ? 50 : 33;
    if (!portrait.complete || !portrait.naturalWidth || !portrait.naturalHeight || now - lastFrame < frameInterval) return;
    lastFrame = now; resize(); ctx.clearRect(0, 0, width, height);
    const imageWidth = portrait.naturalWidth, imageHeight = portrait.naturalHeight;
    const fit = Math.min((width * .88) / imageWidth, (height * .94) / imageHeight);
    const breathing = tier === "lite" ? 1 : 1 + Math.sin(now * .0014) * .008;
    const talking = stage.classList.contains("is-speaking"), listening = stage.classList.contains("is-listening");
    const idle = tier === "lite" ? 0 : Math.sin(now * .0009) * .022;
    const voiceMotion = talking ? Math.sin(now * .009) * .012 : listening ? .008 : 0;
    const scale = fit * camera.zoom * breathing;
    const centerX = width * .5 + idle * width, centerY = height * .51 + Math.sin(now * .0012) * height * .006;
    ctx.save(); ctx.translate(centerX, centerY);
    ctx.transform(1, camera.x * .12 + voiceMotion, camera.y * .18 + idle, 1, 0, 0);
    ctx.scale(scale, scale); ctx.filter = looks[appearanceIndex].filter;
    ctx.drawImage(portrait, -imageWidth / 2, -imageHeight / 2, imageWidth, imageHeight);
    ctx.restore();
    canvas.dataset.rendered = "true"; canvas.dataset.source = "bundled-fullbody-photo";
  }
  function activate() {
    if (!portrait.complete || !portrait.naturalWidth) return;
    canvas.hidden = false; portrait.hidden = true; figure.dataset.avatarReady = "true";
    syncState(); cancelAnimationFrame(raf); raf = requestAnimationFrame(render);
  }
  canvas.addEventListener("pointerdown", event => {
    canvas.setPointerCapture(event.pointerId); pointers.set(event.pointerId, { x: event.clientX, y: event.clientY });
    if (pointers.size === 1) drag = { x: event.clientX, y: event.clientY, rx: camera.x, ry: camera.y };
    if (pointers.size === 2) { const pair = [...pointers.values()]; pinch = Math.hypot(pair[0].x-pair[1].x,pair[0].y-pair[1].y); drag = null; }
    event.preventDefault();
  });
  canvas.addEventListener("pointermove", event => {
    if (!pointers.has(event.pointerId)) return;
    pointers.set(event.pointerId, { x: event.clientX, y: event.clientY });
    if (pointers.size === 2) {
      const pair = [...pointers.values()], distance = Math.hypot(pair[0].x-pair[1].x,pair[0].y-pair[1].y);
      if (pinch > 0 && distance > 0) camera.zoom = clamp(camera.zoom * distance / pinch, .88, 1.18);
      pinch = distance;
    } else if (drag) {
      camera.y = clamp(drag.ry + (event.clientX-drag.x)*.0015, -.12, .12);
      camera.x = clamp(drag.rx + (event.clientY-drag.y)*.0015, -.12, .12);
    }
    syncState(); event.preventDefault();
  });
  const endPointer = event => { pointers.delete(event.pointerId); drag = null; pinch = 0; };
  canvas.addEventListener("pointerup", endPointer); canvas.addEventListener("pointercancel", endPointer); canvas.addEventListener("lostpointercapture", endPointer);
  canvas.addEventListener("wheel", event => { event.preventDefault(); camera.zoom = clamp(camera.zoom + (event.deltaY < 0 ? .025 : -.025), .88, 1.18); syncState(); }, { passive: false });
  canvas.addEventListener("dblclick", () => { camera.x = 0; camera.y = 0; camera.zoom = 1; syncState(); });
  canvas.addEventListener("keydown", event => {
    if (event.key === "ArrowLeft") camera.y = clamp(camera.y-.015,-.12,.12);
    else if (event.key === "ArrowRight") camera.y = clamp(camera.y+.015,-.12,.12);
    else if (event.key === "ArrowUp") camera.x = clamp(camera.x-.015,-.12,.12);
    else if (event.key === "ArrowDown") camera.x = clamp(camera.x+.015,-.12,.12);
    else if (event.key === "Home") { camera.x = 0; camera.y = 0; camera.zoom = 1; }
    else return;
    syncState(); event.preventDefault();
  });
  if (appearanceButton) appearanceButton.addEventListener("click", () => { appearanceIndex = (appearanceIndex+1)%looks.length; syncState(); });
  portrait.addEventListener("load", activate);
  portrait.addEventListener("error", () => { canvas.hidden = true; portrait.hidden = false; stage.dataset.avatarReady = "fallback"; });
  if (portrait.complete && portrait.naturalWidth) activate();
  if (window.ResizeObserver) new ResizeObserver(resize).observe(canvas);
  canvas.setAttribute("aria-label", "Фотографический образ Ирочки в интерактивной 2.5D-сцене. Перетаскивайте мышью или пальцем для небольшого изменения перспективы, колесо меняет масштаб, двойное нажатие сбрасывает вид.");
  window.addEventListener("kcore:device-profile-change", () => { width = 0; height = 0; }, { passive: true });
  window.addEventListener("pagehide", () => cancelAnimationFrame(raf), { once: true });
  // A page restored from the back-forward cache has already fired pagehide; restart its animation loop.
  window.addEventListener("pageshow", () => {
    if (portrait.complete && portrait.naturalWidth) activate();
  });
})();
