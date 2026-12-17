---
layout: default
permalink: /movement/
title: Моё движение · Йога и фитнес
description: Лёгкая студия движения с занятиями йогой, дыхательными практиками, таймером и дневником активности.
---
<section class="movement-studio" aria-labelledby="movement-title">
  <header class="movement-hero">
    <p class="movement-eyebrow">ЛИЧНАЯ СТУДИЯ ДВИЖЕНИЯ</p>
    <h1 id="movement-title">Моё движение</h1>
    <p>Йога, растяжка и забота о себе. Выбирай занятие, включай таймер и сохраняй свою активность.</p>
    <div class="movement-today">
      <div><span>Сегодня</span><strong data-move-today-minutes>0 мин</strong><small>занятий завершено</small></div>
      <div><span>На этой неделе</span><strong data-move-week-minutes>0 мин</strong><small>время движения</small></div>
      <div><span>Серия</span><strong data-move-streak>0 дней</strong><small>дней с активностью</small></div>
      <div><span>Пройдено сегодня</span><strong data-move-today-km>0 км</strong><small>ручная запись прогулок</small></div>
      <div><span>За 7 дней</span><strong data-move-week-km>0 км</strong><small>дистанция прогулок</small></div>
    </div>
  </header>

  <section class="movement-panel" aria-labelledby="classes-title">
    <div class="movement-section-heading"><div><p class="movement-eyebrow">ВЫБЕРИ РИТМ</p><h2 id="classes-title">Занятия</h2></div><span class="movement-note">Без оборудования</span></div>
    <div class="movement-class-grid">
      <button class="movement-class is-selected" type="button" data-move-class="morning" data-minutes="10" data-label="Утренняя йога"><span class="movement-class-icon">☀</span><strong>Утренняя йога</strong><small>10 минут · мягкое пробуждение</small></button>
      <button class="movement-class" type="button" data-move-class="stretch" data-minutes="15" data-label="Растяжка"><span class="movement-class-icon">❋</span><strong>Растяжка</strong><small>15 минут · гибкость и расслабление</small></button>
      <button class="movement-class" type="button" data-move-class="calm" data-minutes="8" data-label="Спокойное дыхание"><span class="movement-class-icon">◌</span><strong>Спокойное дыхание</strong><small>8 минут · ровный ритм</small></button>
      <button class="movement-class" type="button" data-move-class="flow" data-minutes="20" data-label="Йога-флоу"><span class="movement-class-icon">〰</span><strong>Йога-флоу</strong><small>20 минут · плавная последовательность</small></button>
      <button class="movement-class" type="button" data-move-class="core" data-minutes="12" data-label="Мягкий фитнес"><span class="movement-class-icon">✧</span><strong>Мягкий фитнес</strong><small>12 минут · лёгкая нагрузка</small></button>
      <button class="movement-class" type="button" data-move-class="evening" data-minutes="10" data-label="Вечернее расслабление"><span class="movement-class-icon">☾</span><strong>Вечернее расслабление</strong><small>10 минут · завершение дня</small></button>
    </div>
</section>

  <section class="movement-panel movement-player" aria-labelledby="session-title">
    <div class="movement-section-heading"><div><p class="movement-eyebrow">ТРЕНИРОВКА</p><h2 id="session-title" data-move-session-label>Утренняя йога</h2></div><span class="movement-live" data-move-status>ГОТОВО</span></div>
    <div class="movement-timer" role="timer" aria-live="off" data-move-timer>10:00</div>
    <div class="movement-progress"><span data-move-progress></span></div>
    <div class="movement-player-controls">
      <button type="button" class="movement-button movement-button-primary" data-move-start>Начать занятие</button>
      <button type="button" class="movement-button" data-move-pause disabled>Пауза</button>
      <button type="button" class="movement-button movement-button-quiet" data-move-reset>Сбросить</button>
    </div>
    <p class="movement-hint" data-move-hint>Нажми «Начать занятие», когда будешь готова. Таймер работает и при заблокированном экране не гарантируется.</p>
  </section>

  <section class="movement-panel" aria-labelledby="tools-title">
    <div class="movement-section-heading"><div><p class="movement-eyebrow">КАК НА СПОРТИВНЫХ ЧАСАХ</p><h2 id="tools-title">Мои показатели</h2></div></div>
    <div class="movement-metrics">
      <label><span>Пульс, уд/мин</span><input type="number" min="35" max="220" inputmode="numeric" placeholder="Например, 72" data-move-pulse><small>Введи значение с часов вручную. Автоматического подключения к часам пока нет.</small></label>
      <label><span>Вода, стаканы</span><div class="movement-stepper"><button type="button" data-water-minus aria-label="Уменьшить">−</button><strong data-water-count>0</strong><button type="button" data-water-plus aria-label="Добавить стакан">＋</button></div><small>Отметки сохраняются на этом устройстве.</small></label>
      <div class="movement-breath"><span>Дыхательная пауза</span><div class="movement-breath-orb" data-breath-orb><span data-breath-label>Вдох</span></div><button type="button" class="movement-button" data-breath-toggle>Начать дыхание</button><small>Мягкий цикл 4 секунды вдох, 4 секунды выдох.</small></div>
    </div>
  </section>

  <section class="movement-panel" aria-labelledby="walk-log-title">
    <div class="movement-section-heading"><div><p class="movement-eyebrow">ПРОГУЛКИ</p><h2 id="walk-log-title">Записать пройденное расстояние</h2></div></div>
    <form class="movement-walk-form" data-move-walk-form>
      <label>Дата прогулки<input type="date" name="date" data-move-walk-date required></label>
      <label>Расстояние, км<input type="number" name="distance" min="0.01" max="200" step="0.01" inputmode="decimal" placeholder="Например, 3.5"></label>
      <label>Шаги<input type="number" name="steps" min="1" max="200000" step="1" inputmode="numeric" placeholder="Например, 6500"></label>
      <label class="movement-walk-note">Заметка<input type="text" name="note" maxlength="160" placeholder="Например, прогулка в парке"></label>
      <button class="movement-button movement-button-primary" type="submit">Сохранить прогулку</button>
    </form>
    <p class="movement-footnote">Дистанцию и шаги вводи по фактическим данным телефона, часов или вручную. Приложение не придумывает пройденные километры и не заявляет, что измеряет их само.</p>
    <div class="movement-history" data-move-walk-history><p>Пока нет записанных прогулок.</p></div>
    <button type="button" class="movement-text-button" data-move-clear-walks>Очистить историю прогулок</button>
  </section>

  <section class="movement-panel" aria-labelledby="history-title">
    <div class="movement-section-heading"><div><p class="movement-eyebrow">МОЯ ДИНАМИКА</p><h2 id="history-title">История занятий</h2></div><button type="button" class="movement-text-button" data-move-clear>Очистить историю</button></div>
    <div class="movement-history" data-move-history><p>Здесь появятся завершённые занятия.</p></div>
    <p class="movement-footnote">Записи хранятся локально в браузере этого устройства. Это личный дневник активности, а не медицинский прибор. Начинай спокойно и прекращай занятие при боли, головокружении или плохом самочувствии.</p>
  </section>
  

</section>
