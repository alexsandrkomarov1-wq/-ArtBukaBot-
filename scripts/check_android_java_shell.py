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
kotlin_source = kotlin.read_text(encoding="utf-8")
if "WebViewAssetLoader" not in java or "https://localhost" not in java or '.setDomain("localhost")' not in java:
    raise SystemExit("Native Java app must load packaged site assets through HTTPS WebViewAssetLoader")
if "NativeArchiveActivity" not in manifest.read_text(encoding="utf-8"):
    raise SystemExit("Kotlin local archive activity is not registered")
if "androidx.webkit:webkit" not in gradle.read_text(encoding="utf-8"):
    raise SystemExit("AndroidX WebKit dependency is missing")
if "checkForAndroidRelease(null)" not in java:
    raise SystemExit("Android APK release channel must be checked automatically at app startup")
if "https://api.github.com/repos/alexsandrkomarov1-wq/-ArtBukaBot-/releases?per_page=100" not in java:
    raise SystemExit("Android updater must use the permanent GitHub Releases source")
if 'Pattern.compile("-code([0-9]+)-run[0-9]+$")' not in java or 'Pattern.compile("^platform-run([0-9]+)$")' not in java or "100000 + Integer.parseInt(platformMatcher.group(1))" not in java or "releaseCode <= installedCode" not in java:
    raise SystemExit("Android updater must compare both permanent Android and unified platform Release versionCodes with the installed versionCode")
if '.setPositiveButton("Обновить"' not in java or "Android проверяет, что сертификат совпадает" not in java or "не очищайте данные" not in java:
    raise SystemExit("Android release notification must expose safe same-certificate in-place update conditions")
if "installedVersionName" not in java or "releaseVersionName" not in java or "Проверить обновление Android APK" not in java:
    raise SystemExit("Android update button must compare and display installed/new versionName and versionCode")
if "NativeAssistantActivity" not in java or "buildAssistantEntry()" not in java or "assets/images/ira-board-portrait.webp" not in java or "ImageView" not in java:
    raise SystemExit("Native Android home must show the packaged Ira portrait as a direct assistant entry")
assistant_activity = root / "app/src/main/java/org/komarova/core/NativeAssistantActivity.kt"
if not assistant_activity.is_file() or 'assistant/?native=1' not in assistant_activity.read_text(encoding="utf-8"):
    raise SystemExit("Native assistant activity must open the dedicated native assistant mode")
print("Native Java Android shell and permanent APK release updater contract: OK")

java = main.read_text(encoding="utf-8")
if "showSpacesMenu()" not in java or "IRA ART SPACE" not in java or "/health/#nutrition" not in java:
    raise SystemExit("Native unified spaces menu is incomplete")
if "kc-native-navigation-style" not in java:
    raise SystemExit("Browser menu must be hidden when the native Android navigation is active")
if "NativeSpaces" in kotlin_source or "context.startActivity(Intent(context, MainActivity" in kotlin_source:
    raise SystemExit("Duplicate native spaces navigation still creates another MainActivity")
if "← Главная" not in kotlin_source:
    raise SystemExit("Native local archive must return to the single main navigation shell")
if 'spaces.setText("РАЗДЕЛЫ")' not in java or 'showMenuLevel("Разделы"' not in java:
    raise SystemExit("Native Android navigation must use the current Sections entry, not the legacy Spaces label")
if 'spaces.setText("ПРОСТРАНСТВА")' in java:
    raise SystemExit("Legacy Android Spaces label must not remain in the visible toolbar")

if "buildNativeHome()" not in java or "showNativeHome()" not in java or "openRoute(route)" not in java:
    raise SystemExit("Native Android home screen and route controller are incomplete")
for route in ("/media/", "/health/", "/horoscope/", "/dreams/", "/ira-art/", "/books/", "/travel/", "/settings/"):
    if route not in java:
        raise SystemExit("Native Android home screen is missing route: " + route)
