---
layout: default
title: Небесная карта, натальная карта и Таро
permalink: /sky-atlas/
---
<link rel="stylesheet" href="{{ '/assets/css/kc-tarot.css' | relative_url }}?v=20261218-3">
<link rel="stylesheet" href="{{ '/assets/css/kc-natal-chart.css' | relative_url }}?v=20261219-1">
<link rel="stylesheet" href="{{ '/assets/css/kc-personal-symbolic.css' | relative_url }}?v=20261219-1">
<section class="kc-sky-workspace" data-kc-natal>
  <p class="kc-sky-eyebrow">ЛИЧНОЕ ПРОСТРАНСТВО · ЛОКАЛЬНЫЕ ИНСТРУМЕНТЫ KOMAROVA_CORE</p>
  <h1>Небесная карта и символические практики</h1>
  <p>Расчёты натальной карты, Таро и справочные инструменты находятся внутри приложения. Внешний браузер для работы не требуется. Интернет используется только для необязательных справочных материалов и текущей погоды.</p>
  <div class="kc-sky-tabs" role="tablist" aria-label="Инструменты">
    <button type="button" role="tab" data-sky-tab="natal" aria-selected="true">Натальная карта</button>
    <button type="button" role="tab" data-sky-tab="transits" aria-selected="false">Календарь транзитов</button>
    <button type="button" role="tab" data-sky-tab="tarot" aria-selected="false">Таро</button>
    <button type="button" role="tab" data-sky-tab="horoscope" aria-selected="false">Гороскоп</button>
    <button type="button" role="tab" data-sky-tab="dreams" aria-selected="false">Сны</button>
    <button type="button" role="tab" data-sky-tab="knowledge" aria-selected="false">Энциклопедия</button>
    <button type="button" role="tab" data-sky-tab="weather" aria-selected="false">Погода</button>
  </div>
  <section class="kc-sky-panel" data-sky-panel="natal">
    <h2>Построение натальной карты</h2>
    <p>Введи дату и место рождения. Время можно отметить как точное, приблизительное или неизвестное. При неизвестном времени Асцендент, MC и дома не рассчитываются. Доступны равнодомная и целознаковая системы домов, основные и расширенные аспекты. Профили сохраняются локально на устройстве.</p>
    <form class="kc-natal-form" data-natal-form>
      <label>Дата рождения<input type="date" data-natal-date autocomplete="bday" required></label>
      <label>Местное время рождения<input type="time" data-natal-time required><small>Укажи время по местным часам места рождения. Неизвестное время нельзя заменять значением 12:00.</small></label>
      <label class="wide">Страна или территория рождения<select data-natal-country required><option value="" selected disabled>Сначала выбери страну или территорию</option></select></label>
      <label class="wide">Город рождения<select data-natal-city-choice><option value="" selected disabled>Сначала выбери страну</option></select></label>
      <label class="wide">Или введи место вручную<input type="text" list="kc-natal-cities" data-natal-city placeholder="Только если города нет в списке" autocomplete="off"><small>Для ручного места обязательно укажи координаты и часовой пояс IANA. Неизвестные данные не подставляются автоматически.</small><datalist id="kc-natal-cities"></datalist></label>
      <label>Широта<input type="number" data-natal-lat min="-90" max="90" step="0.0001" placeholder="52.3676" required></label>
      <label>Долгота<input type="number" data-natal-lon min="-180" max="180" step="0.0001" placeholder="4.9041" required></label>
      <label class="wide">Часовой пояс IANA<input type="text" data-natal-zone value="Europe/Amsterdam" placeholder="Europe/Amsterdam" required></label>
      <button class="wide" type="button" data-natal-use-city>Подставить данные выбранного города</button>
      <button class="wide" type="submit">Рассчитать натальную карту</button>
    </form>
    <p class="kc-natal-status" data-natal-status role="status" aria-live="polite">Расчёт выполняется локально на устройстве.</p>
    <div data-natal-output aria-live="polite"></div>
    <h3>Сохранённые карты на этом устройстве</h3>
    <div class="kc-natal-history" data-natal-history></div>
    <p class="kc-sky-note">Положения Солнца, Луны и планет рассчитываются локально библиотекой Astronomy Engine 2.1.19 (модели VSOP87 и лунная теория). Показаны геоцентрические координаты эклиптики даты, расстояния и направление движения планет. Асцендент и MC рассчитываются по местному звёздному времени и модели наклонности эклиптики IAU 2006. Используется равнодомная система домов от Асцендента. Астрологические знаки, дома, аспекты и их трактовки — символическая традиция, а не научно подтверждённая психология или прогноз.</p>
  </section>
  <section class="kc-sky-panel" data-sky-panel="transits" hidden>
    <section class="kc-personal-symbolic" data-transit-calendar>
      <h2>Персональный календарь транзитов</h2>
      <p>Выбери сохранённую натальную карту и дату. Расчёт сравнивает транзитные положения планет с натальными и показывает символические темы на день, месяц или год.</p>
      <div class="kc-symbolic-controls">
        <label>Натальная карта<select data-transit-profile></select></label>
        <button type="button" data-transit-refresh>Обновить список сохранённых карт</button>
        <label>Дата<input type="date" data-transit-date></label>
        <label>Период<select data-transit-mode><option value="day">Один день</option><option value="month">Месяц</option><option value="year">Год</option></select></label>
        <button type="button" data-transit-calculate>Рассчитать транзиты</button>
      </div>
      <p data-transit-status role="status" aria-live="polite">Сначала рассчитай и сохрани натальную карту на вкладке «Натальная карта».</p>
      <div class="kc-symbolic-result" data-transit-result aria-live="polite"></div>
      <p class="kc-symbolic-note">Это предварительный календарь на основе приближённых локальных орбитальных расчётов. Он не устанавливает факты о детях, характере, браке или будущих событиях. Трактовки являются символическими, а не научными прогнозами. Для точных дат транзитов требуется проверка независимой высокоточной эфемеридой.</p>
    </section>
  </section>
  <section class="kc-sky-panel" data-sky-panel="tarot" hidden>
    <section class="kc-tarot" data-kc-tarot>
      <p>ЛИЧНОЕ ПРОСТРАНСТВО · СИМВОЛИЧЕСКАЯ ПРАКТИКА</p>
      <h2>Таро · интерактивная колода</h2>
      <p class="kc-tarot-intro">Локальная колода из 78 карт. Выбери схему, перемешай карты, открывай их по одной и изучай значения каждой позиции. Расклады сохраняются только в локальном хранилище этого устройства.</p>
      <div class="kc-tarot-controls">
        <label>Схема расклада
          <select data-tarot-spread><option value="1">Одна карта</option><option value="3" selected>Три карты</option><option value="5">Пять карт</option></select>
        </label>
        <button class="primary" type="button" data-tarot-deal>Перемешать и разложить</button>
        <button type="button" data-tarot-reveal>Открыть все карты расклада</button>
        <button type="button" data-tarot-all>Показать всю колоду (78)</button>
        <button type="button" data-tarot-return>Вернуться к раскладу</button>
        <button type="button" data-tarot-save>Сохранить расклад</button>
        <button type="button" data-tarot-clear>Очистить стол</button>
      </div>
      <p class="kc-tarot-status" data-tarot-status role="status" aria-live="polite"></p>
      <div class="kc-tarot-cards" data-tarot-cards aria-label="Карты расклада"></div>
      <div data-tarot-result aria-live="polite"></div>
      <h3>Сохранённые расклады</h3>
      <div class="kc-tarot-history" data-tarot-history></div>
      <p class="kc-tarot-note">Значения карт представлены как символические темы для размышления. Таро не предсказывает достоверные события и не заменяет профессиональные решения. Изображения карт выполнены в оригинальном нейтральном оформлении; внешние колоды и платные API не используются.</p>
    </section>
  </section>
  <section class="kc-sky-panel" data-sky-panel="horoscope" hidden>
    <section class="kc-personal-symbolic" data-horoscope-tool>
      <h2>Гороскоп</h2>
      <p>Ежедневный персональный гороскоп рассчитывается локально по сохранённой натальной карте и транзитным положениям планет. Данные рождения не отправляются в интернет.</p>
      <div class="kc-symbolic-controls"><label for="horoscope-profile">Профиль рождения</label><select id="horoscope-profile" data-horoscope-profile></select><label for="horoscope-date">Дата</label><input id="horoscope-date" type="date" data-horoscope-date><button type="button" data-horoscope-show>Рассчитать гороскоп</button></div>
      <div class="kc-symbolic-result" data-horoscope-result aria-live="polite"></div>
      <p class="kc-symbolic-note">Это символическая интерпретация рассчитанных транзитов, а не научно подтверждённое предсказание. Для ежедневного результата профиль должен быть сохранён в разделе «Натальная карта».</p>
    </section>
  </section>
  <section class="kc-sky-panel" data-sky-panel="dreams" hidden>
    <section class="kc-personal-symbolic" data-dream-tool>
      <h2>Толкователь снов</h2>
      <p>Опиши сон. Локальный словарь поможет выделить возможные символы и вопросы для размышления. Записи хранятся на этом устройстве.</p>
      <div class="kc-symbolic-controls"><label for="dream-text">Что тебе приснилось?</label><textarea id="dream-text" data-dream-text placeholder="Опиши события, людей, места и чувства..."></textarea><button type="button" data-dream-analyze>Разобрать сон</button><button type="button" data-dream-clear>Очистить текст</button></div>
      <div class="kc-symbolic-result" data-dream-result aria-live="polite"></div><h3>Недавние записи</h3><div data-dream-history></div>
      <p class="kc-symbolic-note">Символы не имеют одного обязательного значения. Это не медицинская диагностика.</p>
    </section>
  </section>
  <section class="kc-sky-panel" data-sky-panel="knowledge" hidden>
    <h2>Энциклопедия символов и знаний</h2>
    <p>Сначала выполняется поиск по локальному словарю. При наличии интернета можно запросить краткую справку из Википедии, не покидая приложение.</p>
    <div class="kc-natal-form">
      <label class="wide">Тема или термин<input type="search" data-knowledge-query placeholder="Например, Луна, созвездие, Асцендент"></label>
      <button class="wide" type="button" data-knowledge-local>Найти в локальном словаре</button>
      <button class="wide" type="button" data-knowledge-wiki>Найти справку в Википедии</button>
    </div>
    <p data-knowledge-status role="status" aria-live="polite"></p>
    <div data-knowledge-result></div>
  </section>
  <section class="kc-sky-panel" data-sky-panel="weather" hidden>
    <h2>Погода в выбранном городе</h2>
    <p>Погодные данные показываются отдельно от натальной карты и не влияют на астрологические расчёты. Последний успешный прогноз сохраняется локально для просмотра без сети.</p>
    <div class="kc-natal-form">
      <label class="wide">Страна или территория<select data-weather-country></select></label>
      <label class="wide">Город<select data-weather-city-choice></select></label>
      <label class="wide">Или введи место вручную<input type="text" list="kc-weather-cities" data-weather-city placeholder="Например, Амстердам"></label>
      <datalist id="kc-weather-cities"></datalist>
      <label>Широта<input type="number" data-weather-lat step="0.0001" placeholder="52.3676"></label>
      <label>Долгота<input type="number" data-weather-lon step="0.0001" placeholder="4.9041"></label>
      <button class="wide" type="button" data-weather-show>Получить текущую погоду</button>
    </div>
    <p data-weather-status role="status" aria-live="polite"></p>
    <div data-weather-result></div>
  </section>
  <p class="kc-sky-note">Астрономические координаты — вычисляемые физические данные. Знаки, дома, аспекты, Таро и гороскоп — отдельный символический слой без доказанной предсказательной силы. Интернет-справки и погода являются дополнительными источниками; отсутствие сети не блокирует локальные расчёты и сохранённые данные.</p>
</section>
<script src="{{ '/assets/js/vendor/astronomy.browser.min.js' | relative_url }}?v=2.1.19" defer></script>
<script src="{{ '/assets/js/kc-natal-engine.js' | relative_url }}?v=20261229-natal-time-3" defer></script>
<script src="{{ '/assets/js/kc-astrology-dictionary.js' | relative_url }}?v=20261226-1" defer></script>
<script src="{{ '/assets/js/kc-natal-chart.js' | relative_url }}?v=20261229-natal-preserve-1" defer></script>
<script src="{{ '/assets/js/kc-transit-calendar.js' | relative_url }}?v=20261218-1" defer></script>
<script src="{{ '/assets/js/kc-tarot.js' | relative_url }}?v=20261218-3" defer></script>
<script src="{{ '/assets/js/kc-knowledge-weather.js' | relative_url }}?v=20261218-4" defer></script>
<script src="{{ '/assets/js/kc-horoscope.js' | relative_url }}?v=20261229-daily-natal-transits-1" defer></script>
<script src="{{ '/assets/js/kc-dream-interpreter.js' | relative_url }}?v=20261218-1" defer></script>