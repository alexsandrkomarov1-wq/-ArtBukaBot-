(() => {
  "use strict";
  const $ = (id) => document.getElementById(id);
  const video = $("camera-studio-preview");
  if (!video) return;
  const startButton = $("camera-start");
  const switchButton = $("camera-switch");
  const fpsSelect = $("camera-frame-rate");
  const motionButton = $("camera-motion");
  const weightlessButton = $("camera-weightless");
  const photoButton = $("camera-photo");
  const recordButton = $("camera-record");
  const stopButton = $("camera-stop");
  const status = $("camera-studio-status");
  const overlay = $("camera-orientation-overlay");
  const download = $("camera-recording-download");
  const canvas = $("camera-photo-canvas");
  const stage = video.closest(".camera-studio-stage");
  let stream = null;
  let facing = "environment";
  let recorder = null;
  let chunks = [];
  let motionEnabled = false;

  const say = (message) => { status.textContent = message; };
  const setActive = (active) => {
    startButton.disabled = active;
    switchButton.disabled = !active;
    fpsSelect.disabled = !active;
    motionButton.disabled = !active;
    weightlessButton.disabled = !active;
    photoButton.disabled = !active;
    recordButton.disabled = !active || !window.MediaRecorder;
    stopButton.disabled = !active;
  };
  const stopTracks = () => {
    if (stream) stream.getTracks().forEach((track) => track.stop());
    stream = null;
    video.srcObject = null;
  };
  const actualFps = () => {
    const track = stream && stream.getVideoTracks()[0];
    const value = track && track.getSettings ? track.getSettings().frameRate : null;
    return Number.isFinite(value) ? Math.round(value) : null;
  };
  const applyFrameRate = async () => {
    if (!stream) return;
    const track = stream.getVideoTracks()[0];
    const value = fpsSelect.value;
    if (value === "auto") {
      await track.applyConstraints({ frameRate: { ideal: 30 } }).catch(() => {});
    } else {
      const fps = Number(value);
      try {
        await track.applyConstraints({ frameRate: { ideal: fps, max: fps } });
      } catch (error) {
        say("Камера не приняла режим " + fps + " кадр/с. Оставлено фактическое значение устройства.");
      }
    }
    const actual = actualFps();
    if (actual) say("Камера работает. Фактическая частота: около " + actual + " кадров/с.");
  };
  const startCamera = async () => {
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      say("Этот браузер не предоставляет доступ к камере. Открой сайт по HTTPS в актуальном Chrome.");
      return;
    }
    stopTracks();
    try {
      const selectedFps = fpsSelect.value;
      const videoConstraints = { facingMode: { ideal: facing }, width: { ideal: 1280 }, height: { ideal: 720 } };
      if (selectedFps !== "auto") videoConstraints.frameRate = { ideal: Number(selectedFps), max: Number(selectedFps) };
      stream = await navigator.mediaDevices.getUserMedia({ video: videoConstraints, audio: false });
      video.srcObject = stream;
      await video.play();
      setActive(true);
      const caps = stream.getVideoTracks()[0].getCapabilities ? stream.getVideoTracks()[0].getCapabilities() : {};
      const range = caps.frameRate;
      const supported = [24, 30, 60].filter((fps) => !range || (fps >= range.min && fps <= range.max));
      Array.from(fpsSelect.options).forEach((option) => {
        if (option.value !== "auto") option.disabled = !supported.includes(Number(option.value));
      });
      const actual = actualFps();
      say("Камера включена без микрофона (" + (facing === "environment" ? "основная" : "фронтальная") + "). Фактически: " + (actual || "частота не сообщается") + " кадров/с. Доступные режимы: " + (supported.join(", ") || "автоматический") + ".");
    } catch (error) {
      stopTracks();
      setActive(false);
      const message = error && error.name === "NotAllowedError" ? "Нет разрешения на камеру или микрофон. Разреши доступ в настройках браузера."
        : error && error.name === "NotFoundError" ? "Камера не найдена."
        : "Не удалось запустить камеру: " + (error && error.message ? error.message : "ошибка устройства") + ".";
      say(message);
    }
  };

  startButton.addEventListener("click", startCamera);
  switchButton.addEventListener("click", async () => {
    if (recorder && recorder.state === "recording") recorder.stop();
    facing = facing === "environment" ? "user" : "environment";
    await startCamera();
  });
  fpsSelect.addEventListener("change", applyFrameRate);
  stopButton.addEventListener("click", () => {
    if (recorder && recorder.state === "recording") recorder.stop();
    stopTracks();
    stage.classList.remove("is-weightless");
    weightlessButton.setAttribute("aria-pressed", "false");
    setActive(false);
    say("Камера выключена. Индикатор камеры погаснет после остановки потока.");
  });

  photoButton.addEventListener("click", () => {
    if (!stream || !video.videoWidth) return;
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    const context = canvas.getContext("2d");
    context.drawImage(video, 0, 0, canvas.width, canvas.height);
    canvas.toBlob((blob) => {
      if (!blob) { say("Не удалось подготовить снимок."); return; }
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = "komarova-photo-" + new Date().toISOString().replace(/[:.]/g, "-") + ".jpg";
      link.click();
      window.setTimeout(() => URL.revokeObjectURL(url), 30000);
      say("Снимок подготовлен и скачан. Поток камеры продолжает работать.");
    }, "image/jpeg", 0.92);
  });

  recordButton.addEventListener("click", () => {
    if (!stream || !window.MediaRecorder) return;
    if (recorder && recorder.state === "recording") {
      recorder.stop();
      recordButton.textContent = "Начать запись";
      return;
    }
    const mime = ["video/webm;codecs=vp9,opus", "video/webm;codecs=vp8,opus", "video/webm"].find((type) => MediaRecorder.isTypeSupported(type));
    try {
      recorder = new MediaRecorder(stream, mime ? { mimeType: mime } : undefined);
      chunks = [];
      recorder.addEventListener("dataavailable", (event) => { if (event.data && event.data.size) chunks.push(event.data); });
      recorder.addEventListener("stop", () => {
        const blob = new Blob(chunks, { type: recorder.mimeType || "video/webm" });
        const url = URL.createObjectURL(blob);
        download.href = url;
        download.hidden = false;
        download.download = "komarova-video-" + new Date().toISOString().replace(/[:.]/g, "-") + ".webm";
        download.textContent = "Скачать видео (" + Math.round(blob.size / 1024 / 1024 * 10) / 10 + " МБ)";
        recordButton.textContent = "Начать запись";
        say("Запись завершена. Сохрани файл кнопкой «Скачать видео». Исходная запись не обрабатывалась.");
      });
      recorder.start(1000);
      recordButton.textContent = "Остановить запись";
      say("Идёт запись видео без звука. Частота съёмки зависит от камеры и браузера; итоговый файл можно скачать после остановки.");
    } catch (error) {
      say("Браузер не смог начать запись: " + error.message);
    }
  });

  weightlessButton.addEventListener("click", () => {
    const enabled = !stage.classList.contains("is-weightless");
    stage.classList.toggle("is-weightless", enabled);
    weightlessButton.setAttribute("aria-pressed", String(enabled));
    say(enabled ? "Эффект невесомости включён: лёгкое CSS-плавание предпросмотра. Это визуальный эффект интерфейса, не изменение записываемого видео." : "Эффект невесомости выключен.");
  });

  const handleOrientation = (event) => {
    if (!motionEnabled) return;
    const beta = Number.isFinite(event.beta) ? event.beta : 0;
    const gamma = Number.isFinite(event.gamma) ? event.gamma : 0;
    const alpha = Number.isFinite(event.alpha) ? event.alpha : 0;
    stage.style.setProperty("--camera-tilt", Math.max(-18, Math.min(18, beta / 5)) + "deg");
    stage.style.setProperty("--camera-pan", Math.max(-22, Math.min(22, gamma / 4)) + "deg");
    overlay.textContent = "Наклон: " + Math.round(beta) + "° · Поворот: " + Math.round(alpha) + "° · Боковой угол: " + Math.round(gamma) + "°";
  };
  motionButton.addEventListener("click", async () => {
    if (!("DeviceOrientationEvent" in window)) {
      say("Датчик ориентации недоступен в этом устройстве или браузере.");
      return;
    }
    try {
      if (typeof DeviceOrientationEvent.requestPermission === "function") {
        const permission = await DeviceOrientationEvent.requestPermission();
        if (permission !== "granted") throw new Error("Доступ к датчику не разрешён.");
      }
      motionEnabled = !motionEnabled;
      if (motionEnabled) {
        window.addEventListener("deviceorientation", handleOrientation, true);
        motionButton.textContent = "Отключить управление поворотом";
        say("Управление включено. Медленно поворачивай смартфон: наклон меняет виртуальный ракурс предпросмотра.");
      } else {
        window.removeEventListener("deviceorientation", handleOrientation, true);
        stage.style.setProperty("--camera-tilt", "0deg");
        stage.style.setProperty("--camera-pan", "0deg");
        overlay.textContent = "Наклон: 0° · Поворот: 0°";
        motionButton.textContent = "Включить управление поворотом";
        say("Управление поворотом отключено.");
      }
    } catch (error) {
      say(error.message || "Не удалось получить доступ к датчику движения.");
    }
  });
  window.addEventListener("pagehide", () => {
    if (recorder && recorder.state === "recording") recorder.stop();
    stopTracks();
  });
})();
