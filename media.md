---
layout: default
title: Архив фото и видео
permalink: /media/
description: Закрытый семейный архив фотографий, видео, аудио и документов KOMAROVA_CORE
---
<section class="media-heading">
  <p class="eyebrow">KOMAROVA_CORE · ЕДИНЫЙ СЕМЕЙНЫЙ АРХИВ</p>
  <h1>Архив <em>памяти.</em></h1>
  <p class="media-lead">Единая рабочая область для семейных фото, видео, аудио и документов. Сейчас доступен локальный просмотр файлов. Личный облачный каталог и загрузка станут доступны после проверки и настройки приватного Supabase Storage и таблицы archive_items; общий доступ четырёх участников и синхронизация с Windows-клиентом также требуют интеграции. Оригиналы не должны перезаписываться.</p>
  <div class="pwa-install-actions" aria-label="Установка KOMAROVA_CORE MEDIA">
    <button type="button" class="pwa-install-button" data-pwa-install>Установить KOMAROVA_CORE MEDIA</button>
    <p class="pwa-install-status" data-pwa-status role="status" aria-live="polite">Проверяем возможность установки в этом браузере…</p>
    <div class="pwa-install-help" data-pwa-help hidden>
      <strong>Установка на Android (Samsung)</strong>
      <ol>
        <li>Открой эту страницу именно в Chrome, не во встроенном окне мессенджера.</li>
        <li>Нажми меню Chrome ⋮ в правом верхнем углу.</li>
        <li>Выбери «Установить приложение» или «Добавить на главный экран».</li>
        <li>Подтверди добавление. Значок CORE MEDIA появится среди приложений или на главном экране.</li>
      </ol>
      <p>Если такого пункта нет, обнови страницу и проверь, что адрес начинается с HTTPS. Это веб-приложение PWA, не APK.</p>
    </div>
  </div>
  <nav class="media-entry-actions" aria-label="Навигация по архиву">
    <a class="media-button" href="#archive-upload">Загрузить материалы</a>
    <a class="media-button" href="{{ '/music/' | relative_url }}">Музыкальная комната</a>
    <a class="media-button" href="#archive-catalog">Каталог архива</a>
    <a class="media-button" href="#archive-storage">Места хранения</a>
    <a class="media-button" href="{{ '/generations/' | relative_url }}">Поколения</a>
    <a class="media-button" href="{{ '/events/' | relative_url }}">События</a>
    <a class="media-button" href="{{ '/family-board/' | relative_url }}">География</a>
  </nav>
</section>
<section class="media-overview-grid" aria-label="Быстрые действия архива">
  <a href="#archive-upload"><span>01 · ДОБАВИТЬ</span><strong>Снять или загрузить</strong><small>Камера телефона и выбор файлов</small></a>
  <a href="#archive-catalog"><span>02 · НАЙТИ</span><strong>Открыть каталог</strong><small>Материалы авторизованной учётной записи</small></a>
  <a href="#local-media-workspace"><span>03 · ПРОСМОТР</span><strong>Фото и видео</strong><small>Папки устройства, плеер и список файлов</small></a>
  <a href="#media-platform-status"><span>04 · СИСТЕМА</span><strong>Интеграции</strong><small>Состояние Android, Windows и AI</small></a>
</section>

<section class="cloud-archive" id="archive-storage" aria-labelledby="archive-storage-title">
  <div class="media-library-heading">
    <div><p class="eyebrow">ФИЗИЧЕСКОЕ ХРАНЕНИЕ</p><h2 id="archive-storage-title">Семейный архив</h2></div>
    <span id="cloud-connection-state" class="media-status">Supabase API · архив не подтверждён</span>
  </div>
  <p>Целевая структура: <strong>Семья → Поколение → Участник → Год → Фото / Видео / Документы</strong>. После настройки реестра веб-каталог должен фильтровать записи по текущему user_id; общая семейная папка ещё не включена. Для файлов предусмотрены отдельные MATERIAL-ID.</p>
  <div class="storage-location-card">
    <strong>Состояние архива</strong>
    <span id="cloud-storage-location">Сейчас: память браузера на этом устройстве (IndexedDB)</span>
    <small id="supabase-project-state" role="status" aria-live="polite">Выбранные файлы в просмотрщике остаются только в текущем сеансе. Сохранённые альбомы находятся в хранилище сайта внутри браузера этого устройства, а не в обычной папке Windows/Android и не в Google Drive. Облачный архив проверяется отдельно после входа.</small>
  </div>
</section>
<section class="cloud-archive" id="archive-upload" aria-labelledby="archive-upload-title">
  <div class="media-library-heading">
    <div><p class="eyebrow">ЗАКРЫТЫЙ ДОСТУП</p><h2 id="archive-upload-title">Папка участника</h2></div>
    <span class="media-status">Личный доступ участника</span>
  </div>
  <p class="participant-folder-note">Вход и пароль относятся только к личной папке участника. Здесь участник связывает свой архив с контактами и каналами общения; пароль не запрашивается на странице событий или в общей хронологии.</p>
  <div id="cloud-auth">
    <form id="cloud-login-form" class="cloud-auth-form">
      <label>Электронная почта
        <input id="cloud-username" name="email" type="email" autocomplete="username" required>
      </label>
      <label>Пароль
        <input id="cloud-password" name="password" type="password" autocomplete="off" required>
      </label>
      <button type="submit" class="media-open-button">Войти в семейный архив</button>
    </form>
  </div>
  <div id="cloud-private-panel" hidden>
    <div class="cloud-toolbar">
      <span id="cloud-user-label"></span>
      <button type="button" id="cloud-logout" class="media-button">Выйти</button>
    </div>
    <div class="media-library-heading">
      <div><p class="eyebrow">КАМЕРА ТЕЛЕФОНА</p><h3>Снять материал прямо сейчас</h3></div>
      <span class="media-status">Фото / видео</span>
    </div>
    <div class="media-toolbar-actions" aria-label="Съёмка с телефона">
      <button type="button" id="cloud-camera-photo" class="media-open-button">Сделать фото</button>
      <button type="button" id="cloud-camera-video" class="media-button">Записать видео</button>
    </div>
    <input id="cloud-camera-photo-input" type="file" accept="image/*" capture="environment" hidden>
    <input id="cloud-camera-video-input" type="file" accept="video/*" capture="environment" hidden>
    <p class="archive-entity-link-note">На Android откроется системный выбор камеры, если браузер и устройство поддерживают атрибут capture. Съёмка запускается только после нажатия кнопки. После съёмки проверьте название и отдельно подтвердите сохранение оригинала в архив.</p>
    <form id="cloud-upload-form" class="cloud-upload-form">
      <label>Фото, видео, аудио или документ
        <input id="cloud-upload-file" type="file" accept="image/*,video/*,audio/*,.pdf,.txt,.rtf,.doc,.docx,.odt,.xls,.xlsx,.ods,.ppt,.pptx,.odp" required>
      </label>
      <label>Название / подпись
        <input id="cloud-upload-title" maxlength="300" placeholder="Например, семейная встреча">
      </label>
      <label>Описание
        <textarea id="cloud-upload-description" rows="2" maxlength="2000" placeholder="Кто, что и при каких обстоятельствах изображено"></textarea>
      </label>
      <button type="button" class="media-button media-voice-button" data-voice-target="cloud-upload-description" data-voice-status="archive-voice-status">🎙 Надиктовать описание</button>
      <p id="archive-voice-status" class="media-status" role="status" aria-live="polite">Голосовой ввод работает в браузерах с поддержкой распознавания речи и после разрешения микрофона.</p>
      <label>Дата съёмки / создания
        <input id="cloud-captured-at" type="date">
      </label>
      <p class="archive-entity-link-note">Связи с участниками, событиями и местами будут выбираться из каталога. Идентификаторы создаёт система; вводить PERSON-ID, EVENT-ID или PLACE-ID вручную не требуется.</p>
      <small>Максимальный размер одного файла на бесплатном тарифе Supabase: 50 MiB.</small>
      <button id="cloud-upload-submit" type="submit" class="media-open-button">Сохранить оригинал в архив</button>
    </form>
    <p id="cloud-archive-status" class="media-status" role="status" aria-live="polite">После входа здесь появятся ваши архивные материалы.</p>
  </div>
</section>

<section class="cloud-archive" id="archive-catalog" aria-labelledby="archive-catalog-title">
  <div class="media-library-heading">
    <div><p class="eyebrow">ЕДИНЫЙ РЕЕСТР · MATERIAL-ID</p><h2 id="archive-catalog-title">Каталог архива</h2></div>
    <span class="media-status">Закрытый список</span>
  </div>
  <div class="media-filters cloud-archive-filters" role="group" aria-label="Фильтр архива">
    <button type="button" class="media-filter is-active" data-cloud-filter="all" aria-pressed="true">Все материалы</button>
    <button type="button" class="media-filter" data-cloud-filter="photo" aria-pressed="false">Фото</button>
    <button type="button" class="media-filter" data-cloud-filter="video" aria-pressed="false">Видео</button>
    <button type="button" class="media-filter" data-cloud-filter="audio" aria-pressed="false">Аудио</button>
    <button type="button" class="media-filter" data-cloud-filter="document" aria-pressed="false">Документы</button>
  </div>
  <div id="cloud-archive-list" class="media-list"><p class="media-list-empty">Войдите в свою папку участника, чтобы открыть личные материалы.</p></div>
  <div id="cloud-preview" class="cloud-preview" hidden>
    <div class="cloud-preview-head"><strong id="cloud-preview-name"></strong><button type="button" id="cloud-preview-close" class="media-button">Закрыть просмотр</button></div>
    <img id="cloud-preview-image" alt="" hidden>
    <video id="cloud-preview-video" controls playsinline hidden></video>
  </div>
</section>

<section class="cloud-archive camera-studio" id="mobile-camera-studio" aria-labelledby="camera-studio-title">
  <div class="media-library-heading"><div><p class="eyebrow">КАМЕРА · ДВИЖЕНИЕ · КАДР</p><h2 id="camera-studio-title">Мобильная камера и 360°-обзор</h2></div><span class="media-status">Экспериментальный режим</span></div>
  <p>Открой камеру, переключай фронтальную и основную камеры, выбирай доступную частоту кадров и записывай видео. Датчики телефона управляют виртуальным обзором.</p>
  <div class="camera-studio-stage"><video id="camera-studio-preview" autoplay muted playsinline aria-label="Предпросмотр камеры"></video><div class="camera-orientation-overlay" id="camera-orientation-overlay" aria-hidden="true">Наклон: 0° · Поворот: 0°</div></div>
  <div class="camera-studio-controls" role="group" aria-label="Управление камерой">
    <button type="button" class="media-open-button" id="camera-start">Включить камеру</button>
    <button type="button" class="media-button" id="camera-switch" disabled>Переключить камеру</button>
    <label class="camera-setting">Частота кадров<select id="camera-frame-rate" disabled><option value="auto">Автоматически</option><option value="24">24 кадра/с</option><option value="30">30 кадров/с</option><option value="60">60 кадров/с</option></select></label>
    <button type="button" class="media-button" id="camera-motion" disabled>Включить управление поворотом</button>
    <button type="button" class="media-button" id="camera-weightless" disabled aria-pressed="false">Эффект невесомости</button>
    <button type="button" class="media-button" id="camera-photo" disabled>Сделать фото</button>
    <button type="button" class="media-open-button" id="camera-record" disabled>Начать запись</button>
    <button type="button" class="media-button" id="camera-stop" disabled>Выключить камеру</button>
  </div>
  <p id="camera-studio-status" class="media-status" role="status" aria-live="polite">Камера выключена. Для запуска требуется разрешение браузера и HTTPS.</p>
  <p class="archive-entity-link-note">Частота кадров зависит от камеры и браузера. Фактическое значение показывается после запуска. Поворот телефона управляет виртуальным обзором, но не склеивает панораму 360° автоматически.</p>
  <a id="camera-recording-download" class="media-button" hidden download="komarova-camera-recording.webm">Скачать запись</a><canvas id="camera-photo-canvas" hidden></canvas>
</section>

<section class="media-workspace" id="local-media-workspace" aria-label="Локальный просмотр файлов">
  <div class="media-library-heading">
    <div><p class="eyebrow">БЕЗ ЗАГРУЗКИ В ОБЛАКО</p><h2>Быстрый просмотр с устройства</h2></div>
    <span class="media-status">Только текущий сеанс</span>
  </div>
  <div class="media-toolbar">
    <label class="media-open-button" for="media-file-input">＋ Выбрать файлы</label>
    <input id="media-file-input" class="media-file-input" type="file" accept="image/*,video/*,audio/*,.pdf,.txt,.rtf,.doc,.docx,.odt,.xls,.xlsx,.ods,.ppt,.pptx,.odp" multiple>
    <label class="media-button media-folder-picker" for="media-folder-input">▰ Открыть папку</label>
    <input id="media-folder-input" class="media-file-input" type="file" webkitdirectory directory multiple accept="image/*,video/*,audio/*,.pdf,.txt,.rtf,.doc,.docx,.odt,.xls,.xlsx,.ods,.ppt,.pptx,.odp">
    <div class="media-toolbar-actions">
      <button type="button" id="media-slideshow" class="media-button" disabled>▶ Слайдшоу</button>
      <button type="button" id="media-fullscreen" class="media-button" disabled>⛶ На весь экран</button>
    </div>
  </div>
  <nav id="media-folder-tree" class="media-folder-tree" aria-label="Папки выбранного устройства" hidden></nav>
  <div class="media-assistant-bar" aria-label="Поиск и голосовое управление медиаплеером">
    <label for="media-session-search">Поиск в выбранных фото, видео и папках</label>
    <div class="media-assistant-controls">
      <input id="media-session-search" type="search" placeholder="Например: семейный праздник, 2024, отпуск" autocomplete="off">
      <button type="button" id="media-assistant-voice" class="media-voice-button">🎙 Голосовая команда</button>
    </div>
    <p id="media-assistant-status" class="media-status" role="status" aria-live="polite">Голосовые команды управляют выбранными файлами: «найди отпуск», «покажи видео», «следующее», «пауза», «на весь экран». Для поиска сначала выбери файлы или папку.</p>
  </div>
  <p id="media-status" class="media-status" role="status" aria-live="polite">Выберите отдельные файлы или папку. Этот режим не загружает их в архив. Папки и файлы остаются только в текущем сеансе.</p>
  <div class="media-viewer media-cinema-viewer" id="media-viewer">
    <div class="media-empty" id="media-empty">
      <span class="media-empty-symbol" aria-hidden="true">▧</span>
      <h2>Предпросмотр материалов</h2>
      <p>Фото, видео и аудио открываются в браузере. Документы можно открыть в отдельной вкладке, если формат поддерживается.</p>
    </div>
    <div class="media-stage media-cinema-stage" id="media-stage" hidden>
      <img id="media-image" alt="" hidden>
      <video id="media-video" controls playsinline preload="metadata" hidden></video>
      <div id="media-video-speed-controls" class="media-video-speed-controls" role="group" aria-label="Скорость воспроизведения видео" hidden>
        <span>Скорость видео</span>
        <button type="button" class="media-button" data-video-speed="0.5" aria-pressed="false">0,5×</button>
        <button type="button" class="media-button" data-video-speed="0.75" aria-pressed="false">0,75×</button>
        <button type="button" class="media-button is-active" data-video-speed="1" aria-pressed="true">1×</button>
        <button type="button" class="media-button" data-video-speed="1.25" aria-pressed="false">1,25×</button>
        <button type="button" class="media-button" data-video-speed="1.5" aria-pressed="false">1,5×</button>
        <button type="button" class="media-button" data-video-speed="2" aria-pressed="false">2×</button>
      </div>
      <audio id="media-audio" controls preload="metadata" hidden></audio>
      <div id="media-document" class="media-document-preview" hidden><p>Предпросмотр документа</p><a id="media-document-open" target="_blank" rel="noopener noreferrer">Открыть документ в новой вкладке</a></div>
      <div class="media-caption">
        <div><strong id="media-current-name"></strong><span id="media-current-meta"></span></div>
        <a id="media-download" class="media-download" href="#" download>Скачать файл</a>
      </div>
      <div class="media-photo-actions" aria-label="Действия с выбранным материалом">
        <button type="button" id="media-share" class="media-photo-action" disabled>Поделиться</button>
        <button type="button" id="media-add-to-vault" class="media-photo-action" disabled>＋ В подборку</button>
      </div>
      <div id="media-filmstrip" class="media-filmstrip" aria-label="Миниатюры фотографий рядом с выбранной" hidden></div>
    </div>
    <div class="media-controls">
      <button type="button" id="media-prev" class="media-button" disabled>← Назад</button>
      <span id="media-counter">0 / 0</span>
      <button type="button" id="media-next" class="media-button" disabled>Далее →</button>
    </div>
  </div>
  <div class="media-library-heading">
    <div><p class="eyebrow">ТЕКУЩИЙ СЕАНС</p><h2>Выбранные файлы</h2></div>
    <div class="media-filters" role="group" aria-label="Фильтр локальных файлов">
      <button type="button" class="media-filter is-active" data-filter="all" aria-pressed="true">Все</button>
      <button type="button" class="media-filter" data-filter="image" aria-pressed="false">Фото</button>
      <button type="button" class="media-filter" data-filter="video" aria-pressed="false">Видео</button>
      <button type="button" class="media-filter" data-filter="audio" aria-pressed="false">Аудио</button>
      <button type="button" class="media-filter" data-filter="document" aria-pressed="false">Документы</button>
    </div>
  </div>
  <div id="media-list" class="media-list" aria-live="polite"><p class="media-list-empty">Здесь появятся выбранные файлы.</p></div>
</section>

<section class="media-local-vault" id="media-local-vault" aria-labelledby="media-vault-title">
  <div class="media-vault-heading">
    <div><p class="eyebrow">ЛИЧНАЯ БИБЛИОТЕКА · ЭТО УСТРОЙСТВО</p><h2 id="media-vault-title">Сохранённые альбомы</h2></div>
    <span class="media-status">Локально · IndexedDB</span>
  </div>
  <p>Выбери фото или видео в медиатеке выше, задай название альбома и сохрани копии в браузере. Это не облачная резервная копия и не синхронизация с другими устройствами.</p>
  <div class="media-vault-controls">
    <label>Название альбома
      <input id="media-vault-album" type="text" maxlength="100" placeholder="Например, Лето 2026">
    </label>
    <button id="media-vault-save" type="button" disabled>Сохранить выбранные файлы</button>
    <label>Поиск по альбомам и файлам
      <input id="media-vault-search" type="search" placeholder="Название или альбом">
    </label>
    <button type="button" class="media-button media-voice-button" data-voice-target="media-vault-search" data-voice-status="vault-voice-status">🎙 Голосовой поиск</button>
    <p id="vault-voice-status" class="media-status" role="status" aria-live="polite">Скажите название файла или альбома.</p>
  </div>
  <p class="media-storage-explainer"><strong>Где лежат файлы:</strong> «Сохранённые альбомы» находятся в IndexedDB браузера Chrome на этом телефоне/компьютере. Это отдельное хранилище сайта, не папка «Галерея», не Google Drive и не облачная копия. Чтобы передать фотографию в мессенджер, используйте «Поделиться» в просмотрщике или скачайте файл.</p>
  <p id="media-vault-status" class="media-vault-status" role="status" aria-live="polite">Сначала выбери файлы в блоке «Быстрый просмотр с устройства».</p>
  <div id="media-vault-list" class="media-list" aria-live="polite"><p class="media-list-empty">Локальная библиотека пока пуста.</p></div>
</section>

<section class="tour-audio-hub" id="tour-audio-guides" data-tour-audio-hub aria-labelledby="tour-audio-title">
  <p class="eyebrow">KOMAROVA_CORE · ПУТЕШЕСТВИЯ И ОТКРЫТИЯ</p>
  <h2 id="tour-audio-title">Аудиогиды и экскурсии</h2>
  <p class="tour-audio-intro">Открывайте города, природные маршруты, музеи и малоизвестные места с голосовыми рассказами местных гидов. Здесь собраны внешние каталоги экскурсий и отдельный лёгкий плеер для прямых HTTPS-ссылок на аудиофайлы.</p>
  <div class="tour-source-grid" aria-label="Внешние каталоги аудиоэкскурсий">
    <article class="tour-source-card">
      <h3>izi.TRAVEL</h3>
      <p>Аудиогиды по городам, музеям и достопримечательностям; есть GPS-точки, QR-коды и загрузка отдельных туров в приложении.</p>
      <span class="tour-source-meta">Приложение бесплатно; отдельные экскурсии могут быть платными.</span>
      <a href="https://izi.travel/en" target="_blank" rel="noopener noreferrer">Открыть izi.TRAVEL ↗</a>
    </article>
    <article class="tour-source-card">
      <h3>SmartGuide</h3>
      <p>Самостоятельные экскурсии по городам и туристическим местам, аудиоистории и веб-доступ к опубликованным гидам.</p>
      <span class="tour-source-meta">Доступность бесплатного и платного контента зависит от конкретного гида.</span>
      <a href="https://www.smartguide.app/" target="_blank" rel="noopener noreferrer">Открыть SmartGuide ↗</a>
    </article>
    <article class="tour-source-card">
      <h3>VoiceMap</h3>
      <p>Пешеходные, велосипедные, автомобильные и музейные маршруты с GPS-воспроизведением и офлайн-загрузкой в приложении.</p>
      <span class="tour-source-meta">Многие туры платные; веб-прослушивание доступно не для всех сценариев.</span>
      <a href="https://voicemap.me/" target="_blank" rel="noopener noreferrer">Открыть VoiceMap ↗</a>
    </article>
  </div>
  <div class="tour-audio-player">
    <div>
      <h3>Встроенный аудиоплеер</h3>
      <p>Добавьте прямую HTTPS-ссылку на MP3, M4A, OGG или другой формат, поддерживаемый браузером. Можно собрать временный список аудио для прогулки.</p>
    </div>
    <form class="tour-audio-form" data-tour-audio-form>
      <label>Название экскурсии или остановки
        <input type="text" maxlength="160" data-tour-audio-title placeholder="Например, история старого города">
      </label>
      <label>Прямая HTTPS-ссылка на аудио
        <input type="url" inputmode="url" required data-tour-audio-url placeholder="https://example.org/guide/stop-01.mp3">
      </label>
      <button type="submit">Добавить в список</button>
    </form>
    <audio class="tour-audio-element" data-tour-audio-element controls preload="none"></audio>
    <div class="media-library-heading">
      <h3>Список воспроизведения</h3>
      <button type="button" class="tour-audio-clear" data-tour-audio-clear>Очистить список</button>
    </div>
    <div class="media-list" data-tour-audio-queue aria-live="polite"></div>
    <p class="tour-audio-status" data-tour-audio-status role="status" aria-live="polite">Плеер готов. Воспроизведение запускается вручную.</p>
  </div>
  <p class="tour-audio-privacy">Конфиденциальность: плеер не запрашивает геолокацию, не отслеживает движение и не отправляет личные архивы сторонним сервисам. Список воспроизведения хранится только в памяти текущей страницы и очищается при её закрытии. Ссылки на каталоги открываются на сайтах их владельцев.</p>
  <p class="tour-audio-privacy"><strong>Ограничение интеграции:</strong> обычную страницу экскурсии нельзя автоматически превратить в аудиопоток. Встроенный плеер принимает только прямые ссылки на аудиофайлы. Если сервис защищает контент или требует своё приложение, экскурсия откроется на сайте/в приложении провайдера. Полная GPS-автоподача и офлайн-пакеты KOMAROVA_CORE потребуют отдельного маршрутизатора и серверного/мобильного модуля.</p>
</section>

<section id="media-platform-status" class="media-platform-status" aria-labelledby="media-platform-status-title">
  <p class="eyebrow">ИНТЕГРАЦИЯ · БЕЗ ДЕКОРАТИВНЫХ КНОПОК</p>
  <h2 id="media-platform-status-title">Состояние платформы</h2>
  <div class="media-platform-status-grid">
    <article><span class="media-state media-state-partial">ЧАСТИЧНО</span><h3>Веб-камера телефона</h3><p>Ветка мобильной интеграции добавляет системный camera picker. Проверка на физическом Android и HTTPS обязательна.</p></article>
    <article><span class="media-state media-state-pending">НЕ ПОДКЛЮЧЕНО</span><h3>Нативный Android</h3><p>Отдельное приложение CameraX с синхронизацией в фоне ещё не создано.</p></article>
    <article><span class="media-state media-state-pending">НЕ ПОДКЛЮЧЕНО</span><h3>Windows Sync</h3><p>Отдельный клиент Windows, выбор папок и возобновляемая двусторонняя синхронизация ещё не реализованы.</p></article>
    <article><span class="media-state media-state-pending">НЕ ПОДКЛЮЧЕНО</span><h3>Семейный доступ</h3><p>Нужны семейная группа, четыре участника и серверные проверки доступа. Сейчас каталог личный.</p></article>
    <article><span class="media-state media-state-pending">НЕ ПОДКЛЮЧЕНО</span><h3>Полноценный экспорт видео</h3><p>Серверная очередь FFmpeg/GPU, прогресс, отмена и повтор экспорта ещё не подключены.</p></article>
    <article><span class="media-state media-state-pending">НЕ ПОДКЛЮЧЕНО</span><h3>Отдельный видеоредактор</h3><p>Полноценная монтажная шкала и неразрушающий экспорт производной версии ещё не реализованы.</p></article>
    <article><span class="media-state media-state-pending">НЕ ПОДКЛЮЧЕНО</span><h3>AI-поиск фотографий</h3><p>Поиск изображений по естественному описанию и серверная индексация ещё не подключены.</p></article>
    <article><span class="media-state media-state-pending">НЕ ПОДКЛЮЧЕНО</span><h3>AI-поиск видео</h3><p>Поиск сцен, таймкодов и речи в видеозаписях ещё не подключён.</p></article>
    <article><span class="media-state media-state-pending">НЕ ПОДКЛЮЧЕНО</span><h3>Google Assistant</h3><p>App Actions для Android и голосовые сценарии «Окей, Google» ещё не реализованы.</p></article>
  </div>
  <p class="media-platform-status-note">Статусы показывают фактическую готовность модулей. Неподключённые возможности не маскируются кнопками, которые ничего не делают.</p>
</section>

<section class="media-limitations">
  <h2>Правила хранения и защиты</h2>
  <ul>
    <li>Код содержит интеграцию с приватным бакетом komarova_core_private и таблицей archive_items, однако текущее состояние внешнего Supabase-проекта не удалось независимо проверить. Загрузка разрешается только после успешной авторизации, проверки доступа к бакету и чтения каталога. Доступ разработчика к Supabase для read-only проверки сейчас не предоставлен.</li>
    <li>Секретный service_role key никогда не добавляется в браузерный код и не показывается участникам.</li>
    <li>После настройки доступ к личным папкам будет ограничен учётной записью участника и политиками доступа.</li>
    <li>Оригиналы загружаются и хранятся без обработки. Функции AI-улучшения фотографий и AI-обработки видео удалены.</li>
    <li>Добавлен запуск камеры телефона из закрытой формы архива через браузерный capture input. Это веб-съёмка через системный интерфейс камеры, а не установленное нативное Android-приложение; фактическая доступность зависит от браузера и устройства.</li>
    <li>Общий доступ четырёх членов семьи пока не подтверждён: текущий веб-каталог фильтрует записи по user_id и не реализует семейную membership/ACL.</li>
    <li>Полноценный видеомонтаж, серверный экспорт, AI-поиск фото и видео и Google Assistant App Actions остаются следующими интеграционными этапами. Требования описаны в docs/media-platform-integration-roadmap.md.</li>
    <li>Текущий Supabase-загрузчик рассчитывает SHA-256 в браузере и перечитывает загруженный объект. Это нужно заменить серверной потоковой проверкой до массового использования на слабых телефонах.</li>
    <li>Backend сохраняет проверку загружаемых файлов через ClamAV. AI-обработка фото и видео в системе отсутствует. Семейные права и Windows sync также ещё не подключены.</li>
    <li>На бесплатном тарифе Supabase ограничение одного файла — 50 MiB. Файлы больше этого размера интерфейс отклоняет до отправки.</li>
  </ul>
</section>
<script src="{{ '/assets/js/camera-studio.js' | relative_url }}?v=20261202-camera-studio-2" defer></script>
<script src="{{ '/assets/js/supabase-archive.js' | relative_url }}?v=20261128-private-archive-v2" defer></script>
<script src="{{ '/assets/js/media-vault.js' | relative_url }}?v=20261201-media-vault-2" defer></script>
<script src="{{ '/assets/js/media-library.js' | relative_url }}?v=20261202-playback-speed-1" defer></script>
<script src="{{ '/assets/js/media-assistant.js' | relative_url }}?v=20261201-voice-commands-1" defer></script>
<script src="{{ '/assets/js/media-voice-input.js' | relative_url }}?v=20261201-voice-1" defer></script>
<script src="{{ '/assets/js/tour-audio-hub.js' | relative_url }}?v=20261130-tour-audio-1" defer></script>
