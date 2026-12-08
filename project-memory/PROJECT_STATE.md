# KOMAROVA_CORE — снимок состояния проекта

**Дата снимка:** 2026-12-08  
**Рабочая ветка:** `core-backend-foundation`  
**Запрет:** `main` не изменять.

## Обновление архитектуры семейного облака — 2026-12-08
- Целевой пользовательский результат: небольшой постоянно доступный онлайн-сайт для фото, видео и прогулок; семейные оригиналы должны сохраняться в облаке и быть доступны на разных устройствах.
- Новая реализация находится в единственной временной ветке `feat/family-cloud-storage-walks`, созданной от `core-backend-foundation`; целевая ветка остаётся `core-backend-foundation`. `main` не изменять.
- Целевой backend: Cloudflare Worker `artbukabot` с приватным R2 binding `komarova-core-family-archive`; исходники находятся в draft PR #129, реальный Worker не подтверждён как развёрнутый.
- Потоковая загрузка фото/видео и облачные прогулки реализованы в коде, но не прошли реальный upload → read-back тест; до него файлы нельзя считать сохранёнными.
- Модель семьи: один общий архив на четырёх родственников, без раздельных личных библиотек. Текущий прототип авторизации Google Identity не проверен в Китае и должен быть заменён на независимый от Google вход до использования Ирой.
- Бесплатный safety ceiling в коде: 9 GiB на архив и 95 MiB на файл; платный тариф и автоматическое расширение запрещены без отдельного согласия.
- Статус: PR #129 Draft, целевая ветка `core-backend-foundation`, отставание от основы 0 коммитов. Статические проверки проходят на последнем полностью проверенном коммите; Cloudflare runtime и публичный URL остаются непроверенными.
- Supabase Free не является целевым backend для требования постоянно доступного сервиса, поскольку Free проекты могут автоматически приостанавливаться после периода низкой активности. Существующие Supabase проекты и данные не удалять и не переносить.
- Источники истины: `docs/serverless-bridge-architecture.md`, `docs/hosting-backend-and-domain.md`, статус в `status.md`.

## Подтверждённая идентичность
- GitHub: `alexsandrkomarov1-wq/-ArtBukaBot-`
- Публичная Pages-страница: https://alexsandrkomarov1-wq.github.io/-ArtBukaBot-/
- Локальная папка пользователя ранее указана как `C:\Users\KomarovA\KOMAROVA_CORE`; актуальный размер на этом компьютере пока не измерен.

## Структура репозитория (верхний уровень, наблюдалась через GitHub API)
`.github/`, `_data/`, `_layouts/`, `assets/`, `backend/`, `config/`, `desktop/`, `docs/`, `neon/`, `notebooks/`, `ops/`, `scripts/`, `tools/`, а также файлы сайта и конфигурации в корне. Существующие каталоги не перемещать без утверждения владельца.

## Постоянная память
- `project-memory/` создана в рабочей ветке.
- `PROJECT_STATE.md` — актуальный снимок.
- `DECISIONS.md` — журнал решений.
- Правила: `docs/PROJECT_FOLDER_AND_MEMORY_POLICY.md`.

## Размер: пока неполные данные
- GitHub API на 2026-11-27 вернул размер репозитория **880 KB** (приблизительная серверная оценка метаданных GitHub).
- Это НЕ размер локальной папки, не размер всех файлов пользователя, не размер облачных оригиналов и не объём резервных копий.
- Точный локальный размер `C:\Users\KomarovA\KOMAROVA_CORE` ещё не измерен.
- Размеры облачных хранилищ и медиа-архива не подтверждены.
- Не объявлять общий размер проекта известным, пока эти источники не измерены раздельно.

## Текущие ограничения
- Google Drive не выбран как хранилище семейных оригиналов; старые Drive-маршруты считаются legacy и не используются активной медиатекой.
- Google Identity не должен быть единственным способом семейного входа для Иры; требуется не-Google вариант и тест из Китая.
- Не менять существующий Supabase без отдельного разрешения.
- GitHub Pages — публичный интерфейс, не частное файловое хранилище.
- Оригиналы неизменяемы; обработанные копии — отдельные материалы.
- Второй проект пока не идентифицирован; его память/папку не создавать до получения точного имени и пути.

## Последние архитектурные направления
- Общая для двух проектов визуальная концепция 3D-Древа памяти описана в `docs/DUAL_PROJECT_3D_TREE_ARCHITECTURE.md`.
- Реализация 3D ожидает успешной проверки текущего CI baseline.
- Задача AG-020 имеет статус PROPOSED до начала реализации.


## Инвентаризация существующих проектов и хранилищ — 2026-11-28

### Supabase: уже существуют ровно два проекта в организации
- `KOMAROVA_CORE` — ref `bcotusztvddzbnwefnrq`, регион `eu-west-1`, статус `ACTIVE_HEALTHY`; назначение: backend семейного архива.
- `alexsandrkomarov1-wq's Project` — ref `dkwhhnzuqapqogknldyd`, регион `eu-west-1`, статус `ACTIVE_HEALTHY`; существующий второй проект, не создавать вместо него новый.
- В обоих проектах список таблиц схемы `public` пуст, миграций нет, 0 Storage buckets и 0 Auth users (подтверждено read-only SQL 2026-11-28).
- Запрещено создавать третий проект или удалять/переименовывать существующие. Панели dashboard открывались через браузерный помощник, но он не был авторизован в Supabase; read-only Supabase connector подтвердил метаданные проектов.

### GitHub и Google Drive: найденные существующие ресурсы
- В подключённом GitHub-аккаунте найден один репозиторий: `alexsandrkomarov1-wq/-ArtBukaBot-`; рабочая ветка `core-backend-foundation`. Второй GitHub-репозиторий в доступном списке не найден.
- В существующем Google Drive найден каталог `Мой диск / Colab Notebooks` (https://drive.google.com/drive/folders/1ANX9kXP8RVpGsvcEdMTH4aEj2Dkr87Ad) с двумя файлами Google Colab: `Untitled Google Colab` (367 КБ) и `OMIA Урал / OMIA Ural Google Colab` (278 КБ).
- Отдельная папка `KOMAROVA_CORE` в Google Drive и файл `Untitled1.ipynb` не найдены.
- `OMIA Урал` — кандидат на идентичность второго прикладного проекта, но его назначение пока не подтверждено владельцем. До подтверждения ничего в этих Colab-файлах не менять.
- Файл `Komarov.pdf` (34,4 МБ) обнаружен в корне Drive; не открывался и не изменялся.

### Синхронизация папок
- Онлайн-рабочая копия KOMAROVA_CORE обновляется только в `core-backend-foundation`.
- Локальная папка `C:\\Users\\KomarovA\\KOMAROVA_CORE` ранее измерена владельцем: 15 файлов / 0,16 МБ. Полная синхронизация с текущей веткой не подтверждена; локальные файлы не перезаписывались.
- Google Drive не синхронизировался и не изменялся: в нём нет одноимённой папки проекта. Существующие Colab-файлы оставлены нетронутыми.
- Не создавать дубликаты папок/репозиториев/ноутбуков. Перед синхронизацией второго проекта требуется однозначно привязать его к одному из существующих Colab-файлов или иному уже существующему ресурсу.


### Последняя проверка интерфейса и CI — 2026-11-28
- `/generations/`: TinyFish подтвердил отсутствие полей API, логина, пароля и кнопки подключения.
- `/media/`: TinyFish подтвердил отсутствие видимых Project URL/publishable key/формы подключения; email и пароль остались только в «Папка участника». Секретный service_role key не добавлен в публичный код. Publishable key остаётся в JS как публичный ключ браузерного клиента.
- Статус API: отвечает. Это не означает, что физическое хранилище готово: приватный bucket и таблица архива ещё не созданы.
- Кодовые проверки на commit `c34e5916830ae0289fd7340493d93c3adf377fc2`: Pages build/deploy success (run `46085362926`), backend tests success (run `46085362957`), PowerShell self-test success (run `46085363013`).
- Старые CI ошибки были связаны с устаревшими тестовыми контрактами, ожидавшими уже удалённую форму Supabase; контракты обновлены и прошли.
- Изменения выполнялись только в `core-backend-foundation`; `main` не затронута.


## Archive UI verification — 2026-11-28

- Published media page: `https://alexsandrkomarov1-wq.github.io/-ArtBukaBot-/media/`.
- Physical storage panel simplified to `Семья → Фамилия → Поколение → Участник → Год`; removed Project URL/key inputs, connection button, manual SQL link and setup instructions.
- Password field remains only in the participant folder section.
- Page now truthfully reports that the existing KOMAROVA_CORE Supabase project responds, but the private Storage bucket and archive registry table do not yet exist; uploads are unavailable.
- Live page was inspected after commit `e812376a6ebb6a73a03505f92a15665fbbe7d6c5` via TinyFish run `6a4431e7-edd7-42a4-8ee1-d075f627e31f`.
- CI for code commit `e812376a6ebb6a73a03505f92a15665fbbe7d6c5`: Pages build #490 success, backend tests #564 success, agent self-test #80 success. A docs-only follow-up commit `fe79a6ca7cafaf26d7ee7ec4b0e4ef74d9510a96` records this work.
- No Supabase schema or Storage changes were made. The prepared SQL remains unapplied pending explicit owner approval. No additional Supabase project, GitHub repository, or Drive folder was created.

## Рабочий снимок — 2026-11-30 · PR #53

- Рабочая ветка: `feature/ira-personal-world-desktop`; базовая ветка PR: `core-backend-foundation`. `main` не изменять.
- PR #53 «Create Ira's personal world desktop and wallpaper themes» остаётся открытым, не слитым. Текущий HEAD: `4cded402277595855d0cfb1698c418bd435197ea`.
- В `index.md` создан персональный экран «Мой мир» с переходами к путешествиям/3D-карте, медиатеке, семейному кругу, событиям, поколениям, облачному пространству, AI Control, AI Media Lab и личному кабинету. Добавлены пять лёгких CSS-обоев и переключатель фона.
- Исправлен контракт теста `check_ai_world.py`: он проверяет актуальный `ira-desktop`, а не прежнюю разметку `kc-entry`. Восстановлены ссылки на поколения, аккаунт и AI Media Lab.
- Исправлено сообщение медиатеки: API Supabase отвечает, но наличие таблицы `archive_items` и приватного Storage bucket `komarova_core_private` не подтверждено. Загрузка заблокирована до успешной проверки обоих ресурсов. Это согласуется с read-only инвентаризацией 2026-11-28: в существующих проектах не было таблиц и Storage buckets.
- Не создавались и не изменялись Supabase-проекты, таблицы, buckets, пользователи, OAuth, секреты или production-файлы. Платные сервисы не запускались.
- Проверки для HEAD `425cf3ea987fd4c3725c58f918ed731c9be8b5be`: GitHub Pages build success (run `46486373052`); backend tests success (run `46486372714`, 118 passed); KOMAROVA_CORE agent self-test success (run `46486372533`).
- Публикация не выполнена, PR не слит. Следующие самостоятельные этапы: визуальные папки путешествий с реальными фото/геометками; отдельная электронная библиотека и читатель; аудио/видео-проигрыватели и экспорт; подключение существующего AI worker; безопасная система передачи файлов. Не выдавать эти этапы за уже реализованные.


## Рабочий снимок — 2026-12-02 · мобильная графика и онлайн-публикация

- Рабочая ветка остаётся `core-backend-foundation`; `main` не изменялась. GitHub Pages workflow публикует при push в рабочую ветку.
- Главная: добавлен лёгкий CSS 2.5D-параллакс фонового слоя, приветствия и четырёх фоторамок. Параллакс реагирует на указатель/касание, отключается при `prefers-reduced-motion`; WebGL на главной не загружается.
- Архитектура: `/world-3d/` содержит Three.js-схему Петербурга и Canvas fallback. Добавлено снижение плотности рендера на слабых устройствах, ограничение частоты кадров и остановка цикла при скрытой вкладке.
- Путешествия: создана `/travel/` с 3D-глобусом, шестью демонстрационными городами и маршрутными дугами. Three.js загружается только по нажатию; сохраняется 2D Canvas fallback.
- Обсерватория: `/observatory/` получила отдельный включаемый по нажатию WebGL-режим звёздного неба и планет; исходный лёгкий Canvas-режим сохранён.
- Для мобильных сцен учтены `deviceMemory`, `hardwareConcurrency`, `navigator.connection.saveData`, `prefers-reduced-motion`, ограниченный pixel ratio и приостановка анимации при скрытой вкладке.
- Создан `scripts/check_mobile_3d.py`: проверяет обязательные функции и синтаксис встроенных JS-сцен через Node. Скрипт подключён к Pages build и backend CI. В Pages workflow добавлена проверка `ira-home-facade.js`.
- В ходе первой проверки обнаружены не связанные с графикой устаревшие CI-контракты: PWA-тест ожидал старый домашний экран, media-тест ожидал старую фразу. Контракты обновлены под действующий интерфейс. Итоговая сборка/деплой должны быть подтверждены отдельными Actions run после последних коммитов.
- Ограничения: Three.js загружается с jsDelivr и требует сеть; карты и реальные геоданные не встроены. Маршруты на глобусе демонстрационные, не навигационные. Обсерватория остаётся учебной моделью, не точным звёздным атласом. Фактические проверки на Samsung M55 / Chrome и iPhone / Safari не выполнены.
- Никакие фото, документы, Google Drive, Supabase, личные данные, платные сервисы и серверная инфраструктура не изменялись.


## Подтверждение публикации — 2026-12-02

- Финальный проверенный исходный коммит: `c70712520cdd287773d2e4d440961b9f7557d51a` на `core-backend-foundation`.
- GitHub Pages build/deploy: success, run `46823771593`. Сборка Jekyll, мобильный 2.5D/3D контракт, проверка синтаксиса сцен, PWA, медиатека, локальные ссылки и домашний портал прошли.
- Backend tests: success, run `46823771897`.
- KOMAROVA_CORE agent self-test: success, run `46823771742`.
- GitHub Pages deployment workflow: success, run `46823770265`.
- Публичный адрес: `https://alexsandrkomarov1-wq.github.io/-ArtBukaBot-/`. Новые разделы: `/travel/`, `/observatory/`, `/world-3d/`.
- Ограничение проверки: GitHub Pages web fetch из инструмента просмотра недоступен; CI подтверждает публикацию, но не заменяет ручное открытие сайта в Chrome/Safari. Тест на реальных Samsung/iPhone ещё не выполнен.


## 2026-12-02 — решение о бесплатной serverless-связке

- Владелец выбрал: GitHub Pages для интерфейса; Cloudflare Worker Free как stateless-посредник; внешний Gemini API для ИИ; Google Drive для семейных файлов.
- VPS, Render service, локальная нейросеть и постоянно работающий сервер для первого этапа не требуются. Не создавать платные ресурсы и не включать биллинг.
- Добавлены исходники Worker: `cloudflare/worker/src/index.js`, `wrangler.toml`, README и deployment workflow. Маршруты: health, текстовый Gemini, список файлов Drive, создание папок и загрузка до 10 MiB.
- Защита: точный CORS origin, Google ID-token проверка и allowlist email, API key только в Cloudflare Worker Secrets; Drive access token проверяется на соответствие тому же Google аккаунту.
- Worker stateless: не хранит семейные файлы и refresh tokens. Drive scope — `drive.file`; удаление и перезапись файлов не реализованы. Загрузка крупных видео требует отдельного resumable upload.
- Статус: исходник добавлен в GitHub, но Cloudflare Worker не развёрнут. Нет Cloudflare account secrets, Google OAuth Client ID, разрешённого списка семейных email и Gemini API key. Интерфейс сайта ещё не подключён к Worker.
- Не отправлять личные семейные материалы в бесплатный Gemini: бесплатный тариф может использовать предоставленный контент для улучшения продуктов Google.
- Документ: `docs/serverless-bridge-architecture.md`.


## 2026-12-02 — уточнение AI-провайдера для использования из Китая

- Первоначальная заготовка Worker переключена с Gemini API на Cloudflare Workers AI через встроенный binding AI.
- Причина: Google не поддерживает Gemini API в материковом Китае; не строить критический сценарий для Иры в Пекине на этом API.
- Выбранный тестовый endpoint: @cf/zai-org/glm-4.7-flash; Cloudflare указывает multilingual 100+ languages и Zero Data Retention. Это не подтверждает доступность из каждой китайской сети, требуется реальный тест.
- Workers Free включает 10 000 нейронов в сутки; при исчерпании бесплатной квоты запросы должны останавливаться. Платный Workers plan запрещён без отдельного решения.
- Удалён обязательный Gemini API key. AI binding задаётся в cloudflare/worker/wrangler.toml.
- Worker всё ещё не развёрнут, Cloudflare account и Google OAuth не настроены.
