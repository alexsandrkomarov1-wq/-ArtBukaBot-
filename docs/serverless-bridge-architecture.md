# KOMAROVA_CORE — безсерверная связка сайта, ИИ и Telegram

**Решение владельца от 2 декабря 2026 года.** Этот документ заменяет прежнее предложение об обязательном VPS для пользовательского сайта и лёгких запросов.

## Принятая схема

- **GitHub Pages** — публичный интерфейс, меню, тексты, CSS/JS, лёгкие 2.5D/3D-сцены.
- **Cloudflare Worker** — небольшой HTTPS-посредник, который работает только при запросе. Он не хранит семейные файлы и не запускает модель.
- **Cloudflare Workers AI** — внешняя управляемая модель ИИ на стороне Cloudflare. Worker вызывает модель через binding `AI`; отдельный ключ Gemini/OpenAI не нужен.
- **Telegram** — канал выдачи результатов и файлов напрямую в выбранный чат. Google Drive не является обязательным звеном и остаётся только необязательным адаптером.

Render и VPS не выбираются для этого этапа. Старый FastAPI backend сохраняется в репозитории как отдельный исторический/будущий контур, но не является обязательным для публичного интерфейса и первого AI/Drive bridge.

## Потоки

1. Пользователь входит через Google Identity Services. Worker локально проверяет подпись Google ID token по официальным ротируемым ключам Google, сверяет audience, issuer, срок действия и email с серверным списком разрешённых семейных аккаунтов.
2. Для действий с Drive пользователь отдельно выдаёт короткоживущее разрешение Google Drive scope `drive.file`. Токен передаётся Worker только в HTTPS-запросе и не записывается в Git, логи или постоянное хранилище Worker.
3. Текстовый запрос помощника отправляется на `POST /api/ai/chat`. Worker проверяет Google ID token, ограничивает длину текста и вызывает Cloudflare Workers AI через binding `AI`.
4. Работа с Drive идёт через `GET /api/drive/files`, `POST /api/drive/folders` и `POST /api/drive/upload`. Текущая загрузка ограничена 10 MiB на файл; крупные видео потребуют отдельного прямого resumable upload из браузера в Google Drive. Scope drive.file не открывает весь существующий семейный диск: Worker видит файлы, созданные приложением или отдельно открытые/выбранные пользователем. Для существующего архива потребуется отдельное безопасное подключение выбранных файлов либо новый каталог, которым управляет портал.
5. Worker не удаляет, не перемещает и не перезаписывает существующие семейные оригиналы. Создание папок идемпотентно по имени внутри выбранной родительской папки.

## Защита

- Разрешён только точный origin GitHub Pages; CORS не считается авторизацией.
- Все API-маршруты кроме `/health` требуют подтверждённый Google ID token.
- Email должен быть подтверждён Google и находиться в `ALLOWED_EMAILS`.
- Для Drive ID token и Drive access token должны относиться к одному и тому же Google-аккаунту.
- Список `ALLOWED_EMAILS` задаётся через Cloudflare Secrets, не коммитится. Отдельный ключ внешнего ИИ не требуется.
- Worker не имеет базы данных, локального диска, cron или фоновых задач. Нет запроса — нет работы.
- Первый выбранный текстовый модельный endpoint — `@cf/zai-org/glm-4.7-flash`, размещённый Cloudflare; на странице модели заявлен Zero Data Retention и поддержка 100+ языков. Несмотря на это, не передавать семейные оригиналы и чувствительные сведения до отдельной проверки политики данных и тестирования доступа из материкового Китая.
- Workers AI на бесплатном Workers плане предоставляет 10 000 нейронов в сутки. После исчерпания квоты запросы должны остановиться; не переходить на Workers Paid и не включать биллинг.
- Установить лимиты и оповещения на стороне провайдера; бесплатные квоты и модели могут меняться.

## Текущие API-маршруты Worker

| Маршрут | Назначение | Состояние исходника |
|---|---|---|
| `GET /health` | Проверка Worker и конфигурации без раскрытия секретов | Реализован |
| `POST /api/ai/chat` | Текстовый запрос к Cloudflare Workers AI | Реализован; требует Google login и AI binding, отдельный ключ модели не нужен |
| `GET /api/drive/files?parentId=...` | Список файлов выбранной папки | Реализован; требует Google Drive OAuth |
| `POST /api/drive/folders` | Создать папку, не плодя повторов | Реализован; требует Google Drive OAuth |
| `POST /api/drive/upload` | Необязательная загрузка файла в Drive | Реализован; требует Google Drive OAuth |\n| `POST /api/telegram/send` | Отправка текста прямо в Telegram | Реализован в исходнике; требует Telegram bot token и chat ID |\n| `POST /api/telegram/upload` | Отправка файла прямо в Telegram, до 10 MiB | Реализован в исходнике; требует Telegram bot token и chat ID |

## Что пока не подключено

- Cloudflare account и Worker deployment.
- Google OAuth Web Client ID и список разрешённых семейных email.
- AI binding Workers AI.
- Telegram bot token и chat ID в Cloudflare Worker Secrets/Variables, запуск бота пользователем и сквозная проверка доставки.
- Интерфейс входа, выдачи Drive-разрешения и помощника на сайте.
- Сквозная проверка на реальном аккаунте и телефоне.

До завершения этих пунктов сайт не должен показывать ИИ или Google Drive как подключённые. Worker исходник сам по себе не означает работающий сервис.

## Развёртывание

1. Создать/выбрать Cloudflare аккаунт на бесплатном Workers Free плане.
2. Создать API Token с минимальными правами Workers Scripts: Edit и Account Settings: Read для нужного аккаунта. Не выдавать Global API Key.
3. Отдельно добавить GitHub repository secrets `CLOUDFLARE_API_TOKEN` и `CLOUDFLARE_ACCOUNT_ID` в Settings → Secrets and variables → Actions. Значения не добавлять в файлы репозитория. Workflow проверяет наличие обоих секретов и явно завершает запуск ошибкой, если хотя бы одного не хватает; при наличии обоих выполняет публикацию Worker. Переменная `CLOUDFLARE_DEPLOY_ENABLED` не требуется.
4. В Cloudflare Worker Secrets добавить `GOOGLE_OAUTH_CLIENT_ID`, `ALLOWED_EMAILS` и `TELEGRAM_BOT_TOKEN` и `TELEGRAM_CHAT_ID` в Cloudflare Worker Secrets. Не помещать токен бота в GitHub, код сайта или URL. Отдельный ключ ИИ не требуется: модель подключается через AI binding в wrangler.toml.
5. Выполнить deploy через GitHub Actions workflow `.github/workflows/deploy-cloudflare-worker.yml`.
6. В Google Cloud Console создать OAuth client типа Web application и добавить origin GitHub Pages в Authorized JavaScript origins. Для Drive включить Google Drive API и запросить только `drive.file`.
7. После настройки записать публичный Worker URL в конфигурацию сайта. Сам URL не является секретом.
8. Проверить вход разрешённого аккаунта, отказ неизвестному аккаунту, текстовый AI-запрос, создание тестовой папки и загрузку тестового файла. Не использовать настоящие семейные оригиналы до завершения тестов.

## Экономика и ограничения

Cloudflare Workers Free на дату проверки документации: до 100 000 HTTP-запросов в день, 10 ms CPU на запрос и 128 MB памяти. Workers AI дополнительно предоставляет 10 000 нейронов в сутки; после лимита на Free-плане запросы останавливаются. Квоты и доступность моделей могут меняться.

## Официальные источники

- Cloudflare Workers limits: https://developers.cloudflare.com/workers/platform/limits/
- Cloudflare Workers AI pricing: https://developers.cloudflare.com/workers-ai/platform/pricing/
- Cloudflare GLM-4.7-Flash model: https://developers.cloudflare.com/workers-ai/models/glm-4.7-flash/
- Google Identity Services: https://developers.google.com/identity/gsi/web
- Google OAuth web server / scopes: https://developers.google.com/identity/protocols/oauth2
- Google Drive API files: https://developers.google.com/workspace/drive/api/guides/manage-files
