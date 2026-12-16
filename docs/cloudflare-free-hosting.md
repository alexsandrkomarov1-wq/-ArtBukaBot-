# Cloudflare Workers и бесплатная публикация KOMAROVA_CORE
## Назначение
Cloudflare Worker используется как лёгкий API-мост проекта. Публичный сайт остаётся доступен как обычный адаптивный веб-сайт и PWA: Android Chrome, iPhone Safari, Windows, Linux и планшеты открывают один URL. Установка PWA выполняется средствами браузера; отдельный APK для Worker не существует.
## Рекомендуемая бесплатная архитектура
- Статические HTML, CSS, JavaScript и публичные иллюстрации: GitHub Pages или Cloudflare Workers Static Assets.
- Динамические API: Cloudflare Worker.
- Личные семейные оригиналы: только отдельное приватное хранилище с проверенной авторизацией, резервным копированием и обратным чтением.
- GitHub repository не содержит семейных оригиналов, токенов, OAuth secrets или приватных материалов.
## Режим семейного сайта с низкой нагрузкой
100 000 вызовов Worker в день — это верхний лимит бесплатного тарифа, а не плановая нагрузка, которую сайт должен создавать. Для семейного сайта не нужны постоянные опросы сервера, фоновые обновления и автоматические запросы по таймеру. API вызывается только по действию человека: вход, запрос к помощнику, просмотр списка файлов или загрузка. Статические страницы, стили, скрипты и изображения остаются на GitHub Pages и не должны обращаться к Worker при обычном просмотре.
В Worker увеличен срок кеширования CORS preflight до 24 часов, чтобы браузер реже отправлял повторные OPTIONS-запросы. Ответы API с личными данными по-прежнему имеют `Cache-Control: no-store` и не кешируются.
## Бесплатный тариф и ограничения
По официальной документации Cloudflare Workers Free предоставляет до 100 000 вызовов Worker в день, CPU time 10 ms на вызов и до 128 MB памяти. Это запас бесплатного тарифа, а не цель по расходованию запросов. Статические файлы Workers Static Assets обслуживаются бесплатно и без ограничения числа запросов; лимит размера отдельного файла — 25 MiB, а число файлов на версию Worker — 20 000. Фактические лимиты и условия тарифов могут меняться, поэтому перед изменением архитектуры сверяйте официальные страницы:
- [Workers Static Assets](https://developers.cloudflare.com/workers/static-assets/)
- [Static Assets: billing and limitations](https://developers.cloudflare.com/workers/static-assets/billing-and-limitations/)
- [Workers Free limits](https://developers.cloudflare.com/workers/platform/limits/)
- [Deploy a static site](https://developers.cloudflare.com/workers/static-assets/get-started/)
- [Wrangler deployment and versions](https://developers.cloudflare.com/workers/versions-and-deployments/)
Бесплатный тариф не является обещанием бессрочного хранения данных, SLA или неизменности условий. Не используйте Worker как единственное место хранения оригиналов или резервных копий.
## Текущая конфигурация проекта
Worker source: `cloudflare/worker/src/index.js`
Wrangler config: `cloudflare/worker/wrangler.toml`
Deploy workflow: `.github/workflows/deploy-cloudflare-worker.yml`
Каноническая ветка: `main`
Worker stateless: код не сохраняет семейные файлы на собственный диск. Наличие маршрутов API не доказывает, что внешний провайдер уже подключён.
## Безопасное развёртывание
1. Сверить имя сервиса в Cloudflare Dashboard с `name` в `wrangler.toml`; не создавать второй Worker случайно.
2. Установить GitHub Actions secret `CLOUDFLARE_API_TOKEN` с минимально необходимыми правами. `account_id` уже указан в `cloudflare/worker/wrangler.toml`; дополнительный secret `CLOUDFLARE_ACCOUNT_ID` текущему workflow не требуется.
3. Проверить, что workflow `.github/workflows/deploy-cloudflare-worker.yml` публикует только `main` и использует существующий Worker `artbukabot`; не создавать второй Worker.
4. Хранить Telegram, Google и другие секреты только в Cloudflare Worker Secrets или GitHub Actions Secrets. Не добавлять значения в исходный код, коммиты, логи и переписку.
5. Разворачивать сначала тестовую версию, проверять `/health`, API, CORS и журналы, затем переключать production.
6. Для отката использовать предыдущую проверенную версию Worker через Cloudflare Deployments.
## Публикация на устройствах
Один и тот же публичный сайт открывается в браузере на всех устройствах: [KOMAROVA_CORE](https://alexsandrkomarov1-wq.github.io/-ArtBukaBot-/). На поддерживаемых устройствах браузер предлагает «Установить приложение» или «Добавить на главный экран». Это PWA-установка, а не APK. Android APK собирается отдельным Android workflow и не устанавливается в Cloudflare Worker.
