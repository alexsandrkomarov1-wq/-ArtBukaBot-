/* KOMAROVA_CORE · lightweight autonomous page tools.
   User artwork is resized locally and stored only in this browser.
   The Petersburg control links to the existing 2.5D page; no duplicate renderer is created. */
(() => {
  "use strict";
  const KEY = "kc.userArtwork.v1";
  const decodeWithImage = file => new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error("File read failed"));
    reader.onload = () => {
      const image = new Image();
      image.onerror = () => reject(new Error("Image decode failed"));
      image.onload = () => resolve(image);
      image.src = reader.result;
    };
    reader.readAsDataURL(file);
  });
  const init = () => {
    if (document.querySelector("[data-kc-autonomous-tools]")) return;
    const base = (document.documentElement.dataset.baseurl || "").replace(/\/+$/, "");
    const backdrop = document.querySelector(".kc-architecture-backdrop");
    const frames = backdrop ? [...backdrop.querySelectorAll(".kc-architecture-backdrop__frame")] : [];
    const tools = document.createElement("div");
    tools.className = "kc-autonomous-tools";
    tools.dataset.kcAutonomousTools = "";
    tools.innerHTML =
      '<button type="button" data-kc-artwork-upload>🎨 Картина Иры на фон</button>' +
      '<a href="' + base + '/world-3d/" aria-label="Открыть существующую 2.5D-карту Петербурга">⌂ Петербург · 2.5D</a>' +
      '<input type="file" accept="image/jpeg,image/png,image/webp,image/avif" data-kc-artwork-input hidden>' +
      '<div class="kc-autonomous-status" data-kc-autonomous-status role="status" aria-live="polite" hidden></div>';
    document.body.appendChild(tools);
    const button = tools.querySelector("[data-kc-artwork-upload]");
    const input = tools.querySelector("[data-kc-artwork-input]");
    const status = tools.querySelector("[data-kc-autonomous-status]");
    const say = message => { status.textContent = message; status.hidden = false; };
    const apply = dataUrl => {
      window.__KC_USER_ARTWORK_ACTIVE__ = true;
      if (!frames.length) return false;
      frames.forEach(frame => {
        frame.style.backgroundImage = 'url("' + dataUrl + '")';
        frame.classList.add("is-visible");
      });
      return true;
    };
    try {
      const saved = localStorage.getItem(KEY);
      if (saved && !apply(saved)) say("Фоновый слой не найден на этой странице.");
    } catch (error) {
      say("Локальное хранилище недоступно в этом браузере.");
    }
    button.addEventListener("click", () => input.click());
    input.addEventListener("change", async () => {
      const file = input.files && input.files[0];
      if (!file) return;
      if (!/^image\/(jpeg|png|webp|avif)$/.test(file.type)) {
        say("Выберите JPG, PNG, WebP или AVIF. HEIC лучше предварительно сохранить как JPG.");
        input.value = "";
        return;
      }
      try {
        const bitmap = window.createImageBitmap ? await createImageBitmap(file) : await decodeWithImage(file);
        const scale = Math.min(1, 2000 / Math.max(bitmap.width, bitmap.height));
        const canvas = document.createElement("canvas");
        canvas.width = Math.max(1, Math.round(bitmap.width * scale));
        canvas.height = Math.max(1, Math.round(bitmap.height * scale));
        const context = canvas.getContext("2d", { alpha: false });
        if (!context) throw new Error("Canvas unavailable");
        context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
        bitmap.close?.();
        const dataUrl = canvas.toDataURL("image/jpeg", 0.84);
        if (!apply(dataUrl)) throw new Error("Backdrop unavailable");
        try {
          localStorage.setItem(KEY, dataUrl);
          say("Картина установлена. Она останется на этом устройстве в этом браузере.");
        } catch (storageError) {
          say("Картина показана, но браузер не смог сохранить её локально. Попробуйте изображение меньшего размера.");
        }
      } catch (error) {
        say("Не удалось прочитать изображение. Сохраните его в JPG или PNG и попробуйте снова.");
      } finally {
        input.value = "";
      }
    });
  };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init, { once: true });
  else init();
})();
