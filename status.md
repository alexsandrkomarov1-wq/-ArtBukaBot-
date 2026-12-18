---
layout: default
title: Состояние KOMAROVA_CORE
permalink: /status/
description: Подтверждённое состояние сборки, публикации и внешней доступности KOMAROVA_CORE.
---
<section class="page-heading">
<p class="eyebrow">КОНТРОЛЬ ЯДРА · 19.12.2026</p>
<h1>Состояние <span>системы.</span></h1>
<p class="lead">Сборка, deployment, внешний HTTP-ответ и доступность из сети пользователя проверяются отдельно. Успешная сборка не означает, что новая версия уже опубликована и доступна.</p>
<p><strong>Каноническая ветка:</strong> <code>main</code> · <strong>последняя проверенная редакция:</strong> <code>b4d5e167</code></p>
</section>
<section class="status-list" aria-label="Состояние системы">
<article class="status-card">
<div class="status-card-heading"><span class="status-pill status-green">BUILD SUCCESS</span><span class="status-index">01</span></div>
<h2>Сборка GitHub Pages</h2>
<p>Для запуска <code>50411424912</code> (workflow run <code>#3048</code>) job <code>build</code> завершился успешно. Создание сайта, проверки страниц и ресурсов, формирование release identity и загрузка Pages artifact прошли.</p>
<p class="status-evidence">Это подтверждает сборку артефакта, но не публикацию. Проверка выполнялась для запуска на текущей линии main; последний зафиксированный HEAD репозитория: <code>b4d5e167881a8fe34def9d8e8e1ad8045fa9eb59</code>.</p>
<p class="status-links"><a href="https://github.com/alexsandrkomarov1-wq/-ArtBukaBot-/actions/runs/50411424912">GitHub Pages build и deploy · run 50411424912</a></p>
</article>
<article class="status-card">
<div class="status-card-heading"><span class="status-pill status-yellow">DEPLOY NOT CONFIRMED</span><span class="status-index">02</span></div>
<h2>Публикация GitHub Pages</h2>
<p>При последнем получении состояния запуска job <code>deploy</code> ещё находился в очереди. Поэтому успешное завершение публикации для этого запуска не подтверждено.</p>
<p class="status-evidence">Публичный HTTP-ответ для новой редакции не получен в рамках подтверждённой проверки. Не считать новую версию опубликованной только по успешному job <code>build</code>.</p>
</article>
<article class="status-card">
<div class="status-card-heading"><span class="status-pill status-red">CLOUDFLARE VERIFICATION FAILED</span><span class="status-index">03</span></div>
<h2>Worker и проверка согласованности</h2>
<p>Запуск проверки Cloudflare Workers Builds <code>50411913091</code> завершился ошибкой. Артефакт Pages был скачан, его project UID и commit SHA прошли проверку. Затем проверка остановилась на контракте <code>scripts/check_serverless_bridge.py</code>: скрипт требует наличие <code>wrangler-action@v4</code> в workflow, хотя текущий workflow уже изменён на другую схему.</p>
<p class="status-evidence">Это подтверждённое несоответствие между тестом и конфигурацией workflow. Это не доказывает ни успешный deploy Worker, ни неисправность runtime Worker. Ожидание публикации Worker, smoke test API и проверка синхронизации были пропущены после ошибки.</p>
<p class="status-links"><a href="https://github.com/alexsandrkomarov1-wq/-ArtBukaBot-/actions/runs/50411913091">Cloudflare Workers Builds verification · run 50411913091</a></p>
</article>
<article class="status-card">
<div class="status-card-heading"><span class="status-pill status-red">STABILITY CHECKS BLOCKED</span><span class="status-index">04</span></div>
<h2>Стабильность и backend</h2>
<p>Запуск <code>50411424869</code> (Main stability audit) завершился ошибкой на том же утверждении о <code>wrangler-action@v4</code>. Запуск <code>50411424881</code> (Backend tests) также остановился на этом контракте; сами backend tests были пропущены.</p>
<p class="status-evidence">Проверки JavaScript, мобильного 2.5D/3D-контракта и интерфейса медиаплеера в этих заданиях прошли. Полный backend test suite этим запуском не подтверждён.</p>
<p class="status-links"><a href="https://github.com/alexsandrkomarov1-wq/-ArtBukaBot-/actions/runs/50411424869">Main stability audit · run 50411424869</a> · <a href="https://github.com/alexsandrkomarov1-wq/-ArtBukaBot-/actions/runs/50411424881">Backend tests · run 50411424881</a></p>
</article>
<article class="status-card">
<div class="status-card-heading"><span class="status-pill status-yellow">EXTERNAL ACCESS NOT VERIFIED</span><span class="status-index">05</span></div>
<h2>Публичные страницы и сеть пользователя</h2>
<p>Для новой редакции не зафиксирован завершённый независимый HTTP probe с кодами ответов. Поэтому доступность каждой страницы из внешней сети остаётся неподтверждённой. DNS-ошибку, тайм-аут и HTTP 404 нельзя считать одним и тем же результатом.</p>
<ul>
<li><a href="https://alexsandrkomarov1-wq.github.io/-ArtBukaBot-/">Главная</a></li>
<li><a href="https://alexsandrkomarov1-wq.github.io/-ArtBukaBot-/travel/">Путешествия</a></li>
<li><a href="https://alexsandrkomarov1-wq.github.io/-ArtBukaBot-/walk/">Прогулки</a></li>
<li><a href="https://alexsandrkomarov1-wq.github.io/-ArtBukaBot-/world-3d/">3D-мир</a></li>
</ul>
<p class="status-evidence">Проверка из сети пользователя и на целевом устройстве отдельно не выполнена.</p>
</article>
<article class="status-card">
<div class="status-card-heading"><span class="status-pill status-yellow">STORAGE NOT VERIFIED END-TO-END</span><span class="status-index">06</span></div>
<h2>Семейное хранилище</h2>
<p>Сквозная авторизация, тестовая загрузка, обратное чтение и совпадение SHA-256 для семейных файлов не подтверждены. Состояние сборки сайта или Worker не доказывает готовность облачного архива.</p>
</article>
</section>
<section class="status-summary">
<h2>Текущий подтверждённый статус</h2>
<ol>
<li>Pages build: успешно.</li>
<li>Pages deploy: на момент последней проверки ожидал выполнения; успех не подтверждён.</li>
<li>Cloudflare verification: ошибка из-за устаревшего требования в проверочном скрипте; Worker deploy и smoke test не подтверждены.</li>
<li>Main stability audit и backend tests: остановлены на том же несовпадении контракта; полный набор backend-тестов не выполнен.</li>
<li>Внешний HTTP-доступ, сеть пользователя, целевое устройство и сквозное хранилище: не подтверждены.</li>
</ol>
<p><strong>Последний проверенный HEAD:</strong> <code>b4d5e167881a8fe34def9d8e8e1ad8045fa9eb59</code>.</p>
<p><a href="{{ '/' | relative_url }}">← На главную</a> · <a href="{{ '/server-control/' | relative_url }}">Узлы и инфраструктура</a></p>
</section>
