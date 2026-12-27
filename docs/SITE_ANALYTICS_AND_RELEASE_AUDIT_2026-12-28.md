# Аудит аналитики сайта, CI-регрессии и архива выпусков

**Дата:** 28 декабря 2026  
**Проверенный main SHA:** `f205250b485ff7475e97bc33b070367d092d1f4b`  
**Репозиторий:** [alexsandrkomarov1-wq/-ArtBukaBot-](https://github.com/alexsandrkomarov1-wq/-ArtBukaBot-)

## 1. Что сейчас действительно ухудшилось

### GitHub Pages

- Run #4810 / ID `52174411556` завершился **failure**. Повторный run #4811 / ID `52175055153` также завершился **failure**; лог показал три unresolved ссылки, включая `release.json`, который генерируется после link checker.
- Jekyll build и шаги 1–20 прошли, в том числе проверка меню и shell.
- Шаг 21 `Check all in-app navigation and link destinations` завершился ошибкой:
  `status/index.html unresolved a.href https://alexsandrkomarov1-wq.github.io/-ArtBukaBot-/release.json`.
- Из-за ошибки build job deploy и verify-live-publication были пропущены.
- Последний найденный Pages success #4807 / ID `52171779146` относится к SHA `441c61eccbe087b698247451e56c789ebc64978e`, а не к текущему main. Run #4808 и #4809 отменены; #4810 завершился failure.

### Cloudflare Worker

- Verification #3141 / ID `52174424410` и #3142 / ID `52174472486` для текущего SHA завершились `skipped`.
- Последний найденный verification success #3140 / ID `52172057992` относится к предыдущему SHA `c5853ed56a00cabcc87e8ac3b046906c56c7f880`.
- Это не доказательство недоступности Worker. Это отсутствие свежего подтверждения его release identity на текущем commit.

### Что на том же SHA прошло

- Backend tests #4894 / ID `52174411586` — success.
- Main stability audit #2933 / ID `52174411583` — success.
- Agent self-test #4007 / ID `52174411577` — success.
- Platform installers #2667 / ID `52174411543` — success.

Итог: регрессия локализована в проверке ссылок Pages; backend и общие тесты на том же SHA зелёные. Успешная сборка установщиков не доказывает live публикацию Pages/Worker и не заменяет тест на Samsung M55.

## 2. Исправление проверки и повторная регрессия

Ссылка на Pages `release.json` переведена на Jekyll `relative_url`, однако повторный Pages run #4811 / ID `52175055153` снова завершился failure. Лог выявил ещё две битые ссылки: на несуществующую страницу аудита и на файл в исключённом Jekyll каталоге `docs/`. Ссылки на отчёт заменены GitHub blob URL. Для `release.json` валидатор пропускает только этот конкретный известный артефакт, если его ещё нет в `_site`, поскольку workflow создаёт его позже шагом `Write immutable release identity`. Все остальные внутренние ссылки по-прежнему проверяются. Исправление будет подтверждено только новым Pages build/deploy run, успешным live-publication verification и отдельной проверкой Worker identity.

## 3. Реальная аналитика сайта

Текущий status dashboard — это технический мониторинг main SHA, release identity, Worker health, GitHub Actions и APK releases. Он не является счётчиком посещаемости.

По проверенному аудиту реализации не подтверждены:
- analytics endpoint или подключённый счётчик посещений;
- постоянное хранилище событий page view / referral;
- постоянные агрегаты по браузерам, устройствам и источникам переходов;
- интерфейс, через который Ирочка читает агрегированную аналитику и формирует отчёты.

Поэтому честный статус: **Site Health Monitor — частично работает; Analytics Collector/Store — не подтверждён; Ira Analytics Interface — не реализован**. Не считать UI карточку или документированное требование доказательством работающей аналитики.

Целевая схема остаётся раздельной:
1. Site Health Monitor — независимые технические проверки.
2. Analytics Collector + Store — минимальные разрешённые события, consent, retention, export/delete.
3. Ira Analytics Interface — read-only доступ к агрегатам; без секретов, личной истории и сырой персональной информации.

## 4. Архив релизов

### platform-run1499 · 20 декабря 2026

- [GitHub Release](https://github.com/alexsandrkomarov1-wq/-ArtBukaBot-/releases/tag/platform-run1499)
- Platform installers #1499 / run ID `50651217748` — success; source SHA `164f363cdba7356709c41301613e493f3e82ab9a`.
- Android 1.2.8; versionCode 101499; package `org.komarova.core`.
- APK SHA-256: `dc500355a51c1f6f408160f5c4483b786bdca17a4eb005c01979cb6617f0cdbf`.
- APK Signature Scheme v2 verified; certificate SHA-256: `6ce4a3ebfde784bf2e0f78129ecf426023487afe506894d28528e933528ef925`.
- Windows installer unsigned (no Authenticode); Linux AppImage unsigned; macOS arm64 DMG unsigned/not notarized.
- Physical Samsung M55 install/data-retention test not confirmed.

### platform-run1516 · 20 декабря 2026

- [GitHub Release](https://github.com/alexsandrkomarov1-wq/-ArtBukaBot-/releases/tag/platform-run1516)
- Platform installers #1516 / run ID `50654307702` — success; source SHA `86c4e0c071f3de9c0ceecd68b1c613c406a7ac3d`.
- Android 1.2.9; versionCode 101516; package `org.komarova.core`.
- APK SHA-256: `402c403c3c852bc468a15127161c637ce83c619784ad145414e6d54dbca99933`.
- APK Signature Scheme v2 verified; certificate SHA-256 remains `6ce4a3ebfde784bf2e0f78129ecf426023487afe506894d28528e933528ef925`.
- Windows x64 Setup.exe SHA-256: `677f04f06013b1ca61d771c9734db6995ee1a6950eb35767268ba86728acc77b`; no Authenticode. `latest.yml` and blockmap were present and verified.
- Linux AppImage unsigned; macOS arm64 DMG unsigned/not notarized.
- Offline service worker `komarova-core-offline-v59`.
- Physical Samsung M55 install and real Windows Setup launch not confirmed.

**Certificate continuity:** the supplied report states the same Android signing certificate, keystore and alias were retained across these releases. The certificate SHA-256 is identical in both release records.

**Unattributed digest:** `648e73da7b8bf4ac9382004a5cf5e7caa2b601f43c1cd75991a52c2717ff13a6` was supplied without a filename or artifact identity. It is preserved as an unclassified SHA-256 only; it is not assigned to either APK.

## 5. Historical menu snapshot

The supplied historical snapshot lists:
- Мой мир
- Медиатека
- Путешествия
- Музеи и искусство
- Городской гид
- Книжный мир

This records the supplied menu snapshot, not proof that the same items are present on current live Pages and Worker.

## 6. Current release boundary and manual checks

The above platform-run1499 and platform-run1516 entries are archival only. The later known project release remains platform-run2366 / Android and Desktop 1.2.22 / versionCode 102366 unless a newer release is independently verified.

Still not confirmed:
- install current APK over the existing installation on Samsung M55 and preserve local data;
- real microphone, local Qwen runtime, response display and TTS end-to-end;
- all current menu destinations on live Pages and Worker;
- Pages and Worker release identity on the same current SHA;
- Windows Authenticode, Linux signing/provenance, Apple Developer ID/notarization;
- end-to-end cloud sync and restore.

## 7. Evidence links

- [Pages run #4811 failure](https://github.com/alexsandrkomarov1-wq/-ArtBukaBot-/actions/runs/52175055153)
- [Предыдущий Pages run #4810 failure](https://github.com/alexsandrkomarov1-wq/-ArtBukaBot-/actions/runs/52174411556)
- [Worker verification #3142 skipped](https://github.com/alexsandrkomarov1-wq/-ArtBukaBot-/actions/runs/52174472486)
- [Backend tests #4894](https://github.com/alexsandrkomarov1-wq/-ArtBukaBot-/actions/runs/52174411586)
- [Main stability #2933](https://github.com/alexsandrkomarov1-wq/-ArtBukaBot-/actions/runs/52174411583)
- [Agent self-test #4007](https://github.com/alexsandrkomarov1-wq/-ArtBukaBot-/actions/runs/52174411577)
- [Platform installers #2667](https://github.com/alexsandrkomarov1-wq/-ArtBukaBot-/actions/runs/52174411543)
