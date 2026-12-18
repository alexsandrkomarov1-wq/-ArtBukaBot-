---
layout: default
title: Календарь · Время и память
permalink: /events/
description: Реальный календарь KOMAROVA_CORE с текущей датой, государственными праздниками и семейными событиями
---
<section class="page-heading events-heading">
  <p class="eyebrow">KOMAROVA_CORE · ВРЕМЯ И ПАМЯТЬ</p>
  <h1>Календарь, в котором <em>живёт память.</em></h1>
  <p class="lead">Настоящая календарная сетка с правильными днями недели, сегодняшней датой, государственными праздниками и семейными событиями. Выбери день, чтобы увидеть его содержание.</p>
</section>
<section class="family-calendar" data-family-calendar aria-labelledby="family-calendar-title">
  <div class="family-calendar__head">
    <div><p class="eyebrow">КАЛЕНДАРЬ СЕГОДНЯ</p><h2 id="family-calendar-title">Время семьи</h2><p class="fc-note" data-calendar-today>Определяем текущую дату…</p></div>
    <button type="button" class="fc-toolbar" data-calendar-export>Экспорт семейных событий (.ics)</button>
  </div>
  <div class="fc-toolbar" aria-label="Управление календарём">
    <button type="button" data-calendar-prev aria-label="Предыдущий месяц">←</button>
    <strong class="fc-month-title" data-calendar-title></strong>
    <button type="button" data-calendar-next aria-label="Следующий месяц">→</button>
    <button type="button" data-calendar-today-button>Сегодня</button>
    <label for="calendar-country">Праздники:</label>
    <select id="calendar-country" data-calendar-country>
      <option value="NL">Нидерланды</option>
      <option value="RU">Россия</option>
      <option value="all">Нидерланды + Россия</option>
    </select>
  </div>
  <div class="fc-legend"><span><i>●</i> Государственный праздник</span><span><i>◆</i> Семейное событие</span><span>Обводка — сегодняшний день</span></div>
  <div class="fc-calendar-grid" data-calendar-grid role="grid" aria-label="Календарная сетка"></div>
  <div class="fc-lower">
    <section class="fc-panel" aria-live="polite">
      <h3 data-calendar-selected>Выбранная дата</h3>
      <div data-calendar-agenda><p class="fc-empty">Загружаем события…</p></div>
    </section>
    <section class="fc-panel">
      <h3>Добавить семейное событие</h3>
      <form class="fc-add-form" data-calendar-event-form>
        <label for="calendar-event-date">Дата</label>
        <input id="calendar-event-date" name="date" type="date" required>
        <label for="calendar-event-title">Название события</label>
        <input id="calendar-event-title" name="title" type="text" maxlength="160" placeholder="Например, семейная встреча" required>
        <button type="submit">Сохранить событие</button>
      </form>
      <p class="fc-note">События сохраняются в памяти этого браузера на данном устройстве. Серверная синхронизация и напоминания пока не подключены.</p>
      <p class="fc-status" data-calendar-status role="status" aria-live="polite"></p>
    </section>
  </div>
  <p class="fc-note">Праздники Нидерландов и России отображаются как календарные даты. Наличие официального праздника не всегда означает гарантированный выходной: условия зависят от трудового договора и CAO. Переносы выходных России включены для 2026 и 2027 годов.</p>
</section>
<section class="year-archive-intro" aria-label="Семейная хронология и архив">
  <div class="year-archive-copy">
    <p class="eyebrow">СЕМЕЙНАЯ ХРОНОЛОГИЯ</p>
    <h2 id="year-archive-title">Годы, в которых живёт память</h2>
    <p>Фотографии, видео и документы связываются с подтверждёнными датами, участниками семьи и местами. Оригиналы остаются неизменными. Материалы без подтверждённой даты относятся в папку «Без даты».</p>
    <a class="year-archive-open" href="{{ '/media/#local-media-workspace' | relative_url }}">Перейти к загрузке материалов ↗</a>
    <a class="year-archive-open" href="{{ '/media/#media-local-vault' | relative_url }}">Открыть каталог семейного архива ↗</a>
  </div>
  <div class="year-archive-copy">
    <p class="eyebrow">ПАМЯТНЫЕ ДАТЫ</p>
    <h2>События связаны с людьми</h2>
    <p>Дни рождения, годовщины, поездки и встречи можно добавлять в календарь. Для подтверждённых семейных дат предусмотрено постоянное хранение и связь с PERSON-ID и EVENT-ID. Пока серверное хранилище событий не подключено, личные записи остаются локальными на этом устройстве.</p>
  </div>
</section>
