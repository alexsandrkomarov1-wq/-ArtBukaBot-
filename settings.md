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
