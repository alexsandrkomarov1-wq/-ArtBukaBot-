# KOMAROVA_CORE media platform integration roadmap

## Purpose

Deliver a real, private family media platform across Android, Windows, Linux and the web. Keep weak devices as light clients. Preserve every original as immutable; all edits, transcodes, thumbnails and AI outputs are separate derivative materials linked to the source MATERIAL-ID.

This roadmap describes the required integration contract. It does not claim that unimplemented modules or production infrastructure already exist.

## Current implementation boundary

- The website has a Supabase-backed archive UI and a user-scoped catalog.
- This branch adds explicit mobile-browser camera entry points for photo and video capture. The browser asks the operating system to open a camera/capture flow when supported. The user reviews the selected file and explicitly submits it; capture does not silently upload.
- This is not a packaged native Android application. A dedicated Android client remains a separate deliverable.
- The current web catalog filters by `user_id`. Shared access for all four family members is **not confirmed** and must not be described as available.
- The current browser uploader calculates SHA-256 locally and reads the uploaded object back. This is a known low-resource-client regression to replace with server-side streaming verification before broad mobile rollout.
- The current video editor work in PR #41 stores edit recipes only. It does not perform a real export.
- AI semantic search and Google Assistant App Actions are not implemented by this camera increment.

## Target modules

### 1. Shared family archive

- Introduce an explicit family aggregate and family membership model. Each item records `family_id` and `uploaded_by_user_id`.
- Enforce membership and role checks in the API and database policies on every read, preview, download, search and mutation. A family member must never gain access by guessing an identifier.
- Four family accounts see the same permitted family catalogue; personal/private items remain explicitly scoped if the product later supports them.
- Preserve originals byte-for-byte. Derivatives have their own MATERIAL-ID, source MATERIAL-ID, engine/version, parameters and output checksum.
- Do not migrate existing Supabase rows or change production RLS until a read-only inventory, backup restore test, policy review and explicit migration approval exist.

### 2. Camera and import

- Web/mobile browser: explicit photo and video capture controls using browser capture inputs on HTTPS; retain a normal file-picker fallback.
- Android native client: CameraX capture, scoped media access, resumable background transfer, pause on thermal/battery/network constraints.
- Windows/Linux: explicit file/folder import and supported webcam capture; no whole-device scanning by default.
- Uploads must be resumable and idempotent. Stream bytes in bounded chunks; do not read an entire video into JavaScript memory.
- Calculate and verify checksums on the server while streaming. Do not download the full original back to the client for verification.
- Upload original bytes unchanged. The capture UI must show selected file, destination and an explicit save action.

### 3. Photo editor

- Non-destructive edit recipe and preview. No overwrite of original.
- Lightweight client controls may adjust the preview only. Final derivative rendering, large-image decode, metadata processing and checksum run in server workers.
- Record parent MATERIAL-ID, recipe, renderer/version and output checksum.

### 4. Video editor and full export

- Client provides timeline, trim, crop, rotate, audio and title controls without decoding the full source locally.
- Store a versioned edit recipe, then enqueue an asynchronous server job.
- Server worker performs FFmpeg/GPU processing. Expose job status, progress, cancellation, retry and bounded concurrency.
- If GPU/worker capacity is unavailable, keep the job queued. Never fall back to transcoding on the phone or old PC.
- Export a separate derivative and preserve the original.

### 5. AI search for photos and videos

- Photo indexing: server-side captions, objects/scenes, date, permitted EXIF location and user-confirmed people tags.
- Video indexing: sampled scene descriptions, timestamps, optional speech transcription and transcript search. Sampling and transcription happen in server workers.
- Natural-language search returns authorized results only, with source MATERIAL-ID and timestamps for video matches.
- No face/identity inference or sharing outside the family permission model. Do not send private media to external AI providers by default.
- If no approved GPU worker is available, defer indexing jobs rather than using client compute.

### 6. Voice and Google Assistant

- Android: add Google Assistant App Actions/deep links only after a native Android package and supported intents exist. Start with safe intents such as opening the archive, starting a search, or opening the camera.
- Windows/Linux/web: provide explicit push-to-talk/browser speech input where supported; no always-on microphone.
- Voice actions that delete, share, change permissions or publish must require a reviewable confirmation.
- Do not promise universal “Окей, Google” availability. Assistant invocation depends on Google's supported App Actions and eligibility.

## Shared API and data contracts

- Stable MATERIAL-ID for originals and each derivative.
- Family membership authorization evaluated server-side for every media operation.
- Streaming/resumable upload endpoint with idempotency key, server checksum, content signature validation and malware quarantine.
- Job API: create, inspect, cancel and retry; worker state is durable and never silently falls back to client compute.
- Range-capable media delivery or short-lived authorized streaming URLs for playback. Refresh must not force a full browser-memory download.
- Audit events for upload, access, derivative creation, export, share and permission changes.

## Device and privacy constraints

- Client work is limited to capture UI, file selection, bounded streaming, lightweight previews and user interaction.
- No full-file `arrayBuffer()` hashing, full media download for verification, mass local decode, whole-device scan or automatic WebGL/3D startup.
- Pause optional sync and uploads on thermal warning, low battery, metered connection or user request.
- Prefer Wi-Fi and charging for background sync, but allow explicit user override.
- Never delete originals, backups or source files as part of editing, deduplication or migration.

## Acceptance gates

1. **Android camera:** on a real Android phone, take a photo and record a video from the archive page; review before upload; verify original bytes and metadata server-side.
2. **Four-member sharing:** create four test identities with explicit membership; verify all four can see permitted family items and cannot access a second family's items.
3. **Low-resource upload:** test a large video on a low-memory phone and weak network; confirm bounded memory, resume after interruption and no full-file readback.
4. **Video export:** submit trim/crop/audio recipe; verify queued server job, progress, cancellation/retry, derivative checksum and unchanged original. Simulate unavailable GPU and verify the job waits.
5. **AI search:** verify photo description search and video scene/transcript search return only family-authorized records and video timestamps.
6. **Voice:** verify Android App Actions on supported devices; verify web/desktop push-to-talk fallback; confirm there is no always-on microphone.
7. **Regression:** measure CPU, RAM, battery, network, cold start and thermal behaviour on old Android, Windows and Linux devices.

## Rollout sequence

1. Mobile browser camera entry (this increment).
2. Server-streamed upload and checksum path; retire client full-file hashing/readback.
3. Family membership and authorization model, after approved migration and backup rehearsal.
4. Native Android CameraX client and desktop import clients.
5. Server-side photo derivatives and video export queue.
6. AI photo/video indexing and semantic search.
7. Android Assistant App Actions and desktop/web voice entry.

No paid services, new production infrastructure, OAuth scopes, production schema changes or data migrations are authorized by this roadmap. Each requires explicit approval.


## Existing Windows desktop client and synchronization decision

The repository already contains a Windows Electron MVP under `desktop/` (Electron 35, x64 NSIS packaging). It currently:
- lets the user explicitly select a source folder and a destination archive folder;
- scans supported files in selected folders with file-count and size bounds;
- copies originals into a local content-addressed archive and verifies the copy checksum;
- skips symbolic links and duplicate content;
- provides an explicit file-row action that opens supported local media in the Windows default application (not an embedded in-app video editor/player);
- does **not** provide cloud sync, family membership, a full in-app media player/editor, AI search or a Windows background sync service.

Do not replace this MVP with a new framework before measuring its cold start, idle RAM, CPU and import load on the target older Windows PC. Preserve its existing local-only behaviour and add the shared service layer incrementally.

### Windows integration target

1. Keep the current Electron UI as the first Windows shell.
2. Add a small main-process sync service, isolated from the renderer by the existing context-isolated preload IPC boundary.
3. Let the user explicitly choose one or more source folders. Never watch the entire drive or automatically ingest every USB/network folder.
4. Persist a bounded operation queue and file metadata locally. Do not mirror a live SQLite database file between PCs.
5. Scan incrementally; skip symlinks, inaccessible folders, temporary files and unchanged file metadata. Verify file identity server-side after upload.
6. Transfer large files in resumable chunks with operation IDs and idempotency keys. Do not load complete media files into renderer memory.
7. Display separate LOCAL and ONLINE states, per-file progress, pause/resume, retry and conflicts. A failed cloud connection must not block local browsing or playback.
8. Open local video using the built-in HTML5 player where the codec is supported; if a format is unsupported, request a server-created compatible derivative only when the server worker is available. Do not transcode on the old PC as a fallback.
9. Keep Windows and web clients on the same versioned API contract and material identifiers.

### Android integration target

- Create a native Kotlin app using CameraX for capture and Android Storage Access Framework for user-selected media.
- Reuse the same authentication, archive metadata, operation IDs and resumable upload contract as Windows.
- Use WorkManager for bounded background transfer, with explicit pause on thermal/battery/network constraints.
- Do not use the browser capture input as a substitute for the native camera app.

### AI service integration target

- The current backend contains photo/video restoration primitives and a synchronous enhancement endpoint. This is not yet a durable asynchronous queue and is not exposed as a complete web AI workflow.
- Move long-running restore/export/indexing to durable jobs with progress, cancel, retry and bounded worker concurrency.
- Photo semantic indexing: server-side image embeddings and captions; video indexing: sampled scenes, timestamps and optional speech transcripts.
- Search must apply family ACLs before returning results. Do not expose vectors, captions or previews belonging to another family.
- Use a separate server GPU/worker pool. If it is unavailable, retain the job in a queued state. Never run AI or transcoding on Android or an older Windows PC.
- No third-party paid AI provider or production GPU host may be enabled without explicit owner approval.

### Cross-client acceptance

A single synthetic test family must be able to:
- import a photo and a long video from a selected Windows folder;
- view the video with browser/desktop range playback and seek without loading the entire file;
- capture a photo/video on Android and see it in the same authorized family catalogue after sync;
- pause the Windows client, disconnect the network, restart it, reconnect and resume without duplicates;
- run an AI derivative job on the server and receive a separate derivative MATERIAL-ID;
- search for a scene description and receive only authorized family results;
- revoke one test user's membership and verify that access stops on the next authorized request.

Until these tests pass, Windows desktop sync, Android native capture, shared family access and AI search must remain labelled as not yet verified.


### Web media delivery note

The current Supabase web preview now requests a short-lived signed object URL (60-minute expiry) and assigns it directly to the native browser media element. This avoids creating a full-file JavaScript Blob for video preview and allows the browser to request metadata and byte ranges as needed. This is a client-side delivery improvement only; actual `Range`/seek behaviour, URL expiry refresh during long playback, authorization and large-file limits still require an authenticated integration test against the configured bucket. No private bucket policy or production storage setting was changed.

## Media and AI runtime decision (2026-12-16)

The cross-platform selection and acceptance gates are recorded in [docs/media-ai-runtime-decision.md](media-ai-runtime-decision.md).

- Android source integration declares AndroidX Media3 / ExoPlayer 1.9.4 and uses PlayerView in `NativeMediaWorkspace` instead of VideoView. Gradle CI passed in platform installer run 1460: `:app:compileReleaseKotlin`, `:app:compileReleaseJavaWithJavac` and `:app:assembleRelease` completed successfully. Physical-device playback and interaction remain unverified; 1.9.4 is selected to preserve compileSdk 35.
- Web/PWA retains HTML5 media playback. Desktop Electron still opens local media through the OS; libmpv is selected but not integrated yet. libVLC is deferred unless a reproducible format gap requires it.
- Local AI candidates: Qwen3 1.7B Q4_K_M via llama.cpp, whisper.cpp multilingual Base Q5_0, and ONNX Runtime with task-specific models. None is claimed installed or live-verified.
- Model weights remain optional downloads after explicit user action, never inside installers. Only one heavy local inference task runs at a time by default.
- Cloud AI remains optional and disabled until the existing Worker endpoint, privacy controls and no-cost quota behaviour are verified. No paid Neon AI credits or automatic billing are authorized.
