---
layout: default
title: Журналистика и истории
permalink: /journalism/
description: Рабочая мастерская идей, интервью, репортажей и историй.
---
<section class="writing-shell" data-journalism-app><style>
.writing-shell{width:100%;max-width:1480px;margin:0 auto;padding:clamp(14px,2.2vw,30px) clamp(12px,2vw,28px) 56px;box-sizing:border-box}
.writing-heading{max-width:100%;margin-left:0}
.journalism-grid{grid-template-columns:minmax(230px,.68fr) minmax(0,1.32fr);gap:clamp(10px,1.5vw,18px)}
</style>
  <a class="writing-back" href="{{ '/' | relative_url }}">← На главную</a>
  <header class="writing-heading"><p class="ira-kicker">ТВОРЧЕСКАЯ МАСТЕРСКАЯ · РЕДАКЦИЯ</p><h1>Журналистика <em>и истории.</em></h1><p>Собирай идеи, готовь вопросы, записывай интервью, пиши репортажи и превращай черновики в связные материалы.</p><span class="writing-local-status" data-journalism-status role="status">Редактор готов. Черновики сохраняются в этом браузере.</span></header>
<div class="writing-grid journalism-grid">
    <section class="writing-panel">
      <div class="writing-panel-head"><div><span class="writing-kicker">01 / РЕДАКЦИОННЫЙ ПОРТФЕЛЬ</span><h2>Мои материалы</h2></div><span data-journalism-count>0 записей</span></div>
      <label class="writing-label" for="journalism-search">Найти материал</label><input id="journalism-search" type="search" placeholder="По названию, теме, тексту…">
      <div class="writing-list" data-journalism-list><p class="writing-empty">Портфель пока пуст. Создай идею или первый репортаж.</p></div>
      <div class="writing-tip"><strong>Редакционный порядок</strong><p>Отделяй факты от предположений, сохраняй первоисточники, отмечай дату и место, получай согласие на запись интервью и проверяй цитаты перед публикацией.</p></div>
    </section>
    <section class="writing-panel">
      <div class="writing-panel-head"><div><span class="writing-kicker">02 / НОВЫЙ МАТЕРИАЛ</span><h2>Редакторская</h2></div><span>Черновик</span></div>
      <form data-journalism-form>
        <input type="hidden" data-journalism-id>
        <label class="writing-label" for="journalism-kind">Формат</label><select id="journalism-kind" data-journalism-kind><option value="idea">Идея / заметка</option><option value="interview">Интервью</option><option value="reportage">Репортаж</option><option value="story">История / очерк</option><option value="review">Обзор / рецензия</option></select>
        <label class="writing-label" for="journalism-title">Заголовок</label><input id="journalism-title" data-journalism-title maxlength="180" required placeholder="О чём этот материал?">
        <div class="writing-two"><div><label class="writing-label" for="journalism-date">Дата</label><input id="journalism-date" data-journalism-date type="date"></div><div><label class="writing-label" for="journalism-place">Место</label><input id="journalism-place" data-journalism-place maxlength="180" placeholder="Город, площадка"></div></div>
        <label class="writing-label" for="journalism-subject">Герой / тема / собеседник</label><input id="journalism-subject" data-journalism-subject maxlength="180" placeholder="Кого или что исследуем">
        <label class="writing-label" for="journalism-sources">Источники и ссылки</label><textarea id="journalism-sources" data-journalism-sources rows="2" placeholder="Ссылки, документы, контакты источников (храни только с разрешения)"></textarea>
        <label class="writing-label" for="journalism-lead">Лид / краткое описание</label><textarea id="journalism-lead" data-journalism-lead rows="3" maxlength="1200" placeholder="Коротко: что произошло, где, когда и почему это важно"></textarea>
        <label class="writing-label" for="journalism-content">Текст материала</label><textarea id="journalism-content" data-journalism-content rows="15" placeholder="Пиши здесь. Для интервью удобно размечать реплики: Вопрос / Ответ. Для репортажа добавляй наблюдения, детали и проверенные цитаты."></textarea>
        <div class="writing-actions"><button class="writing-button writing-primary" type="submit">Сохранить материал</button><button class="writing-button" type="button" data-journalism-new>Новый черновик</button></div>
      </form>
      <section class="writing-reader">
        <div class="writing-panel-head"><div><span class="writing-kicker">03 / РЕДАКТОРСКИЕ ИНСТРУМЕНТЫ</span><h3>Подготовка текста</h3></div><span data-journalism-words>0 слов</span></div>
        <div class="writing-actions"><button class="writing-button" type="button" data-clean-text>Убрать лишние пробелы</button><button class="writing-button" type="button" data-make-lead>Создать черновик описания</button><button class="writing-button" type="button" data-copy-story>Копировать материал</button><button class="writing-button" type="button" data-export-story>Экспорт .txt</button></div>
        <p class="writing-hint">Эти инструменты выполняют обычную редакторскую очистку и заготовку лида, а не ИИ-проверку фактов или автоматическую журналистскую экспертизу.</p>
        <div class="writing-actions"><button class="writing-button writing-primary" type="button" data-journalism-read>▶ Прослушать текст</button><button class="writing-button" type="button" data-journalism-stop>Остановить</button><button class="writing-button" type="button" data-share-story>Передать материал</button></div>
        <label class="writing-label" for="journalism-volume">Громкость озвучивания</label><input id="journalism-volume" type="range" min="0" max="1" step="0.05" value="1" data-journalism-volume>
        <p class="writing-hint" data-journalism-audio-status>Озвучивание выполняется встроенным голосом браузера. Для гарнитуры выбери аудиовыход в настройках устройства.</p>
      </section>
    </section>
  </div>
  <footer class="writing-privacy">Черновики пока хранятся только на этом устройстве. Готовый текст можно передать через меню «Поделиться», если устройство поддерживает эту функцию. Общая работа над текстом и публикация прямо с сайта пока не подключены.</footer>
</section>
<script src="{{ '/assets/js/writing-store.js' | relative_url }}" defer></script>
<script src="{{ '/assets/js/journalism-studio.js' | relative_url }}" defer></script>
<script src="{{ '/assets/js/journalism-ira-search.js' | relative_url }}?v=20261220-ira-editor-1" defer></script>
