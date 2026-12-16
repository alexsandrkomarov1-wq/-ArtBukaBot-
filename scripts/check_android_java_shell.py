from pathlib import Path
root = Path("mobile/native-android")
main = root / "app/src/main/java/org/komarova/core/MainActivity.java"
manifest = root / "app/src/main/AndroidManifest.xml"
gradle = root / "app/build.gradle.kts"
kotlin = root / "app/src/main/java/org/komarova/core/MainActivity.kt"
for path in (main, manifest, gradle, kotlin):
    if not path.is_file() or path.stat().st_size == 0:
        raise SystemExit(f"Native Android source missing: {path}")
java = main.read_text(encoding="utf-8")
if "WebViewAssetLoader" not in java or "https://localhost" not in java or '.setDomain("localhost")' not in java:
    raise SystemExit("Native Java app must load packaged site assets through HTTPS WebViewAssetLoader")
if "NativeArchiveActivity" not in manifest.read_text(encoding="utf-8"):
    raise SystemExit("Kotlin local archive activity is not registered")
if "androidx.webkit:webkit" not in gradle.read_text(encoding="utf-8"):
    raise SystemExit("AndroidX WebKit dependency is missing")
print("Native Java Android shell contract: OK")
