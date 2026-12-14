# KOMAROVA_CORE: установочные пакеты

Рабочая ветка: `main`.

## Матрица платформ

- Android: Capacitor-оболочка поверх собранного сайта. CI формирует debug-signed APK для установки и проверки. Это тестовый пакет, не production-релиз; для обновления поверх предыдущей установки требуется совпадающая подпись.
- Windows: существующий Electron-клиент, установщик NSIS `.exe`.
- Linux: Electron-клиент, AppImage и deb.
- iPhone: установка PWA через Safari «Поделиться» → «На экран Домой». Нативный IPA требует macOS/Xcode, Apple Developer signing и отдельной конфигурации; в CI без сертификатов он не создаётся.

## Сборка

GitHub Actions workflow: `.github/workflows/platform-installers.yml`.

После запуска успешные job artifacts:
- `Android-APK`
- `Windows-Installer`
- `Linux-Installers`
- `KOMAROVA_CORE-All-Platform-Installers-ZIP`

ZIP содержит пакеты трёх desktop/mobile платформ и инструкцию для iPhone PWA. Артефакты GitHub Actions временные (14 дней), это не постоянный канал обновлений.

## Ограничения и безопасность

- APK debug-подписан автоматически Android Gradle Plugin. Для стабильных обновлений поверх предыдущих версий нужен отдельный защищённый release keystore и secrets; ключ нельзя хранить в репозитории.
- Не загружать семейные фото, документы, токены или реальные архивы в публичные CI artifacts.
- GitHub Pages остаётся веб-версией; установщики не превращают Pages в сервер семейного архива.
- APK формируется из полного Jekyll-сайта в `_site_mobile`, поэтому включает опубликованные страницы и меню разделов, а не только отдельный экран. Наличие раздела в APK не означает, что его сетевые функции работают без интернета. Перед распространением проверить APK на реальном Android, Windows installer на Windows 10/11 и AppImage на поддерживаемом Linux.
