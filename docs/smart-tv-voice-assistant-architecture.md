# KOMAROVA_CORE Smart TV and voice assistant architecture

Status: architecture proposal only. No television model or operating-system family has been selected.

## Product goal

Provide a television-first experience for the family media platform: browse and play authorized family photos, videos and music; resume playback; search the private archive; and invoke voice actions through supported assistant ecosystems.

This is not a plan to replace Alice or Marusya. KOMAROVA_CORE provides its own media experience and a protected command API. Alice and Marusya are optional, separate integration channels.

## Platform strategy while the TV is unknown

Use a capability-based, remote-first product design and avoid binding the core product to one vendor.

1. **Shared web experience:** build a TV layout that can be exercised in desktop browsers and supported TV browsers, with keyboard/remote focus navigation, large readable controls, overscan-safe spacing and no touch-only interactions. This is a prototype and compatibility layer, not a claim that every TV browser supports playback or installation.
2. **Android TV / Google TV adapter:** treat this as the first native reference target only after a real target device or emulator is selected. Use Android TV's dedicated launcher entry, remote navigation, media session and supported playback stack. Keep the existing web/PWA client separate from the native TV package.
3. **Vendor adapters:** add YaOS/Yandex TV, Samsung Tizen and LG webOS only when target devices, SDK requirements and distribution routes are confirmed. Do not promise universal voice invocation or app-store availability.
4. **Fallback:** HDMI-connected browser/mini-PC or casting may be evaluated as an optional deployment route, not a prerequisite and not a paid hardware recommendation.

## Logical architecture

- **TV presentation:** browse, search, details, playback, queue, continue watching, captions, audio selection and accessible remote navigation.
- **Media API:** authenticated catalog queries, playback authorization, short-lived playback URLs and range-capable streaming. The TV must not receive storage credentials.
- **Family identity and policy:** server-side membership checks for each item and action. Assistant channels receive only the minimum permissions required by the linked account.
- **Voice command gateway:** normalize phrases into a small allow-listed command schema, resolve ambiguity, check authorization and return a short spoken response.
- **Assistant adapters:** independent Alice and Marusya webhook adapters. They call the same gateway and never call object storage directly.
- **Background processing:** indexing, speech/media analysis, transcoding and AI tasks run on server CPU/GPU workers. If capacity is unavailable, jobs wait in a queue. TV devices only decode the selected playback stream.

## Voice command contract

Initial safe commands:
- open the KOMAROVA_CORE media screen;
- search for a title, album, city or date;
- show authorized search results;
- play a selected item;
- pause, resume, stop, seek and adjust volume when the TV platform exposes the control;
- continue the last permitted playback session.

Confirmation required:
- sharing or publishing an item;
- changing family access;
- deleting, moving or replacing files;
- exporting private content to an external service.

The system must never infer a person, location or private album from an ambiguous phrase and reveal it without authorization. No always-on microphone is required by this design. Assistant wake-word handling belongs to the TV/assistant platform and remains outside the web app.

## Alice and Marusya integration boundaries

### Alice
Investigate two distinct official routes rather than treating them as interchangeable:
- a Dialogs conversational skill for search and controlled media-library actions;
- Yandex Smart Home only for device-control capabilities that genuinely fit its device model and are accepted by its platform.

A skill does not automatically grant arbitrary control over a television app. Validate invocation surfaces, authorization, response constraints, moderation and supported device types before implementation.

### Marusya
Investigate the supported VK skill/channel registration and webhook contract. Treat it as a separate adapter with its own registration, moderation, account-linking and capability limitations. Do not assume that a Marusya skill can launch or control every Smart TV app.

No assistant credentials, private family data or account tokens belong in the repository. Registration and publication require the owner's explicit account action.

## Privacy and safety requirements

- Default to private, family-scoped content.
- Require explicit account linking and revocable per-assistant permissions.
- Keep assistant logs minimal; redact media titles and personal metadata where possible.
- Do not send full media files to assistant providers. Return only permitted metadata and playback actions.
- Require confirmation for sharing, publishing, permission changes and destructive operations.
- Use HTTPS, short-lived scoped playback grants, server-side authorization and audit events.
- Do not enable microphone capture in the web client until the user explicitly activates it.
- Do not enable paid APIs, cloud services, storage or subscriptions without explicit approval.

## Performance requirements

- TV clients are playback terminals, not AI workstations.
- No local archive-wide indexing, bulk hashing, video transcoding or AI inference.
- Use adaptive bitrate/format variants where the backend supports them; preserve immutable originals.
- Load artwork lazily, cache bounded thumbnails and use metadata-first browsing.
- Support resume, interrupted networks and HTTP range requests.
- Test low-memory devices, slow Wi-Fi, long videos, subtitles, remote-only navigation, sleep/wake and interrupted playback.
- Avoid autoplay previews and continuous background work by default.

## Phased delivery and gates

1. **Repository audit and contract:** document current player behavior, authentication boundary, streaming/range support, browser voice limitations and existing assistant code. Fix the current media viewer contract CI failure before adding TV behavior.
2. **TV web prototype:** create a separate remote-first route and test keyboard/focus navigation in desktop automation. Keep it clearly labelled as a prototype until tested on hardware.
3. **Playback service:** verify authorized streaming, range seeking, captions, resume state and low-bandwidth variants on a real backend.
4. **Native reference target:** only after device choice, build a separate Android TV/Google TV app and validate on emulator and physical hardware.
5. **Alice adapter:** prototype a restricted search/playback skill using synthetic data, then test official platform eligibility and account linking.
6. **Marusya adapter:** prototype the corresponding VK skill using synthetic data and validate platform support and moderation.
7. **Additional TV platforms:** prioritize based on actual family devices and validated SDK/distribution access.

## Acceptance criteria

- The TV UI is usable with a remote only; focus is visible and predictable.
- Unauthorized media never appears in search, recommendations or playback.
- Playback handles pause/resume, seek, long files and network interruption without downloading entire files to memory.
- Assistant adapters can only invoke the documented allow-listed commands.
- Destructive and external-sharing actions require explicit confirmation.
- No private file, OAuth secret, API key or production credential is committed.
- No production schema, RLS, infrastructure, DNS, paid service or storage change is made by this architecture proposal.
- TV CPU, memory, network and playback stability are measured on selected target hardware before claiming support.

## Current repository findings

The existing media page contains browser speech input and a basic player command handler. The current roadmap mentions Google Assistant App Actions as future work. This is not a native TV application and does not constitute Alice or Marusya integration. The repository currently has no dedicated TV route, Android TV package, Tizen/webOS package or verified assistant adapter.

## Official platform references

- Android TV app setup: https://developer.android.com/training/tv/get-started/create
- Android TV playback and MediaSession: https://developer.android.com/training/tv/playback
- Alice skills: https://yandex.ru/dev/dialogs/alice/doc/ru/about
- Yandex Smart Home skill checklist: https://www.yandex.ru/dev/dialogs/smart-home/doc/ru/about
- Yandex TV apps / YaOS entry point: https://yandex.ru/dev/dialogs/

Marusya platform registration and webhook details must be revalidated against current VK developer documentation before implementation. Third-party integration tutorials are not treated as authoritative platform guarantees.


## Code audit: current browser player and voice handler

Reviewed against `media.md`, `assets/js/media-assistant.js`, `assets/js/media-voice-input.js` and `assets/js/media-library.js` on `core-backend-foundation`.

### What works today

- The media page loads a browser-local file/folder picker and creates object URLs for selected files. The selection is session-scoped; this is not a family-cloud catalogue or TV playback service.
- The player supports images, HTML5 video/audio and document opening where the browser supports the format.
- Previous/next, filters, slideshow, fullscreen and keyboard left/right navigation exist.
- Voice is push-to-talk. A user presses the microphone button; the browser SpeechRecognition/WebKit SpeechRecognition API is used if present, with Russian locale `ru-RU`. The app does not implement a wake word or an always-listening loop.
- The command handler recognizes a small fixed set: filter by media type, next/previous, pause, play, fullscreen, slideshow, search and open-first-search-result.
- A separate voice-input helper dictates text into selected form fields. It is not the same as the media command assistant.

### Gaps confirmed in code

1. **Not TV-ready yet:** there is no dedicated TV route, focus manager, directional-navigation model, overscan layout or tested remote-control key map. A few focus-visible styles and left/right keyboard shortcuts are not a complete remote-first UI.
2. **Limited voice vocabulary:** commands are Russian-only and limited to exact regular-expression patterns. There is no multilingual intent model, context/session state, follow-up clarification or robust speech error recovery.
3. **Ambiguous open command:** `открой <phrase>` opens the first visible result rather than asking the user to choose when several items match. The TV version should show a result strip and require selection unless the match is unique and confidence is high.
4. **Command semantics:** `стоп` currently pauses the active player; it does not reset playback to the beginning. Seek and volume commands are not implemented. The assistant should not report an action as complete unless the player confirms it.
5. **No assistant platform connection:** no Alice Dialogs skill, Yandex Smart Home adapter, Marusya/VK webhook, account linking or server-side voice command gateway exists.
6. **Speech privacy is not specified:** browser SpeechRecognition behaviour depends on browser implementation. Do not promise that recognition is local or that audio never leaves the device. Before production, disclose the actual recognition provider/data path and offer typed search as fallback.
7. **No real-TV verification:** browser API support, microphone permission UX, codec support, playback range seeking and remote navigation have not been tested on a selected physical TV.

### Recommended implementation order

- **P0 — stabilize the base:** keep the existing media contract checks green; add tests for command parsing, no-match, multi-match, disabled controls and playback errors.
- **P1 — TV shell:** add a separate `/tv/` route with large 10-foot layout, predictable D-pad focus order, visible focus ring, back/home behavior, overscan-safe spacing and no autoplay. Exercise it with keyboard automation first.
- **P2 — playback contract:** move from browser-selected object URLs to authenticated, range-capable playback URLs for authorized catalogue items; test long-video seeking, token refresh and network interruption.
- **P3 — command gateway:** define a versioned allow-list such as `SEARCH`, `LIST_RESULTS`, `PLAY_ITEM`, `PAUSE`, `RESUME`, `STOP`, `SEEK`, `SET_VOLUME`. Validate authorization server-side and return structured success/error/ambiguity responses.
- **P4 — assistant adapters:** build Alice and Marusya separately against synthetic media first. Add account linking and scoped permissions only after the provider's current official contract and publication requirements are verified.
- **P5 — device qualification:** select a TV platform only when the family identifies an actual device. Measure startup, idle memory, decoder stability, Wi-Fi recovery and microphone behavior on that device.

### Current CI note

The stale archive-contract assertion was corrected in PR #57. Its `build`, `test` and `powershell-self-test` checks passed. PR #57 has not yet been merged, so PR #56 and the home-photo PR still show the old failing assertion in their earlier runs and must be retested after the fix is integrated.
