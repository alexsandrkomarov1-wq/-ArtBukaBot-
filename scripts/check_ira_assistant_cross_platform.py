from pathlib import Path
import sys
root = Path(sys.argv[1]) if len(sys.argv) > 1 else Path(".")
def read(path):
    target = root / path
    if not target.is_file():
        raise SystemExit(f"Missing assistant component: {path}")
    return target.read_text(encoding="utf-8")
page = read("assistant/index.md")
panel = read("assets/js/assistant-floating-panel.js")
runtime = read("assets/js/live-assistant.js")
android = read("mobile/native-android/app/src/main/java/org/komarova/core/NativeAssistantActivity.kt")
manifest = read("mobile/native-android/app/src/main/AndroidManifest.xml")
desktop = read("desktop/main.cjs")
checks = {
    "Ira portrait is wired to the existing family portrait asset": "assets/images/ira-board-portrait.webp" in page and "assistant-portrait" in page,
    "assistant avatar is visible by default": ".assistant-avatar{display:grid" in page,
    "embedded assistant owns its layout": "html.kc-ira-embedded .kc-menu-root" in page and "html.kc-ira-embedded .assistant-grid" in page,
    "launcher opens the dedicated assistant route": 'base + "/assistant/?embed=1"' in panel and 'allow="microphone; autoplay"' in panel,
    "runtime supports Android native voice and browser speech recognition": "KCNativeVoiceBridge" in runtime and "SpeechRecognition" in runtime,
    "runtime supports spoken responses": "speechSynthesis" in runtime and "nativeVoice.speak" in runtime,
    "Android loads the packaged assistant over the local HTTPS asset origin": "https://localhost/assistant/?native=1" in android and "WebViewAssetLoader.Builder()" in android,
    "Android implements native speech recognition and TTS": "SpeechRecognizer.createSpeechRecognizer" in android and "TextToSpeech(this)" in android,
    "Android bridge exposes startListening and speak": "fun startListening()" in android and "fun speak(text: String)" in android,
    "Android microphone permission is declared": "android.permission.RECORD_AUDIO" in manifest,
    "Android speech recognition and TTS services are visible on Android 11+": "android.speech.RecognitionService" in manifest and "android.intent.action.TTS_SERVICE" in manifest,
    "Windows grants audio permission only to its local origin": "setPermissionRequestHandler" in desktop and "audioOnly" in desktop and "127.0.0.1:43871" in desktop,
}
failed = [name for name, ok in checks.items() if not ok]
for name, ok in checks.items():
    print(("PASS" if ok else "FAIL") + " · " + name)
if failed:
    raise SystemExit("Assistant cross-platform contract failed: " + "; ".join(failed))
print("Cross-platform Ira assistant contract passed.")
