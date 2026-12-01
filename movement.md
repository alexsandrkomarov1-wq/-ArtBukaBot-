---
layout: default
title: Моё движение
permalink: /movement/
description: Личный дневник движения, прогулок, йоги и заботы о себе.
---
<section class="creative-shell" data-movement-app>
  <a class="creative-back" href="{{ '/' | relative_url }}">← На главную</a>
  <header class="creative-heading">
    <p class="ira-kicker">ДВИЖЕНИЕ · РАВНОВЕСИЕ · ЗАБОТА О СЕБЕ</p>
    <h1>Моё <em>движение.</em></h1>
    <p>Спокойное пространство для заметок о прогулках, растяжке, йоге, танцах и тренировках. Выбирай комфортный темп и отмечай то, что хочется сохранить.</p>
    <span class="creative-status" data-movement-status role="status" aria-live="polite">Дневник активности готов. Записи сохраняются в этом браузере.</span>
  </header>
  <div class="creative-columns">
    <section class="creative-panel">
      <div class="creative-panel-head"><div><span class="writing-kicker">01 / МОЯ ИСТОРИЯ</span><h2>Записи движения</h2></div><span data-movement-count>0 занятий</span></div>
      <label class="writing-label" for="movement-search">Поиск по дневнику</label>
      <input id="movement-search" type="search" data-movement-search placeholder="Активность или заметка…">
      <div class="creative-list" data-movement-list><p class="writing-empty">Пока нет записей. Добавь первую прогулку или занятие.</p></div>
      <p class="writing-hint" data-movement-total>Время активности появится после первой записи.</p>
    </section>
    <section class="creative-panel">
      <div class="creative-panel-head"><div><span class="writing-kicker">02 / НОВАЯ ЗАПИСЬ</span><h2>Отметить активность</h2></div><span>Без соревнования</span></div>
      <form data-movement-form>
        <input type="hidden" data-movement-id>
        <label class="writing-label" for="movement-kind">Вид активности</label>
        <select id="movement-kind" data-movement-kind><option>Прогулка</option><option>Йога</option><option>Растяжка</option><option>Фитнес</option><option>Танцы</option><option>Велосипед</option><option>Плавание</option><option>Другое</option></select>
        <div class="creative-two">
          <div><label class="writing-label" for="movement-date">Дата</label><input id="movement-date" data-movement-date type="date" required></div>
          <div><label class="writing-label" for="movement-minutes">Длительность, мин</label><input id="movement-minutes" data-movement-minutes type="number" min="1" max="1440" step="1" placeholder="30" required></div>
        </div>
        <label class="writing-label" for="movement-feeling">Как прошло</label>
        <select id="movement-feeling" data-movement-feeling><option>Легко и приятно</option><option>Спокойно</option><option>Бодро</option><option>Нужен был отдых</option></select>
        <label class="writing-label" for="movement-notes">Заметки</label>
        <textarea id="movement-notes" data-movement-notes rows="6" maxlength="4000" placeholder="Маршрут, настроение, что понравилось, что хочется повторить…"></textarea>
        <div class="creative-actions"><button class="writing-button writing-primary" type="submit">Сохранить запись</button><button class="writing-button" type="button" data-movement-reset>Новая запись</button></div>
      </form>
    </section>
  </div>
  <footer class="writing-privacy">Это дневник, а не медицинский или тренировочный план. Не нужно стремиться к рекордам: выбирай комфортную нагрузку, отдыхай при необходимости и ориентируйся на собственное самочувствие. Данные хранятся локально в браузере; облачная синхронизация пока не подключена.</footer>
</section>
<script src="{{ '/assets/js/creative-workspaces.js' | relative_url }}" defer></script>
