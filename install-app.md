---
layout: default
title: Установить приложение KOMAROVA_CORE
permalink: /install/
description: Установка семейного приложения Ира Комарова на iPhone, Android и Windows.
lang: ru
---
<section class="pwa-install-page">
  <div class="pwa-brand-card">
    <img src="{{ '/assets/icons/ira-komarova.svg' | relative_url }}" alt="Иконка Ира Комарова">
    <div><p class="eyebrow">СЕМЕЙНОЕ ПРОСТРАНСТВО</p><h1>Ира Комарова</h1><p>KOMAROVA_CORE · семейные истории и воспоминания</p></div>
  </div>
  <div class="pwa-install-actions" aria-label="Установка веб-приложения">
  <button type="button" class="pwa-install-button" data-pwa-install>Установить KOMAROVA_CORE на телефон</button>
  <p class="pwa-install-status" data-pwa-status role="status" aria-live="polite">Проверяем возможность установки…</p>
  <div class="pwa-install-help" data-pwa-help hidden><strong>Android · Samsung</strong><ol><li>Открой сайт в Chrome, не во встроенном окне мессенджера.</li><li>Нажми меню ⋮.</li><li>Выбери «Установить приложение» или «Добавить на главный экран».</li><li>Подтверди добавление значка.</li></ol></div>
</div>
<h2>Android · APK</h2>
  <p>Отдельный APK собирается автоматически в GitHub Actions. Откройте сборку <a href="https://github.com/alexsandrkomarov1-wq/-ArtBukaBot-/actions/workflows/platform-installers.yml">Platform installers</a>, выберите последнюю успешную сборку и скачайте артефакт <strong>Android-APK</strong> или общий ZIP. Распакуйте ZIP и установите APK. Это debug-сборка для проверки; перед постоянным распространением нужна защищённая release-подпись.</p>
  <h2>Windows · установщик</h2>
  <p>В общем ZIP находится установщик .exe. Запустите его и следуйте подсказкам.</p>
  <h2>iPhone · добавить на экран Домой</h2>
  <ol>
    <li>Откройте сайт в Safari на iPhone.</li>
    <li>Нажмите «Поделиться».</li>
    <li>Выберите «На экран Домой», затем «Добавить».</li>
  </ol>
  <p>Нативный iOS IPA пока не собирается: для него необходимы macOS/Xcode и подпись Apple. PWA устанавливается без App Store.</p>
  <h2>Общий ZIP</h2>
  <p>После успешного завершения обеих сборок откройте <a href="https://github.com/alexsandrkomarov1-wq/-ArtBukaBot-/actions/workflows/platform-installers.yml">последний запуск Platform installers</a> и скачайте <strong>KOMAROVA_CORE-All-Platform-Installers-ZIP</strong>.</p>
  <p><a href="{{ '/' | relative_url }}">← Вернуться на главную</a></p>
</section>
