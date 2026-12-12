# Архивная схема R2: решение о выводе из проекта

**Статус:** SUPERSEDED 12.12.2026  
**Каноническая ветка:** `main`

Этот документ описывал экспериментальную схему семейного архива на Cloudflare R2. Владелец решил не использовать R2 и сохранить Google Drive как семейное файловое хранилище. Поэтому приведённые ниже прежние настройки Access, bucket и маршруты не являются инструкцией к выполнению.

## Действующее решение

- Google Drive хранит семейные файлы и оригиналы. Доступ предоставляется через существующие Google OAuth и `drive.file` flow.
- GitHub `main` хранит код, конфигурацию, документацию и реестры связей папок.
- Cloudflare Worker обслуживает сайт и API, но не хранит семейные оригиналы.
- R2 binding, bucket и семейные `/api/archive/*` и `/api/walks` маршруты отключены. Worker отвечает HTTP 410 на устаревшие URL.
- Исторические файлы `cloudflare/worker/src/family-cloud.js` и `assets/js/family-cloud.js` пока сохранены в репозитории, но не подключаются активной страницей или Worker.

## Что ещё не подтверждено

- Доступ на чтение и запись общей папки IRA KOMAROVA для каждого семейного аккаунта.
- Полный тест upload → read-back → SHA-256.
- Автоматическая синхронизация дерева Google Drive с реестром папок.
- Сквозной deployment Cloudflare и проверка доступности Worker из пользовательских сетей.

## Запреты

Не подключать `FAMILY_ARCHIVE`, не создавать bucket `komarova_core_privat`, не включать Cloudflare Access для старых R2 маршрутов, не перемещать и не удалять существующие Google Drive файлы. Для текущего состояния использовать [serverless bridge architecture](serverless-bridge-architecture.md) и `CORE/registries/storage_target_registry.json`.
