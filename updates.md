---
layout: default
title: Обновления KOMAROVA_CORE
permalink: /updates/
description: Автоматическая проверка версии, публикации, сборок и доступности KOMAROVA_CORE для Windows, Android, Apple и браузера.
---
<link rel="stylesheet" href="{{ '/assets/css/release-dashboard.css' | relative_url }}?v=20261218-release-dashboard-1">
<section class="page-heading">
<p class="eyebrow">KOMAROVA_CORE · ЦЕНТР ОБНОВЛЕНИЙ</p>
<h1>Версии и <span>состояние.</span></h1>
<p class="lead">Страница автоматически сверяет Pages, Cloudflare Worker, последние GitHub Actions и матрицу платформ. Результаты проверок не заменяются ручными обещаниями.</p>
<p><strong>Единый источник кода:</strong> <code>main</code> · <span data-checked-at>Проверка ещё не запускалась.</span></p>
</section>
<section class="release-dashboard" aria-live="polite">
<div class="release-overall" data-overall data-state="pending">
<strong data-overall-label>НЕ ВЫПОЛНЕНО</strong>
<span data-overall-message>Выполняется первая проверка.</span>
<button type="button" data-refresh>Проверить сейчас</button>
</div>
<h2>1. Публикация и версия</h2>
<div class="release-check-grid">
<article class="release-check" data-check="pages"><strong>GitHub Pages</strong><span data-state-label>НЕ ВЫПОЛНЕНО</span><p data-detail>Проверка ожидает запуска.</p></article>
<article class="release-check" data-check="worker"><strong>Cloudflare Worker</strong><span data-state-label>НЕ ВЫПОЛНЕНО</span><p data-detail>Проверка ожидает запуска.</p></article>
<article class="release-check" data-check="sync"><strong>Синхронизация публикаций</strong><span data-state-label>НЕ ВЫПОЛНЕНО</span><p data-detail>Проверка ожидает запуска.</p></article>
</div>
<p class="release-identity">Commit Pages: <code data-pages-sha>не получен</code><br>Commit Worker: <code data-worker-sha>не получен</code></p>
<h2>2. Сборки и автоматические проверки GitHub</h2>
<p>Статус берётся из публичного журнала GitHub Actions для ветки main. Ожидающие и выполняющиеся задачи не считаются выполненными.</p>
<div class="release-actions-list" data-actions-list><p>Загружаем результаты GitHub Actions…</p></div>
<h2>3. Поддержка платформ</h2>
<div class="release-platform-grid">
<article class="release-platform"><h3>Windows</h3><span data-platform="windows" data-state-label>НЕ ВЫПОЛНЕНО</span><p>Windows x64. Проверяется наличие актуального установщика и его подпись. Неподписанный CI-пакет не считается готовым к безопасному выпуску.</p></article>
<article class="release-platform"><h3>Android</h3><span data-platform="android" data-state-label>НЕ ВЫПОЛНЕНО</span><p>APK с подписью. Физическая установка, обновление поверх прежней версии и сохранность данных требуют отдельной проверки на Samsung M55.</p></article>
<article class="release-platform"><h3>Apple</h3><span data-platform="apple" data-state-label>НЕ ВЫПОЛНЕНО</span><p>Веб-приложение доступно через Safari и «На экран Домой». Нативная сборка iOS/iPadOS/macOS не подтверждена.</p></article>
<article class="release-platform"><h3>Браузер / PWA</h3><span data-platform="web" data-state-label>НЕ ВЫПОЛНЕНО</span><p>Веб-версия и PWA. Автоматическая проверка публикации не заменяет тест на устройстве пользователя.</p></article>
</div>
<h2>4. Правило отметок</h2>
<ul class="release-legend">
<li><strong>ВЫПОЛНЕНО</strong> — автоматическая проверка получила подтверждённый успешный результат.</li>
<li><strong>НЕ ВЫПОЛНЕНО</strong> — проверка ожидает выполнения, результат отсутствует или необходим физический тест.</li>
<li><strong>СБОЙ</strong> — проверка завершилась ошибкой, получен неуспешный HTTP-ответ или GitHub Actions сообщил failure.</li>
</ul>
<p class="release-note">Проверки выполняются при открытии страницы и по кнопке «Проверить сейчас». Дата и время последней проверки показываются отдельно. Эта панель не может подтвердить физическую установку на вашем устройстве без фактического теста на нём.</p>
<p><a href="{{ '/status/' | relative_url }}">Подробный технический статус</a> · <a href="{{ '/install/' | relative_url }}">Установка приложения</a> · <a href="{{ '/' | relative_url }}">На главную</a></p>
</section>
<script src="{{ '/assets/js/release-dashboard.js' | relative_url }}?v=20261218-release-dashboard-1" defer></script>
