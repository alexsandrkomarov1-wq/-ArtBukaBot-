---
layout: default
title: Установить приложение
permalink: /install/
description: Установка приложения Артём Булаков на Android и Windows.
---
<section class="pwa-install-page">
  <div class="pwa-brand-card">
    <img src="{{ '/assets/icons/artem-bulakov.svg' | relative_url }}" alt="Иконка Артём Булаков">
    <div><p class="eyebrow">ВАШЕ ПРИЛОЖЕНИЕ</p><h1>Артём Булаков</h1><p>KOMAROVA_CORE · семейное цифровое пространство</p></div>
  </div>
  <div class="pwa-install-actions">
    <button class="pwa-install-button" type="button" data-pwa-install disabled>Установить приложение</button>
    <span class="pwa-install-status" data-pwa-status role="status" aria-live="polite">Проверяем возможность установки в этом браузере…</span>
  </div>
  <div class="pwa-platform-grid">
    <article class="pwa-platform-card">
      <h2>Android · значок на телефоне</h2>
      <ol><li>Откройте эту страницу в Google Chrome на телефоне.</li><li>Нажмите меню браузера <strong>⋮</strong>.</li><li>Выберите <strong>«Установить приложение»</strong> или <strong>«Добавить на главный экран»</strong>.</li><li>Подтвердите установку. Значок <strong>«Артём Булаков»</strong> появится среди приложений или на главном экране.</li></ol>
    </article>
    <article class="pwa-platform-card">
      <h2>Windows · веб-приложение</h2>
      <ol><li>Откройте сайт в Microsoft Edge или Google Chrome.</li><li>Нажмите кнопку установки в адресной строке либо меню браузера.</li><li>Выберите <strong>«Установить сайт как приложение»</strong>.</li><li>Windows добавит отдельный запуск и значок приложения.</li></ol>
    </article>
    <article class="pwa-platform-card">
      <h2>Windows · настольная программа</h2>
      <ol><li>Скачайте установщик Windows из сборки проекта по ссылке ниже.</li><li>Запустите файл установки и подтвердите установку.</li><li>В меню «Пуск» и на рабочем столе появится ярлык <strong>«Артём Булаков · KOMAROVA_CORE»</strong>.</li></ol>
      <p><a href="https://github.com/alexsandrkomarov1-wq/-ArtBukaBot-/actions/workflows/desktop-windows.yml">Открыть сборки Windows на GitHub ↗</a></p>
    </article>
  </div>
  <p class="pwa-note"><strong>Важно:</strong> установка значка на Android создаёт веб-приложение (PWA), а не отдельное нативное Android-приложение CameraX. Для запуска нужен интернет. Эта установка сама по себе не включает синхронизацию Windows с облачным архивом.</p>
  <a class="pwa-back-link" href="{{ '/' | relative_url }}">← Вернуться на главную</a>
</section>
