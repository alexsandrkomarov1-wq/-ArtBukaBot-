(() => {
  "use strict";
  const params = new URLSearchParams(window.location.search);
  if (params.has("embed") || params.has("native") || document.querySelector("[data-ira-media-embed]") || window.__KCAssistantFloatReady) return;
  window.__KCAssistantFloatReady = true;

  const base = (document.documentElement.dataset.baseurl || "").replace(/\/$/, "");
  const assistantUrl = new URL(base + "/assistant/?embed=1", window.location.origin);
  const fullAssistantUrl = new URL(base + "/assistant/", window.location.origin);
  assistantUrl.searchParams.set("parentOrigin", window.location.origin !== "null" ? window.location.origin : "*");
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
  // Keep the launcher face crop lightweight; the full-body portrait loads inside the dialogue.

  const launcherLabel = document.createElement("span");
  launcherLabel.className = "kc-ira-launcher__label";
  launcherLabel.textContent = "Ирочка";
  launcher.append(portrait, launcherLabel);

  const panel = document.createElement("section");
  panel.className = "kc-ira-panel";
  panel.hidden = true;
  panel.setAttribute("role", "dialog");
  panel.setAttribute("aria-label", "Голосовой помощник Ирочка");
  panel.innerHTML = '<header class="kc-ira-panel__head"><span class="kc-ira-panel__title">Ирочка · помощник</span><span class="kc-ira-panel__hint">Голосовой режим · микрофон по нажатию</span><button type="button" class="kc-ira-panel__full" aria-label="Открыть полную страницу Ирочки" title="Открыть полную страницу">↗</button><button type="button" class="kc-ira-panel__expand" aria-label="Полноэкранный режим" title="Развернуть">⛶</button><button type="button" class="kc-ira-panel__close" aria-label="Свернуть помощника">×</button></header><iframe class="kc-ira-panel__frame" title="Голосовой помощник Ирочка" loading="eager" allow="microphone; autoplay" referrerpolicy="strict-origin-when-cross-origin"></iframe>';

  const style = document.createElement("style");
  style.textContent = `
    .kc-ira-backdrop{position:fixed;inset:0;z-index:10019;background:transparent;backdrop-filter:none;-webkit-backdrop-filter:none}
    .kc-ira-backdrop[hidden]{display:none}
    .kc-ira-launcher{touch-action:none;user-select:none;-webkit-user-select:none;position:fixed;right:max(14px,env(safe-area-inset-right));bottom:max(14px,env(safe-area-inset-bottom));z-index:10020;display:grid;place-items:center;width:80px;height:80px;min-height:0;padding:5px;border:1px solid rgba(216,200,229,.8);border-radius:50%;background:rgba(250,247,242,.48);color:#51415f;box-shadow:0 5px 20px rgba(48,35,63,.18);cursor:pointer;overflow:visible}
    .kc-ira-launcher__face{display:block;width:68px;height:68px;object-fit:cover;object-position:center 30%;border:1px solid rgba(255,255,255,.9);border-radius:50%;background:rgba(238,229,245,.5);box-shadow:0 2px 8px rgba(48,35,63,.12);animation:kc-ira-launcher-float 3.8s ease-in-out infinite}
    .kc-ira-launcher__face--fallback{display:grid;place-items:center;background:linear-gradient(145deg,#8b70a5,#5d4775);color:white;font:500 22px Georgia,serif}
    @keyframes kc-ira-launcher-float{0%,100%{transform:translateY(0)}50%{transform:translateY(-3px)}}
    @media(prefers-reduced-motion:reduce){.kc-ira-launcher__face{animation:none}}
    .kc-ira-launcher__label{position:absolute;right:0;bottom:-17px;padding:2px 7px;border-radius:999px;background:rgba(250,247,242,.82);color:#51415f;font:600 10px system-ui,sans-serif;white-space:nowrap}
    .kc-ira-panel{position:fixed;right:max(14px,env(safe-area-inset-right));bottom:max(14px,env(safe-area-inset-bottom));z-index:10021;width:min(560px,calc(100vw - 28px));height:min(680px,calc(100dvh - 28px));min-height:300px;overflow:hidden;border:1px solid rgba(216,200,229,.72);border-radius:20px;background:rgba(250,247,242,.72);backdrop-filter:blur(16px);-webkit-backdrop-filter:blur(16px);box-shadow:0 14px 42px rgba(37,27,48,.22)}
    .kc-ira-panel[hidden]{display:none}
    .kc-ira-panel[data-mode="focus"]{inset:0;width:100vw;height:100dvh;max-width:none;min-height:0;border-radius:0;border:0;background:rgba(250,247,242,.88)}
    .kc-ira-panel__head{display:flex;align-items:center;gap:8px;min-height:44px;padding:5px 8px 5px 12px;background:rgba(244,239,248,.72);border-bottom:1px solid rgba(227,216,235,.65);cursor:grab;touch-action:none;user-select:none}
    .kc-ira-panel__head:active{cursor:grabbing}.kc-ira-panel__title{font:600 13px Georgia,serif;color:#443653}.kc-ira-panel__hint{margin-left:auto;color:#887b91;font:10px system-ui,sans-serif}
    .kc-ira-panel__full,.kc-ira-panel__expand,.kc-ira-panel__close{width:34px;height:34px;flex:0 0 34px;border:1px solid #e1d7e8;border-radius:50%;background:rgba(255,255,255,.72);color:#51415f;font-size:19px;cursor:pointer}
    .kc-ira-panel__frame{display:block;width:100%;height:calc(100% - 45px);border:0;background:transparent}
    .kc-ira-panel[data-mode="focus"]+.kc-ira-launcher{display:none}
    body:has(.kcore-update-banner:not([hidden])) .kc-ira-launcher{top:max(72px,env(safe-area-inset-top));bottom:auto}
    @media(max-width:600px){.kc-ira-launcher{left:max(10px,env(safe-area-inset-left));right:auto;bottom:max(10px,env(safe-area-inset-bottom));width:64px;height:64px}.kc-ira-launcher__face{width:54px;height:54px}.kc-ira-panel{left:8px;right:8px;bottom:max(82px,calc(env(safe-area-inset-bottom) + 72px));width:calc(100vw - 16px);height:min(44dvh,420px);min-height:280px}.kc-ira-panel[data-mode="focus"]{inset:0;width:100vw;height:100dvh;min-height:0}.kc-ira-panel__hint{display:none}}
    @media(prefers-reduced-motion:no-preference){.kc-ira-launcher,.kc-ira-panel{transition:box-shadow .16s ease,transform .16s ease}}
  `;
  const backdrop = document.createElement("div");
  backdrop.className = "kc-ira-backdrop";
  backdrop.hidden = true;
  backdrop.setAttribute("aria-hidden", "true");
  document.head.append(style);
  document.body.append(backdrop, launcher, panel);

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
    // Trust only this exact iframe window; its final origin may differ after Worker routing.
    if (event.source !== frame.contentWindow) return;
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
    if (!panel.hidden) frame.contentWindow.postMessage({ type: "kc-ira-panel-visibility", visible: true }, "*");
    if (pendingLongPressListen) {
      pendingLongPressListen = false;
      frame.contentWindow.postMessage({ type: "kc-ira-start-listening" }, "*");
    }
  });
  const openPanel = () => {
    panel.hidden = false;
    panel.dataset.mode = "dialog";
    backdrop.hidden = false;
    launcher.setAttribute("aria-expanded", "true");
    if (!frame.src) frame.src = assistantUrl.href;
    else if (assistantFrameReady) frame.contentWindow.postMessage({ type: "kc-ira-panel-visibility", visible: true }, "*");
  };
  const setFocusMode = enabled => {
    panel.dataset.mode = enabled ? "focus" : "dialog";
    backdrop.style.backdropFilter = enabled ? "blur(7px)" : "none";
    backdrop.style.webkitBackdropFilter = enabled ? "blur(7px)" : "none";
    backdrop.style.background = enabled ? "rgba(35,25,45,.12)" : "transparent";
    const button = panel.querySelector(".kc-ira-panel__expand");
    button.textContent = enabled ? "↙" : "⛶";
    button.title = enabled ? "Вернуться к странице" : "Развернуть";
    button.setAttribute("aria-label", enabled ? "Вернуться к странице" : "Полноэкранный режим");
  };
  const close = () => { if (assistantFrameReady) frame.contentWindow.postMessage({ type: "kc-ira-panel-visibility", visible: false }, "*"); panel.hidden = true; backdrop.hidden = true; panel.dataset.mode = "dialog"; launcher.setAttribute("aria-expanded", "false"); launcher.focus(); };
  // A normal click opens the chat only. Voice activation is reserved for an explicit long press,
  // so a shortcut tap cannot unexpectedly request microphone access.
  launcher.addEventListener("click", () => {
    if (ignoreLauncherClick) { ignoreLauncherClick = false; return; }
    if (panel.hidden) openPanel();
    else close();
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
      if (assistantFrameReady) frame.contentWindow.postMessage({ type: "kc-ira-start-listening" }, "*");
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
  panel.querySelector(".kc-ira-panel__full").addEventListener("click", () => { window.location.assign(fullAssistantUrl.href); });
  panel.querySelector(".kc-ira-panel__close").addEventListener("click", close);
  panel.querySelector(".kc-ira-panel__expand").addEventListener("click", () => setFocusMode(panel.dataset.mode !== "focus"));
  backdrop.addEventListener("click", () => { if (panel.dataset.mode === "focus") setFocusMode(false); else close(); });
  document.addEventListener("keydown", event => { if (event.key === "Escape" && !panel.hidden) close(); });

  const head = panel.querySelector(".kc-ira-panel__head");
  let drag = null;
  head.addEventListener("pointerdown", event => {
    if (event.target.closest("button")) return;
    if (panel.dataset.mode === "focus") return;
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
