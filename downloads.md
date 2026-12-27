---
layout: default
title: Downloads · KOMAROVA_CORE
permalink: /downloads/
description: Официальные сборки KOMAROVA_CORE, происхождение релиза, статусы платформ и проверки.
---

# KOMAROVA_CORE · загрузки и состояние платформ

**Последний подтверждённый общий CI-релиз:** [platform-run2575](https://github.com/alexsandrkomarov1-wq/-ArtBukaBot-/releases/tag/platform-run2575)

- Исходная ветка: `main`
- Исходный commit: `1f5742d05a748c97141dcec87b15fc1a9e6c4581`
- Workflow run: [52116794922](https://github.com/alexsandrkomarov1-wq/-ArtBukaBot-/actions/runs/52116794922)
- KOMAROVA_CORE Android: **1.2.24**, versionCode **102575**
- KOMAROVA_CORE Desktop: **1.2.24**
- Windows x64: [скачать установщик 1.2.24](https://github.com/alexsandrkomarov1-wq/-ArtBukaBot-/releases/download/platform-run2575/Ira-Komorova-Setup.exe), SHA-256 `298fbf1a87275e85965b715d410702eea580ca30c3344c58b2f738789995a6e1` (unsigned).
- Дата публикации: **27 декабря 2026, 13:42 UTC**
- Публикация общего релиза: **успешна**
- Проверка Pages + Worker (runtime, assets и health) для исходного SHA: **успешна**
- Проверка полного ZIP, recovery checkpoint и SHA256SUMS: **успешна**.

> Важно: успешная CI-сборка и публикация не равны подтверждённой установке на каждом физическом устройстве. Статусы ниже разделяют сборку, подпись, публикацию и реальное испытание.

## Последний отдельный двухплатформенный релиз «Ирочка»

<badge>Опубликован · постоянный GitHub Release · immutable</badge>

**Ирочка Android 0.2.10 + Windows 1.2.22 · сборка 2564**  
[Открыть постоянный GitHub Release](https://github.com/alexsandrkomarov1-wq/-ArtBukaBot-/releases/tag/irochka-v0.2.10-android14plus-windows-v1.2.22-run2564) · [Журнал CI](https://github.com/alexsandrkomarov1-wq/-ArtBukaBot-/actions/runs/52109597354)

- Исходная ветка: `main`
- Исходный commit: `9c46817a0c6ee9319f334a90ba124dcbe6c569ad`
- Workflow run: **2564**, сборки Android, Windows, Linux и macOS завершились успешно; отдельный двухплатформенный Release опубликован.
- Android: отдельное приложение `org.komarova.irochka`, версия **0.2.10**, Android 14–16.
- Windows: установщик KOMAROVA_CORE x64, версия **1.2.22**.
- Android APK: **5 585 436 байт**; Windows EXE: **96 658 782 байта**.
- Файлы: [Android APK](https://github.com/alexsandrkomarov1-wq/-ArtBukaBot-/releases/download/irochka-v0.2.10-android14plus-windows-v1.2.22-run2564/Irochka-Standalone-Android.apk) · [Windows EXE](https://github.com/alexsandrkomarov1-wq/-ArtBukaBot-/releases/download/irochka-v0.2.10-android14plus-windows-v1.2.22-run2564/Ira-Komorova-Setup.exe) · [latest.yml](https://github.com/alexsandrkomarov1-wq/-ArtBukaBot-/releases/download/irochka-v0.2.10-android14plus-windows-v1.2.22-run2564/latest.yml) · [SHA256SUMS](https://github.com/alexsandrkomarov1-wq/-ArtBukaBot-/releases/download/irochka-v0.2.10-android14plus-windows-v1.2.22-run2564/SHA256SUMS.txt).

Контрольные суммы релиза:
- APK: `c96e60553f87959a04755dc46ab93405c64c949c026ae9de6edf5375eeab2647`
- Windows EXE: `58446064a84438c8df7bc93dff68c4f6e551b42a7eef814b587e666b6c30c2de`

### Интернет-исследование в Ирочке

В версии 0.2.9 добавлен отдельный переключатель 🌐 (по умолчанию выключен):
- общий поиск Google по ключевым словам;
- чтение до пяти найденных HTTPS-страниц и извлечение текста;
- извлечение доступных дат публикации и сортировка материалов по дате, неизвестные даты идут последними;
- передача прочитанных материалов трём локальным ролям: аналитику, проверяющему и синтезатору;
- возможность прочитать прямую HTTPS-ссылку;
- ссылки на прочитанные страницы показываются в итоговом ответе.

Внешнему поиску передаётся только текущий поисковый запрос. История переписки и личные данные в поисковик не отправляются. Содержимое страниц анализирует локальная модель. При ограничении Google или недоступности сайта Ирочка сообщает об ошибке и продолжает локально, не придумывая источники.

**Граница подтверждения:** CI подтвердил сборку сайта, браузерный smoke-тест, компиляцию Android, сборку APK и публикацию постоянного Release. Реальный поисковый запрос и чтение внешних страниц на физическом Samsung M55 после установки 0.2.11 ещё требуют отдельной проверки. Публикация APK сама по себе не доказывает, что сеть телефона и выдача Google работают в конкретной пользовательской среде.

## Загрузить опубликованный релиз

Все файлы и актуальные SHA-256 находятся в одном постоянном релизе:

**[Открыть platform-run2575 и все файлы](https://github.com/alexsandrkomarov1-wq/-ArtBukaBot-/releases/tag/platform-run2575)**

Прямые загрузки: [Android APK](https://github.com/alexsandrkomarov1-wq/-ArtBukaBot-/releases/download/platform-run2575/Ira-Komarova-Android-Release.apk) · [Windows EXE](https://github.com/alexsandrkomarov1-wq/-ArtBukaBot-/releases/download/platform-run2575/Ira-Komorova-Setup.exe) · [Linux AppImage](https://github.com/alexsandrkomarov1-wq/-ArtBukaBot-/releases/download/platform-run2575/ira-komarova-linux-x86_64.AppImage) · [macOS arm64 DMG](https://github.com/alexsandrkomarov1-wq/-ArtBukaBot-/releases/download/platform-run2575/Ira-Komorova-macOS-arm64.dmg) · [Полный ZIP](https://github.com/alexsandrkomarov1-wq/-ArtBukaBot-/releases/download/platform-run2575/KOMAROVA_CORE-All-Platform-Installers.zip) · [Архив восстановления](https://github.com/alexsandrkomarov1-wq/-ArtBukaBot-/releases/download/platform-run2575/KOMAROVA_CORE-Recovery-Checkpoint.zip) · [SHA256SUMS](https://github.com/alexsandrkomarov1-wq/-ArtBukaBot-/releases/download/platform-run2575/SHA256SUMS.txt) · [latest.yml](https://github.com/alexsandrkomarov1-wq/-ArtBukaBot-/releases/download/platform-run2575/latest.yml)

| Платформа | Пакет | Версия | Статус |
|---|---|---:|---|
| Android | `Ira-Komarova-Android-Release.apk` | 1.2.24 | APK подписан; apksigner и сертификат владельца проверены в CI; versionCode 102575 |
| Windows x64 | `Ira-Komorova-Setup.exe` | 1.2.24 | Сборка опубликована; Authenticode не настроен, установщик unsigned |
| Linux x86_64 | `ira-komarova-linux-x86_64.AppImage` | 1.2.24 | Сборка опубликована; без подписи |
| macOS arm64 | `Ira-Komorova-macOS-arm64.dmg` | 1.2.24 | Сборка опубликована; подпись и notarization не выполнялись |
| Web / PWA | GitHub Pages | текущий `main` | Публикация Pages прошла проверку SHA |
| Android · отдельная Ирочка | `Irochka-Standalone-Android.apk` внутри полного ZIP | 0.2.11 | APK собран и подписан; versionCode 302575; отдельным asset не загружался |
| iPhone / iPad | Safari PWA | — | Доступна веб-версия; нативная IPA в этом релизе не собиралась |

Дополнительные файлы релиза:

- `KOMAROVA_CORE-All-Platform-Installers.zip` — комплект платформенных установщиков.
- `KOMAROVA_CORE-Recovery-Checkpoint.zip` — контрольный архив исходников и состояния восстановления.
- `SHA256SUMS.txt` — контрольные суммы опубликованных файлов.
- `latest.yml` и `.blockmap` — метаданные Windows updater.

## Что именно подтверждено

1. Все пять основных CI jobs: сайт, Windows, macOS, Linux и Android — завершились успешно.
2. Объединённый релиз опубликован как `platform-run2575`.
3. Workflow проверил наличие платформенного ZIP, recovery checkpoint и SHA256SUMS в постоянном релизе.
4. Release gate подтвердил совпадение commit SHA для GitHub Pages, Worker runtime, Worker assets и health: `1f5742d05a748c97141dcec87b15fc1a9e6c4581`.
5. Публикация не подтверждает физическую установку, сохранность пользовательских данных после обновления, функциональный паритет или сквозную облачную синхронизацию. Эти испытания остаются отдельными задачами.

## Статусы подписи и безопасности

- Android: workflow проверяет APK подпись и сертификат владельца. Перед установкой сверяйте фактический APK и запись SHA-256 в релизе.
- Windows: установщик считается неподписанным, если в свойствах файла нет действительной Authenticode-подписи. Наличие `latest.yml` не является подписью.
- Linux: AppImage опубликован без подписи.
- macOS: arm64 DMG опубликован; подпись и notarization не подтверждены.
- Не используйте контрольную сумму как замену цифровой подписи. SHA-256 подтверждает совпадение файла с опубликованным манифестом, но не устанавливает личность издателя.

## Установка и проверка

1. Откройте [platform-run2575](https://github.com/alexsandrkomarov1-wq/-ArtBukaBot-/releases/tag/platform-run2575).
2. Выберите пакет своей платформы.
3. При необходимости скачайте `SHA256SUMS.txt` из того же релиза и проверьте файл локально.
4. Сверьте статус подписи выше.
5. После установки проверьте отображаемую версию приложения и сохранность локальных данных.

## Что ещё не объявляется готовым

Проект продолжает развиваться. Не считаются завершёнными только на основании наличия исходного кода или успешной сборки:

- физическая установка и обновление на Samsung Galaxy M55;
- установка и проверка Windows Desktop поверх предыдущей версии;
- физическая проверка macOS на Apple Silicon;
- нативная iOS/iPadOS IPA;
- сквозная авторизованная синхронизация между устройствами;
- полный паритет локального ИИ, голосового цикла и аппаратного ускорения на всех платформах;
- измерения производительности, памяти, температуры и автономности на целевых устройствах.

## Документы проекта

- [Публичная документация и оценка качества]({{ '/documentation/' | relative_url }})
- [Архитектурная дорожная карта](https://github.com/alexsandrkomarov1-wq/-ArtBukaBot-/blob/main/docs/portable-platform-and-community-roadmap.md)
- [Распределённая устойчивость и коллегиальное управление](https://github.com/alexsandrkomarov1-wq/-ArtBukaBot-/blob/main/docs/DISTRIBUTED_GOVERNANCE_AND_RESILIENCE.md)
- [Реестр платформ и клиентских возможностей](https://github.com/alexsandrkomarov1-wq/-ArtBukaBot-/blob/main/CORE/registries/platform_client_manifest.json)
- [Реестр фактических CI-артефактов](https://github.com/alexsandrkomarov1-wq/-ArtBukaBot-/blob/main/CORE/registries/release_artifact_registry.json)
- [Состояние готовности релиза](https://github.com/alexsandrkomarov1-wq/-ArtBukaBot-/blob/main/CORE/registries/release_readiness.json)
- [Политика цифровой подписи]({{ '/code-signing-policy/' | relative_url }})

---

**Правило достоверности:** версия, commit, workflow и файлы указываются как текущие только после проверки конкретного GitHub Release и его CI-журнала. Исторические записи не переписываются под новые релизы. Если актуальность не подтверждена, статус должен быть «не проверено», а не предположение.


**Дополнительная проверка Worker:** браузерный тест навигации был прерван обновлением Service Worker во время проверки canvas. Изоляция тестового контекста от Service Worker внесена коммитом `79667d952996027b3e1e46a18bc9b1b7bfaf7512`; повторная проверка ожидает завершения CI.
