# Ирочка 0.2.30 — отдельная Android-сборка

Владелец подтвердил срочную публикацию исправленной отдельной сборки Ирочки перед Новым годом. Запускать owner-approved job `publish-irochka-release` в `.github/workflows/platform-installers.yml` с commit message `[publish-irochka]`.

- Версия приложения: 0.2.30.
- Исходный код: main, включая исправление автоматического запроса разрешения Termux и возобновления ожидающего сообщения после возврата из настроек Android.
- Сохранить отдельный package id `org.komarova.irochka`, Android 14+ (`minSdk=34`, `targetSdk=36`).
- Сохранить существующий владельческий Android signing certificate.
- Не менять основное приложение KOMAROVA_CORE и не затрагивать PocketPal.
- Использовать уже установленную локальную GGUF-модель; модель не включать в APK, не удалять и не скачивать повторно.
- Сохранить локальный llama-server на loopback `127.0.0.1:8080`, запуск через Termux RunCommandService и `LD_LIBRARY_PATH` для Snapdragon runtime.
- Сохранить независимые подключения и бесплатную локальную работу; не добавлять платные API, подписки или R2.
- Перед публикацией проверить сборку, подпись, package id, SDK levels и SHA-256.
- Опубликовать отдельный APK Ирочки и контрольные суммы в постоянном GitHub Release. Не подменять им APK KOMAROVA_CORE.

Техническая отметка: выпуск запускается через проверенный merge в main, поскольку прямой commit от интеграционного подключения не инициирует GitHub Actions push workflows.
