(() => {
  const input = document.getElementById("family-media-file");
  const preview = document.getElementById("studio-preview");
  const enhance = document.getElementById("enhance-photo");
  const download = document.getElementById("download-enhanced");
  const status = document.getElementById("studio-status");
  const level = document.getElementById("video-enhance-level");
  const levelValue = document.getElementById("video-enhance-value");
  if (!input || !preview || !enhance || !download || !status || !level) return;

  let sourceUrl = null;
  let currentType = null;
  let videoNode = null;

  function releasePreview() {
    if (sourceUrl) URL.revokeObjectURL(sourceUrl);
    sourceUrl = null;
    videoNode = null;
  }

  input.addEventListener("change", () => {
    const file = input.files && input.files[0];
    if (!file) return;
    if (!file.type.startsWith("image/") && !file.type.startsWith("video/")) {
      status.textContent = "Выберите изображение или видео.";
      return;
    }

    releasePreview();
    sourceUrl = URL.createObjectURL(file);
    currentType = file.type.startsWith("image/") ? "image" : "video";
    download.hidden = true;
    download.removeAttribute("href");
    enhance.disabled = currentType !== "image";

    if (currentType === "image") {
      preview.innerHTML = '<div class="studio-media-card"><span>ОРИГИНАЛ · БЕЗ ИЗМЕНЕНИЙ</span><img class="studio-image" id="studio-original" alt="Предварительный просмотр выбранной фотографии" decoding="async"></div><div class="studio-media-card studio-result-card"><span>СЕРВЕРНАЯ КОПИЯ</span><div class="studio-placeholder">Ожидает подключения защищённого AI-сервера</div></div>';
      const image = document.getElementById("studio-original");
      image.src = sourceUrl;
      status.textContent = "Файл остаётся на устройстве. Для обработки потребуется подключённый серверный GPU.";
    } else {
      preview.innerHTML = '<div class="studio-media-card studio-video-card"><span>ПРЕДПРОСМОТР · ИСХОДНИК НЕ ИЗМЕНЯЕТСЯ</span><video id="studio-video" controls playsinline preload="metadata"></video></div>';
      videoNode = document.getElementById("studio-video");
      videoNode.src = sourceUrl;
      status.textContent = "Видео доступно для просмотра. Коррекция и экспорт будут выполняться на сервере после подключения очереди задач.";
    }
  });

  function updateVideoControl() {
    levelValue.textContent = level.value + "%";
    if (videoNode) {
      status.textContent = "Уровень коррекции сохранён как настройка интерфейса. Локальная обработка видео отключена.";
    }
  }
  level.addEventListener("input", updateVideoControl);

  enhance.addEventListener("click", () => {
    if (currentType !== "image" || !sourceUrl) return;
    status.textContent = "Серверная обработка пока не подключена. Никакие тяжёлые вычисления на телефоне или компьютере не запускаются, оригинал не изменён.";
  });

  window.addEventListener("pagehide", releasePreview);
})();
