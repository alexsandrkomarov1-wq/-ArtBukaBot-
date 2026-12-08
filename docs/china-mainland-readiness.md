# China mainland readiness for Ira Komarova

## Product identity
- User-facing application name: **Ира Комарова · KOMAROVA_CORE**.
- PWA shortcut name: **Ира Комарова**.
- Windows installer and Start Menu/Desktop shortcut use the same name.
- Launcher artwork uses the initials **ИК** and the existing navy/teal/gold family identity.

## Mainland China constraints
- The current family-cloud prototype still uses Google Identity for sign-in and has not been tested on Ira's mainland-China network. Do not treat the archive as accessible to her; implement a non-Google family login and test it on her actual device before enabling uploads.
- Do not require Google Play, Google Maps, Google Fonts, YouTube, or other Google-hosted dependencies for core site browsing.
- GitHub and GitHub Pages connectivity can vary by ISP, route, and time. The current public site is not guaranteed reachable from every mainland network.
- PWA installation is browser/OS-specific. Android vendor browsers differ; HarmonyOS NEXT is not Android and must not be promised a native Android/PWA install path. iOS installation instructions use Safari.
- The current web UI is still predominantly Russian. The `/zh-cn/` page and install guide provide Simplified Chinese guidance only; this is not a full application translation.
- The current Windows Electron build is x64 and local-only. It does not provide cloud sync.

## Data protection and hosting boundary
- Do not change Supabase region, production storage, database schema, RLS, OAuth secrets, domains, DNS, ICP filing, or paid infrastructure as part of this adaptation.
- Do not upload family photos, videos, documents, contacts, or precise location from mainland China until the actual data hosting region, network reachability, controller/processor roles, notice/consent, and applicable cross-border transfer obligations have been reviewed.
- A China-local hosting deployment may require a compliant provider, ICP filing/approval where applicable, security review, and a separate architecture. It is not created by this code change.
- Keep original files immutable; do not mirror or copy private family files to a new region automatically.

## Engineering follow-up before relying on the app in China
1. Test the exact Pages URL and all API/storage endpoints on Ira's actual mobile carrier and home Wi-Fi.
2. Confirm Supabase project region and whether the endpoint is reachable and appropriate for the intended personal-data processing.
3. Complete a privacy/data-transfer assessment and obtain required informed, separate consent before cross-border transfer.
4. Implement full Simplified Chinese localization with a user-controlled locale setting; do not translate only the install page and call the app localized.
5. Select and validate a mainland map provider and coordinate system (e.g. GCJ-02/BD-09 handling) before displaying current China locations.
6. Provide a distribution path that does not depend on downloading the Windows installer from GitHub after arrival.
7. Test PWA shortcut creation on the exact Android/HarmonyOS/iOS devices Ira will use.

## Current release boundary
This change updates branding, adds a Simplified Chinese mainland guide, removes Google Chrome as a mandatory install instruction, and documents limitations. It does **not** make GitHub Pages, Supabase, maps, cloud archive, or the whole UI China-ready.
