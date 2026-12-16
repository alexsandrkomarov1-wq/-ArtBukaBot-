---
layout: default
title: Состояние KOMAROVA_CORE
permalink: /status/
description: Подтверждённое состояние сборки, публикации и внешней доступности KOMAROVA_CORE.
---
<section class="page-heading">
<p class="eyebrow">КОНТРОЛЬ ЯДРА · 16.12.2026</p>
<h1>Состояние <span>системы.</span></h1>
<p class="lead">Сборка, deployment, внешний HTTP-ответ и доступность из сети пользователя являются отдельными уровнями проверки. Один зелёный значок не подменяет остальные.</p>
<p><strong>Каноническая ветка:</strong> <code>main</code> · <strong>последняя редакция статуса:</strong> <code>16.12.2026</code></p>
</section>
<section class="status-list" aria-label="Состояние системы">
<article class="status-card">
<div class="status-card-heading"><span class="status-pill status-green">BUILD + DEPLOY SUCCESS</span><span class="status-index">01</span></div>
<h2>Сборка и публикация GitHub Pages</h2>
<p>Для commit <code>d74ea2c975ae529b78d1f0a1cb864bee1b7fd839</code> GitHub Actions завершил jobs <code>build</code> и <code>deploy</code> успешно. Это подтверждает генерацию сайта и выполнение deployment workflow, но не гарантирует, что публичный адрес разрешается и отвечает из каждой сети.</p>
<p class="status-links"><a href="https://github.com/alexsandrkomarov1-wq/-ArtBukaBot-/actions/runs/49878014058">GitHub Pages build и deploy · run 49878014058</a></p>
</article>
<article class="status-card">
<div class="status-card-heading"><span class="status-pill status-yellow">ВНЕШНЯЯ ЗАГРУЗКА НЕ ПОДТВЕРЖДЕНА</span><span class="status-index">02</span></div>
<h2>Публичные страницы</h2>
<p>Последняя проверка из среды помощника не смогла разрешить DNS-имя GitHub Pages. Это ошибка разрешения имени в той среде выполнения, а не HTTP 404 и не доказательство глобальной недоступности сайта. HTTP-ответ от публичного сервера в этой проверке не получен.</p>
<p>Проверяемые адреса:</p>
<ul>
<li><a href="https://alexsandrkomarov1-wq.github.io/-ArtBukaBot-/">Главная</a></li>
<li><a href="https://alexsandrkomarov1-wq.github.io/-ArtBukaBot-/travel/">Путешествия</a></li>
<li><a href="https://alexsandrkomarov1-wq.github.io/-ArtBukaBot-/walk/">Прогулки</a></li>
<li><a href="https://alexsandrkomarov1-wq.github.io/-ArtBukaBot-/world-3d/">3D-мир</a></li>
</ul>
<p class="status-evidence">Статус всех четырёх адресов: <strong>внешняя загрузка не подтверждена</strong>. Не присваивать статус «доступно» до получения HTTP 2xx/3xx от независимого внешнего узла.</p>
</article>
<article class="status-card">
<div class="status-card-heading"><span class="status-pill status-yellow">INDEPENDENT PROBE ADDED · RESULT PENDING</span><span class="status-index">03</span></div>
<h2>Независимая проверка из GitHub Actions</h2>
<p>В <code>main</code> добавлен <code>scripts/check_live_publication.py</code>. После успешного deployment отдельный job <code>verify-live-publication</code> выполняет до трёх HTTP-попыток для каждой из четырёх публичных страниц с тайм-аутом 15 секунд и записывает сводку в GitHub Actions Step Summary.</p>
<p>Результаты различают HTTP-ответ, DNS/сетевую ошибку и тайм-аут. Проверка не маскирует сбой публикации: job сохраняет диагностический результат, но не отменяет уже успешный deployment и не блокирует остальные сборки.</p>
<p class="status-evidence">Новая проверка добавлена в commit <code>22afe22c1fedcce00d63140be0c5ee0d68c40b70</code>; workflow интегрирован в commit <code>daf25d52b3448e7fbccec39b71a4aa29b6fcbce0</code>. Результат нового запуска ещё не получен. До него внешний статус остаётся неподтверждённым.</p>
</article>
<article class="status-card">
<div class="status-card-heading"><span class="status-pill status-yellow">DEVICE CHECK REQUIRED</span><span class="status-index">04</span></div>
<h2>Проверка из сети пользователя</h2>
<p>Проверка GitHub-hosted runner даст независимую точку наблюдения, но не заменит тест из сети пользователя. DNS, фильтрация, маршрутизация и TLS могут отличаться между провайдерами и странами.</p>
<p class="status-evidence">Для независимого локального теста Windows: <code>curl.exe -I --max-time 20 https://alexsandrkomarov1-wq.github.io/-ArtBukaBot-/</code> и <code>nslookup alexsandrkomarov1-wq.github.io</code>. Сохранять фактический HTTP-код или DNS-ошибку, не подменять один результат другим.</p>
</article>
<article class="status-card">
<div class="status-card-heading"><span class="status-pill status-yellow">API / STORAGE NOT VERIFIED END-TO-END</span><span class="status-index">05</span></div>
<h2>Worker и семейное хранилище</h2>
<p>Публикация Worker, доступность его health endpoint, авторизация Google Drive и сквозная загрузка с обратным чтением являются разными проверками. Готовность версии Worker сама по себе не подтверждает доступ к файлам, права OAuth, синхронизацию или целостность оригиналов.</p>
<p class="status-evidence">Не объявлять семейное облако готовым до проверки авторизации, тестовой загрузки, read-back и совпадения SHA-256. Локальный IndexedDB и публичные изображения сайта не являются приватной резервной копией.</p>
</article>
</section>
<section class="status-summary">
<h2>Правило подтверждения</h2>
<ol>
<li>Статическая сборка прошла все проверки.</li>
<li>Deployment workflow завершился успешно.</li>
<li>Независимый внешний узел получил HTTP 2xx/3xx от каждой публичной страницы.</li>
<li>Пользователь подтвердил открытие из своей сети и на целевом устройстве.</li>
</ol>
<p><strong>Текущий публичный статус:</strong> deployment подтверждён для указанного запуска; внешняя загрузка не подтверждена; доступность из сети пользователя не проверена.</p>
<p><a href="{{ '/' | relative_url }}">← На главную</a> · <a href="{{ '/server-control/' | relative_url }}">Узлы и инфраструктура</a></p>
</section>
