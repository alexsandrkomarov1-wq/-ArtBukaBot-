---
layout: default
title: Мои задания и напоминания
permalink: /tasks/
description: Локальный блокнот заданий, списков и напоминаний KOMAROVA_CORE. Работает без сервера и интернета.
---
<link rel="stylesheet" href="{{ '/assets/css/tasks-workspace.css' | relative_url }}?v=20261202-tasks-1">
<section class="tasks-shell" data-tasks-app>
  <a class="tasks-back" href="{{ '/' | relative_url }}">← На главную</a>
  <header class="tasks-heading">
    <p class="tasks-kicker">KOMAROVA_CORE · ЛОКАЛЬНАЯ РАБОТА</p>
    <h1>Мои <em>задания.</em></h1>
    <p>Записывай дела, назначай дату и время, отмечай выполнение. Всё сохраняется на этом устройстве. Интернет и сервер для этого не нужны.</p>
    <div class="tasks-status" data-tasks-status role="status" aria-live="polite">Открываю локальный блокнот…</div>
  </header>
  <div class="tasks-layout">
    <section class="tasks-panel">
      <div class="tasks-panel-head"><div><span class="tasks-kicker">01 / СПИСОК</span><h2>Мои дела</h2></div><span data-tasks-count>0 заданий</span></div>
      <div class="tasks-filters" role="group" aria-label="Фильтр заданий">
        <button type="button" data-task-filter="active" aria-pressed="true">Активные</button>
        <button type="button" data-task-filter="all" aria-pressed="false">Все</button>
        <button type="button" data-task-filter="done" aria-pressed="false">Выполненные</button>
      </div>
      <label class="tasks-label" for="tasks-search">Поиск</label>
      <input id="tasks-search" data-tasks-search type="search" placeholder="Найти задание…">
      <div class="tasks-list" data-tasks-list><p class="tasks-empty">Загружаю список…</p></div>
    </section>
    <section class="tasks-panel">
      <div class="tasks-panel-head"><div><span class="tasks-kicker">02 / НОВАЯ ЗАПИСЬ</span><h2 data-task-form-title>Добавить задание</h2></div><span>Офлайн</span></div>
      <form data-task-form>
        <input type="hidden" data-task-id>
        <label class="tasks-label" for="task-title">Что нужно сделать</label>
        <input id="task-title" data-task-title maxlength="180" required placeholder="Например: купить продукты">
        <label class="tasks-label" for="task-details">Подробности</label>
        <textarea id="task-details" data-task-details rows="3" maxlength="2000" placeholder="Список, адрес или заметка"></textarea>
        <div class="tasks-two">
          <div><label class="tasks-label" for="task-date">Дата</label><input id="task-date" data-task-date type="date"></div>
          <div><label class="tasks-label" for="task-time">Время напоминания</label><input id="task-time" data-task-time type="time"></div>
        </div>
        <div class="tasks-actions">
          <button class="tasks-button tasks-primary" type="submit" data-task-save>Сохранить задание</button>
          <button class="tasks-button" type="button" data-task-reset>Очистить</button>
        </div>
      </form>
      <div class="tasks-reminders">
        <h3>Системные уведомления</h3>
        <p>Разреши уведомления, чтобы приложение показывало напоминания, пока оно открыто. Закрытый браузер или выгруженное приложение не гарантирует срабатывание локального будильника.</p>
        <button class="tasks-button" type="button" data-task-notifications>Разрешить уведомления</button>
        <p class="tasks-notification-state" data-task-notification-state role="status">Проверяю разрешение…</p>
      </div>
    </section>
  </div>
  <section class="tasks-delivery" aria-labelledby="tasks-delivery-title" data-task-delivery>
    <p class="tasks-kicker">03 / СВЯЗЬ И НАПОМИНАНИЯ</p>
    <h2 id="tasks-delivery-title">Незавершённые задания</h2>
    <p>Собери список невыполненных дел с датами и отправь его себе в Telegram или подготовь письмо. Локальный список не выгружается автоматически.</p>
    <div class="tasks-delivery-summary" data-task-delivery-summary>Подсчитываю незавершённые задания…</div>
    <div class="tasks-delivery-grid">
      <section class="tasks-delivery-channel">
        <h3>Telegram</h3>
        <div data-task-telegram-signin></div>
        <button class="tasks-button tasks-primary" type="button" data-task-telegram-send disabled>Отправить незавершённые задания</button>
        <p class="tasks-notification-state" data-task-telegram-state role="status" aria-live="polite">Проверяю подключение Telegram…</p>
      </section>
      <section class="tasks-delivery-channel">
        <h3>Электронная почта</h3>
        <label class="tasks-label" for="task-delivery-email">Адрес получателя</label>
        <input id="task-delivery-email" data-task-email type="email" autocomplete="email" placeholder="name@example.com">
        <button class="tasks-button" type="button" data-task-email-draft>Подготовить письмо</button>
        <button class="tasks-button" type="button" data-task-email-copy disabled>Скопировать готовое письмо</button>
        <p class="tasks-notification-state" data-task-email-state role="status" aria-live="polite">Письмо откроется во внешней почтовой программе. Если она не запускается, можно скопировать готовый текст.</p>
      </section>
    </div>
    <p class="tasks-privacy">Отправка выполняется только по твоей команде. Telegram требует подтверждённый вход Google и настроенный Worker. Почта открывает черновик, но сайт не отправляет письмо самостоятельно. Автоматическая рассылка при закрытом браузере потребует отдельного защищённого серверного расписания и согласованной синхронизации задач.</p>
  </section>
  <p class="tasks-privacy">Данные хранятся локально в IndexedDB этого браузера. Они не отправляются на сервер и не синхронизируются между устройствами. Подключение семейного облака будет отдельной функцией и не меняет локальную работу.</p>
</section>
<script src="{{ '/assets/js/writing-store.js' | relative_url }}" defer></script>
<script src="{{ '/assets/js/tasks-workspace.js' | relative_url }}?v=20261202-tasks-1" defer></script>
<script src="{{ '/assets/js/tasks-notification-delivery.js' | relative_url }}?v=20261219-delivery-2" defer></script>
