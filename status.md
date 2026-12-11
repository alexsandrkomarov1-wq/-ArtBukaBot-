---
layout: default
title: Состояние KOMAROVA_CORE
permalink: /status/
description: Проверяемое состояние ядра, публикации, узлов, хранилища и аналитики KOMAROVA_CORE.
---
<section class="page-heading">
<p class="eyebrow">КОНТРОЛЬ ЯДРА · СНИМОК 11.12.2026 UTC</p>
<h1>Состояние <span>системы.</span></h1>
<p class="lead">Единая панель фактов. Сборка, публикация, доступность сети, подключение узлов и семейное хранилище учитываются отдельно.</p>
<p><strong>Основная ветка:</strong> <code>main</code> · <strong>проверенный commit:</strong> <code>96ef772bfea78d1d3e3e8a44b29ab75e2edcf291</code></p>
</section>
<section class="status-list" aria-label="Состояние системы">
<article class="status-card">
<div class="status-card-heading"><span class="status-pill status-green">ПРОВЕРКА CI УСПЕШНА</span><span class="status-index">01</span></div>
<h2>Сборка и публикация сайта</h2>
<p>Для commit <code>96ef772</code> завершились Jekyll build, проверки страниц, мобильного 2.5D/3D runtime, PWA, локальных ссылок и публикация GitHub Pages. Исключение <code>server-control.md</code> снято, поэтому страница узлов теперь входит в сборку.</p>
<p class="status-links"><a href="https://github.com/alexsandrkomarov1-wq/-ArtBukaBot-/actions/runs/48736827535">GitHub Pages build и deploy · success</a></p>
<p class="status-evidence">Это подтверждает успешное выполнение pipeline, но не подтверждает доступность ссылки из России, Китая или каждой сети Нидерландов.</p>
</article>
<article class="status-card">
<div class="status-card-heading"><span class="status-pill status-green">ТЕСТЫ УСПЕШНЫ</span><span class="status-index">02</span></div>
<h2>Backend и проверки кода</h2>
<p>Для commit <code>96ef772</code> завершились backend tests на Python 3.11 и 3.12, синтаксические проверки JavaScript, контракт медиапросмотра и проверка Cloudflare bridge.</p>
<p class="status-links"><a href="https://github.com/alexsandrkomarov1-wq/-ArtBukaBot-/actions/runs/48736827497">Backend tests · success</a></p>
<p class="status-evidence">CI не означает, что backend развернут в постоянной среде или что реальная семейная загрузка прошла сквозной тест.</p>
</article>
<article class="status-card">
<div class="status-card-heading"><span class="status-pill status-yellow">НЕ ПРОВЕРЕНО СНАРУЖИ</span><span class="status-index">03</span></div>
<h2>Публичная ссылка</h2>
<p>GitHub Pages deployment завершился успешно. Автоматическая проверка опубликованной страницы из региональных сетей России, Китая и Нидерландов ещё не выполнена.</p>
<p class="status-evidence">Статус: deployment подтверждён GitHub Actions; доступность live URL и корректность всех страниц требуют отдельной сетевой проверки.</p>
</article>
<article class="status-card">
<div class="status-card-heading"><span class="status-pill status-green">DEPLOY + SMOKE SUCCESS</span><span class="status-index">04</span></div>
<h2>API и шлюз</h2>
<p>Worker развернут, smoke tests подтвердили HTTP 200 для главной, <code>/travel/</code>, <code>/status/</code>, карты, музеев, прогулок, медиараздела и Drive config. Это проверка из CI runner, а не из сетей России и Китая.</p>
<p class="status-links"><a href="https://github.com/alexsandrkomarov1-wq/-ArtBukaBot-/actions/runs/48736827383">Cloudflare deploy + smoke tests · success</a></p>
</article>
<article class="status-card">
<div class="status-card-heading"><span class="status-pill status-red">НЕ РАЗВЁРНУТЫ</span><span class="status-index">05</span></div>
<h2>Региональные узлы RU / NL / CN</h2>
<p>В <code>assets/data/server-node-registry.json</code> семейный и добровольный узлы имеют статус <code>NOT_ENROLLED</code>; активных региональных узлов и подтверждённых heartbeat нет. Cloudflare Workers Free обозначен только как ограниченный serverless-кандидат, GitHub Pages — только как frontend.</p>
<p class="status-evidence">KRONSTADT-ROOT остаётся логической исходной точкой, а не физическим сервером. POINT_UID и NODE_UID не подменяются IP-адресами.</p>
</article>
<article class="status-card">
<div class="status-card-heading"><span class="status-pill status-red">НЕ ПОДКЛЮЧЕНО</span><span class="status-index">06</span></div>
<h2>Семейное хранилище</h2>
<p>Код backend и адаптеры присутствуют в репозитории, но нет подтверждённого production-провайдера с успешными операциями upload, read-back, checksum и restore. Google Drive сохраняется как один из возможных адаптеров, но не как обязательная точка входа.</p>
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
<p>Есть спецификация append-only журнала событий и сессий, но централизованный сбор HEALTH_CHECK, AUDIT_LOG, latency, доступности узлов и пользовательских агрегатов не подключён к работающему backend.</p>
<p class="status-evidence">До развёртывания ядра не выдаём локальные browser checks за межрегиональную аналитику. Все системные события должны использовать UTC и сохранять источник и уровень подтверждения.</p>
</article>
<article class="status-card">
<div class="status-card-heading"><span class="status-pill status-red">ТРЕБУЕТ ОЧИСТКИ</span><span class="status-index">09</span></div>
<h2>Git-структура</h2>
<p>В последнем аудите обнаружено 77 веток и 136 PR-записей; открытых PR в просмотренных страницах не было. <code>core-backend-foundation</code> не опережает <code>main</code> и отстаёт от него на 489 коммитов. Старую ветку нельзя использовать как рабочую основу.</p>
<p class="status-evidence">В этой сессии ветки не удалялись: доступный GitHub-интерфейс подтверждает административные права на репозиторий, но не предоставляет операцию удаления refs. Неиспользуемые ветки требуют отдельного безопасного удаления после проверки уникальных коммитов и резервных точек.</p>
</article>
</section>
<section class="status-summary">
<h2>Порядок завершения системы</h2>
<ol>
<li>Зафиксировать единый источник кода на <code>main</code> и завершить безопасную очистку веток.</li>
<li>Поднять минимальное ядро: bootstrap, API gateway, реестр узлов, авторизация узла, health checks и audit log.</li>
<li>Подключить разрешённые бесплатные вычислительные и сетевые ресурсы; подтвердить доступность из RU, NL и CN независимыми проверками.</li>
<li>Подключить Storage Router и проверить upload → read-back → checksum → recovery.</li>
<li>Завершить единый лёгкий 2.5D-интерфейс всех разделов и провести визуальные/мобильные тесты.</li>
<li>Включить централизованную аналитику: HEALTH_CHECK, AUDIT_LOG, latency, availability, route changes, storage health и отчёты.</li>
</ol>
<p><strong>Правило статуса:</strong> код, CI, deployment и реальная доступность — четыре разных уровня доказательства. Зелёный статус присваивается только тому уровню, который фактически проверен.</p>
<p><a href="{{ '/' | relative_url }}">← На главную</a> · <a href="{{ '/server-control/' | relative_url }}">Узлы и инфраструктура</a></p>
</section>
