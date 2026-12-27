# KOMAROVA_CORE synchronization protocol

## 1. Three separate synchronization planes

1. **Code plane:** GitHub branch `main` is the only canonical source for public code and non-sensitive documentation. GitHub Pages and Cloudflare Worker deployments must consume the same commit from `main`. Never create a parallel working branch for routine changes.
2. **Local runtime plane:** the user's Windows project directory, local databases, private originals and local configuration. Local state is not overwritten by GitHub.
3. **Archive plane:** cloud copies of owner-approved private materials. This is not Git synchronization and must use provider adapters, per-account authorization and read-back verification.

These planes must never be treated as one bidirectional folder mirror.

## 2. Folder identity

- Every managed folder receives a stable `folder_id` from `folder_identity_registry.json`.
- Its current path is only a locator and may change after a move.
- A `folder.identity.json` passport records project UID, folder ID, parent ID, schema version, creation time and optional content inventory.
- Moving or renaming a folder must preserve its ID.
- Before adding passports to the existing C: tree, run inventory-only discovery and map existing folders. Do not create, rename or move anything automatically.
- Hashes (SHA-256) detect content changes; they are not folder identity.

## 3. Mailbox-to-storage binding

A mailbox identity and a storage target are separate entities. Bind them only through an explicit record containing:
- mail_account_id;
- storage_target_id;
- destination_folder_id;
- export format and attachment policy;
- exact owner permission, notice and confirmation;
- scope and expiration.

Mailbox addresses, OAuth tokens, message subjects and bodies stay out of public GitHub. Google browser sign-in does not prove Gmail API access. Each Google account slot remains separate.

## 4. Cloud target binding

For every provider, first authorize the correct account, list its root, find the existing `KOMAROVA_CORE` folder, and record its provider-native folder ID and region. Create only if absent and only after owner approval. Do not assume a successful login means the project API can list or upload.

## 5. LOCAL and TEST server separation

- `KOMAROVA_CORE_LOCAL`: `server.py`, expected port 8080.
- `KOMAROVA_CORE_TEST`: `server.py.new`, expected port 8081.
- Each process must report its instance ID, entrypoint, port, database path and project UID through a health endpoint.
- Their databases remain separate. No implicit shared SQLite file, replication or cross-write.
- Launcher may reuse an HTTP-healthy process. If a port is occupied but unhealthy, report PID and stop; never kill unknown processes.

## 6. Safe code synchronization algorithm

1. Read-only inventory of local files, Git branch, commit and working-tree state.
2. Confirm active branch is `main`.
3. Fetch remote branch into a separate staging/worktree directory, never over the user's project root.
4. Exclude secrets, OAuth files, private databases, originals, backups and runtime state from Git operations.
5. Compare path, file size, timestamp and SHA-256. Produce a conflict report.
6. Back up every local file that would be changed.
7. Apply only reviewed code/documentation changes; preserve unrelated local files.
8. Run syntax checks and tests, then verify both local endpoints.
9. Record source and destination commits, hashes, tests and rollback path in CHANGE_LEDGER.

No automatic `reset`, forced checkout, destructive pull, mirror deletion or overwrite is permitted.

## 7. Completion states

Use explicit states: DOCUMENTED, COMMITTED, SYNCED_LOCAL, RUNNING, VERIFIED. A GitHub green build proves only the tested repository workflow; it does not prove local synchronization, cloud uploads, mailbox access or both local servers running.
