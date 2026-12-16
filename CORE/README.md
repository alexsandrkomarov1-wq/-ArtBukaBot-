# KOMAROVA_CORE — единое ядро

> **Единый постоянный идентификатор проекта (UID):** `KCORE-7F3A6B2E-2026-0001`  
> **Supabase Project Ref:** `rwxpuskxjwkzvgymfvdf`  
> **Supabase Dashboard:** https://supabase.com/dashboard/project/rwxpuskxjwkzvgymfvdf

UID является постоянным идентификатором всего проекта. Не генерировать, не менять и не подменять его Supabase Project Ref.

Единая точка архитектурных контрактов для LOCAL и ONLINE. Это каталог исходного кода и публичных универсальных схем, а не место хранения семейных материалов или секретов.

## Структура

- `registries/plugin_support_registry.json` — реестр почтовых, социальных, облачных, медиа- и инфраструктурных источников.
- `registries/site_module_registry.json` — единая карта 19 пользовательских и системных модулей, маршрутов и их иерархии.
- `registries/ai_model_registry.json` — реестр моделей и их проверенного статуса.
- `ai_router/policy.md` — правила маршрутизации запросов к моделям.
- `tools/validate_registries.py` — локальная проверка целостности реестров без сетевых вызовов.

## Контракт
## Серверная архитектура

- [Главный паспорт серверной архитектуры и подключения](https://github.com/alexsandrkomarov1-wq/-ArtBukaBot-/blob/main/docs/server-architecture.md) — обязательный контракт для Launcher, LOCAL, ONLINE, БД, Supabase, облачных адаптеров, синхронизации и восстановления.
- [Общая концепция и переносимая архитектура](https://github.com/alexsandrkomarov1-wq/-ArtBukaBot-/blob/main/docs/portable-platform-and-community-roadmap.md).


- CORE определяет PERSON-ID, EVENT-ID, PLACE-ID, MATERIAL-ID, статусы и политики.
- LOCAL и ONLINE реализуют один контракт, но работают независимо.
- CORE хранит метаданные и ссылки, но не семейные оригиналы.
- Оригиналы неизменяемы; производные файлы получают новый MATERIAL-ID.
- Секреты, OAuth-токены, реальные семейные данные и координаты не входят в публичные файлы.
- Статус `RESEARCH` или `DESIGNED` не означает работающую интеграцию.
- Перевод в `LIVE_VERIFIED` возможен только после end-to-end тестов, обратного чтения, SHA-256, проверки разрешений и восстановления.

## Запуск проверки

Из корня репозитория:

```bash
python CORE/tools/validate_registries.py
```

Проверка использует только стандартную библиотеку Python и не требует сети, GPU или установки пакетов.
