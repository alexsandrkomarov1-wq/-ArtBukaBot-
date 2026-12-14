---
layout: default
title: Музеи, панорамы и искусство · Ира Комарова
permalink: /museums/
description: Каталог музеев Санкт-Петербурга, официальные виртуальные туры, панорамы 360 градусов и 3D-прогулки.
---
<style>
.museum-workspace{max-width:1120px;margin:0 auto;padding:clamp(14px,3vw,34px) 0}
.museum-hero,.museum-panel,.museum-card{padding:clamp(16px,3vw,25px);border:1px solid rgba(85,96,110,.16);border-radius:20px;background:rgba(255,252,255,.9);box-shadow:0 12px 34px rgba(45,38,58,.08)}
.museum-hero{margin-bottom:16px}.museum-hero h1{margin:.25rem 0 .65rem;font-size:clamp(2rem,6vw,3.4rem)}.museum-hero p{max-width:68ch;line-height:1.65;color:#5e6875}
.museum-actions{display:flex;flex-wrap:wrap;gap:9px;margin:16px 0}.museum-action{display:inline-flex;align-items:center;justify-content:center;min-height:44px;padding:10px 14px;border-radius:12px;background:#314b62;color:#fff;text-decoration:none;font-size:.9rem;font-weight:750}
.museum-tabs{display:flex;flex-wrap:wrap;gap:8px;margin:18px 0}.museum-tabs button{min-height:43px;padding:9px 14px;border:1px solid #bdc8d2;border-radius:999px;background:#fff;color:#31465a;font:inherit;font-weight:750}.museum-tabs button[aria-pressed=true]{background:#314b62;color:#fff;border-color:#314b62}
.museum-view[hidden]{display:none}.museum-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,270px),1fr));gap:13px}
.museum-card h2,.museum-card h3{margin:.1rem 0 .55rem}.museum-card p{color:#5e6875;line-height:1.55;font-size:.9rem}.museum-card a{display:inline-flex;align-items:center;min-height:42px;padding:9px 12px;border-radius:10px;background:#314b62;color:white;text-decoration:none;font-size:.85rem;font-weight:750}
.museum-kicker{font-size:.7rem;letter-spacing:.12em;font-weight:800;color:#876b43}.museum-panorama{overflow:hidden;border-radius:16px;background:#132638}.museum-panorama iframe{display:block;width:100%;height:min(64vh,620px);min-height:360px;border:0;background:#132638}.museum-credit{padding:12px 14px;color:#586574;font-size:.8rem;line-height:1.5}.museum-credit a{color:#294f6b}
.museum-grid .museum-card .museum-status{display:inline-block;margin-bottom:8px;padding:4px 8px;border-radius:999px;background:#e8f2eb;color:#286442;font-size:.72rem;font-weight:800}
.museum-notebook{margin-top:18px}.museum-form{display:grid;gap:10px}.museum-form label{display:grid;gap:5px;font-size:.85rem;font-weight:700}.museum-form input,.museum-form textarea,.museum-search{width:100%;padding:11px;border:1px solid #cbd2db;border-radius:10px;background:#fff;color:#263344;font:inherit}.museum-form textarea{min-height:90px;resize:vertical}.museum-form button,.museum-entry button{min-height:42px;padding:9px 13px;border:0;border-radius:10px;background:#314b62;color:white;font:inherit;font-weight:750;cursor:pointer}.museum-search{margin-bottom:12px}.museum-list{display:grid;gap:10px}.museum-entry{padding:13px;border:1px solid #dce1e7;border-radius:13px;background:#fff}.museum-entry h3{margin:0 0 4px;font-size:1rem}.museum-entry p{margin:7px 0;color:#596574;line-height:1.5;white-space:pre-wrap}.museum-entry small{color:#697482}.museum-entry button{margin-top:8px;background:#eef1f4;color:#394b5b}.museum-empty{color:#697482;font-size:.9rem;line-height:1.5}
@media(max-width:650px){.museum-panorama iframe{height:58vh;min-height:330px}.museum-tabs button{flex:1 1 auto}}
</style>
<section class="museum-workspace" data-museum-workspace>
  <a href="{{ '/' | relative_url }}">← На главную</a>
  <header class="museum-hero"><p class="ira-kicker">ГОРОД · ИСКУССТВО · ОТКРЫТИЯ</p><h1>Музеи <em>и панорамы.</em></h1><p>Здесь не пустой список. Выбирай музей, открывай официальный виртуальный тур, рассматривай город в формате 360° или переходи к интерактивной 3D-карте Санкт-Петербурга.</p>
    <div class="museum-actions"><a class="museum-action" href="{{ '/world-3d/' | relative_url }}">Открыть 3D-город</a><a class="museum-action" href="{{ '/walk/' | relative_url }}">Начать прогулку</a><a class="museum-action" href="{{ '/real-map/' | relative_url }}">Открыть настоящую карту</a></div>
  </header>

  <div class="museum-tabs" role="tablist" aria-label="Разделы музеев и панорам">
    <button type="button" role="tab" aria-selected="true" aria-controls="museum-view-catalog" data-museum-tab="catalog">Музеи и туры</button>
    <button type="button" role="tab" aria-selected="false" aria-controls="museum-view-pano" data-museum-tab="pano">Панорама 360°</button>
    <button type="button" role="tab" aria-selected="false" aria-controls="museum-view-city" data-museum-tab="city">Город · 3D</button>
  </div>

  <section class="museum-view" id="museum-view-catalog" data-museum-view="catalog">
    <div class="museum-grid">
      <article class="museum-card"><span class="museum-status">360° · официальный тур</span><p class="museum-kicker">ДВОРЦОВАЯ ПЛОЩАДЬ</p><h2>Государственный Эрмитаж</h2><p>Виртуальные панорамы залов, этажей и музейных зданий. Можно переходить между помещениями и рассматривать экспозиции.</p><a href="https://hermitagemuseum.org/panorama?lng=ru" target="_blank" rel="noopener noreferrer">Открыть виртуальный Эрмитаж ↗</a></article>
      <article class="museum-card"><span class="museum-status">3D · официальный тур</span><p class="museum-kicker">МИХАЙЛОВСКИЙ ДВОРЕЦ И САДЫ</p><h2>Русский музей</h2><p>Виртуальные прогулки по дворцам, залам и садам музейного комплекса: Михайловский дворец, Мраморный дворец, Строгановский дворец, Летний сад и другие места.</p><a href="https://virtual.rusmuseumvrm.ru/?lang=ru" target="_blank" rel="noopener noreferrer">Открыть виртуальный Русский музей ↗</a></article>
      <article class="museum-card"><span class="museum-status">3D · официальный тур</span><p class="museum-kicker">УНИВЕРСИТЕТСКАЯ НАБЕРЕЖНАЯ</p><h2>Кунсткамера</h2><p>Официальная цифровая экскурсия по залам музея с аудиоисториями о коллекциях разных стран и народов.</p><a href="https://digital.kunstkamera.ru/" target="_blank" rel="noopener noreferrer">Открыть 3D-тур Кунсткамеры ↗</a></article>
      <article class="museum-card"><span class="museum-status">3D · музейные проекты</span><p class="museum-kicker">ПЕТЕРГОФ</p><h2>Петергофский музей-заповедник</h2><p>Мультимедийные проекты, панорамные материалы, виды дворцов и парков с высоты.</p><a href="https://en.peterhofmuseum.ru/multimedia/projects" target="_blank" rel="noopener noreferrer">Открыть проекты Петергофа ↗</a></article>
    </div>
  </section>

  <section class="museum-view" id="museum-view-pano" data-museum-view="pano" hidden>
    <div class="museum-panel">
      <p class="museum-kicker">СФЕРИЧЕСКАЯ ПАНОРАМА · САНКТ-ПЕТЕРБУРГ</p>
      <h2>Сенная площадь · обзор 360°</h2>
      <p>Панорама снята 18 апреля 2022 года. Перетаскивай изображение пальцем, чтобы осмотреться; управление и полноэкранный режим предоставляет просмотрщик Wikimedia.</p>
      <div class="museum-panorama"><iframe title="Сферическая панорама Сенной площади Санкт-Петербурга, 360 градусов" src="https://panoviewer.toolforge.org/#%D0%A1%D0%B0%D0%BD%D0%BA%D1%82-%D0%9F%D0%B5%D1%82%D0%B5%D1%80%D0%B1%D1%83%D1%80%D0%B3%2C_%D0%A1%D0%B5%D0%BD%D0%BD%D0%B0%D1%8F_%D0%BF%D0%BB%D0%BE%D1%89%D0%B0%D0%B4%D1%8C_%D1%81%D1%84%D0%B5%D1%80%D0%BE%D0%BF%D0%B0%D0%BD%D0%BE%D1%80%D0%B0%D0%BC%D0%B0.jpg" loading="lazy" allow="fullscreen; gyroscope; accelerometer" allowfullscreen referrerpolicy="strict-origin-when-cross-origin"></iframe></div>
      <p class="museum-credit">Фото: Nikolai Bulykin, Wikimedia Commons. Лицензия <a href="https://creativecommons.org/licenses/by-sa/4.0/" target="_blank" rel="noopener noreferrer">CC BY-SA 4.0</a>. <a href="https://commons.wikimedia.org/wiki/File:%D0%A1%D0%B0%D0%BD%D0%BA%D1%82-%D0%9F%D0%B5%D1%82%D0%B5%D1%80%D0%B1%D1%83%D1%80%D0%B3,_%D0%A1%D0%B5%D0%BD%D0%BD%D0%B0%D1%8F_%D0%BF%D0%BB%D0%BE%D1%89%D0%B0%D0%B4%D1%8C_%D1%81%D1%84%D0%B5%D1%80%D0%BE%D0%BF%D0%B0%D0%BD%D0%BE%D1%80%D0%B0%D0%BC%D0%B0.jpg" target="_blank" rel="noopener noreferrer">Источник и сведения о снимке ↗</a> · <a href="https://panoviewer.toolforge.org/#%D0%A1%D0%B0%D0%BD%D0%BA%D1%82-%D0%9F%D0%B5%D1%82%D0%B5%D1%80%D0%B1%D1%83%D1%80%D0%B3%2C_%D0%A1%D0%B5%D0%BD%D0%BD%D0%B0%D1%8F_%D0%BF%D0%BB%D0%BE%D1%89%D0%B0%D0%B4%D1%8C_%D1%81%D1%84%D0%B5%D1%80%D0%BE%D0%BF%D0%B0%D0%BD%D0%BE%D1%80%D0%B0%D0%BC%D0%B0.jpg" target="_blank" rel="noopener noreferrer">Открыть просмотрщик отдельно ↗</a>.</p>
    </div>
  </section>

  <section class="museum-view" id="museum-view-city" data-museum-view="city" hidden>
    <div class="museum-panel"><p class="museum-kicker">ИНТЕРАКТИВНЫЙ ГОРОД</p><h2>Санкт-Петербург в 3D</h2><p>Поворачивай город, выбирай достопримечательности и переходи к панорамам. Это облегчённая авторская 3D-схема, не точная навигационная карта.</p><div class="museum-actions"><a class="museum-action" href="{{ '/world-3d/' | relative_url }}">Перейти к 3D-карте и достопримечательностям ↗</a><a class="museum-action" href="{{ '/walk/' | relative_url }}">Открыть пешеходный маршрут ↗</a></div></div>
  </section>

  <section class="museum-panel museum-notebook">
    <p class="museum-kicker">ЛИЧНЫЙ ДНЕВНИК</p><h2>Мои посещения и впечатления</h2>
    <div class="museum-grid">
      <form class="museum-form" data-museum-form>
        <label>Музей или выставка<input name="title" maxlength="160" required placeholder="Название музея или выставки"></label>
        <label>Город<input name="city" maxlength="100" placeholder="Город"></label>
        <label>Дата посещения<input name="date" type="date"></label>
        <label>Заметки<textarea name="notes" maxlength="5000" placeholder="Что запомнилось?"></textarea></label>
        <button type="submit">Сохранить запись</button>
      </form>
      <div><input class="museum-search" type="search" data-museum-search placeholder="Поиск по музею, городу или заметке" aria-label="Поиск записей"><div class="museum-list" data-museum-list aria-live="polite"><p class="museum-empty">Пока нет личных записей. Добавь первое посещение.</p></div></div>
    </div>
    <p class="museum-credit">Дневник хранится только на этом устройстве. Синхронизация с семейным архивом пока не подключена.</p>
  </section>
</section>
<script src="{{ '/assets/js/museum-portal.js' | relative_url }}?v=20261202-portal-1" defer></script>
<script src="{{ '/assets/js/museum-notebook.js' | relative_url }}?v=20261202-museum-2" defer></script>
