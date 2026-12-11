# Аудит веток KOMAROVA_CORE — 2026-12-12

## Контрольная точка
- Репозиторий: `alexsandrkomarov1-wq/-ArtBukaBot-`
- Единственная целевая ветка: `main`
- Проверенный HEAD на момент аудита: `499a2c5f5f2816c640a1e09e61e7fb5578a9fc2a`
- В GitHub найдено 38 веток: `main` и 37 старых рабочих/preview-веток.
- Открытых Pull Request: 0. Закрытых PR в выборке: 136.
- Сравнение `main...branch` показывает, что все 37 старых веток разошлись с main. Значения ahead/behind отражают в том числе старую историю и squash-merge; сами по себе они не означают, что весь код ветки отсутствует в main.
- Основная цепочка переноса ранее объединённой работы: feature/fix PR в `core-backend-foundation` → PR #121 в `main`. Отдельные последующие интеграции выполнены PR #130, #133, #135–#138.
- Новые ветки не создавались. Старые ветки не переписывались и не удалялись в ходе этого аудита.

## A. Кандидаты на удаление после подтверждения списка

Эти ветки не должны становиться новыми источниками разработки. Их полезные изменения уже интегрированы через merged PR и перенос core в main, либо их содержимое устарело/заменено текущей архитектурой.

| Ветка | Основание |
|---|---|
| `feature/add-kronstadt-to-family-map` | В main уже есть Кронштадтские места и постоянная точка нуля футштока; версия ветки старее. |
| `feature/ai-media-enhancer-experience` | AI Media удалён из актуального main; не возвращать старый модуль. |
| `feature/ai-media-enhancer-homepage` | AI Media удалён; старый экран заменён. |
| `feature/ai-media-enhancer-interactions` | AI Media удалён; старые интеракции не восстанавливать. |
| `feature/ai-media-restoration-pipeline` | Старый AI pipeline удалён из актуальной архитектуры. |
| `feature/ai-media-scanner-motion` | Незамёрженный старый AI-визуальный сценарий; AI Media в main удалён. |
| `feature/ai-media-upload-diagnostics` | Диагностика старого AI Media UI; актуальному main не соответствует. |
| `feature/archive-collection-navigation` | Старый дизайн главной страницы полностью заменён текущей семейной обложкой. |
| `feature/archive-sections-navigation-and-fallbacks` | PR #19 был объединён в core; core перенесён в main, навигация затем обновлена. |
| `feature/artem-bulakov-app-launch-icons` | PR #48 объединён в core, core перенесён в main; последующие исправления иконок также учтены. |
| `feature/family-portrait-picker` | PR #16 объединён в core, затем core перенесён в main. |
| `feature/google-drive-archive-storage` | PR #20 не объединён. Старый адаптер переключает основной архив на Drive, использует несовместимый OAuth helper и содержит удаление файлов; перенос запрещён новой моделью репликации. |
| `feature/google-drive-oauth-foundation` | Старый OAuth фундамент заменён rebased-реализацией; актуальные OAuth-файлы и CSRF-защита уже есть в main. |
| `feature/google-drive-oauth-rebased` | PR #44 объединён в core, затем core перенесён в main; повторное объединение не требуется. |
| `feature/ira-iphone-soft-edition` | PR #51 объединён в core, затем core перенесён в main. |
| `feature/ira-studio-music-cloud-workspaces` | PR #54 объединён в core; проверенный `assets/js/music-workspace.js` совпадает с main. |
| `feature/media-library-ux-and-player` | PR #46 объединён в core, затем core перенесён в main; текущая реализация медиатеки новее старой ветки. |
| `feature/neon-ai-gateway-status-ui` | Старый AI Gateway status UI относится к удалённому AI Media модулю. |
| `feature/neon-postgres-cloud-ready` | Старый слой хранения/архива и интерфейсы отличаются от актуального R2 + Worker + StorageManager; целиком не переносить. |
| `feature/restore-ai-media-auto-processing` | PR #32 был в core, но автоматический AI Media сценарий впоследствии удалён из main. |
| `feature/restore-ai-media-ui-and-modern-visuals` | PR #26 был в core, но старый AI Media UI впоследствии удалён из main. |
| `feature/security-backup-foundation` | PR #31 объединён в core; проверенный security/recovery baseline совпадает с main. |
| `feature/smart-tv-platform-architecture` | Архитектурный документ уже есть в main; в старой ветке осталась устаревшая CI-пометка, а не новый исполняемый модуль. |
| `feature/technology-evolution-resource-efficiency` | Принцип уже принят отдельным PR #36 в main; текущая редакция документа в main уточнена. |
| `fix/ai-media-auto-enhancement-instructions` | Инструкции старого AI Media; не возвращать удалённый сценарий. |
| `fix/ai-media-pipeline-copy` | PR #34 был объединён в core, но описываемый AI pipeline удалён из актуального main. |
| `fix/ai-media-workspace-step-labels` | PR #28 был объединён в core; соответствующий AI Media workspace удалён из main. |
| `fix/family-map-portal-anchor` | PR #42 объединён в core, затем core перенесён в main; текущая карта использует более новую навигацию. |
| `fix/google-drive-oauth-csrf` | PR #43 объединён в OAuth foundation, затем rebased OAuth перенесён через PR #44 и core в main. |
| `fix/private-media-security-2026-11-24` | PR #10 объединён в core, затем core перенесён в main; текущие контракты безопасности новее. |
| `fix/site-guide-navigation-2026-11-23` | PR #7 объединён в core, затем core перенесён в main. |
| `fix/windows-brand-icon-assets-path` | PR #49 объединён в core, затем core перенесён в main. |
| `preview/cloud-first-media-2026-11-30` | Старый preview с прежней главной страницей и AI-enhancement flow; текущая главная и медиастудия заменены. |

## B. Финальное решение по четырём ранее отложенным веткам

Все четыре ветки повторно проверены. Итоговые решения и основания приведены в разделе C. Ни одна из них не требует полного merge; только камера была точечно адаптирована к существующему локальному медиапросмотру в main.

## Правила финального удаления
1. Все 37 старых веток имеют индивидуальное решение и включены в итоговый список кандидатов на удаление.
2. Не переносить старые Worker/API реализации, не создавать второй Worker и не переключать основной архив на Google Drive или Neon Object Storage.
3. Не удалять оригиналы, архивы или данные провайдеров при удалении веток.
4. Перед удалением проверить, что нет открытых PR и что `main` содержит все принятые изменения. Открытых PR на момент аудита: 0.
5. Сохранить `main` как единственную ветку. Удаление старых refs выполнять только после отдельного подтверждения владельца.

## C. Final disposition of the four branches previously held for review

Rechecked against the current `main` tree on 2026-12-12. No full branch merge is appropriate. One narrow, compatible feature was adapted directly into the existing main implementation.

| Branch | Final decision | Evidence / action |
|---|---|---|
| `feature/ira-komarova-china-adaptation` | DELETE CANDIDATE — no code transfer | `china-mainland.md` and `docs/china-mainland-readiness.md` are byte-identical to main. The old layout, install page, manifest and service worker would overwrite newer main navigation, PWA scope, cache and module runtime. The old SVG icon is not the selected current identity. |
| `feature/multi-source-places-gallery` | DELETE CANDIDATE — no code transfer | Its Openverse/NASA additions are attached to the old landing-page composition. Current main has no active `data-places-gallery` markup; the script exits immediately when its root is absent. Porting the provider code now would add dormant external API calls and duplicate an inactive gallery, not deliver a live feature. |
| `feature/mobile-camera-entry` | DELETE CANDIDATE — compatible UX adapted | The old branch couples capture to a Supabase archive form and upload flow that are not the current media architecture. Only the useful explicit camera capture controls were adapted into the existing `media.md` and `assets/js/media-library.js`: photo/video capture now enters the existing local preview flow. It requires the user to select files and does not upload automatically. No Supabase adapter, credentials, Worker or storage path was copied. |
| `feature/private-media-access-and-recovery` | DELETE CANDIDATE — no code transfer | Its 25 Nov report is a historical FastAPI/local/S3 development snapshot, not current production evidence. The branch is not a dependency of the deployed Worker. Current upload dependencies and Cloudflare Dashboard evidence are rewritten in `docs/private-archive-upload-dependencies.md`; the logical archive model is explicitly marked design-only. No old FastAPI/S3/Supabase upload path is copied into the current Worker. |

## D. Updated deletion disposition

- All 37 non-main branches have now received a final disposition.
- 33 branches were already listed in section A.
- The four branches in section B are now moved into the deletion-candidate set above.
- Final list: 37 deletion candidates; 0 branches still awaiting code review.
- No branch has been deleted by this audit. Preserve `main`; remove old refs only after the owner confirms the final deletion step.

## E. Main commits for the adapted camera capture

- `8927d3b9d71f34ac43c7808508f127e48df860af` — adds explicit photo/video capture controls to the existing media page.
- `926a9fd3e6172acfa336088894f5467d8117fbbd` — routes captured files through the existing local media viewer; no automatic cloud upload.
- Camera implementation commit: `926a9fd3e6172acfa336088894f5467d8117fbbd`.
- Audit document commit: `511422a2a88d3560d86ef7d9c8c9933aad8a9094`.

At the last check, agent self-test was successful; backend tests, stability audit and Cloudflare deploy were still running; GitHub Pages build/deploy had been cancelled by a newer push. The camera change is committed but not yet fully CI-verified.


## F. Обновление документации приватного архива — 2026-12-12

Устаревший статус старой ветки `feature/private-media-access-and-recovery` не используется как описание production. В `main` добавлен актуальный документ `docs/private-archive-upload-dependencies.md`, который разделяет локальный просмотр, IndexedDB, явную копию Google Drive и будущий приватный архив.

Обновлены:
- `cloudflare/worker/README.md` — реальная схема Worker, ручная версия Wrangler, ASSETS binding, ограничения API и загрузки;
- `docs/family-archive-media-model.md` — логическая спецификация помечена как design-only, убрана зависимость от старой рабочей ветки;
- `status.md` — отражены Dashboard Ready state, метрики, отсутствие подтверждённых R2/archive bindings, актуальные 38 веток и 37 deletion candidates.

Cloudflare Dashboard snapshot от владельца показывает последнюю ручную версию `c475dead` со статусом Ready, 20 invocations за 24 часа, CPU 1 ms, Errors 0, выключенные Logs/Traces и только показанный ASSETS binding. Это не доказывает сквозную загрузку и не доказывает совпадение deployed version с текущим `main`. GitHub Build rows для peer-network commits были failed/skipped. R2, KV, D1, Durable Objects, Queues и единый приватный archive API не подтверждены.

Код текущего Google Drive flow сохранён: Google ID token + отдельный `drive.file` access token, resumable upload до 8 MiB на chunk. Локальный просмотр и IndexedDB также сохранены. Новая приватная загрузка остаётся выключенной до подключения приватного storage, одобренной авторизации, archive API, read-back/SHA-256 и проверки второго устройства.

Документационные изменения не включают новый Worker, новый сервер, R2 bucket, перенос семейных оригиналов или удаление веток.


## G. Live refs and selective transfer update — 2026-12-12

This section supersedes the earlier 38-branch snapshot above. A fresh GitHub refs/PR check found **30 branches total** at snapshot HEAD `9a0ed113fbcf804b329422c9ff37fcbfaae60e39`: `main`, 19 feature/fix branches and 10 Dependabot branches. There are 10 open Dependabot PRs (#139–#148); no feature/fix branch has an open PR. Since that refs snapshot, `main` advanced to `5745d35df2f0f2079f1ebbd852486f0b417f500e` with the selective R2 transfer and current storage/auth corrections; no branch refs were changed. The ahead/behind counts are history differences, not proof that the full feature is missing from main.

### Selective transfer from closed PR #129

PR #129 was closed without merging. Its useful private R2 archive and family-walk API was selectively adapted to the current `main` architecture. The following now exist in main:

- `cloudflare/worker/src/family-cloud.js` — private R2 media and family-walk routes, upload size/quota gates, range reads and R2 metadata size read-back.
- `assets/js/family-cloud.js` and `assets/css/family-cloud.css` — browser interface for the family R2 archive and shared walk records.
- `media.md` — a separate R2 archive panel alongside the shared temporary Google Drive panel.
- `walks-module/index.md` — optional cloud synchronization for family walks.
- `cloudflare/worker/src/index.js` — routes the archive API and validates Cloudflare Access JWTs.
- `CORE/registries/storage_target_registry.json`, Worker README, authentication readiness notes and contract checks — record the target bucket and deployment gates.

The old PR's bucket name, auto-create deployment workflow, Google Identity as R2 login, and replacement of Google Drive were **not** copied. The selected R2 bucket name is `komarova_core_privat`; the binding remains inactive. R2 authentication is designed for Cloudflare Access email one-time PIN, not Google Identity or a shared password. The Access application, team domain, AUD, login URL, family allowlist and R2 binding are not configured. The source code is present, but `uploads_allowed=false`; no live upload, SHA-256 read-back or second-device verification is claimed. Google Drive remains the shared temporary exchange folder `IRA KOMAROVA`; each family member's personal Drive remains separate.

PR #124 was not merged. Its assistant/layout/config changes are outside the R2 archive transfer; the current main already contains the roaming-assistant runtime. No second Worker or new branch was created.

### Current feature/fix branch deletion candidates

All 19 feature/fix branches below have no open PR. Their unique commit counts do not by themselves mean their current functionality is missing from main. The review found that their code is either explicitly out of scope, superseded by newer main code, or tied to a retired architecture. They are candidates for deletion after this list is reviewed; none has been deleted by this update.

| Branch | Disposition |
|---|---|
| `feature/ai-media-enhancer-experience` | DELETE CANDIDATE — AI photo/video processing is retired and must not be restored. |
| `feature/ai-media-enhancer-homepage` | DELETE CANDIDATE — obsolete AI Media homepage. |
| `feature/ai-media-enhancer-interactions` | DELETE CANDIDATE — obsolete AI Media interactions. |
| `feature/ai-media-restoration-pipeline` | DELETE CANDIDATE — retired AI restoration pipeline. |
| `feature/ai-media-scanner-motion` | DELETE CANDIDATE — retired AI scanner UI. |
| `feature/ai-media-upload-diagnostics` | DELETE CANDIDATE — diagnostics for the retired AI Media uploader. |
| `feature/artem-bulakov-app-launch-icons` | DELETE CANDIDATE — current PWA shell, manifest, install flow and selected family icons are already in main; old branch would replace newer identity/cache assets. |
| `feature/google-drive-archive-storage` | DELETE CANDIDATE — legacy Drive-first archive adapter, incompatible OAuth helper and destructive file operations conflict with the current temporary-Drive / private-R2 design. |
| `feature/mobile-camera-entry` | DELETE CANDIDATE — camera capture controls were adapted into the current local media viewer; old Supabase upload coupling was not copied. |
| `feature/multi-source-places-gallery` | DELETE CANDIDATE — old landing-page gallery; current travel/city map architecture does not use this gallery. |
| `feature/neon-ai-gateway-status-ui` | DELETE CANDIDATE — retired AI gateway status UI. |
| `feature/neon-postgres-cloud-ready` | DELETE CANDIDATE — old Neon storage architecture; current target is Cloudflare Worker + private R2, with no Neon migration approved. |
| `feature/private-media-access-and-recovery` | DELETE CANDIDATE — historical FastAPI/local/S3 status document, not a dependency of the current Worker. |
| `feature/restore-ai-media-auto-processing` | DELETE CANDIDATE — retired automatic AI media processing. |
| `feature/restore-ai-media-ui-and-modern-visuals` | DELETE CANDIDATE — retired AI Media UI. |
| `feature/security-backup-foundation` | DELETE CANDIDATE — useful security/backup baseline is already represented by current main scripts and tests; branch-specific server cron setup is not part of the active Worker/R2 deployment. |
| `fix/ai-media-auto-enhancement-instructions` | DELETE CANDIDATE — instructions for the retired AI enhancement flow. |
| `fix/google-drive-oauth-csrf` | DELETE CANDIDATE — superseded by the current Google Identity + restricted `drive.file` Worker flow; do not transplant the old broad Drive OAuth backend. |
| `fix/private-media-security-2026-11-24` | DELETE CANDIDATE — older private-media backend version; main has the later storage/API implementation and expanded tests. |

### Dependabot branches — keep pending PR decision

Do not delete these 10 branches while their PRs remain open. Merge only after required checks pass, or close the PRs first if the dependency updates are not wanted:

- `dependabot/github_actions/actions/setup-java-6` — PR #139
- `dependabot/github_actions/actions/setup-node-7` — PR #140
- `dependabot/github_actions/android-actions/setup-android-4` — PR #141
- `dependabot/github_actions/actions/setup-python-7` — PR #142
- `dependabot/github_actions/actions/upload-artifact-7` — PR #143
- `dependabot/pip/boto3-gte-1.44.21-and-lt-2` — PR #144
- `dependabot/pip/uvicorn-gte-0.56.0-and-lt-1.0` — PR #145
- `dependabot/pip/httpx-gte-0.29.0-and-lt-1.0` — PR #146
- `dependabot/pip/google-auth-gte-2.63.4-and-lt-3` — PR #147
- `dependabot/pip/google-api-python-client-gte-2.204.0-and-lt-3` — PR #148

**Final current cleanup list:** 19 feature/fix deletion candidates; 10 Dependabot branches held until their PRs are merged or closed; preserve `main`. No branch deletion was performed.
