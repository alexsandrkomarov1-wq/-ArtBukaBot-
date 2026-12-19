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
