# KOMAROVA_CORE — cloud and archive storage configuration

**Status:** provider reference specification, reconciled 9 December 2026  
**Date:** 23 November 2026 (requirements baseline)  
**Target branch:** `main`  
**Implementation status:** private local storage and an additional mounted-volume replica adapter are implemented in source; no public backend host or live replication run is yet confirmed.

> Current priority: private Cloudflare R2 as the intended primary object store, with Google Drive not selected for production by the latest owner decision (PR #135). Existing Drive files must not be deleted or moved. The selected R2 bucket name is `komarova-core-family-archive`, but its existence and account binding are not verified. Do not treat this document or the Python adapter as proof of a connected cloud. Do not remove Google Drive, import files automatically, or enable paid services without owner approval.

## 1. Purpose

This document records the storage configuration for KOMAROVA_CORE. It extends the existing family archive model and does not replace the authoritative registry, existing PERSON-ID values, or the local DELL archive structure.

The archive must remain usable if any one cloud account, vendor, subscription, or connector is disconnected.

## 2. Non-negotiable storage rules

1. The family archive is owned by the family, not by Microsoft, Google, Yandex, GitHub, or a hosting vendor.
2. Original files remain on the device and in the source location of their owner. KOMAROVA_CORE stores a separate copy only after an explicit import/share action.
3. A cloud provider is a storage location, not the authoritative registry. The authoritative metadata, permanent IDs, relationships, permissions, and audit trail belong to KOMAROVA_CORE.
4. External storage connectors are optional, independently pausable, replaceable, and removable. Disconnecting one provider must not delete archive records or copies held by another provider.
5. No provider may be the only location of a family original or the only route to recover the archive.
6. Original bytes are immutable. A preview, conversion, restoration, or AI-edited file is a separate derivative with its own ID and provenance.
7. Never commit OAuth client secrets, refresh tokens, passwords, real family files, manifests containing personal paths, or provider credentials to Git.
8. No silent move or deletion of a source file. Import means copy. Source deletion, if ever offered, requires a separate explicit confirmation after integrity verification.
9. All provider transfers are private by default and use authenticated, least-privilege access.
10. A connector is not marked connected until an actual OAuth round trip, file write, file read-back, checksum comparison, disconnect, and reconnect test have passed.

## 3. Configured provider set

The provider set is:

| Provider key | Service | Role | Initial status |
|---|---|---|---|
| `microsoft_onedrive` | Microsoft OneDrive | Optional external copy of family archive objects | Designed; not connected |
| `google_drive` | Google Drive | Existing additional family storage; preserve existing files and connection | Existing connector path; live sync status must be verified |
| `yandex_disk` | Yandex Disk | Optional external copy of family archive objects | Designed; not connected |
| `cloudflare_r2` | Cloudflare R2 (S3 API) | Selected primary private object store; not the authoritative metadata registry | Selected but not deployed; R2 disabled in the account, bucket absent, uploads prohibited |
| `local_private` | Private local/server storage | Primary private originals on a persistent server disk or mounted volume | Implemented in archive intake; live host not yet verified |
| `local-volume` | Second local or virtual mounted volume | Optional verified replica of the same immutable originals | Adapter and durable queue implemented; runtime not yet verified |
| `supabase_storage` | Supabase Storage + PostgreSQL metadata | Candidate private media target for the current web archive | Client and SQL schema prepared; project credentials, RLS, upload/read-back and restore tests still pending |

Microsoft Outlook/Hotmail, Gmail, and Yandex Mail are mail services, not file-storage destinations. Mail integration is a separate connector with separate consent and scopes. This reference configuration describes OneDrive, Google Drive, and Yandex Disk adapters; Google Drive is not selected for production by the latest owner decision.

## 4. Logical storage layout

The local DELL project structure already established by the user remains the local workspace and must not be replaced:

```text
KOMAROVA_CORE/
  storage/
    local/
    family_archive/
    external_connectors/
      microsoft_onedrive/
      google_drive/
      yandex_disk/
    backup/
    recovery/
    incoming/
    quarantine/
    verified/
    import_logs/
  core/
    data_registry/
    identity/
    permissions/
    synchronization/
  protocols/
    storage_api/
    synchronization/
```

These directories are a local organizational structure. Their presence does not mean cloud accounts are authenticated or synchronized.

In each provider account, create a private application folder named `KOMAROVA_CORE`. Within it, objects use opaque generated keys, not names, email addresses, PERSON-IDs, or original filesystem paths. The database maps each Blob ID to one or more provider object references.

## 5. Registry and object model

The existing `StoredBlob` remains the logical record for immutable bytes:
- permanent `blob_id`;
- SHA-256 and exact byte size;
- detected MIME type and original filename;
- one or more provider object references;
- availability and integrity state;
- creation and last verification timestamps.

A provider location is a replica/location record, not a new archive identity. Replicating an object to three providers must not create three ArchiveItem records or three PHOTO-IDs.

Each provider object record must include:
- stable internal location ID;
- provider key;
- provider account/connection ID (never the user's password or raw email);
- opaque remote object ID/path;
- object size and checksum when provider supports it;
- state: `pending`, `available`, `paused`, `missing`, `integrity_error`, or `revoked`;
- last successful write/read verification;
- audit reference.

## 6. Account authorization

Each person authorizes their own provider account through the provider's official OAuth consent screen. The application must not ask for or store the user's provider password.

- Microsoft: Microsoft identity platform OAuth 2.0 / Microsoft Graph OneDrive APIs.
- Google: Google OAuth 2.0 / Google Drive API.
- Yandex: Yandex OAuth / Yandex Disk REST API.

Use least-privilege scopes and request only the access required for the selected archive folder and operations. Use authorization-code flow with state validation and PKCE where supported. Refresh tokens, where issued, must be encrypted at rest and kept only in the server-side secret store/database encryption layer. Access tokens must never be exposed to browser JavaScript, GitHub Pages, logs, or repository files.

OAuth application registration, redirect URI configuration, provider verification requirements, and secret provisioning are deployment prerequisites. They are not inferred from the user's email address and cannot be completed by writing a repository file alone.

## 6A. Cloudflare R2 adapter configuration

The backend storage adapter now accepts `CORE_STORAGE_BACKEND=cloudflare-r2` and uses the existing boto3 S3 client. This is an explicit configuration mode for Cloudflare R2, not proof that an account, bucket, or credentials have been connected.

Required server-side environment variables:

- `CORE_STORAGE_BACKEND=cloudflare-r2`
- `CORE_S3_ENDPOINT_URL=https://<ACCOUNT_ID>.r2.cloudflarestorage.com`
- `CORE_S3_REGION=auto`
- `CORE_S3_BUCKET=<private bucket name>`
- `CORE_S3_ACCESS_KEY_ID=<R2 access key ID>`
- `CORE_S3_SECRET_ACCESS_KEY=<R2 secret access key>`

Create an R2 token with Object Read & Write permissions restricted to the single private archive bucket. Store both credential values only in the private backend secret environment. Never paste them into chat, commit them to Git, or expose them to browser JavaScript. Use a private bucket and do not enable public access for family originals.

The adapter validates the HTTPS R2 endpoint suffix and the required `auto` region. Automated tests use a fake S3 client and dummy test credentials; they do not contact Cloudflare or prove live authorization.

R2's published Standard free tier includes 10 GB-month storage, 1 million Class A requests, and 10 million Class B requests per month. Usage above those allowances is billable; the account may require a payment method. Set usage alerts and review the billable-usage dashboard before enabling production writes. No subscription, payment method, bucket, or API token is activated by this code change.

Official references: Cloudflare R2 S3 API and pricing documentation.

## 7. Connector lifecycle and user controls

Every provider connection has independent controls:
- Connect account;
- show provider/account label and granted permissions;
- test connection;
- select or create the private `KOMAROVA_CORE` folder;
- pause/resume replication;
- run integrity check;
- disconnect and revoke authorization;
- inspect transfer and error history.

Pausing a provider stops new transfers to that provider but does not disable the family archive, local import, registry, or other providers.

Disconnecting a provider marks its locations as unavailable/revoked. It must not silently delete remote files or delete registry metadata. Remote deletion is a separate, explicit operation with confirmation and audit.

## 8. Import and replication workflow

1. User selects files/folders they are authorized to access.
2. KOMAROVA_CORE copies selected files into its private intake area; it does not move or delete source files.
3. The server validates content, streams SHA-256, records source metadata, and quarantines unsafe or unsupported items.
4. User confirms the import and any PERSON-ID/event links.
5. The authoritative registry creates or reuses the correct ArchiveItem and StoredBlob identity.
6. The primary private archive copy is written and read back; its checksum must match.
7. Enabled provider connectors replicate the same immutable bytes using the same Blob ID and checksum.
8. Each provider replica is independently verified and reported. A failed provider transfer remains retryable and does not roll back a verified copy elsewhere.
9. The UI shows per-provider state. It must never display a generic “saved to cloud” success if only one step succeeded.

Exact duplicates are detected by SHA-256. A duplicate does not silently create a second logical archive object. Similarity-based duplicate suggestions require human review.

## 9. Backup and recovery

The system must support a portable export containing:
- database snapshot and schema/version information;
- ArchiveItem and StoredBlob metadata;
- PERSON-ID and entity relationships;
- provider location references without live credentials;
- original binary objects;
- manifest with SHA-256, byte size, MIME type, and stable IDs;
- audit and import history according to retention policy.

Restore must be possible without the original provider account. The recovery process must be able to import the portable package into a different compatible storage provider or local storage. A restore is complete only after object checksums and registry relationships are verified.

## 10. Security and privacy

- Provider folders are private; no public/share links by default.
- No personal email addresses, source absolute paths, GPS metadata, or family filenames in public repository artifacts or logs.
- OAuth callback endpoints require state/nonce validation, exact redirect URI allowlists, CSRF protection, and secure cookie/session handling.
- Tokens are encrypted at rest, redacted from logs, and revocable.
- Every upload, download, replication, pause, reconnect, revoke, export, and deletion is audited.
- Provider rate limits, quota errors, revoked consent, expired tokens, and partial uploads are explicit states with safe retry behavior.

## 11. Delivery gates

| Gate | Acceptance evidence | Status |
|---|---|---|
| Storage rules and provider set | This approved design and provider registry | Designed |
| Provider app registrations | Client IDs, exact redirect URIs, documented scopes; secrets stored outside Git | Not configured |
| OAuth authorization | Real consent and token refresh tests for each provider | Not implemented |
| Provider adapters | Upload, list, download/read-back, checksum, pause, revoke, retry tests | Not implemented |
| Archive integration | Existing StoredBlob and ArchiveItem records use provider locations without changing IDs | Not implemented |
| Backup and restore | Portable export restored without the original provider account | Not verified |
| Operational release | Private deployment, encrypted secrets, monitoring, backup schedule, restore drill | Not operational |

A GitHub Actions success for the static Pages workflow is not evidence of cloud storage. Run `45120930170` is a GitHub Pages build/deployment run; it does not provision OneDrive, Google Drive, Yandex Disk, or a backend storage service. Storage implementation belongs in the backend and its deployment configuration, not in the Pages artifact.

## 12. Next implementation sequence

1. Keep the existing `StoredBlob` identity and local primary adapter. The `local-volume` replica adapter is now implemented and must be exercised on a real second mounted volume.
2. Add provider connection records and encrypted token handling without committing secrets.
3. Preserve the existing Google Drive connection and files. Any additional external provider must be separately authorized and tested.
4. Add the account connection UI and per-provider pause/status controls.
5. Implement portable export and restore across providers.
6. Only then mark any provider as verified or operational.

No real family data is to be used in public development tests.

## 12. Supabase integration boundary

Supabase is being prepared as the private media-storage target for the web archive. The first integration is deliberately isolated from the existing Neon identity/database configuration.

- Browser configuration may contain only the project URL and public anon/publishable key. The service_role key must never be placed in GitHub Pages, JavaScript, HTML, or a browser field.
- The media bucket komarova_core_private must remain private. Row Level Security is required for both public.archive_items and storage.objects.
- The initial client policy is owner-scoped: an authenticated user can list and upload only objects under their own Supabase Auth user ID. Family-wide shared access requires a separately reviewed membership/role model.
- The first web release stores original files and metadata references only. It does not claim ClamAV scanning, AI enhancement, shared family permissions, full archive export, or verified off-site backup.
- Do not migrate the authoritative people/events/places registry or disable Neon Auth merely because a Supabase project exists. A database/auth migration requires a separately tested identity mapping, complete export, checksum comparison, restore test, and explicit approval.
- Supabase is considered connected only after project health, Auth login, private bucket verification, upload, authenticated read-back, SHA-256 comparison, and backup/restore checks pass.

## 13. Mainland China pilot — Beijing

**Decision date:** 2 December 2026  
**Primary user location:** Beijing, Chinese mainland  
**Pilot candidate:** Tencent Cloud Object Storage (COS), region `ap-beijing`  
**Status:** selected for technical evaluation only; no account, bucket, payment, domain, or credentials are provisioned.

The Beijing location is a firm project requirement. The archive must be tested from an actual mainland China network before production approval.

Tencent COS is the first pilot candidate because its official documentation lists Beijing as region `ap-beijing` and documents compatibility with AWS S3 APIs. The existing backend already uses boto3 and a provider-neutral S3 client, so the pilot should require configuration and compatibility tests rather than a rewrite. COS does not guarantee complete S3 compatibility; multipart upload, object metadata, content type, read-back, delete, and presigned URL behavior must be tested against a real bucket.

Pilot configuration, held only in the backend secret environment:

- `CORE_STORAGE_BACKEND=s3-compatible`
- `CORE_S3_ENDPOINT_URL=https://cos.ap-beijing.myqcloud.com`
- `CORE_S3_REGION=ap-beijing`
- `CORE_S3_BUCKET=<private bucket name including the Tencent APPID suffix>`
- `CORE_S3_ACCESS_KEY_ID=<Tencent SecretId>`
- `CORE_S3_SECRET_ACCESS_KEY=<Tencent SecretKey>`

The bucket must be private. Permanent Tencent keys must never be placed in the APK, browser code, GitHub repository, or chat. The backend will retain credentials and issue only short-lived, narrowly scoped access where direct client transfer is later required.

A custom domain/CDN is not part of the first pilot. Mainland content delivery through a custom domain/CDN requires ICP filing. Begin with authenticated API access and test the COS default endpoint from Beijing. If browser inline preview or CDN is needed, design and complete the domain/ICP step before enabling it.

Alibaba Cloud OSS remains a documented alternative, not the first pilot. Its current documentation says new OSS users operating on mainland-region buckets must use a custom CNAME domain for data API operations; the mapped domain must have ICP filing. Alibaba Cloud's international account cannot submit ICP filing, and the China-site filing flow requires a China-site account and identity verification. This adds prerequisites before a useful upload test.

### Beijing pilot acceptance checklist

1. Confirm the account owner can register, complete identity verification, activate COS, and create a private Beijing bucket without committing to a paid plan unexpectedly.
2. Confirm the exact pricing, free allowances if any, payment method requirements, retention, and egress charges before uploading family data.
3. Configure backend-only credentials and run a synthetic health check: write, read back, compare exact byte size and SHA-256, then delete.
4. From a mainland China network, test upload, list, authenticated download, image preview behavior, and repeatability after token refresh.
5. Upload one explicitly approved test copy of Ira's Georgia photo only after the synthetic test succeeds. Preserve the source and do not make the bucket public.
6. Download the object from a second family location, compare SHA-256, and perform a restore/export test.
7. Test access from the other family members' actual networks. Do not assume a successful Beijing test proves availability in every country.
8. Keep the storage provider status `PILOT` until every test is evidenced. Never display "family archive connected" before then.

No cross-border replica is enabled by default. Any additional location or transfer of personal data must be reviewed separately for family consent, data minimization, and applicable China data-protection requirements.


## 14. Local and virtual volume configuration

Primary storage uses `CORE_STORAGE_BACKEND=local-private` and `CORE_MEDIA_ROOT` set to a persistent private directory. The directory may reside on an internal disk, an external disk, or a virtual disk mounted into the backend host. Do not point it to the repository, a public web root, or an ephemeral container filesystem.

Optional second-copy settings:

- `CORE_VOLUME_SYNC_ENABLED=true`
- `CORE_VOLUME_ROOT=<existing mounted directory on a second volume>`

Run the durable worker separately with `python -m backend.app.cloud_replication`. It reads the primary object, writes an immutable copy to the second volume, reads that copy back, and compares exact size and SHA-256 before marking the replica available. If the second volume is missing or inaccessible, the copy is not marked successful. The server process must have the same mounted path and database configuration. This adapter does not expose a drive directly to the internet; a continuously running FastAPI host, HTTPS, authentication, and persistent database are still required for a real remote-accessible private cloud.
