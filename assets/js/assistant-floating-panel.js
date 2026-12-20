(() => {
  "use strict";
  const assistantMode = new URLSearchParams(window.location.search).get("embed") === "1" || new URLSearchParams(window.location.search).get("native") === "1";
  if (assistantMode || window.__KCAssistantFloatReady) return;
  window.__KCAssistantFloatReady = true;

  const base = document.documentElement.dataset.baseurl || "";
  const launcher = document.createElement("button");
  launcher.type = "button";
  launcher.className = "kc-ira-launcher";
  launcher.setAttribute("aria-label", "Открыть голосового помощника Ирочку");
  launcher.setAttribute("aria-expanded", "false");
  launcher.innerHTML = '<span class="kc-ira-launcher__face" aria-hidden="true">И</span><span class="kc-ira-launcher__label">Ирочка</span>';

  const panel = document.createElement("section");
  panel.className = "kc-ira-panel";
  panel.hidden = true;
  panel.setAttribute("role", "dialog");
  panel.setAttribute("aria-label", "Голосовой помощник Ирочка");
  panel.innerHTML = '<header class="kc-ira-panel__head"><span class="kc-ira-panel__title">Ирочка · помощник</span><span class="kc-ira-panel__hint">Перетащите за заголовок</span><button type="button" class="kc-ira-panel__close" aria-label="Закрыть помощника">×</button></header><iframe class="kc-ira-panel__frame" title="Голосовой помощник Ирочка" loading="lazy" allow="microphone"></iframe>';

  const style = document.createElement("style");
  style.textContent = `
    .kc-ira-launcher{position:fixed;right:max(18px,env(safe-area-inset-right));bottom:max(18px,env(safe-area-inset-bottom));z-index:10020;display:flex;align-items:center;gap:9px;min-height:54px;padding:7px 16px 7px 8px;border:1px solid #d8c8e5;border-radius:999px;background:#fff;color:#51415f;box-shadow:0 8px 28px rgba(48,35,63,.2);font:700 14px system-ui,sans-serif;cursor:pointer}
    .kc-ira-launcher__face{display:grid;place-items:center;width:38px;height:38px;border-radius:50%;background:linear-gradient(145deg,#8b70a5,#5d4775);color:white;font:500 22px Georgia,serif}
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
  const close = () => { panel.hidden = true; launcher.setAttribute("aria-expanded","false"); launcher.focus(); };
  launcher.addEventListener("click", () => {
    panel.hidden = !panel.hidden;
    launcher.setAttribute("aria-expanded", String(!panel.hidden));
    if (!frame.src) frame.src = base + "/assistant/?embed=1";
  });
  panel.querySelector(".kc-ira-panel__close").addEventListener("click", close);
  document.addEventListener("keydown", event => { if (event.key === "Escape" && !panel.hidden) close(); });

  frame.addEventListener("load", () => {
    try {
      const doc = frame.contentDocument;
      if (!doc || doc.getElementById("kc-ira-embed-style")) return;
      const embedStyle = doc.createElement("style");
      embedStyle.id = "kc-ira-embed-style";
      embedStyle.textContent = `
        html,body{background:#fff!important}
        .kc-architecture-backdrop,.site-header,.kc-desktop-return,.kc-page-return,.kc-menu-root{display:none!important}
        main.page-content{width:auto!important;max-width:none!important;margin:0!important;padding:10px!important}
        .assistant{max-width:none!important}
        .assistant-hero{gap:6px}.assistant-hero h1{font-size:1.45rem}
        .assistant-grid{display:block!important;margin:.5rem 0}
        .assistant-grid>.assistant-card:nth-child(2){display:none!important}
        .assistant-card{padding:.7rem;box-shadow:none}
        .assistant-avatar{display:grid!important;min-height:180px!important}
        .assistant-face{width:150px!important}
        .assistant-answer{min-height:70px;margin-top:.5rem;padding:.7rem}
        .assistant-quick{gap:5px;margin:.5rem 0}
        .assistant-chip,.assistant-controls button{padding:.55rem .65rem}
        .assistant-note:last-child{font-size:.68rem}
      `;
      doc.head.append(embedStyle);
      doc.documentElement.classList.add("kc-ira-embedded");
    } catch (error) {
      // If the host blocks iframe styling, the assistant remains usable as a full page.
    }
  });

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