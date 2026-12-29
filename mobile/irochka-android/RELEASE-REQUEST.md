# Ирочка 0.2.24 — отдельная Android-сборка

Публикация отдельного APK `org.komarova.irochka` через owner-approved job `publish-irochka-release` в `.github/workflows/platform-installers.yml`.

- Версия приложения: 0.2.24.
- Использовать существующий полнофигурный образ Ирочки.
- Не менять основное приложение KOMAROVA_CORE и не затрагивать PocketPal.
- Использовать уже установленную совместимую GGUF-модель; модель не включать в APK и не скачивать повторно.
- Сохранить Android 14+ (`minSdk=34`, `targetSdk=36`).
- Сохранить существующий владельческий Android signing certificate.
- Включить тайм-аут локального чата 170 секунд и параметр Qwen3 `chat_template_kwargs.enable_thinking=false`.
- Проверить подпись, package id, SDK levels и SHA-256 до публикации.
- Публиковать APK отдельно от основного APK KOMAROVA_CORE Android; вместе с APK публиковать SHA256SUMS.txt.
- Тег релиза должен содержать версию Ирочки, Android-диапазон и номер сборки.
