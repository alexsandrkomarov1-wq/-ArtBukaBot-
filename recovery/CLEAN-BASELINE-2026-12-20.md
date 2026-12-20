# KOMAROVA_CORE — чистая контрольная точка восстановления
Дата фиксации: 20 декабря 2026 (UTC)

## Зафиксированное рабочее состояние
- Основная ветка: `main`
- Проверенный исходный commit: `fae371df4f6765ac8a3016095443a5ed9030404f`
- Предыдущий commit, из которого собран постоянный Android/Windows релиз: `86c4e0c071f3de9c0ceecd68b1c613c406a7ac3d`
- Сравнение этих commit: 8 последующих commit затрагивают только документацию и CI workflow; файлы исходного кода приложения не менялись. Поэтому APK platform-run1516 соответствует текущему коду приложения на fae371d.
- Состояние: обнаруженные автоматическими проверками ошибки исправлены; перечисленные ниже проверки завершились успешно. Это чистая контрольная точка для возврата перед следующими изменениями.

## Успешные проверки для commit fae371d
- Backend tests #3590 — success (run 50655173828)
- Main stability audit #1629 — success (run 50655173911)
- GitHub Pages build/deploy #3490 — success (run 50655173866)
- MINI app builds #1215 — success (run 50655173983)
- Platform installers #1517 — success (run 50655173878)
- KOMAROVA_CORE agent self-test #2703 — success (run 50655173847)
- Cloudflare Workers Builds release verification #1822 — success (run 50655390304)
- Cloudflare Workers Builds release verification #1821 — success (run 50655242043)

## Текущий постоянный установочный пакет
- GitHub Release: https://github.com/alexsandrkomarov1-wq/-ArtBukaBot-/releases/tag/platform-run1516
- Android: version 1.2.9, versionCode 101516, package ID `org.komarova.core`
- APK: https://github.com/alexsandrkomarov1-wq/-ArtBukaBot-/releases/download/platform-run1516/Ira-Komarova-Android-Release.apk
- APK SHA-256: `402c403c3c852bc468a15127161c637ce83c619784ad145414e6d54dbca99933`
- Android signing certificate SHA-256: `6ce4a3ebfde784bf2e0f78129ecf426023487afe506894d28528e933528ef925`
- Windows x64 installer 1.2.9 SHA-256: `677f04f06013b1ca61d771c9734db6995ee1a6950eb35767268ba86728acc77b`

## Границы подтверждения
- CI, release identity, Android APK signature verification and deployment checks are green.
- Физическая установка APK поверх предыдущей версии на Samsung M55 и реальный запуск Windows Setup на компьютере пользователя ещё не подтверждены. CI не заменяет эти проверки.
- Windows installer не имеет Authenticode-подписи; не создавать и не рассылать закрытый ключ сертификата.
- Этот документ — контрольная запись с точными commit/release references, а не бинарная резервная копия.
- Не перезаписывать platform-run1460, platform-run1516 или commit fae371d. Не удалять существующие ключи, данные, архивы и локальные файлы.
