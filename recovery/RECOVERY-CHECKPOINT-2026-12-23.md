# KOMAROVA_CORE recovery checkpoint before updater, Pages verification and Ira motion repair

Created: 2026-12-23
Protected source branch: main
Source HEAD before this checkpoint: cb7b9816641b2cc8688f0db83b584d4a9903dddc
Release currently used as the prior installer baseline: platform-run1632
Release source: 96980c23561a3a6680150519107c3771e4f1b522
Release workflow: 50909179166
Release version: Android/Desktop 1.2.12

## Existing recovery material
- Prior immutable release includes KOMAROVA_CORE-Recovery-Checkpoint.zip and SHA256SUMS.txt.
- Current main source is preserved by the exact Git commit above.
- This checkpoint is additive documentation only. It does not modify application data, signing keys, app IDs, model files, or installed user data.

## Files to protect during repair
- service-worker.js
- google906c0d53a84665ad.html
- scripts/check_public_seo.py
- .github/workflows/pages-build.yml
- assets/js/ira-avatar-3d.js
- assistant/index.md
- assets/js/assistant-floating-panel.js
- assets/js/live-assistant.js
- desktop/main.cjs
- desktop/preload.cjs
- desktop/package.json
- assets/models/ira/ira-avatar.glb
- assets/models/ira/ira-avatar-control-fd672ed4.glb
- tools/ira-avatar-3d/

## Known verified source facts at checkpoint
- Google verification file exists at repository root and contains exactly:
  google-site-verification: google906c0d53a84665ad.html
- Current Service Worker cache identifier before repair: komarova-core-offline-v73.
- Current assistant canvas uses a bundled full-body WebP portrait and a 2.5D canvas effect; it is not skeletal walking animation.
- A separate Three.js r152.2 scene module exists at assets/js/ira-avatar-scene.mjs and expects a GLB model plus named rig bones. The public /ira-avatar-3d/ page currently renders a static portrait and does not load that module.
- Existing GLB workbench was a manual anatomical blockout with a basic rig, not photogrammetry. Blender 4.x builder exists; separate Blender 2.79b builder was prepared for legacy hardware but not runtime-verified.
- Windows preload exposes window.komarovaUpdater. Electron main process registers updater IPC only in a packaged Windows runtime. CI's current bridge smoke test verifies API presence, not a complete real update/download/install cycle.
- desktop/package.json retains verifyUpdateCodeSignature: false by owner instruction. This is not a signing configuration. Windows installers remain unsigned unless Authenticode signing credentials are configured and independently verified.

## Recovery rule
Do not overwrite or delete the existing avatar GLB assets, reference photos, Blender builders, user data, Android signing material, or prior releases. Any repair must be additive or narrowly scoped and must preserve the main branch as the only source of truth.
