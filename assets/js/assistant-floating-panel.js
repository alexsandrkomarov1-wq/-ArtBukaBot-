(() => {
  "use strict";
  const params = new URLSearchParams(window.location.search);
  if (params.has("embed") || params.has("native") || document.querySelector("[data-ira-media-embed]") || window.__KCAssistantFloatReady) return;
  window.__KCAssistantFloatReady = true;

  const base = (document.documentElement.dataset.baseurl || "").replace(/\/$/, "");
  const assistantUrl = new URL(base + "/assistant/?embed=1", window.location.origin).href;
  const fullAssistantUrl = new URL(base + "/assistant/", window.location.origin).href;
  const launcher = document.createElement("button");
  launcher.type = "button";
  launcher.className = "kc-ira-launcher";
  launcher.dataset.state = "idle";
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
  // Upgrade the small cached face to the bundled full-body WebP portrait.
  // Keep the face portrait as an immediate/offline fallback.
  const fullBodyUrl = new URL(base + "/assets/images/ira-fullbody.webp.b64", window.location.origin).href;
  fetch(fullBodyUrl, { cache: "force-cache" }).then(response => {
    if (!response.ok) throw new Error("portrait unavailable");
    return response.text();
  }).then(payload => {
    const encoded = payload.replace(/\s+/g, "");
    if (!encoded.startsWith("UklGR")) throw new Error("invalid WebP payload");
    portrait.src = "data:image/webp;base64," + encoded;
    portrait.classList.add("kc-ira-launcher__face--fullbody");
  }).catch(() => {});

  const launcherLabel = document.createElement("span");
  launcherLabel.className = "kc-ira-launcher__label";
  launcherLabel.textContent = "Ирочка";
  launcher.append(portrait, launcherLabel);

  const panel = document.createElement("section");
  panel.className = "kc-ira-panel";
  panel.hidden = true;
  panel.setAttribute("role", "dialog");
  panel.setAttribute("aria-label", "Голосовой помощник Ирочка");
  panel.innerHTML = '<header class="kc-ira-panel__head"><span class="kc-ira-panel__title">Ирочка · помощник</span><span class="kc-ira-panel__hint">Голосовой режим · нажмите микрофон</span><button type="button" class="kc-ira-panel__expand" aria-label="Открыть Ирочку на весь экран" title="Открыть полный экран">⛶</button><button type="button" class="kc-ira-panel__close" aria-label="Закрыть помощника">×</button></header><iframe class="kc-ira-panel__frame" title="Голосовой помощник Ирочка" loading="eager" allow="microphone; autoplay" referrerpolicy="strict-origin-when-cross-origin"></iframe>';

  const style = document.createElement("style");
  style.textContent = `
    .kc-ira-launcher{touch-action:none;user-select:none;-webkit-user-select:none;position:fixed;right:max(14px,env(safe-area-inset-right));bottom:max(14px,env(safe-area-inset-bottom));z-index:10020;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:3px;width:108px;min-height:150px;padding:8px 7px 7px;border:1px solid #d8c8e5;border-radius:22px;background:linear-gradient(160deg,#fff 0%,#f4edf9 100%);color:#51415f;box-shadow:0 8px 28px rgba(48,35,63,.22);font:700 14px system-ui,sans-serif;cursor:pointer}
    .kc-ira-launcher__face{display:block;width:86px;height:112px;flex:0 0 112px;object-fit:contain;object-position:center bottom;border:1px solid rgba(255,255,255,.9);border-radius:15px;background:radial-gradient(ellipse at 50% 42%,#eee5f5,#fff 76%);box-shadow:0 2px 8px rgba(48,35,63,.12);animation:kc-ira-launcher-float 3.8s ease-in-out infinite}.kc-ira-launcher__face--fullbody{width:90px;height:116px;object-fit:contain}.kc-ira-launcher__face--fallback{display:grid;place-items:center;background:linear-gradient(145deg,#8b70a5,#5d4775);color:white;font:500 22px Georgia,serif}
    @keyframes kc-ira-launcher-float{0%,100%{transform:translateY(0)}50%{transform:translateY(-3px)}}
    @media(prefers-reduced-motion:reduce){.kc-ira-launcher__face{animation:none}}
    .kc-ira-launcher__label{display:block;line-height:1.2;font-size:13px}
    .kc-ira-panel{position:fixed;right:max(14px,env(safe-area-inset-right));bottom:14px;z-index:10021;width:min(640px,calc(100vw - 32px));height:min(900px,calc(100dvh - 28px));min-height:520px;overflow:hidden;border:1px solid #d8c8e5;border-radius:18px;background:#fff;box-shadow:0 18px 55px rgba(37,27,48,.28)}
    .kc-ira-panel[hidden]{display:none}
    .kc-ira-panel__head{display:flex;align-items:center;gap:10px;min-height:48px;padding:8px 10px 8px 14px;background:#f4eff8;border-bottom:1px solid #e3d8eb;cursor:grab;touch-action:none;user-select:none}
    .kc-ira-panel__head:active{cursor:grabbing}.kc-ira-panel__title{font:600 14px Georgia,serif;color:#443653}.kc-ira-panel__hint{margin-left:auto;color:#887b91;font:10px system-ui,sans-serif}
    .kc-ira-panel__expand,.kc-ira-panel__close{width:36px;height:36px;flex:0 0 36px;border:1px solid #e1d7e8;border-radius:50%;background:#fff;color:#51415f;font-size:20px;cursor:pointer}.kc-ira-panel__expand{font-size:19px}
    .kc-ira-panel__frame{display:block;width:100%;height:calc(100% - 49px);border:0;background:#fff}
    body:has(.kcore-update-banner:not([hidden])) .kc-ira-launcher{top:max(72px,env(safe-area-inset-top));bottom:auto}
    @media(max-width:600px){.kc-ira-panel{left:8px;right:8px;bottom:132px;width:calc(100vw - 16px);height:min(68dvh,600px);min-height:300px}.kc-ira-launcher{left:max(10px,env(safe-area-inset-left));right:auto;bottom:max(10px,env(safe-area-inset-bottom));width:86px;min-height:122px;padding:6px 5px}.kc-ira-launcher__face{width:68px;height:88px;flex-basis:88px}.kc-ira-launcher__face--fullbody{width:70px;height:90px}.kc-ira-launcher__label{font-size:12px}.kc-ira-panel__hint{display:none}}
    @media(prefers-reduced-motion:no-preference){.kc-ira-launcher,.kc-ira-panel{transition:box-shadow .16s ease,transform .16s ease}}
  `;
  document.head.append(style);
  document.body.append(launcher, panel);

  // Drag the portrait launcher with a mouse or finger and retain its position.
  let launcherDrag=null,ignoreLauncherClick=false;
  try{const saved=JSON.parse(localStorage.getItem("kc-ira-launcher-position")||"null");if(saved&&Number.isFinite(saved.left)&&Number.isFinite(saved.top)){launcher.style.left=Math.max(4,Math.min(innerWidth-launcher.offsetWidth-4,saved.left))+"px";launcher.style.top=Math.max(4,Math.min(innerHeight-launcher.offsetHeight-4,saved.top))+"px";launcher.style.right="auto";launcher.style.bottom="auto";}}catch(_){}
  launcher.addEventListener("pointerdown",event=>{if(event.button!==undefined&&event.button!==0)return;const rect=launcher.getBoundingClientRect();launcherDrag={pointerId:event.pointerId,startX:event.clientX,startY:event.clientY,left:rect.left,top:rect.top,moved:false};try{launcher.setPointerCapture(event.pointerId);}catch(_){}});
  launcher.addEventListener("pointermove",event=>{if(!launcherDrag||launcherDrag.pointerId!==event.pointerId)return;const dx=event.clientX-launcherDrag.startX,dy=event.clientY-launcherDrag.startY;if(!launcherDrag.moved&&Math.hypot(dx,dy)<6)return;launcherDrag.moved=true;const left=Math.max(4,Math.min(innerWidth-launcher.offsetWidth-4,launcherDrag.left+dx));const top=Math.max(4,Math.min(innerHeight-launcher.offsetHeight-4,launcherDrag.top+dy));launcher.style.left=left+"px";launcher.style.top=top+"px";launcher.style.right="auto";launcher.style.bottom="auto";});
  const finishLauncherDrag=event=>{if(!launcherDrag||launcherDrag.pointerId!==event.pointerId)return;if(launcherDrag.moved){ignoreLauncherClick=true;try{localStorage.setItem("kc-ira-launcher-position",JSON.stringify({left:parseFloat(launcher.style.left),top:parseFloat(launcher.style.top)}));}catch(_){}setTimeout(()=>{ignoreLauncherClick=false;},350);}launcherDrag=null;};
  launcher.addEventListener("pointerup",finishLauncherDrag);launcher.addEventListener("pointercancel",finishLauncherDrag);
  window.addEventListener("resize",()=>{if(!launcher.style.left)return;const rect=launcher.getBoundingClientRect();launcher.style.left=Math.max(4,Math.min(innerWidth-launcher.offsetWidth-4,rect.left))+"px";launcher.style.top=Math.max(4,Math.min(innerHeight-launcher.offsetHeight-4,rect.top))+"px";});
  const frame = panel.querySelector("iframe");
  const allowedAssistantRoutes = new Set(["/","/media/","/travel/","/books/","/ira-art/","/art-gallery/","/music/","/health/","/tasks/","/settings/","/events/","/family-board/","/generations/","/workspace/","/documents/","/journalism/","/projects/","/cartography/","/walk/","/walks-module/","/museums/","/observatory/","/media-player/","/movement/","/telegram/","/account/","/install/","/legal/","/sky-atlas/","/real-map/"]);
  window.addEventListener("message", event => {
    if (event.origin !== window.location.origin || event.source !== frame.contentWindow) return;
    const data = event.data;
    if (data?.type === "kc-ira-state" && ["idle", "listening", "speaking", "thinking"].includes(data.state)) {
      launcher.dataset.state = data.state;
      return;
    }
    if (!data || data.type !== "kc-ira-navigate" || typeof data.path !== "string") return;
    const routePath = data.path.split(/[?#]/, 1)[0];
    if (!allowedAssistantRoutes.has(routePath)) return;
    const requestedPath = data.path.startsWith("/") ? data.path : "/" + data.path;
    let target;
    try { target = new URL(base + requestedPath, window.location.origin); } catch (_) { return; }
    if (target.origin !== window.location.origin) return;
    window.location.assign(target.href);
  });
  let pendingLongPressListen = false;
  let assistantFrameReady = false;
  frame.addEventListener("load", () => {
    assistantFrameReady = true;
    if (pendingLongPressListen) {
      pendingLongPressListen = false;
      frame.contentWindow.postMessage({ type: "kc-ira-start-listening" }, window.location.origin);
    }
  });
  const openPanel = () => {
    panel.hidden = false;
    launcher.setAttribute("aria-expanded", "true");
    if (!frame.src) frame.src = assistantUrl;
  };
  const close = () => { panel.hidden = true; launcher.setAttribute("aria-expanded", "false"); launcher.focus(); };
  launcher.addEventListener("click", () => {
    if (ignoreLauncherClick) { ignoreLauncherClick = false; return; }
    if (panel.hidden) openPanel(); else close();
  });
  // Long press requests voice input. The assistant still owns mic permissions and recognition.
  let longPressTimer = null;
  let longPressStart = null;
  const cancelLongPress = () => {
    if (longPressTimer) clearTimeout(longPressTimer);
    longPressTimer = null;
    longPressStart = null;
  };
  launcher.addEventListener("pointerdown", event => {
    if (event.button !== undefined && event.button !== 0) return;
    cancelLongPress();
    longPressStart = { x: event.clientX, y: event.clientY, pointerId: event.pointerId };
    longPressTimer = setTimeout(() => {
      if (!longPressStart || launcherDrag?.moved) return;
      pendingLongPressListen = !assistantFrameReady;
      openPanel();
      if (assistantFrameReady) frame.contentWindow.postMessage({ type: "kc-ira-start-listening" }, window.location.origin);
      else {
        const hint = panel.querySelector(".kc-ira-panel__hint");
        if (hint) hint.textContent = "Чат открывается. Нажмите микрофон, когда он загрузится.";
      }
      ignoreLauncherClick = true;
      setTimeout(() => { ignoreLauncherClick = false; }, 700);
      cancelLongPress();
    }, 400);
  });
  launcher.addEventListener("pointermove", event => {
    if (!longPressStart || longPressStart.pointerId !== event.pointerId) return;
    if (Math.hypot(event.clientX - longPressStart.x, event.clientY - longPressStart.y) > 8) cancelLongPress();
  });
  ["pointerup", "pointercancel", "lostpointercapture"].forEach(type => launcher.addEventListener(type, cancelLongPress));
  document.addEventListener("click", event => {
    if (!event.target.closest("[data-ira-chat-open]")) return;
    event.preventDefault();
    openPanel();
  });
  panel.querySelector(".kc-ira-panel__close").addEventListener("click", close);
  panel.querySelector(".kc-ira-panel__expand").addEventListener("click", () => { window.location.assign(fullAssistantUrl); });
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
