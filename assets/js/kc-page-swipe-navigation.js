(function () {
  "use strict";
  if (window.__kcPageSwipeNavigation) return;
  window.__kcPageSwipeNavigation = true;

  const MIN_DISTANCE = 76;
  const AXIS_RATIO = 1.35;
  const BLOCKED = [
    "input", "textarea", "select", "button", "a", "video", "audio",
    "canvas", "[contenteditable='true']", "[role='dialog']",
    ".kc-menu-drawer", ".family-helper", "[data-kc-no-page-swipe]",
    "[data-kc-media-viewer]", ".kc-gallery-viewer"
  ].join(",");

  let start = null;
  let noticeTimer = 0;

  function blocked(target) {
    return !!(target && target.closest && target.closest(BLOCKED));
  }

  function announce(direction) {
    let node = document.querySelector("[data-kc-page-swipe-status]");
    if (!node) {
      node = document.createElement("div");
      node.setAttribute("data-kc-page-swipe-status", "");
      node.setAttribute("role", "status");
      node.setAttribute("aria-live", "polite");
      node.className = "kc-page-swipe-status";
      document.body.appendChild(node);
    }
    node.textContent = direction === "back"
      ? "Предыдущая страница"
      : "Следующая страница";
    node.classList.add("is-visible");
    window.clearTimeout(noticeTimer);
    noticeTimer = window.setTimeout(() => node.classList.remove("is-visible"), 1100);
  }

  function begin(x, y, target, pointerType) {
    if (pointerType === "mouse" || blocked(target)) {
      start = null;
      return;
    }
    start = { x, y, target };
  }

  function finish(x, y) {
    if (!start) return;
    const dx = x - start.x;
    const dy = y - start.y;
    const origin = start.target;
    start = null;

    if (Math.abs(dx) < MIN_DISTANCE || Math.abs(dx) < Math.abs(dy) * AXIS_RATIO) return;
    if (blocked(origin)) return;

    if (dx > 0) {
      if (history.length > 1) {
        announce("back");
        history.back();
      }
    } else {
      announce("forward");
      history.forward();
    }
  }

  document.addEventListener("pointerdown", event => {
    begin(event.clientX, event.clientY, event.target, event.pointerType);
  }, { passive: true });

  document.addEventListener("pointerup", event => {
    if (event.pointerType !== "mouse") finish(event.clientX, event.clientY);
  }, { passive: true });

  document.addEventListener("pointercancel", () => { start = null; }, { passive: true });

  // Fallback for older Android WebViews without Pointer Events.
  if (!("PointerEvent" in window)) {
    document.addEventListener("touchstart", event => {
      const touch = event.changedTouches && event.changedTouches[0];
      if (touch) begin(touch.clientX, touch.clientY, event.target, "touch");
    }, { passive: true });
    document.addEventListener("touchend", event => {
      const touch = event.changedTouches && event.changedTouches[0];
      if (touch) finish(touch.clientX, touch.clientY);
    }, { passive: true });
    document.addEventListener("touchcancel", () => { start = null; }, { passive: true });
  }
})();