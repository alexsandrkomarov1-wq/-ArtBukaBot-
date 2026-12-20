# KOMAROVA_CORE — продолжение контрольной точки восстановления

**Дата:** 2026-12-20  
**Базовая точка:** platform-run1343 / commit f12cc2284e27c2a02e34f07d167abc203dd6127c  
**Единственная рабочая ветка:** main

Назначение: продолжать работу с зафиксированного состояния, не начинать проект заново и не подменять подтверждённые результаты черновыми планами.

## 1. Неизменяемая база восстановления

- Сохранить исходную точку platform-run1343 и её протокол docs/RECOVERY_CHECKPOINT_1343.md.
- Не переписывать и не заменять контрольные суммы, подписи, исходные assets и исторические факты выпуска 1343.
- Новые состояния выпусков добавлять отдельными записями. Исторический checkpoint остаётся доступным для возврата.
- Не удалять старые установки, семейные данные, локальные оригиналы, архивы, keystore, сертификаты и резервные копии из-за даты или сбоя.
- Не создавать ветки, PR, второй репозиторий или дублирующие проекты. Продолжать в main.

## 2. Последний постоянный комплект, подтверждённый GitHub Releases API

Release: https://github.com/alexsandrkomarov1-wq/-ArtBukaBot-/releases/tag/platform-run1418  
Source commit: 984ac49820e2bf7815db9497397ef4f137015c0a  
Workflow run: 50615927224  
Дата публикации: 2026-12-20

| Платформа | Версия | Состояние подписи |
|---|---|---|
| Android | 1.2.5, versionCode 101418 | APK опубликован; workflow сообщает проверку ожидаемого владельческого сертификата |
| Windows x64 | 1.2.5 | Installer unsigned: Authenticode не настроен |
| Linux x86_64 | 1.2.5 | AppImage unsigned |
| macOS arm64 | 1.2.5 | DMG unsigned, not notarized |
| iOS/iPadOS | Нет подтверждённого IPA | Нативная сборка не выпущена |

Android asset Ira-Komarova-Android-Release.apk: 68,638,714 bytes; GitHub asset digest sha256:6597dbc66e94d494b48ce5d673f618d11b47a063455e4c22f39feaae79aa5e2f.

Другие опубликованные assets включают Windows Setup.exe, latest.yml, .blockmap, Linux AppImage, macOS DMG, полный ZIP и SHA256SUMS.txt. Полные digest перечислены в Release. Release 1418 не является точкой возврата 1343, а является более новым опубликованным комплектом.

## 3. Идентичность и подписи — обязательные ограничения

- Android package ID: org.komarova.core.
- Ожидаемый Android release certificate SHA-256: 6ce4a3ebfde784bf2e0f78129ecf426023487afe506894d28528e933528ef925.
- Android keystore, alias komarova-core-android и существующий сертификат не заменять и не перевыпускать.
- Windows verifyUpdateCodeSignature: false сохраняется по прямому требованию владельца. Это настройка Electron updater, а не цифровая подпись установщика.
- Не объявлять Windows EXE подписанным, если Get-AuthenticodeSignature не подтвердил подпись опубликованного файла.
- Linux-подпись не менять. Не переносить сертификат одной платформы на другую.
- Не публиковать private keys, пароли или секреты в GitHub, Pages, logs или ZIP.

## 4. Текущая линия версий и CI

- Следующая целевая версия Android и Desktop синхронизирована в исходниках как 1.2.7. Номер в исходниках не является доказательством выпуска.
- Android versionCode должен оставаться монотонно возрастающим; он формируется CI из номера workflow run.
- Последняя подтверждённая публикация остаётся platform-run1418, пока новый постоянный Release не создан и не проверен.
- GitHub Pages run 3351 завершился success на commit 4abb0ce40676fcb73c32a2caef2461eaa4bd2a12.
- Backend tests run 3451 завершился success на том же commit.
- Agent self-test run 2564 завершился success на том же commit.
- Main stability audit run 1490 и платформенный build run 1450 должны быть сверены с окончательными результатами и актуальным HEAD перед признанием выпуска готовым.
- Worker identity run 1682 прошёл на предыдущем commit c47d625703bea99d9d4fcefedd23d4699e673513; для более нового main требуется отдельное совпадение commit/runtime/asset SHA.
- Android run 1449 завершился failure из-за некорректного вызова DeviceGalleryImage (обязательные scaleType и edgePx, синтаксис вызова). Исправление внесено в 4abb0ce40676fcb73c32a2caef2461eaa4bd2a12; проверка run 1450 должна подтвердить компиляцию.

## 5. Восстановление с физического диска E:

Известные пути, ранее зафиксированные владельцем:
- E:\\KOMAROVA_CORE\\backup\\KOMAROVA_CORE-release.jks
- E:\\KOMAROVA_CORE\\Android\\
- E:\\KOMAROVA_CORE\\Recovery\\platform-run1343\\

Физическое наличие полного комплекта, совпадение его хэшей и тестовое восстановление в staging не подтверждены. Путь в документации не является доказательством наличия файлов. До проверки диска не менять его содержимое и не считать локальную автономную копию готовой.

## 6. Что не считать завершённым без физической проверки

- Установка нового APK поверх прежней версии на Samsung M55.
- Совпадение подписи при обновлении и сохранность локального архива/IndexedDB.
- Перелистывание всех экранов, плавность рабочего стола, меню, возврат домой и масштабирование.
- Android permissions для полной/частичной медиатеки на разных версиях ОС.
- Автоматическое обнаружение обновления, скачивание, установка поверх и сохранение данных.
- Windows update через GitHub Releases, безопасная установка рядом со старой копией и сохранность пользовательских данных.
- Сквозная передача файлов Web ↔ Android ↔ Windows с read-back и SHA-256.
- Автономное восстановление с E: в отдельный staging-каталог.

CI, HTTP 200 и наличие кнопки не заменяют эти проверки. Статус каждого пункта — «не проверено», пока не получено фактическое подтверждение.

## 7. Семейное назначение и распространение

KOMAROVA_CORE — личный семейный проект, не продаётся, не предполагает платной подписки и не требует коммерческой публикации в магазинах. Семейная передача выполняется напрямую через постоянные GitHub Releases. Для передачи Ире использовать один проверенный Release, его SHA-256 и подпись Android APK; не пересылать временные Actions Artifacts и дублирующие APK.

## 8. Приоритеты продолжения до 21 декабря

1. Получить одну финальную сборку с едиными версиями Android/Desktop 1.2.7.
2. Проверить Android apksigner, fingerprint, package ID, versionName, versionCode, SHA-256 и опубликованный asset.
3. Проверить Windows installer, latest.yml, blockmap, версию и SHA-512/SHA-256; честно сохранить статус unsigned, если Authenticode отсутствует.
4. Проверить macOS DMG и Linux AppImage как сборки, не меняя существующие механизмы Linux.
5. Сверить Pages и Worker на одном актуальном main commit; проверить release identity.
6. Обновить статические страницы настроек, загрузок, статуса, готовности и помощи, чтобы они не ссылались на устаревшие номера выпусков.
7. Сохранить этот continuation record и приложить протокол фактического нового Release.
8. После публикации пользователь проверяет на телефоне прокрутку страниц и рабочий стол. Не удалять старую версию до успешного теста.

**Критерий:** следующий этап начинается с этого файла и docs/RECOVERY_CHECKPOINT_1343.md; повторно создавать проект, восстанавливать уже имеющиеся модули или пересобирать память с нуля не требуется.
## 9. Последний опубликованный выпуск — platform-run1460

- Постоянный Release: https://github.com/alexsandrkomarov1-wq/-ArtBukaBot-/releases/tag/platform-run1460.
- Workflow run 50621135048 / run number 1460 / completed success.
- Source commit: 5d559aa445d6393199bd1312d294bb3852af8dc0.
- Android: versionName 1.2.7, versionCode 101460, applicationId org.komarova.core; APK Ira-Komarova-Android-Release.apk, 68,698,702 bytes, SHA-256 648e73da7b8bf4ac9382004a5cf5e7caa2b601f43c1cd75991a52c2717ff13a6.
- Android signing: apksigner v2 verified; signer DN CN=KOMAROVA_CORE Android, OU=Release, O=KOMAROVA_CORE; certificate SHA-256 6ce4a3ebfde784bf2e0f78129ecf426023487afe506894d28528e933528ef925; RSA 3072. Это тот же сертификат, не новый.
- Desktop Windows/Linux/macOS: 1.2.7. Windows installer unsigned без Authenticode; Linux AppImage unsigned; macOS arm64 DMG unsigned/not notarized.
- Pages run 3370 success; Worker identity run 1702 success на том же source commit. Backend tests 3470, Main stability audit 1509, agent self-test 2583 и registry validation 101 success.
- Полный перечень файлов, размеров и SHA-256: CORE/registries/release_artifact_registry_1460.json и SHA256SUMS.txt внутри Release.
- Новая версия готова к скачиванию, но не считается физически установленной или проверенной на Samsung M55. Перед установкой скачивать только один APK из Release 1460; не скачивать повторно старые версии и не удалять установленную программу.
- Не проверены физически: обновление поверх старой установки, сохранность локального архива, все страницы/жесты/рабочий стол, автоматическое получение следующего обновления и сквозная облачная передача. Это следующий этап проверки владельца.


## 10. Аудит восстановления и нативного медиапространства — 2026-12-20

- Сравнение `platform-run1418` → `4abb0ce40676fcb73c32a2caef2461eaa4bd2a12` показало 40 коммитов и 18 затронутых файлов. Серия включает добавление нативной галереи Android, просмотр фото/масштабирование, web media viewer и проверки. Это не один изолированный коммит.
- Сам коммит `4abb0ce40676fcb73c32a2caef2461eaa4bd2a12` изменил только `NativeMediaWorkspace.kt` (23 добавления / 18 удалений): исправлен вызов `DeviceGalleryImage` с обязательными параметрами. Это исправление не следует откатывать без воспроизводимой ошибки.
- Сравнение `4abb0ce` → текущий main `e86eaae323a1ce3710ae2803258550cd06f46db8` не выявило изменений Android native source. Последующие 33 коммита затронули реестры, документы, статические страницы и workflow-фильтры; исходники нативного экрана остались прежними.
- Android build run 50621135048 / platform-run1460 действительно выполнял `gradle --no-daemon -p mobile/native-android assembleRelease`. В логах подтверждены `:app:compileReleaseKotlin`, `:app:compileReleaseJavaWithJavac`, `:app:assembleRelease`, итог `BUILD SUCCESSFUL` (88 tasks). Это подтверждает компиляцию Kotlin/Compose и Java в Android app module, но не физический запуск или воспроизведение медиа.
- APK platform-run1460 прошёл apksigner v2; certificate SHA-256 `6ce4a3ebfde784bf2e0f78129ecf426023487afe506894d28528e933528ef925` совпадает с ранее использовавшимся сертификатом. Не менялись package ID, keystore, alias или сертификат.
- Точка входа: Java `MainActivity` показывает домашний экран; кнопка локального архива открывает `NativeArchiveActivity`, где Kotlin/Compose `NativeCoreApp` маршрутизирует раздел «Медиатека» в `NativeMediaWorkspace`. Это отдельный нативный экран внутри приложения, а не web-страница. Главный WebView-shell при этом остаётся частью общей навигации.
- В Android build log присутствуют сообщения Kotlin metadata о несовпадении ожидаемой версии 2.0.0 и metadata 2.2.0, хотя задачи Kotlin compilation и assemble завершились success. Это предупреждающий технический долг для отдельной проверки; не скрывать и не считать его причиной падения текущей сборки без воспроизведения.
- Решение восстановления: не выполнять массовый revert серии нативной галереи и не трогать immutable releases 1343/1418/1460. Коммит 4abb исправил compile blocker; Release 1460 и текущий main имеют подтверждённую CI-сборку. Открытыми остаются физическая установка поверх старой версии на Samsung M55, сохранность локального архива и реальная проверка медиагалереи/ExoPlayer на устройстве.
- Cloudflare Workers Builds `Skipped` для metadata-only коммитов не является отказом Worker. Для актуального main имеется отдельный успешный Worker identity run 50622145928; runtime/asset identity ранее сверена с main SHA `e86eaae323a1ce3710ae2803258550cd06f46db8`.
