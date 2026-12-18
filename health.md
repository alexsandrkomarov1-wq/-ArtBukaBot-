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
  
  <section class="health-panel" id="nutrition" aria-labelledby="nutrition-title">
    <div class="health-heading"><div><p class="health-kicker">ПИТАНИЕ</p><h2 id="nutrition-title">Дневник питания и рацион</h2></div></div>
    <form class="health-form" data-nutrition-form>
      <label>Дата и время<input name="date" type="datetime-local" required></label>
      <label>Приём пищи<select name="meal"><option>Завтрак</option><option>Обед</option><option>Ужин</option><option>Перекус</option></select></label>
      <label>Продукт или блюдо<input name="food" maxlength="180" required placeholder="Например, овсяная каша"></label>
      <label>Порция, г<input name="portion" type="number" min="0" max="10000" step="1"></label>
      <label>Калории, ккал<input name="calories" type="number" min="0" max="10000"></label>
      <label>Белки, г<input name="protein" type="number" min="0" max="1000" step="0.1"></label>
      <label>Жиры, г<input name="fat" type="number" min="0" max="1000" step="0.1"></label>
      <label>Углеводы, г<input name="carbs" type="number" min="0" max="1000" step="0.1"></label>
      <button class="health-save" type="submit">Сохранить приём пищи</button>
    </form>
    <div class="health-history" data-nutrition-history><p>Записей пока нет.</p></div>
  </section>
  <section class="health-panel" id="lab-results" aria-labelledby="lab-title">
    <div class="health-heading"><div><p class="health-kicker">МЕДИЦИНСКИЕ ИССЛЕДОВАНИЯ</p><h2 id="lab-title">Анализы и обследования</h2></div></div>
    <form class="health-form" data-lab-form>
      <label>Дата исследования<input name="date" type="date" required></label>
      <label>Название анализа<input name="test" maxlength="160" required placeholder="Например, общий анализ крови"></label>
      <label>Показатель<input name="marker" maxlength="120" required placeholder="Например, гемоглобин"></label>
      <label>Результат<input name="value" maxlength="80" required></label>
      <label>Единица измерения<input name="unit" maxlength="40"></label>
      <label>Референс лаборатории<input name="reference" maxlength="100"></label>
      <label>Комментарий<input name="note" maxlength="300"></label>
      <button class="health-save" type="submit">Сохранить результат</button>
    </form>
    <div class="health-history" data-lab-history><p>Результатов пока нет.</p></div>
    <p class="health-caption">Сохраняй значения и референсные интервалы из бланка лаборатории. Приложение не ставит диагноз и не заменяет врача.</p>
  </section>
  <section class="health-panel" id="medication-plan" aria-labelledby="medication-title">
    <div class="health-heading"><div><p class="health-kicker">ЛЕКАРСТВА</p><h2 id="medication-title">План приёма и назначения</h2></div></div>
    <form class="health-form" data-medication-form>
      <label>Название препарата<input name="name" maxlength="160" required></label>
      <label>Дозировка<input name="dose" maxlength="100" placeholder="Как указано врачом или на упаковке"></label>
      <label>Время приёма<input name="times" maxlength="160" placeholder="Например, 08:00 и 20:00"></label>
      <label>Дата начала<input name="start" type="date"></label>
      <label>Дата окончания<input name="end" type="date"></label>
      <label>Назначивший врач / заметка<input name="note" maxlength="300"></label>
      <button class="health-save" type="submit">Сохранить в план</button>
    </form>
    <div class="health-history" data-medication-history><p>План пока пуст.</p></div>
    <p class="health-caption">Это сохранённый план, а не система уведомлений. Не меняй назначенную дозировку по подсказкам приложения.</p>
  </section>
  <section class="health-panel" id="sleep-log" aria-labelledby="sleep-title">
    <div class="health-heading"><div><p class="health-kicker">ВОССТАНОВЛЕНИЕ</p><h2 id="sleep-title">Дневник сна</h2></div></div>
    <form class="health-form" data-sleep-form>
      <label>Дата<input name="date" type="date" required></label>
      <label>Продолжительность, часов<input name="hours" type="number" min="0" max="24" step="0.1" required></label>
      <label>Качество сна<select name="quality"><option>Хорошее</option><option>Среднее</option><option>Плохое</option></select></label>
      <label>Заметка<input name="note" maxlength="300"></label>
      <button class="health-save" type="submit">Сохранить сон</button>
    </form>
    <div class="health-history" data-sleep-history><p>Записей пока нет.</p></div>
  </section>
  <section class="health-panel" id="medical-record" aria-labelledby="medical-record-title">
    <div class="health-heading"><div><p class="health-kicker">ОТДЕЛЬНЫЙ КОНТУР</p><h2 id="medical-record-title">Семейный доктор</h2></div></div>
    <p>Раздел предусмотрен для медицинской карты, врачей, посещений, рецептов и документов. Защищённое хранилище, разграничение доступа и шифрование ещё не подтверждены в этой сборке. Не сохраняй здесь конфиденциальные медицинские документы до включения и проверки защиты.</p>
  </section>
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
