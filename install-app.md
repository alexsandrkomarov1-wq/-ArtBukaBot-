---
layout: default
title: Установить приложение Ира Комарова
permalink: /install/
description: Установка семейного приложения Ира Комарова на Android, iPhone и Windows.
lang: ru
---
<section class="pwa-install-page">
  <div class="pwa-brand-card">
    <img src="{{ '/assets/icons/ira-komarova.svg' | relative_url }}" alt="Иконка Ира Комарова">
    <div><p class="eyebrow">СЕМЕЙНОЕ ПРИЛОЖЕНИЕ</p><h1>Ира Комарова</h1><p>KOMAROVA_CORE · семейное цифровое пространство</p></div>
  </div>
  <div class="pwa-install-actions">
    <button class="pwa-install-button" type="button" data-pwa-install disabled>Установить приложение</button>
    <span class="pwa-install-status" data-pwa-status role="status" aria-live="polite">Проверяем возможность установки в этом браузере…</span>
  </div>
  <div class="pwa-platform-grid">
    <article class="pwa-platform-card">
      <h2>Android · значок на телефоне</h2>
      <ol>
        <li>Откройте сайт в системном браузере телефона (например, Huawei Browser, Xiaomi Browser или другом совместимом браузере).</li>
        <li>Откройте меню браузера и найдите «Добавить на главный экран», «Установить приложение» или «Создать ярлык». Название пункта зависит от модели и версии браузера.</li>
        <li>Подтвердите добавление. Значок «Ира Комарова» появится на главном экране, если браузер поддерживает эту функцию.</li>
      </ol>
      <p>В Google Chrome специально заходить не требуется. На HarmonyOS NEXT поддержка полноценной установки PWA зависит от браузера и версии системы; гарантировать её нельзя.</p>
    </article>
    <article class="pwa-platform-card">
      <h2>iPhone · значок на экране</h2>
      <ol>
        <li>Откройте сайт в Safari.</li>
        <li>Нажмите «Поделиться».</li>
        <li>Выберите «На экран Домой» и подтвердите.</li>
      </ol>
    </article>
    <article class="pwa-platform-card">
      <h2>Windows · веб-приложение</h2>
      <ol>
        <li>Откройте сайт в Microsoft Edge или другом браузере, который поддерживает установку сайтов как приложений.</li>
        <li>Откройте меню браузера и выберите установку сайта как приложения или создание ярлыка.</li>
        <li>Windows добавит отдельный значок «Ира Комарова».</li>
      </ol>
    </article>
    <article class="pwa-platform-card">
      <h2>Windows · настольная программа</h2>
      <ol>
        <li>Скачайте архив установщика из сборки проекта по ссылке ниже.</li>
        <li>Распакуйте ZIP и запустите установщик.</li>
        <li>После установки ярлык будет называться «Ира Комарова · KOMAROVA_CORE».</li>
      </ol>
      <p><a href="https://github.com/alexsandrkomarov1-wq/-ArtBukaBot-/actions/workflows/desktop-windows.yml">Открыть сборки Windows на GitHub ↗</a></p>
      <p>GitHub может открываться медленно или нестабильно в материковом Китае. Лучше подготовить установщик заранее и хранить его в надёжном личном месте.</p>
    </article>
  </div>
  <aside class="pwa-note">
    <strong>Важно для Китая:</strong> эта страница переведена частично, но основные разделы приложения пока преимущественно на русском. GitHub Pages, внешнее хранилище и API необходимо проверить из конкретной китайской сети. Не загружайте сюда личные семейные фото, документы или геолокацию до подтверждения региона хранения данных и согласования трансграничной обработки.
  </aside>
  <p><a href="{{ '/zh-cn/' | relative_url }}">中文说明 · 中国大陆使用指南</a></p>
  <a class="pwa-back-link" href="{{ '/' | relative_url }}">← Вернуться на главную</a>
</section>
