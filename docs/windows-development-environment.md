# Windows 10 development environment for KOMAROVA_CORE
**Updated:** 2026-12-16

## Run the local read-only audit

Open PowerShell in the repository root and run:

```powershell
Set-ExecutionPolicy -Scope Process -ExecutionPolicy Bypass
.\scripts\check_windows_dev_environment.ps1
```

The audit is read-only. It does not install software, alter PATH, print secrets, touch Android signing keys, or change system settings. It checks Java/JDK, Android SDK packages, adb, CMake, Git, Visual Studio C++ tools and optional media runtime locations. It exits with code 2 when a required tool is missing.

## Recommended Windows toolchain

1. **JDK 21 x64**. Use the same major version as Android CI. The Android Gradle Plugin 8.7.3 requires at least JDK 17; Gradle 8.9 supports running on Java 21. Do not use the already installed JDK 24 as the project's baseline.
2. **Android Studio** (recommended for SDK Manager and emulator) or Android command-line tools. Install Android SDK Platform 35, Build Tools 35.0.0 and Platform Tools. Set `ANDROID_HOME` and `ANDROID_SDK_ROOT` to the SDK root.
3. **Android NDK + CMake** are not needed to compile the current Media3-only integration. Install them when the llama.cpp / whisper.cpp native Android JNI adapters are actually added.
4. **Git for Windows** and **CMake**. CMake is needed to compile native C/C++ engines from source; Git is needed to retrieve sources.
5. **Visual Studio Build Tools 2022**, workload **Desktop development with C++**, including MSVC x64/x86 tools and Windows SDK, only when compiling Windows C++ components such as libmpv or local inference engines from source.
6. **Desktop media:** libmpv is the selected first native player. Do not bundle libVLC at the same time. It remains deferred until a repeatable codec gap is demonstrated.
7. **Local AI:** llama.cpp and whisper.cpp should be added as optional, versioned native components after the platform adapters and resource limits are implemented. Model weights are separate opt-in downloads, never part of APK/EXE.
8. **ONNX Runtime:** `pip install onnxruntime` installs the Python runtime only. `onnxruntime-node` is a separate Node native package. Neither is required by the current Android Media3 build, and adding a package alone does not provide an OCR/image model.

## Current repository build facts

- Android Gradle Plugin: 8.7.3.
- Gradle CI: 8.9.
- Android CI JDK: 21.
- compileSdk: 35; CI installs Android SDK Platform 35 and Build Tools 35.0.0.
- Android minSdk: 26.
- Java/Kotlin bytecode target: 17.
- AndroidX Media3 ExoPlayer and UI: 1.9.4.
- Media3 1.9.4 is pinned to retain compileSdk 35. CI build completion plus local and real-device playback tests are required before it is considered complete.
- The GitHub Windows installer job builds the Electron desktop installer. It does not prove that the local Windows computer has Android Studio/SDK or C++ tools installed.

## Android phone test connection

On the Samsung device, enable Developer options by tapping Build number seven times, then enable USB debugging. Connect by USB and authorize the PC prompt. On Windows run:

```powershell
adb devices
```

The device must appear as `device`, not `unauthorized`. Do not enable unknown-source installation as a general security setting; use the Android package installer prompt for a specific APK when needed.

## Important boundaries

- Never overwrite or regenerate the existing Android signing key or change application ID `org.komarova.core`.
- Never paste signing passwords, private keys, tokens or personal identity documents into chat or logs.
- Do not disable TLS validation to work around certificate errors.
- CI runner status is not a substitute for testing the user's actual Windows PC or Samsung device.
