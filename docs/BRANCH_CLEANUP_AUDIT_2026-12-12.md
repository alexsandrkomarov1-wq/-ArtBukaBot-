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
