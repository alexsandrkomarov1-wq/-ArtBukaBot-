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
