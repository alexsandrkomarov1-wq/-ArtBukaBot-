---
layout: default
title: Облако и настройки · KOMAROVA_CORE
permalink: /settings/
description: Управление подключениями, хранилищами, профилем устройства и восстановлением KOMAROVA_CORE.
---
<section class="page-heading">
<p class="eyebrow">KOMAROVA_CORE · УПРАВЛЕНИЕ</p>
<h1>Облако и <em>настройки.</em></h1>
<p class="lead">Центр управления подключениями, параметрами приложения и восстановлением. Состояние каждого внешнего сервиса показывается только после фактической проверки.</p>
</section>
<section class="kc-device-settings" aria-labelledby="kc-device-settings-title">
<style>
.kc-device-settings{margin:1.5rem 0 2rem;padding:1.2rem;border:1px solid var(--line,#ded6ca);border-radius:18px;background:var(--paper,#faf7f2)}
.kc-device-settings h2{margin-top:0}
.kc-device-settings__row{display:flex;flex-wrap:wrap;align-items:center;gap:.8rem}
.kc-device-settings select{min-height:44px;max-width:100%;padding:.55rem .8rem;border:1px solid #cfc3d6;border-radius:10px;background:#fff;color:#29242b}
.kc-device-settings__status{margin:.75rem 0 0;color:var(--muted,#655d63);line-height:1.55}
</style>
<h2 id="kc-device-settings-title">Адаптация под устройство</h2>
<p>Приложение подбирает нагрузку автоматически по ширине рабочего окна и доступным системным признакам. Подпись ширины окна не определяет физический тип устройства. Выбранный вручную режим сохраняется только на этом устройстве и в этом приложении или браузере.</p>
<div class="kc-device-settings__row">
<label for="kc-device-mode"><strong>Режим работы</strong></label>
<select id="kc-device-mode">
<option value="auto">Авто · подстройка устройства</option>
<option value="economy">Экономия · меньше анимации и загрузок</option>
<option value="maximum">Максимум · повышенное качество</option>
</select>
</div>
<p class="kc-device-settings__status" id="kc-device-status" role="status" aria-live="polite">Определяем возможности устройства…</p>
</section>
<section class="kc-home-grid" aria-label="Облачные сервисы и управление">
<a class="kc-home-card" href="{{ '/media/#archive-storage' | relative_url }}"><strong>Google Drive</strong><span>Семейная папка и отдельные копии материалов.</span><small>Перейти к настройке ↗</small></a>
<a class="kc-home-card" href="{{ '/media/#archive-storage' | relative_url }}"><strong>OneDrive</strong><span>Подключение и проверка доступа Microsoft.</span><small>Перейти к настройке ↗</small></a>
<a class="kc-home-card" href="{{ '/media/#archive-storage' | relative_url }}"><strong>MEGA</strong><span>Внешнее хранилище и ссылки на семейные материалы.</span><small>Перейти к настройке ↗</small></a>
<a class="kc-home-card" href="{{ '/account/' | relative_url }}"><strong>Личный кабинет</strong><span>Внешние сервисы, почта и настройки доступа.</span><small>Открыть кабинет ↗</small></a>
</section>
<p class="kc-home-note">Подключение не считается рабочим по одному названию провайдера. Требуется успешная авторизация и проверка чтения/записи.</p>

<section class="kc-storage-panel" aria-labelledby="kc-storage-title">
<style>
.kc-storage-panel{margin:2rem 0;padding:1.35rem;border:1px solid var(--line,#ded6ca);border-radius:18px;background:var(--paper,#faf7f2)}
.kc-storage-panel h2{margin-top:0}
.kc-storage-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(190px,1fr));gap:.8rem;margin:1rem 0}
.kc-storage-metric{padding:1rem;border:1px solid #ded6ca;border-radius:13px;background:#fff}
.kc-storage-metric strong{display:block;font-size:1.25rem;overflow-wrap:anywhere}
.kc-storage-metric small{color:var(--muted,#655d63)}
.kc-storage-actions{display:flex;flex-wrap:wrap;gap:.7rem;margin:1rem 0}
.kc-storage-button{display:inline-flex;align-items:center;justify-content:center;min-height:44px;padding:.65rem 1rem;border-radius:11px;border:1px solid #b9a9c5;background:#f0e9f5;color:#30243a;font-weight:700;text-decoration:none;cursor:pointer}
.kc-storage-button--danger{background:#fff0e8;border-color:#d8a78d;color:#783b20}
.kc-storage-button:disabled{opacity:.55;cursor:wait}
.kc-storage-status{padding:.8rem 1rem;border-radius:10px;background:#f2edf5;line-height:1.5}
.kc-storage-note{font-size:.92rem;line-height:1.55}
</style>
<h2 id="kc-storage-title">Хранилище и обслуживание</h2>
<p>Статистика показывает данные, которые действительно доступны этому браузеру, и публичную выборку GitHub Actions. Полный размер GitHub Actions и результат серверной очистки фиксируются в отчёте рабочего процесса. Личные файлы, семейный архив и опубликованные Releases не входят в очистку.</p>
<div class="kc-storage-grid">
<div class="kc-storage-metric"><small>GitHub Actions · всего артефактов</small><strong id="kc-storage-github-count">Загрузка…</strong><small id="kc-storage-github-sample">Размер выборки: …</small></div>
<div class="kc-storage-metric"><small>Кэш KOMAROVA_CORE в браузере</small><strong id="kc-storage-browser-cache">Загрузка…</strong><small>Хранилищ: <span id="kc-storage-browser-cache-count">…</span></small></div>
<div class="kc-storage-metric"><small>Использовано хранилища этого сайта</small><strong id="kc-storage-origin-usage">Загрузка…</strong><small>Доля квоты: <span id="kc-storage-origin-percent">…</span></small></div>
<div class="kc-storage-metric"><small>Квота браузера для сайта</small><strong id="kc-storage-origin-quota">Загрузка…</strong><small id="kc-storage-github-status">Проверяем GitHub…</small></div>
<div class="kc-storage-metric"><small>Кэш настольной программы</small><strong id="kc-storage-desktop-cache">Проверяем…</strong><small id="kc-storage-desktop-path">Путь кэша приложения</small></div>
</div>
<p class="kc-storage-status" id="kc-storage-status" role="status" aria-live="polite">Собираем статистику…</p>
<div class="kc-storage-actions">
<button class="kc-storage-button" id="kc-storage-refresh" type="button">Обновить статистику</button>
<button class="kc-storage-button kc-storage-button--danger" id="kc-storage-clear-cache" type="button">Очистить кэш браузера и программы</button>
<a class="kc-storage-button" href="https://github.com/alexsandrkomarov1-wq/-ArtBukaBot-/actions/workflows/cleanup-old-actions.yml">Запустить ручную очистку GitHub Actions ↗</a>
<a class="kc-storage-button" href="https://github.com/alexsandrkomarov1-wq/-ArtBukaBot-/actions/workflows/cleanup-old-actions.yml">Отчёты и аналитика ↗</a>
</div>
<p class="kc-storage-note"><strong>Как запустить:</strong> откройте «Запустить ручную очистку GitHub Actions» и нажмите <em>Run workflow</em>. Флажок <code>force_cleanup</code> включает усиленный режим: только отдельные Actions artifacts старше 6 часов, сохраняя последний завершённый запуск каждого workflow. Плановый режим запускается каждые 6 часов, удаляет артефакты старше 24 часов и сохраняет последний завершённый запуск. Если у успешного запуска платформенной сборки уже есть проверенный постоянный GitHub Release с тем же номером запуска, его временные artifacts могут удаляться сразу после подтверждения Release.</p>
<p class="kc-storage-note"><strong>Автоматический откат и аварийная пауза:</strong> если метаданные неполны, API возвращает ошибку, сопоставление артефакта с запуском не удаётся или в пакете нет безопасных кандидатов при остатке выше 450 МиБ, система автоматически включает защитную блокировку <code>KCORE_STORAGE_CLEANUP_PAUSED</code>. Следующие запуски ничего не удаляют. После проверки отчёта вручную запустите workflow с флажком <code>resume_cleanup</code>, чтобы снять блокировку. Один пакет ограничен 100 артефактами и 5 ГиБ; более крупный список разбивается на следующие запуски. При 450 МиБ запуск завершается критической ошибкой только если безопасные кандидаты исчерпаны. Архивы восстановления защищены, пока постоянная копия не подтверждена в GitHub Release. После проверки Release временные копии из Actions удаляются; сам Release не удаляется. Возврат правил останавливает будущие удаления, но не восстанавливает уже удалённые временные артефакты, поэтому опубликованные релизы и резервные копии остаются вне зоны очистки.</p>
<p class="kc-storage-note"><strong>Пороги GitHub Actions:</strong> предупреждение от 350 МиБ, критический уровень и автоматическая пауза от 450 МиБ. Ориентир квоты GitHub Free: 500 МБ; фактическое потребление нужно сверять с GitHub Billing. Архивы восстановления защищены, пока постоянная копия не подтверждена в GitHub Release. После проверки Release временные копии из Actions удаляются, чтобы не расходовать квоту. Между этими порогами очистка продолжает удалять только безопасные старые Actions artifacts по установленным правилам. Статистика в браузере относится только к текущему сайту на этом устройстве. Google Drive, OneDrive, MEGA и другие облака не сканируются без авторизации и отдельного подключения. Данные chatgpt.com и серверное хранилище ChatGPT не доступны KOMAROVA_CORE для измерения или очистки.</p>
<p class="kc-storage-note"><strong>Защита:</strong> кнопка выше удаляет только Cache Storage приложения в текущем браузере. Она не очищает cookies, localStorage, IndexedDB, документы, фотографии, загруженные модели, папки на диске, облачные файлы или резервные копии.</p>
</section>
<script src="{{ '/assets/js/storage-maintenance.js' | relative_url }}?v=20261223-storage-panel-2" defer></script>

<section class="kc-recovery-panel" aria-labelledby="kc-recovery-title">
<style>
.kc-recovery-panel{margin:2.5rem 0;padding:1.4rem;border:1px solid var(--line,#ded6ca);border-radius:18px;background:var(--paper,#faf7f2)}
.kc-recovery-panel h2{margin-top:0}
.kc-recovery-actions{display:flex;flex-wrap:wrap;gap:.8rem;margin:1rem 0}
.kc-recovery-button{display:inline-flex;align-items:center;justify-content:center;min-height:46px;padding:.7rem 1.1rem;border-radius:12px;font-weight:700;text-decoration:none;border:1px solid transparent}
.kc-recovery-button--green{background:#247447;color:#fff}
.kc-recovery-button--yellow{background:#f2d36b;color:#30260a;border-color:#c5a63e}
.kc-recovery-note{font-size:.94rem;line-height:1.55}
.kc-recovery-steps{padding-left:1.25rem}
.kc-recovery-steps li{margin:.35rem 0}
</style>
<h2 id="kc-recovery-title">Контрольная точка и восстановление</h2>
<p><strong>Последний опубликованный комплект для всех платформ:</strong> Android 1.2.16 (versionCode 101810), Windows Desktop 1.2.16, Linux и macOS arm64, выпуск <code>platform-run1810</code> от 23.12.2026. Исходный commit: <code>67d648171fc7d0eff7c624dd466d6949cac6b848</code>. Публикация комплекта не подтверждает установку или запуск на каждом устройстве.</p>
<p><strong>Более позднее отдельное обновление Android:</strong> Android 1.2.16 (versionCode 101812), выпуск <code>android-v1.2.16-code101812-run1812</code>. Это отдельный APK, а не новый общий комплект Windows/Android.</p>
<p><strong>Отдельная контрольная точка восстановления:</strong> выпуск <code>platform-run1343</code> от 19.12.2026, Android 1.2.3 (versionCode 101343), Windows 1.2.4. Она сохранена как прежняя точка возврата и намеренно не переименована в текущую версию.</p>
<div class="kc-recovery-actions">
<a class="kc-recovery-button kc-recovery-button--green" href="https://github.com/alexsandrkomarov1-wq/-ArtBukaBot-/releases/tag/platform-run1343">Контрольная точка восстановления · 1343 ↗</a>
<a class="kc-recovery-button kc-recovery-button--yellow" href="https://github.com/alexsandrkomarov1-wq/-ArtBukaBot-/releases/tag/platform-run1810">Текущий опубликованный комплект · 1810 ↗</a>
</div>
<p class="kc-recovery-note">Наличие нового выпуска не должно удалять программу, локальные файлы или семейный архив. Контрольная точка 1343 остаётся отдельной возможностью возврата.</p>
<h3 id="offline-restore-algorithm">Если интернет недоступен</h3>
<ol class="kc-recovery-steps">
<li>Подключить локальный диск <code>E:</code> и проверить, что это диск KOMAROVA_CORE, а не другой накопитель.</li>
<li>Найти заранее сохранённый установочный комплект контрольной точки 1343. Ожидаемая папка для локального комплекта: <code>E:\KOMAROVA_CORE\Recovery\platform-run1343\</code>.</li>
<li>Сверить файл с <code>SHA256SUMS.txt</code> или контрольной суммой из журнала выпуска. При несовпадении не запускать установщик.</li>
<li>Установить программу поверх/рядом только после проверки совместимости; не удалять старую рабочую установку и не перезаписывать данные.</li>
<li>Восстановить архив в отдельную временную папку, проверить содержимое и контрольные суммы, затем подключить его к программе.</li>
</ol>
<p class="kc-recovery-note"><strong>Известные локальные материалы:</strong> резервная копия Android release keystore ранее зафиксирована по пути <code>E:\KOMAROVA_CORE\backup\KOMAROVA_CORE-release.jks</code>; каталог Android предназначен для комплектов в <code>E:\KOMAROVA_CORE\Android\</code>. Наличие полного установочного комплекта 1343 в папке Recovery пока не подтверждено. Ключи и пароли не размещать в GitHub.</p>
<p class="kc-recovery-note"><strong>Важно:</strong> локальная автономная процедура описана как алгоритм, а не как уже проверенная автоматическая функция этой страницы. До восстановления не форматировать диск, не удалять резервные копии и не запускать очистку.</p>
</section>
<script src="{{ '/assets/js/device-profile-settings.js' | relative_url }}?v=20261223-device-profile-settings-2" defer></script>
