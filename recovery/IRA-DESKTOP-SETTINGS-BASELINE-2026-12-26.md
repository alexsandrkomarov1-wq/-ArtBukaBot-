# Ирочка: контрольная точка перед настройками рабочего помощника

Дата: 26 декабря 2026.

## Точный исходный снимок

- Repository: `alexsandrkomarov1-wq/-ArtBukaBot-`
- Branch: `main`
- Baseline commit: `6a9f7c236a0a60a882b3aab7e11a1168b166a97d`
- Source archive: воспроизводится из GitHub по точному commit SHA выше.
- Страница помощника: `assistant/index.md` (blob SHA `cf92b614e04f9c86b408d725b713df32ec423105`).
- Runtime помощника: `assets/js/live-assistant.js`.
- Launcher: `assets/js/assistant-floating-panel.js`.
- Меню приложения: `assets/js/assistant-menu.js`.

## Проверки исходного baseline

- GitHub Actions run 3689 (agent self-test), SHA `6a9f7c2`: success.
- GitHub Actions run 2615 (main stability audit), SHA `6a9f7c2`: success.
- GitHub Actions run 4576 (backend tests), SHA `6a9f7c2`: success.
- GitHub Actions run 4492 (GitHub Pages build and deploy), SHA `6a9f7c2`: success.
- GitHub Actions run 2380 (platform installers), SHA `6a9f7c2`: success.
- Platform installers run produced shared-site artifact; no permanent platform Release was published because its publication gate was not approved.
- This is a source recovery marker, not a claim that a downloadable recovery ZIP was produced.

## Scope of next change

Only the existing web/desktop assistant page and its launcher are in scope. Do not modify the separate Android app.
Add a top-right settings entry for the existing desktop/web Irочка assistant. Settings must preserve local-first operation, clearly distinguish Internet reachability from local AI availability, provide safe local history/cache clearing, and never claim that cross-device registry/synchronization exists until its backend is implemented and tested.
