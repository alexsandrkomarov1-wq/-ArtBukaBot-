# KOMAROVA_CORE — снимок состояния проекта

## Актуальная продуктовая основа — 2026-12-13

Постоянная главная страница: «Мой мир». Проект представляет личную цифровую среду с пространствами путешествий, медиатеки, семьи, календаря, файлового хранения, творчества, книг и историй, музыки, музеев, движения и личных интересов. Не использовать в постоянной главной странице поздравительную концепцию или дату дня рождения.

Текущая публикационная линия: только `main`. Не создавать ветки, PR, preview-копии и дублирующие модули. Перед удалением проверять все ссылки, импорты, workflows, тесты и Service Worker precache. Сначала исправлять существующий модуль; новый создавать только при отсутствии подходящего и после проверки дублирования. Удалять только подтверждённо неиспользуемые реализации после переноса нужных функций и успешных проверок.

**Дата актуализации:** 2026-12-13  
**Единственная рабочая и публикуемая ветка:** `main`  
**Исторические записи ниже отражают состояние на указанные даты и не отменяют текущую основу.**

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
- Google Drive — временное тестовое подключение, не утверждённый постоянный провайдер.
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


## Платформенный выпуск 1.2.4 — 2026-12-19

- Commit в `main`: `442e73f6f2fb7205b18b3f4cabeb9e7162b96a1e`; версия Windows desktop повышена с 1.2.3 до 1.2.4, чтобы updater мог распознать новый выпуск.
- GitHub Actions run 1343: `50551525400`. Сборки `build-site`, `build-windows`, `build-android`, `build-linux`, `build-macos` и `bundle-download` завершились success.
- Полный журнал, IDs артефактов, размеры, границы подтверждений и дальнейшие контрольные пункты: [`docs/RELEASE_RUN_1343_2026-12-19.md`](https://github.com/alexsandrkomarov1-wq/-ArtBukaBot-/blob/main/docs/RELEASE_RUN_1343_2026-12-19.md).
- На момент записи единая задача публикации GitHub Release ещё выполнялась. Не объявлять Release `platform-run1343`, целостность опубликованных assets или сквозное автообновление со старой установленной программы подтверждёнными до отдельных проверок.
- Старая локальная Windows-установка не заменялась и не изменялась.


### Итог публикации платформ 1.2.4 — run 1343

- **Постоянный Release опубликован:** [platform-run1343](https://github.com/alexsandrkomarov1-wq/-ArtBukaBot-/releases/tag/platform-run1343), не draft.
- Run `50551525400` завершился `completed / success`; build-site, Windows, Android, Linux, macOS, bundle-download и единая публикация успешны.
- В Release опубликованы Android APK, Windows x64 installer (два совместимых имени), `latest.yml`, blockmap, Linux AppImage, macOS DMG, полный platform ZIP и SHA256SUMS.
- Windows updater metadata независимо проверена: версия 1.2.4, размер и SHA-512 совпали с реально скачанным EXE. Windows Authenticode не настроен, установщик unsigned.
- Android APK независимо проверен: SHA-256 `141a42e6a00184ba860dcb558e66b79e0fbc71c12c29183471766cf6b3faf48c`; apksigner `Verifies`, v2 true, один signer; fingerprint `6ce4a3ebfde784bf2e0f78129ecf426023487afe506894d28528e933528ef925` совпадает с ранее утверждённым Android release certificate. Android runtime dependency audit PASS.
- Linux AppImage unsigned; macOS DMG unsigned и не нотариализирован. Эти ограничения явно отражены в Release.
- Windows desktop version 1.2.4; Android app version 1.2.3 / versionCode 101343.
- Старая локальная Windows-программа пользователя не заменялась. Установка новой версии и сквозное автообновление со старой установки не тестировались.
- Подробный протокол, ссылки, размеры, fingerprints и checksum: [`docs/RELEASE_RUN_1343_2026-12-19.md`](https://github.com/alexsandrkomarov1-wq/-ArtBukaBot-/blob/main/docs/RELEASE_RUN_1343_2026-12-19.md).


## Контрольная точка восстановления 1343 — 2026-12-20

- Опорная точка: GitHub Release `platform-run1343`, Actions run `50551525400`; подробные проверки и суммы сохранены в `docs/RELEASE_RUN_1343_2026-12-19.md`.
- Специальный алгоритм и ограничения восстановления: `docs/RECOVERY_CHECKPOINT_1343.md`.
- Последняя страница настроек `/settings/` дополнена зелёной кнопкой перехода к постоянному выпуску 1343 и жёлтой кнопкой перехода к автономному алгоритму с локального диска.
- Истечение срока обновления/уведомления/будущей лицензии не должно удалять программу, локальные данные, семейный архив, ключи или резервные копии.
- Известные локальные пути: release keystore `E:\\KOMAROVA_CORE\\backup\\KOMAROVA_CORE-release.jks`; каталог Android-пакетов `E:\\KOMAROVA_CORE\\Android\\`.
- Целевой каталог автономного комплекта `E:\\KOMAROVA_CORE\\Recovery\\platform-run1343\\` записан как требуемое место, но фактическое наличие ZIP/установщиков на диске E: не подтверждено.
- Веб-кнопки не выполняют автоматическую переустановку или восстановление данных. Жёлтая кнопка показывает алгоритм; реальная офлайн-проверка диска, сверка локального комплекта и тест восстановления в staging ещё не выполнены.
- Старая установленная Windows-программа не затрагивалась.

## Продолжение после контрольной точки 1343 — 2026-12-20

- Базовая точка возврата остаётся platform-run1343 и docs/RECOVERY_CHECKPOINT_1343.md; актуальное продолжение фиксируется в docs/RECOVERY_CONTINUATION_2026-12-20.md.
- Последний подтверждённый постоянный платформенный комплект на момент этой записи: platform-run1418, Android 1.2.5 / versionCode 101418, Desktop 1.2.5. Android package ID org.komarova.core; release certificate SHA-256 6ce4a3ebfde784bf2e0f78129ecf426023487afe506894d28528e933528ef925.
- Целевая следующая версия Android и Desktop синхронизирована на 1.2.7; пока не опубликована и не проверена, не называть её установленной/выпущенной.
- Pages run 3351, backend tests 3451 и agent self-test 2564 завершились success на commit 4abb0ce40676fcb73c32a2caef2461eaa4bd2a12. Platform build run 1450 и Main stability audit 1490 требуют финальной проверки.
- Android run 1449 выявил ошибку вызова DeviceGalleryImage; исправление в commit 4abb0ce40676fcb73c32a2caef2461eaa4bd2a12, run 1450 проверяет исправление. Не выдавать run 1449 APK за готовый.
- Windows verifyUpdateCodeSignature должен оставаться false согласно требованию владельца; это не равнозначно Authenticode. Не менять существующие ключи/сертификаты, не менять Linux-подпись и не удалять старые установки.
- Windows run 1418 unsigned; Linux AppImage unsigned; macOS arm64 DMG unsigned/not notarized. iOS IPA не подтверждён.
- Физическая проверка Android на Samsung M55, безопасное обновление поверх прежней установки, проверка всех страниц/рабочего стола, облачный end-to-end transfer и автономное восстановление с E: остаются открытыми.
- Проект семейный, не продаётся и не предполагает платную подписку. Прямое семейное распространение выполняется через GitHub Releases.

## Публикация platform-run1460 — 2026-12-20

- Последний постоянный релиз: platform-run1460, source commit 5d559aa445d6393199bd1312d294bb3852af8dc0, Actions run 50621135048, статус completed/success.
- Android 1.2.7 / versionCode 101460 / applicationId org.komarova.core; APK SHA-256 648e73da7b8bf4ac9382004a5cf5e7caa2b601f43c1cd75991a52c2717ff13a6; apksigner v2 verified; certificate SHA-256 6ce4a3ebfde784bf2e0f78129ecf426023487afe506894d28528e933528ef925 unchanged.
- Desktop Windows/Linux/macOS version 1.2.7. Windows Authenticode unsigned, Linux AppImage unsigned, macOS arm64 DMG unsigned/not notarized.
- Pages run 3370 и Worker identity run 1702 success на том же source commit. Backend tests 3470, Main stability audit 1509, agent self-test 2583 и registry validation 101 success.
- Новый release artifact record: CORE/registries/release_artifact_registry_1460.json. Актуальный continuation: docs/RECOVERY_CONTINUATION_2026-12-20.md. Точка возврата 1343 остаётся отдельной и неизменной.
- Нельзя считать физическую установку поверх старого APK, сохранность архива, плавность интерфейса, проверку всех экранов и облачную синхронизацию выполненными до теста владельца на Samsung M55 и других целевых устройствах.
- Проект остаётся личным семейным, не продаётся, платной подписки нет; семейная передача — через постоянный GitHub Release.
