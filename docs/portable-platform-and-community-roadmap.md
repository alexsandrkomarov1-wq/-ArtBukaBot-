# KOMAROVA_CORE — portable platform, offline operation and community roadmap

**Status:** approved architectural direction; implementation is staged and must be evidenced by tests.
**Working branch:** `core-backend-foundation`
**Public repository:** https://github.com/alexsandrkomarov1-wq/-ArtBukaBot-
**Public showcase:** https://alexsandrkomarov1-wq.github.io/-ArtBukaBot-/

## 1. Product and operating model

KOMAROVA_CORE is one portable family-preservation platform with two independently runnable application surfaces:

- **LOCAL** — local-first application, local database and files, available without internet.
- **ONLINE** — network application and remote services, available when the network and remote service are reachable.
- **CORE** — shared identifiers, schemas, policies, registries, synchronization protocol and maintenance contracts.

LOCAL and ONLINE are developed in parallel inside one repository and one logical product. They are not separate products and must not drift into incompatible data models. Neither service may be a single point of failure for the other.

GitHub Pages is only the public showcase/documentation surface. It is not the private archive API, private database, or storage for family originals.

## 2. Launcher is separate from the project

A small **KOMAROVA_CORE_LAUNCHER** distribution is maintained separately from the project data and application runtime. A desktop shortcut may point to this launcher; no source files, generated documents, logs, databases or working configuration are to be written to the desktop.

The launcher must:

1. Locate the project root relative to itself, including after the folder is moved.
2. Detect operating system, CPU architecture, available memory/storage, browser availability and supported runtime features.
3. Check required runtimes and dependencies.
4. Create or repair a project-scoped runtime/virtual environment when dependencies are absent.
5. Start LOCAL without requiring internet.
6. Start/check ONLINE when network access is available, without blocking LOCAL when it is not.
7. Avoid duplicate server processes and report the health of each component separately.
8. Open both project surfaces in separate browser windows/tabs using the system default browser or another installed compatible browser.
9. Keep logs, caches, downloaded installers, generated documents and runtime files in declared project/runtime directories.
10. Provide a clear stop/recovery action and preserve diagnostic reports.

The portable root may contain a runtime bootstrapper and platform-specific launch scripts. A single native executable cannot run unchanged on Windows, Linux and Android; each OS needs its own small launcher while sharing configuration, manifests and application contracts.

### Runtime placement

The preferred design is a relocatable project directory plus an optional machine-local runtime/cache directory. On Windows, a project-managed virtual environment can be created on C: when needed. It must not be confused with a virtual machine.

A VHD/VHDX or encrypted container is an optional storage layer, not a prerequisite for startup. VHDX is Windows-specific; Linux and Android require compatible storage mechanisms. The authoritative archive must remain recoverable if a virtual image cannot be mounted. No automatic formatting, partitioning, disk mounting with elevated privileges, or destructive disk operation is permitted without explicit user approval.

## 3. Offline-first behavior

With no internet:

- LOCAL starts and serves the local interface.
- Local database and locally available media remain accessible.
- The lightweight local ArtBura assistant can perform its bounded local functions.
- Diagnostics, integrity checks, local search and maintenance logs remain available.
- Outbound synchronization operations are queued with stable operation IDs.

When connectivity returns:

- The system checks ONLINE reachability and enabled storage providers.
- Queued operations resume idempotently.
- Hashes, versions and conflict records are checked.
- Conflicts that could affect identity, relationships, originals, permissions or archive history are held for human review.

A network outage must never be reported as local data loss. A remote upload is not successful until the remote object is read back and verified.

## 4. Synchronization and shared registries

CORE defines the authoritative identifiers and data contracts shared by LOCAL and ONLINE. Synchronization must include:

- stable operation IDs and idempotent writes;
- entity IDs and schema/version compatibility;
- SHA-256 and exact byte-size verification for binary objects;
- explicit conflict records and a review workflow;
- retry/backoff and a durable offline queue;
- tombstones and audited deletion semantics;
- per-replica health and last successful verification;
- export/import and restore across providers.

Original files are immutable. Enhanced/restored media are separate derivative materials linked to the source MATERIAL-ID. Synchronization must never silently overwrite an original or silently resolve an ambiguous family-record conflict.

## 5. Registry and change ledger

The platform maintains append-oriented records for:

- **COMMAND_REGISTRY** — approved maintenance commands/actions, inputs, scope and outcome;
- **CHANGE_LEDGER** — change ID, date, component, reason, previous/new version, affected paths, tests, backup reference and rollback procedure;
- **COMPONENT_REGISTRY** — component identity, version, platform support and lifecycle status;
- **DEPENDENCY_REGISTRY** — package, pinned version, source, license, checksum and installation status;
- **SERVER_REGISTRY** — LOCAL/ONLINE endpoint, health, deployment and last check;
- **STORAGE_REGISTRY** — provider/replica status, verification and revocation state;
- **TASK_QUEUE** — pending diagnostics, repairs and proposed improvements;
- **HEALTH_REPORTS** — dated machine-readable and human-readable diagnostics.

Use explicit lifecycle labels: Planned, Designed, Implemented, Verified and Operational. Code existing in Git is not proof of deployment or operational service.

## 6. Maintenance agent and update policy

The local maintenance agent is deliberately lightweight and deterministic. It is not a general-purpose autonomous administrator.

- **At device/application startup:** inspect project root, runtime, dependencies, local database integrity, local server, online reachability, available storage, recent failures and pending sync.
- **Daily:** run bounded health checks and produce a report.
- **Every 7 days:** re-check configuration, dependency versions, synchronization health, backup integrity, update availability and compatibility.
- **Before an update:** create/verify a restorable backup, record the proposed change and check available disk space.
- **After an update:** run automated tests and smoke checks; retain the prior known-good version until acceptance succeeds.
- **On failure:** stop rollout, preserve logs and provide a rollback path.

Automatic low-risk checks and approved repairs may run unattended. Installing new system software, changing firewall/network settings, altering partitions, changing storage providers, modifying credentials, deleting data or applying a database migration with destructive consequences requires explicit owner approval.

The agent may prepare a task bundle for ChatGPT. ChatGPT cannot be assumed to launch itself, maintain a live connection, or operate while offline. When an authorized connection is available, ChatGPT can act as the principal design/review assistant; ArtBura remains able to perform its local bounded duties without it.

## 7. ArtBura — local assistant and avatar

**ArtBura** is the friendly cosmic-animal character and voice interface for the local assistant. It is a presentation and interaction layer, not a claim that a powerful general LLM is embedded in every device.

Initial local capabilities should be narrow, testable and useful:

- launch/stop approved project services;
- report LOCAL/ONLINE status;
- run read-only health and integrity checks;
- search local help and project documentation;
- explain known errors using a curated troubleshooting catalogue;
- queue approved maintenance tasks;
- prepare a diagnostic bundle for ChatGPT when the user permits it;
- voice input/output where supported by the platform.

The local assistant must clearly distinguish verified facts, diagnostic hypotheses and proposed actions. It must not invent successful operations. Avatar animation, speech and sound are optional presentation features and must degrade gracefully on low-power devices.

## 8. Device, network and API integrations

The architecture must be prepared for Windows, Linux, Android and responsive browser clients, with progressive enhancement for available hardware.

Potential integration areas include:

- local and remote APIs;
- GPS/geolocation and place/route records;
- Wi-Fi and mobile network connectivity state;
- SIM/eSIM and cellular network status where public platform APIs permit;
- phone/tablet device registration and capability detection;
- browser, camera, microphone and media capabilities.

These integrations are permission-gated. Location, SIM/device identifiers, contacts, microphone, camera and network details are sensitive. Collect only what a specific feature needs, explain the purpose, provide revocation controls and avoid publishing personal device data. Android background execution is constrained by the OS; startup checks must use supported app lifecycle and scheduled-work APIs, not promise hidden always-on behavior.

## 9. Responsive and accessible interface

The same application should adapt to desktop, tablet and phone layouts. It should detect supported browser APIs and graphics capabilities and offer:

- full visual/3D mode where supported;
- standard responsive mode;
- low-resource mode for older CPUs/GPUs and limited memory;
- accessible keyboard, touch and voice controls;
- working navigation and real data-backed pages, not decorative mock cards.

Themes, nature/space backgrounds, images and optional music may rotate according to user settings. Sound is off or muted by default where appropriate and must have visible controls. The interface must remain usable when animation, audio or WebGL/WebGPU is unavailable.

## 10. Portability and folder policy

All generated project artifacts belong inside the declared project root or its declared runtime/cache root. Desktop contains only an optional shortcut to the external launcher. Folder names use English names with Russian explanations in documentation and, where practical, in the visible folder catalogue.

A proposed logical catalogue:

- `CORE` — shared core and contracts;
- `LOCAL` — local application and services;
- `ONLINE` — online application and services;
- `LAUNCHER` — platform launchers;
- `RUNTIME` — managed runtimes and dependencies;
- `VIRTUAL_DISK` — optional disk/container images;
- `DATA` — registry and local data;
- `MEDIA` — private media objects;
- `DOCUMENTS` — project documents;
- `REGISTRY` — command, component and change registries;
- `CONNECTIVITY` — network/device adapters;
- `AI_MAINTENANCE` — local agent and maintenance policies;
- `BACKUPS` — verified backups;
- `EXPORTS` — portable exports;
- `DOCS` — instructions and architecture.

This is a target catalogue, not authorization to move existing files blindly. Migration requires inventory, backup, path map, tests and rollback.

## 11. Community participation and public safety

The project welcomes volunteer contributions, donated test infrastructure and technical review. Useful contribution areas:

1. Windows and Linux portable launcher/bootstrapper.
2. Android packaging, lifecycle and offline support.
3. Browser compatibility and responsive accessibility.
4. Synchronization, conflict handling and portable backup/restore.
5. SQLite/SQLCipher data handling and migration tests.
6. Low-resource local assistant, speech and ArtBura avatar.
7. Security, privacy, threat modelling and dependency review.
8. Maps, geolocation and device/network integrations.
9. Documentation, translation and reproducible test plans.
10. Donated hosting/compute with clear free-of-charge terms, region, limits, duration and export/termination policy.

### Contribution boundaries

- Never submit family photos, documents, names, account data, GPS traces, tokens, passwords or private database dumps.
- Use synthetic, public-domain or explicitly consented sample data.
- Do not add secrets or machine-specific absolute paths.
- Do not claim a feature is operational without reproducible acceptance evidence.
- Propose substantial changes in an issue before implementation.
- Keep changes focused, documented and testable.
- Do not change the protected product invariants: immutable originals, stable IDs, privacy, verifiable backups and reversible updates.

## 12. Delivery stages and evidence

| Stage | Deliverable | Required evidence |
|---|---|---|
| 1. Baseline | Inventory, architecture map, registry formats | File/path inventory and baseline report |
| 2. Launcher | Windows/Linux launchers and browser discovery | Clean-machine test, offline test, moved-folder test |
| 3. Runtime | Managed dependency bootstrap | No-preinstalled-runtime test and checksum/license manifest |
| 4. Local-first | Reliable LOCAL service | Offline smoke tests and database integrity |
| 5. Online | Independently deployable ONLINE service | Deployment health checks and private API tests |
| 6. Sync | Conflict-safe bidirectional sync | Offline queue, retry, duplicate and conflict tests |
| 7. Maintenance | Startup/daily/7-day diagnostics and rollback | Scheduled-run logs and restore drill |
| 8. ArtBura | Bounded local assistant and avatar | Offline functional tests, permission and resource tests |
| 9. Device integration | Android/network/location adapters | Device matrix and permission/privacy tests |
| 10. Release | Portable package and public docs | Reproducible install, upgrade, rollback and export/restore |

No stage is declared complete merely because its documentation exists. Each stage requires test evidence on the target platform.