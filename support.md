---
layout: default
title: Помощь и устранение неполадок
permalink: /support/
description: Понятная помощь для Иры, диагностика KOMAROVA_CORE, загрузка пакетов и контакты поддержки.
---
<style>
.support-actions{display:flex;flex-wrap:wrap;gap:.65rem;margin:1rem 0}
.support-action{display:inline-flex;align-items:center;justify-content:center;min-height:42px;padding:.65rem 1rem;border-radius:11px;background:#314b62;color:#fff!important;text-decoration:none!important;font-weight:700;border:1px solid #263d52}
.support-action:hover{background:#263d52}
.support-action:focus-visible{outline:3px solid #c7a76c;outline-offset:3px}
.support-link-list{display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:.65rem;list-style:none;padding:0}
.support-link-list li{padding:.75rem .9rem;border:1px solid rgba(80,100,120,.2);border-radius:11px;background:rgba(255,255,255,.7)}
.support-link-list a{font-weight:700}
</style>
<section class="page-heading">
<p class="eyebrow">KOMAROVA_CORE · ПОМОЩЬ</p>
<h1>Если что-то <span>не работает.</span></h1>
<p class="lead">Эта страница предназначена для обычного пользователя. Она помогает понять, что можно сделать самостоятельно, где посмотреть состояние приложения и как передать разработчику сведения об ошибке.</p>
</section>

<section class="status-summary">
<h2>Быстрые действия</h2>
<div class="support-actions">
<a class="support-action" href="{{ '/status/' | relative_url }}#live-diagnostics">Живая диагностика и обходной путь</a>
<a class="support-action" href="{{ '/status/' | relative_url }}">Состояние системы</a>
<a class="support-action" href="{{ '/assistant/' | relative_url }}">Голосовой помощник</a>
<a class="support-action" href="{{ '/updates/' | relative_url }}">Центр обновлений</a>
<a class="support-action" href="{{ '/downloads/' | relative_url }}">Все загрузки</a>
<a class="support-action" href="https://github.com/alexsandrkomarov1-wq/-ArtBukaBot-/releases/tag/platform-run1516">Релиз Android 1.2.9</a>
<a class="support-action" href="https://github.com/alexsandrkomarov1-wq/-ArtBukaBot-/releases/download/platform-run1516/Ira-Komarova-Android-Release.apk">Скачать APK для Android</a>
<a class="support-action" href="https://github.com/alexsandrkomarov1-wq/-ArtBukaBot-/actions">Проверки и сборки</a>
<a class="support-action" href="https://github.com/alexsandrkomarov1-wq/-ArtBukaBot-/issues/new?title=KOMAROVA_CORE%3A%20%D0%9E%D1%88%D0%B8%D0%B1%D0%BA%D0%B0%20%D0%B2%20%D0%BF%D1%80%D0%B8%D0%BB%D0%BE%D0%B6%D0%B5%D0%BD%D0%B8%D0%B8">Сообщить об ошибке</a>
</div>
</section>

<section class="prose">
<h2>1. Что можно попробовать самостоятельно</h2>
<ol>
<li><strong>Страница не открывается.</strong> Проверьте подключение к интернету, закройте приложение полностью и откройте снова. Не очищайте данные приложения и браузера: там могут храниться локальные материалы.</li>
<li><strong>Кнопка не отвечает.</strong> Один раз перезапустите приложение. Если ошибка повторяется, запишите название раздела и точное действие, после которого она появилась.</li>
<li><strong>Не загружается фото или документ.</strong> Проверьте разрешение на доступ к выбранным файлам. Не удаляйте исходник и не переносите его, пока не убедитесь, что копия сохранена.</li>
<li><strong>Не появляется обновление.</strong> Откройте «Состояние системы» и «Центр обновлений». Сверьте номер версии с опубликованным GitHub Release. Не устанавливайте APK поверх приложения, если система сообщает о несовпадении подписи.</li>
<li><strong>Не удаётся отправить пакет.</strong> Используйте только опубликованную ссылку из раздела «Официальные пакеты» ниже. Сначала дождитесь окончания загрузки файла, затем передайте сам файл или ссылку Ире. Не переименовывайте APK и не пересылайте файл, если загрузка оборвалась.</li>
</ol>

<h2>2. Как понять, где проблема</h2>
<ul>
<li><strong>GitHub main</strong> — исходный код и изменения.</li>
<li><strong>GitHub Pages</strong> — веб-версия и страницы приложения.</li>
<li><strong>Cloudflare Worker</strong> — сетевой API. Его доступность не доказывает, что облачная синхронизация пользовательских файлов работает.</li>
<li><strong>GitHub Actions</strong> — автоматические сборки и тесты.</li>
<li><strong>GitHub Releases</strong> — только здесь опубликованный установщик считается доступным для постоянной загрузки. Временный Actions Artifact не является опубликованным релизом.</li>
</ul>
<p>Зелёная сборка не означает, что приложение проверено на телефоне. Для каждой платформы отдельно учитываются сборка, публикация, подпись, установка и реальная проверка устройства.</p>

<h2>3. Полезные ссылки</h2>
<ul class="support-link-list">
<li><a href="{{ '/status/' | relative_url }}">Состояние системы</a> — проверка main, Pages, Worker, Actions и APK.</li>
<li><a href="{{ '/platform-readiness/' | relative_url }}">Отчёт готовности платформ</a> — что подтверждено и что ещё не проверено.</li>
<li><a href="{{ '/updates/' | relative_url }}">Центр обновлений</a> — сведения об обновлениях.</li>
<li><a href="{{ '/downloads/' | relative_url }}">Загрузки</a> — официальные установщики и контрольные суммы.</li>
<li><a href="{{ '/install/' | relative_url }}">Инструкция по установке</a> — установка на Android и компьютеры.</li>
<li><a href="{{ '/privacy/' | relative_url }}">Конфиденциальность</a> — правила обращения с личными данными.</li>
<li><a href="{{ '/code-signing-policy/' | relative_url }}">Проверка подписи</a> — как отличать подписанные пакеты от неподписанных.</li>
</ul>

<h2>4. Диагностика Windows</h2>
<p>Команды ниже только читают сведения о системе и доступности сайта. Они не удаляют файлы, не меняют настройки и не отправляют личные данные.</p>
<div class="support-actions"><button type="button" class="support-action" onclick="navigator.clipboard.writeText(document.getElementById(&quot;windows-diagnostics&quot;).innerText)">Скопировать PowerShell-команды</button></div>
<pre id="windows-diagnostics"><code>Write-Host "=== KOMAROVA_CORE diagnostics ==="
Write-Host "Date:" (Get-Date -Format o)
Write-Host "Windows:" (Get-CimInstance Win32_OperatingSystem | Select-Object -ExpandProperty Caption)
Write-Host "App process:"
Get-Process | Where-Object { $_.ProcessName -match "komarova|ira" } | Select-Object ProcessName, Id
Write-Host "Pages:"
try { (Invoke-WebRequest "https://alexsandrkomarov1-wq.github.io/-ArtBukaBot-/" -UseBasicParsing -TimeoutSec 15).StatusCode } catch { $_.Exception.Message }
Write-Host "Worker health:"
try { (Invoke-WebRequest "https://artbukabot.alexsandr-komarov1.workers.dev/health" -UseBasicParsing -TimeoutSec 15).StatusCode } catch { $_.Exception.Message }
Write-Host "Latest releases:"
try { (Invoke-RestMethod "https://api.github.com/repos/alexsandrkomarov1-wq/-ArtBukaBot-/releases/latest").tag_name } catch { $_.Exception.Message }</code></pre>
<p>Скопируйте вывод только после проверки, что в нём нет личных путей или других частных сведений. Не отправляйте пароли, коды подтверждения, токены, ключи подписи, личные фотографии и документы.</p>

<h2>5. Официальные пакеты и передача Ире</h2>
<p>Пакет считается готовым к передаче только после успешной сборки, проверки подписи, публикации в GitHub Releases и сверки контрольной суммы. Пока эти условия не выполнены, не используйте старый APK как замену новой версии.</p>
<p><a href="https://github.com/alexsandrkomarov1-wq/-ArtBukaBot-/releases/tag/platform-run1516">Открыть последний опубликованный релиз</a>. На момент обновления этой страницы последний постоянный релиз — <strong>platform-run1516</strong> (Android 1.2.9, versionCode 101516; Desktop 1.2.9). Новый APK 1.2.9 опубликован в постоянном Release 1516. Перед установкой сверяйте подпись и SHA-256; физическая проверка на Samsung M55 ещё ожидает подтверждения.</p>
<ol>
<li>Откройте последний опубликованный релиз и найдите файл <code>Ira-Komarova-Android-Release.apk</code>.</li>
<li>Скачайте файл полностью. Не используйте временную ссылку на Actions Artifact.</li>
<li>Сверьте SHA-256 с опубликованным файлом <code>SHA256SUMS.txt</code> или с digest в карточке релиза.</li>
<li>Передайте Ире APK или ссылку на конкретный Release. Ссылка предпочтительнее: так можно повторно скачать тот же проверяемый пакет.</li>
<li>На телефоне Иры устанавливайте обновление поверх старого приложения только если подпись совпадает. Не удаляйте прежнюю версию для обхода ошибки подписи: это может удалить локальные данные.</li>
<li>После установки проверьте запуск, вход в основные разделы и сохранность локального архива.</li>
</ol>

<h2>6. Контакты поддержки</h2>
<p>Отдельный публичный адрес электронной почты или телефон поддержки в подтверждённых материалах проекта не указан. Я не буду придумывать контактные данные. Рабочий канал для сообщений о неисправностях — <a href="https://github.com/alexsandrkomarov1-wq/-ArtBukaBot-/issues/new">форма GitHub Issues</a>. Для обращения укажите модель устройства, версию приложения, название вкладки, что нажали и что произошло. Не публикуйте приватные семейные материалы и секреты.</p>
<p>Для срочной семейной передачи пакета используйте прямую ссылку на конкретный GitHub Release и личный канал связи семьи. GitHub Issues предназначен для технического сообщения, а не для отправки семейных файлов.</p>

<h2>7. Семейное распространение</h2>
<p>KOMAROVA_CORE — личный семейный проект. Приложение не продаётся, платный доступ и подписка не предлагаются. Для семьи пакеты передаются напрямую через постоянные GitHub Releases. Регистрация в Google Play или App Store не является целью и не нужна для прямой семейной установки.</p>
<p>Для передачи используйте только опубликованный Release, проверяйте SHA-256 и подпись Android APK. Не отправляйте временные Actions Artifacts и не удаляйте прежнюю установку для обхода несовпадения подписи. Нативный iOS IPA отдельно не подтверждён; Safari/PWA не следует называть нативным приложением.</p>
</section>
