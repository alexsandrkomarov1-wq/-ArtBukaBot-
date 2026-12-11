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

## B. Не удалять до точечной последней сверки

Эти четыре ветки содержат незамёрженные или отличающиеся материалы. Их не следует объединять целиком. Сначала нужно решить, есть ли в них отдельный фрагмент, который требуется адаптировать к новому ядру.

| Ветка | Что проверить перед удалением |
|---|---|
| `feature/ira-komarova-china-adaptation` | Закрытый незамёрженный PR #132. `china-mainland.md` уже совпадает с main, но нужно закончить сверку остальных файлов ветки с текущими версиями. |
| `feature/multi-source-places-gallery` | PR #24 не объединён. Ветка добавляет Openverse/NASA к Wikimedia Commons; main сейчас использует более узкую Commons-реализацию. Проверить лицензии, API-зависимости и необходимость дополнительных источников. |
| `feature/mobile-camera-entry` | PR #45 не объединён. Ветка использует старый Supabase upload path; проверить, можно ли отдельно сохранить только UX захвата камеры без старого storage/backend adapter. |
| `feature/private-media-access-and-recovery` | PR #17 не объединён. Документ аудита от 25.11.2026 описывает прежнюю архитектуру. Проверить только факты, которые ещё не отражены в актуальном security/recovery baseline. |

## Правила финального удаления
1. Сверить четыре ветки из раздела B и перенести только подтверждённые полезные фрагменты прямо в `main`, адаптируя их под текущее ядро.
2. Не переносить старые Worker/API реализации, не создавать второй Worker и не переключать основной архив на Google Drive или Neon Object Storage.
3. R2 остаётся основным хранилищем; Google Drive — дополнительная реплика; оригиналы не удалять автоматически.
4. После переноса повторить сравнение всех веток с актуальным HEAD main и проверить PR/deployment references.
5. Удалять только старые ветки из этого списка. `main` сохранить единственной веткой.

## CI на проверенном HEAD
Для HEAD `499a2c5f` GitHub Actions показал:
- Cloudflare Worker deploy: success.
- Backend tests: success.
- Main stability audit: success.
- Agent self-test: success.
- GitHub Pages build and deploy workflow: failure. Это отдельная проблема публикации Pages; не считать её успехом только потому, что остальные проверки прошли.


## C. Final disposition of the four branches previously held for review

Rechecked against the current `main` tree on 2026-12-12. No full branch merge is appropriate. One narrow, compatible feature was adapted directly into the existing main implementation.

| Branch | Final decision | Evidence / action |
|---|---|---|
| `feature/ira-komarova-china-adaptation` | DELETE CANDIDATE — no code transfer | `china-mainland.md` and `docs/china-mainland-readiness.md` are byte-identical to main. The old layout, install page, manifest and service worker would overwrite newer main navigation, PWA scope, cache and module runtime. The old SVG icon is not the selected current identity. |
| `feature/multi-source-places-gallery` | DELETE CANDIDATE — no code transfer | Its Openverse/NASA additions are attached to the old landing-page composition. Current main has no active `data-places-gallery` markup; the script exits immediately when its root is absent. Porting the provider code now would add dormant external API calls and duplicate an inactive gallery, not deliver a live feature. |
| `feature/mobile-camera-entry` | DELETE CANDIDATE — compatible UX adapted | The old branch couples capture to a Supabase archive form and upload flow that are not the current media architecture. Only the useful explicit camera capture controls were adapted into the existing `media.md` and `assets/js/media-library.js`: photo/video capture now enters the existing local preview flow. It requires the user to select files and does not upload automatically. No Supabase adapter, credentials, Worker or storage path was copied. |
| `feature/private-media-access-and-recovery` | DELETE CANDIDATE — no code transfer | The 25 Nov status report describes the old FastAPI/local/S3 development architecture and explicitly labels production controls as not active. Current main already contains the updated family archive model, security/recovery baseline, provider configuration and serverless bridge status. Copying the old report would duplicate and contradict current evidence. |

## D. Updated deletion disposition

- All 37 non-main branches have now received a final disposition.
- 33 branches were already listed in section A.
- The four branches in section B are now moved into the deletion-candidate set above.
- Final list: 37 deletion candidates; 0 branches still awaiting code review.
- No branch has been deleted by this audit. Preserve `main`; remove old refs only after the owner confirms the final deletion step.

## E. Main commits for the adapted camera capture

- `8927d3b9d71f34ac43c7808508f127e48df860af` — adds explicit photo/video capture controls to the existing media page.
- `926a9fd3e6172acfa336088894f5467d8117fbbd` — routes captured files through the existing local media viewer; no automatic cloud upload.
- Latest checked `main` HEAD at audit update: `926a9fd3e6172acfa336088894f5467d8117fbbd`.

The five CI workflows triggered by this latest HEAD were still running when this addendum was written. Their completion must be checked before declaring the capture change verified.
