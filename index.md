---
layout: default
title: Мой мир · Ира Комарова
description: Личное пространство Иры для путешествий, творчества, фотографий, книг, движения и близких.
---
<section class="ira-desktop" aria-labelledby="ira-desktop-title">
  <div class="ira-wallpaper-stage" aria-hidden="true">
    <img class="ira-wallpaper-image" src="{{ '/assets/images/ira-home-portrait.webp' | relative_url }}" alt="" width="360" height="475" fetchpriority="high" decoding="async">
  </div>

  <div class="ira-desktop-welcome">
    <p class="ira-kicker">ТВОЁ ЛИЧНОЕ ПРОСТРАНСТВО</p>
    <h1 id="ira-desktop-title">Мой мир</h1>
    <p class="ira-desktop-subtitle">Ира, здесь твоё место. Исследуй, создавай, сохраняй важное и возвращайся к тому, что вдохновляет.</p>
    <p class="ira-wallpaper-status" data-wallpaper-status role="status" aria-live="polite">Лист 1 из 8 · Париж, Франция</p>
  </div>

  <details class="core-network-popover" data-core-network-popover>
    <summary class="core-network-trigger" aria-label="Открыть состояние сетевых подключений">
      <span class="core-network-trigger-icon" aria-hidden="true">⌁</span>
      <span>Подключения</span>
      <span class="core-network-trigger-dot" data-network-indicator aria-hidden="true"></span>
    </summary>
    <section class="core-network-panel" aria-label="Сетевые подключения KOMAROVA_CORE">
      <header class="core-network-panel-head">
        <div><p class="server-control-kicker">KOMAROVA_CORE</p><h2>Подключения</h2><p>Сеть расширяет возможности, но не управляет запуском ядра.</p></div>
        <a href="{{ '/server-control/' | relative_url }}">Каталог ↗</a>
      </header>
      <div class="core-network-connection-list">
        <div class="core-network-connection"><span class="core-network-connection-icon">▣</span><span><strong>Это устройство</strong><small>Локальная работа доступна</small></span><em class="connection-state is-ready">Доступно</em></div>
        <div class="core-network-connection"><span class="core-network-connection-icon">⌁</span><span><strong>Интернет</strong><small data-network-state>Состояние сети устройства не проверено</small></span><em class="connection-state" data-network-label>Проверка</em></div>
        <div class="core-network-connection"><span class="core-network-connection-icon">☁</span><span><strong>Google Диск</strong><small>Семейное хранилище выбрано · API приложения ещё не подключён</small></span><em class="connection-state is-pending">Не подключён</em></div>
        <div class="core-network-connection"><span class="core-network-connection-icon">Я</span><span><strong>Яндекс</strong><small>Отдельный региональный адаптер</small></span><em class="connection-state is-pending">Не подключён</em></div>
        <div class="core-network-connection"><span class="core-network-connection-icon">⌖</span><span><strong>Городские и региональные ресурсы</strong><small>Поиск по запросу, без постоянного фонового соединения</small></span><em class="connection-state is-neutral">По запросу</em></div>
        <div class="core-network-connection"><span class="core-network-connection-icon">✳</span><span><strong>Удалённая обработка / AI</strong><small>Необязательный вычислительный ресурс</small></span><em class="connection-state is-neutral">Не подключён</em></div>
      </div>
      <p class="core-network-panel-note">Ни один внешний сервис не обязателен для запуска. Платные ресурсы не подключаются без отдельного согласия.</p>
    </section>
  </details>

  <nav class="ira-desktop-tools" aria-label="Быстрые действия">
    <a class="ira-tool ira-tool-primary" href="{{ '/media/#archive-upload' | relative_url }}"><span aria-hidden="true">＋</span> Добавить воспоминание</a>
    <a class="ira-tool" href="{{ '/media/' | relative_url }}">Открыть медиатеку</a>
    <label class="ira-tool ira-capital-sheet-label">Коллекция
      <select class="ira-capital-sheet" data-capital-sheet aria-label="Выбрать лист столиц">
        <option value="0">Лист 1 · Европа</option><option value="1">Лист 2 · Европа</option>
        <option value="2">Лист 3 · Восточная Азия</option><option value="3">Лист 4 · Южная Азия</option>
        <option value="4">Лист 5 · Ближний Восток</option><option value="5">Лист 6 · Северная и Западная Африка</option>
        <option value="6">Лист 7 · Восточная Африка и Океания</option><option value="7">Лист 8 · Америка</option>
      </select>
    </label>
    <button class="ira-tool" type="button" data-capital-prev aria-label="Предыдущая столица">← Назад</button>
    <button class="ira-tool" type="button" data-capital-next>Следующая столица →</button>
    <button class="ira-tool" type="button" data-capital-auto aria-pressed="true">Автосмена: включена</button>
  </nav>

  <div class="ira-desktop-grid" aria-label="Пространства моего мира">
    <a class="ira-space-card ira-space-tv" href="{{ '/tv/' | relative_url }}"><span class="ira-space-symbol" aria-hidden="true">▣</span><strong>Smart TV</strong><small>Семейный экран и голосовое управление</small></a>
    <a class="ira-space-card ira-space-observatory" href="{{ '/observatory/' | relative_url }}"><span class="ira-space-symbol" aria-hidden="true">✧</span><strong>Космическая обсерватория</strong><small>Звёздное небо и планеты</small></a>
    <a class="ira-space-card ira-space-travel" href="{{ '/world-3d/' | relative_url }}">
      <span class="ira-space-symbol" aria-hidden="true">⌖</span><strong>Путешествия и города</strong><small>Карты, прогулки и открытия</small>
    </a>
    <a class="ira-space-card ira-space-studio" href="{{ '/media/' | relative_url }}">
      <span class="ira-space-symbol" aria-hidden="true">✿</span><strong>Фотостудия и видео</strong><small>Снимки, альбомы и ролики</small>
    </a>
    <a class="ira-space-card ira-space-music" href="{{ '/music/' | relative_url }}">
      <span class="ira-space-symbol" aria-hidden="true">♫</span><strong>Музыкальная комната</strong><small>Личная библиотека и подборки</small>
    </a>
    <a class="ira-space-card ira-space-family" href="{{ '/family-board/' | relative_url }}">
      <span class="ira-space-symbol" aria-hidden="true">♡</span><strong>Семейный круг</strong><small>Близкие и общие воспоминания</small>
    </a>
    <a class="ira-space-card ira-space-events" href="{{ '/events/' | relative_url }}">
      <span class="ira-space-symbol" aria-hidden="true">✧</span><strong>Мой календарь</strong><small>События и важные даты</small>
    </a>
    <a class="ira-space-card ira-space-generations" href="{{ '/generations/' | relative_url }}">
      <span class="ira-space-symbol" aria-hidden="true">⌂</span><strong>Поколения</strong><small>Семейная история и родословная</small>
    </a>
    <a class="ira-space-card ira-space-account" href="{{ '/account/' | relative_url }}">
      <span class="ira-space-symbol" aria-hidden="true">◎</span><strong>Личный кабинет</strong><small>Профиль и настройки доступа</small>
    </a>
    <a class="ira-space-card ira-space-cloud" href="{{ '/cloud-network/' | relative_url }}">
      <span class="ira-space-symbol" aria-hidden="true">☁</span><strong>Облачное пространство</strong><small>Хранение и копии материалов</small>
    </a>
    <a class="ira-space-card ira-space-helper" href="{{ '/ai-control/' | relative_url }}">
      <span class="ira-space-symbol" aria-hidden="true">✳</span><strong>Творческий помощник</strong><small>Инструменты и состояние AI</small>
    </a>
    <a class="ira-space-card ira-space-books" href="{{ '/books/' | relative_url }}"><span class="ira-space-symbol" aria-hidden="true">▤</span><strong>Книги и заметки</strong><small>Библиотека, личные тексты и аудиочиталка</small></a>
    <div class="ira-space-card ira-space-art is-planned" aria-label="Музеи и искусство, раздел в разработке">
      <span class="ira-space-symbol" aria-hidden="true">❀</span><strong>Музеи и искусство</strong><small>Выставки и впечатления · в разработке</small>
    </div>
    <a class="ira-space-card ira-space-movement" href="{{ '/movement/' | relative_url }}"><span class="ira-space-symbol" aria-hidden="true">☼</span><strong>Моё движение</strong><small>Йога, занятия и дневник активности</small></a>
    <a class="ira-space-card ira-space-health" href="{{ '/health/' | relative_url }}"><span class="ira-space-symbol" aria-hidden="true">♡</span><strong>Здоровье</strong><small>Пульс, давление, кислород и активность</small></a>
    <a class="ira-space-card ira-space-journalism" href="{{ '/journalism/' | relative_url }}"><span class="ira-space-symbol" aria-hidden="true">✎</span><strong>Журналистика и истории</strong><small>Идеи, интервью, репортажи и редактор</small></a>
  </div>

  <section class="ira-home-note" aria-labelledby="ira-home-note-title">
    <div><p class="ira-kicker">МЕСТО, ГДЕ ТЕБЯ ЛЮБЯТ И ЖДУТ</p><h2 id="ira-home-note-title">Тепло дома</h2><p>Семейные воспоминания и письмо, которое можно перечитать в любой момент.</p></div>
    <details class="ira-letter">
      <summary>Прочитать письмо от папы</summary>
      <div class="ira-letter-copy">
        <h3>Для моей Иры</h3>
        <p>Иришка, это пространство создано специально для тебя.</p>
        <p>Для твоих прогулок по городам, открытий, фотографий, книг, заметок и маленьких историй, которые однажды станут большими воспоминаниями.</p>
        <p>Пусть здесь собирается всё, что тебе дорого: места, люди, впечатления, твои мысли и твои творческие работы.</p>
        <p>Не бойся мечтать, исследовать, писать, снимать и рассказывать миру то, что видишь именно ты.</p>
        <p>Где бы ты ни была, помни: у тебя всегда есть дом, где тебя любят, ждут и поддерживают.</p>
        <p>С любовью, папа.</p>
      </div>
    </details>
  </section>

  <p class="ira-desktop-footnote">Фон можно менять в любой момент. Выбранная атмосфера сохраняется на этом устройстве. Новые разделы будут появляться постепенно, не перегружая телефон.</p>
</section>
