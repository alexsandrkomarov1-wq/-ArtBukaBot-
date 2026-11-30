---
layout: default
title: Архив фото и видео
permalink: /media/
description: Закрытый семейный архив фотографий, видео, аудио и документов KOMAROVA_CORE
---
<section class="media-heading">
  <p class="eyebrow">KOMAROVA_CORE · ЕДИНЫЙ СЕМЕЙНЫЙ АРХИВ</p>
  <h1>Архив <em>памяти.</em></h1>
  <p class="media-lead">Единый семейный архив для фотографий, видео, аудио и документов. Материалы распределяются по семейным папкам и годам. Оригиналы должны храниться отдельно и никогда не перезаписываться.</p>
  <nav class="media-entry-actions" aria-label="Навигация по архиву">
    <a class="media-button" href="#archive-upload">Загрузить материалы</a>
    <a class="media-button" href="#archive-catalog">Каталог архива</a>
    <a class="media-button" href="#archive-storage">Места хранения</a>
    <a class="media-button" href="{{ '/generations/' | relative_url }}">Поколения</a>
    <a class="media-button" href="{{ '/events/' | relative_url }}">События</a>
    <a class="media-button" href="{{ '/family-board/' | relative_url }}">География</a>
  </nav>
</section>

<section class="cloud-archive" id="archive-storage" aria-labelledby="archive-storage-title">
  <div class="media-library-heading">
    <div><p class="eyebrow">ФИЗИЧЕСКОЕ ХРАНЕНИЕ</p><h2 id="archive-storage-title">Семейный архив</h2></div>
    <span id="cloud-connection-state" class="media-status">Supabase настроен · вход не проверен</span>
  </div>
  <p>Папки архива: <strong>Семья → Фамилия → Поколение → Участник → Год</strong>. Внутри года лежат фотографии, видео и документы. У каждого файла свой MATERIAL-ID. Оригиналы остаются неизменными.</p>
  <div class="storage-location-card">
    <strong>Состояние архива</strong>
    <span id="cloud-storage-location">Существующий проект KOMAROVA_CORE</span>
    <small id="supabase-project-state" role="status" aria-live="polite">Приватный бакет и каталог созданы. Для проверки реальной загрузки требуется вход владельца.</small>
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

<section class="media-workspace" id="local-media-workspace" aria-label="Локальный просмотр файлов">
  <div class="media-library-heading">
    <div><p class="eyebrow">БЕЗ ЗАГРУЗКИ В ОБЛАКО</p><h2>Быстрый просмотр с устройства</h2></div>
    <span class="media-status">Только текущий сеанс</span>
  </div>
  <div class="media-toolbar">
    <label class="media-open-button" for="media-file-input">＋ Открыть файлы на устройстве</label>
    <input id="media-file-input" class="media-file-input" type="file" accept="image/*,video/*,audio/*,.pdf,.txt,.rtf,.doc,.docx,.odt,.xls,.xlsx,.ods,.ppt,.pptx,.odp" multiple>
    <div class="media-toolbar-actions">
      <button type="button" id="media-slideshow" class="media-button" disabled>▶ Слайдшоу</button>
      <button type="button" id="media-fullscreen" class="media-button" disabled>⛶ На весь экран</button>
    </div>
  </div>
  <p id="media-status" class="media-status" role="status" aria-live="polite">Выберите файлы для локального просмотра. Этот режим не загружает их в архив.</p>
  <div class="media-viewer media-cinema-viewer" id="media-viewer">
    <div class="media-empty" id="media-empty">
      <span class="media-empty-symbol" aria-hidden="true">▧</span>
      <h2>Предпросмотр материалов</h2>
      <p>Фото, видео и аудио открываются в браузере. Документы можно открыть в отдельной вкладке, если формат поддерживается.</p>
    </div>
    <div class="media-stage media-cinema-stage" id="media-stage" hidden>
      <img id="media-image" alt="" hidden>
      <video id="media-video" controls playsinline preload="metadata" hidden></video>
      <audio id="media-audio" controls preload="metadata" hidden></audio>
      <div id="media-document" class="media-document-preview" hidden><p>Предпросмотр документа</p><a id="media-document-open" target="_blank" rel="noopener noreferrer">Открыть документ в новой вкладке</a></div>
      <div class="media-caption">
        <div><strong id="media-current-name"></strong><span id="media-current-meta"></span></div>
        <a id="media-download" class="media-download" href="#" download>Скачать файл</a>
      </div>
    </div>
    <section class="media-edit-tools" id="media-edit-tools" hidden aria-label="Лёгкий редактор фото и видео">
      <div class="media-edit-heading"><div><p class="eyebrow">ЛЁГКАЯ МЕДИА-МАСТЕРСКАЯ</p><h3>Редактирование копии</h3></div><span>Оригинал остаётся без изменений</span></div>
      <div id="media-photo-tools" class="media-edit-panel" hidden>
        <label>Яркость <output id="media-brightness-value">100%</output><input id="media-brightness" type="range" min="50" max="150" value="100"></label>
        <label>Контраст <output id="media-contrast-value">100%</output><input id="media-contrast" type="range" min="50" max="150" value="100"></label>
        <label>Насыщенность <output id="media-saturation-value">100%</output><input id="media-saturation" type="range" min="0" max="200" value="100"></label>
        <div class="media-edit-actions">
          <button type="button" class="media-button" id="media-rotate-left">↶ Повернуть</button>
          <button type="button" class="media-button" id="media-flip-horizontal">↔ Отразить</button>
          <button type="button" class="media-button" id="media-photo-reset">Сбросить</button>
          <button type="button" class="media-open-button" id="media-photo-export">Сохранить копию</button>
        </div>
        <p class="media-edit-note">Экспорт ограничивает длинную сторону копии 2048 пикселями, чтобы не перегружать память устройства.</p>
      </div>
      <div id="media-video-tools" class="media-edit-panel" hidden>
        <label>Яркость видео <output id="media-video-brightness-value">100%</output><input id="media-video-brightness" type="range" min="50" max="150" value="100"></label>
        <label>Контраст видео <output id="media-video-contrast-value">100%</output><input id="media-video-contrast" type="range" min="50" max="150" value="100"></label>
        <div class="media-edit-actions">
          <button type="button" class="media-button" id="media-video-mark-in">Отметить начало</button>
          <button type="button" class="media-button" id="media-video-mark-out">Отметить конец</button>
          <button type="button" class="media-button" id="media-video-play-range">▶ Просмотреть фрагмент</button>
          <button type="button" class="media-button" id="media-video-reset">Сбросить</button>
        </div>
        <p class="media-edit-note" id="media-video-range-status">Фрагмент: весь ролик. Просмотр фрагмента не перекодирует исходное видео.</p>
        <button type="button" class="media-button" id="media-video-save-recipe">Сохранить план монтажа</button>
        <p class="media-edit-note">Экспорт обрезанного видео потребует серверного FFmpeg-worker. Браузер не будет выполнять тяжёлое перекодирование на телефоне или слабом ПК.</p>
      </div>
    </section>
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

<section class="media-limitations">
  <h2>Правила хранения и защиты</h2>
  <ul>
    <li>Приватный бакет komarova_core_private и таблица archive_items созданы в существующем Supabase KOMAROVA_CORE. Реальная загрузка ещё не подтверждена: в Auth пока нет учётной записи владельца.</li>
    <li>Секретный service_role key никогда не добавляется в браузерный код и не показывается участникам.</li>
    <li>После настройки доступ к личным папкам будет ограничен учётной записью участника и политиками доступа.</li>
    <li>Оригинал загружается без преобразования. AI-результат в будущем будет отдельным объектом с новым MATERIAL-ID и ссылкой на оригинал.</li>
    <li>SHA-256 рассчитывается в браузере перед отправкой. Это контрольная сумма, а не антивирусная проверка.</li>
    <li>Автоматическое ClamAV-сканирование, AI-worker, совместные семейные права и полноценный резервный экспорт пока не подключены.</li>
    <li>На бесплатном тарифе Supabase ограничение одного файла — 50 MiB. Файлы больше этого размера интерфейс отклоняет до отправки.</li>
  </ul>
</section>
<script src="{{ '/assets/js/supabase-archive.js' | relative_url }}?v=20261128-private-archive-v2" defer></script>
<script src="{{ '/assets/js/media-library.js' | relative_url }}?v=20261126-archive-navigation-1" defer></script>
<script src="{{ '/assets/js/media-studio-light.js' | relative_url }}?v=20261130-media-studio-1" defer></script>
<script src="{{ '/assets/js/tour-audio-hub.js' | relative_url }}?v=20261130-tour-audio-1" defer></script>
