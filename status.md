---
layout: default
title: Состояние проекта
permalink: /status/
description: Проверяемое состояние модулей KOMAROVA_CORE
---
<div class="page-heading">
<p class<article class="status-card">
  <div class="status-card-heading"><span class="status-pill status-yellow">КОД В РАЗРАБОТКЕ · НЕ PRODUCTION</span><span class="status-index">14</span></div>
  <h2>Семейное облако · фото, видео и прогулки</h2>
  <p>В отдельной ветке добавлены постоянно доступный HTTPS API Worker, приватный Cloudflare R2 bucket, потоковая загрузка оригиналов, семейный вход через Google, общий список материалов и облачная синхронизация прогулок с фото и видео.</p>
  <p class="status-evidence">Реальный сервис ещё не подтверждён: R2 bucket и Worker deployment не проверены, Google OAuth Client ID и список четырёх семейных адресов не настроены, тестовые загрузка и чтение не выполнены. Не загружайте семейные оригиналы до сквозной проверки.</p>
  <p class="status-links"><a href="https://github.com/alexsandrkomarov1-wq/-ArtBukaBot-/tree/feat/family-cloud-storage-walks">Ветка реализации</a> · <a href="https://github.com/alexsandrkomarov1-wq/-ArtBukaBot-/blob/feat/family-cloud-storage-walks/docs/serverless-bridge-architecture.md">Архитектура и критерии запуска</a></p>
</article>


<article class="status-card">
  <div class="status-card-heading"><span class="status-pill status-green">ОПУБЛИКОВАНО · CI ПРОЙДЕН</span><span class="status-index">15</span></div>
  <h2>Мобильная графика · 2.5D и 3D</h2>
  <p>Главная страница использует лёгкий CSS 2.5D-параллакс для фона, приветствия и четырёх фоторамок. В разделе «Путешествия и города» добавлен отдельный 3D-глобус с маршрутами: WebGL загружается только после нажатия. В обсерватории добавлен включаемый по запросу объёмный режим звёздного неба и планет. Карта Санкт-Петербурга сохраняет Three.js и Canvas fallback.</p>
  <p>Для слабых устройств учитываются доступная память, число процессорных потоков и режим экономии трафика; уменьшается плотность рендера и число объектов. Анимация приостанавливается при скрытой вкладке. Обычные текст, меню и кнопки не зависят от WebGL.</p>
  <p class="status-evidence">GitHub Pages build и deploy завершились успешно; backend tests и agent self-test также прошли. Проверены сборка Jekyll, мобильный 2.5D/3D-контракт, синтаксис сцен, локальные ссылки и медиатека. Реальная плавность на Samsung M55 и iPhone Safari остаётся непроверенной до испытания на физических устройствах. Внешняя библиотека Three.js и карты требуют интернет-доступа; офлайн остаётся облегчённый режим.</p>
  <p class="status-links"><a href="{{ '/travel/' | relative_url }}">Путешествия и 3D-глобус ↗</a> · <a href="{{ '/observatory/' | relative_url }}">Космическая обсерватория ↗</a> · <a href="{{ '/world-3d/' | relative_url }}">Архитектура Петербурга ↗</a> · <a href="https://github.com/alexsandrkomarov1-wq/-ArtBukaBot-/blob/core-backend-foundation/docs/mobile-3d-experience.md">Правила мобильной графики</a> · <a href="https://github.com/alexsandrkomarov1-wq/-ArtBukaBot-/actions/runs/46823771593">Публикация GitHub Pages · success</a></p>
</article>


<article class="status-card">
  <div class="status-card-heading"><span class="status-pill status-yellow">ЖЁЛТЫЙ · ИСХОДНИК ГОТОВИТСЯ К ПОДКЛЮЧЕНИЮ</span><span class="status-index">16</span></div>
  <h2>Облачный посредник · ИИ и Google Диск</h2>
  <p>Добавлен stateless Cloudflare Worker: проверка Google-аккаунта, текстовые запросы к Cloudflare Workers AI, список файлов, создание папок и загрузка небольших файлов в Google Drive. Модель вызывается через закрытый AI binding Cloudflare; отдельный ключ ИИ не нужен.</p>
  <p class="status-evidence">Пока не развёрнут: отсутствуют Cloudflare secrets, Google OAuth Client ID и список разрешённых семейных аккаунтов. Бесплатная квота Workers AI ещё не проверена на реальном аккаунте. Интерфейс сайта ещё не подключён. Удаление и перезапись файлов запрещены; крупные видео пока не поддерживаются.</p>
  <p class="status-links"><a href="https://github.com/alexsandrkomarov1-wq/-ArtBukaBot-/blob/core-backend-foundation/docs/serverless-bridge-architecture.md">Архитектура и порядок запуска</a> · <a href="https://github.com/alexsandrkomarov1-wq/-ArtBukaBot-/tree/core-backend-foundation/cloudflare/worker">Исходник Worker</a> · <a href="https://github.com/alexsandrkomarov1-wq/-ArtBukaBot-/actions">Проверки и публикации</a></p>
</article>
