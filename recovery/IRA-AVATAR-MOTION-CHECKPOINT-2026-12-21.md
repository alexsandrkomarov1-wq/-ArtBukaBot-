# IRA AVATAR MOTION CHECKPOINT — 2026-12-21

## Scope
First incremental visual-motion pass for the KOMAROVA_CORE assistant. Changes are limited to the assistant page and its cross-platform contract test.

## Main commits
- `dca97c6b1738158a263bf28339cc0306a8e029aa` — add gentle idle breathing/sway and distinct speaking/listening portrait motion in `assistant/index.md`; cache version advanced to `20261221-ira-motion-1`.
- `92cd03836584a07f61c546581356b402c2369a07` — add cross-platform contract assertions for the new motion states.

## Implemented
- Idle portrait breathing animation.
- Very subtle idle sway.
- Separate speaking animation when the existing voice lifecycle reports speech.
- Separate listening animation while the microphone is active.
- Existing Android native voice bridge, speech callbacks, app IDs, product identity, and Telegram integration were not changed.

## Not yet implemented / not verified
- Eye blinking and eye tracking: not implemented. The current assistant page uses the existing circular portrait asset; a reliable blink needs a prepared face layer/rig rather than a guessed CSS overlay.
- The newly supplied full-body portrait has not yet been added to the repository asset path.
- Lip-sync, head turns, arm/hand gestures, and skeletal/3D animation remain later stages.
- Physical playback and visual behavior have not yet been tested on Windows, Android, or Linux.
- CI for the latest commit was queued/pending at checkpoint creation; no successful run is claimed here.

## Isolation guarantees
- No files, configuration, packages, or model paths on drive C: were changed.
- The Telegram-connected model remains untouched.
- The separate Qwen model download target on drive E: remains independent.
- No model runtime, Worker AI endpoint, app ID, signing identity, or release version was changed.

## Recovery
To revert only the first motion pass, restore `assistant/index.md` and `scripts/check_ira_assistant_cross_platform.py` from the parent commit immediately before `dca97c6b`, or revert the two motion commits in reverse order. Do not revert unrelated main history.

## Follow-up — full-body portrait and first blink pass
- `c7b9dfb06fb26c26714fa5fa17e00d4e5804a668` — added the supplied full-body portrait as a local WebP payload in `assets/images/ira-fullbody.webp.b64` (192×288 optimized image; no external image host).
- `1e3f4b7079db4929ac61523ed7bb592ce90693b9` — replaced the circular portrait on the assistant page with a full-body figure and SVG eyelid overlay; added an automatic blink animation.
- `ae935b6ea0c0c16a8154ff3cc29bdb91e5916915` — added local decoding/loading of the bundled WebP asset in the assistant runtime.
- `25bf6ed3616c2d543ab3305cbf66c998fffc5667` — updated cross-platform contract tests for the supplied image, local asset loading, and blink overlay.
- The source image is bundled locally; the page does not fetch it from a third-party image host.
- The eyelid motion is a lightweight 2D overlay, not a trained face rig or photorealistic facial animation. Eye tracking and lip-sync remain unimplemented.
- GitHub Actions for the latest test commit were queued when checked; runtime appearance and blink timing still require device verification.
- Telegram model and files on C: remain untouched; Qwen model download on E: remains independent.
