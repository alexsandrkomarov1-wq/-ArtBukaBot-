# KOMAROVA_CORE Code Signing Policy

**Policy owner:** KOMAROVA_CORE project maintainer (alexsandrkomarov1-wq).
**Scope:** Windows, Android, Linux and macOS release artifacts.
**Status:** Published policy; controls are only active where explicitly marked verified below.
**Last reviewed:** 2026-12-19.

## 1. Purpose

This policy explains how release artifacts are built, checked, signed, approved and published. A public GitHub repository or a successful CI build is not evidence that an executable is digitally signed.

## 2. Source and build origin

- The canonical source branch is main.
- Release workflows must check out the exact commit identified in the release notes.
- Build output must be traceable to the source commit and GitHub Actions run.
- Release artifacts must be checked for expected product identity, version, platform and SHA-256 digest.
- Private signing keys, passwords and certificates must never be committed to the repository or included in public artifacts.
- Signing secrets, when configured, are read only from GitHub Actions secrets.

## 3. Approval and responsibility

The project maintainer is responsible for reviewing the source commit and relevant workflow changes, checking build and signing evidence, approving publication, disclosing limitations, and retaining the source commit, workflow run, checksums and release URL.

**Manual release gate:** the unified platform workflow now builds on pushes to main but will publish only when the maintainer manually starts the workflow from main and checks the explicit approve_release confirmation. The separate signed-Windows workflow uses the same explicit confirmation and no longer publishes merely because a v* tag is pushed. This is a code-level approval gate; it becomes verified only after the updated workflows pass and a test confirms that a normal push skips all publishing jobs while a manually approved run proceeds.

The project currently has an individual maintainer. Independent Author, Reviewer and Approver separation is not established. The owner performs the final release decision; this is not represented as an independent multi-person review process. This limitation may affect eligibility for third-party signing programs that require separate roles.

## 4. Platform signing status

The following status reflects the latest published platform package set reviewed on 2026-12-19:

| Platform | Artifact | Signing status |
|---|---|---|
| Android | APK | The build workflow verifies the release signing certificate against the previously accepted certificate fingerprint. |
| Windows | x64 NSIS installer | Unsigned in the latest unified release unless Authenticode secrets are configured and verification succeeds. |
| Linux | x86_64 AppImage | Unsigned. |
| macOS | arm64 DMG | Unsigned and not notarized. |

A latest.yml file and Windows blockmap are update metadata, not a digital signature. The Windows in-app updater requires a valid trusted publisher signature; unsigned packages must not be described as supported signed updates.

## 5. Verification requirements

For every release, the maintainer must verify that the source commit belongs to main; applicable Actions jobs completed successfully on that commit; each expected artifact exists and is non-empty; product identity and version agree with release notes; SHA-256 values match; signing verification succeeds for any artifact described as signed; limitations are clearly labelled; and the release can be downloaded from the public download page.

A green workflow badge alone does not satisfy these requirements.

## 6. Certificate providers and costs

No paid certificate, recurring subscription or new registration may be purchased or accepted without the project owner's explicit approval. The project does not claim that it has been accepted by SignPath Foundation or any other certificate provider.

If SignPath Foundation signing is approved and becomes active, the required attribution will be displayed exactly as specified by the provider: **Free code signing provided by SignPath.io, certificate by SignPath Foundation**. This attribution must not be displayed before the service actually signs the relevant release.

## 7. Account security

- MFA must be enabled for the GitHub account and any account that can access signing credentials.
- Repository access must follow least privilege.
- Signing secrets must be restricted to trusted release workflows.
- A credential suspected of exposure must be revoked or rotated before another release.
- The current MFA state and GitHub Environment reviewer configuration have not been independently verified by this repository audit.

## 8. Change history

This policy is effective as a public statement of requirements. Controls marked not yet enforced remain outstanding and must not be represented as operational.
