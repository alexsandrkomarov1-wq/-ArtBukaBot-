---
layout: default
title: Управление сервером · KOMAROVA_CORE
description: Поиск городских и региональных серверных узлов, проверка условий и управление разрешёнными подключениями.
permalink: /server-control/
---
<section class="server-control-page" aria-labelledby="server-control-title">
  <p class="ira-kicker">KOMAROVA_CORE · УПРАВЛЕНИЕ</p>
  <h1 id="server-control-title">Найти и подключить сервер</h1>
  <p class="server-control-lead">Как список доступных сетей: указываем город или разрешаем геолокацию, просматриваем источники и зарегистрированные узлы, проверяем бесплатные условия. Подключение возможно только к узлу, владелец которого разрешил доступ.</p>
  <section class="server-city-discovery" data-server-city-discovery aria-labelledby="server-city-title">
    <h2 id="server-city-title">Городская среда и поиск ресурсов</h2>
    <div class="server-registry-tools">
      <label for="server-city-query">Город или регион</label>
      <input id="server-city-query" type="search" data-server-city-query placeholder="Например: Пекин, Москва, Рим">
      <button type="button" data-server-use-location>Определить местоположение</button>
      <label class="server-policy-check"><input type="checkbox" data-server-free-only checked> Показывать только варианты без оплаты, карты и платного пробного периода</label>
    </div>
    <p data-server-location-status role="status" aria-live="polite">Геолокация не запрашивалась. Можно указать город вручную.</p>
    <p class="server-city-note">Поиск использует открытые каталоги и опубликованные программы подключения. Он не сканирует чужие устройства и не видит закрытые городские серверы.</p>
  </section>
  <div class="server-control-status" role="status">
    <span class="server-status-indicator" aria-hidden="true"></span>
    <div><strong>Управляющий узел ещё не подключён.</strong><p>Каталог можно просматривать независимо от собственного сервера. Управляющий контур пока не реализован и не развёрнут. Одна регистрация узла не включит управление: сначала необходим отдельный CORE NODE AGENT, защищённый API, проверка подписи узла, heartbeat, отзыв доступа и журнал AUDIT_LOG. До сквозной проверки этих компонентов управление остаётся недоступным.</p></div>
  </div>
  <section data-public-resource-catalog aria-labelledby="public-resource-catalog-title">
    <h2 id="public-resource-catalog-title">Доступные каталоги и городские ресурсы</h2>
    <p>Источники поиска бесплатных облачных, муниципальных, университетских, общественных и региональных ресурсов. Запись в каталоге не означает, что сервер доступен или подключён.</p>
    <div class="server-registry-tools">
      <label for="public-catalog-search">Поиск по названию, стране, городу или назначению</label>
      <input id="public-catalog-search" type="search" data-public-catalog-search placeholder="Город, страна, университет, облако">
      <label for="public-catalog-type">Тип ресурса</label>
      <select id="public-catalog-type" data-public-catalog-type>
        <option value="all">Все типы</option><option value="municipal">Городские и муниципальные</option><option value="university">Университетские</option><option value="community">Общественные и добровольные</option><option value="edge">Региональные edge-узлы</option><option value="public_data">Открытые городские данные</option><option value="cloud_compute">Облачные вычисления</option><option value="backend_hosting">Backend-хостинг</option><option value="serverless">Serverless / edge</option><option value="paas">PaaS</option><option value="iaas">IaaS</option>
      </select>
    </div>
    <p data-public-catalog-status role="status" aria-live="polite">Ожидание загрузки каталога…</p>
    <div data-public-catalog-list class="server-registry-list"></div>
  </section>
  <section data-server-registry aria-labelledby="server-registry-title">
    <h2 id="server-registry-title">Узлы, доступные для подключения</h2>
    <p>Здесь отображаются только узлы, внесённые в реестр. Статус «подключён» выставляется после реальной проверки соединения.</p>
    <div class="server-registry-tools">
      <label for="server-registry-filter">Фильтр по названию, региону или назначению</label>
      <input id="server-registry-filter" type="search" data-server-registry-filter placeholder="Название, регион или назначение">
      <button type="button" data-server-registry-refresh>Обновить список</button>
    </div>
    <p data-server-registry-status role="status" aria-live="polite">Ожидание загрузки реестра…</p>
    <div data-server-registry-list class="server-registry-list"></div>
  </section>
  <section class="server-control-panel" aria-labelledby="server-control-actions-title">
    <h2 id="server-control-actions-title">Управление подключением</h2>
    <p data-server-control-state role="status" aria-live="polite">Управляющий API не обнаружен. Нет подтверждённого зарегистрированного узла, подписанного heartbeat и работающего журнала AUDIT_LOG. Команды заблокированы.</p>
    <div class="server-control-actions">
      <button type="button" disabled data-server-connect>Подключить сервер</button>
      <button type="button" disabled data-server-disconnect>Отключить сервер</button>
      <button type="button" disabled data-server-switch>Переключить сервер</button>
    </div>
    <p class="server-city-note">Кнопки намеренно заблокированы. Их нельзя активировать только наличием записи в JSON-каталоге: необходимы работающий независимый управляющий API, владелец-авторизованный узел со статусом ENROLLED, проверенный подписанный heartbeat и аудит команд. Эта страница пока не меняет DNS, системный proxy или сетевые маршруты ОС. Отключение нашего соединения не выключает чужую инфраструктуру; остановка удалённого процесса возможна только при отдельном разрешении владельца.</p>
  </section>
  <h2>Правила выбора</h2>
  <ol>
    <li>Учитывать выбранный город или регион и доступность сети.</li>
    <li>Проверять официальные условия: нулевая стоимость, отсутствие карты, пробного периода и автоматических платных превышений.</li>
    <li>Проверять поддержку нужной задачи, постоянного процесса, регион и ограничения трафика.</li>
    <li>Подключать только узлы, которые явно зарегистрировал и разрешил их владелец.</li>
    <li>Не передавать городскому узлу семейные оригиналы, пароли и ключи облачных хранилищ.</li>
    <li>При потере связи искать другой разрешённый узел; если подходящего нет, честно сообщать об этом.</li>
  </ol>
  <p><a class="server-control-back" href="{{ '/' | relative_url }}">← Вернуться на главную</a></p>
</section>
<script src="{{ '/assets/js/public-resource-catalog.js' | relative_url }}?v=20261202-city-discovery-2" defer></script>
<script src="{{ '/assets/js/server-discovery.js' | relative_url }}?v=20261202-registry-2" defer></script>
<script src="{{ '/assets/js/server-city-discovery.js' | relative_url }}?v=20261202-city-1" defer></script>
<script src="{{ '/assets/js/server-control-actions.js' | relative_url }}?v=20261219-control-2" defer></script>
