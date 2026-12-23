# Интернет-режим Иры

## Режимы

- local: только локальный движок (Windows llama.cpp / Android native bridge, если подключён).
- internet: запрос проходит через защищённый Cloudflare Worker к серверному провайдеру.
- auto: сначала локальный движок; интернет-резерв разрешён только при явном согласии пользователя для текущего сообщения.

## Провайдерная архитектура

Первый включаемый адаптер: Cloudflare Workers AI через binding AI.
Модель по умолчанию: @cf/zai-org/glm-4.7-flash.
Вызов выполняется сервером через env.AI.run(). API key модели не нужен.

Интерфейс Worker отделён от провайдера. Дополнительный адаптер OpenAI-compatible предусмотрен, но не включён по умолчанию; для него потребуются AI_PROVIDER=openai-compatible, HTTPS AI_BASE_URL, AI_MODEL и секрет AI_API_KEY. Никакой внешний провайдер не активируется автоматически.

## Ограничение расходов

- Cloudflare Workers AI Free включает 10,000 Neurons в сутки без оплаты; счётчик сбрасывается в 00:00 UTC.
- GLM-4.7-Flash указан Cloudflare среди моделей, доступных на Workers Free.
- При превышении дневного лимита на Free дальнейшие запросы должны остановиться. Не подключать Workers Paid, prepaid AI Gateway credits или автоматический платный переход.
- Если аккаунт Cloudflare уже на Workers Paid, использование сверх включённой бесплатной квоты может тарифицироваться. До проверки тарифа и лимитов production inference не считать финансово безопасным.
- Не выполнять тестовые inference вызовы через wrangler dev без отдельной необходимости: Cloudflare указывает, что локальная разработка Workers AI всё равно вызывает удалённую модель и учитывается в usage.

## Приватность и доступ

- Согласие не сохраняется и изначально выключено.
- В облако передаётся только текущее текстовое сообщение. История диалога, файлы, локальные данные и сохранённая память не передаются.
- Google ID token используется только для проверки владельца на Worker и хранится в памяти вкладки, не в localStorage/sessionStorage.
- Worker проверяет подпись токена, audience, срок действия и email allowlist AI_ALLOWED_EMAILS. Если отдельный список не задан, используется уже существующий TELEGRAM_ALLOWED_EMAILS allowlist владельца.
- Provider credentials никогда не возвращаются браузеру. Cloudflare Workers AI использует binding, а не ключ в клиентском коде.
- Семейные оригиналы, документы, медицинские записи, частные переписки и геолокация не должны отправляться в облако. Для них сохраняется локальный режим.

## Настройка Cloudflare Worker

В конфигурации Wrangler:
- AI binding = AI.
- AI_PROVIDER = cloudflare-workers-ai.
- AI_MODEL = @cf/zai-org/glm-4.7-flash.

В Cloudflare Dashboard → Workers & Pages → artbukabot → Settings → Variables and Secrets:
- GOOGLE_OAUTH_CLIENT_ID должен быть настроен (существующая проверка Google ID token).
- AI_ALLOWED_EMAILS можно задать отдельным списком Google email; иначе используется TELEGRAM_ALLOWED_EMAILS.
- Не добавлять API key для Workers AI binding: он не требуется.

## Проверки перед включением

1. Убедиться, что Cloudflare account остаётся на Workers Free и не включён платный billing.
2. Убедиться, что production Worker получил AI binding, модель и owner allowlist.
3. Проверить GET /api/ai/config: возвращает только флаги, provider и model, не секреты.
4. Проверить, что неразрешённый Google email получает 401.
5. Проверить отсутствие согласия: браузер не отправляет POST /api/ai/chat.
6. Проверить, что Worker принимает только prompt, без истории.
7. Выполнить один обезличенный короткий тест после проверки тарифа и квоты.
8. Проверить, что local никогда не вызывает Worker.

## Состояние

Код маршрута, режимов и согласия реализован в main. Реальное облачное выполнение считается включённым только после подтверждения production Worker SHA, наличия AI binding, Google allowlist, Free billing и успешного обезличенного теста. Наличие binding в файле конфигурации само по себе не подтверждает, что Cloudflare production уже получил его.
