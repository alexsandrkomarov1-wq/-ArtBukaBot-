(() => {
  "use strict";
  const params = new URLSearchParams(window.location.search);
  if (params.has("embed") || params.has("native") || document.querySelector("[data-ira-media-embed]") || window.__KCAssistantFloatReady) return;
  window.__KCAssistantFloatReady = true;

  const base = (document.documentElement.dataset.baseurl || "").replace(/\/$/, "");
  const assistantUrl = new URL(base + "/assistant/?embed=1", window.location.origin).href;
  const launcher = document.createElement("button");
  launcher.type = "button";
  launcher.className = "kc-ira-launcher";
  launcher.setAttribute("aria-label", "Открыть голосового помощника Ирочку");
  launcher.setAttribute("aria-expanded", "false");
  const portrait = document.createElement("img");
  portrait.className = "kc-ira-launcher__face";
  portrait.src = new URL(base + "/assets/images/ira-board-portrait.webp", window.location.origin).href;
  portrait.alt = "";
  portrait.setAttribute("aria-hidden", "true");
  portrait.loading = "eager";
  portrait.decoding = "async";
  portrait.addEventListener("error", () => {
    const fallback = document.createElement("span");
    fallback.className = "kc-ira-launcher__face kc-ira-launcher__face--fallback";
    fallback.setAttribute("aria-hidden", "true");
    fallback.textContent = "И";
    portrait.replaceWith(fallback);
  }, { once: true });
  const launcherLabel = document.createElement("span");
  launcherLabel.className = "kc-ira-launcher__label";
  launcherLabel.textContent = "Ирочка";
  launcher.append(portrait, launcherLabel);

  const panel = document.createElement("section");
  panel.className = "kc-ira-panel";
  panel.hidden = true;
  panel.setAttribute("role", "dialog");
  panel.setAttribute("aria-label", "Голосовой помощник Ирочка");
  panel.innerHTML = '<header class="kc-ira-panel__head"><span class="kc-ira-panel__title">Ирочка · помощник</span><span class="kc-ira-panel__hint">Голосовой режим · нажмите микрофон</span><button type="button" class="kc-ira-panel__close" aria-label="Закрыть помощника">×</button></header><iframe class="kc-ira-panel__frame" title="Голосовой помощник Ирочка" loading="eager" allow="microphone; autoplay" referrerpolicy="strict-origin-when-cross-origin"></iframe>';

  const style = document.createElement("style");
  style.textContent = `
    .kc-ira-launcher{position:fixed;right:max(18px,env(safe-area-inset-right));bottom:max(18px,env(safe-area-inset-bottom));z-index:10020;display:flex;align-items:center;gap:9px;min-height:54px;padding:7px 16px 7px 8px;border:1px solid #d8c8e5;border-radius:999px;background:#fff;color:#51415f;box-shadow:0 8px 28px rgba(48,35,63,.2);font:700 14px system-ui,sans-serif;cursor:pointer}
    .kc-ira-launcher__face{display:block;width:42px;height:42px;flex:0 0 42px;object-fit:cover;object-position:center 35%;border:2px solid #fff;border-radius:50%;background:#eee5f4;box-shadow:0 2px 8px rgba(48,35,63,.18)}.kc-ira-launcher__face--fallback{display:grid;place-items:center;background:linear-gradient(145deg,#8b70a5,#5d4775);color:white;font:500 22px Georgia,serif}
    .kc-ira-panel{position:fixed;right:max(18px,env(safe-area-inset-right));bottom:82px;z-index:10021;width:min(440px,calc(100vw - 24px));height:min(690px,calc(100dvh - 112px));min-height:340px;overflow:hidden;border:1px solid #d8c8e5;border-radius:18px;background:#fff;box-shadow:0 18px 55px rgba(37,27,48,.28)}
    .kc-ira-panel[hidden]{display:none}
    .kc-ira-panel__head{display:flex;align-items:center;gap:10px;min-height:48px;padding:8px 10px 8px 14px;background:#f4eff8;border-bottom:1px solid #e3d8eb;cursor:grab;touch-action:none;user-select:none}
    .kc-ira-panel__head:active{cursor:grabbing}.kc-ira-panel__title{font:600 14px Georgia,serif;color:#443653}.kc-ira-panel__hint{margin-left:auto;color:#887b91;font:10px system-ui,sans-serif}
    .kc-ira-panel__close{width:34px;height:34px;border:0;border-radius:50%;background:#fff;color:#51415f;font-size:23px;cursor:pointer}
    .kc-ira-panel__frame{display:block;width:100%;height:calc(100% - 49px);border:0;background:#fff}
    body:has(.kcore-update-banner:not([hidden])) .kc-ira-launcher{top:max(72px,env(safe-area-inset-top));bottom:auto}
    @media(max-width:600px){.kc-ira-panel{right:8px;bottom:74px;width:calc(100vw - 16px);height:min(74dvh,650px);min-height:320px}.kc-ira-launcher{right:12px;bottom:max(12px,env(safe-area-inset-bottom))}.kc-ira-panel__hint{display:none}}
    @media(prefers-reduced-motion:no-preference){.kc-ira-launcher,.kc-ira-panel{transition:box-shadow .16s ease,transform .16s ease}}
  `;
  document.head.append(style);
  document.body.append(launcher, panel);

  const frame = panel.querySelector("iframe");
  const allowedAssistantRoutes = new Set(["/sky-atlas/","/health/","/books/","/walk/","/walks-module/","/real-map/"]);
  window.addEventListener("message", event => {
    if (event.origin !== window.location.origin || event.source !== frame.contentWindow) return;
    const data = event.data;
    if (!data || data.type !== "kc-ira-navigate" || !allowedAssistantRoutes.has(data.path)) return;
    window.location.assign(new URL(base + data.path, window.location.origin).href);
  });
  const close = () => { panel.hidden = true; launcher.setAttribute("aria-expanded", "false"); launcher.focus(); };
  launcher.addEventListener("click", () => {
    panel.hidden = !panel.hidden;
    launcher.setAttribute("aria-expanded", String(!panel.hidden));
    if (!frame.src) frame.src = assistantUrl;
  });
  panel.querySelector(".kc-ira-panel__close").addEventListener("click", close);
  document.addEventListener("keydown", event => { if (event.key === "Escape" && !panel.hidden) close(); });

  const head = panel.querySelector(".kc-ira-panel__head");
  let drag = null;
  head.addEventListener("pointerdown", event => {
    if (event.target.closest("button")) return;
    const rect = panel.getBoundingClientRect();
    drag = {x:event.clientX,y:event.clientY,left:rect.left,top:rect.top};
    head.setPointerCapture(event.pointerId);
  });
  head.addEventListener("pointermove", event => {
    if (!drag) return;
    const left = Math.max(4,Math.min(window.innerWidth-panel.offsetWidth-4,drag.left+event.clientX-drag.x));
    const top = Math.max(4,Math.min(window.innerHeight-panel.offsetHeight-4,drag.top+event.clientY-drag.y));
    panel.style.left = left+"px";
    panel.style.top = top+"px";
    panel.style.right = "auto";
    panel.style.bottom = "auto";
  });
  const endDrag = () => { drag = null; };
  head.addEventListener("pointerup",endDrag);
  head.addEventListener("pointercancel",endDrag);
})();
