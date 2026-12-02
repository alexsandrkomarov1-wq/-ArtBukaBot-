# KOMAROVA_CORE — безсерверная связка сайта, ИИ и Google Диска

**Решение владельца от 2 декабря 2026 года.** Этот документ заменяет прежнее предложение об обязательном VPS для пользовательского сайта и лёгких запросов.

## Принятая схема

- **GitHub Pages** — публичный интерфейс, меню, тексты, CSS/JS, лёгкие 2.5D/3D-сцены.
- **Cloudflare Worker** — небольшой HTTPS-посредник, который работает только при запросе. Он не хранит семейные файлы и не запускает модель.
- **Gemini Developer API** — внешняя модель ИИ. Вызов идёт только через Worker; ключ хранится в Cloudflare Worker Secrets.
- **Google Drive** — семейное хранилище оригиналов и материалов. Worker передаёт запросы к Drive API, не превращаясь в файловый сервер.

Render и VPS не выбираются для этого этапа. Старый FastAPI backend сохраняется в репозитории как отдельный исторический/будущий контур, но не является обязательным для публичного интерфейса и первого AI/Drive bridge.

## Потоки

1. Пользователь входит через Google Identity Services. Worker локально проверяет подпись Google ID token по официальным ротируемым ключам Google, сверяет audience, issuer, срок действия и email с серверным списком разрешённых семейных аккаунтов.
2. Для действий с Drive пользователь отдельно выдаёт короткоживущее разрешение Google Drive scope `drive.file`. Токен передаётся Worker только в HTTPS-запросе и не записывается в Git, логи или постоянное хранилище Worker.
3. Текстовый запрос помощника отправляется на `POST /api/ai/chat`. Worker проверяет Google ID token, ограничивает длину текста и вызывает Gemini API с секретным ключом.
4. Работа с Drive идёт через `GET /api/drive/files`, `POST /api/drive/folders` и `POST /api/drive/upload`. Текущая загрузка ограничена 10 MiB на файл; крупные видео потребуют отдельного прямого resumable upload из браузера в Google Drive. Scope drive.file не открывает весь существующий семейный диск: Worker видит файлы, созданные приложением или отдельно открытые/выбранные пользователем. Для существующего архива потребуется отдельное безопасное подключение выбранных файлов либо новый каталог, которым управляет портал.
5. Worker не удаляет, не перемещает и не перезаписывает существующие семейные оригиналы. Создание папок идемпотентно по имени внутри выбранной родительской папки.

## Защита

- Разрешён только точный origin GitHub Pages; CORS не считается авторизацией.
- Все API-маршруты кроме `/health` требуют подтверждённый Google ID token.
- Email должен быть подтверждён Google и находиться в `ALLOWED_EMAILS`.
- Для Drive ID token и Drive access token должны относиться к одному и тому же Google-аккаунту.
- Секрет `GEMINI_API_KEY` и список `ALLOWED_EMAILS` задаются через Cloudflare Secrets, не коммитятся.
- Worker не имеет базы данных, локального диска, cron или фоновых задач. Нет запроса — нет работы.
- Не отправлять семейные фото, документы, переписку и личные сведения в Gemini на бесплатном тарифе. Использовать только нейтральные тексты и общие задания: политика бесплатного Gemini может разрешать использование запросов для улучшения сервисов Google.
- Ключ Gemini создаётся на уровне Google AI Studio. Не включать платный биллинг и не добавлять карту; при исчерпании бесплатной квоты помощник должен остановиться, а не переключаться на платный тариф.
- Установить лимиты и оповещения на стороне провайдера; бесплатные квоты и модели могут меняться.

## Текущие API-маршруты Worker

| Маршрут | Назначение | Состояние исходника |
|---|---|---|
| `GET /health` | Проверка Worker и конфигурации без раскрытия секретов | Реализован |
| `POST /api/ai/chat` | Текстовый запрос к Gemini | Реализован; требует секретный ключ и Google login |
| `GET /api/drive/files?parentId=...` | Список файлов выбранной папки | Реализован; требует Google Drive OAuth |
| `POST /api/drive/folders` | Создать папку, не плодя повторов | Реализован; требует Google Drive OAuth |
| `POST /api/drive/upload` | Загрузка файла до 10 MiB | Реализован; требует Google Drive OAuth |

## Что пока не подключено

- Cloudflare account и Worker deployment.
- Google OAuth Web Client ID и список разрешённых семейных email.
- Gemini API key.
- Drive OAuth consent/scope и реальное подключение папки семейного архива.
- Интерфейс входа, выдачи Drive-разрешения и помощника на сайте.
- Сквозная проверка на реальном аккаунте и телефоне.

До завершения этих пунктов сайт не должен показывать ИИ или Google Drive как подключённые. Worker исходник сам по себе не означает работающий сервис.

## Развёртывание

1. Создать/выбрать Cloudflare аккаунт на бесплатном Workers Free плане.
2. Создать API Token с минимальными правами Workers Scripts: Edit и Account Settings: Read для нужного аккаунта. Не выдавать Global API Key.
3. Добавить GitHub repository secrets `CLOUDFLARE_API_TOKEN` и `CLOUDFLARE_ACCOUNT_ID`, а также repository variable `CLOUDFLARE_DEPLOY_ENABLED=true` только после готовности аккаунта и секретов. Без этой переменной публикация Worker пропускается.
4. В Cloudflare Worker Secrets добавить `GEMINI_API_KEY`, `GOOGLE_OAUTH_CLIENT_ID` и `ALLOWED_EMAILS`.
5. Выполнить deploy через GitHub Actions workflow `.github/workflows/deploy-cloudflare-worker.yml`.
6. В Google Cloud Console создать OAuth client типа Web application и добавить origin GitHub Pages в Authorized JavaScript origins. Для Drive включить Google Drive API и запросить только `drive.file`.
7. После настройки записать публичный Worker URL в конфигурацию сайта. Сам URL не является секретом.
8. Проверить вход разрешённого аккаунта, отказ неизвестному аккаунту, текстовый AI-запрос, создание тестовой папки и загрузку тестового файла. Не использовать настоящие семейные оригиналы до завершения тестов.

## Экономика и ограничения

Cloudflare Workers Free на дату проверки документации: до 100 000 HTTP-запросов в день, 10 ms CPU на запрос и 128 MB памяти. Внешнее ожидание сети не считается CPU временем. Эти лимиты не гарантируют бесплатность стороннего ИИ: Gemini имеет отдельную бесплатную квоту, ограничения модели и политику обработки данных.

## Официальные источники

- Cloudflare Workers limits: https://developers.cloudflare.com/workers/platform/limits/
- Google Gemini API pricing: https://ai.google.dev/gemini-api/docs/pricing
- Google Identity Services: https://developers.google.com/identity/gsi/web
- Google OAuth web server / scopes: https://developers.google.com/identity/protocols/oauth2
- Google Drive API files: https://developers.google.com/workspace/drive/api/guides/manage-files
