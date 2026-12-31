(() => {
  "use strict";
  const stage = document.querySelector(".assistant-avatar, .stage");
  const mouth = stage?.querySelector("[data-ira-mouth]");
  if (!stage || !mouth) return;

  const shapes = {
    closed: null,
    open: "open",
    wide: "wide",
    round: "round"
  };
  let pulse = null;
  let active = false;
  let lastBoundary = 0;

  function setViseme(name) {
    const next = shapes[name] ? name : "closed";
    mouth.dataset.viseme = next;
    stage.dataset.mouth = next;
  }

  function start() {
    if (active) return;
    active = true;
    stage.dataset.speechMotion = "active";
    mouth.style.transformOrigin = "50% 50%";
    if (typeof mouth.animate === "function" && !window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) {
      pulse = mouth.animate(
        [
          { transform: "scaleY(.62)" },
          { transform: "scaleY(1.12)" },
          { transform: "scaleY(.72)" }
        ],
        { duration: 230, iterations: Infinity, easing: "ease-in-out" }
      );
    }
    setViseme("open");
  }

  function stop() {
    active = false;
    stage.dataset.speechMotion = "idle";
    if (pulse) {
      pulse.cancel();
      pulse = null;
    }
    setViseme("closed");
  }

  function onBoundary(text, charIndex) {
    if (!active) start();
    const source = String(text || "").toLocaleLowerCase("ru-RU");
    const char = source.slice(Math.max(0, Number(charIndex) || 0)).match(/[а-яёa-z]/)?.[0] || "";
    lastBoundary = Date.now();
    if (/[аоэя]/.test(char)) setViseme("open");
    else if (/[еёиы]/.test(char)) setViseme("wide");
    else if (/[уою]/.test(char)) setViseme("round");
    else setViseme("closed");
    if (pulse) {
      pulse.cancel();
      pulse = null;
    }
  }

  window.KCIraAvatarMotion = {
    setState(state) {
      if (state === "speaking") start();
      else stop();
    },
    onBoundary,
    stop
  };

  document.addEventListener("visibilitychange", () => {
    if (document.hidden && active) stop();
  });
  window.addEventListener("pagehide", stop, { once: true });
})();
