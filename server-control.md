---
layout: default
title: Управление сервером · KOMAROVA_CORE
description: Поиск, реестр и управление разрешёнными серверными узлами.
---
<section class="server-control-page" aria-labelledby="server-control-title">
  <p class="ira-kicker">KOMAROVA_CORE · УПРАВЛЕНИЕ</p>
  <h1 id="server-control-title">Сервер и поиск узлов</h1>
  <p class="server-control-lead">KOMAROVA_CORE ищет не случайные компьютеры, а только площадки и устройства, которые разрешили подключение. Простой означает ожидание задач, а не автоматическое выключение.</p>
  <div class="server-control-status" role="status">
    <span class="server-status-indicator" aria-hidden="true"></span>
    <div><strong>Реестр подготовлен. Серверный узел пока не подключён.</strong><p>Сайт может прочитать каталог. Для реального обнаружения работающих узлов, защищённого подключения и запуска/остановки нужен отдельный управляющий API и установленный CORE NODE AGENT.</p></div>
  </div>
  <section data-public-resource-catalog aria-labelledby="public-resource-catalog-title">
    <h2 id="public-resource-catalog-title">Городские и общественные серверы</h2>
    <p>Каталог источников для поиска муниципальных, университетских, общественных и региональных вычислительных ресурсов. Источник предложений не означает, что сервер уже подключён.</p>
    <div class="server-registry-tools">
      <label for="public-catalog-search">Поиск по названию, стране, городу или назначению</label>
      <input id="public-catalog-search" type="search" data-public-catalog-search placeholder="Город, страна, университет, облако">
      <label for="public-catalog-type">Тип ресурса</label>
      <select id="public-catalog-type" data-public-catalog-type>
        <option value="all">Все типы</option>
        <option value="municipal">Городские и муниципальные</option>
        <option value="university">Университетские</option>
        <option value="community">Общественные и добровольные</option>
        <option value="edge">Региональные edge-узлы</option>
        <option value="public_data">Открытые городские данные</option>
        <option value="cloud_compute">Облачные вычисления</option>
        <option value="backend_hosting">Backend-хостинг</option>
        <option value="serverless">Serverless / edge</option>
        <option value="paas">PaaS</option>
        <option value="iaas">IaaS</option>
      </select>
    </div>
    <p data-public-catalog-status role="status" aria-live="polite">Ожидание загрузки каталога…</p>
    <div data-public-catalog-list class="server-registry-list"></div>
  </section>
  <section data-server-registry aria-labelledby="server-registry-title">
    <h2 id="server-registry-title">Реестр доступных серверов</h2>
    <p>Разрешённые бесплатные площадки и узлы, их возможности и состояние.</p>
    <div class="server-registry-tools">
      <label for="server-registry-filter">Поиск в реестре</label>
      <input id="server-registry-filter" type="search" data-server-registry-filter placeholder="Название, регион или назначение">
      <button type="button" data-server-registry-refresh>Обновить реестр</button>
    </div>
    <p data-server-registry-status role="status" aria-live="polite">Ожидание загрузки реестра…</p>
    <div data-server-registry-list class="server-registry-list"></div>
  </section>
  <h2>Правила автоматического выбора</h2>
  <ol>
    <li>Загрузить список зарегистрированных узлов и проверить подпись/идентичность агента.</li>
    <li>Проверить heartbeat, регион, доступную память, процессор, сетевую доступность и заявленную стоимость.</li>
    <li>Исключить узлы с платным обязательством, требованием карты или неподтверждёнными условиями.</li>
    <li>Выбрать подходящий разрешённый узел и проверить защищённый канал.</li>
    <li>Передать только разрешённую задачу. Семейные оригиналы и ключи Google Drive не передавать вычислительным узлам.</li>
    <li>При отказе узла повторить выбор среди остальных. Если подходящих нет, честно сообщить об отсутствии сервера.</li>
  </ol>
  <h2>Управление</h2>
  <p>Кнопки запуска и остановки станут активными после подключения отдельного управляющего контура. Он должен оставаться доступным независимо от основного сервера. До этого момента показывать фиктивный статус «работает» запрещено.</p>
  <div class="server-control-actions" aria-label="Команды управления сервером">
    <button type="button" disabled aria-disabled="true">Включить сервер · ожидает управляющий узел</button>
    <button type="button" disabled aria-disabled="true">Выключить сервер · ожидает управляющий узел</button>
  </div>
  <p><a class="server-control-back" href="{{ '/' | relative_url }}">← Вернуться на главную</a></p>
</section>
<script src="{{ '/assets/js/public-resource-catalog.js' | relative_url }}?v=20261202-public-catalog-1" defer></script>
<script src="{{ '/assets/js/server-discovery.js' | relative_url }}?v=20261202-registry-1" defer></script>
