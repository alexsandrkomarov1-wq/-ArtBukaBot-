# KOMAROVA_CORE Code Signing Policy

**Policy owner:** KOMAROVA_CORE project maintainer (alexsandrkomarov1-wq).
**Scope:** Windows, Android, Linux and macOS release artifacts.
**Status:** Published policy; controls are only active where explicitly marked verified below.
**Last reviewed:** 2026-12-20.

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

**Publication trigger:** the unified platform workflow builds on pushes to main and publishes the combined platform release only after every required platform build and the installer bundle succeed. A workflow_dispatch run still requires the explicit approve_release confirmation. A normal push is therefore a release trigger, not a SignPath approval or certificate event. Individual platform publication jobs that retain their own manual gate are separate from the unified release.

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

The owner has a local self-signed Windows certificate with subject `CN=KOMAROVA_CORE Local Code Signing`. It is not a public OV certificate and is not currently connected to GitHub Actions signing secrets. Its local presence does not make CI-built Windows installers signed or trusted on other computers.

The project UID (`KCORE-7F3A6B2E-2026-0001`), application ID, owner access code and password identify or authorize use of the application; they are not code-signing certificates and do not cryptographically sign executable files. Binary signatures are platform-specific and must be verified with the native platform tooling. A certificate or signature from one platform cannot be substituted for another platform's signing requirement.

## 5. Verification requirements

For every release, the maintainer must verify that the source commit belongs to main; applicable Actions jobs completed successfully on that commit; each expected artifact exists and is non-empty; product identity and version agree with release notes; SHA-256 values match; signing verification succeeds for any artifact described as signed; limitations are clearly labelled; and the release can be downloaded from the public download page.

A green workflow badge alone does not satisfy these requirements.

## 6. Certificate providers and costs

The project owner has submitted an application to SignPath Foundation. Its review outcome is pending. Submission is not acceptance, does not issue a certificate, and does not enable signing. No SignPath signing integration or certificate is currently configured in this repository. Windows builds therefore produce an unsigned installer unless separate Authenticode signing material is explicitly configured and verified.

The repository currently has no LICENSE file and does not declare the project open-source. This may affect eligibility for a foundation program that requires an OSI-approved open-source license. No license or rights change is made by this policy; any such change requires a separate decision by the rights holder. The project also has an individual maintainer and does not currently establish independent Author, Reviewer and Approver roles.

No paid certificate, recurring subscription or new registration may be purchased or accepted without the project owner's explicit approval. The project does not claim that it has been accepted by SignPath Foundation or any other certificate provider.

The attribution **Free code signing provided by SignPath.io, certificate by SignPath Foundation** may be displayed only after the provider has approved the project and has actually signed the relevant release.

## 7. Account security

- MFA must be enabled for the GitHub account and any account that can access signing credentials.
- Repository access must follow least privilege.
- Signing secrets must be restricted to trusted release workflows.
- A credential suspected of exposure must be revoked or rotated before another release.
- The current MFA state and GitHub Environment reviewer configuration have not been independently verified by this repository audit.

## 8. Change history

This policy is effective as a public statement of requirements. Controls marked not yet enforced remain outstanding and must not be represented as operational.
