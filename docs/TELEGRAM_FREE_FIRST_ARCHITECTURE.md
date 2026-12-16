# Telegram control center: free-first architecture
**Status:** design draft; no paid services are required or enabled.
**Working branch:** feat/desktop-telegram-secure-setup
**Target:** core-backend-foundation
## Non-negotiable cost rule
- The application must remain usable at 0 ₽ for its core local workflows.
- Do not require a paid secret vault, paid hosting, paid database, paid Telegram gateway, paid AI API, or subscription to connect and operate existing Telegram bots.
- Never silently enable a paid tier, trial, billing method, or metered fallback. If a free quota is exhausted, pause that feature and explain why; never incur charges.
- Keep existing paid vault/provider experiments as disabled drafts only. Preserve their configuration examples and documentation; do not delete them during merge or deployment. They must not be in the runtime dependency path.
## Free baseline
- Telegram Bot API is used directly over HTTPS. Telegram does not charge for ordinary Bot API calls, subject to Telegram limits and permissions.
- Bot tokens are entered in the local desktop app and stored only with the operating system protected storage exposed by Electron safeStorage. Do not store tokens in source control, logs, browser storage, plain JSON, or chat messages.
- If safeStorage is unavailable on a platform, do not persist a token there. Offer session-only use or explain that secure storage is unavailable; never silently fall back to plaintext.
- Existing bots remain independent specialist agents. Maintain a local registry with a user-defined label, purpose, bot username/ID, capabilities, status, and allowed destinations.
- Use the existing desktop application and AI router. Do not create a second desktop app, parallel bot framework, or a new paid backend.
- Local command queue and audit log can use local files/SQLite. Keep private user data out of the public GitHub repository.
- AI provider is optional. Do not assume a ChatGPT subscription includes API access. A provider with a free quota may be configured only if it has no billing fallback; otherwise leave AI analysis disabled and allow deterministic/local routing.
## Telegram account and channel boundaries
- Bot tokens authorize only the corresponding bot, not the owner's personal Telegram account.
- A bot can receive messages sent to it and channel/group updates available under Telegram Bot API rules. A bot must be added to a channel and granted the minimum required rights. It cannot arbitrarily read all historical channel messages.
- Personal-account access is a separate MTProto integration and must not be simulated with a bot token. Do not request phone login codes, session strings, or 2FA passwords in chat. Defer personal-account automation until a separately reviewed local-only secure design exists.
- Do not replace or delete an existing webhook or start getUpdates polling while a webhook or another polling process is active. First detect the current update owner and integrate with it or stop safely.
## Command flow and safety
1. Authenticate the sender using an explicit owner allowlist; deny unknown senders by default.
2. Normalize each incoming update and route it to the selected existing specialist bot/handler.
3. Produce an AI-assisted result only through an explicitly configured provider; label uncertain or unavailable analysis.
4. Save proposed posts, replies, reports, and moderation actions as drafts.
5. Require explicit owner confirmation before publishing, deleting messages, banning users, changing channel permissions, or modifying bot/webhook settings.
6. Record action, target, time, result, and confirmation in a local audit log. Never log tokens or message contents unnecessarily.
## Required implementation phases
- Phase A: encrypted local bot registry and safe token validation (partially implemented in PR #127).
- Phase B: map existing bots to roles; add owner allowlist and capability checks.
- Phase C: safely receive updates by reusing the already active webhook/polling owner; add deduplication and a local queue.
- Phase D: route commands through the existing AI router and return responses to the originating chat.
- Phase E: channel reports, draft replies, spam review queue, and confirmation-gated moderation.
- Phase F: separate design review for personal Telegram account access; no credentials or login codes in chat.
## Acceptance criteria
- A clean install can open and use local archive features without creating an account or entering payment details.
- Existing Telegram bot connection and test messaging work without paid services.
- No paid service is required for token storage, local queue, audit log, or draft preparation.
- No webhook/polling conflict is introduced; existing bot behavior remains unchanged until migration is explicitly approved.
- Unknown senders are denied; destructive actions cannot execute without explicit confirmation.
- Tokens never appear in UI after save, logs, Git history, screenshots, or assistant responses.
- If a provider/free quota is unavailable, the system degrades safely without charges.
## Deployment and merge preservation
- This document and all paid-provider/vault experiments are drafts until reviewed.
- A future merge into main must preserve this document, the draft-only provider configurations, and their disabled state. Do not remove them as "unused" during cleanup.
- Deployment must not publish secrets, local databases, channel content, or personal Telegram session data.
- No merge or deployment is authorized by this document.
