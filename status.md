---
layout: default
title: Состояние KOMAROVA_CORE
permalink: /status/
description: Проверяемое состояние ядра, публикации, узлов, хранилища и аналитики KOMAROVA_CORE.
---
<section class="page-heading">
<p class="eyebrow">КОНТРОЛЬ ЯДРА · СНИМОК 12.12.2026 UTC</p>
<h1>Состояние <span>системы.</span></h1>
<p class="lead">Единая панель фактов. Сборка, публикация, доступность сети, подключение узлов и семейное хранилище учитываются отдельно.</p>
<p><strong>Основная ветка:</strong> <code>main</code> · <strong>обновление статуса:</strong> <code>12.12.2026</code></p>
</section>
<section class="status-list" aria-label="Состояние системы">
<article class="status-card">
<div class="status-card-heading"><span class="status-pill status-yellow">BUILD FIX COMMITTED · RETEST PENDING</span><span class="status-index">01</span></div>
<h2>Сборка и публикация сайта</h2>
<p>В Cloudflare Workers Builds 11.12.2026 сборка остановилась до запуска Jekyll: команда <code>bundle exec jekyll build</code> не нашла gem <code>github-pages</code>. Это отсутствие установленной Ruby-зависимости, а не ошибка шаблонов сайта или Google OAuth. Исправление в <code>main</code>: единый <code>scripts/build-site.sh</code> выполняет <code>bundle install</code>, затем Jekyll build и проверяет результат; Ruby закреплён на <code>3.4.11</code>. GitHub Actions Worker deploy и Netlify используют тот же скрипт.</p>
<p class="status-evidence">В существующей конфигурации Cloudflare Workers Builds нужно сохранить root directory <code>cloudflare/worker</code> и заменить build command на <code>bash build-site.sh</code>. Wrapper вызывает общий корневой скрипт установки зависимостей и сборки; Wrangler берёт статические файлы из <code>_site</code> по существующему ASSETS binding. Пока команда в Dashboard не изменена и новый build не завершился успешно, публикация этим pipeline не подтверждена. Google 2FA/PIN — отдельный этап авторизации Drive и не причина этой ошибки.</p>
</article>
<article class="status-card">
<div class="status-card-heading"><span class="status-pill status-green">ТЕСТЫ УСПЕШНЫ</span><span class="status-index">02</span></div>
<h2>Backend и проверки кода</h2>
<p>Для commit <code>791f38c</code> завершились backend tests на Python 3.11 и 3.12. PowerShell 7.7.0 self-test завершился успешно.</p>
<p class="status-links"><a href="https://github.com/alexsandrkomarov1-wq/-ArtBukaBot-/actions/runs/48755915012">Backend tests · success</a> · <a href="https://github.com/alexsandrkomarov1-wq/-ArtBukaBot-/actions/runs/48755915011">PowerShell self-test · success</a></p>
<p class="status-evidence">CI не означает, что backend развернут в постоянной среде или что реальная семейная загрузка прошла сквозной тест.</p>
</article>
<article class="status-card">
<div class="status-card-heading"><span class="status-pill status-yellow">НЕ ПРОВЕРЕНО СНАРУЖИ</span><span class="status-index">03</span></div>
<h2>Публичная ссылка</h2>
<p>GitHub Pages deployment завершился успешно. Проверка опубликованной страницы из реальных сетей России, Китая и Нидерландов ещё не выполнена.</p>
<p class="status-evidence">Статус: deployment подтверждён GitHub Actions; доступность live URL и корректность всех страниц требуют отдельной сетевой проверки.</p>
</article>
<article class="status-card">
<div class="status-card-heading"><span class="status-pill status-yellow">WORKER READY · UPLOAD NOT VERIFIED</span><span class="status-index">04</span></div>
<h2>Cloudflare Worker и API</h2>
<p>Production Worker <code>artbukabot</code> доступен на <code>artbukabot.alexsandr-komarov1.workers.dev</code>. По снимку Cloudflare Dashboard от 12.12.2026 последняя показанная версия <code>c475dead</code> имеет статус Ready и опубликована вручную через Wrangler 11.12.2026 10:22:42 UTC. Подключён <code>ASSETS</code>; custom domains и routes не настроены. За последние 24 часа: 20 invocations, CPU time 1 ms, Errors 0. Workers Logs и Traces выключены.</p>
<p>Исходник Worker содержит <code>/health</code>, Google Drive resumable routes, Telegram routes и перенесённые из закрытого PR #129 маршруты приватного R2-архива и семейных прогулок. Google Drive передаёт фрагменты до 8 MiB после Google ID token и отдельного Drive access token. R2 API проверяет Cloudflare Access JWT и семейный allowlist, но binding и Access application пока не настроены, поэтому архивные операции остаются закрыты. GitHub Build rows для peer-network commits на панели показаны как failed/skipped; их нельзя считать успешным deploy.</p>
<p class="status-evidence">Ready подтверждает публикацию версии Worker, но не совпадение её исходников с текущим <code>main</code> и не сквозную загрузку файла. Errors 0 не исключает HTTP 401/400/404. Снимок Dashboard не подтверждает R2, KV, D1, Durable Objects или Queues. Детали: <a href="https://github.com/alexsandrkomarov1-wq/-ArtBukaBot-/blob/main/docs/private-archive-upload-dependencies.md">актуальная схема зависимостей загрузки</a>.</p>
</article>
<article class="status-card">
<div class="status-card-heading"><span class="status-pill status-red">НЕ РАЗВЁРНУТЫ</span><span class="status-index">05</span></div>
<h2>Открытая распределённая сеть участников</h2>
<p>Модель исправлена: основа — добровольные peer-узлы людей и принадлежащих им устройств, а не покупка/перепродажа чужой серверной инфраструктуры. Cloudflare Worker и GitHub Pages остаются заменяемыми внешними ресурсами для API/публикации, не корнем доверия. В реестре пока 0 зарегистрированных family/community/storage/relay peers; подписанных heartbeat и работающего overlay нет.</p>
<p class="status-evidence">KRONSTADT-ROOT — постоянная логическая точка отсчёта, не сервер и не хранилище. POINT_UID — идентичность логической точки; NODE_UID — криптографическая идентичность участника, не IP-адрес.</p>
</article>
<article class="status-card">
<div class="status-card-heading"><span class="status-pill status-red">ПРИВАТНЫЙ АРХИВ НЕ ГОТОВ</span><span class="status-index">06</span></div>
<h2>Семейное хранилище и заливка</h2>
<p>Нужно различать четыре пути: локальный просмотр через <code>media-library.js</code>, локальную копию в IndexedDB через <code>media-vault.js</code>, отдельную временную копию в общей папке Google Drive через <code>media-google-drive.js</code> и staged API постоянного R2-архива через <code>family-cloud.js</code>. R2 API уже присутствует в <code>main</code>, но до подключения R2 binding и Cloudflare Access не является действующим хранилищем. Google Drive использует Google ID token и отдельное разрешение <code>drive.file</code>; доступ на запись для каждого семейного аккаунта ещё не проверен.</p>
<p>R2 API routes и browser client уже находятся в <code>main</code>, bucket выбран как <code>komarova_core_privat</code>, но binding не активирован. Cloudflare Access email OTP, JWT variables и семейный allowlist не настроены; полная SHA-256 read-back и проверка со второго устройства не выполнены. Поэтому <code>uploads_allowed=false</code>, загрузки в R2 закрыты. Google Drive остаётся отдельной временной общей папкой, личные диски членов семьи сохраняются.</p>
<p class="status-evidence">Публичные фотографии в <code>assets/media/photos/</code> являются статическими материалами публичного репозитория, а не приватными архивными оригиналами. IndexedDB остаётся копией только на текущем устройстве/в профиле браузера. См. <a href="https://github.com/alexsandrkomarov1-wq/-ArtBukaBot-/blob/main/docs/private-archive-upload-dependencies.md">разбор зависимостей и безопасный план переработки</a>.</p>
</article>
<article class="status-card">
<div class="status-card-heading"><span class="status-pill status-yellow">ЧАСТИЧНО</span><span class="status-index">07</span></div>
<h2>Единая 2.5D-среда</h2>
<p>В проекте есть общая архитектурная тема, карта, городские сцены и проверки мобильного runtime. До этого изменения глобальная тема была преимущественно плоской бумажной стилизацией, а 2.5D-элементы отличались по страницам. Общая CSS-основа теперь получает единые слои глубины без постоянно работающего WebGL.</p>
<p class="status-evidence">Визуальная приёмка всех страниц на реальных desktop/mobile устройствах ещё не выполнена.</p>
</article>
<article class="status-card">
<div class="status-card-heading"><span class="status-pill status-red">НЕТ ЦЕНТРАЛЬНОГО СБОРА</span><span class="status-index">08</span></div>
<h2>Аналитика и аудит</h2>
<p>Общий browser event bus собирает события модулей и WalksSyncBus. В `KomCoreSystem` добавлен локальный append-only IndexedDB журнал сетевых передач Google Drive: attempted/confirmed/retried bytes, канал, источник определения и data-saver state. На странице `/media/` показывается сводка последних 1 000 записей. Это учёт передачи приложения на одном устройстве, не измеритель тарификации ISP и не централизованный межрегиональный журнал. Централизованный append-only HEALTH_CHECK, AUDIT_LOG, latency, availability и route changes ещё не подключён.</p>
<p class="status-evidence">До развёртывания ядра не выдаём локальные browser checks за межрегиональную аналитику. Все системные события должны использовать UTC и сохранять источник и уровень подтверждения.</p>
</article>
<article class="status-card">
<div class="status-card-heading"><span class="status-pill status-yellow">37 КАНДИДАТОВ · НЕ УДАЛЕНЫ</span><span class="status-index">09</span></div>
<h2>Git-структура</h2>
<p>Повторная проверка live refs на 12.12.2026: 30 веток всего — <code>main</code>, 19 старых feature/fix веток и 10 Dependabot веток. Открыты 10 Dependabot PR #139–148. Все 19 feature/fix веток включены в новый список кандидатов на удаление после выборочного переноса или подтверждения, что их код уже заменён актуальным <code>main</code>. <code>main</code> остаётся единственной канонической веткой.</p>
<p class="status-evidence">Ветки не удалялись. 10 Dependabot веток не удалять до решения по открытым PR. 19 старых feature/fix веток — кандидаты на удаление после финальной сверки; фактическое удаление ещё не выполнено. Актуальный список и основания: <a href="https://github.com/alexsandrkomarov1-wq/-ArtBukaBot-/blob/main/docs/BRANCH_CLEANUP_AUDIT_2026-12-12.md">аудит веток</a>.</p>
</article>
<article class="status-card">
<div class="status-card-heading"><span class="status-pill status-green">РЕЕСТР И RUNTIME ПРОВЕРЕНЫ</span><span class="status-index">10</span></div>
<h2>Единая карта модулей</h2>
<p>Создан общий реестр 19 модулей: семейные материалы, путешествия, прогулки, музеи, музыка, личные комнаты и системное управление. Общая оболочка автоматически определяет текущий модуль и выдаёт единый browser event API. Это связность интерфейса и событий, а не общий сервер данных: содержимое локальных библиотек и дневников пока не синхронизируется.</p>
<p class="status-links"><a href="https://github.com/alexsandrkomarov1-wq/-ArtBukaBot-/blob/main/CORE/registries/site_module_registry.json">Реестр 19 модулей</a> · <a href="https://github.com/alexsandrkomarov1-wq/-ArtBukaBot-/blob/main/docs/site-architecture-and-navigation.md">Карта архитектуры</a></p>
</article>
</section>
<section class="status-summary">
<h2>Порядок завершения системы</h2>
<ol>
<li>Сохранить одну каноническую ветку <code>main</code> и безопасно проверить архивные refs перед очисткой.</li>
<li>Реализовать peer identity, добровольную регистрацию, подписанный heartbeat, capability manifest и отзыв NODE_UID.</li>
<li>Создать независимое peer discovery/bootstrap, прямые зашифрованные соединения, NAT traversal и добровольный relay fallback.</li>
<li>Реализовать измеряемые ROUTE_POLICY/HEALTH_CHECK и UTC AUDIT_LOG; проверить реальные пути из RU / NL / CN.</li>
<li>Добавить зашифрованные реплики семейных данных с read-back, SHA-256 и восстановлением на втором устройстве.</li>
<li>Подключить централизованный append-only AUDIT_LOG и межрегиональную аналитику с UTC.</li>
<li>Завершить визуальную проверку лёгкой 2.5D-среды всех модулей на desktop и mobile.</li>
</ol>
<p><strong>Правило статуса:</strong> код, CI, deployment и реальная доступность — четыре разных уровня доказательства. Зелёный статус присваивается только тому уровню, который фактически проверен.</p>
<p><a href="{{ '/' | relative_url }}">← На главную</a> · <a href="{{ '/server-control/' | relative_url }}">Узлы и инфраструктура</a></p>
</section>
