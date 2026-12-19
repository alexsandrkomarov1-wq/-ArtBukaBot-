---
layout: default
title: Состояние KOMAROVA_CORE
permalink: /status/
description: Живой статус GitHub main, GitHub Pages, Cloudflare Worker, Actions и плана работ KOMAROVA_CORE.
---
<section class="page-heading">
<p class="eyebrow">ЕДИНЫЙ КОНТУР СОСТОЯНИЯ</p>
<h1>Состояние <span>системы.</span></h1>
<p class="lead">Страница отдельно проверяет GitHub main, GitHub Pages, Cloudflare Worker, GitHub Actions и опубликованный Android APK. Автоматическая связка Pages и Worker отключена; её проверка запускается вручную.</p>
<p><strong>Источник:</strong> <code>main</code> · <strong>Последняя проверка:</strong> <time data-status-updated>получение данных…</time></p>
</section>
<section class="status-summary" aria-live="polite">
<div class="status-card">
<div class="status-card-heading"><span class="status-pill status-yellow" data-overall-state>ПРОВЕРКА</span></div>
<h2 data-overall-title>Получаем состояние проекта</h2>
<p data-overall-detail>Каждая платформа проверяется отдельно. Разные версии Pages и Worker не считаются ошибкой.</p>
<button type="button" data-status-refresh>Обновить отчёт</button>
</div>
</section>
<section class="status-list" aria-label="Единый статус платформ">
<article class="status-card" data-status-card="source">
<div class="status-card-heading"><span class="status-pill status-yellow" data-state-label>ПРОВЕРКА</span><span class="status-index">01</span></div>
<h2>GitHub main</h2><p data-detail>Получение актуального commit SHA…</p>
</article>
<article class="status-card" data-status-card="pages">
<div class="status-card-heading"><span class="status-pill status-yellow" data-state-label>ПРОВЕРКА</span><span class="status-index">02</span></div>
<h2>GitHub Pages</h2><p data-detail>Получение опубликованного release identity…</p>
</article>
<article class="status-card" data-status-card="worker">
<div class="status-card-heading"><span class="status-pill status-yellow" data-state-label>ПРОВЕРКА</span><span class="status-index">03</span></div>
<h2>Cloudflare Worker</h2><p data-detail>Получение release.json…</p>
</article>
<article class="status-card" data-status-card="sync">
<div class="status-card-heading"><span class="status-pill status-yellow" data-state-label>ПРОВЕРКА</span><span class="status-index">04</span></div>
<h2>Ручная связка платформ</h2><p data-detail>Автоматическая сверка отключена. Ручное включение не выполнялось.</p>
</article>
<article class="status-card" data-status-card="actions">
<div class="status-card-heading"><span class="status-pill status-yellow" data-state-label>ПРОВЕРКА</span><span class="status-index">05</span></div>
<h2>GitHub Actions</h2><p data-detail>Загрузка последних запусков…</p>
<div data-actions-list></div>
</article>
<article class="status-card" data-status-card="android">
<div class="status-card-heading"><span class="status-pill status-yellow" data-state-label>ПРОВЕРКА</span><span class="status-index">06</span></div>
<h2>Android APK</h2><p data-detail>Проверка последнего опубликованного APK…</p>
<p><a data-apk-link href="https://github.com/alexsandrkomarov1-wq/-ArtBukaBot-/releases">Открыть GitHub Releases</a></p>
</article>
</section>
<section class="status-summary" aria-label="План работ">
<h2>План работ по фактическому состоянию</h2>
<ol>
<li><strong>Независимая проверка Cloudflare Worker.</strong> Проверяется собственный release identity и health endpoint без требования совпадения с Pages. <span data-plan-worker data-state="pending">ОЖИДАЕТ · получение результата Actions…</span></li>
<li><strong>Независимый браузерный тест обновления.</strong> Playwright проверяет локальную кнопку обновления без сверки версий Pages и Worker. Android получает версию APK непосредственно из GitHub Releases. <span data-plan-browser data-state="pending">ОЖИДАЕТ · получение результата Actions…</span></li>
<li><strong>Совместимость медиаплеера.</strong> Проверить браузерные и Android-источники воспроизведения; при недоступности конкретного API использовать локальный HTML5 audio/video и нативный Android Media3/ExoPlayer как отдельные адаптеры, без платных SDK и без ломки Core.</li>
<li><strong>Работа без интернета.</strong> Проверить локальный каталог, открытие уже сохранённых фото/документов/медиа и очередь отложенной синхронизации. Облачная копия не должна быть единственным источником пользовательских данных.</li>
<li><strong>Проверка устройств.</strong> После автоматических проверок подтвердить установку поверх предыдущей версии и кнопку обновления на физическом Samsung; эмулятор и CI не заменяют эту проверку.</li>
</ol>
<p>Пункты 3–5 остаются планом, пока не появятся отдельные проверяемые результаты. Успешная сборка не считается подтверждением их работоспособности.</p>
</section>
<section class="status-summary">
<h2>Правило подтверждения</h2>
<p>«Выполнено» означает, что источник действительно ответил и проверка прошла. «Ожидает» означает, что результат ещё не получен. «Сбой» означает подтверждённую ошибку. GitHub Pages и Worker имеют независимые версии и сетевые пути. Их ручная связка не включена и не блокирует приложение. Android-уведомление об обновлении берёт версию из постоянного GitHub Release APK. Сборка, публикация и физическая проверка устройства учитываются отдельно.</p>
<p><a href="{{ '/updates/' | relative_url }}">Центр обновлений</a> · <a href="{{ '/install/' | relative_url }}">Установка приложения</a> · <a href="{{ '/' | relative_url }}">На главную</a></p>
</section>
<script src="{{ '/assets/js/status-dashboard.js' | relative_url }}?v=20261219-independent-platform-status-3" defer></script>


<section class="status-summary" id="platform-readiness">
<h2>Готовность платформ и незавершённые работы</h2>
<p>Платформы KOMAROVA_CORE должны помогать друг другу через общий Core и проверенные адаптеры. Если основной исполнитель недоступен, допускается только заранее зарегистрированный и проверенный резерв. Если резерва нет, операция остаётся в локальной очереди. Исходные данные не удаляются и не перезаписываются автоматически.</p>
<p><strong>Доверие не переносится между платформами:</strong> Android signing, Windows Authenticode, Linux provenance, Apple Developer ID и Apple notarization проверяются раздельно. Общий паспорт доверия показывает commit, SHA-256, подпись, нотариализацию и тест запуска независимо. Отсутствие подписи отображается как отсутствие подписи.</p>
<h3>Краткий список незавершённого</h3>
<ul>
<li><strong>Android:</strong> установка актуального APK на Samsung M55 поверх предыдущей версии; проверка сохранности данных, офлайн-режима, всех разделов и end-to-end синхронизации.</li>
<li><strong>Windows:</strong> Authenticode для установщика и EXE; реальная установка/обновление; реализация и проверка сетевой синхронизации.</li>
<li><strong>Linux:</strong> запуск AppImage на реальных дистрибутивах; подтверждение происхождения/подписи; файловые права и синхронизация.</li>
<li><strong>macOS:</strong> Developer ID, notarization, проверка Gatekeeper на Mac; доступ к Files и синхронизация.</li>
<li><strong>iOS/iPadOS:</strong> нативная сборка ещё не подтверждена; нужны Files, background URLSession, подпись и device tests.</li>
<li><strong>Web/PWA:</strong> независимые браузерные тесты обновления, офлайн-кэш, durable outbox, OAuth и приватность медиа.</li>
<li><strong>Cloudflare Worker:</strong> исправить release identity verifier, требовать <code>health.ok === true</code>, проверить происхождение runtime SHA и авторизацию. HTTP 200 не подтверждает синхронизацию.</li>
<li><strong>Общий Core:</strong> реализовать capability registry/executor, резервирование, единый outbox, конфликт-менеджер, read-back/SHA-256 и паспорт доверия.</li>
</ul>
<p><strong>Текущий статус:</strong> CI run 1272 собрал и опубликовал основной комплект, но дополнительное прикрепление старого Windows artifact завершилось HTTP 422 из-за immutable Release. Проверка Worker identity в run 50498305329 завершилась ошибкой; браузерные smoke-тесты были пропущены. Физические установки и сквозная синхронизация не подтверждены.</p>
<p><a href="{{ '/platform-readiness/' | relative_url }}">Полный отчёт: готовность и незавершённые работы по каждой платформе →</a></p>
</section>

<p><strong>Версия отчёта:</strong> KCORE-PLATFORM-READINESS-2026-12-19 · Реестр возможностей: <code>CORE/registries/platform_capability_registry.json</code> (декларативный контракт, не runtime-диспетчер). Последняя ревизия исходников отчёта: 4881fac4cce21ed0e14d3c219087b744a96eb14a.</p>
