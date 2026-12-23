# KOMAROVA_CORE recovery checkpoint before DeviceProfile adaptive runtime

Created: 2026-12-23
Protected source branch: main
Exact source HEAD before this checkpoint: 689ccbafd2ba010c3fcc938124ed42733c19da0e

## Recovery guarantee
The complete source state is preserved by the immutable Git commit above. This checkpoint is additive documentation and does not modify application data, signing keys, app IDs, media, model files, or installed user data.

## Protected assets and settings
- Existing device profile module: assets/js/device-profile.js
- Shared site layout: _layouts/default.html
- Existing performance architecture: docs/platform-performance-architecture.md
- Existing media galleries and player modules under assets/js/
- Existing Ira avatar assets, GLB files, rig and builders
- desktop/package.json setting verifyUpdateCodeSignature: false
- Android signing material, local IndexedDB data, and previous releases

## Existing state observed before adaptive runtime work
- assets/js/device-profile.js exists and performs a small capability-based tier estimate.
- The shared layout loads kc-mobile-experience.css but does not currently include device-profile.js.
- The existing profile uses economy/balanced/enhanced names, while the proposed UI contract uses lite/balanced/ultra; the implementation must preserve compatibility and expose stable aliases.
- Browser APIs for RAM, CPU, network and battery are optional and must be treated as hints, not authoritative hardware measurements.
- The Windows Desktop app packages a local static site in desktop/site; a shared browser module can run there when included in the site build.
- The existing 3D/avatar and media modules must remain optional and must not be automatically forced on.
- No changes are made to existing photos, avatar GLB models, rigs, keys, or local user data.

## Rollback
Restore main to the exact source commit above only through an explicitly reviewed recovery operation. Do not delete this checkpoint or prior recovery archives.
