# KOMAROVA_CORE — решение по медиаплееру и ИИ
**Дата решения:** 16 декабря 2026  
**Основная ветка:** `main`  
**Назначение:** единая реализация для Android, Windows, Linux/macOS и web без тяжёлых обязательных компонентов и без зависимости Core от облака.

## 1. Принятое решение

| Контур | Основной выбор | Резерв / fallback | Состояние |
|---|---|---|---|
| Android media | AndroidX Media3 / ExoPlayer 1.9.4 | Android system intents for unsupported media | Dependency pinned to the latest 1.9.x patch compatible with compileSdk 35; CI build and device playback verification pending |
| Windows desktop media | libmpv via isolated native adapter | Open in system player; libVLC only if a real compatibility gap is proven | Selected; implementation pending |
| Linux/macOS desktop media | libmpv via platform adapter | Open in system player | Selected; implementation pending |
| Web / PWA media | Native HTMLMediaElement | Authorized compatible derivative from backend, only when available | Existing browser player retained |
| Local text AI | Qwen3 1.7B Instruct GGUF Q4_K_M (ggml-org/Qwen3-1.7B-GGUF) via llama.cpp | Deterministic local assistant when model is absent or device is constrained | Research candidate; not installed or verified |
| Speech | whisper.cpp multilingual Base Q5_0 | Browser/system speech input as optional fallback | Research candidate; not installed or verified |
| Image tasks | ONNX Runtime with task-specific small models | No AI processing when no compatible model exists | Runtime candidate; model selection and tests pending |
| Remote AI | Existing Cloudflare Worker/Workers AI adapter, only after live endpoint and privacy checks | No remote call | Optional; not assumed live or available |

## 2. Why this combination

- Media3 is the native Android playback layer and uses Android platform decoding. It replaces the current Android `VideoView` playback path.
- libmpv is selected for desktop because it can be embedded behind a narrow adapter and supports a broad range of local media. Do not ship both libmpv and libVLC in the first installer.
- Browser playback remains HTML5. A browser cannot load a native libmpv library directly; it uses the platform media stack or an explicitly generated compatible derivative.
- llama.cpp provides one GGUF model format and a consistent local inference interface. Qwen3 1.7B Q4_K_M is the initial cross-device candidate; it is not assumed to fit every device.
- whisper.cpp handles offline speech-to-text separately from the language model.
- ONNX Runtime is an inference runtime, not an image AI model. Each OCR, classification or enhancement task needs a separately selected and licensed model.

## 3. Resource policy

### Android
- Download model weights only after an explicit user action. Never bundle model weights in APK.
- Start with Qwen3 1.7B Q4_K_M as an optional test profile. Keep context length, output tokens and concurrent work bounded.
- Do not run LLM, Whisper and image inference concurrently by default.
- Suspend optional inference on thermal pressure, low battery or memory pressure. The archive, navigation and playback must continue to work without AI.
- Measure RAM, first-token latency, sustained latency, battery and thermal behaviour on Samsung M55 before enabling the model by default.

### Desktop
- Keep the base installer small. Native player/runtime binaries and model weights are separate, versioned optional components.
- Run llama.cpp as a local child process bound only to loopback; validate executable path, model path, process lifetime and API origin. No public listener.
- Package libmpv as a platform-specific optional native component; do not make a missing codec/runtime prevent the rest of the app from opening.

### Web / PWA
- No large model download on first page load.
- Offline archive, search, navigation and normal playback work without AI.
- WebGPU model execution is an experimental opt-in only after capability and memory checks; it is not the common baseline.

## 4. Privacy and data boundaries

- Local-first. Remote inference is opt-in per task and per material.
- Never send family originals, medical records, credentials, private messages or location history to remote AI by default.
- The medical workspace has a separate policy and must not enter the general media/assistant context.
- Model output is an unverified draft. It cannot directly write to the archive, alter original files, establish family facts or change permissions.
- Originals remain immutable. Every generated derivative gets its own MATERIAL-ID, parent reference, model/runtime version, parameters and checksum.
- No always-on microphone. Speech capture is explicit push-to-talk.

## 5. Rollout and acceptance gates

1. **Android Media3:** resolve dependencies, build debug APK, play local MP4, WebM (if supported by device), MP3 and M4A; pause/release on navigation and app background; verify audio focus and screen behaviour.
2. **Desktop libmpv:** create a narrow adapter and per-OS packaging; test common containers/codecs and hardware decode; compare cold start, idle RAM and installer size. Keep VLC out unless a reproducible unsupported-format case justifies it.
3. **Qwen / llama.cpp:** download a model only after user confirmation; verify SHA-256; run a synthetic Russian test; record RAM, latency and offline restart. No private material in benchmark.
4. **Whisper:** test a short Russian speech sample with explicit microphone/file selection; record transcription quality and resource use.
5. **ONNX:** select one model per task (start with OCR, not generic enhancement); verify license, accuracy and bounded memory.
6. **Cross-platform regression:** run the same media and AI contract tests on Android, Windows, Linux/macOS and web. A platform is not marked complete because another platform passed.
7. **Real-device verification:** Samsung M55 and target Windows PC tests must be reported separately from CI. Never label emulator or static checks as physical-device tests.

## 6. Explicitly not selected for first rollout

- libVLC bundled alongside libmpv: avoid duplicate codec stack and installer growth until a real gap is demonstrated.
- Large 7B+ Android model: unnecessary initial RAM and thermal burden.
- Simultaneous LLM + Whisper + ONNX inference on the phone: avoid memory spikes and thermal throttling.
- Mandatory cloud AI or paid Neon inference: cloud remains optional; no paid credits or paid-plan transition without owner approval.
- Model weights inside APK/EXE/AppImage/DMG: prohibited.

## 7. Current implementation truth

- Android app build file now declares Media3 ExoPlayer and Media3 UI 1.9.4; Android media workspace source now uses ExoPlayer/PlayerView instead of VideoView. This is source-level integration; the Media3 dependency was reduced to 1.9.4 to retain compileSdk 35 after 1.11.1 failed AAR metadata validation. CI build and device playback tests must pass before completion.
- Existing web media viewer remains browser-native HTML5; this decision does not claim that libmpv is embedded in the website.
- Desktop Electron still opens local media through the operating system. libmpv has not yet been integrated.
- Qwen3, llama.cpp, whisper.cpp and ONNX Runtime are selected candidates, not installed or live-verified engines.
- Existing cloud gateway status must be checked independently. A configured endpoint or model registry entry does not prove inference is available.
