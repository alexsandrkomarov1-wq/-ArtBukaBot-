# Аудит подписей и выпуска KOMAROVA_CORE

**Дата аудита:** 2026-12-20  
**Каноническая ветка:** `main`  
**Текущий исходный commit на момент аудита:** `7b848352797d0d4ea77dd4c5eda1491cc6795ad6`

## Краткий вывод

Подтверждена постоянная подпись Android APK прежним владельческим сертификатом. Подпись всех платформенных установщиков не подтверждена. В текущем CI Windows Authenticode-сертификат не настроен, Linux AppImage не подписан, macOS DMG не подписан и не нотариализован. Идентификатор проекта, пароль доступа и прикладной код владельца не являются цифровой подписью исполняемого файла.

## Подтверждённые результаты

### Android

- Package ID: `org.komarova.core`.
- Alias: `komarova-core-android`.
- SHA-256 сертификата: `6CE4A3EBFDE784BF2E0F78129ECF426023487AFE506894D28528E933528EF925`.
- В Actions run `50555677845` (source commit `36cafe4148ce9db4ad8a0b76adbac1907b8fe3f9`) сборка завершилась успешно.
- `apksigner verify` вернул `Verifies`; отпечаток подписанта совпал с закреплённым сертификатом.
- Сборка получила `versionCode 101351`, выше ранее опубликованного `101343`.
- Артефакт APK создан и доступен в Actions artifact, но отдельная задача Android Release была skipped из-за условия `workflow_dispatch`; единая публикация Release для run 1351 завершилась ошибкой API 403. Поэтому новый APK из run 1351 не считается опубликованным постоянным Release.

### Windows

- В run `50555677845` секреты `WIN_CSC_LINK`, `WIN_CSC_KEY_PASSWORD` и `WIN_PUBLISHER_NAME` пришли в сборку пустыми.
- Лог electron-builder сообщает `no code signing certificate configured, signing is skipped` для приложения и установщика.
- Следовательно, EXE из этой сборки unsigned. Успешная упаковка и SHA-256 не заменяют Authenticode.
- Отдельная signed-release workflow требует эти три значения и останавливается, если они отсутствуют.
- Заявка SignPath Foundation в документации проекта обозначена как pending; выдача сертификата и подключение SignPath не подтверждены.

### Linux и macOS

- Linux AppImage собран без цифровой подписи.
- macOS DMG собран без Developer ID signing и без notarization.
- Нельзя переносить Android сертификат или Windows Authenticode на Linux/macOS: платформенные механизмы доверия различаются.

### Web, Pages и Cloudflare Worker

- Для commit `36cafe4148ce9db4ad8a0b76adbac1907b8fe3f9` GitHub Pages build, deploy и live publication verification завершились success.
- Проверка Cloudflare Worker для того же Pages commit завершилась success: release identity, runtime SHA, asset SHA и health contract совпали.
- HTTPS защищает транспорт и подтверждает домен/сертификат TLS; это не Authenticode/APK code signing.

## Исправления, внесённые в main

1. `desktop/package.json`: фактическое текущее значение `build.win.verifyUpdateCodeSignature` — `false`, сохранено по прямому требованию владельца. Предыдущая фраза этого аудита о переключении на `true` была ошибочной и не должна использоваться как описание текущей конфигурации. Это не создаёт подпись Windows: опубликованный Windows installer остаётся unsigned, пока не настроен и не проверен Authenticode.
2. `.github/workflows/platform-installers.yml`: текст комплекта установки исправлен. Неподписанные Windows пакеты больше не описываются как доверенные обновления; `latest.yml`, blockmap и хеши обозначены как метаданные/контроль целостности, а не подпись издателя.
3. `docs/CODE_SIGNING_POLICY.md`: зафиксировано различие между PROJECT_UID/паролем доступа и криптографической подписью бинарных файлов; подчёркнуто, что подписи платформ специфичны.

Коммиты этих изменений:
- `bfb22970bb0940381f18d6aaf04974736e21edbd` — включена проверка подписи Windows updater по умолчанию.
- `3837b1ac6dfe37562aa6e408103b56585bd5c56e` — исправлено описание Windows пакетов.
- `7b848352797d0d4ea77dd4c5eda1491cc6795ad6` — обновлена политика подписи.

## Публикация и CI

- Pages для предыдущего исправления навигации опубликован и проверен.
- Cloudflare Worker для того же SHA проверен успешно.
- Платформенный run `50555677845` собрал Android, Windows, Linux, macOS и ZIP успешно.
- Публикация `platform-run1351` завершилась ошибкой: GitHub API ответил `403 Resource not accessible by integration` при создании Release, хотя job запросил `contents: write`. Новый постоянный Release из этого run не создан.
- Последний commit аудита `7b848352797d0d4ea77dd4c5eda1491cc6795ad6` запустил новые Actions workflows; их результаты на момент записи ещё выполнялись/ожидались. Успех сборки и публикации для этого SHA пока не заявляется.

## Что требуется для полной подписи всех платформ

1. Windows: настроить действительный Authenticode signing certificate в Actions secrets `WIN_CSC_LINK`, `WIN_CSC_KEY_PASSWORD`, `WIN_PUBLISHER_NAME`, затем проверить подписи EXE приложения и установщика через `Get-AuthenticodeSignature`.
2. Linux: выбрать и настроить подходящий механизм подписи/проверяемого происхождения пакета, затем проверять подпись при выпуске.
3. macOS: использовать Apple Developer ID Application/Installer signing и notarization, затем проверить результат штатными средствами Apple.
4. GitHub Releases: устранить запрет/недостаток прав, из-за которого Actions job получает HTTP 403 на POST /releases. Не подменять токен или сертификат фиктивными значениями.
5. После каждого выпуска сверять source SHA, run ID, package ID/version, SHA-256, подпись платформы и опубликованные assets. Отдельно проверять установку и обновление на физических устройствах.

## Защита существующих установок

- Android Keystore не заменялся и не перевыпускался.
- Старая установленная Windows-программа пользователя не изменялась.
- Новые пакеты не устанавливались на устройства пользователя.
- Не считать физическую установку, сохранность пользовательских данных или сквозную облачную синхронизацию подтверждёнными этим аудитом.


## Дополнение: ранее созданный локальный Windows-сертификат

В ходе сверки с ранее проведённой локальной проверкой владельца найден сертификат:

- Subject: `CN=KOMAROVA_CORE Local Code Signing`.
- Thumbprint: `31FA74D7BB9EA10B97753A5C96372A15872B3A06`.
- Это локальный self-signed сертификат, не публичный OV-сертификат удостоверяющего центра.
- Ранее подтверждалось наличие private key и локальная проверка отдельного тестового файла со статусом `Valid`; при этом опубликованный `Ira-Komorova-Setup.exe` в той же проверке имел статус `NotSigned`.
- Наличие сертификата в локальном Windows certificate store не означает, что он экспортирован в PFX, доступен GitHub Actions или установлен как доверенный на других компьютерах. В CI run `50553060038` и `50555677845` переменные `WIN_CSC_LINK` и `WIN_PUBLISHER_NAME` были пустыми, и electron-builder пропустил подпись.
- В текущем аудите нет доказательства, что PFX был экспортирован или соответствующий GitHub Actions secret создан. Не считать локальную подпись тестового файла подтверждением подписи опубликованного EXE.

Этот сертификат можно рассматривать как локальную подпись для частного использования на компьютерах, где установлен доверенный публичный сертификат. Он не обеспечивает автоматическое доверие на незнакомых устройствах и не заменяет публичный OV-сертификат. Не экспортировать и не передавать private key без отдельной безопасной процедуры.

## Уточнение формулировки «подпись во всех программах»

Подтверждённая прикладная идентичность KOMAROVA_CORE и пароль доступа не равны подписи бинарного файла. Android имеет собственную подтверждённую APK-подпись; Windows имеет локальный self-signed сертификат, но CI EXE пока unsigned; Linux/macOS требуют отдельные механизмы подписи. Универсального сертификата, который одной операцией подписывает все платформенные пакеты, нет.


## Актуализация после восстановления 1343 — 2026-12-20

- Постоянный текущий релиз, подтверждённый GitHub Releases API: `platform-run1418`, Android 1.2.5 / versionCode 101418, Desktop 1.2.5.
- Android package ID остаётся `org.komarova.core`; ожидаемый release certificate SHA-256 остаётся `6ce4a3ebfde784bf2e0f78129ecf426023487afe506894d28528e933528ef925`. Keystore, alias и сертификат не заменялись.
- Windows `verifyUpdateCodeSignature: false` — настройка updater, не доказательство подписи; Windows run 1418 unsigned. Linux AppImage unsigned. macOS DMG unsigned and not notarized.
- Android 1.2.7 и Desktop 1.2.7 — целевая версия следующей сборки; до успешной сборки, apksigner-проверки, постоянной публикации и сверки assets она не считается выпущенной.

## Проверка подписи выпуска 1460 — 2026-12-20

- Android release run 1460 (50621135048): Gradle BUILD SUCCESSFUL; versionCode 101460; apksigner verified APK Signature Scheme v2; signer certificate SHA-256 6ce4a3ebfde784bf2e0f78129ecf426023487afe506894d28528e933528ef925; RSA 3072. Сертификат совпадает с ранее подтверждённым владельческим сертификатом.
- Опубликованный APK: Ira-Komarova-Android-Release.apk, SHA-256 648e73da7b8bf4ac9382004a5cf5e7caa2b601f43c1cd75991a52c2717ff13a6.
- Windows run 1460 installer unsigned: Authenticode credentials are not configured. Windows updater verifyUpdateCodeSignature remains false by owner instruction; this does not imply a binary signature.
- Linux AppImage unsigned. macOS arm64 DMG unsigned and not notarized. Не переносить Android сертификат на Windows/macOS/Linux и не менять существующие ключи.
- Physical installation/update and data continuity remain unverified.
