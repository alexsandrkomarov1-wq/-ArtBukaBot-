---
layout: default
title: Состояние KOMAROVA_CORE
permalink: /status/
description: Живой статус GitHub main, GitHub Pages, Cloudflare Worker, Actions и выпусков KOMAROVA_CORE.
---
<section class="page-heading">
<p class="eyebrow">ЕДИНЫЙ КОНТУР СОСТОЯНИЯ</p>
<h1>Состояние <span>системы.</span></h1>
<p class="lead">Данные загружаются из GitHub main, GitHub Actions и release identity двух опубликованных площадок. Статический отчёт с устаревающими датами больше не используется.</p>
<p><strong>Источник:</strong> <code>main</code> · <strong>Последнее обновление:</strong> <time data-status-updated>получение данных…</time></p>
</section>
<section class="status-summary" aria-live="polite">
<div class="status-card">
<div class="status-card-heading"><span class="status-pill status-yellow" data-overall-state>ПРОВЕРКА</span></div>
<h2 data-overall-title>Получаем состояние проекта</h2>
<p data-overall-detail>Статус не считается успешным, пока фактические ответы Pages и Worker не сверены с текущим main.</p>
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
<h2>Cloudflare Worker</h2><p data-detail>Получение опубликованного release identity…</p>
</article>
<article class="status-card" data-status-card="sync">
<div class="status-card-heading"><span class="status-pill status-yellow" data-state-label>ПРОВЕРКА</span><span class="status-index">04</span></div>
<h2>Согласованность публикаций</h2><p data-detail>Сравнение project UID и commit SHA…</p>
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
<section class="status-summary">
<h2>Как читается статус</h2>
<p>«Выполнено» означает, что источник действительно ответил и проверка прошла. «Ожидает» означает, что результат ещё не получен. «Сбой» означает подтверждённую ошибку. Успешная сборка не подменяет успешную публикацию, а публикация не подменяет физическую проверку на Samsung или другом устройстве.</p>
<p>Все платформы используют общий источник версии и один контракт release identity. Специфические тесты устройств остаются отдельными проверками, но не создают собственные версии истины.</p>
<p><a href="{{ '/updates/' | relative_url }}">Центр обновлений</a> · <a href="{{ '/install/' | relative_url }}">Установка приложения</a> · <a href="{{ '/' | relative_url }}">На главную</a></p>
</section>
<script src="{{ '/assets/js/status-dashboard.js' | relative_url }}?v=20261219-live-status-1" defer></script>
