# KOMAROVA_CORE Desktop

Один настольный клиент на Electron для Windows 10/11, Linux и macOS. Все три сборки используют один общий Jekyll-сайт и один набор функций; платформенные установщики не являются отдельными форками приложения.

## Платформы и форматы

| ОС | Формат | Команда сборки | Примечание |
|---|---|---|---|
| Windows 10/11 x64 | NSIS `.exe` | `npm run dist:win` | Установщик для текущего пользователя; CI-артефакт без Authenticode-подписи. |
| Linux x64 | AppImage | `npm run dist:linux` | Переносимый пакет; фактическая совместимость проверяется на целевых дистрибутивах. |
| macOS | DMG | `npm run dist:mac` | CI DMG без Developer ID подписи и notarization; публичное распространение пока заблокировано. |

## Локальная сборка

Требуются Node.js 22 или новее, Python 3.10+ и Pillow. Сначала соберите общий сайт из корня репозитория и поместите его в `desktop/site/`:

```bash
bundle exec jekyll build --baseurl "" --destination _site_shared
mkdir -p desktop/site
cp -a _site_shared/. desktop/site/
cd desktop
npm install
python -m pip install Pillow
npm start
```

Запускайте только команду для текущей операционной системы:

```powershell
npm run dist:win
```

```bash
npm run dist:linux
```

```bash
npm run dist:mac
```

macOS DMG создавайте на macOS. Не рассчитывайте на сборку и подпись Apple-пакета из Windows. Генератор иконок создаёт ICO, PNG и ICNS из общего исходного рисунка.

## Общая архитектура

- Один общий UI и общий локальный сайт для всех трёх desktop-сборок.
- Локальные страницы доступны без сети; сетевые карты, облака, внешние модели и синхронизация требуют соединения и отдельных проверок.
- Встроенная картографическая система содержит три окна: глобус CesiumJS, городские карты MapLibre GL JS и карта неба Three.js/WebGL.
- Системные файловые диалоги и безопасный IPC остаются обязанностью desktop host; не открывайте Node.js API непосредственно в renderer.
- Android — отдельный нативный клиент; он получает тот же собранный сайт как локальные assets, но использует Android SAF, Media3/ExoPlayer и платформенные API.

## Сборка и артефакты CI

Workflow `.github/workflows/platform-installers.yml` собирает Android APK, Windows NSIS, Linux AppImage и macOS DMG. Все desktop-пакеты из CI являются тестовыми и неподписанными. Успешная компиляция не доказывает установку и запуск на пользовательском устройстве.

Для публичного выпуска Windows нужен проверенный Authenticode-сертификат. Для публичного выпуска macOS нужны Apple Developer ID signing и notarization. Не отключайте системные проверки подписи и Gatekeeper.

## Ограничения

Windows 7 не поддерживается текущим Electron runtime. iPhone/iPad пока используют устанавливаемую PWA через Safari; нативный IPA требует отдельного Xcode-процесса и Apple signing. Linux AppImage должен быть проверен на конкретных целевых дистрибутивах. Не используйте публичные CI-артефакты для семейных файлов или секретов.
