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
<script src="{{ '/assets/js/server-discovery.js' | relative_url }}?v=20261202-registry-1" defer></script>
