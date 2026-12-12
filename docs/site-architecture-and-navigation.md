# KOMAROVA_CORE — site architecture, navigation and relationship map

**Status:** current product and architecture reference, updated 13 December 2026  
**Target branch:** `main`  
**Implementation status:** mixed; existing pages and local browser features are implemented, private cloud workflows remain incomplete.

> **Current owner decision:** KOMAROVA_CORE is one personal digital environment, not a birthday site, greeting card, generic family archive, or technical dashboard. Its permanent homepage is «Мой мир». The primary spaces are: Путешествия, Медиатека, Семья, Календарь, Книги и истории. Additional spaces include Музыка, Музеи и искусство, Движение и йога, Творческая мастерская, Городской гид, Семейная история, Объёмные пространства and Обсерватория. The family archive is one part of the environment, not its entire purpose. Administration stays separate from user navigation. Target publication is `main`. No new branch, PR, Supabase project, VPS or paid service is implied by this specification.

The detailed entity and permission model below remains a requirements reference. It does not certify that the corresponding backend, routes, database, or cloud archive are already deployed.

## 1. Product decision

KOMAROVA_CORE is one personal digital environment, not a collection of unrelated pages. Its family archive is one module among travel, media, calendar, creative and personal-interest spaces. Every module must use the same authoritative identity registry, event/place/media model, permissions, audit trail, and permanent identifiers.

The system has two separate surfaces:

1. **Public family website:** curated, approved content only. It must never contain private records, secrets, private API responses, or private original media.
2. **Private family application:** authenticated application connected to the backend, private database, and private media storage. It owns editing, family records, uploads, archive search, access management, and integrations.

GitHub Pages is a static presentation host. It cannot by itself provide secure authentication, private file delivery, database writes, or a private archive. Do not simulate these capabilities with hidden links or client-side flags. A separate backend and private application hosting are required before private workflows can be operational.

## 2. Global navigation

Navigation must come from one centralized route registry, not from independently copied menus.

### Public navigation target

| Key | Label | Canonical path | Purpose |
|---|---|---|---|
| home | Главная | / | Project overview and approved highlights |
| about | О проекте | /about/ | Purpose, principles and privacy boundary |
| family-history | История семьи | /family-history/ | Approved family history and generations |
| people | Люди | /people/ | Public biographies only where approved |
| timeline | Хронология | /timeline/ | Approved dated events |
| journeys | Путешествия | /journeys/ | Curated trips and city walks |
| places | Места | /places/ | Place stories and map entries |
| gallery | Фотогалерея | /gallery/ | Approved image collections |
| stories | Истории и публикации | /stories/ | Curated articles and narratives |
| telegram | Наш Telegram | /telegram/ | Approved external Telegram links |
| status | Состояние проекта | /status/ | Honest implementation status and evidence |

These are target routes, not a claim that the pages currently exist. A route must not appear as an active link until its page exists and content is reviewed. Otherwise omit it or label it as in development. No blank pages or dead-end links.

### Private application navigation target

| Key | Label | Canonical path | Purpose |
|---|---|---|---|
| app-home | Обзор | /app/ | Authorized dashboard |
| app-people | Реестр людей | /app/people/ | People, aliases, PERSON-ID, relationships |
| app-events | События | /app/events/ | Event creation and chronology |
| app-places | Места и маршруты | /app/places/ | Places, walks and trips |
| app-archive | Семейный архив | /app/archive/ | Private archive search and records |
| app-upload | Загрузка материалов | /app/archive/upload/ | Quarantine, preview and metadata |
| app-albums | Альбомы | /app/albums/ | Private collections |
| app-stories | Семейные истории | /app/stories/ | Drafts, sources and linked entities |
| app-telegram | Telegram | /app/integrations/telegram/ | Connector status and selected-item intake |
| app-search | Поиск | /app/search/ | Unified authorized search |
| app-admin | Управление | /app/admin/ | Users, roles, audit and settings |

Private routes require backend authorization on every request. Hiding a navigation link is not access control. A direct URL while logged out must lead to sign-in and then return to the originally requested safe route.

## 3. Route and link contract

Every internal link must resolve to a registered route. Every route must define:
- stable route key and canonical path;
- public/private visibility and required permission;
- page title, navigation label, parent and breadcrumb behavior;
- canonical entity parameter(s), where applicable;
- loading, empty, not-found, forbidden and failure states;
- owning module and acceptance tests.

Rules:
1. Use canonical paths and base-URL-aware helpers compatible with GitHub Pages.
2. Never build identity URLs from display names or filenames.
3. Use permanent IDs in entity URLs.
4. Preserve filters, sorting, pagination and safe return paths when navigating back.
5. Mark external links as external and use safe browser behavior.
6. Missing or unauthorized entities show explicit not-found/forbidden states.
7. No empty buttons, dead hash links, placeholder JavaScript links or links to unimplemented routes.
8. Route registry and local-link checks run in CI.

## 4. Entity pages and navigation chains

### Person detail
Target: /app/people/{PERSON-ID}/

Connect aliases, relationships and their provenance, biography, source documents, events, photographs, journeys, places and authorized records. Suggested/uncertain photo identifications must be distinguished from confirmed links.

### Event detail
Target: /app/events/{EVENT-ID}/

Connect date and date precision, participants, places, ordered route stops, photos/videos, documents, sources and neighboring chronological events.

### Place detail
Target: /app/places/{PLACE-ID}/

Connect canonical name and aliases, coordinates, history and sources, events, journeys, people, galleries, captions and map context.

### Journey detail
Target: /app/journeys/{JOURNEY-ID}/

Connect narrative, dates, participants, ordered route stops referencing PLACE-ID, route geometry, selected photos referencing PHOTO-ID, event records and related journeys.

### Photo detail
Target: /app/archive/photos/{PHOTO-ID}/

Connect immutable original blob and integrity status, separate previews/derivatives, capture date and precision, confirmed/suggested people, event and place links, source provenance, upload batch, album membership, journey placement and publication approval.

Originals must never be replaced by previews or edited derivatives. Public pages may display only an explicitly approved public derivative, never a private original storage path.

## 5. Shared registry and relationships

The authoritative registry is the source of truth. Main entity families:

- Person: permanent PERSON-ID.
- Event: permanent EVENT-ID.
- Place: permanent PLACE-ID.
- Journey: permanent JOURNEY-ID.
- ArchiveItem / PhotoAsset: permanent archive ID and PHOTO-ID.
- StoredBlob: immutable binary object ID and checksum.
- MediaDerivative: separate derivative ID and provenance.
- Album / Collection: permanent collection ID.
- Story / Publication: permanent content ID.
- Source: source record ID and provenance.
- Relationship: permanent typed link ID.
- ExternalAccount / ConnectorReference: internal connector record with provider IDs stored only as provenance.
- User / Role / Permission / AuditEvent: security and accountability records.

Relationships are typed and many-to-many where appropriate. They carry provenance, creation time, creator and confirmation state. Do not encode relationships in filenames, folder names or manually maintained lists.

Required relationship examples:
- Person ↔ Person: family or other typed relationship.
- Person ↔ Event: participant, organizer, witness, author.
- Event ↔ Place: occurred-at, start, destination, stop.
- Photo ↔ Person: depicted, photographer, owner, mentioned.
- Photo ↔ Event: illustrates, created-during, documents.
- Photo ↔ Place: captured-at, depicts.
- Journey ↔ Place: ordered stop.
- Journey ↔ Photo: selected gallery item with ordering and caption.
- Story ↔ Person/Event/Place/Photo/Source: subject, context, illustration, citation.
- ArchiveItem ↔ Source: imported-from or documented-by.
- Telegram item ↔ ArchiveItem: provenance only, if explicitly selected and imported later.

All real people use existing PERSON-ID values. Never create a new person because a spelling, Telegram username or photo appears.

## 6. Photo and gallery behavior

A gallery is a presentation of references to archive records, not a second uncontrolled media store.

Required behaviors:
- responsive thumbnail grid and lazy loading;
- authorized full-size preview/lightbox with next/previous navigation;
- keyboard Escape and arrow support, plus visible close control;
- captions, dates, places and linked people where permitted;
- filtering by person, event, place, journey, album and date;
- deterministic sorting and pagination;
- loading, empty, unavailable and broken-image states;
- no private original URLs in public HTML;
- public gallery queries only records with active approval for the exact displayed derivative.

If a file is missing or checksum validation fails, show an integrity warning. Never silently substitute another image or a preview for the original.

## 7. Search, breadcrumbs and return paths

Unified private search covers authorized people, events, places, journeys, photos, stories and documents. It must never reveal unauthorized records or their metadata.

Every detail page has breadcrumbs and contextual links. Example chains:
- Главная → Люди → Человек → Событие → Фотография.
- Главная → Путешествия → Поездка → Место → Фотография.
- Главная → Фотогалерея → Фотография → Человек/Событие.

Back navigation should preserve the previous list's filters and page position where feasible. Deep links must work in a new browser tab after authentication.

## 8. Telegram Web browser workflow

The Telegram perimeter contains six distinct source references with separate connector identities and authorization states: `TG-BOT-ARTBUKABOT` (`@ArtBukaBot`), `TG-BOT-BULAKOVARTYOM` (`@bulakovartyom_bot`), `TG-GROUP-FAMILY` (the private family group), `TG-USER-IRINA` (`@irina_wecanship`, daughter's personal account), `TG-USER-ARTYOM` (`@artjurobr`, son's personal account), and `TG-CHAT-MOTHER` (mother's private chat/group locator `-5128386600`, exact peer type to verify). These are source references in the architecture, not live connections or database rows. The two bots remain unchanged. The daughter and son accounts are personal user accounts, not Bot API bots; access requires the respective account owner's authorization and appropriate safeguards. The mother's negative numeric peer ID does not identify its peer type or prove it is a personal account; verify the chat display identity and type in Telegram Web before implementation.

Telegram Web access is designed around the normal browser interface and an account owner's own authenticated session. This is distinct from Bot API integration. A session may be used only for chats/files that account can legitimately access and that the content owner has authorized for the stated purpose.

Target workflow:
1. Open https://web.telegram.org/k/ in the owner's controlled browser profile.
2. The owner enters their Telegram password and confirmation code directly in Telegram Web. KOMAROVA_CORE must never request or store these credentials.
3. Use only the authenticated account's existing access and permissions. For the daughter's personal source, require her explicit, informed authorization of the specific chats, content and date range; she may perform the selection/export herself. Never request or transfer her password, OTP, cookies or session data.
4. For the son's personal source, apply age-appropriate consent and guardian oversight. Never request or transfer his password, OTP, cookies or session data.
5. For the mother's numeric locator, verify the exact peer type and display identity in Telegram Web before designing access.
6. Let the authorized account owner select an attachment or approve a bounded batch of messages/files for intake.
5. Download selected photos/videos/documents through the authorized browser session.
6. Copy them to the local intake path `KOMAROVA_CORE/intake/telegram/attachments` and hand them to File Engine.
7. File Engine validates content, calculates SHA-256, checks duplicates, records source provenance and registers MATERIAL-ID before reporting successful intake.
8. Archive preservation and public publication remain separate decisions. No automatic publication.

Security: never store or export Telegram passwords, one-time codes, session cookies, auth keys or browser profile data in Git, logs, project documentation, public hosting or frontend JavaScript. Do not bypass Telegram access controls, CAPTCHA, rate limits or privacy restrictions. If authentication expires, pause for the owner to sign in interactively. Do not expose the authenticated browser profile to the public website or backend clients.

The ability to access Telegram Web does not authorize downloading the entire group history. At this stage there is no bulk download or continuous monitoring. Support deliberate item selection or a bounded batch approved by the owner. Any future automatic rule for new posts requires a separate specification and explicit activation.

The supplied group Web Telegram locator is not a public invite URL. Do not expose the group publicly until a valid invitation URL and visibility approval exist. The daughter's and son's account links, mother's numeric chat locator and all private chats remain private and must not appear on the public site. Telegram IDs remain provenance only, never PERSON-ID, PHOTO-ID, EVENT-ID or primary registry keys. Telegram API integration is optional and is not required for this browser-based workflow.

The two bot sources may later use Bot API adapters after a read-only audit of the existing bot deployments, credentials custody and update delivery. Group ingestion through a bot depends on actual membership and privacy settings and must not trigger permission changes without approval. The daughter's and son's personal user-account sources cannot be treated as Bot API bots; any MTProto/user-session connector is a separate, consent-gated design. The mother's source must first be classified by its actual Telegram peer type.

## 9. Authorization and publication

Public and private surfaces are separate security domains.

- Public routes return approved publication records only.
- Private routes require authenticated sessions and route-level permissions.
- Owner, moderator, family_member and guest permissions must be specified in a route/action matrix before private CRUD is implemented.
- No anonymous archive browsing, preview, download, search or upload.
- Publication approval is tied to an exact derivative/version and destination.
- Revocation triggers a withdrawal process and audit record.
- A public person, album or event page does not make every linked private record public.

## 10. Error and operational states

Every module defines and tests loading, empty, invalid input, missing entity, forbidden access, backend unavailable, storage unavailable, partial batch failure, stale/revoked link, withdrawn publication, duplicate candidate and integrity failure.

Errors must be human-readable and include a trace/reference ID. Never expose stack traces, tokens, private filesystem paths or raw database errors.

## 11. Delivery phases

### Phase A — audit and route baseline
Inventory current pages, layouts, styles, scripts, API endpoints and tests. Define one route registry and link checks. Separate public pages from future private routes. Fix links only after confirming their intended destinations.

### Phase B — backend domain foundation
Verify people, users, sessions and audit models. Define event, place, journey, story, album and archive records with stable IDs. Define typed relationships and migrations. Approve role-by-route/action matrix.

### Phase C — connected application shell
Implement responsive authenticated shell, route guards, breadcrumbs, global search and error states. Connect frontend to real backend APIs. No mock data presented as saved records. Verify direct navigation, refresh, deep links and return paths.

### Phase D — family graph and timeline
Implement person, event and place detail pages, relationship navigation and chronology. Verify every relationship path in both directions where semantically appropriate.

### Phase E — media and journeys
Implement private media storage, upload quarantine, checksum, preview, duplicate review and photo detail. Then albums, journey editor, ordered route stops, maps and photo selection. Keep private galleries and approved public renditions separate.

### Phase F — external connectors
Add optional Telegram selected-item connector only after security and permissions are approved. Do not rewrite bots or bulk import the group. Report connector availability honestly.

### Phase G — release verification
Run route/link checks, backend and frontend tests, accessibility checks, authorization tests, media integrity checks, backup/restore tests and end-to-end journeys. Update status only with evidence from the exact commit and workflow. A green static-site build does not verify private APIs, database, authentication or media storage.

## 12. Acceptance test catalogue

1. Every visible internal link resolves to an implemented registered route.
2. Every external link has a valid destination and safe behavior.
3. No visible control is inert or points to a dead placeholder.
4. Every page has a title, canonical path, breadcrumb policy and not-found state.
5. Public routes never expose private metadata, API responses, originals or group links.
6. Private routes reject anonymous and unauthorized requests server-side.
7. Deep links survive refresh and return to the originally requested route after sign-in.
8. Person → event → place → journey → photo navigation resolves correct permanent IDs.
9. Galleries open the selected image and support next/previous/close/keyboard navigation.
10. Photo details show original/derivative distinction and integrity status.
11. Removed links do not leave misleading stale UI relationships.
12. Missing media is reported and never silently replaced.
13. Search returns only records the current user may access.
14. Public pages display only the exact approved derivative.
15. Revoked publication is withdrawn and auditable.
16. Approved public Telegram bot links work without API credentials.
16a. The private family group, daughter and son personal accounts, and mother's private chat locator are not exposed on public pages.
16b. Any import from a personal account has a recorded consent scope and an auditable user-initiated selection.
16c. The mother's numeric peer locator has a verified Telegram peer type and display identity before any connector is enabled.
17. No group media is downloaded unless individually selected through an approved workflow.
18. End-to-end test: create/find person, add event/place, upload photo, link entities, search, open authorized gallery.
19. Route/link tests run in CI on every relevant change.
20. Every status claim is backed by commit, workflow and test evidence.

## 13. Current implementation boundary

The repository currently contains a Jekyll public site with a small number of public pages, a backend foundation with people/accounts/sessions/audit and SQLite archive functionality, and architecture documents for media and Telegram boundaries.

The complete route map, authenticated private frontend, all entity detail pages, event/place/journey services, media storage/upload, galleries, maps, cross-entity unified search, Telegram connectors for all six registered sources and end-to-end navigation are not implemented by the existence of this document.

This document defines the target architecture and delivery contract. Implementation status changes only after code and tests exist.


## 14. Family mail and feedback architecture

The family mail module is specified in [docs/family-mail-architecture.md](family-mail-architecture.md). It is a provider-neutral private subsystem, not a public list of family email addresses. The family uses more than one provider by choice. Individual owner-to-address and owner-to-provider mappings are private configuration and must not be published in this repository. No mailbox migration, forwarding, or provider change is implied.

The first delivery step is a local compose action (mailto/deep link) from the private application, clearly labelled as opening the user's configured mail client rather than sending through KOMAROVA_CORE. Public feedback must use a separate project contact address and protected server-side intake; it must never reveal or route directly to private family mailboxes. Reading, searching, drafting and server-side sending require a later, separately authorized provider connection for each mailbox owner.

Mailbox content, addresses, provider identifiers, OAuth scopes, tokens and message metadata are private. They must not be embedded in GitHub Pages HTML, JavaScript bundles, public API responses, logs or public documentation. Each mailbox owner controls consent and scopes; access by one family member does not grant access to another mailbox. The son's account requires age-appropriate consent and guardian oversight. Credentials and tokens remain in a dedicated secrets vault or protected runtime secret store, never in Git.

Mail records may link to existing PERSON-ID, EVENT-ID, PLACE-ID, JOURNEY-ID, STORY-ID and archive records through typed relationships with provenance and access checks. Email addresses are contact attributes, never identity keys. Duplicate contacts must resolve to the existing person record rather than creating a second person.

Mail connector outages must not affect the public site or core family registry. Imported message bodies and attachments enter a controlled intake/quarantine process; attachments pass through File Engine, checksum and duplicate review before archive registration. No automatic ingestion, mailbox-wide indexing or cross-mailbox sharing is enabled by this architecture alone.


## 15. External public collections: Internet Archive

The optional Internet Archive publication model is specified in [docs/internet-archive-publication-model.md](internet-archive-publication-model.md). Internet Archive is an external distribution and discovery destination for selected rights-cleared materials; it is not the authoritative registry, private family archive, or sole preservation copy.

KOMAROVA_CORE retains permanent IDs, original files, checksums, provenance, consent records, publication approvals and external identifiers. Every external publication must be linked to a permanent internal PUBLICATION-ID and to the exact approved derivative checksum and metadata version.

Treat every Internet Archive upload as potentially public, searchable, downloadable and shareable. No private correspondence, personal data, medical/financial/identity documents, private account identifiers, unapproved living-person material, or private originals may be uploaded. Preservation consent is not publication consent. Copyright and license statements must be verified rather than guessed.

The first release is a manual, human-reviewed workflow: select an existing archive item, prepare a safe derivative, inspect metadata and rights, obtain explicit approval, upload through the official interface, verify the item page and files, and record the external identifier and URL. No automated connector, account, collection, or upload is configured by this specification. A dedicated Internet Archive collection is not assumed to exist; collection creation is subject to Internet Archive's own eligibility rules and approval.

The authoritative original and independent backups remain under KOMAROVA_CORE control. External availability or removal must never change or destroy the internal archive. Any later automated uploader must be server-side, audited, secret-managed and gated by explicit human approval. GitHub Pages must never hold upload credentials or perform uploads.

## 16. Personal account hub and external quick links

The approved navigation includes a visible **Личный кабинет** entry that opens a lightweight external-services hub at the target route `/account/`. This hub is a convenience page for opening services the family already uses. It is not the authenticated private KOMAROVA_CORE application and must not imply that those third-party services are integrated into the family database.

The public navigation target gains:

| Key | Label | Canonical path | Purpose |
|---|---|---|---|
| account-hub | Личный кабинет | /account/ | Quick links to user-opened communication, email and map services |

The hub contains the following user-approved external destinations:

| Service | Destination | Intended action |
|---|---|---|
| WhatsApp Web | https://web.whatsapp.com/login/ | Open WhatsApp Web sign-in for messaging and supported calling |
| Telegram Web | https://web.telegram.org/#/im. | Open Telegram Web |
| Outlook Mail | https://outlook.live.com/mail/0/inbox | Open Outlook inbox |
| Google Earth | https://earth.google.com/web/ | Open Google Earth at a visitor-selected place or coordinate pair |

The homepage also exposes Internet Archive as a visible external destination for future public collections. The destination is https://archive.org/ and is not represented as a configured KOMAROVA_CORE collection.

The hub also defines two explicit actions:

- **Написать письмо:** use a `mailto:` action to open the visitor's configured mail application. Do not invent or expose a recipient address. A future recipient selector may use only verified, consented contact records and must enforce private access rules.
- **Позвонить:** use a `tel:` action only after a verified phone number has been deliberately configured or selected by the user. Do not publish or invent a family phone number. If no number is configured, show a clear setup state instead of an inert call button.

Implementation and security requirements:

1. Every external destination must be an ordinary, tested clickable link. Open external destinations safely in a new browsing context where appropriate, with `noopener noreferrer`; provide accessible names and indicate that the destination is external.
2. Do not embed third-party login pages or collect their passwords, one-time codes, cookies, tokens or session data in KOMAROVA_CORE.
3. Do not claim that opening WhatsApp Web or Telegram Web creates a connector, imports messages, or guarantees that calling is available. They are external service launch links only.
4. The Outlook link opens the inbox. The separate compose action opens the visitor's configured mail client; neither action means KOMAROVA_CORE has sent or received mail.
5. Google Earth is an external map destination. The account hub must support browser geolocation after an explicit user click and browser permission, manual place/address search, and manual coordinate entry (decimal degrees and DMS). A selected result must show latitude/longitude in DMS and open Google Earth at the selected coordinates. Хоругвино (56°04′11″N · 37°04′33″E) is only the default example, not a fixed destination. Place search and reverse geocoding use OpenStreetMap Nominatim; disclose that search text or selected coordinates are sent to that service and provide attribution. Do not request geolocation on page load. This does not constitute an internal KOMAROVA_CORE map, place record, or route service.
6. The hub itself may be publicly reachable because it contains generic service destinations, but it must not reveal account names, personal addresses, private chat IDs, contact lists, or authenticated session state.
7. The hub must be visually distinct from the authenticated private family application at `/app/`. The external quick links do not replace sign-in, private archive search, family records, or permission-controlled features.
8. Until `/account/` exists and passes link, accessibility and responsive-layout tests, the navigation entry remains a target route and must not be represented as a live page.

Acceptance tests:
- The Личный кабинет entry resolves to the implemented `/account/` route.
- WhatsApp, Telegram, Outlook and Google Earth links open the exact approved destinations.
- The mail action opens a configured mail client without inventing a recipient.
- The call action is enabled only for a verified configured number; otherwise a clear setup state is shown.
- No third-party credentials or private account identifiers are requested, embedded or logged.
- The page makes clear that external-service shortcuts are not live KOMAROVA_CORE integrations.
- The external hub and private `/app/` remain separate navigation and security surfaces.



## 17. Homepage family portraits and NASA Mars feature

The public homepage includes a dedicated family portrait gallery. It is a presentation of approved portrait derivatives linked to the canonical Person records, not a separate photo store and not a list of manually invented identities.

- Each family member controls their own selected profile portrait in the authenticated private application, subject to the project's permission model and age-appropriate guardian safeguards where applicable.
- A member may upload/select a replacement, preview the crop, choose the active portrait, and withdraw public display permission. The gallery must show only the exact derivative currently approved for public display.
- Changing a private profile image does not automatically publish it. Public display requires a separate explicit publication approval from the person or authorized guardian, recorded against the derivative/version.
- The homepage must never show private originals, upload paths, filenames containing personal data, private account identifiers or an unapproved photo. A missing or withdrawn portrait returns to a neutral empty state, never a fabricated portrait.
- Public portrait cards should link to a public person page only if that page and its metadata have separately been approved. A hidden or private person must not be discoverable through card source, HTML comments, image URLs or API responses.
- The present GitHub Pages gallery is a visual shell with neutral empty portrait frames. It is not connected to private profile editing, media upload, authorization or storage. Do not label the editing workflow as available until those backend capabilities are implemented and tested.

The homepage also contains a clearly visible Mars research feature linking to NASA's official Mars science portal at https://science.nasa.gov/mars/. This is an external resource, not a claim that KOMAROVA_CORE operates a Mars project or has an active NASA integration. Internet Archive remains a separate external publishing/discovery destination.

Acceptance tests:
1. Homepage shows the family portrait area and the NASA Mars link at desktop and mobile widths.
2. Empty portrait slots contain no invented people or photographs.
3. Only records with active public approval can populate a portrait card.
4. Revoking approval removes the public portrait without deleting the private original.
5. Each portrait is resolved through a permanent PERSON-ID and approved derivative ID, never through display name or filename.
6. The NASA link opens the official NASA Mars portal safely in a separate browsing context.

## 18. Release checkpoints, change history and rollback

The release and rollback procedure is defined in [docs/release-and-rollback-policy.md](release-and-rollback-policy.md). Every production change must have a recoverable checkpoint, a small commit on the single canonical `main` branch, passing checks on the exact commit and a recorded deployment result. Do not create an isolated feature branch for routine project work. A successful static-site build does not certify private application capabilities.


## 19. Единая система модулей и фактические границы runtime · 11.12.2026

KOMAROVA_CORE — одна система. Страницы ниже являются пользовательскими уровнями и рабочими модулями, а не отдельными серверами или независимыми продуктами. Их общая оболочка задаётся `_layouts/default.html`; каноническая карта модулей находится в `CORE/registries/site_module_registry.json`.

| Уровень | Модули и страницы | Что они делают сейчас | Общая связь и ограничение |
|---|---|---|---|
| Представление | Главная `/` | Входная открытка, единое меню, общая оболочка | Общий Jekyll layout; не является API |
| Семейные материалы | Альбом `/media/`, хронология `/events/` | Галерея, локальные медиа-инструменты, отдельные cloud adapters | Единый семейный контракт описан; OAuth, приватный Storage и сквозное восстановление не подтверждены |
| Мир и маршруты | `/travel/`, `/walk/`, `/walks-module/`, `/world-3d/`, `/museums/` | Глобус/города, классическая прогулка, офлайн-гид, 3D-карта, музеи и панорамы по запросу | Внутренние 11 частей гида связаны через `WalksSyncBus`; общий runtime идентифицирует каждый маршрут |
| Личные комнаты | `/music/`, `/health/`, `/movement/`, `/journalism/` и overlay книг на главной | Музыкальная библиотека, дневник показателей, движение, черновики и истории | Локальные данные/механизмы браузера; overlay книг не является отдельным сервером; общей синхронизации пока нет |
| Сетевое управление | `/cloud-network/`, `/server-control/`, `/status/`, `/ai-control/` | Диагностика Worker, каталог кандидатов, состояние CI, описание управления ИИ | Общие статусы и реестры; нет активного регионального control plane и межрегионального event store |
| Коммуникации | `/telegram/` и внешние ссылки | Семейная страница Telegram и переходы к внешним каналам | Наличие страницы или Worker bridge не доказывает авторизованный обмен сообщениями |

### Общий runtime

Добавлен `assets/js/core-module-runtime.js`, подключаемый общим layout. Он определяет текущий модуль по каноническому пути из общего реестра, публикует событие открытия модуля и предоставляет общий browser event API. События имеют `PROJECT_UID`, `module_id`, `event_id` и UTC timestamp. События `WalksSyncBus` могут отображаться в общей шине без копирования координат, профилей или пользовательских payload.

Это **единый runtime-контракт интерфейса**, а не постоянная серверная шина: события живут в текущем документе браузера, не синхронизируются между устройствами и не заменяют `AUDIT_LOG`. Для централизованного журнала по-прежнему нужен авторизованный API и постоянное хранилище.

### Сохранность журналов и ветка

- Git-коммиты и история изменений остаются в репозитории; `docs/AGENT_CHANGE_REGISTER.md` — append-only реестр записей о выполненных изменениях.
- GitHub Actions сохраняет логи отдельных запусков в истории workflow согласно настройкам хранения GitHub.
- PowerShell `tools/project-control.ps1` ведёт локальный `events.jsonl` отдельно для каждого Project ID в профиле Windows; он не отправляется автоматически в облако.
- `WalksSyncBus` хранит локальную историю браузерного гида в localStorage, ограниченную последними 500 событиями.
- Эти четыре источника не смешиваются и пока не образуют единый долговременный журнал.
- `main` — единственная каноническая и публикуемая ветка. Остальные ветки остаются архивными до индивидуальной проверки; отсутствие публикации не означает, что их история можно без проверки удалять.

### Следующий обязательный слой интеграции

1. Свести доменные сущности и операции всех модулей к одному API-контракту и постоянным ID.
2. Подключить общий авторизованный backend к реестрам людей, событий, мест и материалов.
3. Перенести системные `HEALTH_CHECK` и `AUDIT_LOG` в append-only серверное хранилище с UTC и источником подтверждения.
4. Подключить маршрутизатор и адаптеры хранения как сервисы одного ядра, а не отдельные страницы.
5. Только после этого заявлять синхронизацию между регионами и устройствами.

