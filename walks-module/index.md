---
layout: default
title: Городской гид · Пешком
permalink: /walks-module/
description: Автономный семейный гид, ежедневник и локальный архив прогулок.
---
<link rel="stylesheet" href="{{ '/walks-module/ui/walks-module.css' | relative_url }}">
<link rel="stylesheet" href="{{ '/assets/css/family-cloud.css' | relative_url }}?v=20261212-family-cloud-1">
<main class="wm-shell" data-wm>
<header class="wm-hero"><a href="{{ '/walk/' | relative_url }}">← Классическая экскурсия</a><p class="wm-kicker">СЕМЕЙНЫЙ МАРШРУТ · ОФЛАЙН-ПЕРВЫЙ</p><h1>Городской гид <em>пешком</em></h1><p>Шесть остановок, короткие рассказы, семейный ежедневник и личный архив. Локальные функции работают без сети. Внешние подключения закрыты, пока владелец сам их не разрешит.</p><p class="wm-status" data-wm-status role="status">Запускаем локальный режим…</p></header>
<div class="wm-layout"><section class="wm-main">
<section class="wm-card" id="wm-stops"><h2>Шесть остановок Петербурга</h2><div class="wm-stops" data-wm-stops></div><div class="wm-player"><h3 data-wm-audio-title>Дворцовая площадь</h3><p data-wm-audio-text>Выберите остановку, чтобы прочитать рассказ или прослушать системную озвучку.</p><div class="wm-actions"><button type="button" data-wm-speak>▶ Слушать</button><button type="button" data-wm-pause>Пауза</button><button type="button" data-wm-stop>Остановить</button></div><p data-wm-audio-status role="status">Речь создаётся средствами браузера.</p></div></section>
<section class="wm-card" id="wm-map"><h2>Карта и маршрут</h2><p>Карта загружается только после нажатия. Выбранная остановка переносит центр отдельной карты маршрута. Спутниковые снимки Esri и схема OpenStreetMap переключаются независимо от облегчённой городской карты 2.5D. Нуль Кронштадтского футштока хранится отдельно как постоянный эталон высот, а не как начало маршрута.</p><label>Город карты <select data-wm-map-city><option>Пекин</option><option>Венеция</option><option>Москва</option><option selected>Санкт-Петербург</option><option>Владивосток</option><option>Тбилиси</option></select></label><label>Слой карты <select data-wm-map-layer><option value="osm">Схема (OpenStreetMap)</option><option value="esri">Спутник (Esri World Imagery)</option><option value="3d">Спутник · наклон 2.5D</option></select></label><label>Перспектива <select data-wm-map-view><option value="flat">Обычный вид</option><option value="tilt">Лёгкий наклон 2.5D</option></select></label><button type="button" data-wm-map>Показать карту 2.5D</button><a class="wm-map-external" href="{{ '/real-map/' | relative_url }}" target="_blank" rel="noopener">Открыть карту в отдельном окне ↗</a><button type="button" data-wm-gps-start>Начать GPS-экскурсию</button><button type="button" data-wm-gps-stop disabled>Остановить GPS</button><button type="button" data-wm-hermitage>Виртуальный тур Эрмитажа</button><div data-wm-hermitage-frame hidden><iframe title="Виртуальный тур Государственного Эрмитажа" loading="lazy" referrerpolicy="no-referrer" sandbox="allow-scripts allow-same-origin" data-wm-hermitage-iframe></iframe><p data-wm-hermitage-fallback hidden>Панорама не разрешает встроенный просмотр или не ответила. Продолжайте экскурсию по шести локальным остановкам.</p><button type="button" data-wm-hermitage-close>Вернуться к карте</button></div><div data-wm-map-frame hidden><iframe title="Карта маршрута" loading="lazy" referrerpolicy="no-referrer" sandbox="allow-scripts allow-same-origin" data-wm-map-iframe></iframe><button type="button" data-wm-map-close>Закрыть карту</button></div><button type="button" data-wm-wakelock>Не выключать экран</button><button type="button" data-wm-wake-release>Обычный режим экрана</button><p data-wm-map-status role="status">Внешняя карта выключена.</p></section>
<section class="wm-card" id="wm-family-tools" aria-labelledby="wm-family-tools-title">
<h2 id="wm-family-tools-title">Дополнительные инструменты семьи</h2>
<p>Общие инструменты для подготовки прогулок, ведения семейной карты и обработки материалов. Они открываются в Google под вашей учётной записью; права на просмотр и редактирование определяются настройками самих документов.</p>
<div class="wm-actions wm-stack">
<a href="https://docs.google.com/forms/d/e/1FAIpQLSewSnZ5taGfAUUjiielrv1pfNfwAipmoLGhkY76vJcfGc0kyw/viewform?usp=publish-editor" target="_blank" rel="noopener noreferrer">Google Forms · семейные записи и прогулки ↗</a>
<a href="https://www.google.com/maps/d/edit?mid=1uTWDJixU5Lk3oTQy3TtdYRXhnj8ybsc&usp=drive_link" target="_blank" rel="noopener noreferrer">Google My Maps · общая карта и маршруты ↗</a>
<a href="https://colab.research.google.com/drive/1Jld5wBYDt8vYo7qPBJd9ud75i__QvwYz" target="_blank" rel="noopener noreferrer">Google Colab · обработка данных и маршрутов ↗</a>
</div>
<p class="wm-note">Это прямые ссылки на документы общей папки IRA KOMAROVA. Сайт не копирует документы, не меняет их содержимое и не расширяет права Google-доступа. Colab запускается вручную и не работает как постоянный фоновый сервер.</p>
</section>
<section class="wm-card" id="wm-planner"><h2>Ежедневник и календарь</h2><label>Дата <input type="date" data-wm-date></label><label>План и напоминания <textarea rows="4" maxlength="3000" data-wm-plan></textarea></label><button type="button" data-wm-plan-save>Сохранить на устройстве</button><button type="button" data-wm-report>Экспорт отчёта</button><button type="button" data-wm-ics>Экспорт календаря .ics</button><button type="button" data-wm-json>Резервная копия .json</button><p data-wm-plan-status role="status">Записи локальные.</p></section>
<section class="family-cloud" data-family-cloud data-api-url="https://artbukabot.alexsandr-komarov1.workers.dev" aria-labelledby="walk-cloud-title">
  <p class="eyebrow">СЕМЕЙНЫЕ ПРОГУЛКИ · ОБЛАЧНАЯ СИНХРОНИЗАЦИЯ</p>
  <h2 id="walk-cloud-title">Прогулки и маршруты семьи</h2>
  <p>Сохраняйте маршруты, остановки, описания и даты в общем семейном облаке. Вход защищён Cloudflare Access с одноразовым кодом на разрешённую семейную почту. После входа маршруты доступны участникам семейного списка на телефоне и компьютере.</p>
  <div class="fc-auth-row"><a class="media-button" data-fc-signin hidden>Войти в семейное облако</a><button type="button" class="media-button" data-fc-signout hidden>Выйти</button></div>
  <div data-fc-private hidden>
    <div class="fc-upload-form">
      <label>Название прогулки <input type="text" maxlength="120" data-wc-title placeholder="Например, Прогулка по старому городу"></label>
      <label>Город <input type="text" maxlength="100" data-wc-city placeholder="Город"></label>
      <label>Дата <input type="date" data-wc-date></label>
      <label>Описание <textarea rows="3" maxlength="4000" data-wc-description placeholder="Что увидели и запомнили"></textarea></label>
      <label>Остановки маршрута, по одной на строку <textarea rows="4" data-wc-stops placeholder="Площадь&#10;Музей&#10;Набережная"></textarea></label>
      <label>Фото и видео этой прогулки <input type="file" accept="image/*,video/*" multiple data-wc-files></label>
      <div class="fc-upload-row"><button type="button" data-wc-save>Сохранить прогулку в облако</button><button type="button" data-wc-refresh>Обновить список</button></div>
    </div>
    <p data-wc-status role="status" aria-live="polite">Список семейных прогулок ещё не загружен.</p>
    <div data-wc-list aria-live="polite"></div>
  </div>
  <p data-fc-status role="status" aria-live="polite">Проверяем подключение семейного облака…</p>
</section>
<section class="wm-card" id="wm-media"><h2>Аудиоархив и записи прогулок</h2><p>Добавляй свои аудиозаписи, музыку, фотографии и видео. Всё остаётся на этом устройстве, а аудио можно слушать прямо здесь.</p><label>Фото, аудио и видео <input type="file" accept="image/*,audio/*,video/*" multiple data-wm-files></label><button type="button" data-wm-media-save>Сохранить локально</button><button type="button" data-wm-media-refresh>Обновить архив</button><p data-wm-meter>0 МБ из 1024 МБ</p><div data-wm-media-list></div><p data-wm-media-status role="status">Ничего не отправляется наружу.</p></section>
</section>
<aside class="wm-side">
<section class="wm-card" id="wm-privacy"><h2>Главный замок приватности</h2><p data-wm-lock-state>ЗАКРЫТ · внешняя передача запрещена</p><button type="button" data-wm-lock>Разрешить внешние переходы вручную</button><label>Защитная фраза устройства <input type="password" autocomplete="off" maxlength="80" data-wm-guard></label><button type="button" data-wm-guard-save>Сохранить локально</button><p data-wm-guard-status role="status">Не отправляется на сервер.</p><label>Широта дома <input type="number" step="0.000001" data-wm-home-lat></label><label>Долгота дома <input type="number" step="0.000001" data-wm-home-lon></label><label>Радиус слепой зоны, м <input type="number" min="150" max="2000" value="150" data-wm-home-radius></label><button type="button" data-wm-home-save>Сохранить слепую зону</button><p data-wm-home-status>Слепая зона не настроена. Координаты дома не угадываются.</p></section>
<section class="wm-card"><h2>Помощники и Гид</h2><div class="wm-actions wm-stack"><button data-wm-jump="stops">Городской гид · 6 остановок + Маленький принц</button><button data-wm-jump="planner">Бот-Журнал · ежедневник</button><button data-wm-jump="bots">Бот Артбука · истории и викторины</button><button data-wm-jump="library">Библиотека ботов · аудиокниги и видео</button><button data-wm-jump="local-ai">Локальный ИИ (ПК)</button></div></section>
<section class="wm-card" id="wm-bots"><h2>Семейные помощники</h2><label>Профиль <select data-wm-profile><option>Папа</option><option>Ира</option><option>Артём</option></select></label><label>Telegram ID <input inputmode="numeric" maxlength="24" data-wm-tg-id></label><button data-wm-profile-save>Сохранить профиль локально</button><p data-wm-profile-status role="status">Telegram ID не определяется автоматически на обычной странице.</p><h3>Бот-Журнал № 1</h3><label>Ссылка бота <input type="url" data-wm-bot-one placeholder="https://t.me/..."></label><button data-wm-open-bot="one">Открыть Бот-Журнал</button><h3>Артбука № 2</h3><label>Ссылка бота <input type="url" data-wm-bot-two placeholder="https://t.me/..."></label><button data-wm-open-bot="two">Открыть Артбуку</button><div id="wm-local-ai"><h3>Локальный ИИ (ПК)</h3><label>HTTPS-адрес шлюза на ПК <input type="url" placeholder="https://адрес-вашего-шлюза/health" data-wm-ai-endpoint></label><p data-wm-ai-status>Статус неизвестен · автономный режим</p><button data-wm-ai-check>Проверить ПК (тайм-аут 3 секунды)</button><button data-wm-offline-guide>Офлайн-гид</button></div></section>
<section class="wm-card" id="wm-library"><h2>Библиотека ботов</h2><form data-wm-library-form><label>Название <input required maxlength="80" data-wm-library-title></label><label>Категория <select data-wm-library-category><option>Аудиокниги</option><option>Видео и лекции</option><option>Истории и сказки</option><option>Семейные боты</option></select></label><label>Ссылка Telegram <input required type="url" data-wm-library-url placeholder="https://t.me/..."></label><button type="submit">Добавить на полку</button></form><div data-wm-library-list></div><p>Каталог хранит только ссылки и названия, не скачивает тяжёлые медиа.</p></section>
<section class="wm-card"><h2>Сообщества и облака</h2><p data-wm-external-status>Telegram, VK, Яндекс.Диск, Mail, Google, iCloud и почта выключены.</p></section>
</aside></div>
<footer class="wm-footer">Локальные данные принадлежат владельцу устройства. Очистка данных браузера может удалить записи. Делайте резервные копии вручную.</footer>
</main>
<script src="{{ '/walks-module/sync-bus.js' | relative_url }}" defer></script>
<script src="{{ '/walks-module/ui/ui.js' | relative_url }}" defer></script>
<script src="{{ '/walks-module/privacy/privacy.js' | relative_url }}" defer></script>
<script src="{{ '/walks-module/core/core.js' | relative_url }}" defer></script>
<script src="{{ '/walks-module/planner/planner.js' | relative_url }}" defer></script>
<script src="{{ '/walks-module/audio/audio.js' | relative_url }}" defer></script>
<script src="{{ '/walks-module/maps/maps.js' | relative_url }}" defer></script>
<script src="{{ '/walks-module/media/compressor.js' | relative_url }}" defer></script>
<script src="{{ '/walks-module/media/media.js' | relative_url }}" defer></script>
<script src="{{ '/walks-module/bots/bots.js' | relative_url }}" defer></script>
<script src="{{ '/walks-module/bots-library/library.js' | relative_url }}" defer></script>
<script src="{{ '/walks-module/social-feed/social.js' | relative_url }}" defer></script>
<script src="{{ '/walks-module/cloud-mail/cloud.js' | relative_url }}" defer></script>
<script src="{{ '/walks-module/app.js' | relative_url }}" defer></script>
<script src="{{ '/assets/js/family-cloud.js' | relative_url }}?v=20261212-family-cloud-1" defer></script>
