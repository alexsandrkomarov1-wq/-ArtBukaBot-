# KOMAROVA_CORE — семейные инструменты и снимок веток
Дата проверки: 2026-12-12

## Google-инструменты семьи

В основную ветку `main` добавлены три существующих Google-ресурса как внешние инструменты. Их содержимое не копируется и не переписывается сайтом.

- Google Forms: https://docs.google.com/forms/d/e/1FAIpQLSewSnZ5taGfAUUjiielrv1pfNfwAipmoLGhkY76vJcfGc0kyw/viewform?usp=publish-editor
- Google My Maps: https://www.google.com/maps/d/edit?mid=1uTWDJixU5Lk3oTQy3TtdYRXhnj8ybsc&usp=drive_link
- Google Colab: https://colab.research.google.com/drive/1Jld5wBYDt8vYo7qPBJd9ud75i__QvwYz

Точки входа добавлены в `walks-module/index.md` отдельным блоком «Дополнительные инструменты семьи», после существующего блока карты. Также ссылки зарегистрированы в `assets/data/external-resources.json` в отдельной группе `family-walk-tools`.

Существующие разделы, тексты, карта, ежедневник, локальная медиатека и другие элементы страницы не заменялись. Ссылки открывают Google под учётной записью пользователя; сайт не меняет права Google-документов. Colab не является фоновым сервером и требует ручного запуска.

## Проверка веток GitHub

Репозиторий: `alexsandrkomarov1-wq/-ArtBukaBot-`.
Текущий результат live-поиска refs: **30 веток всего** — `main`, 19 старых feature/fix веток и 10 Dependabot веток.
Проверка открытых PR: **10 открытых PR**, все относятся к Dependabot; открытых PR для перечисленных ниже feature/fix веток не найдено.

### Кандидаты на удаление после финальной проверки

Это 19 старых feature/fix веток из текущего live-списка. Они уже были отнесены к кандидатам на удаление в предыдущем аудите, но в этой проверке не удалялись:

1. `feature/ai-media-enhancer-experience`
2. `feature/ai-media-enhancer-homepage`
3. `feature/ai-media-enhancer-interactions`
4. `feature/ai-media-restoration-pipeline`
5. `feature/ai-media-scanner-motion`
6. `feature/ai-media-upload-diagnostics`
7. `feature/artem-bulakov-app-launch-icons`
8. `feature/google-drive-archive-storage`
9. `feature/mobile-camera-entry`
10. `feature/multi-source-places-gallery`
11. `feature/neon-ai-gateway-status-ui`
12. `feature/neon-postgres-cloud-ready`
13. `feature/private-media-access-and-recovery`
14. `feature/restore-ai-media-auto-processing`
15. `feature/restore-ai-media-ui-and-modern-visuals`
16. `feature/security-backup-foundation`
17. `fix/ai-media-auto-enhancement-instructions`
18. `fix/google-drive-oauth-csrf`
19. `fix/private-media-security-2026-11-24`

### Не удалять сейчас

Десять Dependabot веток удерживаются открытыми PR #139–#148. Их не удалять, пока соответствующие обновления не будут проверены и PR не будут объединены либо закрыты:

- `dependabot/github_actions/actions/setup-java-6` — PR #139
- `dependabot/github_actions/actions/setup-node-7` — PR #140
- `dependabot/github_actions/actions/setup-python-7` — PR #142
- `dependabot/github_actions/actions/upload-artifact-7` — PR #143
- `dependabot/github_actions/android-actions/setup-android-4` — PR #141
- `dependabot/pip/boto3-gte-1.44.21-and-lt-2` — PR #144
- `dependabot/pip/google-api-python-client-gte-2.204.0-and-lt-3` — PR #148
- `dependabot/pip/google-auth-gte-2.63.4-and-lt-3` — PR #147
- `dependabot/pip/httpx-gte-0.29.0-and-lt-1.0` — PR #146
- `dependabot/pip/uvicorn-gte-0.56.0-and-lt-1.0` — PR #145

### Важное расхождение по количеству

Запрошенные 28 веток на удаление не подтверждаются текущим состоянием GitHub: сейчас найдено 19 старых feature/fix веток, 10 Dependabot веток и `main`. Поэтому нельзя безопасно составить список из 28 удаляемых веток без выдумывания отсутствующих имён или включения активных Dependabot веток. Предыдущий аудит содержал более широкий исторический список 37 кандидатов, но часть refs уже исчезла.

Сравнение `main...branch` для 19 feature/fix веток показывает разошедшуюся историю. Числа ahead/behind и количество файлов сами по себе не доказывают, что изменения отсутствуют в `main`: ранее применялись squash-merge и выборочный перенос. Перед фактическим удалением следует сверить содержимое каждой ветки с текущим `main` и проверить, что нет новых PR/зависимостей.

## Неизменные правила

- `main` — единственная рабочая и целевая ветка.
- Новые ветки и preview-версии не создавать.
- Этот документ не выполняет удаление веток.
- Google Drive сохраняется как общее семейное хранилище.
- Cloudflare R2 не добавлять как пользовательский инструмент и не включать в новую схему семейных инструментов.
