# AI media processing: current status and recovery path

**Status checked:** 26 December 2026.  
**Current truth:** AI photo/video enhancement is not connected to the active user-facing product. Do not describe it as deployed or available.

## What exists today

- The active media archive supports file selection, local viewing/playback, metadata and safe file handling.
- The current backend media primitives include normalization/validation and queued media-job records; malware scanning is part of the guarded processing path.
- The active Pages workflow runs `scripts/check_media_processing_removed.py`. That check explicitly requires the previous AI enhancement worker and UI to remain absent:
  - `backend/app/ai_media_worker.py` must not exist;
  - `assets/js/ai-media-enhancer.js` must not exist;
  - the former AI enhancement route and worker must not be exposed;
  - Real-ESRGAN and OpenCV processing are not part of the current processor.
- Therefore the old descriptions of a deployed Real-ESRGAN photo/video restoration pipeline are historical design notes, not evidence of a working feature.

## Not currently available to users

- AI photo upscaling or restoration;
- AI video enhancement or frame interpolation;
- face restoration or identity-preserving generation;
- generative image creation;
- inpainting/local masked edits;
- selfie quality scoring for blur, darkness or face suitability.

The existence of a specification or old code description does not make these functions available. The current CI guard is authoritative for the active build.

## Requirements before reintroduction

1. Select a free, locally runnable, license-compatible model/runtime for each task.
2. Keep the inference process isolated from the archive and bound to a local interface.
3. Preserve originals; write every derivative to a new path and MATERIAL-ID.
4. Scan inputs and outputs, verify hashes and perform read-back before success.
5. Measure latency, RAM, thermal load, power use and visual quality on target devices.
6. Provide explicit model readiness, progress, cancellation, failure and fallback states.
7. Keep family originals local by default. Any remote provider requires separate per-operation consent.
8. Add automated tests for corruption, cancellation, insufficient memory, model absence, process crash and recovery.

## Recovery rule

If an optional model or worker is missing, the media archive and ordinary playback must continue working. The interface must show “AI processing is not connected” and must not simulate an enhancement result.
