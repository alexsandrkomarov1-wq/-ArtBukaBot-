(() => {
  "use strict";
  const $ = (id) => document.getElementById(id);
  const panel = $("ira-travel-vlog");
  if (!panel) return;

  const preview = $("ira-travel-preview");
  const status = $("ira-travel-status");
  const cameraButton = $("ira-travel-camera");
  const switchButton = $("ira-travel-switch");
  const frontButton = $("ira-travel-front");
  const rearButton = $("ira-travel-rear");
  const zoomControl = $("ira-travel-zoom");
  const zoomValue = $("ira-travel-zoom-value");
  const recordButton = $("ira-travel-record");
  const photoButton = $("ira-travel-photo");
  const pauseButton = $("ira-travel-pause");
  const stopButton = $("ira-travel-stop");
  const review = $("ira-travel-review");
  const reviewPlayer = $("ira-travel-review-player");
  const caption = $("ira-travel-caption");
  const publishButton = $("ira-travel-publish");
  const discardButton = $("ira-travel-discard");
  const shareButton = $("ira-travel-share");
  const chat = $("assistant-answer");

  let stream = null;
  let recorder = null;
  let chunks = [];
  let facingMode = "environment";
  let zoomCaps = null;
  let finishedBlob = null;
  let finishedUrl = null;
  let published = false;
  const retainedUrls = [];

  const setStatus = (message) => { status.textContent = message; };
  const stopTracks = () => {
    if (stream) stream.getTracks().forEach((track) => track.stop());
    stream = null;
    preview.srcObject = null;
    preview.hidden = true;
    if (photoButton) photoButton.disabled = true;
    if (frontButton) frontButton.disabled = true;
    if (rearButton) rearButton.disabled = true;
    if (zoomControl) zoomControl.disabled = true;
    zoomCaps = null;
  };
  const setCameraState = (active) => {
    cameraButton.disabled = active;
    if (photoButton) photoButton.disabled = !active;
    switchButton.disabled = !active || Boolean(recorder && recorder.state !== "inactive");
    if(frontButton)frontButton.disabled=!active||Boolean(recorder&&recorder.state!=="inactive");
    if(rearButton)rearButton.disabled=!active||Boolean(recorder&&recorder.state!=="inactive");
    if(zoomControl)zoomControl.disabled=!active||!zoomCaps;
    recordButton.disabled = !active || !window.MediaRecorder;
    stopButton.disabled = !active && !(recorder && recorder.state !== "inactive");
  };
  const clearReview = () => {
    finishedUrl = null;
    finishedBlob = null;
    reviewPlayer.removeAttribute("src");
    reviewPlayer.load();
    review.hidden = true;
    if (shareButton) shareButton.disabled = true;
    published = false;
    publishButton.disabled = false;
    pauseButton.textContent = "Пауза";
  };

  async function startCamera() {
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      setStatus("Камера недоступна. Открой приложение в защищённом контексте HTTPS.");
      return;
    }
    cameraButton.disabled = true;
    setStatus("Запрашиваю доступ к камере и микрофону…");
    try {
      let selfieStopped = false;
      try {
        stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: { ideal: facingMode }, width: { ideal: 1280 }, height: { ideal: 720 } }, audio: false });
      } catch (cameraError) {
        if (!["NotReadableError", "AbortError"].includes(cameraError && cameraError.name) || !window.KCIraMediaShare) throw cameraError;
        await window.KCIraMediaShare.stopCamera();
        selfieStopped = true;
        stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: { ideal: facingMode }, width: { ideal: 1280 }, height: { ideal: 720 } }, audio: false });
      }
      preview.srcObject = stream;
      preview.hidden = false;
      await preview.play();
      setCameraState(true);
      setStatus(selfieStopped ? "Телефон не поддержал одновременную работу камер. Фронтальное окно выключено, задняя камера готова к прогулке." : "Камера и микрофон включены. Можно начинать съёмку.");
    } catch (error) {
      stopTracks();
      cameraButton.disabled = false;
      const message = error && error.name === "NotAllowedError"
        ? "Нет разрешения на камеру или микрофон. Разреши оба доступа в настройках приложения."
        : error && error.name === "NotFoundError"
          ? "Камера или микрофон не найдены."
          : "Не удалось включить камеру: " + (error && error.message ? error.message : "ошибка устройства");
      setStatus(message);
    }
  }

  cameraButton.addEventListener("click", startCamera);
  if (photoButton) photoButton.addEventListener("click", async () => {
    if (!stream || !preview.videoWidth) { setStatus("Сначала включи камеру и дождись изображения."); return; }
    const canvas = document.createElement("canvas");
    canvas.width = preview.videoWidth; canvas.height = preview.videoHeight;
    canvas.getContext("2d").drawImage(preview, 0, 0);
    const blob = await new Promise(resolve => canvas.toBlob(resolve, "image/jpeg", .92));
    if (!blob) { setStatus("Не удалось создать фотографию."); return; }
    const file = new File([blob], "ira-walk-photo-" + Date.now() + ".jpg", { type: "image/jpeg" });
    if (window.KCIraMediaShare?.addToChat) {
      window.KCIraMediaShare.addToChat(file, "Фото с прогулки");
      setStatus("Фото добавлено в чат. Его можно отдельно отправить через меню «Поделиться».");
    } else {
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url; link.download = file.name; link.click();
      setTimeout(() => URL.revokeObjectURL(url), 30000);
      setStatus("Фото создано и сохранено. Модуль публикации в чат недоступен.");
    }
  });

  async function chooseCamera(mode){if(!stream||recorder&&recorder.state!=="inactive")return;facingMode=mode;stopTracks();cameraButton.disabled=false;await startCamera();}
  frontButton?.addEventListener("click",()=>chooseCamera("user"));
  rearButton?.addEventListener("click",()=>chooseCamera("environment"));
  zoomControl?.addEventListener("input",async()=>{const track=stream?.getVideoTracks?.()[0];if(!track||!zoomCaps)return;try{await track.applyConstraints({advanced:[{zoom:Number(zoomControl.value)}]});if(zoomValue)zoomValue.textContent=Number(zoomControl.value).toFixed(1)+"×";}catch(error){setStatus("Зум не поддерживается выбранной камерой.");}});
  switchButton.addEventListener("click", async () => {
    if (!stream || (recorder && recorder.state !== "inactive")) return;
    facingMode = facingMode === "environment" ? "user" : "environment";
    stopTracks();
    await startCamera();
  });

  recordButton.addEventListener("click", () => {
    if (!stream || !window.MediaRecorder) return;
    clearReview();
    const mimeType = [
      "video/webm;codecs=vp9,opus",
      "video/webm;codecs=vp8,opus",
      "video/webm"
    ].find((type) => MediaRecorder.isTypeSupported(type));
    try {
      recorder = new MediaRecorder(stream, mimeType ? { mimeType } : undefined);
      chunks = [];
      recorder.addEventListener("dataavailable", (event) => {
        if (event.data && event.data.size) chunks.push(event.data);
      });
      recorder.addEventListener("stop", () => {
        finishedBlob = new Blob(chunks, { type: recorder.mimeType || "video/webm" });
        chunks = [];
        finishedUrl = URL.createObjectURL(finishedBlob);
        retainedUrls.push(finishedUrl);
        reviewPlayer.src = finishedUrl;
        review.hidden = false;
        if (shareButton) shareButton.disabled = false;
        recordButton.disabled = true;
        pauseButton.disabled = true;
        stopButton.disabled = true;
        switchButton.disabled = true;
        stopTracks();
        cameraButton.disabled = false;
        setStatus("Запись готова. Просмотри ролик, затем нажми «Отправить видео…» или добавь его в чат.");
      });
      recorder.start(1000);
      recordButton.disabled = true;
      pauseButton.disabled = false;
      stopButton.disabled = false;
      switchButton.disabled = true;
      setStatus("Идёт запись видео со звуком. Нажми «Пауза» или «Завершить».");
    } catch (error) {
      setStatus("Не удалось начать запись: " + (error.message || String(error)));
    }
  });

  pauseButton.addEventListener("click", () => {
    if (!recorder) return;
    if (recorder.state === "recording") {
      recorder.pause();
      pauseButton.textContent = "Продолжить";
      setStatus("Запись приостановлена.");
    } else if (recorder.state === "paused") {
      recorder.resume();
      pauseButton.textContent = "Пауза";
      setStatus("Запись продолжается.");
    }
  });

  stopButton.addEventListener("click", () => {
    if (recorder && recorder.state !== "inactive") {
      recorder.stop();
      setStatus("Собираю видеоролик…");
    } else {
      stopTracks();
      setCameraState(false);
      cameraButton.disabled = false;
      setStatus("Камера выключена.");
    }
  });

  publishButton.addEventListener("click", () => {
    if (!finishedBlob || !finishedUrl || published || !chat) return;
    const message = document.createElement("article");
    message.className = "assistant-message user ira-travel-vlog__message";
    const text = document.createElement("p");
    text.textContent = caption.value.trim() || "Путешествие Ирочки";
    const player = document.createElement("video");
    player.controls = true;
    player.playsInline = true;
    player.preload = "metadata";
    player.src = finishedUrl;
    player.style.display = "block";
    player.style.width = "min(100%, 560px)";
    player.style.maxHeight = "60vh";
    player.style.borderRadius = "12px";
    const download = document.createElement("a");
    download.href = finishedUrl;
    download.download = "irochka-travel-" + new Date().toISOString().replace(/[:.]/g, "-") + ".webm";
    download.textContent = "Скачать видео";
    download.style.display = "inline-block";
    download.style.marginTop = ".5rem";
    message.append(text, player, download);
    chat.appendChild(message);
    chat.scrollTop = chat.scrollHeight;
    published = true;
    publishButton.disabled = true;
    setStatus("Видео добавлено в переписку на этом устройстве.");
  });

  if (shareButton) shareButton.addEventListener("click", async () => {
    if (!finishedBlob) return;
    const ext = finishedBlob.type.includes("mp4") ? "mp4" : "webm";
    const file = new File([finishedBlob], "ira-walk-" + new Date().toISOString().replace(/[:.]/g, "-") + "." + ext, { type: finishedBlob.type || "video/webm" });
    if (window.KCIraMediaShare) await window.KCIraMediaShare.shareFile(file);
    else setStatus("Системная отправка пока недоступна. Сначала сохрани видео.");
  });

  discardButton.addEventListener("click", () => {
    clearReview();
    cameraButton.disabled = false;
    setStatus("Черновик видео удалён.");
  });

  window.addEventListener("pagehide", () => {
    if (recorder && recorder.state !== "inactive") recorder.stop();
    stopTracks();
    retainedUrls.forEach((url) => URL.revokeObjectURL(url));
  });
})();
