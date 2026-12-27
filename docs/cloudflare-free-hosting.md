# Cloudflare Workers и бесплатная публикация KOMAROVA_CORE
## Назначение
Cloudflare Worker `artbukabot` — основной публичный сайт и API endpoint проекта. GitHub Pages — независимый резерв статических страниц из той же ветки `main`. Оба адреса доступны как адаптивный веб-сайт и PWA: Android Chrome, iPhone Safari, Windows, Linux и планшеты открывают соответствующую публикацию. Установка PWA выполняется средствами браузера; отдельный APK для Worker не существует.
## Рекомендуемая бесплатная архитектура
- Основной статический сайт: Cloudflare Workers Static Assets на `https://artbukabot.alexsandr-komarov1.workers.dev/`.
- Резерв статических HTML, CSS, JavaScript и публичных иллюстраций: GitHub Pages `https://alexsandrkomarov1-wq.github.io/-ArtBukaBot-/`.
- Динамические API и health/release identity: Cloudflare Worker.
- Личные семейные оригиналы: только отдельное приватное хранилище с проверенной авторизацией, резервным копированием и обратным чтением.
- GitHub repository не содержит семейных оригиналов, токенов, OAuth secrets или приватных материалов.
## Режим семейного сайта с низкой нагрузкой
100 000 вызовов Worker в день — это верхний лимит бесплатного тарифа, а не плановая нагрузка, которую сайт должен создавать. Для семейного сайта не нужны постоянные опросы сервера, фоновые обновления и автоматические запросы по таймеру. API вызывается только по действию человека: вход, запрос к помощнику, просмотр списка файлов или загрузка. Статические страницы, стили, скрипты и изображения основного сайта обслуживаются Cloudflare Static Assets напрямую и не должны запускать Worker script при обычном просмотре; GitHub Pages остаётся резервом статических страниц.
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
1. Сверить имя существующего сервиса `artbukabot` в Cloudflare Dashboard с `name` в `cloudflare/worker/wrangler.toml`; второй Worker не создавать.
2. Подключить существующий Worker к репозиторию `alexsandrkomarov1-wq/-ArtBukaBot-` через Cloudflare Workers Builds → GitHub OAuth/app authorization. Production branch — только `main`, preview deployments отключить.
3. Установить Root directory `/cloudflare/worker`, Build command `bash build-site.sh`, Deploy command `bash deploy-from-workers-builds.sh`. Это согласованная конфигурация с расположением entrypoint-скриптов: `build-site.sh` и `deploy-from-workers-builds.sh` сами вычисляют корень репозитория (`../..`). Build проверяет `WORKERS_CI_BRANCH` и `WORKERS_CI_COMMIT_SHA`, собирает сайт из корня репозитория и публикует точный SHA. Не менять Root directory на `/`, сохраняя команды для вложенной папки.
4. Не создавать пользовательский Cloudflare API token и не добавлять `CLOUDFLARE_API_TOKEN` в GitHub Actions. Workers Builds управляет собственным deployment credential после OAuth-подключения репозитория. Для локальной интерактивной работы с Wrangler используется `wrangler login` (Cloudflare OAuth).
5. Хранить Telegram, Google и другие секреты только в Cloudflare Worker Secrets. Они нужны только соответствующим дополнительным интеграциям, а не для запуска основной программы.
6. GitHub Actions workflow `.github/workflows/deploy-cloudflare-worker.yml` выполняет постпубликационную проверку: Pages и Worker должны отдавать один project UID и commit SHA; затем выполняются HTTP и браузерные проверки. Сам Worker публикует Cloudflare Workers Builds.
7. Для отката использовать предыдущую проверенную версию Worker через Cloudflare Deployments.
## Публикация на устройствах
Основной сайт: [KOMAROVA_CORE на Cloudflare](https://artbukabot.alexsandr-komarov1.workers.dev/). Резерв статических страниц: [KOMAROVA_CORE на GitHub Pages](https://alexsandrkomarov1-wq.github.io/-ArtBukaBot-/). На поддерживаемых устройствах браузер предлагает «Установить приложение» или «Добавить на главный экран». Это PWA-установка, а не APK. Android APK собирается отдельным Android workflow и не устанавливается в Cloudflare Worker.
