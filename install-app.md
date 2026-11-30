---
layout: default
title: Установить приложение Ира Комарова
permalink: /install/
description: Установка семейного приложения Ира Комарова на iPhone, Android и Windows.
lang: ru
---
<section class="pwa-install-page">
  <div class="pwa-brand-card">
    <img src="{{ '/assets/icons/ira-komarova.svg' | relative_url }}" alt="Иконка Ира Комарова">
    <div><p class="eyebrow">СЕМЕЙНОЕ ПРОСТРАНСТВО</p><h1>Ира Комарова</h1><p>KOMAROVA_CORE · твои семейные истории и воспоминания</p></div>
  </div>
  <div class="pwa-install-actions">
    <button class="pwa-install-button" type="button" data-pwa-install disabled>Установить приложение</button>
    <span class="pwa-install-status" data-pwa-status role="status" aria-live="polite">Проверяем возможность установки в этом браузере…</span>
  </div>
  <div class="pwa-platform-grid">
    <article class="pwa-platform-card">
      <h2>iPhone · добавить на экран Домой</h2>
      <ol>
        <li>Откройте эту страницу в браузере Safari на iPhone.</li>
        <li>Нажмите кнопку «Поделиться» в нижней части экрана (квадрат со стрелкой вверх).</li>
        <li>Прокрутите меню и выберите «На экран Домой».</li>
        <li>Проверьте название «Ира Комарова». Если доступен переключатель «Открывать как веб-приложение», включите его, затем нажмите «Добавить».</li>
        <li>На главном экране появится отдельный значок. Запускайте приложение с него.</li>
      </ol>
      <p>Если пункта «На экран Домой» нет, проверьте, что страница открыта в Safari, а не во встроенном окне другого приложения. Названия пунктов могут немного различаться в версиях iOS.</p>
    </article>
    <article class="pwa-platform-card">
      <h2>Android · значок на телефоне</h2>
      <ol>
        <li>Откройте сайт в системном браузере телефона.</li>
        <li>Откройте меню браузера и найдите «Добавить на главный экран» или «Установить приложение».</li>
        <li>Подтвердите добавление ярлыка «Ира Комарова».</li>
      </ol>
      <p>На HarmonyOS NEXT поддержка PWA зависит от браузера и версии системы.</p>
    </article>
    <article class="pwa-platform-card">
      <h2>Windows · веб-приложение</h2>
      <ol>
        <li>Откройте сайт в Microsoft Edge или другом совместимом браузере.</li>
        <li>В меню браузера выберите установку сайта как приложения или создание ярлыка.</li>
        <li>Windows добавит отдельный значок «Ира Комарова».</li>
      </ol>
    </article>
    <article class="pwa-platform-card">
      <h2>Windows · настольная программа</h2>
      <ol>
        <li>Скачайте архив установщика из сборки проекта.</li>
        <li>Распакуйте ZIP и запустите установщик.</li>
        <li>После установки ярлык будет называться «Ира Комарова · KOMAROVA_CORE».</li>
      </ol>
      <p><a href="https://github.com/alexsandrkomarov1-wq/-ArtBukaBot-/actions/workflows/desktop-windows.yml">Открыть сборки Windows ↗</a></p>
    </article>
  </div>
  <aside class="pwa-note">
    <strong>Важно:</strong> на iPhone это устанавливаемое веб-приложение (PWA), а не отдельная программа из App Store. Для работы разделов, которые обращаются к семейному архиву или серверу, потребуется интернет. Полный автономный режим и нативное iOS-приложение пока не реализованы.
  </aside>
  <aside class="pwa-note">
    <strong>Для использования в Китае:</strong> доступность GitHub Pages и внешнего API необходимо проверить в фактической мобильной сети. Не загружайте личные фото, документы и точную геолокацию до проверки региона хранения данных и условий трансграничной обработки.
  </aside>
  <p><a href="{{ '/zh-cn/' | relative_url }}">中文说明 · 中国大陆使用指南</a></p>
  <a class="pwa-back-link" href="{{ '/' | relative_url }}">← Вернуться на главную</a>
</section>
