---
layout: default
title: AI Media Lab
permalink: /ai-media-lab/
description: Лаборатория просмотра и восстановления медиа KOMAROVA_CORE.
---

<section class="ai-media-lab" id="ai-media-enhancer" aria-labelledby="ai-media-title">
  <div class="ai-media-heading">
    <div>
      <p class="eyebrow">ВОССТАНОВЛЕНИЕ · СОХРАНЕНИЕ · ПОКОЛЕНИЯ</p>
      <h2 id="ai-media-title">AI MEDIA <em>ENHANCER</em></h2>
      <p class="ai-media-lead">Лаборатория восстановления KOMAROVA_CORE. Оригинал остаётся неизменным. Внутренний AI-движок KOMAROVA_CORE проверяет файл и создаёт отдельную улучшенную копию с восстановлением деталей и увеличением разрешения до 4×.</p>
    </div>
    <div class="ai-media-seal" aria-hidden="true"><span>KOMAROVA</span><strong>CORE</strong><small>MEDIA LAB</small></div>
  </div>

  <div class="ai-media-workspace" data-ai-media-lab>
    <div class="ai-media-workspace-heading">
      <div><span class="ai-media-kicker">РАБОЧАЯ ОБЛАСТЬ · AI SUPER-RESOLUTION</span><h3>Работа с вашим материалом</h3></div>
      <span class="ai-media-mode" data-ai-mode>ОЖИДАЕТ ФАЙЛ</span>
    </div>
    <div class="ai-media-engine-status" role="status" aria-live="polite"><strong>ТОЛЬКО ПО ЯВНОМУ СОГЛАСИЮ · СЕРВЕРНАЯ ОБРАБОТКА</strong><span>Выбор файла открывает только предпросмотр. Загрузка оригинала и AI-обработка начинаются исключительно после отдельного согласия и нажатия кнопки запуска. Оригинал остаётся неизменным, сервер создаёт отдельную производную копию.</span><small>Если приватный backend или серверный AI-worker недоступен, обработка не переключается на устройство.</small></div>

    <section class="ai-media-automatic-guide" aria-labelledby="ai-media-automatic-guide-title">
      <h3 id="ai-media-automatic-guide-title">АВТОМАТИЧЕСКОЕ AI-УЛУЧШЕНИЕ</h3>
      <p>Внутренний конвейер KOMAROVA_CORE выполняет обработку выбранного материала на сервере. Автоматизация означает последовательное выполнение этапов после явного согласия пользователя и отдельного нажатия кнопки запуска. Выбор файла, предпросмотр и изменение настроек сами по себе не отправляют данные и не запускают обработку.</p>
      <ol>
        <li><strong>Выберите фото или видео.</strong> Сайт показывает локальный предпросмотр и проверяет допустимый тип и размер файла. Оригинал пока остаётся на устройстве.</li>
        <li><strong>Подтвердите отправку.</strong> Отметьте согласие на передачу оригинала в приватный архив и нажмите «Сохранить оригинал и запустить серверную AI-обработку».</li>
        <li><strong>Проверьте оригинал.</strong> Сервер сохраняет неизменённый исходник, регистрирует его MATERIAL-ID и выполняет проверку ClamAV. При отсутствии антивируса или отрицательном результате конвейер останавливается.</li>
        <li><strong>Улучшите изображение.</strong> Для фотографий сервер запускает Real-ESRGAN NCNN Vulkan с масштабом до 4×, затем применяет коррекцию резкости, контраста, цвета и яркости согласно выбранной силе улучшения.</li>
        <li><strong>Улучшите видео.</strong> Видео обрабатывается покадрово через Real-ESRGAN; параметры монтажа позволяют задать обрезку и кадрирование. FFmpeg собирает новый MP4, а звук при включённой настройке проходит шумоподавление и нормализацию громкости.</li>
        <li><strong>Сохраните отдельный результат.</strong> Сервер проверяет созданную копию, регистрирует её отдельным MATERIAL-ID со ссылкой на оригинал и возвращает файл для просмотра и экспорта. Исходник не перезаписывается.</li>
      </ol>
      <p><strong>Если сервис недоступен:</strong> обработка завершается понятной ошибкой. Сайт не подменяет серверный ИИ фильтром браузера, не создаёт фиктивный результат и не сообщает об успехе без подтверждённого файла.</p>
    </section>
    <input class="ai-media-file-input" data-ai-file-input type="file" accept="image/*,video/*">
    <div class="ai-media-controls" aria-label="Этапы работы с материалом">
      <button class="ai-media-button ai-media-button-primary" type="button" data-ai-upload>
        <span class="ai-media-step">01 <span aria-hidden="true">/</span> PHOTO UPLOAD</span>
        <strong class="ai-media-action-title">Загрузить фотографию</strong>
        <small class="ai-media-action-note">Выберите фото только для предпросмотра · до 100 МБ</small>
      </button>
      <button class="ai-media-button" type="button" data-ai-upload-video>
        <span class="ai-media-step">01 <span aria-hidden="true">/</span> VIDEO UPLOAD</span>
        <strong class="ai-media-action-title">Загрузить видео</strong>
        <small class="ai-media-action-note">Видео появится в предпросмотре. Выбор не загружает файл на сервер · до 100 МБ</small>
      </button>
      <div class="ai-media-button ai-media-stage" data-ai-view role="status" aria-live="polite">
        <span class="ai-media-step">02 <span aria-hidden="true">/</span> VIEW</span>
        <strong class="ai-media-action-title">Предпросмотр без обработки</strong>
        <small class="ai-media-action-note">Выбор файла не запускает загрузку или AI</small>
      </div>
      <button class="ai-media-button" type="button" data-ai-export disabled>
        <span class="ai-media-step">03 <span aria-hidden="true">/</span> EXPORT</span>
        <strong class="ai-media-action-title">Скачать улучшенную копию</strong>
        <small class="ai-media-action-note">Сохранение результата на компьютер после обработки</small>
      </button>
    </div>
    <div class="ai-media-file-info" data-ai-file-info role="status" aria-live="polite">Файл ещё не выбран. Выберите фотографию или видео для локального просмотра.</div>
    <div class="ai-media-consent" aria-label="Согласие на серверную AI-обработку">
      <label><input type="checkbox" data-ai-consent> Я согласен отправить выбранный оригинал в приватный серверный архив для AI-обработки. Выбор файла сам по себе не даёт согласия.</label>
      <button type="button" class="ai-media-button ai-media-button-primary" data-ai-process disabled>Сохранить оригинал и запустить серверную AI-обработку</button>
      <small>Без отметки согласия и отдельного нажатия файл не загружается, а AI не запускается.</small>
    </div>
    <p class="ai-media-storage-note">Оригинал и обработанная копия должны храниться в приватном архиве с отдельными MATERIAL-ID. Локальная память браузера используется только для временного предпросмотра и не заменяет архив.</p>
    <div class="ai-media-adjustments" data-ai-adjustments aria-label="Настройки фотографии">
      <label class="ai-media-range-control" for="ai-quality-range"><span><strong>Сила улучшения</strong><output data-ai-quality-value>65%</output></span>
        <input id="ai-quality-range" data-ai-quality type="range" min="0" max="100" step="5" value="65">
        <small>Меняет параметры будущей копии. Изменение ползунка не запускает обработку автоматически: после согласия нужно отдельно нажать кнопку запуска.</small>
      </label>
      <button type="button" class="ai-media-button ai-video-editor-open" data-ai-open-video-editor disabled>Открыть отдельный редактор видео</button>
      <dialog class="ai-video-editor-dialog" data-ai-video-editor aria-labelledby="ai-video-editor-title"><div class="ai-media-video-settings" data-ai-video-settings aria-label="Монтаж видео" hidden>
        <strong id="ai-video-editor-title">МОНТАЖ ВИДЕО · ПРИМЕНЯЕТСЯ К ЭКСПОРТУ</strong>
        <div class="ai-media-video-grid">
          <label>Обрезать с, сек
            <input type="number" min="0" step="0.1" value="0" data-ai-trim-start>
          </label>
          <label>Обрезать до, сек
            <input type="number" min="0" step="0.1" placeholder="До конца видео" data-ai-trim-end>
          </label>
          <label>Кадрирование X, px
            <input type="number" min="0" step="2" data-ai-crop-x>
          </label>
          <label>Кадрирование Y, px
            <input type="number" min="0" step="2" data-ai-crop-y>
          </label>
          <label>Ширина кадра, px
            <input type="number" min="2" step="2" data-ai-crop-width>
          </label>
          <label>Высота кадра, px
            <input type="number" min="2" step="2" data-ai-crop-height>
          </label>
        </div>
        <label class="ai-media-audio-option"><input type="checkbox" data-ai-audio-enhance checked> Уменьшить шум и выровнять громкость звука при экспорте</label>
        <small>Обрезка и кадрирование применяются к новому MP4. При установленной модели RNNoise применяется нейросетевое шумоподавление; без неё используется фильтр FFmpeg afftdn. Это не восстановление утраченной речи.</small>
        <button type="button" class="ai-media-button" data-ai-reprocess disabled>Применить монтаж и запросить новую серверную копию</button>
        <button type="button" class="ai-media-button" data-ai-close-video-editor>Закрыть редактор</button>
      </div></dialog>
      <label class="ai-media-range-control" for="ai-zoom-range"><span><strong>Масштаб просмотра</strong><output data-ai-zoom-value>100%</output></span>
        <input id="ai-zoom-range" data-ai-zoom type="range" min="100" max="300" step="25" value="100">
        <small>Увеличивает обе фотографии для детального просмотра. Масштаб не меняет исходный файл и не влияет на экспорт.</small>
      </label>
    </div>
    <style>
      .ai-media-consent{display:grid;gap:10px;margin:14px 0;padding:16px;border:1px solid rgba(125,170,190,.28);border-radius:14px;background:rgba(12,28,43,.72);color:#eaf3f7}
      .ai-media-consent label{display:flex;align-items:flex-start;gap:10px;font-size:.88rem;line-height:1.5}
      .ai-media-consent input{margin-top:3px;accent-color:#76c7d5;flex:0 0 auto}
      .ai-media-consent small{color:#a9becb;font-size:.78rem;line-height:1.45}
      .ai-media-consent button:disabled{opacity:.55;cursor:not-allowed}
      .ai-media-adjustments{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:18px;margin:16px 0;padding:18px;border:1px solid rgba(125,170,190,.28);border-radius:14px;background:rgba(12,28,43,.72);color:#eaf3f7}
      .ai-media-range-control{display:grid;gap:9px;min-width:0}
      .ai-media-range-control>span{display:flex;justify-content:space-between;gap:10px;align-items:center}
      .ai-media-range-control output{color:#86c8d8;font-variant-numeric:tabular-nums}
      .ai-media-range-control input{width:100%;accent-color:#76c7d5;cursor:pointer}
      .ai-media-range-control small{color:#a9becb;font-size:.78rem;line-height:1.5}
      .ai-media-live-frame{overflow:auto}
      .ai-media-live-frame img[data-ai-original-preview],.ai-media-live-frame img[data-ai-result-preview]{display:block;max-width:none;height:auto;margin-inline:auto}
      .ai-media-login{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px;margin:14px 0;padding:16px;border:1px solid rgba(125,170,190,.28);border-radius:12px;background:rgba(12,28,43,.72);color:#eaf3f7}
      .ai-media-login[hidden],.ai-media-video-settings[hidden]{display:none}
      .ai-media-login label,.ai-media-video-grid label{display:grid;gap:6px;font-size:.82rem}
      .ai-media-login input,.ai-media-video-grid input{width:100%;min-width:0;padding:10px;border:1px solid rgba(125,170,190,.35);border-radius:8px;background:#0b1b2a;color:#eaf3f7}
      .ai-media-login button{min-height:40px}
      .ai-media-login p{grid-column:1/-1;margin:0;color:#a9becb;font-size:.8rem}
      .ai-media-video-settings{display:grid;gap:12px;margin:16px 0;padding:18px;border:1px solid rgba(125,170,190,.28);border-radius:14px;background:rgba(12,28,43,.72);color:#eaf3f7}
      .ai-media-video-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px}
      .ai-media-audio-option{display:flex;align-items:center;gap:10px;color:#c8dbe4}
      .ai-media-audio-option input{accent-color:#76c7d5}
      .ai-media-video-settings small{color:#a9becb;font-size:.78rem;line-height:1.5}
      @media(max-width:650px){.ai-media-adjustments,.ai-media-login{grid-template-columns:1fr}.ai-media-video-grid{grid-template-columns:repeat(2,minmax(0,1fr))}}
    </style>
    <div class="ai-media-live-preview" data-ai-preview hidden>
      <figure><figcaption>ИСХОДНЫЙ ФАЙЛ · ОРИГИНАЛ</figcaption><div class="ai-media-live-frame">
        <img data-ai-original-preview alt="Предпросмотр выбранного оригинала" hidden>
        <video data-ai-video-preview controls playsinline hidden></video>
        <span data-ai-original-empty>Оригинал появится после выбора файла</span>
      </div></figure>
      <figure><figcaption>РЕЗУЛЬТАТ · ОТДЕЛЬНАЯ КОПИЯ</figcaption><div class="ai-media-live-frame">
        <img data-ai-result-preview alt="Предпросмотр отдельной копии" hidden>
        <video data-ai-result-video controls playsinline hidden></video>
        <span data-ai-result-empty>Копия появится только после отдельного согласия и запуска серверной обработки.</span>
      </div>
      <small class="ai-media-copy-note">Результат создаётся как отдельный файл. Исходник не изменяется.</small>
      </figure>
    </div>
    <p class="ai-media-live-status" data-ai-status role="status" aria-live="polite">Выбор файла включает только предпросмотр. Серверная загрузка и AI начнутся после отдельного согласия и нажатия кнопки.</p>
    <div class="ai-media-atmosphere" data-media-atmosphere>
      <div class="ai-media-nature-scene" data-nature-scene="forest" aria-hidden="true">
        <span class="nature-sun"></span><span class="nature-mountains"></span><span class="nature-hills"></span>
        <span class="nature-water"></span><span class="nature-trees"></span><span class="nature-fireflies"></span>
      </div>
      <div class="ai-media-atmosphere-content">
        <div><span class="ai-media-kicker">ЖИВАЯ АТМОСФЕРА · ПРИРОДА И ЗВУК</span><h3>Пусть архив оживает</h3><p data-atmosphere-status>Выберите настроение или произнесите команду. Музыка создаётся на устройстве, без платных музыкальных сервисов.</p></div>
        <div class="ai-media-atmosphere-controls">
          <div class="nature-scenes" aria-label="Смена природной сцены">
            <button type="button" data-scene-choice="forest" aria-pressed="true">Лес</button>
            <button type="button" data-scene-choice="lake" aria-pressed="false">Озеро</button>
            <button type="button" data-scene-choice="mountain" aria-pressed="false">Горы</button>
            <button type="button" data-scene-choice="sunset" aria-pressed="false">Закат</button>
          </div>
          <div class="music-moods" aria-label="Музыкальное настроение">
            <button type="button" data-mood-choice="romance" aria-pressed="true">Романтика</button>
            <button type="button" data-mood-choice="calm" aria-pressed="false">Спокойствие</button>
            <button type="button" data-mood-choice="focus" aria-pressed="false">Фокус</button>
            <button type="button" data-mood-choice="nature" aria-pressed="false">Природная мелодия</button>
          </div>
          <div class="assistant-controls">
            <button type="button" data-scene-auto aria-pressed="true">Автосмена пейзажа: включена</button>
            <button type="button" data-desktop-mode>Полноэкранная заставка</button>
            <button type="button" class="ai-media-sound-toggle" data-sound-toggle>▶ Включить музыку</button>
            <button type="button" data-voice-assistant>🎙 Голосовой помощник</button>
          </div>
          <span class="ai-media-assistant-hint">Команды: «включи романтику», «покажи лес», «включи спокойствие», «выключи музыку»</span>
        </div>
      </div>
    </div>

      <div class="media-playback-grid" aria-label="Музыкальная коллекция и интернет-радио">
        <section class="media-player-panel" aria-labelledby="music-archive-title">
          <span class="ai-media-kicker">ЛОКАЛЬНАЯ МУЗЫКАЛЬНАЯ КОЛЛЕКЦИЯ · ДО ПОДКЛЮЧЕНИЯ АРХИВА</span>
          <h4 id="music-archive-title">MP3-плеер и список воспроизведения</h4>
          <label class="media-file-picker">Добавить аудиофайлы с устройства
            <input type="file" data-music-files accept="audio/*,.mp3,.m4a,.aac,.wav,.ogg,.flac" multiple>
          </label>
          <div class="media-player-controls">
            <button type="button" data-music-previous aria-label="Предыдущий трек">⏮</button>
            <button type="button" data-music-play>▶ Воспроизвести</button>
            <button type="button" data-music-next aria-label="Следующий трек">⏭</button>
          </div>
          <div class="media-player-timeline"><span data-music-current-time>0:00</span><input type="range" data-music-seek min="0" max="0" value="0" aria-label="Позиция воспроизведения"><span data-music-duration>0:00</span></div>
          <label class="media-volume-control">Громкость <input type="range" data-music-volume min="0" max="100" value="75"></label>
          <audio data-music-audio preload="metadata"></audio>
          <div class="media-music-playlist" data-music-playlist aria-live="polite"><p class="media-player-empty">Добавьте MP3-файлы с устройства.</p></div>
          <p class="media-player-status" data-music-status role="status" aria-live="polite">Плеер готов. Локальные файлы не загружаются на сервер и не попадают в семейный архив.</p>
        </section>
        <section class="media-player-panel media-radio-panel" aria-labelledby="radio-title">
          <span class="ai-media-kicker">ИНТЕРНЕТ · РАДИО</span>
          <h4 id="radio-title">Радиоэфир</h4>
          <label>Найти станцию
            <input type="search" data-radio-search placeholder="Например: jazz, classical, nature">
          </label>
          <button type="button" data-radio-find>Найти интернет-радио</button>
          <div class="media-radio-list" data-radio-list aria-live="polite"></div>
          <label>Или вставить прямую ссылку на аудиопоток
            <input type="url" data-radio-url placeholder="https://…">
          </label>
          <button type="button" data-radio-connect>Подключить поток</button>
          <audio data-radio-audio controls preload="none"></audio>
          <p class="media-player-status" data-radio-status role="status" aria-live="polite">Нажмите «Найти интернет-радио», чтобы открыть каталог Radio Browser. Доступность потоков зависит от станции и сети.</p>
        </section>
      </div>
    <div class="ai-media-internal-engine" role="status" aria-live="polite"><strong>ВНУТРЕННИЙ AI-КОНВЕЙЕР KOMAROVA_CORE</strong><span>Файлы будут автоматически обрабатываться внутренним AI-движком KOMAROVA_CORE. Внешние сайты, ручная повторная загрузка, адрес API, логин и пароль не нужны. Сейчас движок ещё не установлен на сервере.</span></div>
    <button class="ai-media-reset" type="button" data-ai-reset disabled>Очистить рабочую область</button>
  </div>

  <div class="ai-media-tools">
    <article><span>PHOTO ENHANCEMENT · NEURAL AI</span><h3>Фотографии</h3><p>Pillow подготавливает оригинал; Real-ESRGAN NCNN Vulkan восстанавливает детали и увеличивает разрешение до 4×; OpenCV и scikit-image уточняют контраст, шум и резкость. Pillow завершает коррекцию яркости и цвета. Требуются частный backend и веса модели; без них сайт не показывает фальшивый результат.</p></article>
    <article><span>VIDEO ENHANCEMENT · NEURAL AI</span><h3>Видео</h3><p>Real-ESRGAN обрабатывает кадры с увеличением до 2×. FFmpeg применяет обрезку, кадрирование, коррекцию изображения, шумоподавление и нормализацию звука, затем собирает отдельный MP4. Нейросетевое улучшение звука пока не подключено.</p></article>
    <article><span>ARCHIVE PROTECTION · ОБЯЗАТЕЛЬНО</span><h3>Защита архива</h3><p>Каждый оригинал и результат получают отдельный MATERIAL-ID. Производная запись хранит ссылку на исходный MATERIAL-ID, контрольные суммы и сведения о применённом конвейере.</p></article>
  </div>

  <div class="ai-media-principle"><strong>Оригинал сохраняем. Результат проверяем. Производные версии учитываем отдельно.</strong><span>ОРИГИНАЛ ЗАЩИЩЁН · КОПИЯ УЧИТЫВАЕТСЯ ОТДЕЛЬНО</span></div>
  <p class="ai-media-footnote">Оригинал никогда не изменяется. Результат проходит проверку, получает отдельный MATERIAL-ID и связь с оригиналом. Приватный backend и AI-worker пока не подключены к опубликованному сайту. До подключения серверная обработка и постоянное сохранение недоступны.</p>
</section>

<script defer src="{{ '/assets/js/ai-media-enhancer.js' | relative_url }}?v=20261126-video-dialog-1"></script>
<script defer src="{{ '/assets/js/media-atmosphere.js' | relative_url }}?v=20261126-atmosphere-controls-2"></script>
<script defer src="{{ '/assets/js/media-studio.js' | relative_url }}?v=20261126-media-studio-1"></script>
