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

  <section class="server-control-home" aria-labelledby="server-control-home-title">
    <div class="server-control-home-copy">
      <p class="server-control-kicker">УПРАВЛЕНИЕ В РУКАХ ВЛАДЕЛЬЦА</p>
      <h2 id="server-control-home-title">Сервер KOMAROVA_CORE</h2>
      <p>Лёгкий клиент подключается к разрешённым городским и региональным серверам. Вы выбираете узел и управляете подключением.</p>
    </div>
    <a class="server-control-home-link" href="{{ '/server-control/' | relative_url }}">Открыть единую сеть <span aria-hidden="true">→</span></a>
  </section>

  <section class="core-network-home" aria-labelledby="core-network-home-title" data-core-network-home>
    <div class="core-network-heading">
      <div>
        <p class="server-control-kicker">ЕДИНАЯ СЕТЬ KOMAROVA_CORE</p>
        <h2 id="core-network-home-title">Одна программа · разные устройства · разные серверы</h2>
        <p>Программа не привязана к одному оператору, облаку или стране. Она выбирает разрешённые ресурсы по региону и задаче, а семейные материалы остаются в выбранном семейном хранилище.</p>
      </div>
      <a href="{{ '/server-control/' | relative_url }}">Каталог серверов и подключений →</a>
    </div>
    <div class="core-network-flow" aria-label="Схема единого слоя KOMAROVA_CORE">
      <article class="core-network-layer core-network-client">
        <span class="core-network-step">01 · КЛИЕНТ</span><h3>Устройства</h3>
        <p>Android · Windows · iPhone · браузер · Smart TV</p>
        <small>Единый интерфейс и настройки, лёгкая локальная работа.</small>
      </article>
      <div class="core-network-connector" aria-hidden="true">↕</div>
      <article class="core-network-layer core-network-hub">
        <span class="core-network-step">02 · ЕДИНЫЙ СЛОЙ</span><h3>Управление KOMAROVA_CORE</h3>
        <p>Каталог ресурсов · проверка условий · маршрутизация · разрешения владельца · переключение узлов</p>
        <small>Не хранит всё на телефоне и не привязывает систему к одному поставщику.</small>
      </article>
      <div class="core-network-connector" aria-hidden="true">↕</div>
      <div class="core-network-providers">
        <article class="core-network-provider"><strong>Семейное хранилище</strong><span>Google Диск и другие разрешённые хранилища</span><small>Файлы и резервные копии</small></article>
        <article class="core-network-provider"><strong>Связь и интернет</strong><span>Сотовые операторы и домашние провайдеры</span><small>Канал связи и облачные услуги, если доступны по договору</small></article>
        <article class="core-network-provider"><strong>Город и регион</strong><span>Муниципальные, университетские и общественные ресурсы</span><small>Только опубликованные и разрешённые сервисы</small></article>
        <article class="core-network-provider"><strong>Вычислительные узлы</strong><span>Бесплатные и платные облака / серверы</span><small>Обработка и выполнение задач по запросу</small></article>
      </div>
    </div>
    <div class="core-network-status" aria-label="Текущее состояние интеграции">
      <div><span class="core-status-dot is-live" aria-hidden="true"></span><strong>Сайт</strong><small>Опубликован · сборка проверена</small></div>
      <div><span class="core-status-dot is-partial" aria-hidden="true"></span><strong>Каталог</strong><small>Интерфейс и фильтры работают · реальные узлы ещё проверяются</small></div>
      <div><span class="core-status-dot is-pending" aria-hidden="true"></span><strong>Хранилища в приложении</strong><small>Google Диск выбран, API-интеграция ещё не подключена</small></div>
      <div><span class="core-status-dot is-pending" aria-hidden="true"></span><strong>Серверное управление</strong><small>Пока нет подтверждённого управляющего узла</small></div>
    </div>
    <p class="core-network-rule">Правило стоимости: бесплатный путь остаётся доступным; платный ресурс показывается отдельно. Без карты, скрытых платежей, автоматических превышений и явного согласия владельца подключение запрещено.</p>
  </section>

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
