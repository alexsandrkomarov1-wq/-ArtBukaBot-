# Provider and mailbox authorization runbook

## Security
Account addresses, OAuth client secrets, refresh tokens, mailbox content and private folder IDs stay outside public GitHub. Never paste passwords, MFA codes or tokens into ChatGPT.

## Per-account authorization
1. Owner authorizes each account separately using the provider's official OAuth flow.
2. Confirm account identity locally; request only scopes needed for the explicitly approved operation.
3. Store credentials in OS credential storage or a private backend secret manager, never in the repository.
4. Use the provider API to identify the account and list only folder metadata needed to locate KOMAROVA_CORE.
5. Record the provider-native folder ID in private runtime configuration. Create the folder only if absent and after owner approval.
6. Test with a synthetic file: upload, read back, compare SHA-256, then remove only that synthetic test object.
7. Mark LIVE_VERIFIED only after identity, list, upload, read-back and cleanup tests pass.

## Providers
- Microsoft OneDrive: Microsoft Graph OAuth and least-privilege delegated scopes.
- Google Drive: temporary pending owner decision; TinyFish/Google browser sign-in is not proof of Drive API access.
- Yandex Disk: OAuth and REST API test.
- Dropbox: ChatGPT connector authentication is not KOMAROVA_CORE OAuth; use Dropbox OAuth/PKCE.
- MEGA: official developer authorization/API; browser login alone is insufficient.
- pCloud: official OAuth; use regional endpoint returned by OAuth.
- TeraBox: official Open Platform application registration/approval and OAuth credentials.

## Mailboxes
Gmail slots, Microsoft mail, Yandex Mail, Mail.ru and iCloud Mail remain separate identities. Do not merge inboxes. Reading/export requires explicit owner approval for mailbox, folders, date range, metadata/body/attachment scope and retention destination. Bind mailbox ID to storage target ID and destination folder ID. Default access is DENY.

## Status values
UNCONFIGURED, AUTH_PENDING, IDENTITY_VERIFIED, API_READ_TESTED, SYNTHETIC_WRITE_TESTED, LIVE_VERIFIED, REVOKED, ERROR.
A browser login alone is never LIVE_VERIFIED.
