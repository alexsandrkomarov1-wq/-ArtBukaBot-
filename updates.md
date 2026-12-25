---
layout: default
title: Обновления KOMAROVA_CORE
permalink: /updates/
description: Автоматическая проверка версии, публикации, сборок и доступности KOMAROVA_CORE для Windows, Android, Apple и браузера.
---
<link rel="stylesheet" href="{{ '/assets/css/release-dashboard.css' | relative_url }}?v=20261223-release-dashboard-2">
<section class="page-heading">
<p class="eyebrow">KOMAROVA_CORE · ЦЕНТР ОБНОВЛЕНИЙ</p>
<h1>Версии и <span>состояние.</span></h1>
<p class="lead">Страница автоматически сверяет Pages, Cloudflare Worker, последние GitHub Actions и матрицу платформ. Результаты проверок не заменяются ручными обещаниями.</p>
<p><strong>Единый источник кода:</strong> <code>main</code> · <span data-checked-at>Проверка ещё не запускалась.</span></p>
<p><strong>Платформенные выпуски:</strong> <a href="https://github.com/alexsandrkomarov1-wq/-ArtBukaBot-/releases">все опубликованные GitHub Releases</a> · <a href="https://github.com/alexsandrkomarov1-wq/-ArtBukaBot-/releases/latest">последний GitHub Release</a>. Версия считается актуальной только после проверки опубликованных артефактов и их исходного commit. Android обновляется только подписанным APK с прежним сертификатом и подтверждением пользователя; Windows Desktop — отдельным установщиком; браузерная PWA — только файлами сайта.</p>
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
<section class="release-check" aria-labelledby="local-runtime-heading"><h3 id="local-runtime-heading">Локальная диагностика Windows</h3><p id="assistant-local-runtime" data-local-runtime>GPU и состояние локальной модели проверяются только внутри Windows-приложения. Ускорение инференса GPU не считается подтверждённым без ответа сервера модели.</p></section>
<div class="release-actions-list" data-actions-list><p>Загружаем результаты GitHub Actions…</p></div>
<h2>3. Поддержка платформ</h2>
<div class="release-platform-grid">
<article class="release-platform"><h3>Windows</h3><span data-platform="windows" data-state-label>НЕ ВЫПОЛНЕНО</span><p>Windows x64. Проверяется наличие актуального установщика и его подпись. Неподписанный CI-пакет не считается готовым к безопасному выпуску.</p></article>
<article class="release-platform"><h3>Android</h3><span data-platform="android" data-state-label>НЕ ВЫПОЛНЕНО</span><p>APK с подписью. Физическая установка, обновление поверх прежней версии и сохранность данных требуют отдельной проверки на Samsung M55.</p></article>
<article class="release-platform"><h3>Apple</h3><span data-platform="apple" data-state-label>НЕ ВЫПОЛНЕНО</span><p>Веб-приложение доступно через Safari и «На экран Домой». Нативная сборка iOS/iPadOS/macOS не подтверждена.</p></article>
<article class="release-platform"><h3>Браузер / PWA</h3><span data-platform="web" data-state-label>НЕ ВЫПОЛНЕНО</span><p>Веб-версия и PWA. Автоматическая проверка публикации не заменяет тест на устройстве пользователя.</p></article>
</div>
<h2>4. Два независимых принципа развития KOMAROVA_CORE</h2>
<section class="release-check-grid" aria-label="Независимые контуры развития">
<article class="release-check">
<h3>А. Независимость разработки от ИИ-моделей</h3>
<p><strong>Открытые модели обеспечивают независимость приложения, но не ограничивают развитие самой программы.</strong> Локальные, облачные, открытые и будущие собственные модели подключаются через единый сменяемый интерфейс и адаптеры.</p>
<p>Ни одна модель, локальный runtime, облачный поставщик или доступность ИИ внутри приложения не является условием для проектирования, написания, проверки, исправления и выпуска кода KOMAROVA_CORE. Программа должна продолжать развиваться и работать при полном отключении всех ИИ-функций.</p>
<p>Разработка самой программы и ИИ-функции внутри приложения — разные контуры. Их нельзя объединять в обязательную зависимость.</p>
</article>
<article class="release-check">
<h3>Б. Независимый контур выпуска и публикации</h3>
<p><strong>Cloudflare должен получать и публиковать новый артефакт, собранный из актуального коммита GitHub main.</strong> Успех старой сборки, наличие старой версии на сайте или зелёный статус отдельного workflow не доказывают выпуск нового артефакта.</p>
<p>Для каждого выпуска фиксируются исходный commit SHA, идентификатор и контрольная сумма артефакта, результат сборки, результат публикации и внешняя проверка версии. GitHub Pages и Cloudflare Worker проверяются независимо, затем сравниваются их project UID и commit SHA.</p>
<p>Если Pages и Worker показывают разные коммиты, новый артефакт не опубликован на одной из площадок или его идентичность не подтверждена, публикационный контур получает статус «СБОЙ» либо «НЕ ВЫПОЛНЕНО» по фактическому результату. Подменять этот результат успешной сборкой запрещено.</p>
</article>
</section>
<h2>5. Непрерывная лаборатория разработки и самопроверки</h2>
<p>Рабочий цикл KOMAROVA_CORE — непрерывная проверяемая лаборатория, а не отчёт по обещаниям. После каждого изменения система должна:</p>
<ol>
<li>проверить актуальность исходного commit в <code>main</code> и область затронутых компонентов;</li>
<li>выполнить профильные тесты, регрессионные проверки и независимый аудит самого изменения;</li>
<li>собрать артефакты из того же commit и проверить их целостность, подписи и контрольные суммы;</li>
<li>опубликовать новый Pages-артефакт и отдельно выполнить Cloudflare Worker deploy из точного артефакта этого выпуска;</li>
<li>внешне прочитать release identity на обеих площадках, сравнить SHA и проверить ключевые маршруты;</li>
<li>повторить проверку после исправлений, не выдавая запуск теста за его успешное завершение;</li>
<li>сохранить доказательства: commit, workflow/run, артефакт, checksum, deployed SHA, время проверки и ограничения проверки.</li>
</ol>
<p>ИИ обязан перепроверять собственные выводы по исходным файлам, журналам и опубликованным ответам. При противоречии источников статус понижается до неподтверждённого или сбойного; догадки и устаревшие сведения не становятся фактами.</p>
<p>Платформенные статусы Windows, Android, Apple и Browser/PWA рассчитываются только по свежим проверкам соответствующего артефакта и его критериев приёмки. Сборка не доказывает установку; подпись не доказывает обновление поверх старой версии; доступность PWA не доказывает нативную сборку Apple. Физические тесты отмечаются выполненными только при наличии фактического результата с устройства.</p>
<h2>6. Правило отметок</h2>
<ul class="release-legend">
<li><strong>ВЫПОЛНЕНО</strong> — автоматическая проверка получила подтверждённый успешный результат.</li>
<li><strong>НЕ ВЫПОЛНЕНО</strong> — проверка ожидает выполнения, результат отсутствует или необходим физический тест.</li>
<li><strong>СБОЙ</strong> — проверка завершилась ошибкой, получен неуспешный HTTP-ответ или GitHub Actions сообщил failure.</li>
</ul>
<p class="release-note">Проверки выполняются при открытии страницы и по кнопке «Проверить сейчас». Дата и время последней проверки показываются отдельно. Эта панель не может подтвердить физическую установку на вашем устройстве без фактического теста на нём.</p>
<p><a href="{{ '/status/' | relative_url }}">Подробный технический статус</a> · <a href="{{ '/install/' | relative_url }}">Установка приложения</a> · <a href="{{ '/' | relative_url }}">На главную</a></p>
</section>
<script src="{{ '/assets/js/release-dashboard.js' | relative_url }}?v=20261223-release-dashboard-3" defer></script>
<script src="{{ '/assets/js/desktop-runtime-diagnostics.js' | relative_url }}?v=20261225-local-runtime-diagnostics-1" defer></script>
