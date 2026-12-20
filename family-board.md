---
layout: default
title: Семейная интерактивная доска объявлений + карта семейных открытий
description: Демонстрационный интерфейс семейной доски и карты посещённых и желаемых мест KOMAROVA_CORE.
permalink: /family-board/
---
<section class="page-heading family-board-heading">
  <p class="eyebrow">KOMAROVA_CORE · СЕМЕЙНОЕ ПРОСТРАНСТВО</p>
  <h1>Семейная интерактивная доска объявлений <span>+</span> карта семейных открытий</h1>
  <p class="lead">Объявления, идеи совместных прогулок, места, где уже побывали разные участники семьи, и открытия, которые ещё впереди.</p>
</section>

<aside class="fb-ira-watermark" aria-hidden="true"><img src="{{ '/assets/images/ira-board-portrait.webp' | relative_url }}" alt="" width="220" height="220" loading="eager" decoding="async"></aside>

<section class="fb-demo-notice" aria-label="Статус демонстрационной версии">
  <strong>Демонстрационный режим</strong>
  <p>Здесь можно оставить семейное объявление или отметить памятное место. Пока записи видны только в этом браузере и не появляются у остальных членов семьи. Не добавляйте сюда пароли и другие секретные данные.</p>
</section>

<div class="fb-tabs" aria-label="Разделы семейного пространства">
  <a class="fb-tab fb-tab-link" href="{{ '/media/' | relative_url }}">Семейный альбом · фото и видео</a>
  <div class="fb-tab-controls" role="tablist" aria-label="Инструменты семейного пространства">
  <button class="fb-tab is-active" type="button" role="tab" aria-selected="true" aria-controls="fb-album-panel" data-fb-tab="album">Каталог источников</button>
  <button class="fb-tab" type="button" role="tab" aria-selected="false" aria-controls="fb-board-panel" data-fb-tab="board">Доска объявлений</button>
  <button class="fb-tab" type="button" role="tab" aria-selected="false" aria-controls="fb-map-panel" data-fb-tab="map">Карта семейных открытий</button>
  </div>
</div>

<section id="fb-album-panel" class="fb-panel fb-album-panel" data-fb-panel="album">
  <div class="fb-section-head"><div><p class="eyebrow">ЕДИНЫЙ СЕМЕЙНЫЙ АРХИВ</p><h2>Каталог источников</h2><p>Здесь настраиваются папки и облачные источники. Для просмотра фотографий, видео и редактирования откройте семейную медиастудию.</p><a class="fb-button fb-button-primary" href="{{ '/media-player/' | relative_url }}#local-media-workspace">Открыть семейную медиастудию · фото, видео и редактор</a></div><span class="fb-counter">6 тематик</span></div>
  <div class="fa-theme-grid" data-fa-theme-grid></div>
  <section class="fa-source-workspace" aria-label="Источники выбранной темы">
    <div class="fa-workspace-head"><div><p class="eyebrow" data-fa-theme-label>СЕМЕЙНЫЙ АЛЬБОМ</p><h3 data-fa-theme-title>Выберите тему</h3></div><div class="fa-source-switch" role="group" aria-label="Тип источников"><button type="button" class="is-active" data-fa-source="local" aria-pressed="true">Локальные диски и папки</button><button type="button" data-fa-source="cloud" aria-pressed="false">Облачные диски</button></div></div>
    <div class="fa-local-tools" data-fa-local-tools><label class="fa-path-label">Путь к папке на Windows / Android<input type="text" data-fa-path placeholder="Например: D:\Семья\Фото или /storage/emulated/0/Pictures"></label><button type="button" class="fb-button" data-fa-add-path>Добавить путь</button><button type="button" class="fb-button" data-fa-pick-folder>Выбрать папку на устройстве</button><input type="file" data-fa-folder-input webkitdirectory directory multiple hidden></div>
    <div class="fa-cloud-tools" data-fa-cloud-tools hidden><label>Облачный сервис<select data-fa-provider><option value="Яндекс Диск">Яндекс Диск</option><option value="Google Диск">Google Диск</option><option value="OneDrive">OneDrive</option><option value="Dropbox">Dropbox</option><option value="Другое облако">Другое облако</option></select></label><label>Подпись ссылки<input type="text" data-fa-cloud-label placeholder="Например: Семейные фото · 2026"></label><label>Ссылка на папку или файл<input type="url" data-fa-cloud-url placeholder="https://..."></label><button type="button" class="fb-button" data-fa-add-cloud>Добавить облачную ссылку</button><div class="fa-provider-shortcuts" aria-label="Облачные кабинеты"><span>Открыть кабинет:</span><a href="https://disk.yandex.ru/client/disk" target="_blank" rel="noopener noreferrer">Яндекс Диск ↗</a><a href="https://drive.google.com/drive/folders/1iXA0hE5-mVWSON2MQFCCqT2az0uIsHDO?usp=drive_link" target="_blank" rel="noopener noreferrer">Общая папка IRA KOMAROVA ↗</a><a href="https://onedrive.live.com/" target="_blank" rel="noopener noreferrer">OneDrive ↗</a><a href="https://www.dropbox.com/home" target="_blank" rel="noopener noreferrer">Dropbox ↗</a></div></div>
    <div class="fa-source-list" data-fa-source-list aria-live="polite"></div>
    <div class="fa-import-export"><div><strong>Импорт и экспорт выбранной темы</strong><p>Вставьте строки, JSON или CSV. Импорт применяется только к текущей теме и текущему типу источника.</p></div><textarea data-fa-transfer rows="5" placeholder="Вставьте JSON, CSV или список строк"></textarea><div class="fa-transfer-actions"><button type="button" class="fb-button" data-fa-import>Импортировать</button><button type="button" class="fb-button" data-fa-export-json>Экспорт JSON</button><button type="button" class="fb-button" data-fa-export-csv>Экспорт CSV</button></div><p class="fb-form-note" data-fa-status role="status">Данные каталога хранятся в этом браузере.</p></div>
  </section>
  <section class="fa-demo-materials" data-fa-demo hidden><h3>Открытые демонстрационные материалы</h3><p>У каждого материала указан первоисточник и автор. Это внешние открытые ссылки, не личные семейные файлы.</p><div class="fa-demo-grid" data-fa-demo-grid></div></section>
</section>
<section id="fb-board-panel" class="fb-panel" data-fb-panel="board" hidden>
  <div class="fb-section-head">
    <div><p class="eyebrow">СЕМЕЙНАЯ ЛЕНТА</p><h2>Что происходит в семье</h2><p>Предложения, вопросы, приглашения и заметки. Позже каждую запись можно будет связать с человеком, событием или местом, чтобы легко находить всё, что относится к одной истории.</p></div>
    <span class="fb-counter" data-fb-post-count>0 записей</span>
  </div>
  <form class="fb-compose" data-fb-compose>
    <label for="fb-post-title">Заголовок объявления</label>
    <input id="fb-post-title" name="title" maxlength="100" placeholder="Например: прогулка в воскресенье" required>
    <label for="fb-post-body">Текст</label>
    <textarea id="fb-post-body" name="body" rows="3" maxlength="1200" placeholder="Расскажите, что предлагаете или хотите обсудить…" required></textarea>
    <div class="fb-compose-footer">
      <label class="fb-select-label" for="fb-post-kind">Тип записи
        <select id="fb-post-kind" name="kind">
          <option value="Объявление">Объявление</option>
          <option value="Предложение">Предложение</option>
          <option value="Вопрос">Вопрос</option>
          <option value="Приглашение">Приглашение</option>
          <option value="Рекомендация">Рекомендация</option>
        </select>
      </label>
      <button class="fb-button fb-button-primary" type="submit">Опубликовать в демо</button>
    </div>
    <p class="fb-form-note">Автор в демонстрации обозначается как «Участник 1». Публикация доступна только в локальном демо.</p>
  </form>
  <div class="fb-feed-tools">
    <label for="fb-filter">Показать
      <select id="fb-filter" data-fb-filter>
        <option value="all">Все записи</option>
        <option value="Предложение">Предложения</option>
        <option value="Вопрос">Вопросы</option>
        <option value="Приглашение">Приглашения</option>
        <option value="Объявление">Объявления</option>
        <option value="Рекомендация">Рекомендации</option>
      </select>
    </label>
    <span data-fb-storage-state>Локальное сохранение включено</span>
  </div>
  <div class="fb-board-tools" role="group" aria-label="Управление доской">
    <span>Перемещение: тяните свободное место или карточку. Кнопки, комментарии и поля остаются обычными элементами управления. Масштаб: два пальца, колесо мыши или кнопки.</span>
    <div class="fb-board-zoom">
      <button class="fb-small-button" type="button" data-fb-zoom-out aria-label="Уменьшить масштаб">−</button>
      <button class="fb-small-button" type="button" data-fb-zoom-reset>Сбросить вид</button>
      <button class="fb-small-button" type="button" data-fb-zoom-in aria-label="Увеличить масштаб">+</button>
      <button class="fb-small-button" type="button" data-fb-layout-reset>Вернуть карточки</button>
    </div>
  </div>
  <div class="fb-board-viewport" data-fb-board-viewport aria-label="Рабочее поле доски объявлений">
    <div class="fb-board-world" data-fb-board-world>
      <div class="fb-feed" data-fb-feed aria-live="polite"></div>
    </div>
  </div>
</section>

<section id="fb-map-panel" class="fb-panel" data-fb-panel="map" hidden>
  <div class="fb-section-head">
    <div><p class="eyebrow">СЕМЕЙНАЯ ГЕОГРАФИЯ</p><h2>Где были и куда отправимся</h2><p>Отмечайте места, где побывали, и места, куда хочется отправиться. У каждого родственника будет своя история путешествий.</p></div>
    <span class="fb-counter">Семейные места</span>
  </div>
  <div class="fb-map-controls">
    <form class="fb-city-search" data-fb-city-search>
      <label for="fb-city">Город или район</label>
      <div class="fb-inline-controls"><input id="fb-city" name="city" value="Санкт-Петербург" placeholder="Введите город" required><button class="fb-button" type="submit">Найти город</button></div>
    </form>
    <label for="fb-person">Смотреть отметки участника
      <select id="fb-person" data-fb-person>
        <option value="PERSON-DEMO-01">Участник 1 · демонстрация</option>
        <option value="PERSON-DEMO-02">Участник 2 · демонстрация</option>
      </select>
    </label>
    <label for="fb-radius">Радиус поиска
      <select id="fb-radius" data-fb-radius>
        <option value="1500">1,5 км</option><option value="3000" selected>3 км</option><option value="5000">5 км</option><option value="10000">10 км</option>
      </select>
    </label>
  </div>
  <div class="fb-map-legend" aria-label="Обозначения карты">
    <span><i class="fb-dot fb-dot-visited"></i>Были</span>
    <span><i class="fb-dot fb-dot-wishlist"></i>Хотим посетить</span>
    <span><i class="fb-dot fb-dot-planned"></i>Предложено / запланировано</span>
    <span><i class="fb-dot fb-dot-new"></i>Ещё не отмечено</span>
  </div>
  <div class="fb-map-mode-switch" role="group" aria-label="Режим отображения карты">
    <button class="fb-map-mode is-active" type="button" data-fb-map-mode="2d" aria-pressed="true">2D · лёгкий режим</button>
    <button class="fb-map-mode" type="button" data-fb-map-mode="3d" aria-pressed="false">3D · по запросу</button>
    <span class="fb-map-mode-note">3D загружается только после нажатия; спутниковый слой выбирается в 2D-карте</span>
  </div>
  <div class="fb-map-layout">
    <div id="fb-map" class="fb-map" role="application" aria-label="Интерактивная 2D-карта семейных мест"></div>
    <div id="fb-map-3d" class="fb-map fb-map-3d" role="application" aria-label="Интерактивная 3D-карта семейных мест" hidden></div>
    <aside class="fb-place-side">
      <div class="fb-place-side-head"><div><span class="fb-kicker">МЕСТА В ОБЛАСТИ КАРТЫ</span><h3>Список открытий</h3></div><button type="button" class="fb-icon-button" data-fb-refresh aria-label="Найти места рядом" title="Найти места рядом">↻</button></div>
      <p class="fb-side-help" data-fb-map-status>Показаны демонстрационные места Санкт-Петербурга. Нажмите на маркер или выберите место из списка.</p>
      <div class="fb-place-list" data-fb-place-list></div>
    </aside>
  </div>
  <div class="fb-place-detail" data-fb-place-detail aria-live="polite">
    <p class="fb-kicker">КАРТОЧКА МЕСТА</p><h3>Выберите точку на карте</h3><p>Здесь появятся заметки, история посещений и действия для выбранного места.</p>
  </div>
  <p class="fb-map-footnote">Схема и поиск используют OpenStreetMap; спутниковый слой Esri включается отдельно. 3D загружается только по запросу. Демонстрационные отметки не подтверждают реальные посещения. Закрытые адреса и постоянная геолокация не используются.</p>
</section>

<section class="fb-next-steps">
  <div><p class="eyebrow">СЛЕДУЮЩИЙ ЭТАП</p><h2>Семейная история в одном месте</h2><p>Позже семейные заметки можно будет связывать с близкими, поездками и памятными датами, чтобы находить общие истории.</p></div>
</section>

<script src="{{ '/assets/js/assistant-floating-panel.js' | relative_url }}?v=20261220-ira-floating-1" defer></script>
<link rel="stylesheet" href="{{ '/assets/css/family-album-sources.css' | relative_url }}?v=20261217-free-audio-readers-1">
<link rel="stylesheet" href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css" integrity="sha256-p4NxAoJBhIIN+hmNHrzRCf9tD/miZyoHS5obTRR9BMY=" crossorigin="">
<script src="https://unpkg.com/leaflet@1.9.4/dist/leaflet.js" defer></script>
<script src="{{ '/assets/js/family-board-tabs.js' | relative_url }}?v=20261220-family-tabs-history-2" defer></script>
<script src="{{ '/assets/js/kc-workspace-interaction.js' | relative_url }}?v=20261220-workspace-gestures-1" defer></script>
<script src="{{ '/assets/js/family-board-map.js' | relative_url }}?v={{ site.time | date: '%Y%m%d%H%M' }}" defer></script>
<script src="{{ '/assets/data/family-album-sources.js' | relative_url }}?v=20261217-free-audio-readers-1" defer></script>
<script src="{{ '/assets/js/family-album-sources.js' | relative_url }}?v=20261217-free-audio-readers-1" defer></script>
