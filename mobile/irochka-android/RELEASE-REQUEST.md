# Ирочка — отдельная Android-сборка

Публикация отдельного APK `org.komarova.irochka` из текущего `main` по существующему workflow `platform-installers.yml`.

- Использовать существующий полнофигурный образ Ирочки из `assets/images/ira-fullbody.webp.b64`.
- Не менять приложение KOMAROVA_CORE и не затрагивать PocketPal.
- Использовать уже установленную локальную модель Termux Qwen 2.5 1.5B Q4_K_M; модель не включать в APK и не скачивать повторно.
- APK публиковать отдельным GitHub Release, не смешивать с релизами KOMAROVA_CORE.
