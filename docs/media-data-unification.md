# KOMAROVA_CORE media data consolidation

## Goal

Present local folders, the existing Supabase archive, and the private API archive through one media catalog contract without destructively merging source storage.

## Canonical media record

- `material_id`: stable KOMAROVA_CORE identifier.
- `family_id`: shared family ownership boundary. Do not infer this from a user ID.
- `uploaded_by`: authenticated member who contributed the item.
- `source_system`: `supabase`, `private_api`, `windows_local`, `android_local`, or `linux_local`.
- `source_project_id`: non-secret project identifier; never store access tokens or service-role keys.
- `source_object_id` and `source_path`: exact source locator.
- `original_filename`, `mime_type`, `size_bytes`, `captured_at`.
- `checksum_algorithm` and `checksum`: populated only when verified by a trusted server-side process.
- `record_status`: `discovered`, `verified`, `quarantined`, `conflict`, or `migrated`.
- `derivative_of`: parent MATERIAL-ID for edited or AI-generated copies.
- `created_at`, `updated_at`.

## Source inventory

1. Existing KOMAROVA_CORE Supabase project: `bcotusztvddzbnwefnrq` (publishable project reference only; live permissions and family-wide access still require verification).
2. Supabase project 2: not yet identified in the checked repository.
3. Supabase project 3: not yet identified in the checked repository.
4. Windows, Android, and Linux local folders: discovered by explicit user-selected folder access; no silent whole-disk scans.
5. FastAPI private archive: separate source until deployment, storage root, and authentication are verified.

## Safe consolidation sequence

1. Read-only inventory of each source and its schema.
2. Verify family membership, access policies, object counts, byte totals, and checksums without downloading full objects to clients.
3. Build a conflict report for duplicate MATERIAL-IDs, filename collisions, missing metadata, and ownership mismatches.
4. Back up database metadata and object storage; test restore.
5. Obtain explicit approval for a migration plan.
6. Copy, never move, original objects to the selected canonical store; verify server-side checksums.
7. Mark migrated records and retain source IDs/paths for traceability. Do not delete source objects as part of the migration.

## Non-goals of this change

This change does not connect to or migrate any live Supabase project, alter RLS policies, change family permissions, move files, delete duplicates, or enable paid services. The repository currently confirms only one Supabase project reference. The other two projects must be identified before any real data consolidation.
