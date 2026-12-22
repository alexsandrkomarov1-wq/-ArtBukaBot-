from pathlib import Path
import sys
root = Path(sys.argv[1]) if len(sys.argv) > 1 else Path(".")
def read(path):
    target = root / path
    if not target.is_file():
        raise SystemExit(f"Missing assistant component: {path}")
    return target.read_text(encoding="utf-8")
page = read("assistant/index.md")
media = read("media.md")
panel = read("assets/js/assistant-floating-panel.js")
runtime = read("assets/js/live-assistant.js")
ai_page = read("ai/index.md")
ai_runtime = read("assets/js/local-ai-chat.js")
ai_bridge = read("tools/local-ai-bridge.ps1")
android = read("mobile/native-android/app/src/main/java/org/komarova/core/NativeAssistantActivity.kt")
manifest = read("mobile/native-android/app/src/main/AndroidManifest.xml")
desktop = read("desktop/main.cjs")
pwa_install = read("assets/js/pwa-install.js")
desktop_package = read("desktop/package.json")
android_home = read("mobile/native-android/app/src/main/java/org/komarova/core/MainActivity.java")
checks = {
    "Ira assistant page uses the supplied full-body portrait asset": "ira-fullbody.webp.b64" in page and "assistant-fullbody" in page and "Полноразмерный образ Ирочки" in page,
    "assistant avatar is visible by default and cannot be hidden by its base CSS": ".assistant-avatar{display:grid!important;visibility:visible!important;opacity:1!important" in page and ".assistant-fullbody{display:block!important;visibility:visible!important;opacity:1!important" in page and ".assistant-avatar{display:none" not in page,
    "desktop and web launcher displays the real Ira portrait": "ira-board-portrait.webp" in panel and 'createElement("img")' in panel and "kc-ira-launcher__face" in panel,
    "sitewide launcher presents a visible full-body portrait with mobile-safe sizing": "ira-fullbody.webp.b64" in panel and "kc-ira-launcher__face--fullbody" in panel and "width:108px" in panel and "width:86px" in panel and "left:max(10px,env(safe-area-inset-left))" in panel,
    "Android home shows the portrait as a direct assistant entry": "buildAssistantEntry()" in android_home and "assets/images/ira-board-portrait.webp" in android_home and "NativeAssistantActivity.class" in android_home,
    "protected product identity remains unchanged": '"appId": "org.komarova.core"' in desktop_package and '"productName": "KOMAROVA_CORE"' in desktop_package and '"executableName": "Ира Комарова"' in desktop_package and 'android:label="Ира Комарова"' in manifest,
    "embedded assistant owns its layout": "html.kc-ira-embedded .kc-menu-root" in page and "html.kc-ira-embedded .assistant-grid" in page,
    "launcher opens the dedicated assistant route": 'base + "/assistant/?embed=1"' in panel and 'allow="microphone; autoplay"' in panel,
    "runtime supports Android native voice and browser speech recognition": "KCNativeVoiceBridge" in runtime and "SpeechRecognition" in runtime,
    "runtime supports spoken responses": "speechSynthesis" in runtime and "nativeVoice.speak" in runtime,
    "Android loads the packaged assistant over the local HTTPS asset origin": "https://localhost/assistant/?native=1" in android and "WebViewAssetLoader.Builder()" in android,
    "Android implements native speech recognition and TTS": "SpeechRecognizer.createSpeechRecognizer" in android and "TextToSpeech(this)" in android,
    "Android bridge exposes startListening and speak": "fun startListening()" in android and "fun speak(text: String)" in android,
    "Android queues speech until TTS initialization completes": "private var pendingSpeech: String? = null" in android and "pendingSpeech?.let" in android and "speakNative(message)" in android,
    "Android reports real speech start and completion to the avatar": 'evaluateVoiceCallback("onSpeechStart", "")' in android and 'evaluateVoiceCallback("onSpeechDone", "")' in android,
    "Web runtime displays actual native speech lifecycle": "onTtsQueued:" in runtime and "onSpeechStart:" in runtime and "onTtsReady:" in runtime and "Ирочка говорит…" in runtime,
    "Assistant full-body figure has idle breathing and subtle sway animations": "@keyframes ira-breathe" in page and "@keyframes ira-sway" in page and ".assistant-figure" in page,
    "Assistant reacts to listening and speech with distinct motion states": ".assistant-avatar.is-speaking .assistant-figure" in page and ".assistant-avatar.is-listening .assistant-figure" in page and "@keyframes ira-speaking" in page,
    "Assistant full-body portrait includes an animated eyelid blink overlay": "ira-eye-overlay" in page and "ira-blink-lids" in page and "@keyframes ira-blink" in page,
    "Assistant page and runtime load the bundled full-body WebP without external image services": "assistant-fullbody" in page and "data-avatar-source" in page and "fetch(source" in runtime and "image/webp" in runtime,
    "Assistant page cache-busts the independent character runtime": "20261222-ira-independent-stop-1" in page,
    "Android microphone permission is declared": "android.permission.RECORD_AUDIO" in manifest,
    "Android speech recognition and TTS services are visible on Android 11+": "android.speech.RecognitionService" in manifest and "android.intent.action.TTS_SERVICE" in manifest,
    "Windows grants audio permission only to its local origin": "setPermissionRequestHandler" in desktop and "audioOnly" in desktop and "127.0.0.1:43871" in desktop,
    "Windows desktop exposes GPU and local model diagnostics over trusted loopback IPC": 'ipcMain.handle("assistant:diagnostics"' in desktop and 'app.getGPUInfo("basic")' in desktop and 'inferenceOffload: "not-reported"' in desktop,
    "desktop preload exposes runtime diagnostics without Node access": 'diagnostics: () => ipcRenderer.invoke("assistant:diagnostics")' in read("desktop/preload.cjs"),
    "assistant UI reports GPU discovery separately from confirmed model offload": 'id="assistant-local-runtime"' in page and 'Ускорение инференса GPU: не подтверждено сервером.' in runtime,
    "Windows desktop exposes a loopback-only local LLM chat IPC": 'ipcMain.handle("assistant:chat"' in desktop and 'hostname: "127.0.0.1"' in desktop and 'port: 8080' in desktop and 'senderOrigin !== "http://127.0.0.1:43871"' in desktop,
    "desktop preload exposes the assistant chat bridge without Node access": 'chat: payload => ipcRenderer.invoke("assistant:chat", payload)' in read("desktop/preload.cjs"),
    "Ira character dialogue is independent from the language model": "function randomChatter()" in runtime and "Ирочка болтает сама по себе" in runtime and "window.komarovaDesktop.chat" not in runtime,
    "separate AI page is published as its own route": "permalink: /ai/" in ai_page and "local-ai-chat.js" in ai_page and "local-ai-bridge.ps1" in ai_page,
    "separate AI page supports the desktop IPC bridge and browser loopback bridge": "window.komarovaDesktop.chat" in ai_runtime and "127.0.0.1:8765" in ai_runtime and '/chat' in ai_runtime,
    "browser local AI bridge binds only to loopback and forwards to local model": '$ListenPrefix = "http://127.0.0.1:8765/"' in ai_bridge and '$ModelBase = "http://127.0.0.1:8080"' in ai_bridge and '/v1/chat/completions' in ai_bridge and "Access-Control-Allow-Private-Network" in ai_bridge,
    "Windows desktop clears only its loopback PWA worker/cache before opening the packaged site": 'clearStorageData({' in desktop and '"serviceworkers", "cachestorage"' in desktop and 'origin: "http://127.0.0.1:" + port' in desktop,
    "Local Windows package unregisters and skips browser PWA workers": "isLocalPackage" in pwa_install and "navigator.serviceWorker.getRegistrations()" in pwa_install and 'if (!isLocalPackage && "serviceWorker" in navigator' in pwa_install,
    "media page keeps the assistant separate from the photo archive": "media-ira-family" not in media and "media-ira-assistant-frame" not in media and "assistant/?embed" not in media,
    "dedicated assistant page includes the live 3D model viewer and local GLB": "data-ira-model" in page and "assets/models/ira/ira-avatar.glb" in page and "model-viewer.min.js" in page,
    "global floating launcher does not duplicate the assistant already embedded in media": 'document.querySelector("[data-ira-media-embed]")' in panel,
}
# Validate the opt-in 3D view and the explicit speech-stop control before reporting success.
avatar3d = read("assets/js/ira-avatar-3d.js")
checks.update({
    "assistant preserves the supplied full-body portrait as a fallback": "canvas.hidden=true" in avatar3d and "portrait.hidden=false" in avatar3d,
    "assistant keeps the published GLB hidden until the user explicitly selects 3D": "modelViewer.hidden=true" in avatar3d and "portrait.hidden=false" in avatar3d and "modelToggle.hidden=false" in avatar3d,
    "visible portrait supports pointer perspective adjustment and wheel zoom": "pointerdown" in runtime and "pointermove" in runtime and 'addEventListener("wheel"' in runtime,
    "avatar animates while listening and speaking": "is-speaking" in avatar3d and "is-listening" in avatar3d and "const mouth=" in avatar3d,
    "avatar geometry is cached offline": "/assets/js/ira-avatar-3d.js" in read("service-worker.js"),
    "assistant exposes a visible stop-speaking button": 'id="assistant-stop"' in page and "Остановить рассказ" in page,
    "stop button cancels browser speech and Android native TTS": 'stopButton.addEventListener("click"' in runtime and "speechSynthesis.cancel()" in runtime and "nativeVoice.stopSpeaking()" in runtime,
    "assistant character remains independent of Telegram and the separate LLM": "function randomChatter()" in runtime and "telegram" not in runtime.lower() and "window.komarovaDesktop.chat" not in runtime,
})
failed = [name for name, ok in checks.items() if not ok]
for name, ok in checks.items():
    print(("PASS" if ok else "FAIL") + " · " + name)
if failed:
    raise SystemExit("Assistant cross-platform contract failed: " + "; ".join(failed))
print("Cross-platform Ira assistant contract passed.")


