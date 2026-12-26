---
layout: default
title: Downloads · KOMAROVA_CORE
permalink: /downloads/
description: Официальные сборки KOMAROVA_CORE, происхождение релиза, статусы платформ и проверки.
---

# KOMAROVA_CORE · загрузки и состояние платформ

**Последний подтверждённый общий CI-релиз:** [platform-run2300](https://github.com/alexsandrkomarov1-wq/-ArtBukaBot-/releases/tag/platform-run2300)

- Исходная ветка: `main`
- Исходный commit: `e6532f8fea07c78ac295906cd7cbdcbc7bdf6230`
- Workflow run: [51870964146](https://github.com/alexsandrkomarov1-wq/-ArtBukaBot-/actions/runs/51870964146)
- KOMAROVA_CORE Android: **1.2.21**, versionCode **102300**
- KOMAROVA_CORE Desktop: **1.2.21**
- Дата публикации: **26 декабря 2026, 00:35 UTC**
- Публикация общего релиза: **успешна**
- Проверка Pages + Worker (runtime, assets и health) для исходного SHA: **успешна**
- Проверка полного ZIP, recovery checkpoint и SHA256SUMS: **успешна**.

> Важно: успешная CI-сборка и публикация не равны подтверждённой установке на каждом физическом устройстве. Статусы ниже разделяют сборку, подпись, публикацию и реальное испытание.

## Загрузить опубликованный релиз

Все файлы и актуальные SHA-256 находятся в одном постоянном релизе:

**[Открыть platform-run2300 и все файлы](https://github.com/alexsandrkomarov1-wq/-ArtBukaBot-/releases/tag/platform-run2300)**

Прямые загрузки: [Android APK](https://github.com/alexsandrkomarov1-wq/-ArtBukaBot-/releases/download/platform-run2300/Ira-Komarova-Android-Release.apk) · [Windows EXE](https://github.com/alexsandrkomarov1-wq/-ArtBukaBot-/releases/download/platform-run2300/Ira-Komorova-Setup.exe) · [Linux AppImage](https://github.com/alexsandrkomarov1-wq/-ArtBukaBot-/releases/download/platform-run2300/ira-komarova-linux-x86_64.AppImage) · [macOS arm64 DMG](https://github.com/alexsandrkomarov1-wq/-ArtBukaBot-/releases/download/platform-run2300/Ira-Komorova-macOS-arm64.dmg) · [Полный ZIP](https://github.com/alexsandrkomarov1-wq/-ArtBukaBot-/releases/download/platform-run2300/KOMAROVA_CORE-All-Platform-Installers.zip) · [Архив восстановления](https://github.com/alexsandrkomarov1-wq/-ArtBukaBot-/releases/download/platform-run2300/KOMAROVA_CORE-Recovery-Checkpoint.zip) · [SHA256SUMS](https://github.com/alexsandrkomarov1-wq/-ArtBukaBot-/releases/download/platform-run2300/SHA256SUMS.txt) · [latest.yml](https://github.com/alexsandrkomarov1-wq/-ArtBukaBot-/releases/download/platform-run2300/latest.yml)

| Платформа | Пакет | Версия | Статус |
|---|---|---:|---|
| Android | `Ira-Komarova-Android-Release.apk` | 1.2.21 | APK подписан; apksigner и сертификат владельца проверены в CI |
| Windows x64 | `Ira-Komorova-Setup.exe` | 1.2.21 | Сборка опубликована; Authenticode не подтверждён |
| Linux x86_64 | `ira-komarova-linux-x86_64.AppImage` | 1.2.21 | Сборка опубликована; без подписи |
| macOS arm64 | `Ira-Komorova-macOS-arm64.dmg` | 1.2.21 | Сборка опубликована; подпись и notarization не подтверждены |
| Web / PWA | GitHub Pages | текущий `main` | Публикация Pages прошла проверку SHA |
| Android · отдельная Ирочка | `Irochka-Standalone-Android.apk` внутри полного ZIP | 0.2.1 | Отдельный APK собран, подпись и package ID проверены в CI; отдельным asset не загружался |
| iPhone / iPad | Safari PWA | — | Доступна веб-версия; нативная IPA в этом релизе не собиралась |

Дополнительные файлы релиза:

- `KOMAROVA_CORE-All-Platform-Installers.zip` — комплект платформенных установщиков.
- `KOMAROVA_CORE-Recovery-Checkpoint.zip` — контрольный архив исходников и состояния восстановления.
- `SHA256SUMS.txt` — контрольные суммы опубликованных файлов.
- `latest.yml` и `.blockmap` — метаданные Windows updater.

## Что именно подтверждено

1. Все пять основных CI jobs: сайт, Windows, macOS, Linux и Android — завершились успешно.
2. Объединённый релиз опубликован как `platform-run2300`.
3. Workflow проверил наличие платформенного ZIP, recovery checkpoint и SHA256SUMS в постоянном релизе.
4. Release gate подтвердил совпадение commit SHA для GitHub Pages, Worker runtime, Worker assets и health: `e6532f8fea07c78ac295906cd7cbdcbc7bdf6230`.
5. Публикация не подтверждает физическую установку, сохранность пользовательских данных после обновления, функциональный паритет или сквозную облачную синхронизацию. Эти испытания остаются отдельными задачами.

## Статусы подписи и безопасности

- Android: workflow проверяет APK подпись и сертификат владельца. Перед установкой сверяйте фактический APK и запись SHA-256 в релизе.
- Windows: установщик считается неподписанным, если в свойствах файла нет действительной Authenticode-подписи. Наличие `latest.yml` не является подписью.
- Linux: AppImage опубликован без подписи.
- macOS: arm64 DMG опубликован; подпись и notarization не подтверждены.
- Не используйте контрольную сумму как замену цифровой подписи. SHA-256 подтверждает совпадение файла с опубликованным манифестом, но не устанавливает личность издателя.

## Установка и проверка

1. Откройте [platform-run2300](https://github.com/alexsandrkomarov1-wq/-ArtBukaBot-/releases/tag/platform-run2300).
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
