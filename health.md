---
layout: default
permalink: /health/
title: Здоровье · KOMAROVA_CORE
description: Личный дневник показателей здоровья и физической активности.
---
<section class="health-studio" aria-labelledby="health-title">
  <header class="health-hero">
    <p class="health-kicker">ЛИЧНЫЙ ДНЕВНИК САМОЧУВСТВИЯ</p>
    <h1 id="health-title">Здоровье</h1>
    <p>Показатели, активность и динамика. Данные можно записывать вручную или позже получать с совместимых спортивных устройств.</p>
    <div class="health-summary">
      <div><span>Пульс, последнее</span><strong data-health-latest="pulse">—</strong></div>
      <div><span>Давление, последнее</span><strong data-health-latest="bp">—</strong></div>
      <div><span>Кислород, последнее</span><strong data-health-latest="spo2">—</strong></div>
    </div>
  </header>
  <section class="health-panel" aria-labelledby="health-entry-title">
    <div class="health-heading"><div><p class="health-kicker">ЗАПИСЬ ПОКАЗАТЕЛЕЙ</p><h2 id="health-entry-title">Добавить измерение</h2></div></div>
    <form class="health-form" data-health-form>
      <label>Пульс, уд/мин<input name="pulse" type="number" min="25" max="240" inputmode="numeric" placeholder="Например, 72"></label>
      <label>Давление верхнее<input name="systolic" type="number" min="50" max="260" inputmode="numeric" placeholder="Например, 120"></label>
      <label>Давление нижнее<input name="diastolic" type="number" min="30" max="160" inputmode="numeric" placeholder="Например, 80"></label>
      <label>Кислород SpO₂, %<input name="spo2" type="number" min="50" max="100" inputmode="decimal" placeholder="Например, 98"></label>
      <label>Пройдено, км<input name="distance" type="number" min="0" max="300" step="0.01" inputmode="decimal" placeholder="Например, 3.5"></label>
      <label>Шаги<input name="steps" type="number" min="0" max="200000" inputmode="numeric" placeholder="Например, 6500"></label>
      <label class="health-date">Дата и время<input name="measuredAt" type="datetime-local" data-health-date></label>
      <button class="health-save" type="submit">Сохранить запись</button>
    </form>
    <p class="health-caption">Записывай только реальные измерения. Источник сейчас ручной ввод, а не датчик телефона.</p>
  </section>
  <section class="health-panel" aria-labelledby="health-activity-title">
    <div class="health-heading"><div><p class="health-kicker">ДВИЖЕНИЕ</p><h2 id="health-activity-title">Тренировки и прогулки</h2></div><a href="{{ '/movement/' | relative_url }}">Открыть занятия ↗</a></div>
    <div class="health-activity-grid">
      <div><span>Всего занятий</span><strong data-health-workouts>0</strong></div>
      <div><span>Минут тренировок</span><strong data-health-minutes>0</strong></div>
      <div><span>За последние 7 дней</span><strong data-health-week>0</strong></div>
      <div><span>Пройдено за 7 дней</span><strong data-health-walk-km>0 км</strong></div>
    </div>
    <p class="health-caption">Сводка берётся из дневника занятий раздела «Моё движение» на этом устройстве.</p>
  </section>
  <section class="health-panel" aria-labelledby="health-trends-title">
    <div class="health-heading"><div><p class="health-kicker">ИСТОРИЯ</p><h2 id="health-trends-title">Последние измерения</h2></div><button type="button" class="health-clear" data-health-clear>Очистить</button></div>
    <div class="health-history" data-health-history><p>Пока нет сохранённых измерений.</p></div>
    <p class="health-caption">Показатели отображаются как журнал записей, без постановки диагноза и без автоматических медицинских выводов. При тревожных симптомах обращайся за медицинской помощью, не ориентируясь только на приложение.</p>
  </section>
</section>
