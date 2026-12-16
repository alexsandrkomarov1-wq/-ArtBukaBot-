---
layout: default
title: Подключения и хранилища · KOMAROVA_CORE
description: Компактный каталог семейных и региональных подключений KOMAROVA_CORE.
permalink: /cloud-network/
---
<style>
.cn-shell{max-width:980px;margin:0 auto;padding:clamp(14px,3vw,34px) 0}.cn-hero,.cn-card{padding:clamp(16px,3vw,24px);border:1px solid rgba(127,174,197,.22);border-radius:18px;background:rgba(255,255,255,.92);box-shadow:0 10px 28px rgba(30,40,55,.08)}.cn-hero{margin-bottom:14px}.cn-hero h1{font-size:clamp(2rem,5vw,3rem);margin:.3rem 0}.cn-hero p,.cn-card p{color:#5d6a77;line-height:1.6}.cn-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,260px),1fr));gap:12px}.cn-card h2{margin:.1rem 0 .5rem;font-size:1.15rem}.cn-state{display:inline-flex;align-items:center;gap:8px;padding:5px 9px;border-radius:999px;background:#f5eedf;color:#805d25;font-size:.72rem;font-weight:800}.cn-state.ready{background:#e6f2ea;color:#286442}.cn-links{display:flex;flex-wrap:wrap;gap:8px;margin-top:12px}.cn-links a{display:inline-flex;align-items:center;min-height:40px;padding:8px 11px;border-radius:10px;background:#314b62;color:white;text-decoration:none;font-size:.84rem;font-weight:750}.cn-note{margin-top:14px;padding:13px 15px;border-left:3px solid #b58b55;background:#f8f3e9;color:#5d5141;font-size:.86rem;line-height:1.55}

.cn-flow{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:10px;margin:0 0 16px}
.cn-flow article{position:relative;padding:15px;border:1px solid rgba(127,174,197,.28);border-radius:14px;background:rgba(255,255,255,.94);min-width:0}
.cn-flow article:not(:last-child)::after{content:"→";position:absolute;right:-11px;top:50%;z-index:2;transform:translate(50%,-50%);color:#a98b5b;font-weight:800}
.cn-flow strong{display:block;color:#273d50;font-size:.94rem;margin-bottom:5px}
.cn-flow small{display:block;color:#657382;line-height:1.45}
.cn-inventory{margin:0 0 16px;padding:15px 18px;border:1px solid rgba(127,174,197,.22);border-radius:16px;background:#fff}
.cn-inventory summary{cursor:pointer;font-weight:750;color:#314b62}
.cn-inventory p{color:#5d6a77;line-height:1.55}
.cn-provider-list{display:grid;grid-template-columns:repeat(auto-fit,minmax(210px,1fr));gap:7px;margin:12px 0 0;padding:0;list-style:none}
.cn-provider-list li{padding:8px 10px;border-radius:9px;background:#f6f7f8;color:#42505d;font-size:.82rem}
.cn-provider-list b{color:#263e52}
@media(max-width:680px){.cn-flow{grid-template-columns:1fr 1fr}.cn-flow article:nth-child(2)::after{display:none}}
@media(max-width:420px){.cn-flow{grid-template-columns:1fr}.cn-flow article::after{display:none!important}}

</style>
<section class="cn-shell">
  <a href="{{ '/' | relative_url }}">← На главную</a>
  <header class="cn-hero"><p class="ira-kicker">KOMAROVA_CORE · ПОДКЛЮЧЕНИЯ</p><h1>Сеть <em>как инструмент.</em></h1><p>В обычной работе все подключения видны в маленьком окне общего меню. Эта страница открывает подробности, когда они нужны. Ни один внешний ресурс не обязателен для запуска портала.</p></header>
  <section class="cn-flow" aria-label="Архитектура публикации и хранения">
    <article><strong>1. GitHub · main</strong><small>Исходный код, конфигурация и реестры. Семейные оригиналы здесь не хранятся.</small></article>
    <article><strong>2. GitHub Pages</strong><small>Публикует интерфейс «Мой мир» и статические материалы сайта.</small></article>
    <article><strong>3. Cloudflare Worker</strong><small>API-шлюз, проверка запросов и интеграции. Не является главным семейным диском.</small></article>
    <article><strong>4. Облака и устройства</strong><small>Файлы владельцев, их облачные аккаунты и локальные копии. Каждый источник подключается отдельно.</small></article>
  </section>
  <section class="cn-inventory" aria-label="Реестр облачных хранилищ">
    <strong>Реестр хранилищ: 21 запись</strong>
    <p>Это общий каталог вариантов, а не 21 подключённый диск. Сейчас ни одно облачное подключение не подтверждено полной авторизацией и сквозной передачей с проверкой SHA-256.</p>
    <details><summary>Показать все 21 хранилище и их текущий статус</summary>
      <ul class="cn-provider-list">
        <li><b>Google Drive</b> · основной семейный источник, доступ не проверен</li>
        <li><b>Microsoft OneDrive</b> · адаптер спроектирован, не подключён</li>
        <li><b>Яндекс Диск</b> · адаптер спроектирован, не подключён</li>
        <li><b>Tencent Cloud COS</b> · кандидат для пилота, не подключён</li>
        <li><b>pCloud</b> · исследование</li><li><b>Dropbox</b> · исследование</li>
        <li><b>MEGA</b> · исследование</li><li><b>TeraBox</b> · исследование</li>
        <li><b>iCloud Drive</b> · исследование</li><li><b>Облако Mail.ru</b> · исследование</li>
        <li><b>VK Cloud Object Storage</b> · исследование</li><li><b>Baidu Netdisk</b> · исследование</li>
        <li><b>Alibaba Drive</b> · исследование</li><li><b>Alibaba Cloud OSS</b> · исследование</li>
        <li><b>Huawei Cloud OBS</b> · исследование</li><li><b>Quark Netdisk</b> · исследование</li>
        <li><b>China Telecom Tianyi Cloud</b> · исследование</li><li><b>China Mobile Cloud Drive</b> · исследование</li>
        <li><b>123pan</b> · исследование</li>
        <li><b>Cloudflare R2</b> · отключён по решению владельца</li>
        <li><b>Supabase Storage</b> · заблокирован до сверки проекта и доступа</li>
      </ul>
    </details>
  </section>
  <div class="cn-grid">
    <article class="cn-card"><span class="cn-state">ВЫБРАНО · НУЖЕН ВХОД GOOGLE</span><h2>Google Диск</h2><p>Google Drive подключается из раздела «Семейный альбом». Общая семейная папка «IRA KOMAROVA» служит точкой сбора и временного обмена. У каждого члена семьи остаётся собственный Google Диск. Загрузка отдельных копий выполняется только после входа, выбора общей папки и явного действия пользователя; исходники не перемещаются и не перезаписываются.</p><div class="cn-links"><a href="https://drive.google.com/drive/folders/1iXA0hE5-mVWSON2MQFCCqT2az0uIsHDO?usp=drive_link" target="_blank" rel="noopener noreferrer">Открыть общую папку IRA KOMAROVA ↗</a><a href="{{ '/media/' | relative_url }}">Медиатека KOMAROVA_CORE</a></div></article>
    <article class="cn-card"><span class="cn-state">API · DEPLOY + SMOKE TEST VERIFIED</span><h2>Cloudflare Worker</h2><p>HTTPS-шлюз сайта: раздаёт собранные статические файлы, предоставляет /health, Google Drive API и Telegram API. Последний GitHub Actions deploy и HTTP smoke test завершились успешно. Worker не хранит семейные оригиналы. R2 не используется. OAuth-настройка не равна подтверждённому входу или успешной загрузке файла.</p><div class="cn-links"><a href="https://artbukabot.alexsandr-komarov1.workers.dev/health" target="_blank" rel="noopener noreferrer">Проверить состояние Worker ↗</a></div></article>
    <article class="cn-card"><span class="cn-state">НЕ ПОДКЛЮЧЕНО</span><h2>Яндекс Диск</h2><p>Отдельный региональный провайдер для доступных в России сценариев. Не заменяет Google Диск и не требует переноса архива. Автоматическая синхронизация пока не включена.</p><div class="cn-links"><a href="https://disk.yandex.ru/client/disk" target="_blank" rel="noopener noreferrer">Открыть Яндекс Диск ↗</a></div></article>
    <article class="cn-card"><span class="cn-state ready">ДОСТУПНО</span><h2>На этом устройстве</h2><p>Книги, заметки, прогулка, голосовые рассказы и просмотр выбранных фото и видео работают прямо в браузере. Выбранные здесь файлы не отправляются в облако.</p><div class="cn-links"><a href="{{ '/' | relative_url }}#kc-books-home">Библиотека</a><a href="{{ '/walk/' | relative_url }}">Прогулка</a></div></article>
    <article class="cn-card"><span class="cn-state">ПО ЗАПРОСУ</span><h2>Городские сервисы и карты</h2><p>Карты и каталоги открываются по действию пользователя. Постоянное отслеживание местоположения не включается; разрешение геолокации запрашивается только при необходимости.</p><div class="cn-links"><a href="{{ '/walk/' | relative_url }}">Маршрут и навигация</a><a href="{{ '/museums/' | relative_url }}">Музеи и панорамы</a></div></article>
    <article class="cn-card"><span class="cn-state">НЕ ПОДКЛЮЧЕНО</span><h2>Удалённые вычисления и AI</h2><p>Необязательный ресурс для тяжёлой обработки. AI не является условием запуска книг, карты, музеев или семейного портала. Платные вычисления не включаются без отдельного согласия.</p><div class="cn-links"><a href="{{ '/ai-control/' | relative_url }}">Состояние помощника</a></div></article>
    <article class="cn-card"><span class="cn-state">LEGACY · ПРОЕКТ НЕ ПОДТВЕРЖДЁН</span><h2>Supabase</h2><p>Существующий адаптер сохранён в репозитории. Его клиентский файл указывает на проект bcotusztvddzbnwefnrq, тогда как README называет целевым rwxpuskxjwkzvgymfvdf. Подключение Supabase сейчас не подтверждено: управление проектами через доступный коннектор возвращает отказ в правах. Ничего не удаляем и не переключаем автоматически; до сверки Project Ref не считаем этот адаптер действующим хранилищем.</p></article>
  </div>
  <p class="cn-note"><strong>Правило подключения:</strong> Google Drive хранит семейные файлы и оригиналы. GitHub хранит исходный код, конфигурацию и реестры. Cloudflare Worker обеспечивает API и публикацию сайта. Эти роли связаны единым PROJECT_UID и реестром FOLDER_UID; файлы не копируются между платформами автоматически, исходники не перемещаются и не перезаписываются.</p>

  <section class="cn-card cn-resilience" data-region-resilience data-api-base="https://artbukabot.alexsandr-komarov1.workers.dev" aria-labelledby="cn-resilience-title">
    <span class="cn-state">ПРОВЕРКА ИЗ ТЕКУЩЕЙ СЕТИ</span>
    <h2 id="cn-resilience-title">Доступность сервисов</h2>
    <p>Проверка не запрашивает геолокацию и не передаёт семейные данные. Результат относится только к сети, из которой сейчас открыт сайт.</p>
    <div class="cn-resilience-grid">
      <article data-region-check="site"><strong>Текущая публикация</strong><span data-region-value>ДОСТУПЕН</span><small data-region-detail>Страница уже загружена.</small></article>
      <article data-region-check="worker"><strong>API и Worker</strong><span data-region-value>ПРОВЕРЯЕТСЯ</span><small data-region-detail>Ожидание ответа.</small></article>
      <article data-region-check="drive"><strong>Google Drive</strong><span data-region-value>НЕ ПРОВЕРЕНО</span><small data-region-detail>Наличие настройки не доказывает полный цикл работы с файлами.</small></article>
    </div>
    <div class="cn-links">
      <a href="https://artbukabot.alexsandr-komarov1.workers.dev/health" target="_blank" rel="noopener noreferrer">Проверить API напрямую ↗</a>
    </div>
    <p class="cn-note" data-region-summary aria-live="polite">Выполняется проверка API. Результат одного региона не доказывает доступность в остальных.</p>
    <button type="button" class="media-button" data-region-refresh>Повторить проверку</button>
    <p class="cn-note">Политика четырёх регионов: <a href="https://github.com/alexsandrkomarov1-wq/-ArtBukaBot-/blob/main/docs/REGIONAL_RESILIENCE.md" target="_blank" rel="noopener noreferrer">региональная устойчивость KOMAROVA_CORE</a>.</p>
</section>
  <script src="{{ '/assets/js/region-resilience.js' | relative_url }}" defer></script>

</section>
