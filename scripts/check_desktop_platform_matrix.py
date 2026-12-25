from pathlib import Path
import json
import re
import sys

ROOT = Path(__file__).resolve().parents[1]
package = json.loads((ROOT / "desktop/package.json").read_text(encoding="utf-8"))
icons = (ROOT / "desktop/windows/generate_brand_icon.py").read_text(encoding="utf-8")
workflow = (ROOT / ".github/workflows/platform-installers.yml").read_text(encoding="utf-8")
desktop_workflow = (ROOT / ".github/workflows/desktop-windows.yml").read_text(encoding="utf-8")
android = (ROOT / "mobile/native-android/app/build.gradle.kts").read_text(encoding="utf-8")
desktop_main = (ROOT / "desktop/main.cjs").read_text(encoding="utf-8")
for script in ("dist:win", "dist:linux", "dist:mac"):
    assert script in package["scripts"], f"Missing desktop build script: {script}"
assert package["build"]["appId"] == "org.komarova.core"
assert package["version"] == re.search(r'versionName = "([^"]+)"', android).group(1), "Desktop and Android release versions must match"
assert package["build"]["win"]["verifyUpdateCodeSignature"] is False, "Windows Authenticode must not be required"
assert "sha256sum --check SHA256SUMS.txt" in workflow, "Linux AppImage SHA-256 verification is missing"
assert "Linux AppImage SHA-256" in workflow, "Linux checksum evidence must be published"
assert "AppImage" in package["build"]["linux"]["target"]
assert "dmg" in package["build"]["mac"]["target"]
assert "icon.icns" in package["build"]["mac"]["icon"]
assert 'format="ICNS"' in icons, "macOS icon generator is missing"
for job in ("build-windows:", "build-linux:", "build-macos:"):
    assert job in workflow, f"Missing CI job: {job}"
for artifact in ("KOMAROVA_CORE-Linux-AppImage-Unsigned", "KOMAROVA_CORE-macOS-DMG-Unsigned"):
    assert artifact in workflow, f"Missing platform artifact: {artifact}"
assert "build-linux, build-macos" in workflow, "Combined installer bundle does not wait for Linux and macOS"
assert "check_cartography_workspace.py desktop/site" in desktop_workflow, "Desktop builds do not validate the three-window map bundle"
assert 'applicationId = "org.komarova.core"' in android
assert 'media3-exoplayer:1.9.4' in android and 'media3-ui:1.9.4' in android
assert "mobile/native-android/app/src/main/assets" in workflow
assert "getLatestWindowsPlatformRelease" in desktop_main, "Windows updater must select a platform release, not the newest arbitrary GitHub release"
assert '"latest.yml"' in desktop_main and '"Ira-Komorova-Setup.exe"' in desktop_main, "Windows updater must require the platform latest.yml and installer assets"
assert 'provider: "generic"' in desktop_main and "platformRelease.feedUrl" in desktop_main, "Windows updater must pin electron-updater to the selected platform release tag"
assert "releases/latest/download/latest.yml" not in desktop_main, "Windows updater must not follow an Android-only latest GitHub release"
assert '/^platform-run\\d+$/.test(String(release.tag_name || ""))' in desktop_main, "Windows updater must ignore the standalone Irochka-only release"
assert "https.createServer" not in desktop_main, "Desktop local site must not be changed to an insecure network listener"
if len(sys.argv) > 1:
    site = Path(sys.argv[1]) / "cartography/index.html"
    assert site.is_file(), "Cartography page is missing from the shared desktop bundle"
print("Android, Windows, Linux, macOS and shared cartography packaging contracts passed.")
