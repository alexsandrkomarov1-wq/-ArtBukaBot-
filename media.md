---
layout: default
title: Архив фото и видео
permalink: /media/
description: Закрытый семейный архив фотографий, видео, аудио и документов KOMAROVA_CORE
---
<link rel="stylesheet" href="{{ '/assets/css/kc-gallery-25d-ux.css' | relative_url }}?v=20261203-gallery-ux-1">
<link rel="stylesheet" href="{{ '/assets/css/family-cloud.css' | relative_url }}?v=20261208-family-cloud-1">

</section>
<section class="media-gallery archive-gallery" id="repository-photo-gallery" aria-labelledby="repository-photo-gallery-title" data-gallery-photos="{{ '/assets/media/photos/1.jpg' | relative_url }}|{{ '/assets/media/photos/2.jpg' | relative_url }}|{{ '/assets/media/photos/3.jpg' | relative_url }}|{{ '/assets/media/photos/4.jpg' | relative_url }}|{{ '/assets/media/photos/5.jpg' | relative_url }}|{{ '/assets/media/photos/6.jpg' | relative_url }}|{{ '/assets/media/photos/7.jpg' | relative_url }}|{{ '/assets/media/photos/8.jpg' | relative_url }}|{{ '/assets/media/photos/9.jpg' | relative_url }}|{{ '/assets/media/photos/10.jpg' | relative_url }}|{{ '/assets/media/photos/11.jpg' | relative_url }}|{{ '/assets/media/photos/12.jpg' | relative_url }}|{{ '/assets/media/photos/13.jpg' | relative_url }}|{{ '/assets/media/photos/15.jpg' | relative_url }}|{{ '/assets/media/photos/17.jpg' | relative_url }}|{{ '/assets/media/photos/18.jpg' | relative_url }}|{{ '/assets/media/photos/19.jpg' | relative_url }}|{{ '/assets/media/photos/20.jpg' | relative_url }}|{{ '/assets/media/photos/21.jpg' | relative_url }}|{{ '/assets/media/photos/22.jpg' | relative_url }}">
  <div class="archive-gallery-heading"><div><p class="eyebrow">СЕМЕЙНАЯ КОЛЛЕКЦИЯ</p><h2 id="repository-photo-gallery-title">Моменты нашей жизни</h2></div><span class="archive-gallery-count">20 фотографий</span></div>
  <div class="archive-gallery-stage">
    <figure class="archive-gallery-window archive-gallery-window--small"><img data-archive-frame="0" src="{{ '/assets/media/photos/1.jpg' | relative_url }}" alt="Семейный портрет" loading="eager" decoding="async"><figcaption>Семейный портрет</figcaption></figure>
    <figure class="archive-gallery-window archive-gallery-window--medium"><img data-archive-frame="1" src="{{ '/assets/media/photos/2.jpg' | relative_url }}" alt="Архитектура и города" loading="eager" decoding="async"><figcaption>Архитектура и города</figcaption></figure>
    <figure class="archive-gallery-window archive-gallery-window--book" aria-label="Большое окно галереи, перелистывание как страницы книги"><div class="archive-book-spread"><div class="archive-book-page archive-book-page--back"></div><img class="archive-book-page archive-book-page--front" data-archive-frame="2" src="{{ '/assets/media/photos/3.jpg' | relative_url }}" alt="Память поколений" loading="eager" decoding="async"></div><figcaption><span>Память поколений</span><small data-archive-book-caption>Страница 03 · семейная коллекция</small></figcaption></figure>
  </div>
  <div class="archive-gallery-arrows"><button type="button" data-archive-gallery-prev aria-label="Предыдущие фотографии">‹</button><span data-archive-gallery-status aria-live="polite">Листаем семейный альбом</span><button type="button" data-archive-gallery-next aria-label="Следующие фотографии">›</button></div>
  <svg class="archive-filter-defs" aria-hidden="true" focusable="false"><filter id="archive-photo-sharpen" x="-5%" y="-5%" width="110%" height="110%"><feConvolveMatrix order="3" kernelMatrix="0 -0.12 0 -0.12 1.48 -0.12 0 -0.12 0" edgeMode="duplicate"/><feComponentTransfer><feFuncR type="gamma" amplitude="1" exponent="0.96" offset="0"/><feFuncG type="gamma" amplitude="1" exponent="0.96" offset="0"/><feFuncB type="gamma" amplitude="1" exponent="0.96" offset="0"/></feComponentTransfer></filter></svg>
</section>
<div class="archive-player" role="region" aria-label="Компактный плеер семейного архива">
  <div class="archive-player-files"><span data-archive-files-slot></span><span data-archive-folder-slot></span></div>
  <div class="archive-player-gallery"><button type="button" data-archive-gallery-toggle aria-pressed="true">Ⅱ Пауза</button><button type="button" data-archive-gallery-prev aria-label="Предыдущий кадр">‹</button><button type="button" data-archive-gallery-next aria-label="Следующий кадр">›</button></div>
  <div class="archive-player-music"><label for="archive-music-file">♫ Музыка</label><input id="archive-music-file" type="file" accept="audio/*" hidden><audio data-archive-music controls preload="none"></audio></div>
  <button type="button" class="archive-player-view" data-archive-open-viewer>Просмотр файлов</button>
</div>
<nav class="archive-footer-links" aria-label="Быстрые ссылки"><a href="{{ '/' | relative_url }}">Главная</a><a href="{{ '/generations/' | relative_url }}">Поколения</a><a href="{{ '/travel/' | relative_url }}">Путешествия</a><a href="{{ '/' | relative_url }}#kc-books-home">Книги</a><a href="{{ '/family-board/' | relative_url }}">География</a></nav>
<section class="family-cloud" id="archive-storage" data-family-cloud data-api-url="https://artbukabot.alexsandr-komarov1.workers.dev" data-google-client-id="{{ site.family_cloud_google_client_id | default: '' }}" aria-labelledby="archive-storage-title">
  <p class="eyebrow">ЗАКРЫТОЕ СЕМЕЙНОЕ ОБЛАКО</p>
  <h2 id="archive-storage-title">Фото и видео семьи</h2>
  <p>Выберите несколько фотографий и видео или целую папку. Оригиналы загружаются в приватное облачное хранилище; доступ получают только семейные аккаунты из списка владельца. Google здесь используется только для входа, не для хранения файлов.</p>
  <div class="fc-auth-row"><div data-fc-signin aria-label="Войти через Google"></div><button type="button" data-fc-signout hidden>Выйти</button><button type="button" data-fc-refresh data-fc-private hidden>Обновить архив</button></div>
  <div data-fc-private hidden>
    <div class="fc-upload-form">
      <label>Фото и видео <input type="file" accept="image/*,video/*,audio/*" multiple webkitdirectory directory data-fc-file></label>
      <label>Название (необязательно) <input type="text" maxlength="180" placeholder="Название семейного момента" data-fc-title></label>
      <label>Раздел <select data-fc-category><option value="family-portrait">Семейные портреты</option><option value="architecture-cities">Архитектура и города</option><option value="generations-memory">Память поколений</option><option value="travel">Путешествия</option><option value="books-stories">Книги и истории</option><option value="festive-moments">Праздничные моменты</option></select></label>
      <label>Дата съёмки <input type="date" data-fc-date></label>
      <div class="fc-upload-row"><button type="button" data-fc-upload>Загрузить выбранные файлы</button><button type="button" data-fc-migrate-gallery>Перенести опубликованные семейные фото</button></div>
    </div>
    <h3>Семейная медиатека</h3>
    <div data-fc-items aria-live="polite"><p>Загружаем список материалов…</p></div>
    <div class="fc-preview" data-fc-preview hidden></div>
  </div>
  <p data-fc-status role="status" aria-live="polite">Проверяем подключение семейного облака…</p>
</section>
<section class="media-workspace" id="local-media-workspace" aria-label="Локальный просмотр файлов">
  <div class="media-library-heading">
    <div><p class="eyebrow">БЕЗ ЗАГРУЗКИ В ОБЛАКО</p><h2>Быстрый просмотр с устройства</h2></div>
    <span class="media-status">Просмотр на этом устройстве</span>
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
  <p id="media-status" class="media-status" role="status" aria-live="polite">Выберите файлы или папку на устройстве. Они откроются здесь и не будут отправлены в облако.</p>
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
    <span class="media-status">На этом устройстве</span>
  </div>
  <p>Подборки на этом устройстве. Выберите фото или видео, придумайте название альбома и сохраните его здесь. Подборка останется в этом браузере. Автоматической синхронизации локальных подборок с облачным архивом пока нет.</p>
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
  <p class="media-storage-explainer"><strong>Где хранятся подборки:</strong> только в этом браузере на данном устройстве. Они не появляются автоматически в галерее телефона или на других устройствах и не заменяют общий семейный облачный архив. Чтобы отправить снимок, нажмите «Поделиться» или скачайте файл.</p>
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
</section>
<details class="media-technical-details">
  <summary>Технические детали и установка</summary>
  <div class="media-technical-content">
    <section class="media-install-details" aria-label="Установка приложения">
      <h2>Установка на Android (Samsung)</h2>
      <button type="button" data-pwa-install>Установить приложение</button>
      <p data-pwa-status role="status" aria-live="polite">Проверяем доступность установки…</p>
      <div class="pwa-install-help" data-pwa-help hidden><strong>Как установить на Android и Windows</strong><ol><li>Откройте страницу в Chrome или Edge.</li><li>Откройте меню браузера и выберите «Установить приложение» или «Установить этот сайт как приложение».</li><li>Подтвердите установку. Если браузер не показывает команду, продолжайте пользоваться сайтом как обычной страницей.</li></ol></div>
      <ol>
        <li>Открой эту страницу именно в Chrome, не во встроенном окне мессенджера.</li>
        <li>Нажми меню Chrome ⋮ в правом верхнем углу.</li>
        <li>Выбери «Установить приложение» или «Добавить на главный экран».</li>
        <li>Подтверди добавление. Значок CORE MEDIA появится среди приложений или на главном экране.</li>
      </ol>
      <p>Если такого пункта нет, обнови страницу и проверь, что адрес начинается с HTTPS. Это веб-приложение PWA, не APK.</p>
    </section>
      <p class="tour-audio-privacy"><strong>Ограничение интеграции:</strong> обычную страницу экскурсии нельзя автоматически превратить в аудиопоток. Встроенный плеер принимает только прямые ссылки на аудиофайлы. Если сервис защищает контент или требует своё приложение, экскурсия откроется на сайте/в приложении провайдера. Автоматическое продолжение экскурсии по местоположению и загрузка маршрута для прогулки без интернета пока недоступны.</p>
    <section id="media-platform-status" class="media-platform-status" aria-labelledby="media-platform-status-title">
  <p class="eyebrow">ВОЗМОЖНОСТИ ПРИЛОЖЕНИЯ</p>
  <h2 id="media-platform-status-title">Состояние платформы</h2>
  <div class="media-platform-status-grid">
    <article><span class="media-state media-state-partial">ЧАСТИЧНО</span><h3>Веб-камера телефона</h3><p>Камера открывается средствами телефона и браузера. Работа зависит от разрешений устройства и требует проверки на самом телефоне.</p></article>
    <article><span class="media-state media-state-pending">НЕ ПОДКЛЮЧЕНО</span><h3>Нативный Android</h3><p>Съёмка прямо из отдельного приложения и автоматическая отправка снимков в семейный архив пока недоступны.</p></article>
    <article><span class="media-state media-state-pending">НЕ ПОДКЛЮЧЕНО</span><h3>Windows Sync</h3><p>Автоматическое обновление семейной медиатеки между компьютером и другими устройствами пока недоступно.</p></article>
    <article><span class="media-state media-state-pending">НЕ ПОДКЛЮЧЕНО</span><h3>Семейный доступ</h3><p>Общий семейный вход выполняется через Google; список разрешённых аккаунтов задаётся на сервере. Облачный архив станет доступен после настройки OAuth и публикации Worker.</p></article>
    <article><span class="media-state media-state-pending">НЕ ПОДКЛЮЧЕНО</span><h3>Полноценный экспорт видео</h3><p>Сохранение готового обработанного видео ещё не работает.</p></article>
    <article><span class="media-state media-state-pending">НЕ ПОДКЛЮЧЕНО</span><h3>Отдельный видеоредактор</h3><p>Монтаж видео с сохранением исходника и созданием отдельной готовой копии пока недоступен.</p></article>
    <article><span class="media-state media-state-pending">НЕ ПОДКЛЮЧЕНО</span><h3>AI-поиск фотографий</h3><p>Поиск снимков по описанию ещё не включён.</p></article>
    <article><span class="media-state media-state-pending">НЕ ПОДКЛЮЧЕНО</span><h3>AI-поиск видео</h3><p>Поиск сцен, таймкодов и речи в видеозаписях ещё не подключён.</p></article>
    <article><span class="media-state media-state-pending">НЕ ПОДКЛЮЧЕНО</span><h3>Google Assistant</h3><p>Управление архивом голосом через Google Assistant пока не подключено.</p></article>
  </div>
  <p class="media-platform-status-note">Статусы показывают фактическую готовность модулей. Неподключённые возможности не маскируются кнопками, которые ничего не делают.</p>
</section>
    <section class="media-limitations">
  <h2>Правила хранения и защиты</h2>
  <ul>
    <li>Семейные оригиналы должны храниться в закрытом Cloudflare R2. Загрузка доступна только после включения Worker, R2 bucket и семейной авторизации.</li>
    <li>Исходники на устройстве и в других хранилищах не удаляются, не перемещаются и не перезаписываются автоматически.</li>
    <li>Локальный просмотр файлов работает после выбора пользователем на устройстве. Сохранённые подборки остаются в этом браузере и не являются облачной резервной копией.</li>
    <li>Защита исходников: когда появится прямая загрузка и обработка, оригиналы будут храниться отдельно от уменьшенных копий для просмотра. Сейчас эта функция ещё не включена.</li>
    <li>Пароль Google сайт не запрашивает. Авторизация выполняется официальной кнопкой Google Identity, а сервер проверяет разрешённый семейный аккаунт.</li>
    <li>Камера запускается только после нажатия кнопки и доступна в пределах разрешений браузера и устройства.</li>
    <li>Загрузка в облако выполняется только после входа и явного нажатия кнопки. Автоматическая отправка файлов с устройства без согласия не производится.</li>
    <li>Платные ресурсы и внешние сервисы не активируются автоматически.</li>
  </ul>
</section>
  </div>
</details>
<script src="{{ '/assets/js/camera-studio.js' | relative_url }}?v=20261202-camera-studio-2" defer></script>
<script src="{{ '/assets/js/media-vault.js' | relative_url }}?v=20261201-media-vault-2" defer></script>
<script src="{{ '/assets/js/media-library.js' | relative_url }}?v=20261202-preview-playback-2" defer></script>
<script src="{{ '/assets/js/media-assistant.js' | relative_url }}?v=20261201-voice-commands-1" defer></script>
<script src="{{ '/assets/js/media-voice-input.js' | relative_url }}?v=20261201-voice-1" defer></script>
<script src="{{ '/assets/js/tour-audio-hub.js' | relative_url }}?v=20261130-tour-audio-1" defer></script>
<script src="{{ '/assets/js/kc-gallery-25d-ux.js' | relative_url }}?v=20261203-gallery-ux-1" defer></script>

<script src="{{ '/assets/js/family-cloud.js' | relative_url }}?v=20261208-family-cloud-1" defer></script>
