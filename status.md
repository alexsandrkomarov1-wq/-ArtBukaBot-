---
layout: default
title: Состояние KOMAROVA_CORE
permalink: /status/
description: Живой статус GitHub main, GitHub Pages, Cloudflare Worker, Actions и плана работ KOMAROVA_CORE.
---
<section class="page-heading">
<p class="eyebrow">ЕДИНЫЙ КОНТУР СОСТОЯНИЯ</p>
<h1>Состояние <span>системы.</span></h1>
<p class="lead">Страница отдельно проверяет GitHub main, GitHub Pages, Cloudflare Worker, GitHub Actions и опубликованный Android APK. Pages и Worker собираются независимо; после завершения обоих процессов проверяется идентичность исходного commit и release SHA.</p>
<p><strong>Источник:</strong> <code>main</code> · <strong>Последняя проверка:</strong> <time data-status-updated>получение данных…</time></p>
<p><a href="{{ '/assistant/' | relative_url }}">Открыть живую диагностику и голосового помощника ↗</a></p>
</section>

<section class="status-summary" id="latest-regression-audit">
<h2>Исторический аудит · 28 декабря 2026</h2>
<p><strong>Архивный срез.</strong> Приведённые ниже номера запусков и SHA описывают состояние на 28 декабря и не являются текущим статусом. Актуальные результаты отображаются в карточках выше и обновляются автоматически.</p>
<p><strong>Проверенный main SHA:</strong> <code>f205250b485ff7475e97bc33b070367d092d1f4b</code>. Этот срез новее аудита ниже и имеет приоритет над его CI-номерами.</p>
<ul>
<li><strong>Pages build/deploy #4811</strong> · run <code>52175055153</code> · <span class="status-pill status-red">СБОЙ</span>. Повтор после первой правки ссылки показал, что <code>release.json</code> создаётся позже самого link checker.</li>
<li><strong>Pages build/deploy #4810</strong> · run <code>52174411556</code> · <span class="status-pill status-red">СБОЙ</span>. Jekyll build и предыдущие проверки прошли, но шаг «Check all in-app navigation and link destinations» завершился ошибкой: <code>status/index.html</code> содержит неразрешённую абсолютную ссылку на <code>https://alexsandrkomarov1-wq.github.io/-ArtBukaBot-/release.json</code>. Из-за этого deploy и live-publication verification были пропущены.</li>
<li><strong>Cloudflare Worker verification #3141 и #3142</strong> · runs <code>52174424410</code> и <code>52174472486</code> · <span class="status-pill status-yellow">SKIPPED</span>. Для текущего SHA нет подтверждения live identity Worker. Последний найденный success #3140 относится к предыдущему SHA <code>c5853ed56a00cabcc87e8ac3b046906c56c7f880</code>.</li>
<li><strong>Успешные проверки на том же SHA:</strong> Backend tests #4894 / <code>52174411586</code>, Main stability audit #2933 / <code>52174411583</code>, agent self-test #4007 / <code>52174411577</code> и platform installers #2667 / <code>52174411543</code>.</li>
<li><strong>История Pages:</strong> последний найденный success #4807 / <code>52171779146</code> был на более раннем SHA <code>441c61eccbe087b698247451e56c789ebc64978e</code>. Pages #4808 и #4809 были cancelled на следующих SHA; #4810 уже не отменён, а завершился failure.</li>
</ul>
<p><strong>Что стало хуже:</strong> по сравнению с последним успешным Pages deployment теперь есть подтверждённая ошибка проверки внутренних ссылок, и публикация на текущем main SHA не подтверждена. По Worker нет нового success: два запуска проверки пропущены. Это не означает, что сам Worker выключен; это означает, что актуальная identity не доказана.</p>
<p><strong>Уточнение причины:</strong> перевод ссылки на <code>relative_url</code> сам по себе не устранил ошибку: шаг link checker выполняется раньше шага «Write immutable release identity», который создаёт <code>release.json</code>. Поэтому валидатор запускался до появления этого файла. В следующем исправлении валидатор будет явно учитывать этот генерируемый позже артефакт; это не отключает проверку остальных внутренних ссылок.</p>
<p><strong>Постоянные пробелы, которые не стали лучше:</strong> аналитика посещаемости/событий и её read-only связь с Ирочкой по-прежнему не реализованы; физическая установка и проверка данных на Samsung M55 не подтверждены. Windows Authenticode, подпись Linux AppImage и Apple Developer ID/notarization остаются незакрытыми по сохранённому отчёту.</p>
<p><a href="https://github.com/alexsandrkomarov1-wq/-ArtBukaBot-/actions/runs/52175055153">Открыть повторный Pages run #4811 →</a> · <a href="https://github.com/alexsandrkomarov1-wq/-ArtBukaBot-/actions/runs/52174411556">Предыдущий Pages run #4810 →</a> · <a href="https://github.com/alexsandrkomarov1-wq/-ArtBukaBot-/actions/runs/52174472486">Открыть Worker verification #3142 →</a> · <a href="https://github.com/alexsandrkomarov1-wq/-ArtBukaBot-/blob/main/docs/SITE_ANALYTICS_AND_RELEASE_AUDIT_2026-12-28.md">Полный отчёт аудита →</a></p>
</section>

<section class="status-summary" id="site-analytics-audit">
<h2>Архивный аудит сайта и аналитики ИИ · 28 декабря 2026</h2>
<p><strong>Проверенный исходный commit:</strong> <code>0970ece77655b7699d4063dc8b354e5a53553d02</code>. Этот блок отделяет реально работающие проверки от функций, которые пока описаны только в архитектуре.</p>
<h3>Что действительно работает по исходникам и CI</h3>
<ul>
<li><strong>Технический мониторинг:</strong> страница состояния запрашивает main SHA, Pages/Worker release identity, Worker /health, GitHub Actions и постоянные Releases. Автообновление отчёта выполняется при открытой странице.</li>
<li><strong>Проверка устойчивости сети:</strong> отдельный модуль проверяет уже загруженный сайт, Worker /health и наличие конфигурации Google Drive. Это не проверка фактического входа или чтения файлов.</li>
<li><strong>Паритет релизов:</strong> отдельная панель сравнивает release.json Pages и Worker. Автоматическая сверка SHA в текущей панели статуса отключена.</li>
<li><strong>CI на commit 0970ece:</strong> agent self-test #4001, Main stability audit #2927, Pages build/deploy #4804, Backend tests #4888 и platform installers #2663 завершились success. В platform installers успешно завершилась отдельная публикация комплекта Ирочки Windows + Android.</li>
</ul>
<h3>Что аудит не обнаружил как реализованное</h3>
<ul>
<li><strong>Посещаемость:</strong> не найден подтверждённый analytics endpoint, хранилище событий или подключённый счётчик, который собирает просмотры страниц и источники переходов.</li>
<li><strong>Аудитория:</strong> сбор браузеров, устройств, источников переходов и пользовательских событий как постоянная аналитическая база не подтверждён.</li>
<li><strong>Связь с ИИ:</strong> в проверенных скриптах помощника не найден рабочий интерфейс чтения аналитических событий или отчётов. Документированная роль Ирочки как главного аналитика пока является архитектурным требованием, а не подтверждённой функцией.</li>
</ul>
<p><strong>Вывод:</strong> сейчас в приложении есть техническая диагностика сайта и релизов, но нет полноценной аналитики посещаемости, подключённой к ИИ. Документ <code>docs/long-term-preservation.md</code> также отмечает «Analytics and reports» как Not implemented.</p>
<h3>Правильное разделение компонентов</h3>
<ol>
<li><strong>Site Health Monitor:</strong> доступность Pages/Worker, HTTP-ошибки, версии и SHA артефактов. Работает независимо от ИИ.</li>
<li><strong>Analytics Collector + Store:</strong> только разрешённые события, минимизация данных, настройки согласия, срок хранения и экспорт/удаление.</li>
<li><strong>Ira Analytics Interface:</strong> read-only запросы к агрегированным данным, анализ тенденций и объяснение ошибок. ИИ не получает прямой доступ к секретам, личной истории или сырым данным посетителей.</li>
</ol>
<p>Модуль аналитики остаётся отдельным от трёх мостов и шести независимых подключений. SRV передаёт разрешённые события и запросы к endpoint, LLM выполняет локальный анализ, OS/MEM хранит только разрешённые локальные отчёты. Отказ ИИ не останавливает сбор технических событий.</p>
<p><strong>Ограничение проверки:</strong> live Pages и Worker endpoints из среды аудита открыть не удалось. Поэтому текущая live-доступность Worker и совпадение его release SHA с main здесь не заявляются; их показывает динамическая проверка страницы состояния при открытии у пользователя.</p>
<p><strong>Последние подтверждённые версии:</strong> общий платформенный выпуск <code>platform-run2366</code> · Android/Desktop <code>1.2.22</code> · Android versionCode <code>102366</code>; отдельная сборка Ирочки <code>0.2.20</code> включена в успешный platform installers run #2663. Установка на физическом Samsung M55 этим CI не подтверждается.</p>
<p><a href="{{ '/platform-readiness/' | relative_url }}">Открыть обновлённый отчёт готовности платформ →</a></p>
</section>
<section class="status-summary" aria-live="polite">
<div class="status-card">
<div class="status-card-heading"><span class="status-pill status-yellow" data-overall-state>ПРОВЕРКА</span></div>
<h2 data-overall-title>Получаем состояние проекта</h2>
<p data-overall-detail>Каждая платформа проверяется отдельно. Разное время завершения сборок допустимо; опубликованные артефакты одного main commit должны иметь одинаковый release SHA.</p>
<button type="button" data-status-refresh>Обновить отчёт</button>
</div>
</section>
<section class="status-summary" id="user-confirmation-guide">
<h2>Что нужно подтвердить вручную · пошагово</h2>
<p><strong>Важно:</strong> основная проверка выполняется автоматически. Пользователю не нужно включать ручную связку Pages и Worker: она отключена намеренно и не управляет доступностью сайта или обновлением APK.</p>
<ol>
<li><strong>Обновить данные.</strong> На этой странице нажмите кнопку <strong>«Обновить отчёт»</strong>. Дождитесь окончания обновления. Не закрывайте страницу, пока карточки не перестанут обновляться.</li>
<li><strong>Проверить GitHub main.</strong> В карточке «GitHub main» должен появиться актуальный SHA. Если вместо него ошибка или «не получен», нажмите ссылку GitHub Actions ниже и проверьте доступность GitHub.</li>
<li><strong>Проверить Pages.</strong> В карточке «GitHub Pages» статус «ВЫПОЛНЕНО» означает, что опубликованный <code>release.json</code> получен и содержит идентификатор проекта и commit SHA. Дополнительно откройте <a href="{{ '/release.json' | relative_url }}" target="_blank" rel="noopener noreferrer">release.json Pages</a>; должен открыться JSON с полями <code>project_uid</code> и <code>commit_sha</code>.</li>
<li><strong>Проверить Worker отдельно.</strong> В карточке «Cloudflare Worker» дождитесь «ВЫПОЛНЕНО». Если она остаётся «ОЖИДАЕТ», откройте <a href="https://artbukabot.alexsandr-komarov1.workers.dev/-ArtBukaBot-/health" target="_blank" rel="noopener noreferrer">Worker /health</a> и <a href="https://artbukabot.alexsandr-komarov1.workers.dev/-ArtBukaBot-/release.json" target="_blank" rel="noopener noreferrer">Worker release.json</a>. Вернитесь на отчёт и снова нажмите <strong>«Обновить отчёт»</strong>. Успешный HTTP-ответ и корректный release identity проверяются отдельно; совпадение SHA не нужно подтверждать переключателем.</li>
<li><strong>Проверить GitHub Actions.</strong> В карточке «GitHub Actions» нажмите <strong>«Открыть запуск»</strong> у строки со статусом «ОЖИДАЕТ» или «СБОЙ». В GitHub откройте нужный запуск и посмотрите, какой job ещё выполняется или завершился ошибкой. Ничего не перезапускайте и не нажимайте Re-run без отдельного решения по найденной ошибке.</li>
<li><strong>Подтвердить APK на телефоне.</strong> В карточке «Android APK» нажмите <strong>«Открыть GitHub Releases»</strong>. Если опубликован новый APK, установите обновление поверх текущей версии, не удаляя приложение и его данные. Затем откройте «Ирочку» и проверьте запуск, ответ и озвучивание. Только эта проверка на Samsung подтверждает работу на физическом устройстве; зелёная сборка CI сама по себе этого не доказывает.</li>
</ol>
<p><strong>Что не нажимать:</strong> не включайте «Ручную связку платформ», не ищите кнопку синхронизации Pages/Worker и не меняйте настройки ради снятия статуса «ОЖИДАЕТ». Такой кнопки для подтверждения не требуется. Если все автоматические карточки зелёные, а APK установлен и проверен на телефоне, ручная часть подтверждена.</p>
<p><strong>Текущий источник отчёта:</strong> актуальный SHA ветки <code>main</code> показан в карточке «GitHub main» выше. Pages и Worker продолжают проверяться независимо; SHA не фиксируется в этом тексте, чтобы отчёт не устаревал после каждого обновления.</p>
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
<h2>Ручная связка платформ</h2><p data-detail>Ручная связка не используется. Pages и Worker автоматически сверяются с текущим main SHA.</p>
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
<section class="status-summary" id="live-diagnostics" aria-live="polite">
<h2>Последняя ошибка сборки и короткий обходной путь</h2>
<p><strong data-diagnostic-state data-state="pending">ПОЛУЧЕНИЕ ДАННЫХ</strong></p>
<p><strong>Ошибка / шаг:</strong> <span data-diagnostic-error>Загружаем последние проверки main…</span></p>
<p><strong>Что делать сейчас:</strong> <span data-diagnostic-workaround>Ожидаем данные GitHub Actions.</span></p>
<p><a data-diagnostic-log-link href="https://github.com/alexsandrkomarov1-wq/-ArtBukaBot-/actions" target="_blank" rel="noopener noreferrer" hidden>Открыть полный лог GitHub Actions</a></p>
<p><small>Проверка обновляется автоматически каждые 30 секунд, пока страница открыта. При закрытии приложения опрос прекращается; при следующем открытии проверка запускается снова. Полный текст консоли остаётся в журнале соответствующего запуска GitHub Actions.</small></p>
</section>
<section class="status-summary" aria-label="План работ">
<h2>План работ по фактическому состоянию</h2>
<ol>
<li><strong>Независимая сборка и проверка Cloudflare Worker.</strong> Worker собирается отдельно от Pages, но его asset/runtime release SHA должны совпасть с SHA Pages для одного и того же main commit. Устаревшие события Pages пропускаются, а не трактуются как ошибка новой публикации. <span data-plan-worker data-state="pending">ОЖИДАЕТ · получение результата Actions…</span></li>
<li><strong>Независимый браузерный тест обновления.</strong> Playwright проверяет локальную кнопку обновления без сверки версий Pages и Worker. Android получает версию APK непосредственно из GitHub Releases. <span data-plan-browser data-state="pending">ОЖИДАЕТ · получение результата Actions…</span></li>
<li><strong>Совместимость медиаплеера.</strong> Проверить браузерные и Android-источники воспроизведения; при недоступности конкретного API использовать локальный HTML5 audio/video и нативный Android Media3/ExoPlayer как отдельные адаптеры, без платных SDK и без ломки Core.</li>
<li><strong>Работа без интернета.</strong> Проверить локальный каталог, открытие уже сохранённых фото/документов/медиа и очередь отложенной синхронизации. Облачная копия не должна быть единственным источником пользовательских данных.</li>
<li><strong>Проверка устройств.</strong> После автоматических проверок подтвердить установку поверх предыдущей версии и кнопку обновления на физическом Samsung; эмулятор и CI не заменяют эту проверку.</li>
</ol>
<p>Пункты 3–5 остаются планом, пока не появятся отдельные проверяемые результаты. Успешная сборка не считается подтверждением их работоспособности.</p>
</section>
<section class="status-summary">
<h2>Правило подтверждения</h2>
<p>«Выполнено» означает, что источник действительно ответил и проверка прошла. «Ожидает» означает, что результат ещё не получен. «Сбой» означает подтверждённую ошибку. GitHub Pages и Worker имеют независимые процессы сборки и сетевые пути. Время их завершения может различаться, но release SHA опубликованных артефактов одного main commit должны совпадать. HTTP 200 без совпадения release identity не является подтверждением синхронизации. Android-уведомление об обновлении берёт версию из постоянного GitHub Release APK. Сборка, публикация и физическая проверка устройства учитываются отдельно.</p>
<p><a href="{{ '/updates/' | relative_url }}">Центр обновлений</a> · <a href="{{ '/install/' | relative_url }}">Установка приложения</a> · <a href="{{ '/' | relative_url }}">На главную</a></p>
</section>
<script src="{{ '/assets/js/status-dashboard.js' | relative_url }}?v=20261229-live-sha-parity-2" defer></script>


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
<li><strong>Cloudflare Worker:</strong> сохранить независимый build/deploy, запускать его на каждом push в <code>main</code> через Build watch paths <code>*</code> без исключений; проверять <code>health.ok === true</code> и совпадение commit/runtime/asset SHA. HTTP 200 не подтверждает синхронизацию. <a href="https://github.com/alexsandrkomarov1-wq/-ArtBukaBot-/blob/main/docs/cloudflare-workers-build-trigger-policy.md">Правило триггеров Workers Builds и разбор трёх запусков →</a></li>
<li><strong>Общий Core:</strong> реализовать capability registry/executor, резервирование, единый outbox, конфликт-менеджер, read-back/SHA-256 и паспорт доверия.</li>
</ul>
<p><strong>Архивный срез на 28 декабря (не текущий статус):</strong> общий платформенный выпуск <code>platform-run2366</code> · Android/Desktop <code>1.2.22</code> · Android versionCode <code>102366</code>. Последний проверенный main commit <code>0970ece77655b7699d4063dc8b354e5a53553d02</code>: Pages build/deploy #4804, backend tests #4888, Main stability audit #2927, agent self-test #4001 и platform installers #2663 завершились success. Отдельная публикация Ирочки Windows + Android прошла в run #2663; физическая установка на Samsung M55 не подтверждена. Аналитика посещаемости и её подключение к ИИ не реализованы; подробности приведены в аудите выше.</p>
<p><a href="{{ '/platform-readiness/' | relative_url }}">Полный отчёт: готовность и незавершённые работы по каждой платформе →</a></p>
</section>

<p><strong>Версия отчёта:</strong> KCORE-PLATFORM-READINESS-2026-12-28 · Правило триггеров Cloudflare: <code>docs/cloudflare-workers-build-trigger-policy.md</code> · Реестр возможностей: <code>CORE/registries/platform_capability_registry.json</code> (декларативный контракт, не runtime-диспетчер). Историческая ревизия исходников отчёта: 4881fac4cce21ed0e14d3c219087b744a96eb14a. Текущие статусы и SHA берутся только из динамических карточек выше.</p>


## Android KOMAROVA_CORE 1.2.25 release request · 2026-12-28

The Android package identity remains `org.komarova.core`. The current main source declares Android `versionName = "1.2.25"`; the prior published Android package was 1.2.24 (platform-run2575). The Windows 1.2.25 installer and standalone Irochka 0.2.19 are separate products and are not substitutes for the Android KOMAROVA_CORE APK. This commit requests the signed Android-only publication pipeline using the existing owner signing certificate check. Publication is not considered complete until GitHub Actions succeeds and a permanent Android APK release asset is verified. Physical installation on Samsung M55 remains a separate device-side check.
