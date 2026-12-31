(() => {
 "use strict";
 const $ = id => document.getElementById(id);
 const state = { pending: null, previewUrl: null };
 const nativePending = new Map();
 let nativeSequence = 0;
 const MAX_SOURCE_BYTES = 30 * 1024 * 1024;
 const MAX_EDGE = 1280;
 const MAX_OUTPUT_BYTES = 8 * 1024 * 1024;

 function setStatus(message, stateName = "info") {
  const node = $("ira-vision-status");
  if (node) { node.textContent = message; node.dataset.state = stateName; }
 }
 function endpoint() {
  const raw = String($("ira-vision-url")?.value || "http://127.0.0.1:8081").trim().replace(/\/+$/, "");
  let url;
  try { url = new URL(raw); } catch (_) { throw new Error("Укажите корректный адрес локального визуального сервера."); }
  if (url.protocol !== "http:" || !["127.0.0.1", "localhost", "[::1]"].includes(url.hostname)) {
   throw new Error("Визуальная модель должна работать локально на этом устройстве: разрешён только HTTP loopback (127.0.0.1/localhost).");
  }
  return url.origin;
 }
 function fileToDataUrl(file) {
  return new Promise((resolve, reject) => {
   const reader = new FileReader();
   reader.onload = () => resolve(String(reader.result || ""));
   reader.onerror = () => reject(reader.error || new Error("Не удалось прочитать фотографию."));
   reader.readAsDataURL(file);
  });
 }
 function loadImage(file) {
  return new Promise((resolve, reject) => {
   const url = URL.createObjectURL(file);
   const image = new Image();
   image.onload = () => { URL.revokeObjectURL(url); resolve(image); };
   image.onerror = () => { URL.revokeObjectURL(url); reject(new Error("Не удалось открыть изображение.")); };
   image.src = url;
  });
 }
 async function compressImage(file) {
  let source, width, height, close = null;
  if (typeof createImageBitmap === "function") {
   const bitmap = await createImageBitmap(file);
   source = bitmap; width = bitmap.width; height = bitmap.height; close = () => bitmap.close();
  } else {
   const image = await loadImage(file);
   source = image; width = image.naturalWidth; height = image.naturalHeight;
  }
  if (!width || !height) { close?.(); throw new Error("У изображения отсутствуют размеры."); }
  const scale = Math.min(1, MAX_EDGE / Math.max(width, height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round(width * scale));
  canvas.height = Math.max(1, Math.round(height * scale));
  const context = canvas.getContext("2d", { alpha: false });
  if (!context) { close?.(); throw new Error("Браузер не смог подготовить фотографию."); }
  context.drawImage(source, 0, 0, canvas.width, canvas.height);
  close?.();
  const blob = await new Promise(resolve => canvas.toBlob(resolve, "image/jpeg", 0.82));
  if (!blob) throw new Error("Не удалось сжать фотографию.");
  if (blob.size > MAX_OUTPUT_BYTES) throw new Error("После сжатия фотография всё ещё превышает 8 МБ.");
  return blob;
 }
 function renderPreview() {
  const image = $("ira-vision-preview");
  const clear = $("ira-vision-clear");
  if (image) {
   image.hidden = !state.previewUrl;
   if (state.previewUrl) image.src = state.previewUrl;
   else image.removeAttribute("src");
  }
  if (clear) clear.hidden = !state.pending;
 }
 async function attach(file) {
  if (!file || !String(file.type || "").startsWith("image/")) return false;
  if (file.size > MAX_SOURCE_BYTES) {
   setStatus("Фотография больше 30 МБ. Выберите снимок меньшего размера.", "error");
   return false;
  }
  try {
   const blob = await compressImage(file);
   const dataUrl = await fileToDataUrl(blob);
   if (state.previewUrl) URL.revokeObjectURL(state.previewUrl);
   state.previewUrl = URL.createObjectURL(blob);
   state.pending = { dataUrl, blob, name: String(file.name || "photo").slice(0, 120), analyzedPrompt: "", observation: null };
   renderPreview();
   setStatus("Фотография прикреплена. Напишите Ирочке, что нужно рассмотреть: объекты, надписи, цифры или детали.", "ready");
   return true;
  } catch (error) {
   setStatus("Не удалось подготовить фотографию: " + (error?.message || String(error)), "error");
   return false;
  }
 }
 function nativeAnalyze(nativeBridge, body, base) {
  return new Promise((resolve, reject) => {
   const id = "ira-vision-" + Date.now() + "-" + (++nativeSequence);
   const timer = setTimeout(() => { nativePending.delete(id); reject(new Error("Нативный мост не вернул результат визуального анализа за 3 минуты.")); }, 185000);
   nativePending.set(id, { resolve: value => { clearTimeout(timer); resolve(value); }, reject: error => { clearTimeout(timer); reject(error); } });
   try { nativeBridge.analyzeImage(JSON.stringify(body), base, id); }
   catch (error) { clearTimeout(timer); nativePending.delete(id); reject(error); }
  });
 }
 function clear() {
  if (!state.pending && !state.previewUrl) return;
  state.pending = null;
  if (state.previewUrl) URL.revokeObjectURL(state.previewUrl);
  state.previewUrl = null;
  renderPreview();
  setStatus("Фотография удалена из очереди анализа. Исходный файл в галерее не изменён.", "info");
 }
 async function analyzeInBrowser(blob, prompt) {
  const LanguageModel = window.LanguageModel;
  if (!LanguageModel || typeof LanguageModel.availability !== "function" || typeof LanguageModel.create !== "function") {
   throw new Error("Встроенный визуальный ИИ браузера не поддерживается. На Android Chrome и Android WebView этот API пока недоступен.");
  }
  const options = {
   expectedInputs: [{ type: "text" }, { type: "image" }],
   expectedOutputs: [{ type: "text" }]
  };
  const availability = await LanguageModel.availability(options);
  if (availability !== "available") {
   if (availability === "downloadable" || availability === "downloading") {
    throw new Error("Встроенная модель зрения Chrome ещё не готова. Автоматически скачивать большую модель без подтверждения не буду.");
   }
   throw new Error("Chrome не может запустить мультимодальную модель на этом устройстве.");
  }
  let session;
  try {
   session = await LanguageModel.create(options);
   const text = await session.prompt([{
    role: "user",
    content: [
     { type: "text", value: "Ты — визуальный помощник Ирочки. Ответь по-русски. " + prompt + " Опиши только то, что действительно видно на фотографии. Отделяй факты от предположений, не угадывай нечитаемые надписи." },
     { type: "image", value: blob }
    ]
   }]);
   if (!String(text || "").trim()) throw new Error("Встроенная модель браузера вернула пустой ответ.");
   return { text: String(text).trim(), model: "Chrome Built-in AI" };
  } finally {
   try { session?.destroy?.(); } catch (_) {}
  }
 }
 async function analyze(question) {
  if (!state.pending) return null;
  const prompt = String(question || "Опиши изображение и прочитай видимые надписи и числа.").trim();
  if (state.pending.observation && state.pending.analyzedPrompt === prompt) return state.pending.observation;
  setStatus("Ирочка передала фотографию локальной модели зрения…", "pending");
  try {
   const selectedMode = $("ira-ai-mode")?.value || "auto";
   if (selectedMode === "browser" && !window.IraAppBridge?.analyzeImage && !window.KCNativeVoiceBridge?.analyzeImage) {
    const observation = await analyzeInBrowser(state.pending.blob, prompt);
    state.pending.observation = observation;
    state.pending.analyzedPrompt = prompt;
    setStatus("Фотография проанализирована встроенным ИИ браузера на этом устройстве · " + observation.model + ".", "success");
    return observation;
   }
   const base = endpoint();
   const modelInput = $("ira-vision-model");
   const nativeBridge = window.IraAppBridge?.analyzeImage ? window.IraAppBridge : (window.KCNativeVoiceBridge?.analyzeImage ? window.KCNativeVoiceBridge : null);
   let model = String(modelInput?.value || "").trim();
   if (!model && !nativeBridge) {
    const modelsResponse = await fetch(base + "/v1/models", { cache: "no-store", credentials: "omit" });
    const models = await modelsResponse.json().catch(() => ({}));
    if (!modelsResponse.ok) throw new Error("Список моделей недоступен: HTTP " + modelsResponse.status);
    model = String(models.data?.[0]?.id || models.models?.[0]?.name || "").trim();
   }
   if (!model && !nativeBridge) throw new Error("Локальный сервер не сообщил модель. Укажите её ID в настройках зрения.");
   if (modelInput && !modelInput.value && model) modelInput.value = model;
   const system = "Ты — визуальный инструмент KOMAROVA_CORE. Анализируй только пиксели приложенного изображения. Отвечай по-русски. Сначала кратко перечисли наблюдаемые объекты и детали. Затем отдельно перепиши все читаемые надписи, цифры, серийные и иные номера посимвольно, сохраняя порядок и дефисы. Для каждого сомнительного символа укажи варианты и низкую уверенность, никогда не угадывай. Отличай наблюдение от предположения. Не устанавливай личность человека по фотографии и не делай выводов о чувствительных характеристиках. Если изображение нечёткое или номер не читается, прямо сообщи об этом.";
   const body = {
    ...(model ? { model } : {}),
    messages: [
     { role: "system", content: system },
     { role: "user", content: [
      { type: "text", text: prompt + "\n\nПроанализируй фотографию. Не придумывай нечитаемые символы." },
      { type: "image_url", image_url: { url: state.pending.dataUrl } }
     ] }
    ],
    max_tokens: 700,
    temperature: 0.1,
    stream: false
   };
   let result;
   if (nativeBridge) {
    result = await nativeAnalyze(nativeBridge, body, base);
    if (!result?.ok) throw new Error(result?.error || "Нативный мост не смог выполнить визуальный запрос.");
   } else {
    const response = await fetch(base + "/v1/chat/completions", {
     method: "POST",
     headers: { "Content-Type": "application/json" },
     body: JSON.stringify(body),
     cache: "no-store",
     credentials: "omit"
    });
    result = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(result.error?.message || result.message || "Визуальная модель вернула HTTP " + response.status);
   }
   const raw = result.text || result.choices?.[0]?.message?.content;
   const text = Array.isArray(raw) ? raw.map(part => part.text || "").join("\n") : String(raw || "");
   if (!text.trim()) throw new Error("Визуальная модель вернула пустой результат.");
   const observation = { text: text.trim().slice(0, 5000), model: result.model || model };
   state.pending.observation = observation;
   state.pending.analyzedPrompt = prompt;
   setStatus("Изображение проанализировано локально · " + observation.model + ". Теперь Ирочка формирует ответ.", "success");
   return observation;
  } catch (error) {
   const message = error?.message || String(error);
   setStatus("Визуальный анализ не выполнен: " + message, "error");
   throw new Error("Визуальный анализ: " + message);
  }
 }
 $("ira-vision-clear")?.addEventListener("click", clear);
 window.KCIraVision = {
  resolveNativeAnalysis(id, result) { const pending = nativePending.get(String(id)); if (!pending) return; nativePending.delete(String(id)); pending.resolve(result || { ok: false, error: "Нативный мост вернул пустой результат." }); },
  attach,
  hasPending: () => Boolean(state.pending),
  analyze,
  clear,
  status: () => state.pending ? "Фотография ожидает анализа" : "Фотография не прикреплена"
 };
 setStatus("Зрение Ирочки готово к подключению локальной модели. Фото не отправляются в облако.", "info");
})();