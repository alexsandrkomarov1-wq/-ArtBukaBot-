---
layout: default
title: Музеи и искусство
permalink: /museums/
description: Личный дневник музейных посещений, выставок и впечатлений об искусстве.
---
<section class="creative-shell" data-museum-app>
  <a class="creative-back" href="{{ '/' | relative_url }}">← На главную</a>
  <header class="creative-heading">
    <p class="ira-kicker">КУЛЬТУРА · ВПЕЧАТЛЕНИЯ · ИССЛЕДОВАНИЕ</p>
    <h1>Музеи <em>и искусство.</em></h1>
    <p>Собирай выставки, музеи, любимые произведения и собственные впечатления. Здесь можно вести личный дневник культурных открытий.</p>
    <span class="creative-status" data-museum-status role="status" aria-live="polite">Личный каталог готов. Записи сохраняются в этом браузере.</span>
  </header>
  <div class="creative-columns">
    <section class="creative-panel">
      <div class="creative-panel-head"><div><span class="writing-kicker">01 / МОЯ КОЛЛЕКЦИЯ</span><h2>Посещения и открытия</h2></div><span data-museum-count>0 записей</span></div>
      <label class="writing-label" for="museum-search">Поиск по записям</label>
      <input id="museum-search" type="search" data-museum-search placeholder="Музей, город, выставка…">
      <div class="creative-list" data-museum-list><p class="writing-empty">Здесь появятся твои посещения и заметки.</p></div>
      <p class="writing-hint">Каталог личный: записи не публикуются и не отправляются на сервер.</p>
    </section>
    <section class="creative-panel">
      <div class="creative-panel-head"><div><span class="writing-kicker">02 / НОВОЕ ВПЕЧАТЛЕНИЕ</span><h2>Записать посещение</h2></div><span>Личный дневник</span></div>
      <form data-museum-form>
        <input type="hidden" data-museum-id>
        <label class="writing-label" for="museum-name">Музей или выставка</label>
        <input id="museum-name" data-museum-name maxlength="160" required placeholder="Например, музей или название выставки">
        <div class="creative-two">
          <div><label class="writing-label" for="museum-city">Город</label><input id="museum-city" data-museum-city maxlength="100" placeholder="Город"></div>
          <div><label class="writing-label" for="museum-date">Дата</label><input id="museum-date" data-museum-date type="date"></div>
        </div>
        <label class="writing-label" for="museum-artwork">Произведение или тема</label>
        <input id="museum-artwork" data-museum-artwork maxlength="180" placeholder="Что особенно запомнилось">
        <label class="writing-label" for="museum-notes">Мои впечатления</label>
        <textarea id="museum-notes" data-museum-notes rows="7" maxlength="8000" placeholder="Опиши атмосферу, детали, мысли и то, к чему хочется вернуться…"></textarea>
        <div class="creative-actions"><button class="writing-button writing-primary" type="submit">Сохранить впечатление</button><button class="writing-button" type="button" data-museum-reset>Новая запись</button></div>
      </form>
    </section>
  </div>
  <footer class="writing-privacy">Хранение локальное, в браузере этого устройства. При очистке данных сайта записи могут исчезнуть. Синхронизация между устройствами и общий семейный доступ пока не подключены.</footer>
</section>
<script src="{{ '/assets/js/creative-workspaces.js' | relative_url }}" defer></script>
