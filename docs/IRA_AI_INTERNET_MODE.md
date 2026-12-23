# Интернет-режим Иры

## Архитектура

- local: только локальный движок (Windows llama.cpp / Android native bridge, если подключён).
- internet: запрос проходит через Cloudflare Worker /api/ai/chat.
- auto: сначала локальный движок; интернет-резерв разрешён только при отмеченном согласии пользователя.

## Приватность

- Согласие не сохраняется и изначально выключено.
- В облако передаётся только текущее текстовое сообщение. История диалога, файлы, локальные данные и сохранённая память не передаются.
- Google ID token используется только для проверки владельца на Worker и хранится в памяти вкладки, не в localStorage/sessionStorage.
- Worker проверяет подпись Google ID token, aud, срок действия и email allowlist AI_ALLOWED_EMAILS.
- API key существует только в Cloudflare Worker secret AI_API_KEY; он никогда не возвращается браузеру.
- Интернет-режим не включится автоматически, если нет явного согласия, авторизации или конфигурации провайдера.

## Настройка Cloudflare Worker

В Cloudflare Dashboard → Workers & Pages → artbukabot → Settings → Variables and Secrets:

Variables:
- AI_BASE_URL: HTTPS base URL совместимого с OpenAI Chat Completions API, например https://api.example.com/v1.
- AI_MODEL: точный ID модели у выбранного провайдера.
- AI_ALLOWED_EMAILS: список разрешённых Google email через запятую.

Secrets:
- AI_API_KEY: ключ выбранного провайдера. Не добавлять в репозиторий, HTML, JS или wrangler.toml.
- GOOGLE_OAUTH_CLIENT_ID: OAuth Client ID для Google Identity Services; тот же ID должен совпадать с серверной проверкой токена.

Провайдер должен поддерживать HTTPS и OpenAI-совместимый POST /chat/completions API. Worker отклоняет redirect и не принимает произвольный URL от браузера.

## Проверки перед включением

1. Установить переменные и секреты в production Worker.
2. Проверить GET /api/ai/config: возвращает только флаги и имя модели, не ключ.
3. Проверить, что неразрешённый Google email получает 401.
4. Проверить отсутствие согласия: браузер не отправляет запрос.
5. Проверить, что в теле Worker запроса только prompt, без истории.
6. Проверить успешный ответ на коротком тестовом сообщении.
7. Проверить, что local никогда не вызывает Worker.

## Ограничения

В репозитории нет API-ключа провайдера, и настройка production secrets не выполняется коммитом. До внесения ключа и allowlist /api/ai/config корректно сообщает, что интернет-режим не настроен. Это ожидаемое безопасное состояние, а не повод подставлять тестовый ключ.
