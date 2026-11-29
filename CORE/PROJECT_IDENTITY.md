# KOMAROVA_CORE — единое имя проекта

## Каноническая идентичность

- Project ID: `KOMAROVA_CORE`
- Display name: `KOMAROVA_CORE`
- Local Windows root (current working copy): `C:\Users\KomarovA\KOMAROVA_CORE`
- Public source repository: `alexsandrkomarov1-wq/-ArtBukaBot-`
- Active development branch: `core-backend-foundation`
- Protected operational rule: не редактировать и не синхронизировать изменения в `main` без отдельного решения владельца.
- GitHub Pages: публичная витрина и документация, не хранилище приватного семейного архива.

## Имена рабочих компонентов

| Component | Canonical name | Purpose |
|---|---|---|
| Core | `KOMAROVA_CORE` | Общие схемы, реестры, контракты и политики |
| Local server | `KOMAROVA_CORE_LOCAL` | Старый локальный сервер, порт 8080, файл `server.py` |
| Test server | `KOMAROVA_CORE_TEST` | Отдельный тестовый сервер, порт 8081, файл `server.py.new` |
| Windows launcher | `KOMAROVA_CORE_LAUNCHER` | Отдельная переносимая папка запуска вне корня проекта |
| Plugin registry notebook | `KOMAROVA_CORE_Plugin_Support_Registry.ipynb` | Реестр источников и совместимости |
| Qwen research notebook | `KOMAROVA_CORE_Qwen_Research.ipynb` | Исследование и проверка локальной языковой модели |
| Qwen upstream reference | `Qwen2.5-1.5B-Instruct-q4f32_1-MLC` | Внешний notebook модели; не является отдельным проектом |

## Правила именования и синхронизации

1. Везде использовать Project ID `KOMAROVA_CORE`. Не создавать параллельные проекты с вариантами названия.
2. GitHub-репозиторий остаётся источником кода; рабочая ветка — `core-backend-foundation`.
3. Colab notebooks — исполняемые рабочие материалы, привязанные к тому же Project ID. Внешний notebook Hugging Face считается upstream reference; изменения проекта вносятся в канонический notebook внутри репозитория.
4. Локальная папка на диске C: остаётся рабочей копией. GitHub-синхронизация не означает автоматическую синхронизацию локальной папки или базы данных.
5. Порты 8080 и 8081 — два самостоятельных контура. Запускатель открывает оба, не объединяет базы и не завершает неизвестные процессы.
6. Launcher хранится отдельно от корня проекта. На рабочем столе размещается только ярлык.
7. Не включать в GitHub секреты, OAuth-токены, семейные оригиналы, персональные данные или приватную базу.
8. Не переименовывать, не перемещать и не перезаписывать существующие локальные файлы автоматически. Перед миграцией нужны инвентаризация, резервная копия, карта путей и план отката.

## Проверка готовности

Статусы должны различаться:
- `DOCUMENTED`: описано в документации.
- `COMMITTED`: записано в GitHub.
- `SYNCED_LOCAL`: получено в локальную папку и сверено.
- `RUNNING`: реально запущено.
- `VERIFIED`: проверено функциональным тестом.

Нельзя считать компонент работающим только потому, что его файл присутствует в репозитории или Colab открыл notebook.

## Единый идентификатор проекта и облачные учётные записи

- Stable Project UID: `KCORE-7F3A6B2E-2026-0001`
- Машиночитаемый паспорт: `CORE/PROJECT_MANIFEST.json`
- Любой компонент, notebook, launcher, отчёт или облачная интеграция должен ссылаться на этот Project UID и Project ID `KOMAROVA_CORE`.
- Legacy repository slug `-ArtBukaBot-` не является отдельным проектом и не меняет каноническое имя.
- TinyFish profile `KOMAROVA_CORE OCI Cloud Console` (ID `prof_c13b886a680449d8`) зарегистрирован в манифесте, но авторизация в нём пока не подтверждена.
- Google Mail account slot 1: `https://mail.google.com/mail/u/0/`, известный Colab/program account `alexsandr.komarov1@gmail.com`.
- Google Mail account slot 2: `https://mail.google.com/mail/u/1/#inbox`. Это отдельная учётная запись; её адрес нужно определить по фактической сессии Google. Не приравнивать её автоматически к контактному адресу разработчика.
- Контакт разработчика `alexsandr.komaov@gmail.com` хранится отдельно от подтверждённой идентичности второго Gmail account.
- Gmail account slots не объединяются: разные OAuth credentials, scopes, mailbox identities и доступы.
- Gmail, Google Drive и Colab — разные продукты Google; доступ к одному не означает доступ к остальным.
