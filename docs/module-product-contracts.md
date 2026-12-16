# KOMAROVA_CORE — product module contracts and cross-platform delivery

**Canonical branch:** `main`  
**Project UID:** `KCORE-7F3A6B2E-2026-0001`  
**Status:** architecture contract; implementation states are recorded separately in `CORE/registries/site_module_registry.json`.

This document corrects the module boundaries. A shared shell, identity system and API do not mean that travel planning, pedestrian navigation, museums, books, music, health and exercise are one feature. Each is a separate user workflow with explicit links to the common core.

## 1. Browser, operating system and regional access

KOMAROVA_CORE is a browser application, not an app tied to one national browser. It must support the installed browser chosen by the user on Windows 10 Pro, Linux, Android, iOS/iPadOS and macOS. Browser selection differs by device, vendor, country and user preference; do not assume one browser is used by everyone in a country.

Implementation rules:
- Detect capabilities (WebCrypto, IndexedDB, service workers, media codecs, geolocation, Web Share, WebAudio) rather than trusting a user-agent string or country label.
- Maintain a tested compatibility matrix for current supported Chrome/Edge/Firefox/Safari and locally common browsers; use progressive enhancement and a simple HTML fallback.
- Do not silently force a browser, install software, change DNS, or claim that a page can bypass a network restriction.
- Detect embedded messenger browsers where possible and show a clear action to open the same canonical link in the user's installed external browser.
- The network foundation is an open, consent-based peer network of people and owner-operated devices. Cloud, CDN, DNS, server and datacenter providers may be optional replaceable resources, never the mandatory root of trust or the business model.
- Bootstrap/discovery sources only introduce peers to one another; use multiple independent sources and allow manual/local peer introduction. Existing peers must not depend on one bootstrap source to retain identity or established connections.
- Each peer has a stable NODE_UID, cryptographic identity, signed heartbeat, owner-defined capabilities, quotas, expiry and revocation. Never scan or use third-party devices.
- Direct encrypted peer connections are preferred when permitted. NAT traversal and explicitly approved relay peers are fallbacks; relays must not receive family content keys or plaintext.
- Regional selection uses measured health, latency, policy and verified peer registration. A country guess or IP geolocation is not proof of node location.
- RU/NL/CN identify regional participants and test locations, not three mandatory server centers. Enroll a node only after its owner authorizes it and its identity/heartbeat are verified.
- If a path is blocked or fails, report only measured failure classes, preserve local work and try only pre-registered alternatives. No software can promise that every fallback domain or protocol will remain reachable.

The detailed peer model, discovery, routing, storage, trust and implementation gates are defined in [OPEN_PEER_NETWORK_ARCHITECTURE.md](OPEN_PEER_NETWORK_ARCHITECTURE.md). KRONSTADT-ROOT remains the fixed logical origin and POINT_UID identifies a logical point; neither is a physical server or storage location. NODE_UID remains stable when a peer's IP, provider or geography changes. Internal events and AUDIT_LOG use UTC.

## 2. Distinct geography modules

### Travel planning — `/travel/`

Purpose: choose a country/city, compare destinations, collect trip ideas, create a journey and plan city-to-city movement. The lightweight globe is an overview, not the detailed pedestrian navigation screen. A journey references ordered PLACE-ID values and its own JOURNEY-ID.

### Urban navigation and walks — `/walk/`, `/walks-module/`, `/world-3d/`

Purpose: navigate a selected city and the surrounding real environment, inspect streets and landmarks, plan a pedestrian route and follow it. The default is lightweight 2.5D. More demanding 3D or panorama content loads only after an explicit action and falls back to 2D when unavailable. Geolocation is requested only after the user chooses it. Offline maps/routes must be explicitly downloaded and their freshness shown.

The city map and a trip planner can exchange selected city and PLACE-ID references, but they keep separate screens, state and acceptance tests.

### Museums, monuments and audio excursions — `/museums/`

Purpose: a separate cultural guide, not a navigation layer. Each museum or landmark has a guide record, rooms/stops, exhibits, approved panorama/2.5D/3D views, source credits, language, transcript and audio tracks. The visitor can start an audio tour, pause, resume, choose a stop and continue in order. A link may open the city map at a museum entrance, but the museum guide does not become the pedestrian route planner.

## 3. Family media archive and image processing

The archive stores an immutable original and separate derivatives:
1. Intake into private quarantine; verify file signature, size, malware scan and SHA-256.
2. Keep the original byte-for-byte unchanged. Never overwrite it with an edited, rotated, compressed or AI-generated version.
3. Create separately identified derivatives for thumbnails, responsive WebP/AVIF previews, browser-compatible HEIC/HEIF conversion and video streaming renditions.
4. Record source MATERIAL-ID, derivative MATERIAL-ID, checksum, dimensions, format, tool/model version, parameters and UTC timestamp.
5. AI restoration (denoise, scratch repair, color restoration, upscale) is an optional queued job. It must show before/after, disclose reconstructed detail, allow cancel/retry and retain the original. AI output is never represented as recovered factual detail.
6. Lossless compression is preferred for preservation but may save little space. Lossy web renditions may save space but are derivatives with a declared quality setting. The site should load only the rendition needed for the screen, not every full-resolution original.
7. A derivative is visible only after scanner, checksum, dimensions and authorization checks pass. A missing AI engine must fail closed, not display a fake result.

**Current boundary:** the deployed public media viewer and local IndexedDB vault are not a verified private cloud archive. The current CI explicitly checks that the former AI photo/video processing route is retired from the active path. The image-normalization utilities and older AI pipeline notes are not proof of a deployed processing worker. Do not mark AI enhancement or upload/readback/restore LIVE until a private worker, storage, database and end-to-end tests exist.

## 4. Books, personal library, journalism and audiobooks

The library is a persistent catalog, not just a popover on the homepage. It separates:
- Books read, books in progress and a reading wish list.
- Books written by the family member, drafts and finished works.
- Architecture/city/people/lifestyle reports and interviews.
- Research sources, publication status, date, place, tags and linked MATERIAL-ID media.
- Audiobook editions and personal recordings, each with author/narrator, language, chapter list, duration, rights/source and playback position.

A long-form player must support full authorized chapters, continuous playback, seek, speed, sleep timer, bookmarks, resume position and background playback where the browser/OS permits. A text-to-speech option must offer available high-quality voices and a voice preview; voice quality and language availability must be measured on each platform. Browser speech synthesis is a fallback, not a guarantee of a pleasant consistent narrator.

Do not truncate a book to a short excerpt because of a UI limit. For copyrighted books, use a licensed audiobook/source or a text the user has rights to read aloud. Telegram can be an optional delivery/control channel after a bot or account is authorized; Telegram links alone do not provide book streaming or a connected library.

## 5. Music room

Music is its own module and should provide curated, sufficiently long mood collections for the site's atmosphere (quiet reading, garden, travel, evening, focus), with a persistent player, volume, pause/resume, next/previous, loop and playback position. Use original, public-domain or properly licensed tracks. Do not disguise a five-second generated note sequence as a music library. Browser autoplay restrictions must be respected: start audio only after a user gesture.

## 6. Personal health record and medication assistant

Health data is sensitive and must be private by default, encrypted in transit and at rest, access-controlled per owner and excluded from public pages, analytics payloads and shared browser events.

Target functions:
- Personal health card with clinician/clinic contact, allergies, diagnoses and user-approved medical documents.
- Medication schedule entered or confirmed by the user/clinician: exact medicine, prescribed dose, timing, course dates, instructions and reminder state.
- Reminders with taken/skipped/snoozed logging and a clear missed-dose workflow. Never invent a dose or tell a person to stop/change a medicine. Interaction/contraindication warnings require a trusted, maintained medication reference and must be presented as prompts for a pharmacist/clinician, not a diagnosis.
- Timeline and charts for measurements with units, source, timestamp, device and quality flags. Show trends without pretending that the AI is a doctor.
- Data import from Apple HealthKit and Android Health Connect through an authorized native companion or supported provider bridge. Watches and rings are supported only when their vendor exposes a permitted integration; do not claim universal direct browser access to sensors.
- Export a clinician-ready PDF/CSV report with selected date range and chosen data types. Sharing opens the device's own share sheet or a user-selected email, WhatsApp or Telegram destination. Preview the export and require an explicit send action; never send medical data automatically.

The existing `/health/` page currently records manual pulse, blood pressure, SpO2, steps and distance in a local workspace. It does not yet provide medication reminders, clinician integration, HealthKit/Health Connect synchronization or verified export/share.

## 7. Movement and exercise

Movement remains separate from the medical record, but may read approved activity summaries. It should track daily steps, walking distance, active minutes and completed sessions from a connected phone/watch source where authorized. It also offers guided yoga, mobility, balance, breathing and strength routines with beginner and gentle variants.

Programs must be adaptable to current ability, age, goals and user-declared restrictions, not divided into stereotyped men's and women's programs. Show safe modifications and stop instructions. Medical restrictions or pain require clinician guidance; an AI planner must not prescribe rehabilitation.

The current `/movement/` page contains a small set of local timed routines. Wearable synchronization and cross-device activity history are not verified.

## 8. Shared identity and system services

All modules reference the common PROJECT_UID and stable typed IDs (PERSON-ID, EVENT-ID, PLACE-ID, JOURNEY-ID, MATERIAL-ID). The system layer provides NODE_UID, POINT_UID, ROUTE_POLICY, ACCESS_POLICY, HEALTH_CHECK and append-only AUDIT_LOG. Personal medical records and private media contents must never be copied into the general module event bus.

The current `core-module-runtime.js` is limited to the current browser document. It is not a persistent event store, a cross-device sync service or a regional router. These capabilities become LIVE only after the authenticated API coordinator, durable database, enrolled nodes, protected ingress and storage adapters pass end-to-end tests.

## 9. Release and verification gates

For every module, report separately:
- Code present in `main`.
- Automated unit/contract tests passed on the exact commit.
- Deployment completed and URL/version recorded.
- HTTP smoke tests passed from the deployment runner.
- Cross-platform browser tests passed on physical devices.
- Regional network tests passed from real RU/NL/CN networks.
- Persistent data tests passed: create, read back, checksum, second-device sync, export and restore.

A green build is not proof of data durability, medical safety, regional reachability or feature completeness. Do not upgrade a module's runtime state without the evidence above.


## 10. Contextual page guidance and six-stage work procedure

Every user-facing module must provide a quiet, accessible, page-aware help surface that explains the purpose of the current page, its actually available actions, the expected result and known limitations. Guidance is explanatory: it must not infer a user's intent as fact, initiate an operation, or claim that a capability exists merely because it is described.

The shared guidance layer is implemented once and receives page-specific descriptions from a central route registry. Module-specific controls and business logic remain in their own pages and scripts. The guidance layer must not duplicate module storage, upload, playback, routing, authorization or persistence logic.

Every guided task follows the same six-stage procedure:
1. **Understand the task:** clarify the intended outcome without inventing user intent.
2. **Check the initial state:** inspect what exists and what is actually confirmed.
3. **Plan:** identify required actions, dependencies and constraints.
4. **Execute:** perform only the actions the user or workflow has authorized.
5. **Verify:** compare the observed result with the intended outcome; distinguish completed from verified.
6. **Record:** preserve changes, errors and confirmed state with provenance where available.

The interface must distinguish local-only storage from cloud storage, selected files from saved files, a draft from a published item, a started process from a completed process, and completion from successful verification. Unknown or unavailable capabilities remain explicitly unknown/unavailable. Guidance must be keyboard accessible, usable on mobile, dismissible, compatible with reduced motion and non-blocking.

Acceptance requirements:
- REQ-UX-GUIDE-001: Every supported page exposes contextual help describing its purpose, available actions and limitations.
- REQ-UX-GUIDE-002: The shared help surface presents the six-stage work procedure consistently.
- REQ-UX-GUIDE-003: Page-specific descriptions are maintained centrally without duplicating module functionality.
- REQ-UX-GUIDE-004: Guidance never represents an unverified capability or action as available or completed.
- REQ-UX-GUIDE-005: Help is accessible by keyboard and screen readers, dismissible, responsive and non-modal.
- REQ-UX-GUIDE-006: Storage, execution and verification states are described precisely; local persistence is not described as cloud synchronization.
- REQ-UX-GUIDE-007: Where real page controls exist, contextual help provides verified in-page shortcuts that scroll to and focus the target without silently executing the operation; missing or disabled controls are not presented as available.

**Implementation update (15 December 2026):** the shared contextual help is wired through the common site layout. The central route registry now includes page-specific guidance for the home page and the inspected user-facing routes: about, account, AI control, art gallery, ArtBuka workshop, changes, China-language page, cloud network, Windows desktop archive, events, family board, generations, health, installation (including Apple), journalism, legal information, map, media, movement, museums, music, observatory, offline mode, projects, real map, server control, status, tasks, Telegram, travel, TV, walk, city guide, 3D city, 3D demo and panorama catalog. Unknown routes retain the neutral fallback. The `/install/` collision between the general installation page and Apple guide was resolved by assigning the Apple guide `/install/apple/`. A route-normalization correction preserves `.html` pages such as `/offline.html`. Page descriptions were checked against actual page controls and their storage/network limits. Verified shortcuts scroll to and focus present, enabled controls; they do not submit forms, upload files, start playback or trigger other operations. The music page continues to use its existing local IndexedDB library; this work does not add cloud music storage or cross-device synchronization. Automated route assertions were added, and must pass on the exact commit before this update is considered verified.
