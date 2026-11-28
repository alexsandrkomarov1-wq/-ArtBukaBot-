# Contributing to KOMAROVA_CORE

Thank you for helping build privacy-first, portable family-preservation software.

## Start here

- Read [the project brief](docs/project-brief-and-support-case.md).
- Read [the requirements register](docs/requirements-register.md).
- Read [the portable platform and community roadmap](docs/portable-platform-and-community-roadmap.md).
- Check open issues before starting work.

## High-value contribution areas

- Windows/Linux portable launcher and dependency bootstrap.
- Android app lifecycle, offline operation and responsive browser support.
- Local/online synchronization, conflict resolution and recovery.
- SQLite/SQLCipher integrity, migrations and backup/restore.
- Lightweight offline assistant and accessible speech interfaces.
- Security review, privacy engineering and dependency/license review.
- Documentation, accessibility, browser/device testing and translation.
- Donated infrastructure with transparent cost, location, limits and exit terms.

## Development rules

1. Work on a focused issue or discuss a substantial proposal first.
2. The active development branch is `core-backend-foundation`; do not target `main` for backend work unless the maintainer explicitly changes this policy.
3. Never commit family data, personal identifiers beyond approved synthetic fixtures, absolute machine paths, credentials, OAuth tokens or private logs.
4. Use synthetic, public-domain or explicitly consented test data.
5. Preserve immutable originals, stable IDs, audit history and provider independence.
6. Add tests and document how to reproduce them.
7. Label features honestly as Planned, Designed, Implemented, Verified or Operational.
8. Include backup and rollback considerations for migrations, deployment and dependency changes.
9. Do not introduce paid services or recurring costs without explicit maintainer approval.
10. Do not perform destructive actions on production data.

## Pull request checklist

- [ ] The change addresses a linked issue or explains its purpose.
- [ ] No secrets or private family material are included.
- [ ] Tests pass, or known test limitations are documented.
- [ ] Compatibility and resource impact are described.
- [ ] Data migration, backup and rollback are addressed where relevant.
- [ ] Documentation and registry/change-ledger updates are included.
- [ ] Claims about deployment or operational status are supported by evidence.

## Infrastructure offers

Please include provider/service, physical region, CPU/RAM/storage, bandwidth, backup policy, GPU availability, duration, all fees (including renewal/setup), data-processing terms and an export/termination path. The project cannot accept hidden recurring charges or place private family data on an unreviewed host.

## Privacy and security

Do not report vulnerabilities in public issues if they expose exploitable details or private data. Contact the maintainer privately through the repository owner's published GitHub contact channel. Never attach real family files, credentials or database dumps to an issue or pull request.
