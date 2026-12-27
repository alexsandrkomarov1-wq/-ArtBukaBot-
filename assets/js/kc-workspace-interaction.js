(() => {
  "use strict";
  const interactiveSelector = "button,a,input,textarea,select,form,label,[contenteditable='true'],video,audio,[role='button'],[role='slider']";
  const bindSurface = options => {
    const element = options && options.element;
    if (!element || element.dataset.kcGestureReady === "true") return () => {};
    const getState = options.getState;
    const applyState = options.applyState;
    const saveState = options.saveState || (() => {});
    const itemSelector = options.itemSelector || "";
    const minScale = Number.isFinite(options.minScale) ? options.minScale : 0.55;
    const maxScale = Number.isFinite(options.maxScale) ? options.maxScale : 1.8;
    const threshold = Number.isFinite(options.threshold) ? options.threshold : 6;
    if (typeof getState !== "function" || typeof applyState !== "function") return () => {};
    element.dataset.kcGestureReady = "true";
    const pointers = new Map();
    let gesture = null;
    let suppressClick = false;
    const clamp = value => Math.min(maxScale, Math.max(minScale, value));
    const state = () => getState();
    const update = next => { applyState(next); };
    const positionAt = (scale, x, y, clientX, clientY) => {
      const rect = element.getBoundingClientRect();
      const px = clientX - rect.left, py = clientY - rect.top;
      const ratio = clamp(scale) / state().scale;
      return { x: px - (px - x) * ratio, y: py - (py - y) * ratio, scale: clamp(scale) };
    };
    const onDown = event => {
      suppressClick = false;
      if (event.pointerType === "mouse" && event.button !== 0) return;
      const target = event.target instanceof Element ? event.target : event.target && event.target.parentElement;
      if (!target || typeof target.closest !== "function") return;
      const item = itemSelector ? target.closest(itemSelector) : null;
      if (target.closest(interactiveSelector)) return;
      element.setPointerCapture(event.pointerId);
      pointers.set(event.pointerId, { x: event.clientX, y: event.clientY });
      if (pointers.size >= 2) {
        const points = Array.from(pointers.values()).slice(0, 2);
        const dx = points[1].x - points[0].x, dy = points[1].y - points[0].y;
        gesture = { type: "pinch", distance: Math.max(1, Math.hypot(dx, dy)), scale: state().scale, moved: true };
      } else if (item) {
        const current = state();
        const id = item.dataset.fbPostId || item.dataset.kcGestureId;
        if (!id) { gesture = { type: "pan", startX: event.clientX, startY: event.clientY, originX: current.x, originY: current.y, moved: false }; return; }
        const position = current.positions[id] || { x: parseFloat(item.style.left) || 0, y: parseFloat(item.style.top) || 0 };
        gesture = { type: "item", id, item, startX: event.clientX, startY: event.clientY, originX: position.x, originY: position.y, moved: false };
        item.classList.add("is-dragging");
      } else {
        const current = state();
        gesture = { type: "pan", startX: event.clientX, startY: event.clientY, originX: current.x, originY: current.y, moved: false };
      }
    };
    const onMove = event => {
      if (!pointers.has(event.pointerId)) return;
      pointers.set(event.pointerId, { x: event.clientX, y: event.clientY });
      const current = state();
      if (pointers.size >= 2 && gesture && gesture.type === "pinch") {
        const points = Array.from(pointers.values()).slice(0, 2);
        const dx = points[1].x - points[0].x, dy = points[1].y - points[0].y;
        const distance = Math.max(1, Math.hypot(dx, dy));
        const centerX = (points[0].x + points[1].x) / 2, centerY = (points[0].y + points[1].y) / 2;
        const next = positionAt(gesture.scale * distance / gesture.distance, current.x, current.y, centerX, centerY);
        update({ ...current, ...next });
        return;
      }
      if (!gesture || gesture.type === "pinch") return;
      const dx = event.clientX - gesture.startX, dy = event.clientY - gesture.startY;
      if (Math.abs(dx) + Math.abs(dy) > threshold) gesture.moved = true;
      if (!gesture.moved) return;
      if (gesture.type === "item") {
        const position = { x: gesture.originX + dx / current.scale, y: gesture.originY + dy / current.scale };
        const positions = { ...current.positions, [gesture.id]: position };
        gesture.item.style.left = position.x + "px";
        gesture.item.style.top = position.y + "px";
        update({ ...current, positions });
      } else update({ ...current, x: gesture.originX + dx, y: gesture.originY + dy });
    };
    const onUp = event => {
      pointers.delete(event.pointerId);
      if (gesture && gesture.type === "item") gesture.item.classList.remove("is-dragging");
      if (gesture && gesture.moved) { suppressClick = true; saveState(); }
      if (gesture && gesture.type === "pinch" && pointers.size === 1) {
        const remaining = Array.from(pointers.values())[0];
        const current = state();
        gesture = { type: "pan", startX: remaining.x, startY: remaining.y, originX: current.x, originY: current.y, moved: true };
      } else if (!pointers.size) gesture = null;
    };
    const onClick = event => {
      if (!suppressClick) return;
      event.preventDefault();
      event.stopImmediatePropagation();
      suppressClick = false;
    };
    element.addEventListener("pointerdown", onDown);
    element.addEventListener("pointermove", onMove);
    element.addEventListener("pointerup", onUp);
    element.addEventListener("pointercancel", onUp);
    element.addEventListener("click", onClick, true);
    return () => {
      element.removeEventListener("pointerdown", onDown);
      element.removeEventListener("pointermove", onMove);
      element.removeEventListener("pointerup", onUp);
      element.removeEventListener("pointercancel", onUp);
      element.removeEventListener("click", onClick, true);
      delete element.dataset.kcGestureReady;
    };
  };
  window.KCWorkspaceInteraction = Object.freeze({ bindSurface });
})();